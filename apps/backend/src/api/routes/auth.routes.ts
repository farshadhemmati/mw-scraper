import { Hono } from "hono";
import {
  login,
  register,
  sessionCheck,
} from "../controllers/auth.controller.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";

const authRouter = new Hono();

authRouter.post("/register", register);
authRouter.post("/login", login);
authRouter.get("/session", authMiddleware, sessionCheck);

export default authRouter;
