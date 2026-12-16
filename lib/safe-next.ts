/** Where to go after logging in. Only paths on this site, so a link can't send people elsewhere. */
export function safeNext(next: string | null | undefined): string {
  if (!next || !next.startsWith("/")) return "/";
  try {
    const url = new URL(next, "http://site.invalid");
    return url.origin === "http://site.invalid" ? url.pathname + url.search : "/";
  } catch {
    return "/";
  }
}
