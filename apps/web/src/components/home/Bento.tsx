import { BiBrain } from "react-icons/bi";
import {
  FiDatabase,
  FiMonitor,
  FiPieChart,
  FiTrendingUp,
  FiZap,
} from "react-icons/fi";

const Bento: React.FC = () => {
  const features = [
    {
      icon: FiTrendingUp,
      title: "Market Data",
      description:
        "Live scraping of market trends and stock data with precision updates.",
      size: "normal",
    },
    {
      icon: BiBrain,
      title: "AI Sentiment Analysis",
      description:
        "Advanced machine learning models analyze market sentiment to predict movements.",
      size: "normal",
    },
    {
      icon: FiPieChart,
      title: "Portfolio Impact Analysis",
      description:
        "Comprehensive analysis showing how market changes affect your specific holdings and overall portfolio performance.",
      size: "wide",
    },
    {
      icon: FiDatabase,
      title: "Historical Data Integration",
      description:
        "Access extensive historical company data and integrate custom ML models.",
      size: "normal",
    },
    {
      icon: FiMonitor,
      title: "Dashboard",
      description: "Clean, intuitive interface with analytics.",
      size: "normal",
    },
    {
      icon: FiZap,
      title: "Smart Alerts",
      description:
        "Intelligent notifications for significant market movements affecting your portfolio.",
      size: "normal",
    },
  ];

  return (
    <section className="px-6 lg:px-8 py-24 relative">
      <div className="absolute inset-0 bg-gradient-to-b from-neutral-950 via-neutral-900/30 to-neutral-950"></div>

      <div className="mx-auto max-w-6xl relative z-10">
        <div className="text-center mb-16">
          <div className="inline-flex items-center px-4 py-2 bg-white/5 border border-white/10 rounded-full text-sm text-neutral-200 backdrop-blur-sm mb-6">
            <span className="w-2 h-2 bg-white/60 rounded-full mr-2"></span>
            Platform Capabilities
          </div>
          <h2 className="text-4xl lg:text-5xl font-semibold text-white mb-4 tracking-tight">
            <span className="text-neutral-200 font-light">Features</span>
          </h2>
          <p className="text-neutral-300 max-w-2xl mx-auto text-lg leading-relaxed">
            Enterprise-grade tools for sophisticated portfolio management and
            market analysis
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <div
                key={index}
                className={`group relative bg-gradient-to-br from-neutral-900/40 to-neutral-950/60 border border-neutral-800/40 rounded-2xl p-6 hover:border-neutral-700/50 transition-all duration-300 hover:-translate-y-1 backdrop-blur-xl ${
                  feature.size === "wide" ? "md:col-span-2 lg:col-span-1" : ""
                }`}
              >
                <div className="relative z-10">
                  <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center mb-6 group-hover:scale-105 transition-all duration-300 border border-neutral-800/30">
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-xl font-semibold text-white mb-3">
                    {feature.title}
                  </h3>
                  <p className="text-neutral-300 leading-relaxed">
                    {feature.description}
                  </p>
                </div>

                <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-2xl"></div>
              </div>
            );
          })}
        </div>

        <div className="bg-gradient-to-r from-neutral-900/40 to-neutral-950/60 rounded-2xl p-8 border border-neutral-700/40 backdrop-blur-xl">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { value: "500+", label: "Tracked Stocks" },
              { value: "96%", label: "Accuracy Rate" },
              { value: "24/7", label: "Monitoring" },
              { value: "<1s", label: "Update Speed" },
            ].map((stat, index) => (
              <div key={index} className="text-center group cursor-pointer">
                <div className="text-3xl font-bold text-white mb-2 group-hover:text-neutral-200 transition-colors duration-300">
                  {stat.value}
                </div>
                <div className="text-neutral-300 font-medium">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Bento;
