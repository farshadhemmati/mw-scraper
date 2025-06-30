/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useState } from "react";
import { API } from "../utils/constants";

export interface Stock {
  id?: string;
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  shares: number;
  totalValue: number;
  addedAt: Date;
  purchasePrice?: number;
}

export const usePortfolio = () => {
  const [portfolio, setPortfolio] = useState<Stock[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getAuthToken = () => {
    const token = localStorage.getItem("authToken");
    return token;
  };

  const fetchPortfolio = async () => {
    setLoading(true);
    setError(null);

    try {
      const token = getAuthToken();
      if (!token) {
        throw new Error("No auth token found");
      }

      const response = await fetch(`${API.BASE_URL()}/portfolio`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(
          `Failed to fetch portfolio: ${response.status} ${errorText}`
        );
      }

      const data = await response.json();

      const transformedPortfolio = data.portfolio.map((item: any) => {
        const currentPrice = parseFloat(item.currentPrice) || 0;
        const purchasePrice = parseFloat(item.purchasePrice) || 0;

        const marketChange = item.marketData?.change || 0;
        const marketChangePercent = item.marketData?.changePercent || 0;

        const gainLoss = currentPrice - purchasePrice;
        const gainLossPercent =
          purchasePrice > 0 ? (gainLoss / purchasePrice) * 100 : 0;

        return {
          id: item.id,
          symbol: item.symbol,
          name: item.companyName,
          price: currentPrice,
          change: marketChange * item.shares,
          changePercent: marketChangePercent,
          gainLoss: gainLoss * item.shares,
          gainLossPercent,
          shares: item.shares,
          totalValue: currentPrice * item.shares,
          addedAt: new Date(item.createdAt),
          purchasePrice,
        };
      });

      setPortfolio(transformedPortfolio);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
      console.error("Error fetching portfolio:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPortfolio();
  }, []);

  const addStock = async (stockData: { symbol: string; shares: number }) => {
    setLoading(true);
    setError(null);

    try {
      const token = getAuthToken();
      if (!token) {
        throw new Error("No auth token found");
      }

      const requestBody = {
        symbol: stockData.symbol,
        shares: stockData.shares,
      };

      const response = await fetch(`${API.BASE_URL()}/portfolio`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        const errorData = await response
          .json()
          .catch(() => ({ error: "Unknown error" }));
        throw new Error(errorData.error || "Failed to add stock");
      }

      await fetchPortfolio();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const removeStock = async (stockId: string) => {
    setLoading(true);
    setError(null);

    try {
      const token = localStorage.getItem("authToken");
      if (!token) {
        throw new Error("No auth token found");
      }

      const response = await fetch(`${API.BASE_URL()}/portfolio/${stockId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to remove stock");
      }

      await fetchPortfolio();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
      console.error("Error removing stock:", err);
    } finally {
      setLoading(false);
    }
  };

  const updateStock = async (stockId: string, shares: number) => {
    setLoading(true);
    setError(null);

    try {
      const token = localStorage.getItem("authToken");
      if (!token) {
        throw new Error("No auth token found");
      }

      const response = await fetch(`${API.BASE_URL()}/portfolio/${stockId}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ shares }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to update stock");
      }

      await fetchPortfolio();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
      console.error("Error updating stock:", err);
    } finally {
      setLoading(false);
    }
  };

  const totalPortfolioValue = portfolio.reduce(
    (sum, stock) => sum + stock.totalValue,
    0
  );
  const totalDayChange = portfolio.reduce(
    (sum, stock) => sum + stock.change,
    0
  );
  const totalDayChangePercent =
    totalPortfolioValue > 0
      ? (totalDayChange / (totalPortfolioValue - totalDayChange)) * 100
      : 0;
  const totalGainLoss = portfolio.reduce(
    (sum, stock) => sum + (stock.price - stock.purchasePrice!) * stock.shares,
    0
  );
  const totalInvested = portfolio.reduce(
    (sum, stock) => sum + stock.purchasePrice! * stock.shares,
    0
  );
  const totalGainLossPercent =
    totalInvested > 0 ? (totalGainLoss / totalInvested) * 100 : 0;

  return {
    portfolio,
    loading,
    error,
    addStock,
    removeStock,
    updateStock,
    fetchPortfolio,
    totalPortfolioValue,
    totalDayChange,
    totalDayChangePercent,
    totalGainLoss,
    totalGainLossPercent,
  };
};
