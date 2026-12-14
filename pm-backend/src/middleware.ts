import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { JWT_PASSWORD } from "./config";

export const authMiddleware = (req: Request, res: Response, next: NextFunction) => {
    try {
        const token = req.headers.authorization ?? "";
        const payload = jwt.verify(token, JWT_PASSWORD, { algorithms: ["HS256"] }) as { id: number };
        res.locals.userId = payload.id;
        next();
    } catch {
        res.status(403).json({ message: "Not logged in" });
    }
};
