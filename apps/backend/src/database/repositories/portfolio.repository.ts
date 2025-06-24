import { and, eq } from "drizzle-orm";
import { db } from "../db.js";
import { portfolio } from "../schema/portfolio.js";
import type { InsertPortfolioItem, PortfolioItem } from "../types.js";

export const createPortfolioItem = async (
  item: InsertPortfolioItem
): Promise<PortfolioItem> => {
  const [newItem] = await db.insert(portfolio).values(item).returning();
  return newItem;
};

export const getUserPortfolio = async (
  userId: string
): Promise<PortfolioItem[]> => {
  return await db.select().from(portfolio).where(eq(portfolio.userId, userId));
};

export const updatePortfolioItem = async (
  id: string,
  userId: string,
  updates: Partial<InsertPortfolioItem>
): Promise<PortfolioItem | null> => {
  const [updatedItem] = await db
    .update(portfolio)
    .set({ ...updates, updatedAt: new Date() })
    .where(and(eq(portfolio.id, id), eq(portfolio.userId, userId)))
    .returning();

  return updatedItem || null;
};

export const deletePortfolioItem = async (
  id: string,
  userId: string
): Promise<boolean> => {
  const result = await db
    .delete(portfolio)
    .where(and(eq(portfolio.id, id), eq(portfolio.userId, userId)))
    .returning();

  return result.length > 0;
};

export const findPortfolioItemBySymbol = async (
  userId: string,
  symbol: string
): Promise<PortfolioItem | null> => {
  const [item] = await db
    .select()
    .from(portfolio)
    .where(and(eq(portfolio.userId, userId), eq(portfolio.symbol, symbol)));

  return item || null;
};
