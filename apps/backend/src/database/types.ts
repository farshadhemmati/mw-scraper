import type { InferInsertModel, InferSelectModel } from "drizzle-orm";
import type { users } from "./schema/users.js";

export type InsertUser = InferInsertModel<typeof users>;
export type User = InferSelectModel<typeof users>;
