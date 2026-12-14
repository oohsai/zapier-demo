import express, { NextFunction, Request, Response } from "express";
import { PrismaClient } from "@prisma/client";
import { rateLimit } from "express-rate-limit";

const PORT = Number(process.env.PORT) || 3002;
const client = new PrismaClient();

const app = express();
app.disable("x-powered-by");
app.set("trust proxy", Number(process.env.TRUST_PROXY) || 0);
app.use("/hooks", rateLimit({ windowMs: 60_000, limit: 60 }));
app.use(express.json());

app.get("/health", async (_req, res) => {
    await client.$queryRaw`SELECT 1`;
    res.json({ status: "ok" });
});

app.post("/hooks/catch/:userId/:zapId", async (req, res) => {
    const userId = Number(req.params.userId);
    const zapId = req.params.zapId;
    const zap = Number.isInteger(userId)
        ? await client.zap.findFirst({ where: { id: zapId, userId } })
        : null;
    if (!zap) {
        return void res.status(404).json({ message: "Zap not found" });
    }

    //store in db the new trigger + outbox also
    await client.$transaction(async tx => {
        const run = await tx.zapRun.create({
            data: { zapId, metadata: req.body ?? {} }
        });
        await tx.zapRunOutBox.create({
            data: { zapRunId: run.id }
        });
    });
    res.json({ message: "Webhook accepted" });
});

app.use((err: Error & { status?: number }, _req: Request, res: Response, _next: NextFunction) => {
    const status = err.status ?? 500;
    if (status >= 500) console.error(err);
    res.status(status).json({ message: status >= 500 ? "Internal server error" : "Invalid request" });
});

const server = app.listen(PORT, () => console.log(`Hooks listens on port ${PORT}`));

for (const signal of ["SIGINT", "SIGTERM"] as const) {
    process.once(signal, () => server.close(() => client.$disconnect().then(() => process.exit(0))));
}
