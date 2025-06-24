import { useState } from "react";
import { BiPieChart } from "react-icons/bi";
import { FiPlus, FiTrash2, FiTrendingDown, FiTrendingUp } from "react-icons/fi";
import { usePortfolio } from "../../hooks/portfolio";

const DashHome: React.FC = () => {
  const {
    portfolio,
    addStock,
    removeStock,
    totalPortfolioValue,
    totalDayChange,
    totalDayChangePercent,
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

  return (
    <div className="min-h-screen bg-neutral-950 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h1 className="text-3xl font-semibold text-white mb-2">
              Portfolio Dashboard
            </h1>
            <p className="text-neutral-300">
              Track and manage your stock investments
            </p>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            disabled={loading}
            className="flex items-center gap-2 bg-white text-neutral-950 px-6 py-3 rounded-xl font-medium hover:bg-neutral-200 transition-all duration-300 disabled:opacity-50"
          >
            <FiPlus className="w-4 h-4" />
            Add Stock
          </button>
        </div>

        {error && (
          <div className="bg-red-900/20 border border-red-800/40 rounded-xl p-4">
            <p className="text-red-400">{error}</p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-gradient-to-br from-neutral-900/40 to-neutral-950/60 border border-neutral-800/40 rounded-2xl p-6 backdrop-blur-xl">
            <div className="text-neutral-400 text-sm mb-2">
              Total Portfolio Value
            </div>
            <div className="text-white text-3xl font-semibold mb-2">
              $
              {totalPortfolioValue.toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </div>
          </div>
          <div className="bg-gradient-to-br from-neutral-900/40 to-neutral-950/60 border border-neutral-800/40 rounded-2xl p-6 backdrop-blur-xl">
            <div className="text-neutral-400 text-sm mb-2">Today's Change</div>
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
              $
              {Math.abs(totalDayChange).toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </div>
            <div
              className={`text-sm ${
                totalDayChangePercent >= 0 ? "text-green-300" : "text-red-300"
              }`}
            >
              {totalDayChangePercent >= 0 ? "+" : ""}
              {totalDayChangePercent.toFixed(2)}%
            </div>
          </div>
          <div className="bg-gradient-to-br from-neutral-900/40 to-neutral-950/60 border border-neutral-800/40 rounded-2xl p-6 backdrop-blur-xl">
            <div className="text-neutral-400 text-sm mb-2">Holdings</div>
            <div className="text-white text-3xl font-semibold mb-2">
              {portfolio.length}
            </div>
            <div className="text-neutral-300 text-sm">Active positions</div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-neutral-900/40 to-neutral-950/60 border border-neutral-800/40 rounded-2xl backdrop-blur-xl">
          <div className="p-6 border-b border-neutral-800/40">
            <h2 className="text-xl font-semibold text-white">Your Holdings</h2>
          </div>
          <div className="p-6">
            {loading ? (
              <div className="text-center py-12">
                <div className="text-neutral-400">Loading portfolio...</div>
              </div>
            ) : portfolio.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-neutral-800/30 rounded-full flex items-center justify-center mx-auto mb-4">
                  <BiPieChart className="w-8 h-8 text-neutral-400" />
                </div>
                <h3 className="text-lg font-medium text-white mb-2">
                  No stocks in portfolio
                </h3>
                <p className="text-neutral-400 mb-6">
                  Add your first stock to start tracking your portfolio
                </p>
                <button
                  onClick={() => setShowAddModal(true)}
                  className="flex items-center gap-2 bg-white text-neutral-950 px-6 py-3 rounded-xl font-medium hover:bg-neutral-200 transition-all duration-300 mx-auto"
                >
                  <FiPlus className="w-4 h-4" />
                  Add Stock
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {portfolio.map((stock) => (
                  <div
                    key={stock.id || stock.symbol}
                    className="flex items-center justify-between bg-neutral-900/20 rounded-xl p-4 border border-neutral-800/20 hover:bg-neutral-900/30 transition-all duration-200"
                  >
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
                          {stock.name}
                        </div>
                      </div>
                    </div>
                    <div className="text-center">
                      <div className="text-white font-medium">
                        {stock.shares} shares
                      </div>
                      <div className="text-neutral-400 text-sm">
                        Purchased: ${stock.purchasePrice?.toFixed(2) || "N/A"}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-white font-medium">
                        $
                        {stock.totalValue.toLocaleString(undefined, {
                          minimumFractionDigits: 2,
                        })}
                      </div>
                      <div
                        className={`text-sm flex items-center gap-1 ${
                          stock.changePercent >= 0
                            ? "text-green-400"
                            : "text-red-400"
                        }`}
                      >
                        {stock.changePercent >= 0 ? (
                          <FiTrendingUp className="w-3 h-3" />
                        ) : (
                          <FiTrendingDown className="w-3 h-3" />
                        )}
                        {stock.changePercent >= 0 ? "+" : ""}
                        {stock.changePercent.toFixed(2)}%
                      </div>
                    </div>
                    <button
                      onClick={() => removeStock(stock.id!)}
                      className="text-neutral-400 hover:text-red-400 transition-colors duration-200 p-2"
                    >
                      <FiTrash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-neutral-900/90 border border-neutral-800/50 rounded-2xl p-6 max-w-md w-full backdrop-blur-xl">
            <h3 className="text-xl font-semibold text-white mb-6">
              Add Stock to Portfolio
            </h3>

            <div className="space-y-4">
              <div>
                <label className="block text-neutral-300 text-sm font-medium mb-2">
                  Stock Symbol
                </label>
                <input
                  type="text"
                  value={symbol}
                  onChange={(e) => setSymbol(e.target.value.toUpperCase())}
                  placeholder="e.g., AAPL, TSLA, SBIN"
                  className="w-full bg-neutral-800/50 border border-neutral-700/50 rounded-xl px-4 py-3 text-white placeholder-neutral-400 focus:outline-none focus:border-neutral-600"
                  disabled={isAdding}
                />
                <p className="text-neutral-400 text-xs mt-1">
                  Enter the stock symbol as it appears on MarketWatch
                </p>
              </div>

              <div>
                <label className="block text-neutral-300 text-sm font-medium mb-2">
                  Number of Shares
                </label>
                <input
                  type="number"
                  min="1"
                  value={shares}
                  onChange={(e) => setShares(parseInt(e.target.value) || 1)}
                  className="w-full bg-neutral-800/50 border border-neutral-700/50 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-neutral-600"
                  disabled={isAdding}
                />
              </div>

              {addError && (
                <div className="bg-red-900/20 border border-red-800/40 rounded-xl p-3">
                  <p className="text-red-400 text-sm">{addError}</p>
                </div>
              )}
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={closeModal}
                disabled={isAdding}
                className="flex-1 bg-neutral-800/50 text-neutral-300 px-6 py-3 rounded-xl font-medium hover:bg-neutral-800/70 transition-all duration-300 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleAddStock}
                disabled={!symbol.trim() || isAdding}
                className="flex-1 bg-white text-neutral-950 px-6 py-3 rounded-xl font-medium hover:bg-neutral-200 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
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

export default DashHome;
