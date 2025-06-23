import { FiGithub } from "react-icons/fi";

const Footer: React.FC = () => {
  return (
    <footer className="relative border-t border-neutral-800/50 bg-gradient-to-b from-neutral-900/60 to-neutral-950">
      <div className="mx-auto max-w-6xl px-6 py-32 lg:px-8 relative z-10">
        <div className="flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="text-center md:text-left">
            <h3 className="text-2xl font-semibold text-white mb-3">
              MW Scraper
            </h3>
            <p className="text-neutral-300 max-w-md">
              Stock portfolio analysis with market data and AI-driven insights
            </p>
          </div>

          <div className="flex items-center">
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-3 text-neutral-300 hover:text-white transition-all duration-300 bg-neutral-900/40 hover:bg-neutral-800/60 px-5 py-3 rounded-xl border border-neutral-700/40 hover:border-neutral-600/50 backdrop-blur-sm"
            >
              <FiGithub className="w-5 h-5 group-hover:scale-105 transition-transform duration-300" />
              <span className="font-medium">GitHub</span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
