import { test } from "node:test";
import assert from "node:assert/strict";
import { hashPassword, verifyPassword } from "./password";

test("accepts only the correct password", async () => {
    const stored = await hashPassword("correct horse");
    assert.notEqual(stored, "correct horse");
    assert.equal(await verifyPassword("correct horse", stored), true);
    assert.equal(await verifyPassword("wrong horse", stored), false);
});

test("accepts a legacy plain-text password", async () => {
    assert.equal(await verifyPassword("old-pass", "old-pass"), true);
    assert.equal(await verifyPassword("other", "old-pass"), false);
});
