const secret = process.env.JWT_PASSWORD;
if (!secret || secret.length < 16) {
    throw new Error("Set JWT_PASSWORD to a secret of 16 characters or more.");
}

export const JWT_PASSWORD: string = secret;
export const PORT = Number(process.env.PORT) || 3000;
export const CORS_ORIGIN = process.env.CORS_ORIGIN || "http://localhost:3001";
