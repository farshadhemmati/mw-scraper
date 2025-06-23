import { FiPieChart, FiTrendingUp } from "react-icons/fi";

const InfoCard: React.FC = () => {
  const features = [
    {
      icon: FiTrendingUp,
      title: "Analytics",
      description:
        "Track portfolio performance with live market data and AI-powered insights.",
    },
    {
      icon: FiPieChart,
      title: "Smart Insights",
      description:
        "AI-driven market sentiment analysis and portfolio optimization recommendations.",
    },
  ];

  return (
    <div className="w-full bg-gradient-to-br from-neutral-900/60 to-neutral-950/80 flex items-center justify-center p-8 relative overflow-hidden">
      <div className="absolute top-1/4 left-1/4 w-32 h-32 bg-white/5 rounded-full blur-3xl"></div>
      <div className="absolute bottom-1/3 right-1/4 w-40 h-40 bg-neutral-900/30 rounded-full blur-3xl"></div>

      <div className="relative z-10 max-w-lg">
        <div className="text-center mb-12">
          <div className="inline-flex items-center px-4 py-2 bg-white/5 border border-white/10 rounded-full text-sm text-neutral-200 backdrop-blur-sm mb-6">
            <span className="w-2 h-2 bg-white/60 rounded-full mr-2"></span>
            MW Scraper
          </div>
          <h2 className="text-3xl font-semibold text-white mb-4">
            Professional Portfolio Management
          </h2>
          <p className="text-neutral-300 text-lg leading-relaxed">
            Intelligent market analysis and portfolio optimization.
          </p>
        </div>

        <div className="space-y-6">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <div
                key={index}
                className="flex items-start gap-4 p-4 bg-white/5 rounded-xl border border-white/10 backdrop-blur-sm hover:bg-white/10 transition-all duration-300"
              >
                <div className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center flex-shrink-0 border border-white/20">
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="text-white font-medium mb-1">
                    {feature.title}
                  </h3>
                  <p className="text-neutral-400 text-sm leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default InfoCard;
