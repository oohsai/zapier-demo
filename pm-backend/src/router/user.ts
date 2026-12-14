import { Router } from "express";
import jwt from "jsonwebtoken";
import { Prisma } from "@prisma/client";
import { authMiddleware } from "../middleware";
import { SigninSchema, SignUpSchema } from "../types";
import { prismaClient } from "../db";
import { JWT_PASSWORD } from "../config";
import { hashPassword, isHashed, verifyPassword } from "../password";

const router = Router();

router.post("/signup", async (req, res) => {
    const parsedData = SignUpSchema.safeParse(req.body);
    if (!parsedData.success) {
        return void res.status(400).json({ message: "Use a valid email and a password of 8 characters or more" });
    }

    try {
        await prismaClient.user.create({
            data: {
                email: parsedData.data.username,
                password: await hashPassword(parsedData.data.password),
                name: parsedData.data.name
            }
        });
    } catch (e) {
        if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
            return void res.status(409).json({ message: "User already exists" });
        }
        throw e;
    }

    res.json({ message: "Account created" });
});

router.post("/signin", async (req, res) => {
    const parsedData = SigninSchema.safeParse(req.body);
    if (!parsedData.success) {
        return void res.status(400).json({ message: "Incorrect inputs" });
    }
    const { username, password } = parsedData.data;

    const user = await prismaClient.user.findUnique({ where: { email: username } });
    if (!user || !(await verifyPassword(password, user.password))) {
        return void res.status(401).json({ message: "Incorrect email or password" });
    }

    if (!isHashed(user.password)) {
        await prismaClient.user.update({
            where: { email: username },
            data: { password: await hashPassword(password) }
        });
    }

    res.json({ token: jwt.sign({ id: user.id }, JWT_PASSWORD, { expiresIn: "7d" }) });
});

router.get("/", authMiddleware, async (_req, res) => {
    const user = await prismaClient.user.findFirst({
        where: { id: res.locals.userId },
        select: { name: true, email: true }
    });
    res.json({ user });
});

export const userRouter = router;
