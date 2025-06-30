import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router";
import "./index.css";
import DashLayout from "./layouts/DashLayout";
import Auth from "./pages/Auth";
import GlobalError from "./pages/GlobalError";
import Home from "./pages/Home";
import NotFound from "./pages/NotFound";
import DashAnalytics from "./pages/dashboard/DashAnalytics";
import DashHome from "./pages/dashboard/DashHome";
import DashPortfolio from "./pages/dashboard/DashPortfolio";

const router = createBrowserRouter([
  {
    path: "/",
    element: <Home />,
    errorElement: <GlobalError />,
  },
  {
    path: "/auth",
    element: <Auth />,
  },
  {
    path: "/dashboard",
    element: <DashLayout />,
    children: [
      {
        index: true,
        element: <DashHome />,
      },
      {
        path: "portfolio",
        element: <DashPortfolio />,
      },
      {
        path: "analytics",
        element: <DashAnalytics />,
      },
    ],
  },
  {
    path: "*",
    element: <NotFound />,
  },
]);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>
);
