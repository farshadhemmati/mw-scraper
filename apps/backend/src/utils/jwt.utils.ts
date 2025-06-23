import jwt from "jsonwebtoken";

import { env } from "../config/env.js";

export const generateJwt = (userId: string) => {
  return jwt.sign({ userId }, env.JWT_SECRET, {
    expiresIn: "24h",
  });
};

export const verifyJwt = (token: string) => {
  try {
    return jwt.verify(token, env.JWT_SECRET);
  } catch (error) {
    return null;
  }
};
