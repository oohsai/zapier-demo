import {
    clusterApiUrl,
    Connection,
    Keypair,
    LAMPORTS_PER_SOL,
    PublicKey,
    sendAndConfirmTransaction,
    SystemProgram,
    Transaction
} from "@solana/web3.js";

export function toLamports(amount: string, max = Number(process.env.SOL_MAX_AMOUNT || 0.1)) {
    const lamports = Math.round(Number(amount) * LAMPORTS_PER_SOL);
    if (!(lamports > 0 && lamports <= max * LAMPORTS_PER_SOL)) {
        throw new Error(`The amount must be more than 0 and at most ${max} SOL.`);
    }
    return lamports;
}

export async function sendSol(address: string, amount: string) {
    const lamports = toLamports(amount);
    const key = process.env.SOL_PRIVATE_KEY;
    if (!key) {
        throw new Error("Set SOL_PRIVATE_KEY to send SOL.");
    }
    let payer: Keypair;
    try {
        payer = Keypair.fromSecretKey(Uint8Array.from(JSON.parse(key)));
    } catch {
        // The parse error can contain part of the key, so do not forward it.
        throw new Error("SOL_PRIVATE_KEY is not a valid JSON byte array.");
    }

    // Devnet is fixed in code. These transfers never move real money.
    const connection = new Connection(clusterApiUrl("devnet"), "confirmed");
    const transaction = new Transaction().add(SystemProgram.transfer({
        fromPubkey: payer.publicKey,
        toPubkey: new PublicKey(address),
        lamports
    }));
    const signature = await sendAndConfirmTransaction(connection, transaction, [payer]);
    console.log(`Sent ${amount} SOL, signature ${signature}`);
}
