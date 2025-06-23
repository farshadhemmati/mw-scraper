import { eq } from "drizzle-orm";
import { db } from "../db.js";
import { users } from "../schema/users.js";
import type { InsertUser } from "../types.js";

export const insertUser = async (user: InsertUser) => {
  const [newUser] = await db.insert(users).values(user).returning();
  if (!newUser) {
    throw new Error("Failed to insert user");
  }

  return newUser;
};

export const fetchUserByEmail = async (email: string) => {
  const [user] = await db.select().from(users).where(eq(users.email, email));
  return user || null;
};

export const fetchUserByID = async (id: string) => {
  const [user] = await db.select().from(users).where(eq(users.id, id));

  if (!user) {
    throw new Error("User not found");
  }

  return user;
};
