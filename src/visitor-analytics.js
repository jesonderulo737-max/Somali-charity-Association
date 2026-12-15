const productionHosts = new Set(["somalicharity1.org", "www.somalicharity1.org"]);

export function isPublicProductionPage({ hostname, pathname }) {
  return productionHosts.has(hostname) &&
    !/^\/(?:staff|supporter|api)(?:\/|$)/i.test(pathname);
}

export function publicPageviewOnly(event) {
  if (event.type !== "pageview") return null;
  try {
    const url = new URL(event.url);
    if (url.protocol !== "https:" || !isPublicProductionPage(url)) return null;
    // Do not send query parameters or fragments, which can contain private links.
    return { ...event, url: url.origin + url.pathname };
  } catch {
    return null;
  }
}
