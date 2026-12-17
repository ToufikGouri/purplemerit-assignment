import { NextResponse } from "next/server";
import { DEMO, EMAIL_RE, db, isStrongPassword, suggestUsernames, wait } from "@/lib/server/auth-db";

type Body = Record<string, string | undefined>;

const bad = (error: string, status = 400) => NextResponse.json({ ok: false, error }, { status });

/**
 * Mock auth endpoints:
 *   POST /api/auth/lookup    { email }            -> { exists }
 *   POST /api/auth/login     { email, password }  -> 401 on wrong password
 *   POST /api/auth/signup    { email, password }  -> 400 on weak password
 *   POST /api/auth/reset     { email }
 *   POST /api/auth/otp-send  { phone }
 *   POST /api/auth/otp-verify{ phone, code }      -> 401 on wrong code
 *   POST /api/auth/username  { username, firstName, lastName } -> { available, suggestions }
 */
export async function POST(req: Request, ctx: { params: Promise<{ action: string }> }) {
  const { action } = await ctx.params;
  const body = (await req.json().catch(() => ({}))) as Body;
  await wait(450); // feel like a network round-trip

  const email = (body.email ?? "").trim().toLowerCase();

  switch (action) {
    case "lookup": {
      if (!EMAIL_RE.test(email)) return bad("Please enter a valid email address.");
      return NextResponse.json({ ok: true, exists: Boolean(db.findAccount(email)) });
    }
    case "login": {
      const acc = db.findAccount(email);
      if (!acc || acc.password !== body.password) return bad("Incorrect password. Try again or reset it.", 401);
      return NextResponse.json({ ok: true, user: { email: acc.email } });
    }
    case "signup": {
      if (!EMAIL_RE.test(email)) return bad("Please enter a valid email address.");
      if (!isStrongPassword(body.password ?? "")) {
        return bad("Password must be 8+ characters and include a letter, a number, and a symbol.");
      }
      db.createAccount(email, body.password!);
      return NextResponse.json({ ok: true, user: { email } });
    }
    case "reset": {
      if (!EMAIL_RE.test(email)) return bad("Please enter a valid email address.");
      return NextResponse.json({ ok: true });
    }
    case "otp-send": {
      const digits = (body.phone ?? "").replace(/\D/g, "");
      if (digits.length < 10) return bad("Please enter a valid mobile number.");
      return NextResponse.json({ ok: true, hint: process.env.NODE_ENV === "production" ? undefined : DEMO.otp });
    }
    case "otp-verify": {
      if ((body.code ?? "") !== DEMO.otp) return bad("That code didn't match. Try again.", 401);
      return NextResponse.json({ ok: true });
    }
    case "username": {
      const username = (body.username ?? "").trim().toLowerCase();
      if (!/^[a-z0-9._]{3,30}$/.test(username)) {
        return NextResponse.json({ ok: true, available: false, reason: "invalid", suggestions: [] });
      }
      const taken = db.isUsernameTaken(username);
      return NextResponse.json({
        ok: true,
        available: !taken,
        suggestions: taken ? suggestUsernames(username, body.firstName, body.lastName) : [],
      });
    }
    default:
      return bad("Unknown action", 404);
  }
}
