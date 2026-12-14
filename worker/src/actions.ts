import { parse } from "./parser";
import { sendEmail } from "./emailer";
import { sendSol } from "./solsender";

export async function runAction(type: string, metadata: unknown, values: unknown) {
    const fields = (metadata ?? {}) as Record<string, unknown>;
    const field = (name: string) => parse(fields[name], values).trim();

    if (type === "email") return sendEmail(field("email"), field("body"));
    if (type === "send-sol") return sendSol(field("address"), field("amount"));
    throw new Error(`Unknown action type: ${type}`);
}
