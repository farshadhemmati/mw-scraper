import { useCallback, useState } from "react";
import { API } from "../utils/constants";

export interface StockAnalytics {
  symbol: string;
  companyName?: string;
  shares?: number;
  purchase_price: number;
  current_price: number;
  predicted_return: number;
  predicted_price: number;
  impact: number;
  current_return_from_purchase: number;
  total_return_from_purchase: number;
  confidence: string;
  model_used?: string;
  overall_sentiment_score?: number;
  error?: string;
}

export interface PortfolioAnalytics {
  analytics: StockAnalytics[];
}

export const useAnalytics = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getAuthToken = () => {
    const token = localStorage.getItem("authToken");
    return token;
  };

  const getPortfolioAnalytics = useCallback(async (): Promise<
    StockAnalytics[]
  > => {
    setLoading(true);
    setError(null);

    try {
      const token = getAuthToken();
      if (!token) {
        throw new Error("No auth token found");
      }

      const response = await fetch(
        API.BASE_URL() +
          API.ENDPOINTS.ANALYTICS.BASE_URL() +
          API.ENDPOINTS.ANALYTICS.PORTFOLIO(),
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        const errorData = await response
          .json()
          .catch(() => ({ error: "Unknown error" }));
        throw new Error(
          errorData.error || "Failed to fetch portfolio analytics"
        );
      }

      const data: PortfolioAnalytics = await response.json();
      return data.analytics;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Unknown error";
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const getStockAnalytics = useCallback(
    async (
      symbol: string,
      shares: number = 1,
      purchasePrice: number
    ): Promise<StockAnalytics> => {
      setLoading(true);
      setError(null);

      try {
        const token = getAuthToken();
        if (!token) {
          throw new Error("No auth token found");
        }

        const response = await fetch(
          API.BASE_URL() +
            API.ENDPOINTS.ANALYTICS.BASE_URL() +
            API.ENDPOINTS.ANALYTICS.STOCK(symbol) +
            `?shares=${shares}&purchasePrice=${purchasePrice}`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          }
        );

        if (!response.ok) {
          const errorData = await response
            .json()
            .catch(() => ({ error: "Unknown error" }));
          throw new Error(errorData.error || "Failed to fetch stock analytics");
        }

        const data = await response.json();
        return data.analytics;
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Unknown error";
        setError(errorMessage);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  return {
    loading,
    error,
    getPortfolioAnalytics,
    getStockAnalytics,
  };
};
