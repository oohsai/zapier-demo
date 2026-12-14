import { test } from "node:test";
import assert from "node:assert/strict";
import { parse } from "./parser";
import { toLamports } from "./solsender";
import { runAction } from "./actions";

test("fills placeholders from the webhook payload", () => {
    assert.equal(parse("Hi {user.name}", { user: { name: "Ada" } }), "Hi Ada");
    assert.equal(parse("Hi {missing.name}{constructor}", {}), "Hi ");
});

test("limits the SOL amount", () => {
    assert.equal(toLamports("0.05", 0.1), 50_000_000);
    for (const bad of ["0", "-1", "1", "abc", ""]) assert.throws(() => toLamports(bad, 0.1));
});

test("rejects a list of recipients", async () => {
    process.env.SMTP_URL = "smtp://localhost:1";
    process.env.MAIL_FROM = "app@example.com";
    await assert.rejects(runAction("email", { email: "{to}", body: "x" }, { to: "a@x.io,b@x.io" }), /one valid/);
});
