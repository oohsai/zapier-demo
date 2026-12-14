import { PrismaClient } from "@prisma/client";
import { Kafka } from "kafkajs";

const client = new PrismaClient();

const TOPIC_NAME = "zap-events";

const kafka = new Kafka({
    clientId: "outbox-processor",
    brokers: (process.env.KAFKA_BROKERS || "localhost:9092").split(",")
});

let running = true;
for (const signal of ["SIGINT", "SIGTERM"] as const) {
    process.once(signal, () => { running = false; });
}

async function main() {
    const admin = kafka.admin();
    await admin.connect();
    await admin.createTopics({ topics: [{ topic: TOPIC_NAME }], waitForLeaders: true });
    await admin.disconnect();

    const producer = kafka.producer();
    await producer.connect();

    // Run one instance only. Two instances publish the same rows twice.
    while (running) {
        const pendingRows = await client.zapRunOutBox.findMany({ take: 10 });

        if (pendingRows.length) {
            await producer.send({
                topic: TOPIC_NAME,
                messages: pendingRows.map(r => ({
                    key: r.zapRunId,
                    value: JSON.stringify({ zapRunId: r.zapRunId, stage: 0 })
                }))
            });
            await client.zapRunOutBox.deleteMany({
                where: { id: { in: pendingRows.map(x => x.id) } }
            });
        } else {
            await new Promise(r => setTimeout(r, 3000));
        }
    }

    await producer.disconnect();
    await client.$disconnect();
}

main().catch(e => {
    console.error(e);
    process.exit(1);
});
