import { Hono } from "hono";
import {
  getPortfolioAnalytics,
  getStockAnalytics,
} from "../controllers/analytics.controller.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";

const analyticsRouter = new Hono();

analyticsRouter.use("*", authMiddleware);

analyticsRouter.get("/portfolio", getPortfolioAnalytics);

analyticsRouter.get("/stock/:symbol", getStockAnalytics);

export default analyticsRouter;
