/** Allow localhost and the one explicitly configured HTTPS site origin (plus
 * its www/apex twin, since both hostnames serve the same deployment).
 * Browsers that send Fetch Metadata must say same-origin. Browsers that omit it
 * (Safari < 16.4, some in-app webviews) fall back to the Origin check; same-
 * origin GETs there carry no Origin, so callers must also require a custom
 * header, which a cross-site page cannot send without a CORS preflight.
 * @param {Headers} headers
 * @param {boolean} requireOrigin
 * @param {string | undefined} previewOrigin
 */
export function sameOriginRequest(
  headers,
  requireOrigin = true,
  previewOrigin = process.env.SAAVANTUS_PREVIEW_ORIGIN,
) {
  const host = headers.get("host") ?? "";
  let expected = ["127.0.0.1:3100", "localhost:3100"].includes(host)
    ? `http://${host}`
    : null;
  if (!expected && previewOrigin) {
    try {
      const preview = new URL(previewOrigin);
      const bare = (value) => value.replace(/^www\./, "");
      if (
        preview.protocol === "https:" &&
        preview.origin === previewOrigin &&
        !preview.username &&
        !preview.password &&
        bare(preview.host) === bare(host)
      ) expected = `https://${host}`;
    } catch { /* Invalid configuration grants no access. */ }
  }
  if (!expected) return false;
  const site = headers.get("sec-fetch-site");
  if (site !== null && site !== "same-origin") return false;
  const origin = headers.get("origin");
  return origin === expected || (!requireOrigin && !origin);
}
