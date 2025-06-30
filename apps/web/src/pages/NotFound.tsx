import { FiArrowLeft, FiHome } from 'react-icons/fi';

const NotFound: React.FC = () => {
  return (
    <main className="w-screen h-screen flex items-center justify-center bg-gradient-to-br from-neutral-950 via-neutral-900 to-neutral-950 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-neutral-900/20 via-transparent to-neutral-900/30"></div>
      <div className="absolute top-1/4 left-1/4 w-80 h-80 bg-white/3 rounded-full blur-3xl"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-neutral-900/20 rounded-full blur-3xl"></div>

      <div className="text-center space-y-8 relative z-10 max-w-lg mx-auto px-6">
        <div className="space-y-6">
          <div className="text-7xl font-bold text-white">404</div>
          <h1 className="text-3xl lg:text-4xl font-semibold text-white tracking-tight">
            Page Not Found
          </h1>
          <p className="text-lg text-neutral-300 leading-relaxed">
            The page you're looking for doesn't exist or has been moved.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <a
            href="/"
            className="group inline-flex items-center justify-center gap-3 bg-white text-neutral-950 px-8 py-4 rounded-xl font-medium hover:bg-neutral-200 transition-all duration-300"
          >
            <FiHome className="w-5 h-5" />
            Go Home
          </a>

          <button
            onClick={() => window.history.back()}
            className="group inline-flex items-center justify-center gap-3 border border-neutral-700 text-neutral-200 px-8 py-4 rounded-xl font-medium hover:border-neutral-600 hover:bg-white/5 transition-all duration-300"
          >
            <FiArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
            Go Back
          </button>
        </div>
      </div>
    </main>
  );
};

export default NotFound;
