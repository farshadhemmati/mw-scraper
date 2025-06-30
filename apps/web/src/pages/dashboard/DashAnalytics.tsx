import React, { useEffect, useState } from "react";
import {
  BiBarChart,
  BiNews,
  BiTrendingDown,
  BiTrendingUp,
} from "react-icons/bi";
import { FiActivity, FiExternalLink, FiTarget } from "react-icons/fi";
import { GoAlert } from "react-icons/go";
import InfoModal from "../../components/dashboard/InfoModal";
import { useAnalytics, type StockAnalytics } from "../../hooks/analytics";

interface NewsItem {
  sentiment_score: number;
  relevance_score: number;
  competitive_factor: number;
  impact_score: number;
  reasoning: string;
  title: string;
  url: string;
  published_date: string;
  source_symbol: string;
  is_competitor_news: boolean;
}

interface ExtendedStockAnalytics extends StockAnalytics {
  news_sentiment?: NewsItem[];
}

const DashAnalytics: React.FC = () => {
  const { getPortfolioAnalytics, loading, error } = useAnalytics();
  const [analytics, setAnalytics] = useState<ExtendedStockAnalytics[]>([]);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [expandedNews, setExpandedNews] = useState<string | null>(null);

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
  const avgSentiment =
    analytics.length > 0
      ? analytics.reduce(
          (sum, item) => sum + (item.overall_sentiment_score ?? 0.5),
          0
        ) / analytics.length
      : 0.5;

  const getSentimentColor = (score: number) => {
    if (score >= 0.7) return "text-green-400";
    if (score >= 0.5) return "text-yellow-400";
    return "text-red-400";
  };

  const getImpactColor = (score: number) => {
    if (score >= 0.6) return "bg-green-900/30 text-green-400";
    if (score >= 0.4) return "bg-yellow-900/30 text-yellow-400";
    return "bg-red-900/30 text-red-400";
  };

  const SkeletonBox = ({ className = "" }: { className?: string }) => (
    <div className={`animate-pulse bg-neutral-800/60 rounded ${className}`} />
  );

  return (
    <>
      <InfoModal />
      <div className="min-h-screen bg-neutral-950 p-6">
        <div className="max-w-7xl mx-auto space-y-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <h1 className="text-3xl font-semibold text-white mb-2">
                Portfolio Analytics
              </h1>
              <p className="text-neutral-300">
                AI-powered predictions with live market data and sentiment
                analysis
              </p>
            </div>
            <div className="flex items-center gap-4">
              {lastUpdated && (
                <span className="text-neutral-400 text-sm">
                  Updated: {lastUpdated.toLocaleTimeString()}
                </span>
              )}
            </div>
          </div>

          {error && (
            <div className="bg-red-900/20 border border-red-800/40 rounded-xl p-4 flex items-center gap-3">
              <GoAlert className="w-5 h-5 text-red-400" />
              <p className="text-red-400">{error}</p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {loading ? (
              <>
                {[...Array(4)].map((_, i) => (
                  <div
                    key={i}
                    className="bg-gradient-to-br from-neutral-900/40 to-neutral-950/60 border border-neutral-800/40 rounded-2xl p-6 backdrop-blur-xl space-y-4"
                  >
                    <SkeletonBox className="h-5 w-1/3 mb-4" />
                    <SkeletonBox className="h-10 w-2/3 mb-2" />
                    <SkeletonBox className="h-4 w-1/2" />
                  </div>
                ))}
              </>
            ) : (
              <>
                <div className="bg-gradient-to-br from-neutral-900/40 to-neutral-950/60 border border-neutral-800/40 rounded-2xl p-6 backdrop-blur-xl">
                  <div className="flex items-center gap-3 mb-4">
                    <FiTarget className="w-5 h-5 text-blue-400" />
                    <span className="text-neutral-400 text-sm">
                      Predicted Impact
                    </span>
                  </div>
                  <div
                    className={`text-3xl font-semibold mb-2 ${
                      totalImpact >= 0 ? "text-green-400" : "text-red-400"
                    }`}
                  >
                    {totalImpact >= 0 ? "+" : ""}₹{totalImpact.toFixed(2)}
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
                    <BiNews className="w-5 h-5 text-purple-400" />
                    <span className="text-neutral-400 text-sm">
                      Avg Sentiment
                    </span>
                  </div>
                  <div
                    className={`text-3xl font-semibold mb-2 ${getSentimentColor(
                      avgSentiment
                    )}`}
                  >
                    {(avgSentiment * 100).toFixed(0)}%
                  </div>
                  <div className="text-neutral-400 text-xs">
                    {avgSentiment >= 0.6
                      ? "Positive"
                      : avgSentiment >= 0.4
                      ? "Neutral"
                      : "Negative"}
                  </div>
                </div>

                <div className="bg-gradient-to-br from-neutral-900/40 to-neutral-950/60 border border-neutral-800/40 rounded-2xl p-6 backdrop-blur-xl">
                  <div className="flex items-center gap-3 mb-4">
                    <FiActivity className="w-5 h-5 text-orange-400" />
                    <span className="text-neutral-400 text-sm">
                      News Articles
                    </span>
                  </div>
                  <div className="text-3xl font-semibold mb-2 text-white">
                    {analytics.reduce(
                      (sum, item) => sum + (item.news_sentiment?.length || 0),
                      0
                    )}
                  </div>
                  <div className="text-neutral-400 text-xs">analyzed</div>
                </div>
              </>
            )}
          </div>

          <div className="bg-gradient-to-br from-neutral-900/40 to-neutral-950/60 border border-neutral-800/40 rounded-2xl backdrop-blur-xl">
            <div className="p-6 border-b border-neutral-800/40">
              <h2 className="text-xl font-semibold text-white flex items-center gap-3">
                <BiBarChart className="w-5 h-5" />
                Stock Predictions & News Sentiment Analysis
              </h2>
            </div>
            <div className="p-6">
              {loading ? (
                <div className="text-center py-12">
                  <div className="text-neutral-400">
                    Analyzing live market data and news sentiment...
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
                <div className="space-y-6">
                  {analytics.map((stock, index) => (
                    <div
                      key={stock.symbol || index}
                      className="bg-neutral-900/20 rounded-xl border border-neutral-800/20 overflow-hidden"
                    >
                      <div className="p-4">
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
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-4">
                            <div className="text-right">
                              <div
                                className={`text-sm font-medium ${getSentimentColor(
                                  stock.overall_sentiment_score || 0.5
                                )}`}
                              >
                                Sentiment:{" "}
                                {(
                                  (stock.overall_sentiment_score || 0.5) * 100
                                ).toFixed(0)}
                                %
                              </div>
                              <div className="text-neutral-400 text-xs">
                                {stock.news_sentiment?.length || 0} articles
                                analyzed
                              </div>
                            </div>

                            {stock.news_sentiment &&
                              stock.news_sentiment.length > 0 && (
                                <button
                                  onClick={() =>
                                    setExpandedNews(
                                      expandedNews === stock.symbol
                                        ? null
                                        : stock.symbol
                                    )
                                  }
                                  className="flex items-center gap-2 text-blue-400 hover:text-blue-300 text-sm"
                                >
                                  <BiNews className="w-4 h-4" />
                                  {expandedNews === stock.symbol
                                    ? "Hide"
                                    : "View"}{" "}
                                  News
                                </button>
                              )}
                          </div>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                          <div>
                            <div className="text-neutral-400 text-xs mb-1">
                              Purchase Price
                            </div>
                            <div className="text-white font-medium">
                              ₹{stock.purchase_price?.toFixed(2) || "0.00"}
                            </div>
                          </div>

                          <div>
                            <div className="text-neutral-400 text-xs mb-1">
                              Current Price
                            </div>
                            <div className="text-white font-medium">
                              ₹{stock.current_price?.toFixed(2) || "0.00"}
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
                              {(
                                stock.current_return_from_purchase || 0
                              ).toFixed(2)}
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
                          </div>
                        </div>
                      </div>

                      {/* News Sentiment Section */}
                      {expandedNews === stock.symbol &&
                        stock.news_sentiment && (
                          <div className="border-t border-neutral-800/40 bg-neutral-950/30">
                            <div className="p-4">
                              <h4 className="text-white font-medium mb-4 flex items-center gap-2">
                                <BiNews className="w-4 h-4" />
                                Recent News Analysis
                              </h4>
                              <div className="space-y-3 max-h-96 overflow-y-auto">
                                {stock.news_sentiment
                                  .slice(0, 8)
                                  .map((news, newsIndex) => (
                                    <div
                                      key={newsIndex}
                                      className="bg-neutral-900/40 rounded-lg p-3 border border-neutral-800/20"
                                    >
                                      <div className="flex items-start justify-between gap-3 mb-2">
                                        <div className="flex-1">
                                          <h5 className="text-white text-sm font-medium mb-1 line-clamp-2">
                                            {news.title}
                                          </h5>
                                          <div className="flex items-center gap-2 text-xs text-neutral-400">
                                            <span>{news.source_symbol}</span>
                                            {news.is_competitor_news && (
                                              <span className="px-2 py-1 bg-orange-900/30 text-orange-400 rounded">
                                                Competitor
                                              </span>
                                            )}
                                            <span>
                                              {new Date(
                                                news.published_date
                                              ).toLocaleDateString()}
                                            </span>
                                          </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                          <span
                                            className={`px-2 py-1 rounded text-xs font-medium ${getImpactColor(
                                              news.impact_score
                                            )}`}
                                          >
                                            {(news.impact_score * 100).toFixed(
                                              0
                                            )}
                                            %
                                          </span>
                                          <a
                                            href={news.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-blue-400 hover:text-blue-300"
                                          >
                                            <FiExternalLink className="w-4 h-4" />
                                          </a>
                                        </div>
                                      </div>

                                      <div className="grid grid-cols-3 gap-3 text-xs">
                                        <div>
                                          <span className="text-neutral-400">
                                            Sentiment:
                                          </span>
                                          <span
                                            className={`ml-1 ${getSentimentColor(
                                              news.sentiment_score
                                            )}`}
                                          >
                                            {(
                                              news.sentiment_score * 100
                                            ).toFixed(0)}
                                            %
                                          </span>
                                        </div>
                                        <div>
                                          <span className="text-neutral-400">
                                            Relevance:
                                          </span>
                                          <span className="ml-1 text-white">
                                            {(
                                              news.relevance_score * 100
                                            ).toFixed(0)}
                                            %
                                          </span>
                                        </div>
                                        {/* <div>
                                      <span className="text-neutral-400">
                                        Impact:
                                      </span>
                                      <span className="ml-1 text-white">
                                        {(
                                          news.competitive_factor * 100
                                        ).toFixed(0)}
                                        %
                                      </span>
                                    </div> */}
                                      </div>

                                      <p className="text-neutral-300 text-xs mt-2 italic">
                                        {news.reasoning}
                                      </p>
                                    </div>
                                  ))}
                              </div>
                            </div>
                          </div>
                        )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default DashAnalytics;
