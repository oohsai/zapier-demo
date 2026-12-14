import { randomBytes, scrypt, timingSafeEqual } from "crypto";
import { promisify } from "util";

const derive = promisify(scrypt) as (password: string, salt: Buffer, length: number) => Promise<Buffer>;

export const isHashed = (stored: string) => stored.startsWith("scrypt$");

export async function hashPassword(password: string) {
    const salt = randomBytes(16);
    const key = await derive(password, salt, 64);
    return `scrypt$${salt.toString("hex")}$${key.toString("hex")}`;
}

export async function verifyPassword(password: string, stored: string) {
    // Accounts created before hashing hold plain text. Signin rehashes them.
    if (!isHashed(stored)) return password === stored;
    const [, salt, hash] = stored.split("$");
    const expected = Buffer.from(hash, "hex");
    const key = await derive(password, Buffer.from(salt, "hex"), expected.length);
    return timingSafeEqual(key, expected);
}
