import { serve } from "@hono/node-server";
import { type Context, Hono } from "hono";

import { ERROR_RESPONSES } from "./api/constants/errors.js";
import corsMiddleware from "./api/middlewares/cors.middleware.js";
import loggingMiddleware from "./api/middlewares/logging.middleware.js";
import router from "./api/routes/routes.js";
import { env } from "./config/env.js";
import logger from "./config/logger.js";

const app = new Hono();

app.use(loggingMiddleware);
app.use(corsMiddleware);

app.route("/api", router);

app.notFound((c: Context) => {
	return c.json(ERROR_RESPONSES.ROUTE_NOT_FOUND, 404);
});

serve(
	{
		fetch: app.fetch,
		port: env.PORT,
	},
	(info) => {
		logger.info(`Server is running on http://localhost:${info.port}`);
	},
);
