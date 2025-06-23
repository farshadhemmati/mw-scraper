export const API = {
  BASE_URL: () => import.meta.env.VITE_API_URL,
  ENDPOINTS: {
    AUTH: {
      BASE_URL: () => "/auth",
      REGISTER: () => "/register",
      LOGIN: () => "/login",
      SESSION: () => "/session",
    },
  },
};
