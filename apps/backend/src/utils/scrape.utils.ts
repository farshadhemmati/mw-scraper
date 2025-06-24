import * as cheerio from "cheerio";

export interface QuoteData {
  symbol: string;
  companyName: string;
  currentPrice: number;
  change: number;
  changePercent: number;
  previousClose: number;
  currency: string;
  lastUpdated?: string;
}

export const scrapeMarketWatchQuote = async (
  symbol: string
): Promise<QuoteData> => {
  try {
    const url = `https://www.marketwatch.com/investing/stock/${symbol.toLowerCase()}?countrycode=in`;

    console.log(`Scraping: ${url}`);

    const response = await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36",
        Accept:
          "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.5",
        "Accept-Encoding": "gzip, deflate, br",
        "Cache-Control": "no-cache",
        Pragma: "no-cache",
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const html = await response.text();
    const $ = cheerio.load(html);
    console.log("Page title:", $("title").text());

    let currentPrice = 0;
    let change = 0;
    let changePercent = 0;
    let previousClose = 0;

    const priceSelectors = [
      "bg-quote .value",
      ".intraday__price .value",
      ".quote__price .value",
      ".price-quote .value",
      "h2.intraday__price",
      ".intraday__price",
      '[data-module="IntraDay"] .value',
    ];

    for (const selector of priceSelectors) {
      const priceText = $(selector).first().text().trim();
      if (priceText) {
        console.log(`Found price with selector "${selector}": ${priceText}`);
        const price = parseFloat(priceText.replace(/[₹,\s]/g, ""));
        if (!isNaN(price) && price > 0) {
          currentPrice = price;
          break;
        }
      }
    }

    const changeSelectors = [
      "bg-quote .change--point--q .positive, bg-quote .change--point--q .negative",
      ".intraday__change .change--point--q",
      "bg-quote .change--point",
      ".intraday__change .change--point",
      ".quote__change .change--point",
      '[data-module="IntraDay"] .change--point',
    ];

    for (const selector of changeSelectors) {
      const changeText = $(selector).first().text().trim();
      if (changeText) {
        console.log(`Found change with selector "${selector}": ${changeText}`);
        const changeValue = parseFloat(changeText.replace(/[₹,\s]/g, ""));
        if (!isNaN(changeValue)) {
          change = changeValue;
          break;
        }
      }
    }

    const percentSelectors = [
      "bg-quote .change--percent--q .positive, bg-quote .change--percent--q .negative",
      ".intraday__change .change--percent--q",
      "bg-quote .change--percent",
      ".intraday__change .change--percent",
      ".quote__change .change--percent",
      '[data-module="IntraDay"] .change--percent',
    ];

    for (const selector of percentSelectors) {
      const percentText = $(selector).first().text().trim();
      if (percentText) {
        console.log(
          `Found percent with selector "${selector}": ${percentText}`
        );
        const percentValue = parseFloat(percentText.replace(/[%\s]/g, ""));
        if (!isNaN(percentValue)) {
          changePercent = percentValue;
          break;
        }
      }
    }

    const companyNameSelectors = [
      "h1.company__name",
      ".symbol__name",
      ".company-name",
      "h1",
    ];

    let companyName = symbol;
    for (const selector of companyNameSelectors) {
      const nameText = $(selector).first().text().trim();
      if (nameText && nameText.length > 2) {
        companyName = nameText;
        break;
      }
    }

    if (currentPrice > 0 && change !== 0) {
      previousClose = currentPrice - change;
    }

    if (previousClose === 0) {
      const prevCloseSelectors = [
        ".intraday__close .table__cell",
        '[data-module="KeyData"] td:contains("Previous Close") + td',
        '.kv__item:contains("Previous Close") .kv__value',
        ".previous-close",
      ];

      for (const selector of prevCloseSelectors) {
        const prevText = $(selector).text().trim();
        if (prevText) {
          const prevPrice = parseFloat(prevText.replace(/[₹,\s]/g, ""));
          if (!isNaN(prevPrice) && prevPrice > 0) {
            previousClose = prevPrice;
            break;
          }
        }
      }
    }

    if (currentPrice === 0) {
      const prevCloseSelectors = [
        '[data-module="KeyData"] td:contains("Previous Close") + td',
        '.kv__item:contains("Previous Close") .kv__value',
        ".previous-close",
      ];

      for (const selector of prevCloseSelectors) {
        const prevText = $(selector).text().trim();
        if (prevText) {
          const prevPrice = parseFloat(prevText.replace(/[₹,\s]/g, ""));
          if (!isNaN(prevPrice) && prevPrice > 0) {
            previousClose = prevPrice;
            if (change !== 0) {
              currentPrice = previousClose + change;
            }
            break;
          }
        }
      }
    }

    if (currentPrice <= 0) {
      const allNumbers = $("body")
        .text()
        .match(/₹?\s*\d{2,4}\.\d{2}/g);
      if (allNumbers && allNumbers.length > 0) {
        console.log("Found potential prices:", allNumbers);
        for (const num of allNumbers) {
          const price = parseFloat(num.replace(/[₹,\s]/g, ""));
          if (price > 100 && price < 10000) {
            currentPrice = price;
            break;
          }
        }
      }
    }

    if (previousClose === 0 && currentPrice > 0 && change !== 0) {
      previousClose = currentPrice - change;
    }

    if (currentPrice <= 0) {
      throw new Error(`Unable to extract current price for ${symbol}`);
    }

    console.log(`Final scraped data for ${symbol}:`, {
      companyName,
      currentPrice,
      change,
      changePercent,
      previousClose,
      currency: "INR",
    });

    return {
      symbol: symbol.toUpperCase(),
      companyName,
      currentPrice,
      change,
      changePercent,
      previousClose,
      currency: "INR",
    };
  } catch (error) {
    console.error(`Error scraping quote for ${symbol}:`, error);
    throw new Error(
      `Failed to fetch quote for ${symbol}: ${
        error instanceof Error ? error.message : "Unknown error"
      }`
    );
  }
};
