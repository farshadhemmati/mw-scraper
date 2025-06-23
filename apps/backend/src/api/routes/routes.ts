import { type Context, Hono } from "hono";

const router = new Hono();

router.get("/health", (c: Context) => {
	return c.json({
		status: 200,
		message: "OK",
		prettyMessage: "Server is running.",
	});
});

export default router;
