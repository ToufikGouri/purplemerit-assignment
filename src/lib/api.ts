export type ApiResult<T = Record<string, unknown>> = ({ ok: true } & T) | { ok: false; error: string; status: number };

/** POSTs JSON to one of the mock auth endpoints. Never throws. */
export async function authApi<T = Record<string, unknown>>(action: string, body: Record<string, unknown>): Promise<ApiResult<T>> {
  try {
    const res = await fetch(`/api/auth/${action}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok || !data.ok) return { ok: false, error: data.error ?? "Something went wrong. Try again.", status: res.status };
    return data;
  } catch {
    return { ok: false, error: "Check your connection and try again.", status: 0 };
  }
}
