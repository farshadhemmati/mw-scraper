import { useEffect, useState } from "react";
import { BiNews, BiTime, BiTrendingDown, BiTrendingUp } from "react-icons/bi";
import {
  FiArrowRight,
  FiBarChart2,
  FiClock,
  FiExternalLink,
  FiEye,
  FiRefreshCw,
  FiStar,
  FiTrendingUp,
} from "react-icons/fi";
import { useDash } from "../../hooks/dash";

const DashHome = () => {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const { majorIndices, trendingStocks, newsArticles, topGainers, topLosers } =
    useDash();

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    });
  };

  const handleNewsClick = (url: string) => {
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="min-h-screen bg-neutral-950 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-neutral-900/20 via-neutral-950 to-neutral-900/30"></div>
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-white/2 rounded-full blur-3xl"></div>
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-neutral-900/20 rounded-full blur-3xl"></div>

      <div className="relative z-10 p-6">
        <div className="max-w-7xl mx-auto space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1">
              <h1 className="text-3xl font-semibold text-white tracking-tight">
                Market News & Updates
              </h1>
              <div className="flex items-center gap-4 text-neutral-400 text-sm">
                <div className="flex items-center gap-2">
                  <FiClock className="w-4 h-4" />
                  <span>{formatTime(currentTime)} IST</span>
                </div>
              </div>
            </div>
            <button className="flex items-center gap-2 bg-white/10 border border-neutral-800/40 text-white px-4 py-2 rounded-lg font-medium hover:bg-white/20 transition-all duration-300 backdrop-blur-xl text-sm">
              <FiRefreshCw className="w-4 h-4" />
              Refresh
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
            <div className="lg:col-span-3">
              <div className="bg-gradient-to-br from-neutral-900/40 to-neutral-950/60 border border-neutral-800/40 rounded-xl p-4 backdrop-blur-xl">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                    <FiBarChart2 className="w-4 h-4" />
                    Market Indices
                  </h2>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {majorIndices.map((index, i) => (
                    <div key={i} className="text-center">
                      <div className="text-white font-semibold text-sm mb-1">
                        {index.name}
                      </div>
                      <div className="text-white text-lg font-bold mb-1">
                        {formatCurrency(index.value)}
                      </div>
                      <div
                        className={`text-xs font-medium ${
                          index.change >= 0 ? "text-green-400" : "text-red-400"
                        }`}
                      >
                        {index.change >= 0 ? "+" : ""}
                        {formatCurrency(index.change)} (
                        {index.changePercent >= 0 ? "+" : ""}
                        {index.changePercent}%)
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-neutral-900/40 to-neutral-950/60 border border-neutral-800/40 rounded-xl p-4 backdrop-blur-xl">
              <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                <FiTrendingUp className="w-4 h-4" />
                Quick Stats
              </h3>
              <div className="space-y-2">
                <div className="text-center py-2 bg-neutral-800/30 rounded-lg">
                  <div className="text-green-400 text-lg font-bold">1,247</div>
                  <div className="text-neutral-400 text-xs">Advances</div>
                </div>
                <div className="text-center py-2 bg-neutral-800/30 rounded-lg">
                  <div className="text-red-400 text-lg font-bold">892</div>
                  <div className="text-neutral-400 text-xs">Declines</div>
                </div>
                <div className="text-center py-2 bg-neutral-800/30 rounded-lg">
                  <div className="text-white text-lg font-bold">₹89.4K Cr</div>
                  <div className="text-neutral-400 text-xs">Turnover</div>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            <div className="lg:col-span-3 space-y-6">
              <div className="bg-gradient-to-br from-neutral-900/40 to-neutral-950/60 border border-neutral-800/40 rounded-2xl backdrop-blur-xl overflow-hidden">
                <div className="p-6 border-b border-neutral-800/40">
                  <h2 className="text-2xl font-semibold text-white flex items-center gap-3">
                    <BiNews className="w-6 h-6" />
                    Latest Market News
                  </h2>
                </div>
                <div className="p-6 space-y-6">
                  {newsArticles.map((article, i) => (
                    <div
                      key={i}
                      className="group cursor-pointer bg-gradient-to-r from-neutral-900/20 to-neutral-900/10 rounded-2xl p-6 border border-neutral-800/20 hover:border-neutral-700/40 hover:bg-neutral-900/30 transition-all duration-300 hover:-translate-y-1"
                      onClick={() => handleNewsClick(article.url)}
                    >
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="md:col-span-1">
                          <div className="relative overflow-hidden rounded-xl aspect-[4/3] bg-neutral-800/30">
                            <img
                              src={article.image}
                              alt={article.title}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src =
                                  "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjI1MCIgdmlld0JveD0iMCAwIDQwMCAyNTAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSI0MDAiIGhlaWdodD0iMjUwIiBmaWxsPSIjMjYyNjI2Ii8+CjxwYXRoIGQ9Ik0xNzUgMTAwSDIyNVYxNTBIMTc1VjEwMFoiIGZpbGw9IiM0MDQwNDAiLz4KPHN2Zz4K";
                              }}
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-neutral-900/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                            <div className="absolute top-3 right-3 w-8 h-8 bg-white/20 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 backdrop-blur-sm">
                              <FiExternalLink className="w-4 h-4 text-white" />
                            </div>
                          </div>
                        </div>
                        <div className="md:col-span-2 space-y-4">
                          <div className="space-y-3">
                            <h3 className="text-white font-semibold text-lg leading-tight group-hover:text-neutral-200 transition-colors duration-200">
                              {article.title}
                            </h3>
                            <p className="text-neutral-300 leading-relaxed">
                              {article.summary}
                            </p>
                          </div>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                              <span className="text-neutral-400 text-sm font-medium">
                                {article.source}
                              </span>
                              <div className="flex items-center gap-1 text-neutral-500 text-sm">
                                <BiTime className="w-4 h-4" />
                                {article.time}
                              </div>
                            </div>
                            <div className="flex items-center gap-2 text-neutral-400 group-hover:text-white transition-colors duration-200">
                              <span className="text-sm">Read more</span>
                              <FiArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-300" />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="bg-gradient-to-br from-neutral-900/40 to-neutral-950/60 border border-neutral-800/40 rounded-xl backdrop-blur-xl overflow-hidden">
                <div className="p-4 border-b border-neutral-800/40">
                  <h3 className="text-lg font-semibold text-white">Trending</h3>
                </div>
                <div className="p-4 space-y-3">
                  {trendingStocks.slice(0, 6).map((stock, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between py-2"
                    >
                      <div>
                        <div className="text-white font-medium text-sm">
                          {stock.symbol}
                        </div>
                        <div className="text-neutral-400 text-xs">
                          ₹{formatCurrency(stock.price)}
                        </div>
                      </div>
                      <div
                        className={`text-xs font-medium ${
                          stock.change >= 0 ? "text-green-400" : "text-red-400"
                        }`}
                      >
                        {stock.changePercent >= 0 ? "+" : ""}
                        {stock.changePercent}%
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-gradient-to-br from-neutral-900/40 to-neutral-950/60 border border-neutral-800/40 rounded-xl backdrop-blur-xl overflow-hidden">
                <div className="p-4 border-b border-neutral-800/40">
                  <h3 className="text-lg font-semibold text-white">Movers</h3>
                </div>
                <div className="p-4 space-y-4">
                  <div>
                    <h4 className="text-green-400 text-sm font-medium mb-2 flex items-center gap-1">
                      <BiTrendingUp className="w-3 h-3" />
                      Top Gainers
                    </h4>
                    {topGainers.map((stock, i) => (
                      <div
                        key={i}
                        className="flex justify-between text-xs py-1"
                      >
                        <span className="text-neutral-300">{stock.symbol}</span>
                        <span className="text-green-400 font-medium">
                          +{stock.changePercent}%
                        </span>
                      </div>
                    ))}
                  </div>
                  <div>
                    <h4 className="text-red-400 text-sm font-medium mb-2 flex items-center gap-1">
                      <BiTrendingDown className="w-3 h-3" />
                      Top Losers
                    </h4>
                    {topLosers.map((stock, i) => (
                      <div
                        key={i}
                        className="flex justify-between text-xs py-1"
                      >
                        <span className="text-neutral-300">{stock.symbol}</span>
                        <span className="text-red-400 font-medium">
                          {stock.changePercent}%
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-neutral-900/40 to-neutral-950/60 border border-neutral-800/40 rounded-xl p-4 backdrop-blur-xl">
                <h3 className="text-lg font-semibold text-white mb-4">
                  Quick Access
                </h3>
                <div className="space-y-2">
                  {[
                    { label: "Watchlist", icon: FiEye },
                    { label: "Portfolio", icon: FiBarChart2 },
                    { label: "Favorites", icon: FiStar },
                  ].map((action, i) => (
                    <button
                      key={i}
                      className="w-full flex items-center justify-between bg-neutral-800/30 hover:bg-neutral-800/50 rounded-lg p-3 transition-all duration-300 group"
                    >
                      <div className="flex items-center gap-2">
                        <action.icon className="w-4 h-4 text-neutral-400 group-hover:text-white" />
                        <span className="text-neutral-300 group-hover:text-white text-sm">
                          {action.label}
                        </span>
                      </div>
                      <FiArrowRight className="w-3 h-3 text-neutral-400 group-hover:text-white group-hover:translate-x-1 transition-all duration-300" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashHome;
