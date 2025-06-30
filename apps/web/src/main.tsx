import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router';
import './index.css';
import DashLayout from './layouts/DashLayout';
import Auth from './pages/Auth';
import GlobalError from './pages/GlobalError';
import Home from './pages/Home';
import NotFound from './pages/NotFound';
import DashAnalytics from './pages/dashboard/DashAnalytics';
import DashHome from './pages/dashboard/DashHome';
import DashPortfolio from './pages/dashboard/DashPortfolio';

const router = createBrowserRouter([
  {
    path: '/',
    element: <Home />,
    errorElement: <GlobalError />,
  },
  {
    path: '/auth',
    element: <Auth />,
    errorElement: <GlobalError />,
  },
  {
    path: '/dashboard',
    element: <DashLayout />,
    errorElement: <GlobalError />,
    children: [
      {
        index: true,
        element: <DashHome />,
        errorElement: <GlobalError />,
      },
      {
        path: 'portfolio',
        element: <DashPortfolio />,
        errorElement: <GlobalError />,
      },
      {
        path: 'analytics',
        element: <DashAnalytics />,
        errorElement: <GlobalError />,
      },
    ],
  },
  {
    path: '*',
    element: <NotFound />,
  },
]);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
