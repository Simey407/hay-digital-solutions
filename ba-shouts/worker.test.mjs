import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {DatabaseSync} from "node:sqlite";
import {test} from "node:test";
import {parseAudio} from "./audio.mjs";
import worker from "./worker.mjs";

const origin = "https://collector.test";
const token = "a".repeat(64);

function audio(seconds) {
  const buf = Buffer.alloc(44 + seconds * 32000);
  buf.write("RIFF");
  buf.writeUInt32LE(buf.length - 8, 4);
  buf.write("WAVEfmt ", 8);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(16000, 24);
  buf.writeUInt32LE(32000, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write("data", 36);
  buf.writeUInt32LE(buf.length - 44, 40);
  return buf;
}

test("audio is bounded by actual frame count and container lengths", () => {
  assert.ok(parseAudio(audio(15).toString("base64")));
  assert.equal(parseAudio(audio(16).toString("base64")), null);
  const malformed = audio(1);
  malformed.writeUInt32LE(100, 40);
  assert.equal(parseAudio(malformed.toString("base64")), null);
  assert.equal(parseAudio(Buffer.from("not audio").toString("base64")), null);
});

test("campaign enforces consent, challenge, audio and rate limits", async (t) => {
  const db = new DatabaseSync(":memory:");
  t.after(() => db.close());
  db.exec(readFileSync(new URL("./schema.sql", import.meta.url), "utf8"));
  const wrap = (sql, params = []) => ({
    bind: (...args) => wrap(sql, args),
    first: () => db.prepare(sql).get(...params),
    all: () => ({results: db.prepare(sql).all(...params)}),
    run: () => ({meta: db.prepare(sql).run(...params)}),
  });
  const env = {DB: {prepare: wrap}, OPEN: "yes", ADMIN_TOKEN: token,
    RATE_SECRET: "b".repeat(64), TURNSTILE_SECRET: "local-fixture", TURNSTILE_SITEKEY: "fixture"};
  const turnstile = t.mock.method(globalThis, "fetch", async (_, options) => Response.json({
    success: options.body.get("response") === "valid", hostname: "collector.test", action: "ba-shout",
  }));
  const request = (path, method = "GET", body, admin = false) => worker.fetch(new Request(origin + path, {
    method,
    headers: {"Origin": origin, "Content-Type": "application/json",
      ...(admin && {Authorization: "Bearer " + token})},
    body: JSON.stringify(body),
  }), env);

  const shout = {team: "uppies", adult: true, consent: true, permission: true,
    nickname: "QA", token: "valid", audio: audio(1).toString("base64")};
  assert.equal((await request("/")).status, 200);
  assert.equal((await request("/admin")).status, 200);
  assert.equal((await request("/api/admin")).status, 401);
  assert.equal((await request("/api/shouts", "POST", shout)).status, 503);
  assert.equal((await request("/api/admin/campaign/open", "POST", undefined, true)).status, 200);
  assert.equal((await request("/api/shouts", "POST", {...shout, consent: false})).status, 400);
  assert.equal(turnstile.mock.callCount(), 0);
  assert.equal((await request("/api/shouts", "POST", {...shout, token: "bad"})).status, 403);
  assert.equal((await request("/api/shouts", "POST", {...shout, audio: "invalid"})).status, 400);
  for (let i = 0; i < 7; i++) {
    assert.equal((await request("/api/shouts", "POST", shout)).status, 201);
  }
  assert.equal((await request("/api/shouts", "POST", shout)).status, 429);
  const {items} = await (await request("/api/admin", "GET", undefined, true)).json();
  assert.equal(items.length, 7);
  assert.equal(items[0].state, "pending");
});
