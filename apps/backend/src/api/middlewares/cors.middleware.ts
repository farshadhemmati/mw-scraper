import type { Context, Next } from "hono";
import { cors } from "hono/cors";

const corsMiddleware = async (c: Context, next: Next) => {
	const middleware = cors({
		origin: "*",
		credentials: true,
	});

	return middleware(c, next);
};

export default corsMiddleware;
