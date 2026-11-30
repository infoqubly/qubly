import { handleGalleryApi } from "./gallery-api.js";

const CANONICAL_PATHS = new Map([
    ["/index.html", "/"],
    ["/come-definiamo-il-prezzo.html", "/come-definiamo-il-prezzo"],
    ["/come-definiamo-il-prezzo/", "/come-definiamo-il-prezzo"],
    ["/about.html", "/about"],
    ["/about/", "/about"],
    ["/esterni.html", "/esterni"],
    ["/esterni/", "/esterni"],
    ["/interni.html", "/interni"],
    ["/interni/", "/interni"],
    ["/paesaggi.html", "/paesaggi"],
    ["/paesaggi/", "/paesaggi"],
    ["/privacy-policy.html", "/privacy-policy"],
    ["/privacy-policy/", "/privacy-policy"],
    ["/note-legali.html", "/note-legali"],
    ["/note-legali/", "/note-legali"],
    ["/spazi", "/paesaggi"],
    ["/spazi.html", "/paesaggi"],
    ["/spazi/", "/paesaggi"]
]);

const DOCUMENT_PATHS = new Set([
    "/",
    "/come-definiamo-il-prezzo",
    "/about",
    "/esterni",
    "/interni",
    "/paesaggi",
    "/privacy-policy",
    "/note-legali"
]);

function getCanonicalUrl(request) {
    const url = new URL(request.url);
    let changed = false;

    if (url.protocol !== "https:") {
        url.protocol = "https:";
        changed = true;
    }

    const canonicalPath = CANONICAL_PATHS.get(url.pathname);
    if (canonicalPath) {
        url.pathname = canonicalPath;
        changed = true;
    }

    return changed ? url.toString() : null;
}

function routeRequest(request, env, pathname) {
    if (pathname === "/gestione-gallerie" || pathname === "/gestione-gallerie.html") {
        return new Response(null, {
            status: 302,
            headers: {
                Location: "https://infoqubly.github.io/qubly-tools/gestione-gallerie.html",
                "Cache-Control": "no-store",
                "X-Robots-Tag": "noindex"
            }
        });
    }
    if (pathname.startsWith("/api/gallery/")) {
        return handleGalleryApi(request, env);
    }
    const canonicalUrl = getCanonicalUrl(request);
    return canonicalUrl ? Response.redirect(canonicalUrl, 301) : env.ASSETS.fetch(request);
}

export default {
    async fetch(request, env) {
        const { protocol, pathname } = new URL(request.url);
        const response = await routeRequest(request, env, pathname);
        if (protocol !== "https:") return response;

        const result = new Response(response.body, response);
        result.headers.set("Strict-Transport-Security", "max-age=604800");
        if (DOCUMENT_PATHS.has(pathname)) {
            result.headers.set("Cache-Control", "public, max-age=0, must-revalidate");
            result.headers.set("X-Content-Type-Options", "nosniff");
            result.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
            result.headers.set("Content-Security-Policy", [
                "default-src 'self'",
                "script-src 'self'",
                "style-src 'self' 'unsafe-inline'",
                "img-src 'self' data:",
                "object-src 'none'",
                "base-uri 'none'",
                "frame-src 'none'",
                "frame-ancestors 'none'",
                "form-action 'self'"
            ].join("; "));
        }
        return result;
    }
};
