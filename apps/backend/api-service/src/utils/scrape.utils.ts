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
    const timestamp = Date.now();
    const randomParam = Math.random().toString(36).substring(7);
    const sessionId = Math.random().toString(36).substring(2, 15);
    const url = `https://www.marketwatch.com/investing/stock/${symbol.toLowerCase()}?_t=${timestamp}&_r=${randomParam}&_sid=${sessionId}&v=${Math.floor(
      Math.random() * 1000
    )}`;

    console.log(`Scraping: ${url}`);

    const response = await fetch(url, {
      headers: {
        "User-Agent": `Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${
          120 + Math.floor(Math.random() * 5)
        }.0.0.0 Safari/537.36`,
        Accept:
          "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9",
        "Accept-Encoding": "gzip, deflate, br",
        "Cache-Control": "no-cache, no-store, must-revalidate, max-age=0",
        Pragma: "no-cache",
        Expires: "0",
        "If-Modified-Since": "Thu, 01 Jan 1970 00:00:00 GMT",
        "If-None-Match": '"invalid-etag"',
        "X-Requested-With": "XMLHttpRequest",
        "X-Cache-Control": "no-cache",
        DNT: "1",
        Referer: `https://www.marketwatch.com/search?q=${symbol}&t=${timestamp}`,
        Origin: "https://www.marketwatch.com",
        "Sec-Fetch-Dest": "document",
        "Sec-Fetch-Mode": "navigate",
        "Sec-Fetch-Site": "same-origin",
        "Sec-Fetch-User": "?1",
        "Upgrade-Insecure-Requests": "1",
        "X-Session-ID": sessionId,
        "X-Request-ID": randomParam,
      },
      cache: "no-store",
      mode: "cors",
      credentials: "include",
    });

    if (response.status === 304) {
      console.log(
        `Received 304 for ${symbol}, retrying with different approach...`
      );
      await new Promise((resolve) => setTimeout(resolve, 2000));

      const retryTimestamp = Date.now();
      const retryParam = Math.random().toString(36).substring(7);
      const retryUrl = `https://www.marketwatch.com/investing/stock/${symbol.toLowerCase()}&nocache=${retryTimestamp}&bust=${retryParam}&force=1`;

      const retryResponse = await fetch(retryUrl, {
        headers: {
          "User-Agent": `Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${
            119 + Math.floor(Math.random() * 10)
          }.0.0.0 Safari/537.36`,
          Accept: "*/*",
          "Cache-Control":
            "no-cache, no-store, must-revalidate, max-age=0, private",
          Pragma: "no-cache",
          Expires: "Thu, 01 Jan 1970 00:00:00 GMT",
          "If-Modified-Since": "Thu, 01 Jan 1970 00:00:00 GMT",
          "If-None-Match": '"force-refresh"',
        },
        cache: "reload",
      });

      if (!retryResponse.ok) {
        throw new Error(
          `HTTP error! status: ${retryResponse.status} (retry attempt)`
        );
      }

      const html = await retryResponse.text();
      const $ = cheerio.load(html);
      console.log("Page title (retry):", $("title").text());

      return parseQuoteData($, symbol);
    }

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const html = await response.text();
    const $ = cheerio.load(html);
    console.log("Page title:", $("title").text());

    return parseQuoteData($, symbol);
  } catch (error) {
    console.error(`Error scraping quote for ${symbol}:`, error);
    throw new Error(
      `Failed to fetch quote for ${symbol}: ${
        error instanceof Error ? error.message : "Unknown error"
      }`
    );
  }
};

const parseQuoteData = ($: cheerio.CheerioAPI, symbol: string): QuoteData => {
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
      if (!Number.isNaN(price) && price > 0) {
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
      if (!Number.isNaN(changeValue)) {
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
      console.log(`Found percent with selector "${selector}": ${percentText}`);
      const percentValue = parseFloat(percentText.replace(/[%\s]/g, ""));
      if (!Number.isNaN(percentValue)) {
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
        if (!Number.isNaN(prevPrice) && prevPrice > 0) {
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
        if (!Number.isNaN(prevPrice) && prevPrice > 0) {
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
};

export const delay = (ms: number) =>
  new Promise((resolve) => setTimeout(resolve, ms));
