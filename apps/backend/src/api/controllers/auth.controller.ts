import type { Context } from "hono";
import { v4 as uuidv4 } from "uuid";

import {
  fetchUserByEmail,
  insertUser,
} from "../../database/repositories/user.repository.js";
import { hashPassword, verifyPassword } from "../../utils/hash.utils.js";
import { generateJwt } from "../../utils/jwt.utils.js";
import { ERROR_RESPONSES } from "../constants/errors.js";

export const register = async (c: Context) => {
  try {
    const { email, password } = await c.req.json();

    if (!email || !password) {
      return c.json(ERROR_RESPONSES.BAD_REQUEST, 400);
    }

    const existingUser = await fetchUserByEmail(email);
    if (existingUser) {
      return c.json(ERROR_RESPONSES.USER_ALREADY_EXISTS, 409);
    }

    const passwordHash = await hashPassword(password);
    if (!passwordHash) {
      return c.json(ERROR_RESPONSES.INTERNAL_SERVER_ERROR, 500);
    }

    const userData = {
      id: uuidv4(),
      email,
      passwordHash,
    };

    const newUser = await insertUser(userData);
    const token = generateJwt(newUser.id);

    return c.json(
      {
        data: {
          token,
          user: {
            id: newUser.id,
            email: newUser.email,
          },
        },
      },
      201
    );
  } catch (error) {
    console.error("Registration error:", error);
    return c.json(ERROR_RESPONSES.INTERNAL_SERVER_ERROR, 500);
  }
};

export const login = async (c: Context) => {
  try {
    const { email, password } = await c.req.json();

    if (!email || !password) {
      return c.json(ERROR_RESPONSES.BAD_REQUEST, 400);
    }

    const user = await fetchUserByEmail(email);
    if (!user) {
      return c.json(ERROR_RESPONSES.INVALID_CREDENTIALS, 401);
    }

    const isValidPassword = await verifyPassword(password, user.passwordHash);

    if (!isValidPassword) {
      return c.json(ERROR_RESPONSES.INVALID_CREDENTIALS, 401);
    }

    const token = generateJwt(user.id);

    return c.json(
      {
        data: {
          token,
          user: {
            id: user.id,
            email: user.email,
          },
        },
      },
      200
    );
  } catch (error) {
    console.error("Login error:", error);
    return c.json(ERROR_RESPONSES.INTERNAL_SERVER_ERROR, 500);
  }
};

export const sessionCheck = async (c: Context) => {
  try {
    const user = c.get("user");

    return c.json(
      {
        data: {
          user: {
            id: user.id,
            email: user.email,
          },
        },
      },
      200
    );
  } catch (error) {
    console.error("Session check error:", error);
    return c.json(ERROR_RESPONSES.UNAUTHORIZED, 401);
  }
};
