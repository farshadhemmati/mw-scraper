import { FiArrowRight } from "react-icons/fi";
import { useNavigate } from "react-router";

const Hero: React.FC = () => {
  const navigate = useNavigate();

  return (
    <section className="relative px-6 lg:px-8 py-24 min-h-screen flex items-center overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-neutral-900/20 via-neutral-950 to-neutral-900/30"></div>
      <div className="absolute top-1/3 left-1/3 w-64 h-64 bg-white/3 rounded-full blur-3xl"></div>
      <div className="absolute bottom-1/3 right-1/3 w-80 h-80 bg-neutral-900/30 rounded-full blur-3xl"></div>

      <div className="mx-auto max-w-6xl w-full relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-8">
            <div className="space-y-6">
              <div className="inline-flex items-center px-4 py-2 bg-white/5 border border-white/10 rounded-full text-sm text-neutral-200 backdrop-blur-sm">
                <span className="w-2 h-2 bg-white/60 rounded-full mr-2"></span>
                Portfolio Analytics Platform
              </div>
              <h1 className="text-5xl lg:text-6xl font-semibold text-white leading-tight tracking-tight">
                MW <span className="text-neutral-200 font-light">Scraper</span>
              </h1>
              <p className="text-lg text-neutral-200 font-light">
                Intelligent Stock Portfolio Analysis
              </p>
            </div>

            <p className="text-lg text-neutral-300 leading-relaxed max-w-lg">
              Market data analysis with AI-driven insights. Make informed
              investment decisions with portfolio management tools.
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <button
                onClick={() => navigate("/auth")}
                className="group flex items-center justify-center gap-3 bg-white text-neutral-950 px-8 py-4 rounded-xl font-medium text-base hover:bg-neutral-200 transition-all duration-300 shadow-lg"
              >
                Get Started
                <FiArrowRight className="group-hover:translate-x-0.5 transition-transform" />
              </button>
            </div>
          </div>

          <div className="relative">
            <div className="bg-gradient-to-br from-neutral-900/60 to-neutral-950/80 rounded-2xl p-8 border border-neutral-800/50 backdrop-blur-xl shadow-2xl">
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-white font-medium text-lg">
                    Portfolio Dashboard
                  </h3>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-neutral-900/40 rounded-xl p-5 border border-neutral-800/30">
                    <div className="text-neutral-400 text-sm mb-2">
                      Portfolio Value
                    </div>
                    <div className="text-white text-2xl font-semibold mb-1">
                      $124,567
                    </div>
                    <div className="text-neutral-200 text-sm">+2.1% today</div>
                  </div>
                  <div className="bg-neutral-900/40 rounded-xl p-5 border border-neutral-800/30">
                    <div className="text-neutral-400 text-sm mb-2">
                      Total Gain
                    </div>
                    <div className="text-white text-2xl font-semibold mb-1">
                      +$12,430
                    </div>
                    <div className="text-neutral-200 text-sm">
                      +11.1% overall
                    </div>
                  </div>
                </div>

                <div className="h-32 bg-neutral-900/30 rounded-xl flex items-end justify-between p-4 border border-neutral-800/20">
                  {[42, 58, 48, 72, 65, 85, 78, 88, 76].map((height, i) => (
                    <div
                      key={i}
                      className="bg-gradient-to-t from-neutral-700 to-white rounded-sm w-3"
                      style={{ height: `${height}%` }}
                    ></div>
                  ))}
                </div>

                <div className="space-y-3">
                  {[
                    {
                      symbol: "AAPL",
                      name: "Apple",
                      change: "+1.8%",
                      price: "$189.12",
                    },
                    {
                      symbol: "MSFT",
                      name: "Microsoft",
                      change: "+2.2%",
                      price: "$384.30",
                    },
                    {
                      symbol: "GOOGL",
                      name: "Alphabet",
                      change: "+1.4%",
                      price: "$138.21",
                    },
                  ].map((stock) => (
                    <div
                      key={stock.symbol}
                      className="flex items-center justify-between bg-neutral-900/20 rounded-lg p-4 border border-neutral-800/20 hover:bg-neutral-900/30 transition-all duration-200"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center text-white text-sm font-medium border border-neutral-800/30">
                          {stock.symbol[0]}
                        </div>
                        <div>
                          <div className="text-white font-medium text-sm">
                            {stock.symbol}
                          </div>
                          <div className="text-neutral-400 text-xs">
                            {stock.name}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-white font-medium text-sm">
                          {stock.price}
                        </div>
                        <div className="text-neutral-200 text-xs">
                          {stock.change}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
