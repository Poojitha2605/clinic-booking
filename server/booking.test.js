import test from "node:test";
import assert from "node:assert";
import { pool } from "./db.js";

const API = "http://localhost:4000/api";

async function post(path, body, token) {
  const res = await fetch(API + path, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
  });
  return { status: res.status, data: await res.json() };
}

const login = async (email) =>
  (await post("/auth/login", { email, password: "demo1234" })).data.token;

test("two patients booking one slot: only one succeeds", async (t) => {


  await post("/auth/signup", { name: "Second Patient", email: "patient2@example.com", password: "demo1234" });
  const doctor = await login("ananya@example.com");
  const first = await login("patient@example.com");
  const second = await login("patient2@example.com");

  const startTime = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  const slot = (await post("/slots", { startTime }, doctor)).data;
  t.after(async () => {
    await pool.query("DELETE FROM appointments WHERE slot_id = $1", [slot.id]);
    await pool.query("DELETE FROM slots WHERE id = $1", [slot.id]);
  });

  // send both requests at the same time
  const results = await Promise.all([
    post("/appointments", { slotId: slot.id }, first),
    post("/appointments", { slotId: slot.id }, second),
  ]);

  assert.deepStrictEqual(results.map((r) => r.status).sort(), [201, 409]);
});
test.after(() => pool.end());
