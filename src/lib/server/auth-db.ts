/**
 * A tiny in-memory "database" so the auth flow behaves like a real one
 * (existing vs new accounts, wrong password, OTP check, taken usernames)
 * without needing a hosted DB. State resets whenever the server restarts.
 */

export const DEMO = {
  email: "aanya@example.com",
  password: "Creators@123",
  otp: "123456",
} as const;

type Account = { email: string; password: string };

const g = globalThis as unknown as { __accounts?: Map<string, Account>; __taken?: Set<string> };

const accounts = (g.__accounts ??= new Map<string, Account>([[DEMO.email, { email: DEMO.email, password: DEMO.password }]]));
const takenUsernames = (g.__taken ??= new Set(["aanya", "admin", "creators", "support"]));

export const db = {
  findAccount(email: string) {
    return accounts.get(email.trim().toLowerCase());
  },
  createAccount(email: string, password: string) {
    const key = email.trim().toLowerCase();
    accounts.set(key, { email: key, password });
    return accounts.get(key)!;
  },
  isUsernameTaken(username: string) {
    return takenUsernames.has(username.trim().toLowerCase());
  },
  claimUsername(username: string) {
    takenUsernames.add(username.trim().toLowerCase());
  },
};

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** 8+ characters with at least one letter, one number and one symbol. */
export function isStrongPassword(pw: string) {
  return pw.length >= 8 && /[a-z]/i.test(pw) && /\d/.test(pw) && /[^a-z0-9]/i.test(pw);
}

export function suggestUsernames(base: string, first?: string, last?: string) {
  const clean = (s: string) => s.toLowerCase().replace(/[^a-z0-9._]/g, "");
  const b = clean(base) || clean(first ?? "") || "creator";
  const l = clean(last ?? "");
  const candidates = [l ? `${b}.${l}` : `${b}.official`, l ? `${b}_${l[0]}` : `${b}_hq`, `its${b}`, `${b}${new Date().getFullYear() % 100}`];
  return candidates.filter((c) => !db.isUsernameTaken(c)).slice(0, 3);
}

export const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
