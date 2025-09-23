const FRONTEND_BASE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://frontendcou-smoky.vercel.app";

export async function requestMagicLink(email: string, next = "/auth/magic-callback") {
  const res = await fetch(`/api/magic-link/request`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email, next }),
  });
  if (!res.ok) throw new Error((await res.json()).detail ?? "Failed to send magic link");
  return res.json();
}
