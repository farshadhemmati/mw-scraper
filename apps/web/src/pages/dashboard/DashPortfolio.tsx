import { useState } from "react";
import { BiPieChart, BiTrendingDown, BiTrendingUp } from "react-icons/bi";
import {
  FiActivity,
  FiBarChart2,
  FiDollarSign,
  FiEdit3,
  FiPlus,
  FiTrash2,
  FiTrendingDown,
  FiTrendingUp,
} from "react-icons/fi";
import { usePortfolio } from "../../hooks/portfolio";

const DashPortfolio = () => {
  const {
    portfolio,
    addStock,
    removeStock,
    totalPortfolioValue,
    totalDayChange,
    totalDayChangePercent,
    totalGainLoss,
    totalGainLossPercent,
    loading,
    error,
  } = usePortfolio();

  const [showAddModal, setShowAddModal] = useState(false);
  const [symbol, setSymbol] = useState("");
  const [shares, setShares] = useState(1);
  const [isAdding, setIsAdding] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);

  const handleAddStock = async () => {
    if (!symbol.trim()) {
      setAddError("Please enter a stock symbol");
      return;
    }

    if (shares <= 0) {
      setAddError("Shares must be positive");
      return;
    }

    setIsAdding(true);
    setAddError(null);

    try {
      await addStock({
        symbol: symbol.trim().toUpperCase(),
        shares: shares,
      });

      setShowAddModal(false);
      setSymbol("");
      setShares(1);
    } catch (error) {
      setAddError(
        error instanceof Error ? error.message : "Failed to add stock"
      );
    } finally {
      setIsAdding(false);
    }
  };

  const closeModal = () => {
    setShowAddModal(false);
    setSymbol("");
    setShares(1);
    setAddError(null);
  };

  const formatCurrency = (amount: number) => {
    return amount.toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  return (
    <div className="min-h-screen bg-neutral-950 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-neutral-900/20 via-neutral-950 to-neutral-900/30"></div>
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-white/2 rounded-full blur-3xl"></div>
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-neutral-900/20 rounded-full blur-3xl"></div>

      <div className="relative z-10 p-6">
        <div className="max-w-7xl mx-auto space-y-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2">
              <h1 className="text-4xl font-semibold text-white tracking-tight">
                Portfolio
              </h1>
              <p className="text-lg text-neutral-300 font-light">
                Portfolio tracking with intelligent market insights
              </p>
            </div>
            <button
              onClick={() => setShowAddModal(true)}
              disabled={loading}
              className="group flex items-center gap-3 bg-white text-neutral-950 px-8 py-4 rounded-xl font-medium hover:bg-neutral-200 transition-all duration-300 disabled:opacity-50 shadow-lg"
            >
              <FiPlus className="w-5 h-5 group-hover:rotate-90 transition-transform duration-300" />
              Add Stock
            </button>
          </div>

          {error && (
            <div className="bg-red-900/20 border border-red-800/40 rounded-2xl p-6 backdrop-blur-xl">
              <p className="text-red-400 font-medium">{error}</p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="group bg-gradient-to-br from-neutral-900/40 to-neutral-950/60 border border-neutral-800/40 rounded-2xl p-6 backdrop-blur-xl hover:border-neutral-700/50 transition-all duration-300 hover:-translate-y-1">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center border border-neutral-800/30 group-hover:scale-105 transition-transform duration-300">
                  <FiDollarSign className="w-6 h-6 text-white" />
                </div>
                <div className="text-neutral-400 text-sm font-medium">
                  Total Value
                </div>
              </div>
              <div className="text-white text-3xl font-semibold mb-2">
                ${formatCurrency(totalPortfolioValue)}
              </div>
              <div className="text-neutral-300 text-sm">Portfolio balance</div>
            </div>

            <div className="group bg-gradient-to-br from-neutral-900/40 to-neutral-950/60 border border-neutral-800/40 rounded-2xl p-6 backdrop-blur-xl hover:border-neutral-700/50 transition-all duration-300 hover:-translate-y-1">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center border border-neutral-800/30 group-hover:scale-105 transition-transform duration-300">
                  <FiActivity className="w-6 h-6 text-white" />
                </div>
                <div className="text-neutral-400 text-sm font-medium">
                  Today
                </div>
              </div>
              <div
                className={`text-3xl font-semibold mb-2 flex items-center gap-2 ${
                  totalDayChange >= 0 ? "text-green-400" : "text-red-400"
                }`}
              >
                {totalDayChange >= 0 ? (
                  <FiTrendingUp className="w-6 h-6" />
                ) : (
                  <FiTrendingDown className="w-6 h-6" />
                )}
                ${formatCurrency(Math.abs(totalDayChange))}
              </div>
              <div
                className={`text-sm font-medium ${
                  totalDayChangePercent >= 0 ? "text-green-300" : "text-red-300"
                }`}
              >
                {totalDayChangePercent >= 0 ? "+" : ""}
                {totalDayChangePercent.toFixed(2)}%
              </div>
            </div>

            <div className="group bg-gradient-to-br from-neutral-900/40 to-neutral-950/60 border border-neutral-800/40 rounded-2xl p-6 backdrop-blur-xl hover:border-neutral-700/50 transition-all duration-300 hover:-translate-y-1">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center border border-neutral-800/30 group-hover:scale-105 transition-transform duration-300">
                  <FiBarChart2 className="w-6 h-6 text-white" />
                </div>
                <div className="text-neutral-400 text-sm font-medium">P&L</div>
              </div>
              <div
                className={`text-3xl font-semibold mb-2 ${
                  totalGainLoss >= 0 ? "text-green-400" : "text-red-400"
                }`}
              >
                {totalGainLoss >= 0 ? "+" : ""}$
                {formatCurrency(Math.abs(totalGainLoss))}
              </div>
              <div
                className={`text-sm font-medium ${
                  totalGainLossPercent >= 0 ? "text-green-300" : "text-red-300"
                }`}
              >
                {totalGainLossPercent >= 0 ? "+" : ""}
                {totalGainLossPercent.toFixed(2)}% overall
              </div>
            </div>

            <div className="group bg-gradient-to-br from-neutral-900/40 to-neutral-950/60 border border-neutral-800/40 rounded-2xl p-6 backdrop-blur-xl hover:border-neutral-700/50 transition-all duration-300 hover:-translate-y-1">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center border border-neutral-800/30 group-hover:scale-105 transition-transform duration-300">
                  <BiPieChart className="w-6 h-6 text-white" />
                </div>
                <div className="text-neutral-400 text-sm font-medium">
                  Holdings
                </div>
              </div>
              <div className="text-white text-3xl font-semibold mb-2">
                {portfolio.length}
              </div>
              <div className="text-neutral-300 text-sm">Active positions</div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-neutral-900/40 to-neutral-950/60 border border-neutral-800/40 rounded-2xl backdrop-blur-xl overflow-hidden">
            <div className="p-6 border-b border-neutral-800/40">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-semibold text-white">
                  Your Holdings
                </h2>
                <div className="text-neutral-400 text-sm">Live market data</div>
              </div>
            </div>

            <div className="p-6">
              {loading ? (
                <div className="text-center py-16">
                  <div className="w-16 h-16 bg-neutral-800/30 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
                    <BiPieChart className="w-8 h-8 text-neutral-400" />
                  </div>
                  <div className="text-neutral-400 text-lg">
                    Loading portfolio...
                  </div>
                </div>
              ) : portfolio.length === 0 ? (
                <div className="text-center py-16">
                  <div className="w-20 h-20 bg-gradient-to-br from-white/10 to-white/5 rounded-2xl flex items-center justify-center mx-auto mb-6 border border-neutral-800/30">
                    <BiPieChart className="w-10 h-10 text-neutral-400" />
                  </div>
                  <h3 className="text-2xl font-semibold text-white mb-3">
                    Start Your Portfolio
                  </h3>
                  <p className="text-neutral-400 mb-8 max-w-md mx-auto leading-relaxed">
                    Add your first stock to begin tracking your investments with
                    real-time market data and analytics
                  </p>
                  <button
                    onClick={() => setShowAddModal(true)}
                    className="group flex items-center gap-3 bg-white text-neutral-950 px-8 py-4 rounded-xl font-medium hover:bg-neutral-200 transition-all duration-300 mx-auto shadow-lg"
                  >
                    <FiPlus className="w-5 h-5 group-hover:rotate-90 transition-transform duration-300" />
                    Add Your First Stock
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {portfolio.map((stock) => {
                    const gainLoss =
                      (stock.price - stock.purchasePrice!) * stock.shares;
                    const gainLossPercent =
                      ((stock.price - stock.purchasePrice!) /
                        stock.purchasePrice!) *
                      100;

                    return (
                      <div
                        key={stock.id || stock.symbol}
                        className="group bg-gradient-to-r from-neutral-900/20 to-neutral-900/10 rounded-2xl p-6 border border-neutral-800/20 hover:border-neutral-700/40 hover:bg-neutral-900/30 transition-all duration-300"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-6">
                            <div className="w-16 h-16 bg-gradient-to-br from-white/10 to-white/5 rounded-2xl flex items-center justify-center border border-neutral-800/30 group-hover:scale-105 transition-transform duration-300">
                              <span className="text-white font-bold text-lg">
                                {stock.symbol.charAt(0)}
                              </span>
                            </div>
                            <div>
                              <div className="text-white font-semibold text-lg mb-1">
                                {stock.symbol}
                              </div>
                              <div className="text-neutral-400 text-sm mb-2">
                                {stock.name}
                              </div>
                              <div className="text-neutral-500 text-xs">
                                {stock.shares} shares
                              </div>
                            </div>
                          </div>

                          <div className="text-center hidden md:block">
                            <div className="text-neutral-400 text-xs mb-1">
                              Current Price
                            </div>
                            <div className="text-white font-semibold text-lg">
                              ${stock.price.toFixed(2)}
                            </div>
                            <div
                              className={`text-sm flex items-center justify-center gap-1 ${
                                stock.changePercent >= 0
                                  ? "text-green-400"
                                  : "text-red-400"
                              }`}
                            >
                              {stock.changePercent >= 0 ? (
                                <BiTrendingUp className="w-3 h-3" />
                              ) : (
                                <BiTrendingDown className="w-3 h-3" />
                              )}
                              {stock.changePercent >= 0 ? "+" : ""}
                              {stock.changePercent.toFixed(2)}%
                            </div>
                          </div>

                          <div className="text-center hidden lg:block">
                            <div className="text-neutral-400 text-xs mb-1">
                              Purchase Price
                            </div>
                            <div className="text-neutral-300 font-medium">
                              ${stock.purchasePrice?.toFixed(2) || "N/A"}
                            </div>
                          </div>

                          <div className="text-center">
                            <div className="text-neutral-400 text-xs mb-1">
                              Gain/Loss
                            </div>
                            <div
                              className={`font-semibold ${
                                gainLoss >= 0
                                  ? "text-green-400"
                                  : "text-red-400"
                              }`}
                            >
                              {gainLoss >= 0 ? "+" : ""}$
                              {formatCurrency(Math.abs(gainLoss))}
                            </div>
                            <div
                              className={`text-sm ${
                                gainLossPercent >= 0
                                  ? "text-green-300"
                                  : "text-red-300"
                              }`}
                            >
                              {gainLossPercent >= 0 ? "+" : ""}
                              {gainLossPercent.toFixed(2)}%
                            </div>
                          </div>

                          <div className="text-right">
                            <div className="text-neutral-400 text-xs mb-1">
                              Total Value
                            </div>
                            <div className="text-white font-semibold text-lg">
                              ${formatCurrency(stock.totalValue)}
                            </div>
                            <div className="text-neutral-300 text-sm">
                              {(
                                (stock.totalValue / totalPortfolioValue) *
                                100
                              ).toFixed(1)}
                              % of portfolio
                            </div>
                          </div>

                          <div className="flex items-center gap-2 ml-4">
                            <button className="text-neutral-400 hover:text-white transition-colors duration-200 p-2 hover:bg-neutral-800/50 rounded-lg">
                              <FiEdit3 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => removeStock(stock.id!)}
                              className="text-neutral-400 hover:text-red-400 transition-colors duration-200 p-2 hover:bg-red-900/20 rounded-lg"
                            >
                              <FiTrash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-gradient-to-br from-neutral-900/90 to-neutral-950/90 border border-neutral-800/50 rounded-2xl p-8 max-w-md w-full backdrop-blur-xl shadow-2xl">
            <h3 className="text-2xl font-semibold text-white mb-8">
              Add Stock to Portfolio
            </h3>

            <div className="space-y-6">
              <div>
                <label className="block text-neutral-300 text-sm font-medium mb-3">
                  Stock Symbol
                </label>
                <input
                  type="text"
                  value={symbol}
                  onChange={(e) => setSymbol(e.target.value.toUpperCase())}
                  placeholder="e.g., AAPL, TSLA, GOOGL"
                  className="w-full bg-neutral-800/50 border border-neutral-700/50 rounded-xl px-4 py-4 text-white placeholder-neutral-400 focus:outline-none focus:border-neutral-600 focus:bg-neutral-800/70 transition-all duration-300"
                  disabled={isAdding}
                />
                <p className="text-neutral-400 text-xs mt-2">
                  Enter the stock symbol as it appears on exchanges
                </p>
              </div>

              <div>
                <label className="block text-neutral-300 text-sm font-medium mb-3">
                  Number of Shares
                </label>
                <input
                  type="number"
                  min="1"
                  value={shares}
                  onChange={(e) => setShares(parseInt(e.target.value) || 1)}
                  className="w-full bg-neutral-800/50 border border-neutral-700/50 rounded-xl px-4 py-4 text-white focus:outline-none focus:border-neutral-600 focus:bg-neutral-800/70 transition-all duration-300"
                  disabled={isAdding}
                />
              </div>

              {addError && (
                <div className="bg-red-900/20 border border-red-800/40 rounded-xl p-4">
                  <p className="text-red-400 text-sm font-medium">{addError}</p>
                </div>
              )}
            </div>

            <div className="flex gap-4 mt-8">
              <button
                onClick={closeModal}
                disabled={isAdding}
                className="flex-1 bg-neutral-800/50 text-neutral-300 px-6 py-4 rounded-xl font-medium hover:bg-neutral-800/70 transition-all duration-300 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleAddStock}
                disabled={!symbol.trim() || isAdding}
                className="flex-1 bg-white text-neutral-950 px-6 py-4 rounded-xl font-medium hover:bg-neutral-200 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
              >
                {isAdding ? "Adding..." : "Add to Portfolio"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashPortfolio;
