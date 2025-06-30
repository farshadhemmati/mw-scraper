import { FiHome, FiLogOut, FiTrendingUp, FiUser } from "react-icons/fi";
import { useLocation, useNavigate } from "react-router";

const Sidebar: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    { icon: FiHome, label: "Dashboard", path: "/dashboard" },
    { icon: FiUser, label: "Portfolio", path: "/dashboard/portfolio" },
    { icon: FiTrendingUp, label: "Analytics", path: "/dashboard/analytics" },
  ];

  return (
    <aside className="fixed left-0 top-0 h-full w-64 bg-neutral-900/40 border-r border-neutral-800/50 backdrop-blur-xl z-50 hidden lg:block">
      <div className="p-6">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center">
            <span className="text-neutral-950 font-bold text-sm">MW</span>
          </div>
          <span className="text-white font-semibold text-lg">MW Scraper</span>
        </div>

        <nav className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;

            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                  isActive
                    ? "bg-white/10 text-white border border-neutral-700/50"
                    : "text-neutral-300 hover:text-white hover:bg-neutral-800/30"
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="font-medium">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="absolute bottom-6 left-6 right-6">
          <button
            onClick={() => navigate("/")}
            className="w-full flex items-center gap-3 px-4 py-3 text-neutral-300 hover:text-white hover:bg-neutral-800/30 rounded-xl transition-all duration-200"
          >
            <FiLogOut className="w-5 h-5" />
            <span className="font-medium">Sign Out</span>
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
