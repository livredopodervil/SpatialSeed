const CACHE_PREFIX = `spatialseed-scope-static-${encodeURIComponent(self.registration.scope)}-`;
const APP_SHELL = "apps/web/index.html";
const APPLICATION_ROOT = new URL("./", self.registration.scope);
const REPOSITORY_ROOT = new URL("../../", APPLICATION_ROOT);
const CACHEABLE_ROOTS = [
  APPLICATION_ROOT,
  new URL("packages/", REPOSITORY_ROOT),
  new URL("vendor/", REPOSITORY_ROOT)
].map(url => url.href);
const REQUESTED_BUILD = new URL(self.location.href).searchParams.get("build");
let activeCacheName = REQUESTED_BUILD
  ? `${CACHE_PREFIX}${REQUESTED_BUILD}`
  : null;

self.addEventListener("install", event => {
  event.waitUntil(installApplication().then(() => { if (["localhost","127.0.0.1","[::1]"].includes(self.location.hostname)) return self.skipWaiting(); }));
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

  if (request.mode === "navigate" ||
      request.cache === "no-store" ||
      isControlPlaneRequest(url)) {
    event.respondWith(networkFirst(request));
    return;
  }
  if (["localhost", "127.0.0.1", "[::1]"].includes(url.hostname)) {
    event.respondWith(networkFirst(new Request(request, {cache:"no-store"})));
    return;
  }
  event.respondWith(cacheFirst(request));
});

async function installApplication() {
  const [buildInfo, precache] = await Promise.all([
    fetchJson("apps/web/build-info.json"),
    fetchJson("apps/web/pwa/precache-manifest.json")
  ]);
  if (REQUESTED_BUILD && REQUESTED_BUILD !== buildInfo.build) {
    throw new Error(
      `Build solicitado ${REQUESTED_BUILD} difere de ${buildInfo.build}.`
    );
  }
  activeCacheName = `${CACHE_PREFIX}${buildInfo.build}`;
  const cache = await caches.open(activeCacheName);
  const urls = precache.files.map(resolveFromRepository);
  await cache.addAll(urls);
}

async function activateApplication() {
  const current = await getActiveCacheName();
  const names = await caches.keys();
  await Promise.all(names
    .filter(name => name.startsWith(CACHE_PREFIX) && name !== current)
    .map(name => caches.delete(name)));
  await self.clients.claim();
}

async function networkFirst(request) {
  const cache = await getActiveCache();
  try {
    const response = await fetch(request);
    if (isCacheable(response)) await cache.put(request, response.clone());
    return response;
  } catch (error) {
    const cached = await cache.match(request, { ignoreSearch: true });
    if (cached) return cached;
    if (request.mode === "navigate") {
      const shell = await cache.match(resolveFromRepository(APP_SHELL));
      if (shell) return shell;
    }
    throw error;
  }
}

async function cacheFirst(request) {
  const cache = await getActiveCache();
  const exact = await cache.match(request);
  if (exact) return exact;

  try {
    const response = await fetch(request);
    if (isCacheable(response)) await cache.put(request, response.clone());
    return response;
  } catch (error) {
    const offlineFallback = await cache.match(request, { ignoreSearch: true });
    if (offlineFallback) return offlineFallback;
    throw error;
  }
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
  return new URL(path, REPOSITORY_ROOT).href;
}

function isControlPlaneRequest(url) {
  const path = url.pathname.replace(/\/+$/, "");
  return path.endsWith("/apps/web/build-info.json") ||
    path.endsWith("/apps/web/pwa/precache-manifest.json");
}

function isApplicationRequest(url) {
  return CACHEABLE_ROOTS.some(root => url.href.startsWith(root));
}

function isCacheable(response) {
  return response.ok && response.type === "basic";
}
