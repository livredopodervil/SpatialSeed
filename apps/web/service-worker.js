const CACHE_PREFIX = `spatialseed-scope-static-${encodeURIComponent(self.registration.scope)}-`;
const APP_SHELL = "apps/web/index.html";
const APPLICATION_ROOT = new URL("./", self.registration.scope);
const REPOSITORY_ROOT = new URL("../../", APPLICATION_ROOT);
const CACHEABLE_ROOTS = [
  APPLICATION_ROOT,
  new URL("packages/", REPOSITORY_ROOT),
  new URL("vendor/", REPOSITORY_ROOT),
  new URL("apps/asset-lab-s116/models/", REPOSITORY_ROOT)
].map(url => url.href);
const REQUESTED_BUILD = new URL(self.location.href).searchParams.get("build");
let activeCacheName = REQUESTED_BUILD
  ? `${CACHE_PREFIX}${REQUESTED_BUILD}`
  : null;

self.addEventListener("install", event => {
  event.waitUntil(installApplication());
});

self.addEventListener("activate", event => {
  event.waitUntil(activateApplication());
});

self.addEventListener("message", event => {
  if (event.data?.type !== "SKIP_WAITING") return;
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET" || request.headers.has("range")) return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin || !isApplicationRequest(url)) return;

  if (isControlPlaneRequest(url)) {
    event.respondWith(networkFirst(request));
    return;
  }
  event.respondWith(cacheFirst(request));
});

async function installApplication() {
  const [buildInfo, precache] = await Promise.all([
    fetchJson("apps/web/build-info.json"),
    fetchJson("apps/web/pwa/precache-manifest.json")
  ]);
  if (precache.build !== buildInfo.build) throw new Error("Manifestos de versões diferentes.");
  if (REQUESTED_BUILD && REQUESTED_BUILD !== buildInfo.build) {
    throw new Error(
      `Build solicitado ${REQUESTED_BUILD} difere de ${buildInfo.build}.`
    );
  }
  activeCacheName = `${CACHE_PREFIX}${buildInfo.build}`;
  const cache = await caches.open(activeCacheName);
  const urls = precache.files.filter(path => path !== "apps/web/build-info.json").map(resolveFromRepository);
  // Store verified metadata for this build; never cache the mutable online metadata over it.
  await cache.addAll(urls.map(url => new Request(url, {cache:"reload"})));
  const latest = await fetchJson("apps/web/build-info.json");
  if (latest.build !== buildInfo.build) throw new Error("Publicação mudou durante a instalação; tente atualizar novamente.");
  await cache.put(resolveFromRepository("apps/web/build-info.json"), jsonResponse(buildInfo));
  await cache.put(resolveFromRepository("apps/web/pwa/precache-manifest.json"), jsonResponse(precache));
}

async function activateApplication() {
  const current = await getActiveCacheName();
  const names = await caches.keys();
  await Promise.all(names
    .filter(name => name.startsWith(CACHE_PREFIX) && name !== current)
    .map(name => caches.delete(name)));
  await self.clients.claim();
}

function jsonResponse(value) {
  return new Response(JSON.stringify(value), {headers:{"Content-Type":"application/json"}});
}

async function networkFirst(request) {
  const cache = await getActiveCache();
  try {
    const response = await fetch(new Request(request, {cache:"no-store"}));
    if (response.ok) return response;
  } catch { /* offline: retain build-pinned metadata */ }
  const cached = await cache.match(request, { ignoreSearch: true });
  if (cached) return cached;
  return new Response("Metadados indisponíveis offline.", {status:503});
}

async function cacheFirst(request) {
  const cache = await getActiveCache();
  const exact = await cache.match(request);
  if (exact) return exact;
  const canonical = await cache.match(request, { ignoreSearch: true });
  if (canonical) return canonical;
  if (request.mode === "navigate") {
    const url = new URL(request.url);
    url.search = "";
    if (url.pathname.endsWith("/")) {
      const page = await cache.match(new URL("index.html", url).href);
      if (page) return page;
    }
    if (url.href === APPLICATION_ROOT.href || url.pathname === APPLICATION_ROOT.pathname.replace(/\/$/, "")) {
      const shell = await cache.match(resolveFromRepository(APP_SHELL));
      if (shell) return shell;
    }
  }
  // Executable files and configuration cannot be filled from a different release.
  const path = new URL(request.url).pathname;
  if (/\.(?:m?js|css|html|webmanifest)$/i.test(path) ||
      (path.includes("/apps/web/config/") && path.endsWith(".json"))) {
    return new Response("Recurso ausente no cache desta versão. Conecte-se e atualize o SpatialSeed.", {status:503});
  }
  try { return await fetch(request); }
  catch { return new Response("Asset não disponível offline.", {status:503}); }
}

async function fetchJson(path) {
  const response = await fetch(resolveFromRepository(path), { cache: "no-store" });
  if (!response.ok) throw new Error(`Falha ao carregar ${path}: ${response.status}`);
  return response.json();
}

async function getActiveCache() {
  return caches.open(await getActiveCacheName());
}

async function getActiveCacheName() {
  if (activeCacheName) return activeCacheName;
  const buildInfo = await fetchJson("apps/web/build-info.json");
  activeCacheName = `${CACHE_PREFIX}${buildInfo.build}`;
  return activeCacheName;
}

function resolveFromRepository(path) {
  return new URL(path.split("/").map(encodeURIComponent).join("/"), REPOSITORY_ROOT).href;
}

function isControlPlaneRequest(url) {
  const path = url.pathname.replace(/\/+$/, "");
  return path.endsWith("/apps/web/build-info.json") ||
    path.endsWith("/apps/web/pwa/precache-manifest.json");
}

function isApplicationRequest(url) {
  return CACHEABLE_ROOTS.some(root => url.href.startsWith(root)) ||
    url.pathname === new URL("apps/gamebras-s147/personagem-j2.json", REPOSITORY_ROOT).pathname;
}
