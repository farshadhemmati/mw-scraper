import { Hono } from "hono";
import {
  addToPortfolio,
  getPortfolio,
  removeFromPortfolio,
  updatePortfolioShares,
} from "../controllers/portfolio.controller.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";

const portfolioRouter = new Hono();

portfolioRouter.use("*", authMiddleware);

portfolioRouter.post("/", addToPortfolio);
portfolioRouter.get("/", getPortfolio);
portfolioRouter.put("/:id", updatePortfolioShares);
portfolioRouter.delete("/:id", removeFromPortfolio);

export default portfolioRouter;
