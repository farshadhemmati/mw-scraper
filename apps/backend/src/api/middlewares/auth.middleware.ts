import type { Context, Next } from "hono";
import type { JwtPayload } from "jsonwebtoken";
import { fetchUserByID } from "../../database/repositories/user.repository.js";
import { verifyJwt } from "../../utils/jwt.utils.js";

export const authMiddleware = async (c: Context, next: Next) => {
  const requestId = Math.random().toString(36).substring(7);

  try {
    const authHeader = c.req.header("Authorization");

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return c.json(
        {
          status: 401,
          message: "Authorization header required",
          details:
            "Missing or invalid Authorization header format. Expected: Bearer <token>",
        },
        401
      );
    }

    const token = authHeader.substring(7);

    if (!token) {
      return c.json(
        {
          status: 401,
          message: "Token missing",
          details: "No token found in Authorization header",
        },
        401
      );
    }

    const tokenParts = token.split(".");
    if (tokenParts.length !== 3) {
      return c.json(
        {
          status: 401,
          message: "Invalid token format",
          details: "JWT token must have 3 parts separated by dots",
        },
        401
      );
    }

    let payload: JwtPayload;
    try {
      const verified = verifyJwt(token);

      if (!verified) {
        return c.json(
          {
            status: 401,
            message: "Invalid token",
            details: "Token verification failed",
          },
          401
        );
      }

      payload = verified as JwtPayload;
    } catch (jwtError: any) {
      console.error(`[${requestId}] JWT verification failed:`, {
        name: jwtError.name,
        message: jwtError.message,
        expiredAt: jwtError.expiredAt,
      });

      let errorMessage = "Invalid token";
      if (jwtError.name === "TokenExpiredError") {
        errorMessage = "Token expired";
      } else if (jwtError.name === "JsonWebTokenError") {
        errorMessage = "Malformed token";
      }

      return c.json(
        {
          status: 401,
          message: errorMessage,
          details: jwtError.message,
        },
        401
      );
    }

    if (!payload || !payload.userId) {
      return c.json(
        {
          status: 401,
          message: "Invalid token payload",
          details: "Token payload missing required userId field",
        },
        401
      );
    }

    try {
      const user = await fetchUserByID(payload.userId);

      if (!user) {
        return c.json(
          {
            status: 404,
            message: "User not found",
            details: "User account does not exist",
          },
          404
        );
      }

      if (user.deletedAt) {
        return c.json(
          {
            status: 401,
            message: "Account no longer active",
            details: "User account has been deleted",
          },
          401
        );
      }

      c.set("user", user);

      await next();
    } catch (userError: any) {
      console.error(`[${requestId}] Error fetching user:`, {
        message: userError.message,
        stack: userError.stack,
        userId: payload.userId,
      });
      return c.json(
        {
          status: 500,
          message: "User lookup failed",
          details: "Internal error while fetching user data",
        },
        500
      );
    }
  } catch (error: any) {
    console.error(`[${requestId}] Auth middleware unexpected error:`, {
      message: error.message,
      stack: error.stack,
      url: c.req.url,
      method: c.req.method,
    });
    return c.json(
      {
        status: 401,
        message: "Authentication failed",
        details: "Unexpected authentication error",
      },
      401
    );
  }
};
