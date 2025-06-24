import { spawn } from "child_process";
import fs from "fs";
import type { Context } from "hono";
import path from "path";
import { getUserPortfolio } from "../../database/repositories/portfolio.repository.js";
import type { User } from "../../database/types.js";
import { scrapeMarketWatchQuote } from "../../utils/scrape.utils.js";

export const getPortfolioAnalytics = async (c: Context) => {
  try {
    const user = c.get("user") as User;
    const portfolioItems = await getUserPortfolio(user.id);

    if (portfolioItems.length === 0) {
      return c.json({
        message: "No portfolio items found.",
        analytics: [],
      });
    }

    const analyticsResults = await Promise.all(
      portfolioItems.map(async (item) => {
        try {
          console.log(`Scraping fresh data for ${item.symbol}...`);
          const liveQuote = await scrapeMarketWatchQuote(item.symbol);

          console.log(
            `Live price for ${item.symbol}: ${liveQuote.currentPrice}`
          );

          const prediction = await runPythonAnalytics(
            item.symbol,
            item.shares,
            parseFloat(item.purchasePrice || "0")
          );

          return {
            symbol: item.symbol,
            companyName: item.companyName,
            shares: item.shares,
            purchasePrice: parseFloat(item.purchasePrice || "0"),
            currentPrice: liveQuote.currentPrice,
            ...prediction,
          };
        } catch (error) {
          console.error(`Error running analytics for ${item.symbol}:`, error);
          return {
            symbol: item.symbol,
            companyName: item.companyName,
            shares: item.shares,
            purchasePrice: parseFloat(item.purchasePrice || "0"),
            currentPrice: parseFloat(item.currentPrice || "0"),
            error: "Failed to run analytics",
            predicted_return: 0,
            impact: 0,
          };
        }
      })
    );

    return c.json({ analytics: analyticsResults });
  } catch (error) {
    console.error("Error fetching portfolio analytics:", error);
    return c.json({ error: "Internal server error" }, 500);
  }
};

export const getStockAnalytics = async (c: Context) => {
  try {
    const { symbol } = c.req.param();
    const { shares = 1, purchasePrice } = c.req.query();

    if (!symbol) {
      return c.json({ error: "Symbol is required" }, 400);
    }

    if (!purchasePrice) {
      return c.json({ error: "Purchase price is required" }, 400);
    }

    console.log(`Scraping fresh data for single stock ${symbol}...`);
    const liveQuote = await scrapeMarketWatchQuote(symbol);
    console.log(`Live price for ${symbol}: ${liveQuote.currentPrice}`);

    const prediction = await runPythonAnalytics(
      symbol.toUpperCase(),
      parseInt(shares.toString()) || 1,
      parseFloat(purchasePrice.toString())
    );

    return c.json({
      symbol: symbol.toUpperCase(),
      currentPrice: liveQuote.currentPrice,
      analytics: prediction,
    });
  } catch (error) {
    console.error(`Analytics failed for ${c.req.param().symbol}:`, error);
    return c.json({ error: "Failed to generate analytics" }, 500);
  }
};

const runPythonAnalytics = (
  symbol: string,
  shares: number,
  purchasePrice: number
): Promise<any> => {
  return new Promise((resolve, reject) => {
    const modellingPath = path.join(process.cwd(), "..", "..", "modelling");
    const scriptPath = path.join(modellingPath, "analytics_api.py");

    if (!fs.existsSync(scriptPath)) {
      reject(new Error("Analytics script not found"));
      return;
    }

    const pythonProcess = spawn(
      "python3",
      [scriptPath, symbol, shares.toString(), purchasePrice.toString()],
      {
        cwd: modellingPath,
        stdio: ["pipe", "pipe", "pipe"],
      }
    );

    let stdout = "";
    let stderr = "";

    pythonProcess.stdout.on("data", (data) => {
      stdout += data.toString();
    });

    pythonProcess.stderr.on("data", (data) => {
      stderr += data.toString();
    });

    pythonProcess.on("close", (code) => {
      if (code !== 0) {
        console.error(`Python script stderr: ${stderr}`);
        reject(new Error(`Analytics script failed with code ${code}`));
        return;
      }

      try {
        const lines = stdout.trim().split("\n");
        const resultLine = lines.find(
          (line) => line.startsWith("{") && line.includes("predicted_return")
        );

        if (!resultLine) {
          reject(new Error("No valid JSON result found in script output"));
          return;
        }

        const result = JSON.parse(resultLine);
        resolve(result);
      } catch (error) {
        console.error("Failed to parse analytics result:", error);
        console.error("Script output:", stdout);
        reject(new Error("Failed to parse analytics result"));
      }
    });

    pythonProcess.on("error", (error) => {
      reject(new Error(`Failed to start analytics script: ${error.message}`));
    });
  });
};
