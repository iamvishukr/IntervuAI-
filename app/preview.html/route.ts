import { CODE_EDITOR_ORIGIN } from "@/lib/config";

export const dynamic = "force-dynamic";

/**
 * The page where the IDE runs people's code. It is Chevwren's own preview page, with its
 * scripts loaded straight from Chevwren.
 *
 * The sandbox header matters: without it, code from a shared project would run as this
 * site and could act as the logged-in user.
 */
export async function GET() {
  const upstream = await fetch(`${CODE_EDITOR_ORIGIN}/preview.html`, { next: { revalidate: 3600 } });
  if (!upstream.ok) return new Response("The preview isn't available right now.", { status: 502 });
  const html = (await upstream.text()).replaceAll('"/', `"${CODE_EDITOR_ORIGIN}/`);
  return new Response(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Content-Security-Policy":
        "sandbox allow-scripts allow-forms allow-modals allow-popups allow-downloads allow-pointer-lock",
    },
  });
}
