import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

export const generateJwt = (userId: string) => {
  const token = jwt.sign({ userId }, env.JWT_SECRET, {
    expiresIn: "24h",
  });

  return token;
};

export const verifyJwt = (token: string) => {
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET);
    return decoded;
  } catch (error) {
    console.error("JWT verification error:", error);
    throw error;
  }
};
