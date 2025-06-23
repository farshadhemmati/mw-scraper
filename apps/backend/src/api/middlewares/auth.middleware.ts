import type { Context, Next } from "hono";
import { fetchUserByID } from "../../database/repositories/user.repository.js";
import { verifyJwt } from "../../utils/jwt.utils.js";
import { ERROR_RESPONSES } from "../constants/errors.js";
import type { JwtPayload } from "jsonwebtoken";

export const authMiddleware = async (c: Context, next: Next) => {
  try {
    const authHeader = c.req.header("Authorization");

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return c.json(ERROR_RESPONSES.UNAUTHORIZED, 401);
    }

    const token = authHeader.substring(7);

    if (!token) {
      return c.json(ERROR_RESPONSES.UNAUTHORIZED, 401);
    }

    const payload = verifyJwt(token) as JwtPayload;
    if (!payload || !payload.userId) {
      return c.json(ERROR_RESPONSES.INVALID_TOKEN, 401);
    }

    try {
      const user = await fetchUserByID(payload.userId);

      if (user.deletedAt) {
        return c.json(ERROR_RESPONSES.UNAUTHORIZED, 401);
      }

      c.set("user", user);

      await next();
    } catch (error) {
      return c.json(ERROR_RESPONSES.USER_NOT_FOUND, 404);
    }
  } catch (error) {
    return c.json(ERROR_RESPONSES.INVALID_TOKEN, 401);
  }
};
