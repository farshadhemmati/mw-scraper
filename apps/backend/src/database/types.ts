import type { InferInsertModel, InferSelectModel } from "drizzle-orm";
import type { portfolio } from "./schema/portfolio.js";
import type { users } from "./schema/users.js";

export type InsertUser = InferInsertModel<typeof users>;
export type User = InferSelectModel<typeof users>;

export type InsertPortfolioItem = InferInsertModel<typeof portfolio>;
export type PortfolioItem = InferSelectModel<typeof portfolio>;
