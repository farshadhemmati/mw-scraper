import type { Context } from "hono";
import { env } from "../../config/env.js";
import { getLogger } from "../../config/logger.js";
import { getUserPortfolio } from "../../database/repositories/portfolio.repository.js";
import type { User } from "../../database/types.js";

const logger = getLogger("analytics.controller");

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

    const portfolio = portfolioItems.map((item) => ({
      symbol: item.symbol,
      shares: item.shares,
      purchase_price: parseFloat(item.purchasePrice || "0"),
    }));

    logger.info(
      `Requesting portfolio analytics for ${portfolio.length} stocks`
    );

    const response = await fetch(
      `${env.PREDICTION_SERVICE_URL}/analytics/portfolio`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ portfolio }),
      }
    );

    if (!response.ok) {
      throw new Error(`Prediction service error: ${response.status}`);
    }

    const result = await response.json();

    const enhancedAnalytics = result.analytics.map((analytics: any) => {
      const portfolioItem = portfolioItems.find(
        (item) => item.symbol === analytics.symbol
      );
      return {
        ...analytics,
        companyName: portfolioItem?.companyName || analytics.company_name,
        overall_sentiment_score:
          analytics.overall_sentiment_score ??
          (Array.isArray(analytics.news_sentiment)
            ? analytics.news_sentiment.reduce(
                (sum: number, n: any) => sum + (n.impact_score ?? 0),
                0
              ) / (analytics.news_sentiment.length || 1)
            : 0),
      };
    });

    return c.json({
      analytics: enhancedAnalytics,
      totalPortfolioImpact: result.total_portfolio_impact,
    });
  } catch (error) {
    logger.error("Error fetching portfolio analytics:", error);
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

    logger.info(`Requesting analytics for ${symbol}`);

    const response = await fetch(
      `${env.PREDICTION_SERVICE_URL}/analytics/stock`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          symbol: symbol.toUpperCase(),
          shares: parseInt(shares.toString()) || 1,
          purchase_price: parseFloat(purchasePrice.toString()),
        }),
      }
    );

    if (!response.ok) {
      throw new Error(`Prediction service error: ${response.status}`);
    }

    const analytics = await response.json();
    console.log("Analytics response:", analytics);

    return c.json({
      symbol: analytics.symbol,
      current_price: analytics.current_price,
      analytics: {
        ...analytics,
        overall_sentiment_score: analytics.overall_sentiment_score,
      },
    });
  } catch (error) {
    logger.error(`Analytics failed for ${c.req.param().symbol}:`, error);
    return c.json({ error: "Failed to generate analytics" }, 500);
  }
};
