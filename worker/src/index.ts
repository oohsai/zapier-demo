import { PrismaClient } from "@prisma/client";
import { Kafka } from "kafkajs";
import { runAction } from "./actions";

const client = new PrismaClient();

const TOPIC_NAME = "zap-events";

const kafka = new Kafka({
    clientId: "worker",
    brokers: (process.env.KAFKA_BROKERS || "localhost:9092").split(",")
});


async function main() {
    const admin = kafka.admin();
    await admin.connect();
    await admin.createTopics({ topics: [{ topic: TOPIC_NAME }], waitForLeaders: true });
    await admin.disconnect();

    const consumer = kafka.consumer({ groupId: "main-worker" });
    await consumer.connect();

    const producer = kafka.producer();
    await producer.connect();

    await consumer.subscribe({ topic: TOPIC_NAME, fromBeginning: true });

    for (const signal of ["SIGINT", "SIGTERM"] as const) {
        process.once(signal, async () => {
            await consumer.disconnect();
            await producer.disconnect();
            await client.$disconnect();
            process.exit(0);
        });
    }

    await consumer.run({
        autoCommit: false,
        eachMessage: async ({ partition, message, heartbeat }) => {
            const commit = () => consumer.commitOffsets([{
                topic: TOPIC_NAME,
                partition,
                offset: (BigInt(message.offset) + BigInt(1)).toString()
            }]);

            let zapRunId: string, stage: number;
            try {
                ({ zapRunId, stage } = JSON.parse(message.value?.toString() ?? ""));
                if (typeof zapRunId !== "string" || !Number.isInteger(stage)) throw new Error("Bad fields");
            } catch {
                console.error(`Skipped an invalid message at offset ${message.offset}`);
                return commit();
            }

            const run = await client.zapRun.findUnique({
                where: { id: zapRunId },
                include: { zap: { include: { action: true } } }
            });
            const action = run?.zap.action.find(x => x.sortingOrder === stage);
            if (!run || !action) {
                console.error(`No action for run ${zapRunId} at stage ${stage}`);
                return commit();
            }

            const beat = setInterval(() => heartbeat().catch(() => {}), 3000);
            try {
                await runAction(action.actionId, action.metadata, run.metadata);
                console.log(`Run ${zapRunId} stage ${stage} (${action.actionId}) is complete`);
            } catch (e) {
                // No automatic retry: a retry can send the same email or money twice.
                console.error(`Run ${zapRunId} stopped at stage ${stage} (${action.actionId}):`, e);
                return commit();
            } finally {
                clearInterval(beat);
            }

            if (run.zap.action.some(x => x.sortingOrder === stage + 1)) {
                await producer.send({
                    topic: TOPIC_NAME,
                    messages: [{ key: zapRunId, value: JSON.stringify({ zapRunId, stage: stage + 1 }) }]
                });
            }

            await commit();
        },
    });
}

main().catch(e => {
    console.error(e);
    process.exit(1);
});
