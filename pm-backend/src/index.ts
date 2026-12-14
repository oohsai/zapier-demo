import express, { NextFunction, Request, Response } from "express";
import cors from "cors";
import { rateLimit } from "express-rate-limit";
import { CORS_ORIGIN, PORT } from "./config";
import { prismaClient } from "./db";
import { zapRouter } from "./router/zap";
import { userRouter } from "./router/user";
import { triggerRouter } from "./router/trigger";
import { actionRouter } from "./router/action";

const app = express();
app.disable("x-powered-by");
app.use(cors({ origin: CORS_ORIGIN.split(",") }));
app.use(express.json());

app.get("/health", async (_req, res) => {
    await prismaClient.$queryRaw`SELECT 1`;
    res.json({ status: "ok" });
});

// Counts per client IP. Set TRUST_PROXY to the number of proxies in front of the API.
app.set("trust proxy", Number(process.env.TRUST_PROXY) || 0);
app.use(["/api/v1/user/signin", "/api/v1/user/signup"], rateLimit({ windowMs: 15 * 60_000, limit: 20 }));
app.use("/api", rateLimit({ windowMs: 60_000, limit: 300 }));

app.use("/api/v1/user", userRouter);
app.use("/api/v1/zap", zapRouter);
app.use("/api/v1/trigger", triggerRouter);
app.use("/api/v1/action", actionRouter);

app.use((err: Error & { status?: number }, _req: Request, res: Response, _next: NextFunction) => {
    const status = err.status ?? 500;
    if (status >= 500) console.error(err);
    res.status(status).json({ message: status >= 500 ? "Internal server error" : "Invalid request" });
});

const server = app.listen(PORT, () => console.log(`API listens on port ${PORT}`));

for (const signal of ["SIGINT", "SIGTERM"] as const) {
    process.once(signal, () => server.close(() => prismaClient.$disconnect().then(() => process.exit(0))));
}
