import { type Context, Hono } from "hono";
import authRouter from "./auth.routes.js";

const router = new Hono();

router.get("/health", (c: Context) => {
  return c.json({
    status: 200,
    message: "OK",
    prettyMessage: "Server is running.",
  });
});

router.route("/auth", authRouter);

export default router;
