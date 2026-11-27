import { makeUser, schema, signIn, testDb } from "../../../../test/db";
import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { SESSION_COOKIE } from "@/lib/auth";
import { POST } from "./route";

const post = (cookie?: string) =>
  POST(
    new NextRequest("http://localhost:3000/auth/signout", {
      method: "POST",
      headers: cookie ? { cookie } : {},
    }),
  );

describe("POST /auth/signout", () => {
  it("ends the session and clears the cookie", async () => {
    const token = await signIn(await makeUser());
    await signIn(await makeUser());
    const res = await post(`${SESSION_COOKIE}=${token}`);
    expect(res.status).toBe(303);
    expect(res.headers.get("location")).toBe("http://localhost:3000/");
    expect(res.cookies.get(SESSION_COOKIE)?.value).toBe("");
    // Only this session ends.
    expect(await (await testDb()).select().from(schema.sessions)).toHaveLength(1);
  });

  it("just goes home when nobody is signed in", async () => {
    const res = await post();
    expect(res.status).toBe(303);
    expect(res.headers.get("location")).toBe("http://localhost:3000/");
  });
});
