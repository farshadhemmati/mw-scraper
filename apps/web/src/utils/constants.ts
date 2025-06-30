export const API = {
  BASE_URL: () => import.meta.env.VITE_API_URL,
  ALPHA_VANTAGE_API_KEY: () => import.meta.env.VITE_ALPHA_VANTAGE_API_KEY,
  ENDPOINTS: {
    AUTH: {
      BASE_URL: () => '/auth',
      REGISTER: () => '/register',
      LOGIN: () => '/login',
      SESSION: () => '/session',
    },
    ANALYTICS: {
      BASE_URL: () => '/analytics',
      PORTFOLIO: () => '/portfolio',
      STOCK: (symbol: string) => `/stock/${symbol}`,
    },
  },
};
