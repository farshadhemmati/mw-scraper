import type { Context } from "hono";
import {
  createPortfolioItem,
  deletePortfolioItem,
  findPortfolioItemBySymbol,
  getUserPortfolio,
  updatePortfolioItem,
} from "../../database/repositories/portfolio.repository.js";
import type { User } from "../../database/types.js";
import { scrapeMarketWatchQuote } from "../../utils/scrape.utils.js";

export const addToPortfolio = async (c: Context) => {
  try {
    const user = c.get("user") as User;
    const { symbol, shares } = await c.req.json();

    if (!symbol || !shares) {
      return c.json({ error: "Symbol and shares are required" }, 400);
    }

    if (shares <= 0) {
      return c.json({ error: "Shares must be positive" }, 400);
    }

    console.log(`Fetching quote for symbol: ${symbol}`);

    const quote = await scrapeMarketWatchQuote(symbol);

    if (!quote || quote.currentPrice <= 0) {
      return c.json(
        { error: "Unable to fetch current price for this symbol" },
        400
      );
    }

    const existingItem = await findPortfolioItemBySymbol(user.id, quote.symbol);

    if (existingItem) {
      const totalShares = parseInt(existingItem.shares.toString()) + shares;
      const totalValue =
        parseFloat(existingItem.purchasePrice.toString()) *
          parseInt(existingItem.shares.toString()) +
        quote.currentPrice * shares;
      const avgPrice = totalValue / totalShares;

      const updatedItem = await updatePortfolioItem(existingItem.id, user.id, {
        shares: totalShares,
        purchasePrice: avgPrice.toString(),
        currentPrice: quote.currentPrice.toString(),
        updatedAt: new Date(),
      });

      return c.json({
        message: "Portfolio item updated successfully",
        item: updatedItem,
        quote,
      });
    } else {
      const newItem = await createPortfolioItem({
        userId: user.id,
        symbol: quote.symbol,
        companyName: quote.companyName,
        shares,
        purchasePrice: quote.currentPrice.toString(),
        currentPrice: quote.currentPrice.toString(),
      });

      return c.json({
        message: "Item added to portfolio successfully",
        item: newItem,
        quote,
      });
    }
  } catch (error) {
    console.error("Error adding to portfolio:", error);

    if (
      error instanceof Error &&
      error.message.includes("Failed to fetch quote")
    ) {
      return c.json(
        { error: "Invalid stock symbol or unable to fetch quote" },
        400
      );
    }

    return c.json({ error: "Internal server error" }, 500);
  }
};

export const getPortfolio = async (c: Context) => {
  try {
    const user = c.get("user") as User;
    const portfolioItems = await getUserPortfolio(user.id);

    const updatedItems = await Promise.all(
      portfolioItems.map(async (item) => {
        try {
          console.log(`🔄 Scraping fresh data for ${item.symbol}...`);
          const quote = await scrapeMarketWatchQuote(item.symbol);
          console.log(
            `💰 Fresh price for ${item.symbol}: ${quote.currentPrice}`
          );

          return {
            ...item,
            currentPrice: quote.currentPrice.toString(),
            marketData: quote,
          };
        } catch (error) {
          console.error(`❌ Failed to update price for ${item.symbol}:`, error);
          return item;
        }
      })
    );

    return c.json({ portfolio: updatedItems });
  } catch (error) {
    console.error("Error fetching portfolio:", error);
    return c.json({ error: "Internal server error" }, 500);
  }
};

export const updatePortfolioShares = async (c: Context) => {
  try {
    const user = c.get("user") as User;
    const { id } = c.req.param();
    const { shares } = await c.req.json();

    if (!shares || shares <= 0) {
      return c.json({ error: "Shares must be a positive number" }, 400);
    }

    const updatedItem = await updatePortfolioItem(id, user.id, {
      shares,
      updatedAt: new Date(),
    });

    if (!updatedItem) {
      return c.json({ error: "Portfolio item not found" }, 404);
    }

    return c.json({
      message: "Portfolio item updated successfully",
      item: updatedItem,
    });
  } catch (error) {
    console.error("Error updating portfolio item:", error);
    return c.json({ error: "Internal server error" }, 500);
  }
};

export const removeFromPortfolio = async (c: Context) => {
  try {
    const user = c.get("user") as User;
    const { id } = c.req.param();

    const deleted = await deletePortfolioItem(id, user.id);

    if (!deleted) {
      return c.json({ error: "Portfolio item not found" }, 404);
    }

    return c.json({ message: "Item removed from portfolio successfully" });
  } catch (error) {
    console.error("Error removing from portfolio:", error);
    return c.json({ error: "Internal server error" }, 500);
  }
};
