import { type Context, Hono } from "hono";
import authRouter from "./auth.routes.js";
import portfolioRouter from "./portfolio.routes.js";
import analyticsRouter from "./analytics.routes.js";

const router = new Hono();

router.get("/health", (c: Context) => {
  return c.json({
    status: 200,
    message: "OK",
    prettyMessage: "Server is running.",
  });
});

router.route("/auth", authRouter);
router.route("/portfolio", portfolioRouter);
router.route("/analytics", analyticsRouter);

export default router;
