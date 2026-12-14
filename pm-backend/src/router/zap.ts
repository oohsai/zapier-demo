import { Router } from "express";
import { Prisma } from "@prisma/client";
import { authMiddleware } from "../middleware";
import { ZapCreateSchema } from "../types";
import { prismaClient } from "../db";

const router = Router();
router.use(authMiddleware);

const include = {
    action: { include: { type: true }, orderBy: { sortingOrder: "asc" } },
    trigger: { include: { type: true } }
} satisfies Prisma.ZapInclude;

router.post("/", async (req, res) => {
    const parsedData = ZapCreateSchema.safeParse(req.body);
    if (!parsedData.success) {
        return void res.status(400).json({ message: "Incorrect inputs" });
    }

    try {
        const zapId = await prismaClient.$transaction(async tx => {
            const zap = await tx.zap.create({
                data: {
                    userId: res.locals.userId,
                    triggerId: "",
                    action: {
                        create: parsedData.data.actions.map((x, index) => ({
                            actionId: x.availableActionId,
                            sortingOrder: index,
                            metadata: x.actionMetadata
                        }))
                    }
                }
            });

            const trigger = await tx.trigger.create({
                data: { triggerId: parsedData.data.availableTriggerId, zapId: zap.id }
            });

            await tx.zap.update({ where: { id: zap.id }, data: { triggerId: trigger.id } });

            return zap.id;
        });
        res.json({ zapId });
    } catch (e) {
        if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2003") {
            return void res.status(400).json({ message: "Unknown trigger or action" });
        }
        throw e;
    }
});

router.get("/", async (_req, res) => {
    const zaps = await prismaClient.zap.findMany({
        where: { userId: res.locals.userId },
        include,
        orderBy: { createdAt: "desc" }
    });
    res.json({ zaps });
});

router.get("/:zapId", async (req, res) => {
    const zap = await prismaClient.zap.findFirst({
        where: { id: req.params.zapId, userId: res.locals.userId },
        include
    });
    if (!zap) {
        return void res.status(404).json({ message: "Zap not found" });
    }
    res.json({ zap });
});

export const zapRouter = router;
