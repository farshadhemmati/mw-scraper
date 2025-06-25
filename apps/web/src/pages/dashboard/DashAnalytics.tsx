import React, { useEffect, useState } from "react";
import {
  BiBarChart,
  BiRefresh,
  BiTrendingDown,
  BiTrendingUp,
} from "react-icons/bi";
import { FiActivity, FiTarget } from "react-icons/fi";
import { GoAlert } from "react-icons/go";
import { useAnalytics, type StockAnalytics } from "../../hooks/analytics";

const DashAnalytics: React.FC = () => {
  const { getPortfolioAnalytics, loading, error } = useAnalytics();
  const [analytics, setAnalytics] = useState<StockAnalytics[]>([]);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const fetchAnalytics = async () => {
    try {
      const data = await getPortfolioAnalytics();
      setAnalytics(data);
      setLastUpdated(new Date());
    } catch (err) {
      console.error("Failed to fetch analytics:", err);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const totalImpact = analytics.reduce(
    (sum, item) => sum + (item.impact || 0),
    0
  );
  const positiveStocks = analytics.filter(
    (item) => (item.predicted_return || 0) > 0
  );
  const avgConfidence =
    analytics.length > 0
      ? (analytics.filter((a) => a.confidence === "high").length /
          analytics.length) *
        100
      : 0;

  const getConfidenceColor = (confidence: string) => {
    switch (confidence.toLowerCase()) {
      case "high":
        return "text-green-400";
      case "medium":
        return "text-yellow-400";
      case "low":
        return "text-red-400";
      default:
        return "text-neutral-400";
    }
  };

  return (
    <div className="min-h-screen bg-neutral-950 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h1 className="text-3xl font-semibold text-white mb-2">
              Portfolio Analytics
            </h1>
            <p className="text-neutral-300">
              AI-powered predictions using live market data
            </p>
          </div>
          <div className="flex items-center gap-4">
            {lastUpdated && (
              <span className="text-neutral-400 text-sm">
                Updated: {lastUpdated.toLocaleTimeString()}
              </span>
            )}
            <button
              onClick={fetchAnalytics}
              disabled={loading}
              className="flex items-center gap-2 bg-white text-neutral-950 px-6 py-3 rounded-xl font-medium hover:bg-neutral-200 transition-all duration-300 disabled:opacity-50"
            >
              <BiRefresh
                className={`w-4 h-4 ${loading ? "animate-spin" : ""}`}
              />
              Refresh
            </button>
          </div>
        </div>

        {error && (
          <div className="bg-red-900/20 border border-red-800/40 rounded-xl p-4 flex items-center gap-3">
            <GoAlert className="w-5 h-5 text-red-400" />
            <p className="text-red-400">{error}</p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-gradient-to-br from-neutral-900/40 to-neutral-950/60 border border-neutral-800/40 rounded-2xl p-6 backdrop-blur-xl">
            <div className="flex items-center gap-3 mb-4">
              <FiTarget className="w-5 h-5 text-blue-400" />
              <span className="text-neutral-400 text-sm">
                Predicted Impact (Next Day)
              </span>
            </div>
            <div
              className={`text-3xl font-semibold mb-2 ${
                totalImpact >= 0 ? "text-green-400" : "text-red-400"
              }`}
            >
              {totalImpact >= 0 ? "+" : ""}₹{totalImpact.toFixed(2)}
            </div>
            <div className="text-neutral-400 text-xs">
              Change from current position
            </div>
          </div>

          <div className="bg-gradient-to-br from-neutral-900/40 to-neutral-950/60 border border-neutral-800/40 rounded-2xl p-6 backdrop-blur-xl">
            <div className="flex items-center gap-3 mb-4">
              <BiTrendingUp className="w-5 h-5 text-green-400" />
              <span className="text-neutral-400 text-sm">
                Positive Predictions
              </span>
            </div>
            <div className="text-3xl font-semibold mb-2 text-green-400">
              {positiveStocks.length}
            </div>
            <div className="text-neutral-300 text-sm">
              out of {analytics.length} stocks
            </div>
          </div>

          <div className="bg-gradient-to-br from-neutral-900/40 to-neutral-950/60 border border-neutral-800/40 rounded-2xl p-6 backdrop-blur-xl">
            <div className="flex items-center gap-3 mb-4">
              <FiActivity className="w-5 h-5 text-purple-400" />
              <span className="text-neutral-400 text-sm">High Confidence</span>
            </div>
            <div className="text-3xl font-semibold mb-2 text-white">
              {avgConfidence.toFixed(0)}%
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-neutral-900/40 to-neutral-950/60 border border-neutral-800/40 rounded-2xl backdrop-blur-xl">
          <div className="p-6 border-b border-neutral-800/40">
            <h2 className="text-xl font-semibold text-white flex items-center gap-3">
              <BiBarChart className="w-5 h-5" />
              Live Stock Predictions
            </h2>
          </div>
          <div className="p-6">
            {loading ? (
              <div className="text-center py-12">
                <div className="text-neutral-400">
                  Analyzing live market data...
                </div>
              </div>
            ) : analytics.length === 0 ? (
              <div className="text-center py-12">
                <BiBarChart className="w-16 h-16 text-neutral-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-white mb-2">
                  No analytics available
                </h3>
                <p className="text-neutral-400">
                  Add stocks to your portfolio to see AI predictions
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {analytics.map((stock, index) => (
                  <div
                    key={stock.symbol || index}
                    className="bg-neutral-900/20 rounded-xl p-4 border border-neutral-800/20 hover:bg-neutral-900/30 transition-all duration-200"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center border border-neutral-800/30">
                          <span className="text-white font-semibold">
                            {stock.symbol.charAt(0)}
                          </span>
                        </div>
                        <div>
                          <div className="text-white font-medium">
                            {stock.symbol}
                          </div>
                          <div className="text-neutral-400 text-sm">
                            {stock.companyName || "Company"} •{" "}
                            {stock.shares || 0} shares
                          </div>
                        </div>
                      </div>

                      {stock.error && (
                        <div className="text-red-400 text-sm flex items-center gap-2">
                          <GoAlert className="w-4 h-4" />
                          Error
                        </div>
                      )}
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div>
                        <div className="text-neutral-400 text-xs mb-1">
                          Purchase Price
                        </div>
                        <div className="text-white font-medium">
                          ₹{stock.purchasePrice?.toFixed(2) || "0.00"}
                        </div>
                      </div>

                      <div>
                        <div className="text-neutral-400 text-xs mb-1">
                          Current Price
                        </div>
                        <div className="text-white font-medium">
                          ₹{stock.currentPrice?.toFixed(2) || "0.00"}
                        </div>
                        <div
                          className={`text-xs ${
                            (stock.current_return_from_purchase || 0) >= 0
                              ? "text-green-400"
                              : "text-red-400"
                          }`}
                        >
                          {(stock.current_return_from_purchase || 0) >= 0
                            ? "+"
                            : ""}
                          {(stock.current_return_from_purchase || 0).toFixed(2)}
                          %
                        </div>
                      </div>

                      <div>
                        <div className="text-neutral-400 text-xs mb-1">
                          Predicted Price
                        </div>
                        <div className="text-white font-medium">
                          ₹{stock.predicted_price?.toFixed(2) || "0.00"}
                        </div>
                        <div
                          className={`text-xs flex items-center gap-1 ${
                            (stock.predicted_return || 0) >= 0
                              ? "text-green-400"
                              : "text-red-400"
                          }`}
                        >
                          {(stock.predicted_return || 0) >= 0 ? (
                            <BiTrendingUp className="w-3 h-3" />
                          ) : (
                            <BiTrendingDown className="w-3 h-3" />
                          )}
                          {(stock.predicted_return || 0) >= 0 ? "+" : ""}
                          {(stock.predicted_return || 0).toFixed(2)}%
                        </div>
                      </div>

                      <div>
                        <div className="text-neutral-400 text-xs mb-1">
                          Impact
                        </div>
                        <div
                          className={`font-medium ${
                            (stock.impact || 0) >= 0
                              ? "text-green-400"
                              : "text-red-400"
                          }`}
                        >
                          {(stock.impact || 0) >= 0 ? "+" : ""}₹
                          {(stock.impact || 0).toFixed(2)}
                        </div>
                        <div
                          className={`text-xs ${getConfidenceColor(
                            stock.confidence || "medium"
                          )}`}
                        >
                          {stock.confidence || "medium"} confidence
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashAnalytics;
