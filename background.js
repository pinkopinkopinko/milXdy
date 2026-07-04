"use strict";
(() => {
  // src/features/wiki/localData.ts
  var ALIASES_KEY = "remiliaWikiHyperlink.localAliases";
  var DENY_KEY = "remiliaWikiHyperlink.denyTerms";
  var LATER_KEY = "remiliaWikiHyperlink.laterItems";
  async function loadLocalAliases() {
    const stored = await chrome.storage.local.get(ALIASES_KEY);
    return Array.isArray(stored[ALIASES_KEY]) ? stored[ALIASES_KEY] : [];
  }
  async function saveLocalAliases(aliases) {
    await chrome.storage.local.set({ [ALIASES_KEY]: aliases });
  }
  async function loadDenyTerms() {
    const stored = await chrome.storage.local.get(DENY_KEY);
    return Array.isArray(stored[DENY_KEY]) ? stored[DENY_KEY] : [];
  }
  async function saveDenyTerms(terms) {
    await chrome.storage.local.set({ [DENY_KEY]: normalizeUnique(terms) });
  }
  async function loadLaterItems() {
    const stored = await chrome.storage.local.get(LATER_KEY);
    return Array.isArray(stored[LATER_KEY]) ? stored[LATER_KEY] : [];
  }
  async function saveLaterItems(items) {
    await chrome.storage.local.set({ [LATER_KEY]: items });
  }
  function createId() {
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  }
  function normalizeUnique(values) {
    const seen = /* @__PURE__ */ new Set();
    for (const value of values) {
      const clean = value.replace(/\s+/g, " ").trim().toLowerCase();
      if (clean) seen.add(clean);
    }
    return Array.from(seen).sort();
  }

  // src/features/wiki/background.ts
  var MENU_ADD_ALIAS = "remilia-add-alias";
  var MENU_LINK_LATER = "remilia-link-later";
  var MENU_CREATE_WITH_GROK = "remilia-create-wiki-with-grok";
  var MENU_GROK_POST_SEED = "remilia-create-wiki-with-grok-post-seed";
  var MENU_GROK_GENERIC = "remilia-create-wiki-with-grok-generic";
  var MENU_DENY = "remilia-deny-term";
  var MENU_DENY_LINK_TEXT = "remilia-deny-link-text";
  var MENU_DENY_LINK_TARGET = "remilia-deny-link-target";
  chrome.runtime.onInstalled.addListener(() => {
    chrome.contextMenus.removeAll(() => {
      chrome.contextMenus.create({
        id: MENU_ADD_ALIAS,
        title: "Link selected text to this page",
        contexts: ["selection"],
        documentUrlPatterns: ["https://wiki.remilia.org/*"]
      });
      chrome.contextMenus.create({
        id: MENU_LINK_LATER,
        title: "Save selected text to link later",
        contexts: ["selection"]
      });
      chrome.contextMenus.create({
        id: MENU_CREATE_WITH_GROK,
        title: "Create Wiki entry with Grok",
        contexts: ["selection", "page", "link"],
        documentUrlPatterns: ["https://x.com/*", "https://twitter.com/*"]
      });
      chrome.contextMenus.create({
        id: MENU_GROK_POST_SEED,
        parentId: MENU_CREATE_WITH_GROK,
        title: "Use this post as a jumping off point",
        contexts: ["selection", "page", "link"],
        documentUrlPatterns: ["https://x.com/*", "https://twitter.com/*"]
      });
      chrome.contextMenus.create({
        id: MENU_GROK_GENERIC,
        parentId: MENU_CREATE_WITH_GROK,
        title: "Create a generic article prompt",
        contexts: ["selection", "page", "link"],
        documentUrlPatterns: ["https://x.com/*", "https://twitter.com/*"]
      });
      chrome.contextMenus.create({
        id: "remilia-create-wiki-with-grok-profile",
        parentId: MENU_CREATE_WITH_GROK,
        title: "Create a profile article prompt",
        contexts: ["page", "selection", "link"],
        documentUrlPatterns: ["https://x.com/*", "https://twitter.com/*"]
      });
      chrome.contextMenus.create({
        id: MENU_DENY,
        title: "Never link selected text",
        contexts: ["selection"]
      });
      chrome.contextMenus.create({
        id: MENU_DENY_LINK_TEXT,
        title: "Never link this Remilia phrase",
        contexts: ["link"],
        targetUrlPatterns: ["https://wiki.remilia.org/*"]
      });
      chrome.contextMenus.create({
        id: MENU_DENY_LINK_TARGET,
        title: "Never link this Remilia target",
        contexts: ["link"],
        targetUrlPatterns: ["https://wiki.remilia.org/*"]
      });
    });
  });
  chrome.contextMenus.onClicked.addListener((info, tab) => {
    const text = normalizeSelection(info.selectionText);
    if (info.menuItemId === MENU_LINK_LATER && text) {
      void addLater(text, tab?.url);
    } else if (info.menuItemId === MENU_GROK_POST_SEED && tab?.id) {
      void createWithGrok(tab.id, text, info.linkUrl || tab.url, "post-seed");
    } else if (info.menuItemId === MENU_GROK_GENERIC && tab?.id) {
      void createWithGrok(tab.id, text, info.linkUrl || tab.url, "generic");
    } else if (info.menuItemId === "remilia-create-wiki-with-grok-profile" && tab?.id) {
      void createWithGrok(tab.id, text, info.linkUrl || tab.url, "profile");
    } else if (info.menuItemId === MENU_DENY && text) {
      void addDeny(text);
    } else if (info.menuItemId === MENU_ADD_ALIAS && tab?.url && text) {
      void addAlias(text, tab.url, tab.title || text);
    } else if (info.menuItemId === MENU_DENY_LINK_TEXT && text) {
      void addDeny(text);
    } else if (info.menuItemId === MENU_DENY_LINK_TARGET && info.linkUrl) {
      void addDeny(normalizeWikiTarget(info.linkUrl));
    }
  });
  async function addLater(text, pageUrl) {
    const items = await loadLaterItems();
    items.unshift({ id: createId(), text, pageUrl, createdAt: Date.now() });
    await saveLaterItems(items.slice(0, 500));
  }
  async function addDeny(text) {
    const terms = await loadDenyTerms();
    await saveDenyTerms([...terms, text]);
  }
  async function addAlias(label, url, title) {
    const aliases = await loadLocalAliases();
    const cleanTitle = title.replace(/ - Remilia Wiki$/i, "").trim() || label;
    aliases.unshift({
      id: createId(),
      label,
      title: cleanTitle,
      url,
      createdAt: Date.now()
    });
    await saveLocalAliases(aliases.slice(0, 500));
  }
  async function createWithGrok(tabId, selectedText, sourceUrl, mode) {
    await chrome.tabs.sendMessage(tabId, {
      type: "remilia-wiki:createWithGrok",
      selectedText,
      sourceUrl,
      mode
    }).catch(() => void 0);
  }
  function normalizeSelection(value) {
    return (value || "").replace(/\s+/g, " ").trim().slice(0, 160);
  }
  function normalizeWikiTarget(value) {
    try {
      const url = new URL(value);
      return decodeURIComponent(url.pathname.split("/").pop() || value).replace(/_/g, " ");
    } catch {
      return value;
    }
  }

  // src/shared/performanceMode.ts
  var PERFORMANCE_MODE_KEY = "milxdy.performance.mode";
  var DEFAULT_MODE = "balanced";
  var PERFORMANCE_BUDGETS = {
    fast: {
      mode: "fast",
      visibleSurfaceMarginPx: 240,
      idleSurfaceTimeoutMs: 300,
      maxIdleTasksPerFrame: 1,
      maxScannerSurfacesPerFlush: 12,
      maxScannerSurfacesPerScrollFlush: 3,
      maxScannerSurfacesPerFullScan: 24,
      maxScannerPendingSurfaces: 48,
      scrollSettleMs: 220,
      dedupeSurfaceElements: true,
      surfaceDedupeTtlMs: 0,
      maxSurfaceDeliveryQueuePerApp: 8,
      idlePreloadDelayMs: null,
      maxSurfaceImportsPerRoute: 2,
      networkConcurrency: 2,
      safetyScanIntervalMs: null,
      diagnostics: false,
      allowHeavyStartup: false,
      allowHeavyIdlePreload: false,
      allowHeavySurfaceImports: false,
      allowWorkerPreload: false,
      startup: {
        durationMs: 2500,
        maxIdleTasksPerFrame: 1,
        maxScannerSurfacesPerFlush: 6,
        maxScannerSurfacesPerScrollFlush: 2,
        maxScannerSurfacesPerFullScan: 12,
        maxScannerPendingSurfaces: 24,
        maxSurfaceDeliveryQueuePerApp: 4,
        maxSurfaceImportsPerRoute: 1,
        allowHeavySurfaceImports: false,
        allowWorkerPreload: false
      }
    },
    balanced: {
      mode: "balanced",
      visibleSurfaceMarginPx: 900,
      idleSurfaceTimeoutMs: 800,
      maxIdleTasksPerFrame: 3,
      maxScannerSurfacesPerFlush: 24,
      maxScannerSurfacesPerScrollFlush: 6,
      maxScannerSurfacesPerFullScan: 72,
      maxScannerPendingSurfaces: 144,
      scrollSettleMs: 160,
      dedupeSurfaceElements: true,
      surfaceDedupeTtlMs: 6e3,
      maxSurfaceDeliveryQueuePerApp: 18,
      idlePreloadDelayMs: null,
      maxSurfaceImportsPerRoute: 5,
      networkConcurrency: 4,
      safetyScanIntervalMs: null,
      diagnostics: false,
      allowHeavyStartup: false,
      allowHeavyIdlePreload: false,
      allowHeavySurfaceImports: false,
      allowWorkerPreload: false,
      startup: {
        durationMs: 3e3,
        maxIdleTasksPerFrame: 1,
        maxScannerSurfacesPerFlush: 10,
        maxScannerSurfacesPerScrollFlush: 3,
        maxScannerSurfacesPerFullScan: 24,
        maxScannerPendingSurfaces: 48,
        maxSurfaceDeliveryQueuePerApp: 6,
        maxSurfaceImportsPerRoute: 1,
        allowHeavySurfaceImports: false,
        allowWorkerPreload: false
      }
    },
    full: {
      mode: "full",
      visibleSurfaceMarginPx: 1800,
      idleSurfaceTimeoutMs: 1500,
      maxIdleTasksPerFrame: 6,
      maxScannerSurfacesPerFlush: 48,
      maxScannerSurfacesPerScrollFlush: 24,
      maxScannerSurfacesPerFullScan: 180,
      maxScannerPendingSurfaces: 360,
      scrollSettleMs: 80,
      dedupeSurfaceElements: true,
      surfaceDedupeTtlMs: 2500,
      maxSurfaceDeliveryQueuePerApp: 48,
      idlePreloadDelayMs: 6e3,
      maxSurfaceImportsPerRoute: 12,
      networkConcurrency: 6,
      safetyScanIntervalMs: 1e4,
      diagnostics: false,
      allowHeavyStartup: false,
      allowHeavyIdlePreload: true,
      allowHeavySurfaceImports: true,
      allowWorkerPreload: false,
      startup: {
        durationMs: 3500,
        maxIdleTasksPerFrame: 2,
        maxScannerSurfacesPerFlush: 16,
        maxScannerSurfacesPerScrollFlush: 6,
        maxScannerSurfacesPerFullScan: 48,
        maxScannerPendingSurfaces: 96,
        maxSurfaceDeliveryQueuePerApp: 12,
        maxSurfaceImportsPerRoute: 2,
        idlePreloadDelayMs: 1e4,
        allowHeavySurfaceImports: false,
        allowWorkerPreload: false
      }
    },
    developer: {
      mode: "developer",
      visibleSurfaceMarginPx: 2200,
      idleSurfaceTimeoutMs: 2e3,
      maxIdleTasksPerFrame: 10,
      maxScannerSurfacesPerFlush: 80,
      maxScannerSurfacesPerScrollFlush: 80,
      maxScannerSurfacesPerFullScan: 300,
      maxScannerPendingSurfaces: 600,
      scrollSettleMs: 0,
      dedupeSurfaceElements: false,
      surfaceDedupeTtlMs: 0,
      maxSurfaceDeliveryQueuePerApp: 120,
      idlePreloadDelayMs: 2500,
      maxSurfaceImportsPerRoute: 24,
      networkConcurrency: 8,
      safetyScanIntervalMs: 1e4,
      diagnostics: true,
      allowHeavyStartup: true,
      allowHeavyIdlePreload: true,
      allowHeavySurfaceImports: true,
      allowWorkerPreload: true,
      startup: null
    }
  };
  function normalizePerformanceMode(value) {
    return value === "fast" || value === "full" || value === "developer" || value === "balanced" ? value : DEFAULT_MODE;
  }
  function budgetForPerformanceMode(mode) {
    return PERFORMANCE_BUDGETS[mode] || PERFORMANCE_BUDGETS[DEFAULT_MODE];
  }

  // src/shared/backgroundRouter.ts
  var backgroundHandlers = [];
  function registerBackgroundMessageHandlers(handlers) {
    backgroundHandlers.push(...handlers);
  }
  function setupBackgroundMessageRouter(handlers) {
    registerBackgroundMessageHandlers(handlers);
    chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
      const handler = backgroundHandlers.find((candidate) => candidate.matches(message));
      if (!handler) return false;
      void Promise.resolve(handler.handle(message, sender)).then((response) => sendResponse(response)).catch((error) => sendResponse({
        ok: false,
        status: 0,
        error: error instanceof Error ? error.message : String(error)
      }));
      return true;
    });
  }
  var networkQueue = [];
  var activeNetworkTasks = 0;
  var networkConcurrency = budgetForPerformanceMode("balanced").networkConcurrency;
  var networkBudgetInitialized = false;
  var diagnosticsTimer = null;
  var networkDiagnostics = {
    queued: 0,
    started: 0,
    completed: 0,
    failed: 0,
    maxQueueDepth: 0,
    maxActive: 0,
    totalLatencyMs: 0,
    lastLatencyMs: 0,
    lastLabel: "",
    updatedAt: 0
  };
  async function initializeBackgroundNetworkBudget() {
    if (networkBudgetInitialized) return;
    networkBudgetInitialized = true;
    const stored = await chrome.storage.local.get({ [PERFORMANCE_MODE_KEY]: "balanced" }).catch(() => ({}));
    networkConcurrency = budgetForPerformanceMode(normalizePerformanceMode(stored[PERFORMANCE_MODE_KEY])).networkConcurrency;
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area !== "local" || !changes[PERFORMANCE_MODE_KEY]) return;
      networkConcurrency = budgetForPerformanceMode(normalizePerformanceMode(changes[PERFORMANCE_MODE_KEY].newValue)).networkConcurrency;
      drainNetworkQueue();
    });
    drainNetworkQueue();
  }
  function runNetworkTask(task, label = "network") {
    void initializeBackgroundNetworkBudget();
    return new Promise((resolve, reject) => {
      networkQueue.push({ task, resolve, reject, queuedAt: performance.now(), label });
      networkDiagnostics.queued += 1;
      networkDiagnostics.maxQueueDepth = Math.max(networkDiagnostics.maxQueueDepth, networkQueue.length);
      networkDiagnostics.updatedAt = Date.now();
      scheduleNetworkDiagnosticsWrite();
      drainNetworkQueue();
    });
  }
  function drainNetworkQueue() {
    while (activeNetworkTasks < Math.max(1, networkConcurrency) && networkQueue.length > 0) {
      const entry = networkQueue.shift();
      if (!entry) return;
      activeNetworkTasks += 1;
      networkDiagnostics.started += 1;
      networkDiagnostics.maxActive = Math.max(networkDiagnostics.maxActive, activeNetworkTasks);
      networkDiagnostics.updatedAt = Date.now();
      scheduleNetworkDiagnosticsWrite();
      entry.task().then((value) => {
        recordNetworkTaskFinished(entry, true);
        entry.resolve(value);
      }, (error) => {
        recordNetworkTaskFinished(entry, false);
        entry.reject(error);
      }).finally(() => {
        activeNetworkTasks = Math.max(0, activeNetworkTasks - 1);
        drainNetworkQueue();
      });
    }
  }
  function recordNetworkTaskFinished(entry, ok) {
    const latencyMs = Math.round((performance.now() - entry.queuedAt) * 10) / 10;
    if (ok) networkDiagnostics.completed += 1;
    else networkDiagnostics.failed += 1;
    networkDiagnostics.totalLatencyMs += latencyMs;
    networkDiagnostics.lastLatencyMs = latencyMs;
    networkDiagnostics.lastLabel = entry.label;
    networkDiagnostics.updatedAt = Date.now();
    scheduleNetworkDiagnosticsWrite();
  }
  function scheduleNetworkDiagnosticsWrite() {
    if (diagnosticsTimer !== null) return;
    diagnosticsTimer = setTimeout(async () => {
      diagnosticsTimer = null;
      const stored = await chrome.storage.local.get({ "milxdy.diagnostics.enabled": false }).catch(() => ({}));
      if (stored["milxdy.diagnostics.enabled"] !== true) return;
      const finished = networkDiagnostics.completed + networkDiagnostics.failed;
      await chrome.storage.local.set({
        "milxdy.diagnostics.network": {
          ...networkDiagnostics,
          active: activeNetworkTasks,
          queuedDepth: networkQueue.length,
          concurrency: networkConcurrency,
          averageLatencyMs: finished > 0 ? Math.round(networkDiagnostics.totalLatencyMs / finished * 10) / 10 : 0
        }
      }).catch(() => void 0);
    }, 1e3);
  }

  // src/features/post-reading/background.ts
  registerBackgroundMessageHandlers([{
    type: "post-reading:fetch",
    matches: isBackgroundMessage,
    handle: fetchPostReadingResource
  }]);
  async function fetchPostReadingResource(message) {
    try {
      if (!isAllowedFetchMessage(message)) {
        return { ok: false, status: 0, error: "UNSUPPORTED_URL" };
      }
      const response = await runNetworkTask(
        () => fetch(message.url, { credentials: message.type === "post-reading:fetchText" ? "include" : "omit" }),
        message.type
      );
      if (!response.ok) return { ok: false, status: response.status, error: `HTTP ${response.status}` };
      if (message.type === "post-reading:fetchJson") return { ok: true, data: await response.json() };
      if (message.type === "post-reading:fetchBlob") {
        const contentType = response.headers.get("content-type") || "application/octet-stream";
        return { ok: true, contentType, base64: arrayBufferToBase64(await response.arrayBuffer()) };
      }
      return { ok: true, text: await response.text() };
    } catch (error) {
      return { ok: false, status: 0, error: error instanceof Error ? error.message : String(error) };
    }
  }
  function isBackgroundMessage(message) {
    if (!message || typeof message !== "object") return false;
    const record = message;
    return (record.type === "post-reading:fetchJson" || record.type === "post-reading:fetchText" || record.type === "post-reading:fetchBlob") && typeof record.url === "string";
  }
  function isAllowedFetchMessage(message) {
    let url;
    try {
      url = new URL(message.url);
    } catch {
      return false;
    }
    if (message.type === "post-reading:fetchJson") {
      return url.protocol === "https:" && url.hostname === "cdn.syndication.twimg.com" && url.pathname === "/tweet-result";
    }
    if (message.type === "post-reading:fetchBlob") {
      return url.protocol === "https:" && url.hostname === "pbs.twimg.com" && url.pathname.startsWith("/media/");
    }
    if (url.protocol !== "https:") return false;
    if (url.hostname === "x.com" || url.hostname === "twitter.com") {
      return url.pathname === "/home" || /^\/[^/?#]+\/status\/\d+\/?$/.test(url.pathname);
    }
    return (url.hostname === "abs.twimg.com" || url.hostname.endsWith(".twimg.com")) && url.pathname.startsWith("/responsive-web/client-web/") && url.pathname.endsWith(".js");
  }
  function arrayBufferToBase64(buffer) {
    const bytes = new Uint8Array(buffer);
    let binary = "";
    const chunkSize = 32768;
    for (let index = 0; index < bytes.length; index += chunkSize) {
      const chunk = bytes.subarray(index, index + chunkSize);
      binary += String.fromCharCode(...chunk);
    }
    return btoa(binary);
  }

  // src/features/miladymaxxer/background.ts
  registerBackgroundMessageHandlers([
    {
      type: "milady:levelup",
      matches: isMiladyLevelUpMessage,
      handle: (message) => {
        void chrome.notifications.create(`milady-levelup-${Date.now()}`, {
          type: "basic",
          iconUrl: "milady-logo.png",
          title: "Milady Level Up!",
          message: `You reached Level ${message.level}`,
          priority: 1
        });
        return { ok: true };
      }
    }
  ]);
  function isMiladyLevelUpMessage(message) {
    if (!message || typeof message !== "object") return false;
    const record = message;
    return record.type === "milady:levelup" && typeof record.level === "number";
  }

  // src/shared/remiliaAuth.ts
  var BASE_URL = "https://www.remilia.net";
  var OIDC_AUTH_URL = `${BASE_URL}/oidc/realms/remilia/protocol/openid-connect/auth`;
  var OIDC_TOKEN_URL = `${BASE_URL}/oidc/realms/remilia/protocol/openid-connect/token`;
  var OIDC_CLIENT_ID = "profile";
  var OIDC_REDIRECT_URI = `${BASE_URL}/`;
  var OIDC_SCOPE = "openid profile email offline_access";
  var AUTH_COOKIE_NAME = "authToken";
  var AUTH_COOKIE_TTL_SECONDS = 900;
  var ACCESS_TOKEN_KEY = "beetol.accessToken";
  var REFRESH_TOKEN_KEY = "beetol.refreshToken";
  var DISCONNECTED_KEY = "beetol.disconnected";
  var LEGACY_PREFIX = "bextol";
  var LEGACY_ACCESS_TOKEN_KEY = `${LEGACY_PREFIX}.accessToken`;
  var LEGACY_REFRESH_TOKEN_KEY = `${LEGACY_PREFIX}.refreshToken`;
  var memoryRefreshToken = "";
  var REMILIA_BASE_URL = BASE_URL;
  async function getStored(keys) {
    return chrome.storage.local.get(keys);
  }
  async function setStored(values) {
    await chrome.storage.local.set(values);
  }
  async function removeStored(keys) {
    await chrome.storage.local.remove([...keys]);
  }
  async function migrateRemiliaAuth() {
    const stored = await getStored([ACCESS_TOKEN_KEY, REFRESH_TOKEN_KEY, LEGACY_ACCESS_TOKEN_KEY, LEGACY_REFRESH_TOKEN_KEY]);
    const next = {};
    if (!stored[ACCESS_TOKEN_KEY] && stored[LEGACY_ACCESS_TOKEN_KEY]) next[ACCESS_TOKEN_KEY] = stored[LEGACY_ACCESS_TOKEN_KEY];
    if (!memoryRefreshToken && typeof stored[REFRESH_TOKEN_KEY] === "string") memoryRefreshToken = stored[REFRESH_TOKEN_KEY];
    if (!memoryRefreshToken && typeof stored[LEGACY_REFRESH_TOKEN_KEY] === "string") memoryRefreshToken = stored[LEGACY_REFRESH_TOKEN_KEY];
    if (Object.keys(next).length) await setStored(next);
    if (stored[REFRESH_TOKEN_KEY] || stored[LEGACY_REFRESH_TOKEN_KEY]) {
      await removeStored([REFRESH_TOKEN_KEY, LEGACY_REFRESH_TOKEN_KEY]);
    }
  }
  async function clearRemiliaAuth() {
    memoryRefreshToken = "";
    await clearRemiliaAuthCookie();
    await removeStored([ACCESS_TOKEN_KEY, REFRESH_TOKEN_KEY, LEGACY_ACCESS_TOKEN_KEY, LEGACY_REFRESH_TOKEN_KEY]);
    await setStored({ [DISCONNECTED_KEY]: true });
  }
  async function clearStoredRemiliaAuth() {
    memoryRefreshToken = "";
    await removeStored([ACCESS_TOKEN_KEY, REFRESH_TOKEN_KEY, LEGACY_ACCESS_TOKEN_KEY, LEGACY_REFRESH_TOKEN_KEY]);
  }
  async function isRemiliaDisconnected() {
    const stored = await getStored([DISCONNECTED_KEY]);
    return stored[DISCONNECTED_KEY] === true;
  }
  async function allowRemiliaSessionAuth() {
    await chrome.storage.local.remove([DISCONNECTED_KEY]);
  }
  async function setRemiliaAuthCookie(accessToken) {
    if (!accessToken || !chrome.cookies?.set) return;
    await chrome.cookies.set({
      url: BASE_URL,
      name: AUTH_COOKIE_NAME,
      value: accessToken,
      path: "/",
      secure: true,
      sameSite: "no_restriction",
      expirationDate: Math.floor(Date.now() / 1e3) + AUTH_COOKIE_TTL_SECONDS
    });
  }
  async function clearRemiliaAuthCookie() {
    if (!chrome.cookies?.remove) return;
    await chrome.cookies.remove({ url: BASE_URL, name: AUTH_COOKIE_NAME }).catch(() => void 0);
  }
  async function getRemiliaAuthCookie() {
    if (!chrome.cookies?.get) return "";
    const cookie = await chrome.cookies.get({ url: BASE_URL, name: AUTH_COOKIE_NAME }).catch(() => null);
    return typeof cookie?.value === "string" ? cookie.value : "";
  }
  async function refreshRemiliaBrowserSessionTab(sessionPath, options = {}) {
    if (!chrome.tabs?.create || !chrome.tabs?.remove) return { ok: false, error: "TABS_UNAVAILABLE" };
    if (await isRemiliaDisconnected()) return { ok: false, error: "DISCONNECTED" };
    const timeoutMs = Number.isFinite(options.timeoutMs) ? Math.max(1e3, Number(options.timeoutMs)) : 12e3;
    let tabId = 0;
    try {
      const tab = await chrome.tabs.create({ url: BASE_URL, active: false });
      tabId = typeof tab.id === "number" ? tab.id : 0;
      if (!tabId) return { ok: false, error: "TAB_CREATE_FAILED" };
      await waitForTabLoad(tabId, timeoutMs);
    } finally {
      if (tabId) await chrome.tabs.remove(tabId).catch(() => void 0);
    }
    return adoptRemiliaBrowserSession(sessionPath);
  }
  async function adoptRemiliaBrowserSession(sessionPath, options = {}) {
    if (!options.ignoreDisconnect && await isRemiliaDisconnected()) return { ok: false, error: "DISCONNECTED" };
    const session = await remiliaSessionProbe(sessionPath);
    if (!session.ok) return { ok: false, error: "NO_BROWSER_SESSION" };
    const cookieToken = await getRemiliaAuthCookie();
    if (cookieToken) {
      await setStored({ [ACCESS_TOKEN_KEY]: cookieToken });
      await removeStored([REFRESH_TOKEN_KEY]);
    }
    await allowRemiliaSessionAuth();
    return { ok: true, token: cookieToken, user: session.data, method: cookieToken ? "session" : "session" };
  }
  async function prepareRemiliaAuth(sessionPath) {
    if (await isRemiliaDisconnected()) return { ok: false, error: "AUTH_REQUIRED" };
    await migrateRemiliaAuth();
    const adopted = await adoptRemiliaBrowserSession(sessionPath);
    if (adopted.ok && adopted.token) return adopted;
    const stored = await getStored([ACCESS_TOKEN_KEY]);
    const accessToken = typeof stored[ACCESS_TOKEN_KEY] === "string" ? stored[ACCESS_TOKEN_KEY] : "";
    if (accessToken) {
      await setRemiliaAuthCookie(accessToken);
      return { ok: true, token: accessToken, method: "stored" };
    }
    const renewed = await renewRemiliaAuth(sessionPath);
    if (renewed.ok) return renewed;
    return adopted.ok ? adopted : { ok: false, error: "AUTH_REQUIRED" };
  }
  async function renewRemiliaAuth(sessionPath) {
    if (await isRemiliaDisconnected()) return { ok: false, error: "AUTH_REQUIRED" };
    await migrateRemiliaAuth();
    if (memoryRefreshToken) {
      const refreshed = await oidcToken({ grant_type: "refresh_token", refresh_token: memoryRefreshToken }, "refresh");
      if (refreshed.ok) return refreshed;
      memoryRefreshToken = "";
    }
    const bootstrapped = await bootstrapRemiliaAuth();
    if (bootstrapped.ok) return bootstrapped;
    return adoptRemiliaBrowserSession(sessionPath);
  }
  async function bootstrapRemiliaAuth() {
    const verifier = randomBase64Url(32);
    const challenge = await sha256Base64Url(verifier);
    const state = randomBase64Url(16);
    const authUrl = new URL(OIDC_AUTH_URL);
    authUrl.search = new URLSearchParams({
      client_id: OIDC_CLIENT_ID,
      redirect_uri: OIDC_REDIRECT_URI,
      response_type: "code",
      scope: OIDC_SCOPE,
      prompt: "none",
      code_challenge: challenge,
      code_challenge_method: "S256",
      state
    }).toString();
    const response = await fetch(authUrl.toString(), {
      credentials: "include",
      redirect: "manual"
    }).catch(() => null);
    if (!response) return { ok: false, error: "SILENT_AUTH_FAILED" };
    const location = response.headers.get("location") || response.url;
    const code = extractAuthCode(location, state);
    if (!code) return { ok: false, error: "SILENT_AUTH_NO_CODE" };
    return oidcToken({
      grant_type: "authorization_code",
      code,
      redirect_uri: OIDC_REDIRECT_URI,
      code_verifier: verifier
    }, "silent-sso");
  }
  async function oidcToken(params, method) {
    const response = await fetch(OIDC_TOKEN_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ client_id: OIDC_CLIENT_ID, ...params })
    }).catch(() => null);
    const data = await response?.json().catch(() => ({})) ?? {};
    if (!response?.ok || typeof data.access_token !== "string") {
      return { ok: false, error: typeof data.error === "string" ? data.error : "TOKEN_EXCHANGE_FAILED" };
    }
    memoryRefreshToken = typeof data.refresh_token === "string" ? data.refresh_token : memoryRefreshToken;
    await setRemiliaAuthCookie(data.access_token);
    await setStored({ [ACCESS_TOKEN_KEY]: data.access_token });
    await removeStored([REFRESH_TOKEN_KEY, LEGACY_REFRESH_TOKEN_KEY]);
    await allowRemiliaSessionAuth();
    return { ok: true, token: data.access_token, method };
  }
  async function remiliaSessionProbe(path) {
    const response = await fetch(`${BASE_URL}${path}`, {
      method: "GET",
      credentials: "include",
      headers: { Accept: "application/json" }
    }).catch(() => null);
    if (!response?.ok) return { ok: false };
    const data = await response.json().catch(() => null);
    return { ok: true, data };
  }
  async function waitForTabLoad(tabId, timeoutMs) {
    await new Promise((resolve) => {
      let done = false;
      let settleTimer = null;
      const finish = () => {
        if (done) return;
        done = true;
        if (settleTimer) clearTimeout(settleTimer);
        clearTimeout(timeoutTimer);
        chrome.tabs.onUpdated.removeListener(listener);
        resolve();
      };
      const settle = () => {
        if (done || settleTimer) return;
        settleTimer = setTimeout(finish, 750);
      };
      const listener = (updatedTabId, changeInfo) => {
        if (updatedTabId === tabId && changeInfo.status === "complete") settle();
      };
      const timeoutTimer = setTimeout(finish, timeoutMs);
      chrome.tabs.onUpdated.addListener(listener);
      chrome.tabs.get(tabId).then((tab) => {
        if (tab.status === "complete") settle();
      }).catch(() => void 0);
    });
  }
  function extractAuthCode(location, expectedState) {
    try {
      const url = new URL(location, BASE_URL);
      if (url.searchParams.get("state") !== expectedState) return "";
      return url.searchParams.get("code") || "";
    } catch {
      return "";
    }
  }
  function randomBase64Url(byteLength) {
    const bytes = new Uint8Array(byteLength);
    crypto.getRandomValues(bytes);
    return bytesToBase64Url(bytes);
  }
  async function sha256Base64Url(value) {
    const bytes = new TextEncoder().encode(value);
    const digest = await crypto.subtle.digest("SHA-256", bytes);
    return bytesToBase64Url(new Uint8Array(digest));
  }
  function bytesToBase64Url(bytes) {
    let binary = "";
    for (const byte of bytes) binary += String.fromCharCode(byte);
    return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
  }

  // src/features/beetol/background.js
  var BASE_URL2 = REMILIA_BASE_URL;
  var POKE_COOLDOWN_MS = 24 * 60 * 60 * 1e3;
  var INCOMING_POKE_WINDOW_MS = POKE_COOLDOWN_MS;
  var INCOMING_POKE_CACHE_MS = 2 * 60 * 1e3;
  var LAST_POKE_DIAGNOSTIC_KEY = "milxdy.remistats.lastPokeDiagnostic";
  var INCOMING_POKE_CACHE_KEY = "milxdy.remistats.incomingPokeCache";
  var SESSION_PROBE_PATH = "/api/beetle/user";
  var AUTH_SESSION_PROBE_PATH = "/api/profile/whoami";
  var ACTIONS = /* @__PURE__ */ new Set(["catchBeetle", "beetleHunt", "claimUBC", "junkFaucet"]);
  var MESSAGE_TYPES = /* @__PURE__ */ new Set([
    "beetol:logout",
    "beetol:authStatus",
    "beetol:sessionStatus",
    "beetol:getState",
    "beetol:action",
    "beetol:crunchJunk",
    "beetol:poke",
    "beetol:pokeEligibility",
    "beetol:incomingPokes"
  ]);
  var KNOWN_ITEM_KEYS = /* @__PURE__ */ new Set([
    "green",
    "purple",
    "ladybug",
    "cucumber",
    "monarch",
    "pond",
    "giraffe_weevil",
    "pillbug",
    "imperial_tortoise",
    "christmas",
    "skull",
    "bumblebee",
    "golden_tiger",
    "blue_longicorn",
    "goliath",
    "bombardier",
    "death_feigning",
    "pondhawk",
    "stag",
    "sabertooth_longhorn",
    "sunset_moth",
    "golden",
    "widow",
    "candycane_tiger_moth",
    "mars_rhino",
    "radbro",
    "daisy",
    "sunflower",
    "poppy",
    "petunia",
    "snapdragon",
    "carnation",
    "gallic_rose",
    "st_johns_wort",
    "milk_thistle",
    "marigold",
    "magnolia",
    "royal_poinciana",
    "larkspur",
    "morning_glory",
    "camellia",
    "fringed_iris",
    "pincushion",
    "gazania",
    "hellebore",
    "passionflower",
    "black_lotus",
    "pollen_common",
    "pollen_uncommon",
    "pollen_rare",
    "pollen_super_rare",
    "junk_cube_t1",
    "junk_cube_t2",
    "nectar",
    "cattail",
    "pinecone",
    "moss",
    "gunpowder",
    "chinese_coin",
    "prism",
    "roman_dodeca",
    "arrowhead",
    "titanium_cube",
    "oriental_fan",
    "mokia",
    "thumb_drive",
    "jade_cabbage",
    "juex_card",
    "cult_medallion",
    "d20",
    "deck_of_cards",
    "compass",
    "stradivarius",
    "engraved_lighter",
    "joystick",
    "goya_miniature",
    "police_badge",
    "milady_fumoku",
    "remilianet_id",
    "hammer_t1",
    "hammer_t2",
    "hammer_t3",
    "hammer_t4",
    "hammer_t5",
    "beetleboy_key",
    "specimen_pin",
    "trophy_chinese_coin",
    "trophy_prism",
    "trophy_roman_dodeca",
    "trophy_arrowhead",
    "trophy_titanium_cube",
    "trophy_oriental_fan",
    "trophy_jade_cabbage",
    "trophy_thumb_drive",
    "trophy_mokia",
    "trophy_compass",
    "trophy_juex_card",
    "trophy_cult_medallion",
    "trophy_stradivarius",
    "trophy_police_badge",
    "trophy_goya_miniature",
    "trophy_milady_fumoku",
    "trophy_remilianet_id",
    "trophy_deck_of_cards",
    "trophy_d20",
    "trophy_engraved_lighter",
    "trophy_joystick"
  ]);
  async function getStored2(keys) {
    return chrome.storage.local.get(keys);
  }
  async function setStored2(values) {
    return chrome.storage.local.set(values);
  }
  var migrateAuth = migrateRemiliaAuth;
  async function clearAuth() {
    return clearRemiliaAuth();
  }
  async function clearStoredAuth() {
    return clearStoredRemiliaAuth();
  }
  async function adoptBrowserSession(options = {}) {
    return adoptRemiliaBrowserSession(AUTH_SESSION_PROBE_PATH, options);
  }
  async function refreshAccessToken() {
    const result = await renewRemiliaAuth(AUTH_SESSION_PROBE_PATH);
    return result.ok;
  }
  async function remiliaFetch(method, path, body, retry = true) {
    if (await isRemiliaDisconnected()) return { ok: false, authRequired: true, disconnected: true };
    await migrateAuth();
    const prepared = await prepareRemiliaAuth(AUTH_SESSION_PROBE_PATH);
    const accessToken = prepared.token;
    if (!accessToken) return { ok: false, authRequired: true };
    await setRemiliaAuthCookie(accessToken);
    const result = await remiliaRequest(method, path, body, {
      credentials: "include",
      authMethod: "cookie"
    });
    if ((result.status === 401 || result.status === 403) && retry) {
      if (await refreshAccessToken()) return remiliaFetch(method, path, body, false);
      await clearStoredAuth();
      return { ok: false, authRequired: true, status: result.status, data: result.data, authMethod: result.authMethod };
    }
    return result;
  }
  async function remiliaRequest(method, path, body, options = {}) {
    const headers = {
      Accept: "application/json",
      ...body == null ? {} : { "Content-Type": "application/json" },
      ...options.accessToken ? { Authorization: `Bearer ${options.accessToken}` } : {}
    };
    const response = await fetch(`${BASE_URL2}${path}`, {
      method,
      credentials: options.credentials || "omit",
      headers,
      body: body == null ? void 0 : JSON.stringify(body)
    });
    const data = await readResponseBody(response);
    if (!response.ok) {
      return { ok: false, status: response.status, data, authMethod: options.authMethod };
    }
    return { ok: true, status: response.status, data, authMethod: options.authMethod };
  }
  async function readResponseBody(response) {
    const text = await response.text().catch(() => "");
    if (!text) return null;
    try {
      return JSON.parse(text);
    } catch {
      return { message: text };
    }
  }
  async function remiliaSessionFetch(method, path, body) {
    const response = await fetch(`${BASE_URL2}${path}`, {
      method,
      credentials: "include",
      headers: {
        Accept: "application/json",
        ...body == null ? {} : { "Content-Type": "application/json" }
      },
      body: body == null ? void 0 : JSON.stringify(body)
    });
    const data = await response.json().catch(() => null);
    if (!response.ok) {
      return { ok: false, status: response.status, data };
    }
    return { ok: true, data, session: true };
  }
  async function remiliaAuthedFetch(method, path, body, retry = true) {
    const tokenResult = await remiliaFetch(method, path, body, retry);
    if (tokenResult.ok) return tokenResult;
    if (!tokenResult.authRequired) {
      const sessionResult = await remiliaSessionFetch(method, path, body);
      return sessionResult.ok ? sessionResult : tokenResult;
    }
    return remiliaSessionFetch(method, path, body);
  }
  async function getState() {
    const result = await remiliaAuthedFetch("GET", "/api/beetle/user");
    if (!result.ok) return result;
    await setStored2({ lastUser: result.data, lastFetchedAt: Date.now() });
    return {
      ok: true,
      user: result.data,
      fetchedAt: Date.now()
    };
  }
  async function runAction(action) {
    if (!ACTIONS.has(action)) return { ok: false, error: "UNKNOWN_ACTION" };
    const before = await remiliaAuthedFetch("GET", "/api/beetle/user");
    const inventoryBefore = before.ok ? before.data?.inventory || {} : {};
    const result = await remiliaAuthedFetch("POST", `/api/beetle/action/${action}`, {});
    if (!result.ok) return result;
    const cooldownMs = extractActionCooldownMs(result.data, action);
    if (result.data?.success === false) {
      const after2 = await getState();
      return {
        ok: true,
        actionResult: result.data,
        cooldownMs,
        user: after2.ok ? after2.user : null,
        fetchedAt: after2.ok ? after2.fetchedAt : Date.now()
      };
    }
    const after = await getState();
    const inventoryAfter = after.ok ? after.user?.inventory || {} : {};
    const gained = Object.entries(inventoryAfter).map(([key, qty]) => [key, qty - (inventoryBefore[key] || 0)]).filter(([, diff]) => diff > 0).map(([key, diff]) => ({ key, diff }));
    return {
      ok: true,
      actionResult: result.data,
      cooldownMs,
      user: after.ok ? after.user : null,
      fetchedAt: after.ok ? after.fetchedAt : Date.now(),
      gained
    };
  }
  function junkPool(inventory) {
    const pool = [];
    for (const [key, qty] of Object.entries(inventory || {})) {
      if (KNOWN_ITEM_KEYS.has(key) || key === "cheese" || key.endsWith("_shelf")) continue;
      const count = Number(qty);
      if (Number.isFinite(count) && count > 0) pool.push(...Array(Math.floor(count)).fill(key));
    }
    return pool;
  }
  function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
  async function crunchJunk() {
    const before = await remiliaFetch("GET", "/api/beetle/user");
    if (!before.ok) return before;
    const pool = junkPool(before.data?.inventory);
    if (pool.length < 2) {
      return { ok: false, error: "Not enough loose junk." };
    }
    const pairs = Math.floor(pool.length / 2);
    let made = 0;
    let skipped = 0;
    for (let i = 0; i < pairs * 2; i += 2) {
      const result = await remiliaFetch("POST", "/api/beetle/action/craft", {
        type: 1,
        slot1: pool[i],
        slot2: pool[i + 1]
      });
      if (!result.ok) return { ...result, made, skipped, pairs };
      if (result.data?.success !== false) made += 1;
      else if (result.data?.message === "INVALID_RECIPE") skipped += 1;
      else return { ok: false, error: result.data?.message || "Failed mid-crunch.", made, skipped, pairs };
      await sleep(200);
    }
    const after = await getState();
    return {
      ok: true,
      made,
      skipped,
      pairs,
      user: after.ok ? after.user : null,
      fetchedAt: after.ok ? after.fetchedAt : Date.now()
    };
  }
  async function pokeUser(username) {
    const cleanUsername = normalizeUsername(username);
    if (!cleanUsername) return { ok: false, error: "MISSING_USERNAME" };
    const result = await remiliaPokeFetch(cleanUsername);
    if (!result.ok) {
      const cooldownMs = !result.authRequired && isExplicitPokeCooldownResponse(result) ? extractCooldownMs(result.data) : 0;
      return cooldownMs > 0 ? { ...result, cooldownMs } : result;
    }
    const data = result.data || {};
    const responseCooldownMs = extractCooldownMs(data);
    if (data.success === false || data.ok === false || isExplicitPokeCooldownResponse(result)) {
      return {
        ok: false,
        status: result.status,
        data,
        cooldownMs: responseCooldownMs,
        error: data.message || data.error || "POKE_REJECTED"
      };
    }
    return {
      ...result,
      cooldownMs: responseCooldownMs || POKE_COOLDOWN_MS
    };
  }
  async function getPokeEligibility(username) {
    const cleanUsername = normalizeUsername(username);
    if (!cleanUsername) return { ok: false, error: "MISSING_USERNAME" };
    return {
      ok: true,
      username: cleanUsername,
      canPoke: true,
      cooldownMs: 0,
      skippedProfileLookup: true
    };
  }
  async function getIncomingPokes() {
    const cached = await getStored2([INCOMING_POKE_CACHE_KEY]);
    const cache = cached[INCOMING_POKE_CACHE_KEY];
    if (cache?.fetchedAt && Date.now() - cache.fetchedAt < INCOMING_POKE_CACHE_MS) {
      return { ok: true, ...cache, cached: true };
    }
    const result = await remiliaAuthedFetch("GET", "/api/notifications?type=poke&limit=50");
    if (!result.ok) return result;
    const notifications = collectNotificationItems(result.data);
    const pokers = [];
    const seen = /* @__PURE__ */ new Set();
    const cutoff = Date.now() - INCOMING_POKE_WINDOW_MS;
    for (const notification of notifications) {
      const type = String(notification?.type || notification?.notificationType || notification?.action || "").toLowerCase();
      if (type && type !== "poke") continue;
      const timestamp = extractNotificationTimestamp(notification);
      if (!timestamp || timestamp < cutoff) continue;
      const sender = extractNotificationSender(notification);
      const handle = normalizeUsername(sender?.userHandle || sender?.username || sender?.handle || sender?.twitterHandle || sender);
      if (!handle) continue;
      const key = handle.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      pokers.push(handle);
    }
    const payload = {
      pokers,
      fetchedAt: Date.now(),
      notificationCount: notifications.length
    };
    await setStored2({ [INCOMING_POKE_CACHE_KEY]: payload });
    return { ok: true, ...payload };
  }
  function collectNotificationItems(data) {
    const candidates = [
      data?.notifications,
      data?.data?.notifications,
      data?.items,
      data?.data?.items,
      data?.results,
      data?.data?.results
    ];
    for (const candidate of candidates) {
      if (Array.isArray(candidate)) return candidate;
    }
    return Array.isArray(data) ? data : [];
  }
  function extractNotificationSender(notification) {
    const content = notification?.content || notification?.data || {};
    return content.from || content.sender || content.actor || notification?.from || notification?.sender || notification?.actor || notification?.user || content.user || null;
  }
  function extractNotificationTimestamp(notification) {
    const content = notification?.content || notification?.data || {};
    const values = [
      notification?.createdAt,
      notification?.created_at,
      notification?.timestamp,
      notification?.time,
      notification?.date,
      notification?.updatedAt,
      content?.createdAt,
      content?.created_at,
      content?.timestamp,
      content?.time,
      content?.date
    ];
    for (const value of values) {
      const timestamp = normalizeTimestamp(value);
      if (timestamp) return timestamp;
    }
    return 0;
  }
  function normalizeTimestamp(value) {
    if (value == null) return 0;
    if (typeof value === "number") {
      if (!Number.isFinite(value) || value <= 0) return 0;
      return value < 1e10 ? value * 1e3 : value;
    }
    if (typeof value === "string") {
      const trimmed = value.trim();
      if (!trimmed) return 0;
      const numeric = Number(trimmed);
      if (Number.isFinite(numeric)) return normalizeTimestamp(numeric);
      const parsed = Date.parse(trimmed);
      return Number.isFinite(parsed) ? parsed : 0;
    }
    return 0;
  }
  function normalizeUsername(value) {
    return typeof value === "string" ? value.replace(/^@/, "").trim() : "";
  }
  async function remiliaPokeFetch(username) {
    if (await isRemiliaDisconnected()) return { ok: false, authRequired: true, disconnected: true, error: "REMILIA_LOGIN_REQUIRED" };
    await migrateAuth();
    const prepared = await prepareRemiliaAuth(SESSION_PROBE_PATH);
    if (!prepared.ok) {
      const refreshed2 = await refreshRemiliaBrowserSessionTab(SESSION_PROBE_PATH);
      if (!refreshed2.ok) return { ok: false, authRequired: true, error: "REMILIA_LOGIN_REQUIRED", sessionRefresh: refreshed2 };
      return remiliaPokeFetchWithPrepared(username, refreshed2);
    }
    const firstResult = await remiliaPokeFetchWithPrepared(username, prepared);
    if (!pokeResultNeedsSessionRefresh(firstResult)) return firstResult;
    await clearStoredAuth();
    const refreshed = await refreshRemiliaBrowserSessionTab(SESSION_PROBE_PATH);
    if (!refreshed.ok) return firstResult;
    const retryResult = await remiliaPokeFetchWithPrepared(username, refreshed);
    if (!retryResult.ok && retryResult.authRequired) {
      return { ...retryResult, sessionRefresh: { ok: true } };
    }
    return { ...retryResult, sessionRefresh: { ok: true } };
  }
  async function remiliaPokeFetchWithPrepared(username, prepared) {
    const accessToken = prepared?.token || "";
    if (!accessToken && !prepared?.ok) return { ok: false, authRequired: true, error: "REMILIA_LOGIN_REQUIRED" };
    if (accessToken) await setRemiliaAuthCookie(accessToken);
    const attempts = [
      { authMethod: "cookie", credentials: "include" },
      ...accessToken ? [
        { authMethod: "bearer", credentials: "omit", accessToken },
        { authMethod: "cookie+bearer", credentials: "include", accessToken }
      ] : []
    ];
    const results = [];
    for (const attempt of attempts) {
      const result = await remiliaRequest("POST", "/api/pokeUser", { username }, attempt);
      results.push(summarizeRequestResult(result));
      if (result.ok && result.data?.success !== false && result.data?.ok !== false && !isExplicitPokeCooldownResponse(result)) {
        const accepted = {
          ...result,
          ok: true,
          username,
          authMethod: attempt.authMethod,
          cooldownMs: extractCooldownMs(result.data),
          attempts
        };
        await storePokeDiagnostic(accepted);
        return accepted;
      }
      if (result.ok && isExplicitPokeCooldownResponse(result)) {
        const rejected = {
          ...result,
          ok: false,
          username,
          authMethod: attempt.authMethod,
          cooldownMs: extractCooldownMs(result.data),
          error: result.data?.message || result.data?.error || "POKE_COOLDOWN"
        };
        await storePokeDiagnostic(rejected);
        return rejected;
      }
      if (result.status && result.status !== 401 && result.status !== 403) {
        await storePokeDiagnostic({ ok: false, username, attempts: results });
        return result;
      }
    }
    const fallback = {
      ok: false,
      authRequired: results.some((result) => result.status === 401 || result.status === 403),
      error: "POKE_AUTH_FAILED",
      username,
      attempts: results
    };
    await storePokeDiagnostic(fallback);
    return fallback;
  }
  function pokeResultNeedsSessionRefresh(result) {
    if (!result || result.ok || !result.authRequired) return false;
    const attempts = Array.isArray(result.attempts) ? result.attempts : [];
    if (attempts.some((attempt) => attempt.status === 401 || attempt.status === 403)) return true;
    return result.error === "POKE_AUTH_FAILED" || result.error === "REMILIA_LOGIN_REQUIRED";
  }
  function summarizeRequestResult(result) {
    return {
      ok: Boolean(result?.ok),
      status: result?.status || 0,
      authMethod: result?.authMethod || "",
      success: result?.data?.success,
      message: result?.data?.message || result?.data?.error || ""
    };
  }
  async function storePokeDiagnostic(diagnostic) {
    await setStored2({
      [LAST_POKE_DIAGNOSTIC_KEY]: {
        ...diagnostic,
        updatedAt: Date.now()
      }
    });
  }
  function extractCooldownMs(data, action) {
    const nested = data?.data || {};
    const actionCooldowns = data?.cooldowns || nested?.cooldowns || {};
    const actionData = action ? data?.[action] || nested?.[action] || data?.actions?.[action] || nested?.actions?.[action] || {} : {};
    const values = [
      action ? actionCooldowns?.[action] : void 0,
      actionData?.cooldownMs,
      actionData?.cooldown,
      actionData?.cooldownRemaining,
      actionData?.cooldownRemainingMs,
      actionData?.remainingMs,
      actionData?.remaining,
      actionData?.retryAfterMs,
      actionData?.retryAfter,
      actionData?.message,
      actionData?.error,
      data?.cooldownMs,
      data?.cooldown,
      data?.cooldownRemaining,
      data?.cooldownRemainingMs,
      data?.remainingMs,
      data?.remaining,
      data?.retryAfterMs,
      data?.retryAfter,
      data?.message,
      data?.error,
      data?.nextPokeInMs,
      data?.nextPokeIn,
      data?.pokeCooldownMs,
      data?.pokeCooldown,
      data?.pokeCooldownSeconds,
      nested?.cooldownMs,
      nested?.cooldown,
      nested?.cooldownRemaining,
      nested?.cooldownRemainingMs,
      nested?.remainingMs,
      nested?.remaining,
      nested?.retryAfterMs,
      nested?.retryAfter,
      nested?.message,
      nested?.error,
      nested?.nextPokeInMs,
      nested?.nextPokeIn,
      nested?.pokeCooldownMs,
      nested?.pokeCooldown,
      nested?.pokeCooldownSeconds
    ];
    for (const value of values) {
      const ms = normalizeCooldownMs(value);
      if (ms > 0) return ms;
    }
    const untilValues = [
      actionData?.cooldownUntil,
      actionData?.availableAt,
      actionData?.nextAt,
      data?.cooldownUntil,
      data?.nextPokeAt,
      data?.pokeAvailableAt,
      data?.availableAt,
      nested?.cooldownUntil,
      nested?.nextPokeAt,
      nested?.pokeAvailableAt,
      nested?.availableAt
    ];
    for (const value of untilValues) {
      const timestamp = Date.parse(value);
      if (Number.isFinite(timestamp) && timestamp > Date.now()) {
        return timestamp - Date.now();
      }
    }
    return 0;
  }
  function extractActionCooldownMs(data, action) {
    const cooldownMs = extractCooldownMs(data, action);
    if (cooldownMs > 0) return cooldownMs;
    return 0;
  }
  function isExplicitPokeCooldownResponse(response) {
    if (!response || response.authRequired) return false;
    const data = response.data || {};
    const nested = data.data || {};
    const fields = [
      response.error,
      data.error,
      data.message,
      data.reason,
      data.code,
      nested.error,
      nested.message,
      nested.reason,
      nested.code
    ];
    return fields.some(isExplicitPokeCooldownText);
  }
  function isExplicitPokeCooldownText(value) {
    const text = String(value || "");
    return /already\s+poked|poke(?:\s+is)?\s+on\s+cool\s*down|poke\s+cool\s*down|cool\s*down/i.test(text) || /try again(?:\s+\w+){0,4}\s+to\s+poke/i.test(text) || /try again(?:\s+\w+){0,4}\s+(?:after|when|once)(?:\s+\w+){0,4}\s+cool\s*down/i.test(text);
  }
  function normalizeCooldownMs(value) {
    if (value == null || value === false) return 0;
    if (typeof value === "number") {
      if (!Number.isFinite(value) || value <= 0) return 0;
      if (value > 1e12) return Math.max(0, value - Date.now());
      return value < 1e3 ? value * 1e3 : value;
    }
    if (typeof value === "string") {
      const trimmed = value.trim();
      if (!trimmed) return 0;
      const numeric = Number(trimmed);
      if (Number.isFinite(numeric)) return normalizeCooldownMs(numeric);
      const colonMatch = trimmed.match(/\b(?:(\d+):)?([0-5]?\d):([0-5]\d)\b/);
      if (colonMatch) {
        const hours = Number(colonMatch[1] || 0);
        const minutes = Number(colonMatch[2] || 0);
        const seconds = Number(colonMatch[3] || 0);
        return ((hours * 60 + minutes) * 60 + seconds) * 1e3;
      }
      const match = trimmed.match(/(?:(\d+)\s*d)?\s*(?:(\d+)\s*h)?\s*(?:(\d+)\s*m)?\s*(?:(\d+)\s*s)?/i);
      if (match && match[0].trim()) {
        const days = Number(match[1] || 0);
        const hours = Number(match[2] || 0);
        const minutes = Number(match[3] || 0);
        const seconds = Number(match[4] || 0);
        return (((days * 24 + hours) * 60 + minutes) * 60 + seconds) * 1e3;
      }
    }
    return 0;
  }
  registerBackgroundMessageHandlers([{
    type: "beetol:*",
    matches: isBeetolMessage,
    handle: handleBeetolMessage
  }]);
  function isBeetolMessage(message) {
    return MESSAGE_TYPES.has(message?.type);
  }
  async function handleBeetolMessage(message) {
    if (message?.type === "beetol:logout") {
      await clearAuth();
      return { ok: true };
    }
    if (message?.type === "beetol:authStatus") {
      return getAuthStatus();
    }
    if (message?.type === "beetol:sessionStatus") {
      await allowRemiliaSessionAuth();
      const adopted = await adoptBrowserSession({ ignoreDisconnect: true });
      return {
        ok: true,
        signedIn: Boolean(adopted.ok),
        method: adopted.ok ? adopted.token ? "sso" : "session" : null
      };
    }
    if (message?.type === "beetol:getState") {
      return getState();
    }
    if (message?.type === "beetol:action") {
      return runAction(message.action);
    }
    if (message?.type === "beetol:crunchJunk") {
      return crunchJunk();
    }
    if (message?.type === "beetol:poke") {
      return pokeUser(message.username);
    }
    if (message?.type === "beetol:pokeEligibility") {
      return getPokeEligibility(message.username);
    }
    if (message?.type === "beetol:incomingPokes") {
      return getIncomingPokes();
    }
    return { ok: false, error: "UNKNOWN_BEETOL_MESSAGE" };
  }
  async function getAuthStatus() {
    await migrateAuth();
    const adopted = await adoptBrowserSession();
    if (adopted.ok) {
      return {
        ok: true,
        signedIn: true,
        method: adopted.token ? "sso" : "session"
      };
    }
    const renewed = await renewRemiliaAuth(AUTH_SESSION_PROBE_PATH);
    if (renewed.ok) {
      return authStatusFromWhoami(renewed.method || "token");
    }
    return {
      ok: true,
      signedIn: false,
      method: null
    };
  }
  async function authStatusFromWhoami(method = "token") {
    const whoami = await remiliaFetch("GET", "/api/profile/whoami");
    return {
      ok: true,
      signedIn: Boolean(whoami.ok),
      method: whoami.ok ? method : null,
      user: whoami.ok ? whoami.data : null
    };
  }

  // src/shared/urlAllowlist.ts
  function parseAllowedUrl(value, rules) {
    let url;
    try {
      url = new URL(value);
    } catch {
      return null;
    }
    return rules.some((rule) => urlMatchesRule(url, rule)) ? url : null;
  }
  function isAllowedUrl(value, rules) {
    return parseAllowedUrl(value, rules) !== null;
  }
  function urlMatchesRule(url, rule) {
    if (rule.protocol && url.protocol !== rule.protocol) return false;
    if (rule.origin && url.origin !== rule.origin) return false;
    if (rule.hostname && !hostnameMatches(url.hostname, rule.hostname, rule.includeSubdomains === true)) return false;
    if (rule.pathPrefix && !url.pathname.startsWith(rule.pathPrefix)) return false;
    if (rule.pathPattern && !rule.pathPattern.test(url.pathname)) return false;
    if (rule.hrefPattern && !rule.hrefPattern.test(url.href)) return false;
    return true;
  }
  function hostnameMatches(hostname, allowedHostname, includeSubdomains) {
    const current = hostname.toLowerCase();
    const allowed = allowedHostname.toLowerCase();
    return current === allowed || includeSubdomains && current.endsWith(`.${allowed}`);
  }

  // src/features/reminetChat/background.ts
  var BASE_URL3 = REMILIA_BASE_URL;
  var CHAT_ID = 1;
  var SOCKET_URL = "wss://www.remilia.net/api/ws";
  var SOCKET_PORT_NAME = "reminetChat:socket";
  var SESSION_PROBE_PATH2 = "/api/profile/whoami";
  var SOCKET_HEARTBEAT_MS = 25e3;
  var REMILIA_MEDIA_RULES = [
    { protocol: "https:", hostname: "www.remilia.net", includeSubdomains: true }
  ];
  registerBackgroundMessageHandlers([{
    type: "reminetChat:*",
    matches: isChatMessage,
    handle: handleChatMessage
  }]);
  chrome.runtime.onConnect.addListener((port) => {
    if (port.name !== SOCKET_PORT_NAME) return;
    let socket = null;
    let closed = false;
    let heartbeatTimer = null;
    const post = (message) => {
      try {
        port.postMessage(message);
      } catch {
      }
    };
    const closeSocket = () => {
      stopHeartbeat();
      const current = socket;
      socket = null;
      if (current && current.readyState !== WebSocket.CLOSED && current.readyState !== WebSocket.CLOSING) {
        current.close();
      }
    };
    const stopHeartbeat = () => {
      if (heartbeatTimer !== null) {
        clearInterval(heartbeatTimer);
        heartbeatTimer = null;
      }
    };
    const startHeartbeat = (target) => {
      stopHeartbeat();
      heartbeatTimer = setInterval(() => {
        if (socket !== target || closed) {
          stopHeartbeat();
          return;
        }
        if (target.readyState !== WebSocket.OPEN) {
          post({ type: "socket:heartbeat", ok: false, readyState: target.readyState, reason: "not-open" });
          return;
        }
        post({ type: "socket:heartbeat", ok: true, readyState: target.readyState, at: Date.now() });
      }, SOCKET_HEARTBEAT_MS);
    };
    const connectSocket = async () => {
      if (closed || socket?.readyState === WebSocket.OPEN || socket?.readyState === WebSocket.CONNECTING) return;
      const ready = await prepareSocketAuth();
      if (!ready.ok) {
        post({ type: "socket:error", error: ready.error || "AUTH_REQUIRED", authRequired: true });
        return;
      }
      const nextSocket = new WebSocket(SOCKET_URL);
      socket = nextSocket;
      post({ type: "socket:connecting" });
      nextSocket.addEventListener("open", () => {
        if (socket !== nextSocket || closed) return;
        nextSocket.send(JSON.stringify({ type: "subscribe", payload: { chat_id: CHAT_ID } }));
        startHeartbeat(nextSocket);
        post({ type: "socket:open", at: Date.now() });
      });
      nextSocket.addEventListener("message", (event) => {
        if (socket !== nextSocket || closed) return;
        post({ type: "socket:frame", data: event.data });
      });
      nextSocket.addEventListener("close", (event) => {
        stopHeartbeat();
        if (socket === nextSocket) socket = null;
        post({ type: "socket:close", code: event.code, reason: event.reason, wasClean: event.wasClean });
      });
      nextSocket.addEventListener("error", () => {
        post({ type: "socket:error", error: "Connection interrupted.", reason: "socket-error" });
      });
    };
    port.onMessage.addListener((message) => {
      const record = objectValue(message);
      if (record.type === "connect") {
        void connectSocket();
        return;
      }
      if (record.type === "close") {
        closeSocket();
        return;
      }
      if (record.type === "send") {
        if (!socket || socket.readyState !== WebSocket.OPEN || typeof record.payload !== "object" || record.payload === null) {
          post({ type: "socket:error", error: "Socket is not open." });
          return;
        }
        socket.send(JSON.stringify(record.payload));
      }
    });
    port.onDisconnect.addListener(() => {
      closed = true;
      stopHeartbeat();
      closeSocket();
    });
  });
  function isChatMessage(message) {
    if (!message || typeof message !== "object") return false;
    const type = message.type;
    return type === "reminetChat:authStatus" || type === "reminetChat:getHistory" || type === "reminetChat:prepareSocket" || type === "reminetChat:uploadAttachment" || type === "reminetChat:fetchMedia" || type === "reminetChat:getProfile";
  }
  async function handleChatMessage(message) {
    try {
      if (message.type === "reminetChat:authStatus") {
        return await authStatus();
      }
      if (message.type === "reminetChat:prepareSocket") {
        return await prepareSocketAuth();
      }
      if (message.type === "reminetChat:getHistory") {
        const limit = clampNumber(message.limit, 1, 50, 30);
        const params = new URLSearchParams({ limit: String(limit) });
        if (typeof message.before === "number" && Number.isFinite(message.before)) params.set("before", String(message.before));
        if (typeof message.after === "number" && Number.isFinite(message.after)) params.set("after", String(message.after));
        return await remiliaAuthedFetch2("GET", `/api/chats/${CHAT_ID}/messages?${params.toString()}`);
      }
      if (message.type === "reminetChat:uploadAttachment") {
        return await uploadAttachment(message.name, message.mimeType, message.dataUrl);
      }
      if (message.type === "reminetChat:fetchMedia") {
        return await fetchMediaDataUrl(message.url);
      }
      return await getProfile(message.username);
    } catch (error) {
      return { ok: false, error: error instanceof Error ? error.message : String(error) };
    }
  }
  function clampNumber(value, min, max, fallback) {
    const next = Number(value);
    if (!Number.isFinite(next)) return fallback;
    return Math.max(min, Math.min(max, Math.floor(next)));
  }
  function objectValue(value) {
    return value && typeof value === "object" ? value : {};
  }
  async function refreshAccessToken2() {
    const result = await renewRemiliaAuth(SESSION_PROBE_PATH2);
    return result.ok;
  }
  async function prepareSocketAuth() {
    const auth = await prepareRemiliaAuth(SESSION_PROBE_PATH2);
    if (!auth.ok) return { ok: false, signedIn: false, error: "AUTH_REQUIRED" };
    if (auth.token) await setRemiliaAuthCookie(auth.token);
    return { ok: true, signedIn: true };
  }
  async function authStatus() {
    const ready = await prepareSocketAuth();
    if (!ready.ok) return { ok: true, signedIn: false };
    const whoami = await remiliaRequest2("GET", "/api/profile/whoami", null);
    if (whoami.ok) return { ok: true, signedIn: true, user: whoami.data };
    const adopted = await adoptRemiliaBrowserSession(SESSION_PROBE_PATH2);
    return { ok: true, signedIn: adopted.ok, user: adopted.ok ? adopted.user ?? null : null };
  }
  async function remiliaAuthedFetch2(method, path) {
    const ready = await prepareSocketAuth();
    if (!ready.ok) return { ok: false, authRequired: true };
    const result = await remiliaRequest2(method, path, null);
    if ((result.status === 401 || result.status === 403) && await refreshAccessToken2()) {
      await prepareSocketAuth();
      return remiliaRequest2(method, path, null);
    }
    if (result.status === 401 || result.status === 403) {
      const adopted = await adoptRemiliaBrowserSession(SESSION_PROBE_PATH2);
      if (adopted.ok) return remiliaRequest2(method, path, null);
    }
    return result;
  }
  async function remiliaRequest2(method, path, body) {
    const response = await fetch(`${BASE_URL3}${path}`, {
      method,
      credentials: "include",
      headers: {
        Accept: "application/json",
        ...body == null ? {} : { "Content-Type": "application/json" }
      },
      body: body == null ? void 0 : JSON.stringify(body)
    });
    const text = await response.text().catch(() => "");
    const data = text ? parseJson(text) : null;
    if (!response.ok) return { ok: false, status: response.status, data };
    return { ok: true, status: response.status, data };
  }
  async function uploadAttachment(name, mimeType, dataUrl) {
    const ready = await prepareSocketAuth();
    if (!ready.ok) return { ok: false, authRequired: true };
    if (typeof dataUrl !== "string" || !dataUrl.startsWith("data:")) return { ok: false, error: "INVALID_ATTACHMENT" };
    const blob = await fetch(dataUrl).then((response) => response.blob());
    const file = new File([blob], typeof name === "string" && name ? name : "attachment", {
      type: typeof mimeType === "string" && mimeType ? mimeType : blob.type
    });
    const form = new FormData();
    form.append("file", file);
    const uploaded = await remiliaMultipart("/media/upload/", form);
    if (!uploaded.ok) return uploaded;
    const token = stringFrom(uploaded.data, "token");
    if (!token) return { ok: false, error: "UPLOAD_TOKEN_MISSING", data: uploaded.data };
    const confirmed = await remiliaRequest2("POST", "/media/upload/confirm", { tokens: [token] });
    if (!confirmed.ok) return confirmed;
    const data = confirmed.data && typeof confirmed.data === "object" ? confirmed.data : {};
    return {
      ok: true,
      media: {
        url: firstArrayString(data.urls),
        mimeType: firstArrayString(data.mime_types),
        mediaId: firstArrayNumber(data.media_ids),
        width: firstArrayNumber(data.widths),
        height: firstArrayNumber(data.heights)
      }
    };
  }
  async function remiliaMultipart(path, body) {
    const response = await fetch(`${BASE_URL3}${path}`, {
      method: "POST",
      credentials: "include",
      headers: { Accept: "application/json" },
      body
    });
    const text = await response.text().catch(() => "");
    const data = text ? parseJson(text) : null;
    if (!response.ok) return { ok: false, status: response.status, data };
    return { ok: true, status: response.status, data };
  }
  async function fetchMediaDataUrl(url) {
    if (typeof url !== "string" || !isAllowedMediaUrl(url)) return { ok: false, error: "INVALID_MEDIA_URL" };
    const response = await fetch(url, { credentials: "include" });
    if (!response.ok) return { ok: false, status: response.status };
    const contentType = response.headers.get("content-type") || "application/octet-stream";
    if (!contentType.startsWith("image/") && !contentType.startsWith("video/")) return { ok: false, error: "UNSUPPORTED_MEDIA_TYPE", contentType };
    const dataUrl = await blobToDataUrl(await response.blob(), contentType);
    return { ok: true, dataUrl, contentType };
  }
  async function getProfile(username) {
    if (typeof username !== "string" || !username) return { ok: false, error: "INVALID_USERNAME" };
    const clean = username.replace(/^~/, "").replace(/^@/, "");
    return remiliaAuthedFetch2("GET", `/api/profile/~${encodeURIComponent(clean)}`);
  }
  function isAllowedMediaUrl(value) {
    return isAllowedUrl(value, REMILIA_MEDIA_RULES);
  }
  async function blobToDataUrl(blob, contentType) {
    const bytes = new Uint8Array(await blob.arrayBuffer());
    let binary = "";
    const chunkSize = 32768;
    for (let index = 0; index < bytes.length; index += chunkSize) {
      binary += String.fromCharCode(...bytes.subarray(index, index + chunkSize));
    }
    return `data:${contentType};base64,${btoa(binary)}`;
  }
  function stringFrom(value, key) {
    if (!value || typeof value !== "object") return "";
    const candidate = value[key];
    return typeof candidate === "string" ? candidate : "";
  }
  function firstArrayString(value) {
    return Array.isArray(value) && typeof value[0] === "string" ? value[0] : null;
  }
  function firstArrayNumber(value) {
    const numeric = Array.isArray(value) ? Number(value[0]) : NaN;
    return Number.isFinite(numeric) ? numeric : null;
  }
  function parseJson(text) {
    try {
      return JSON.parse(text);
    } catch {
      return { message: text };
    }
  }

  // src/shared/browserAction.ts
  function resolveBrowserAction() {
    const globals = globalThis;
    return globals.browser?.action ?? globals.browser?.browserAction ?? chrome.action;
  }
  var browserAction = resolveBrowserAction();

  // src/shared/reminetIdentity.ts
  var REMINET_IDENTITY_CACHE_KEY = "milxdy.reminetIdentity.profileCache";
  var REMINET_IDENTITY_CACHE_TTL_MS = 6 * 60 * 60 * 1e3;
  var REMINET_IDENTITY_CACHE_MAX_ENTRIES = 600;
  var ETHEREUM_RPC_URL = "https://ethereum.publicnode.com";
  var ENS_REGISTRY_ADDRESS = "0x00000000000C2E074eC69A0dFb2997BA6C7d2e1e";
  var GWEI_NAME_SERVICE_ADDRESS = "0x9D51D507BC7264d4fE8Ad1cf7Fe191933A0a81d6";
  var GWEI_RESOLVE_SELECTOR = "0x4f896d4f";
  var GWEI_REVERSE_RESOLVE_SELECTOR = "0x9af8b7aa";
  var PFP_PROJECT_CONTRACTS = {
    milady: "0x5af0d9827e0c53e4799bb226655a1de152a425a5",
    remilio: "0xd3d9ddd0cf0a5f0bfb8f7fceae075df687eaebab",
    "redacted remilio babies": "0xd3d9ddd0cf0a5f0bfb8f7fceae075df687eaebab",
    redactedremiliobabies: "0xd3d9ddd0cf0a5f0bfb8f7fceae075df687eaebab"
  };
  function normalizeXHandle(value) {
    return typeof value === "string" ? value.trim().replace(/^@+/, "").replace(/^https?:\/\/(?:www\.)?(?:twitter\.com|x\.com)\//i, "").split(/[/?#]/)[0].toLowerCase() : "";
  }
  function normalizeRemiliaUsername(value) {
    return typeof value === "string" ? value.trim().replace(/^[@~]+/, "").replace(/[^a-zA-Z0-9_-]/g, "").toLowerCase() : "";
  }
  function normalizePfpProject(value) {
    return typeof value === "string" ? value.trim().toLowerCase() : "";
  }
  function identityCacheKeyForXHandle(handle) {
    return `x:${normalizeXHandle(handle)}`;
  }
  function identityCacheKeyForRemiliaUsername(username) {
    return `rn:${normalizeRemiliaUsername(username)}`;
  }
  function emptyIdentityProfile() {
    return {
      xHandle: null,
      remiliaUsername: null,
      displayName: null,
      pfpProject: null,
      pfpId: null,
      pfpUrl: null,
      nftContractAddress: null,
      nftOwnerAddress: null,
      ensName: null,
      gweiName: null,
      gweiGatewayUrl: null,
      gweiNameCandidates: [],
      beetleCount: null,
      remiStatsScore: null,
      friendCount: null,
      trophyShelves: null,
      allTrophies: null,
      connections: null,
      sources: [],
      updatedAt: Date.now()
    };
  }
  function mergeIdentityProfile(base, patch, source) {
    const sources = /* @__PURE__ */ new Set([...base.sources || [], ...patch.sources || []]);
    if (source) sources.add(source);
    const gweiNameCandidates = uniqueStrings([
      ...base.gweiNameCandidates || [],
      ...patch.gweiNameCandidates || []
    ], normalizeGweiName);
    return {
      ...base,
      ...Object.fromEntries(
        Object.entries(patch).filter(([key, value]) => key !== "gweiNameCandidates" && value !== void 0 && value !== null && value !== "")
      ),
      gweiNameCandidates,
      sources: Array.from(sources).sort(),
      updatedAt: Date.now()
    };
  }
  function contractForPfpProject(project) {
    return PFP_PROJECT_CONTRACTS[normalizePfpProject(project)] || null;
  }
  function ownerOfCallData(tokenId) {
    try {
      const numeric = BigInt(String(tokenId));
      if (numeric < 0n) return null;
      return `0x6352211e${numeric.toString(16).padStart(64, "0")}`;
    } catch {
      return null;
    }
  }
  function addressFromEthCallResult(value) {
    if (typeof value !== "string" || !/^0x[0-9a-fA-F]{64}$/.test(value)) return null;
    const address = `0x${value.slice(-40)}`;
    return /^0x0{40}$/i.test(address) ? null : address;
  }
  function isEthereumAddress(value) {
    return typeof value === "string" && /^0x[0-9a-fA-F]{40}$/.test(value);
  }
  function ensResolverCallData(node) {
    return isBytes32(node) ? `0x0178b8bf${node.slice(2)}` : null;
  }
  function ensNameCallData(node) {
    return isBytes32(node) ? `0x691f3431${node.slice(2)}` : null;
  }
  function decodeAbiStringResult(value) {
    if (typeof value !== "string" || !/^0x[0-9a-fA-F]*$/.test(value)) return null;
    const hex = value.slice(2);
    if (hex.length < 128) return null;
    const offset = Number.parseInt(hex.slice(0, 64), 16);
    if (!Number.isFinite(offset)) return null;
    const lengthStart = offset * 2;
    const length = Number.parseInt(hex.slice(lengthStart, lengthStart + 64), 16);
    if (!Number.isFinite(length) || length <= 0) return null;
    const stringHex = hex.slice(lengthStart + 64, lengthStart + 64 + length * 2);
    if (stringHex.length !== length * 2) return null;
    try {
      const bytes = stringHex.match(/.{1,2}/g)?.map((byte) => Number.parseInt(byte, 16)) || [];
      const decoded = new TextDecoder().decode(new Uint8Array(bytes)).trim();
      return decoded || null;
    } catch {
      return null;
    }
  }
  function hexFromUtf8(value) {
    const bytes = new TextEncoder().encode(value);
    return `0x${Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("")}`;
  }
  function concatHex(...values) {
    if (!values.every((value) => /^0x[0-9a-fA-F]*$/.test(value))) return null;
    return `0x${values.map((value) => value.slice(2)).join("")}`;
  }
  function reverseEnsNameForAddress(address) {
    return isEthereumAddress(address) ? `${address.slice(2).toLowerCase()}.addr.reverse` : null;
  }
  function normalizeGweiName(value) {
    if (typeof value !== "string") return "";
    const cleaned = value.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/^www\./, "").split(/[/?#]/)[0] || "";
    const match = cleaned.match(/^([a-z0-9_-](?:[a-z0-9_.-]*[a-z0-9_-])?)\.gwei(?:\.domains)?$/i);
    return match?.[1] ? `${match[1]}.gwei` : "";
  }
  function gweiGatewayUrl(name) {
    const normalized = normalizeGweiName(name);
    return normalized ? `https://${normalized}.domains` : null;
  }
  function gweiResolveCallData(node) {
    return isBytes32(node) ? `${GWEI_RESOLVE_SELECTOR}${node.slice(2)}` : null;
  }
  function gweiReverseResolveCallData(address) {
    return isEthereumAddress(address) ? `${GWEI_REVERSE_RESOLVE_SELECTOR}${address.slice(2).padStart(64, "0")}` : null;
  }
  function extractGweiNameCandidates(value) {
    const found = /* @__PURE__ */ new Set();
    visitStrings(value, (entry) => {
      for (const match of entry.matchAll(/\b(?:https?:\/\/)?(?:www\.)?([a-z0-9_-](?:[a-z0-9_.-]*[a-z0-9_-])?\.gwei(?:\.domains)?)\b/gi)) {
        const normalized = normalizeGweiName(match[1] || "");
        if (normalized) found.add(normalized);
      }
    });
    return Array.from(found).sort();
  }
  function uniqueStrings(value, map) {
    return Array.from(new Set(value.map((entry) => map(entry)).filter(Boolean))).sort();
  }
  function visitStrings(value, visit, depth = 0) {
    if (depth > 4 || value == null) return;
    if (typeof value === "string") {
      visit(value);
      return;
    }
    if (Array.isArray(value)) {
      for (const item of value) visitStrings(item, visit, depth + 1);
      return;
    }
    if (typeof value === "object") {
      for (const item of Object.values(value)) visitStrings(item, visit, depth + 1);
    }
  }
  function isBytes32(value) {
    return /^0x[0-9a-fA-F]{64}$/.test(value);
  }

  // src/shared/updateCheck.ts
  var UPDATE_STATUS_KEY = "milxdy.updateStatus";
  var UPDATE_ALARM_NAME = "milxdy.updateCheck";
  var UPDATE_CHECK_INTERVAL_MINUTES = 360;
  var GITHUB_RELEASES_API_URL = "https://api.github.com/repos/bonklek/milXdy/releases?per_page=20";
  async function checkForUpdate() {
    const currentVersion = chrome.runtime.getManifest().version;
    const checkedAt = Date.now();
    try {
      const response = await fetch(GITHUB_RELEASES_API_URL, {
        cache: "no-store",
        credentials: "omit",
        headers: { Accept: "application/vnd.github+json" }
      });
      if (!response.ok) {
        throw new Error(`GitHub returned HTTP ${response.status}`);
      }
      const releases = await response.json();
      if (!Array.isArray(releases)) {
        throw new Error("GitHub returned an unexpected releases response");
      }
      const release = selectLatestNormalRelease(releases);
      if (!release) {
        throw new Error("GitHub did not return a normal published release");
      }
      const latestVersion = normalizeVersion(release.tag_name);
      if (!latestVersion) {
        throw new Error("Latest normal release did not include a version tag");
      }
      const expectedAssetName = expectedReleaseAssetName(latestVersion);
      const asset = chooseReleaseAsset(release, expectedAssetName);
      return {
        checkedAt,
        currentVersion,
        latestVersion,
        latestUrl: typeof release.html_url === "string" ? release.html_url : null,
        latestAssetUrl: typeof asset?.browser_download_url === "string" ? asset.browser_download_url : null,
        latestAssetName: typeof asset?.name === "string" ? asset.name : null,
        expectedAssetName,
        matchedExpectedAsset: Boolean(expectedAssetName && asset?.name === expectedAssetName),
        updateAvailable: compareVersions(latestVersion, currentVersion) > 0
      };
    } catch (error) {
      return {
        checkedAt,
        currentVersion,
        latestVersion: null,
        latestUrl: null,
        latestAssetUrl: null,
        latestAssetName: null,
        expectedAssetName: expectedReleaseAssetName(null),
        matchedExpectedAsset: false,
        updateAvailable: false,
        error: error instanceof Error ? error.message : String(error)
      };
    }
  }
  function compareVersions(left, right) {
    const leftParts = parseVersion(left);
    const rightParts = parseVersion(right);
    const length = Math.max(leftParts.length, rightParts.length);
    for (let index = 0; index < length; index += 1) {
      const diff = (leftParts[index] ?? 0) - (rightParts[index] ?? 0);
      if (diff !== 0) return diff > 0 ? 1 : -1;
    }
    return 0;
  }
  function normalizeVersion(value) {
    if (typeof value !== "string") return null;
    const normalized = value.trim().replace(/^v/i, "");
    return /^\d+(?:\.\d+){0,2}$/.test(normalized) ? normalized : null;
  }
  function selectLatestNormalRelease(releases) {
    return releases.filter((candidate) => candidate.draft !== true && candidate.prerelease !== true && normalizeVersion(candidate.tag_name)).sort((left, right) => {
      const versionDiff = compareVersions(normalizeVersion(right.tag_name) || "0", normalizeVersion(left.tag_name) || "0");
      if (versionDiff !== 0) return versionDiff;
      return dateValue(right.published_at) - dateValue(left.published_at);
    })[0] || null;
  }
  function parseVersion(value) {
    return value.split(".").map((part) => Number.parseInt(part, 10)).filter(Number.isFinite);
  }
  function dateValue(value) {
    if (typeof value !== "string") return 0;
    const timestamp = Date.parse(value);
    return Number.isFinite(timestamp) ? timestamp : 0;
  }
  function chooseReleaseAsset(release, expectedAssetName) {
    const assets = Array.isArray(release.assets) ? release.assets : [];
    if (expectedAssetName) {
      const exact = assets.find((asset) => asset.name === expectedAssetName);
      if (exact) return exact;
    }
    return assets.find((asset) => /milxdy.*\.zip$/i.test(asset.name || "")) || assets.find((asset) => /\.zip$/i.test(asset.name || "")) || assets[0] || null;
  }
  function expectedReleaseAssetName(version) {
    if (!version) return null;
    const target = true ? "chromium" : "chromium";
    return `milXdy-${version}-${target}.zip`;
  }

  // src/background.ts
  var MUSICBRAINZ_JSON_RULES = [
    { origin: "https://musicbrainz.org", pathPrefix: "/ws/2/" }
  ];
  var ACOUSTID_FORM_RULES = [
    { origin: "https://api.acoustid.org", pathPattern: /^\/v2\/lookup$/ }
  ];
  var MILADYCHAN_JSON_RULES = [
    { origin: "https://boards.miladychan.org", pathPrefix: "/json/" }
  ];
  var MUSIC_IMAGE_RULES = [
    { origin: "https://pbs.twimg.com" },
    { origin: "https://boards.miladychan.org" }
  ];
  var MILADY_MAKER_BANNER_RULES = [
    { origin: "https://miladymaker.net", pathPattern: /^\/banners\/nft\/\d+\.png$/ }
  ];
  var WIKI_IMAGE_RULES = [
    { origin: "https://wiki.remilia.org", pathPrefix: "/images/" },
    { origin: "https://remilia.wiki", pathPrefix: "/images/" }
  ];
  var WIKI_SIDEBAR_OPEN_TAB_RULES = [
    { origin: "https://wiki.remilia.org" },
    { origin: "https://remilia.wiki" },
    { origin: "https://sso.remilia.org" }
  ];
  var WIKI_SIDEBAR_NAVIGATION_RULES = [
    { origin: "https://wiki.remilia.org" },
    { origin: "https://remilia.wiki" }
  ];
  setupBackgroundMessageRouter([
    {
      type: "milxdy:checkUpdate",
      matches: isUpdateMessage,
      handle: runUpdateCheck
    },
    {
      type: "milxdy:fetchImageDataUrl",
      matches: isFetchImageDataUrlMessage,
      handle: (message) => fetchImageDataUrl(message.url)
    },
    {
      type: "miladychan:fetchJson",
      matches: isMiladychanFetchJsonMessage,
      handle: (message) => fetchMiladychanJson(message.url)
    },
    {
      type: "music:fetchJson",
      matches: isMusicFetchJsonMessage,
      handle: (message) => fetchMusicJson(message.url)
    },
    {
      type: "music:postForm",
      matches: isMusicPostFormMessage,
      handle: (message) => postMusicForm(message.url, message.form)
    },
    {
      type: "music:fetchImageDataUrl",
      matches: isMusicFetchImageDataUrlMessage,
      handle: (message) => fetchMusicImageDataUrl(message.url)
    },
    {
      type: "wiki:fetchImageDataUrl",
      matches: isWikiFetchImageDataUrlMessage,
      handle: (message) => fetchWikiImageDataUrl(message.url)
    },
    {
      type: "wikiSidebar:openTab",
      matches: isWikiSidebarOpenTabMessage,
      handle: (message, sender) => openWikiSidebarTab(message.url, sender)
    },
    {
      type: "wikiSidebar:navigation",
      matches: isWikiSidebarNavigationMessage,
      handle: (message, sender) => forwardWikiSidebarNavigation(message.url, sender)
    },
    {
      type: "wikiSidebar:navigateInFrame",
      matches: isWikiSidebarNavigateInFrameMessage,
      handle: (message, sender) => forwardWikiSidebarNavigateInFrame(message.url, sender)
    },
    {
      type: "wikiSidebar:history",
      matches: isWikiSidebarHistoryMessage,
      handle: (message, sender) => forwardWikiSidebarHistory(message.direction, sender)
    },
    {
      type: "wikiSidebar:readAloudRequest",
      matches: isWikiSidebarReadAloudRequestMessage,
      handle: (message, sender) => forwardWikiSidebarReadAloudRequest(message, sender)
    },
    {
      type: "remistats:getUser",
      matches: isRemiStatsMessage,
      handle: (message) => fetchRemiStatsUser(message.handle, message.force === true)
    },
    {
      type: "reminetIdentity:getProfile",
      matches: isReminetIdentityMessage,
      handle: (message) => resolveReminetIdentity(message)
    }
  ]);
  void initializeBackgroundNetworkBudget();
  function isRemiStatsMessage(message) {
    if (!message || typeof message !== "object") return false;
    const record = message;
    return record.type === "remistats:getUser" && typeof record.handle === "string";
  }
  function isReminetIdentityMessage(message) {
    if (!message || typeof message !== "object") return false;
    const record = message;
    return record.type === "reminetIdentity:getProfile" && (typeof record.xHandle === "string" || typeof record.remiliaUsername === "string");
  }
  function isUpdateMessage(message) {
    return Boolean(message && typeof message === "object" && message.type === "milxdy:checkUpdate");
  }
  function isFetchImageDataUrlMessage(message) {
    if (!message || typeof message !== "object") return false;
    const record = message;
    return record.type === "milxdy:fetchImageDataUrl" && typeof record.url === "string";
  }
  function isMiladychanFetchJsonMessage(message) {
    if (!message || typeof message !== "object") return false;
    const record = message;
    return record.type === "miladychan:fetchJson" && typeof record.url === "string";
  }
  function isMusicFetchJsonMessage(message) {
    if (!message || typeof message !== "object") return false;
    const record = message;
    return record.type === "music:fetchJson" && typeof record.url === "string";
  }
  function isMusicPostFormMessage(message) {
    if (!message || typeof message !== "object") return false;
    const record = message;
    if (record.type !== "music:postForm" || typeof record.url !== "string") return false;
    if (!record.form || typeof record.form !== "object" || Array.isArray(record.form)) return false;
    return Object.values(record.form).every((value) => typeof value === "string");
  }
  function isMusicFetchImageDataUrlMessage(message) {
    if (!message || typeof message !== "object") return false;
    const record = message;
    return record.type === "music:fetchImageDataUrl" && typeof record.url === "string";
  }
  function isWikiFetchImageDataUrlMessage(message) {
    if (!message || typeof message !== "object") return false;
    const record = message;
    return record.type === "wiki:fetchImageDataUrl" && typeof record.url === "string";
  }
  function isWikiSidebarOpenTabMessage(message) {
    if (!message || typeof message !== "object") return false;
    const record = message;
    return record.type === "wikiSidebar:openTab" && typeof record.url === "string";
  }
  function isWikiSidebarNavigationMessage(message) {
    if (!message || typeof message !== "object") return false;
    const record = message;
    return record.type === "wikiSidebar:navigation" && typeof record.url === "string";
  }
  function isWikiSidebarNavigateInFrameMessage(message) {
    if (!message || typeof message !== "object") return false;
    const record = message;
    return record.type === "wikiSidebar:navigateInFrame" && typeof record.url === "string";
  }
  function isWikiSidebarHistoryMessage(message) {
    if (!message || typeof message !== "object") return false;
    const record = message;
    return record.type === "wikiSidebar:history" && (record.direction === "back" || record.direction === "forward");
  }
  function isWikiSidebarReadAloudRequestMessage(message) {
    if (!message || typeof message !== "object") return false;
    const record = message;
    return record.type === "wikiSidebar:readAloudRequest" && typeof record.articleId === "string" && typeof record.title === "string" && typeof record.text === "string";
  }
  async function fetchRemiStatsUser(handleValue, force = false) {
    const handle = normalizeXHandle(handleValue);
    if (!/^[a-z0-9_]{1,15}$/i.test(handle)) {
      return { ok: false, status: 0, notFound: true };
    }
    const [mode, cache] = await Promise.all([loadCurrentPerformanceMode(), loadIdentityCache()]);
    const cached = force ? null : cachedRemiStatsResponse(cache, handle, remiStatsCacheTtlForMode(mode));
    if (cached) return cached;
    try {
      const response = await budgetedFetch(`https://api.remistats.net/user/${encodeURIComponent(handle)}`, { credentials: "omit" }, "remistats:user");
      if (response.status === 404) return { ok: false, status: 404, notFound: true };
      if (!response.ok) return { ok: false, status: response.status, error: `HTTP ${response.status}` };
      const data = await response.json();
      const profile = mergeIdentityProfile(
        emptyIdentityProfile(),
        profileFromRemiStatsResponse(data, handle),
        "remistats"
      );
      await rememberIdentityProfile(cache, profile, { xHandles: [handle] });
      return { ok: true, cached: false, data };
    } catch (error) {
      return { ok: false, status: 0, error: error instanceof Error ? error.message : String(error) };
    }
  }
  async function loadCurrentPerformanceMode() {
    const stored = await chrome.storage.local.get({ [PERFORMANCE_MODE_KEY]: "balanced" }).catch(() => ({}));
    return normalizePerformanceMode(stored[PERFORMANCE_MODE_KEY]);
  }
  function remiStatsCacheTtlForMode(mode) {
    if (mode === "fast") return REMINET_IDENTITY_CACHE_TTL_MS;
    if (mode === "balanced") return 30 * 60 * 1e3;
    if (mode === "full") return 5 * 60 * 1e3;
    return 0;
  }
  function cachedRemiStatsResponse(cache, handle, ttlMs) {
    if (ttlMs <= 0) return null;
    const entry = cache[identityCacheKeyForXHandle(handle)];
    if (!entry?.profile || typeof entry.cachedAt !== "number" || Date.now() - entry.cachedAt >= ttlMs) return null;
    if (entry.profile.remiStatsScore === null && entry.profile.beetleCount === null) return null;
    return {
      ok: true,
      cached: true,
      data: {
        user: remiStatsUserFromIdentityProfile(entry.profile, handle)
      }
    };
  }
  async function resolveReminetIdentity(message) {
    const xHandle = normalizeXHandle(message.xHandle);
    const remiliaUsername = normalizeRemiliaUsername(message.remiliaUsername);
    if (!xHandle && !remiliaUsername) return { ok: false, error: "INVALID_PROFILE_LOOKUP" };
    const cache = await loadIdentityCache();
    const lookupKeys = [
      xHandle ? identityCacheKeyForXHandle(xHandle) : "",
      remiliaUsername ? identityCacheKeyForRemiliaUsername(remiliaUsername) : ""
    ].filter(Boolean);
    const cached = lookupKeys.map((key) => cache[key]).find((entry) => freshIdentityEntry(entry));
    if (cached && message.force !== true && hasCurrentIdentitySchema(cached.profile)) {
      return { ok: true, cached: true, profile: cached.profile };
    }
    let profile = cached?.profile || emptyIdentityProfile();
    if (xHandle) profile = mergeIdentityProfile(profile, { xHandle }, "input");
    if (remiliaUsername) profile = mergeIdentityProfile(profile, { remiliaUsername }, "input");
    if (xHandle) {
      const remiStatsResponse = await fetchRemiStatsUser(xHandle, message.force === true);
      if (remiStatsResponse.ok) {
        profile = mergeIdentityProfile(profile, profileFromRemiStatsResponse(remiStatsResponse.data, xHandle), "remistats");
      } else if (remiStatsResponse.notFound || remiStatsResponse.status === 404) {
        profile = mergeIdentityProfile(profile, { xHandle }, "remistats:notFound");
      }
    }
    const resolvedUsername = normalizeRemiliaUsername(profile.remiliaUsername || remiliaUsername);
    if (resolvedUsername) {
      const remiliaProfile = await fetchRemiliaPublicProfile(resolvedUsername);
      if (remiliaProfile) profile = mergeIdentityProfile(profile, profileFromRemiliaResponse(remiliaProfile, resolvedUsername), "remilia.net");
    }
    profile = await attachNftOwner(profile);
    profile = await attachEnsName(profile);
    profile = await attachGweiName(profile);
    await rememberIdentityProfile(cache, profile);
    return { ok: true, cached: false, profile };
  }
  async function fetchRemiliaPublicProfile(username) {
    const clean = normalizeRemiliaUsername(username);
    if (!clean) return null;
    try {
      const response = await budgetedFetch(`https://www.remilia.net/api/profile/~${encodeURIComponent(clean)}`, {
        credentials: "omit",
        headers: { Accept: "application/json" }
      }, "reminetIdentity:profile");
      if (!response.ok) return null;
      return response.json();
    } catch {
      return null;
    }
  }
  async function attachNftOwner(profile) {
    if (profile.nftOwnerAddress || !profile.pfpProject || !profile.pfpId) return profile;
    const contract = contractForPfpProject(profile.pfpProject);
    if (!contract) return profile;
    const owner = await fetchNftOwner(contract, profile.pfpId);
    return mergeIdentityProfile(profile, {
      nftContractAddress: contract,
      nftOwnerAddress: owner
    }, owner ? "ethereum:ownerOf" : "ethereum:unsupported");
  }
  async function fetchNftOwner(contract, tokenId) {
    const data = safeOwnerOfCallData(tokenId);
    if (!data) return null;
    try {
      const result = await ethereumRpc("eth_call", [{ to: contract, data }, "latest"], "reminetIdentity:ownerOf");
      const owner = addressFromEthCallResult(result);
      return owner && isEthereumAddress(owner) ? owner : null;
    } catch {
      return null;
    }
  }
  async function attachEnsName(profile) {
    if (profile.ensName || !profile.nftOwnerAddress) return profile;
    const ensName = await fetchReverseEnsName(profile.nftOwnerAddress);
    return mergeIdentityProfile(profile, { ensName }, ensName ? "ens:reverse" : "ens:none");
  }
  async function attachGweiName(profile) {
    if (profile.gweiName || !profile.nftOwnerAddress) return profile;
    const reverseName = await fetchReverseGweiName(profile.nftOwnerAddress);
    if (reverseName) {
      return mergeIdentityProfile(profile, {
        gweiName: reverseName,
        gweiGatewayUrl: gweiGatewayUrl(reverseName)
      }, "gwei:reverse");
    }
    for (const candidate of profile.gweiNameCandidates || []) {
      const resolved = await resolveGweiName(candidate);
      if (resolved?.toLowerCase() !== profile.nftOwnerAddress.toLowerCase()) continue;
      return mergeIdentityProfile(profile, {
        gweiName: candidate,
        gweiGatewayUrl: gweiGatewayUrl(candidate)
      }, "gwei:verified-forward");
    }
    return mergeIdentityProfile(profile, {}, "gwei:none");
  }
  async function fetchReverseGweiName(address) {
    const data = gweiReverseResolveCallData(address);
    if (!data) return null;
    const result = await ethereumRpc("eth_call", [{ to: GWEI_NAME_SERVICE_ADDRESS, data }, "latest"], "reminetIdentity:gweiReverse");
    return normalizeGweiName(decodeAbiStringResult(result));
  }
  async function resolveGweiName(name) {
    const normalized = normalizeGweiName(name);
    if (!normalized) return null;
    const node = await ensNamehash(normalized);
    if (!node) return null;
    const data = gweiResolveCallData(node);
    if (!data) return null;
    const result = await ethereumRpc("eth_call", [{ to: GWEI_NAME_SERVICE_ADDRESS, data }, "latest"], "reminetIdentity:gweiResolve");
    const address = addressFromEthCallResult(result);
    return address && isEthereumAddress(address) ? address : null;
  }
  async function fetchReverseEnsName(address) {
    if (!isEthereumAddress(address)) return null;
    const reverseName = reverseEnsNameForAddress(address);
    if (!reverseName) return null;
    const node = await ensNamehash(reverseName);
    if (!node) return null;
    const resolverData = ensResolverCallData(node);
    if (!resolverData) return null;
    const resolverResult = await ethereumRpc("eth_call", [{ to: ENS_REGISTRY_ADDRESS, data: resolverData }, "latest"], "reminetIdentity:ensResolver");
    const resolver = addressFromEthCallResult(resolverResult);
    if (!resolver || !isEthereumAddress(resolver)) return null;
    const nameData = ensNameCallData(node);
    if (!nameData) return null;
    const nameResult = await ethereumRpc("eth_call", [{ to: resolver, data: nameData }, "latest"], "reminetIdentity:ensName");
    return decodeAbiStringResult(nameResult);
  }
  async function ensNamehash(name) {
    let node = `0x${"0".repeat(64)}`;
    const labels = name.split(".").filter(Boolean);
    for (let index = labels.length - 1; index >= 0; index -= 1) {
      const labelHash = await ethereumSha3(hexFromUtf8(labels[index] || ""));
      if (!labelHash) return null;
      const packed = concatHex(node, labelHash);
      if (!packed) return null;
      const nextNode = await ethereumSha3(packed);
      if (!nextNode) return null;
      node = nextNode;
    }
    return node;
  }
  async function ethereumSha3(data) {
    const result = await ethereumRpc("web3_sha3", [data], "reminetIdentity:sha3");
    return typeof result === "string" && /^0x[0-9a-fA-F]{64}$/.test(result) ? result : null;
  }
  async function ethereumRpc(method, params, label) {
    const response = await budgetedFetch(ETHEREUM_RPC_URL, {
      method: "POST",
      credentials: "omit",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params })
    }, label);
    const json = await response.json().catch(() => null);
    return json?.result;
  }
  function safeOwnerOfCallData(tokenId) {
    try {
      return ownerOfCallData(tokenId);
    } catch {
      return null;
    }
  }
  function profileFromRemiStatsResponse(value, fallbackHandle) {
    const data = objectValue2(value);
    const user = objectValue2(data.user);
    if (!Object.keys(user).length) return { xHandle: fallbackHandle };
    const remiliaUsername = normalizeRemiliaUsername(
      stringValue(user.username) || stringValue(user.userHandle) || stringValue(user.user_handle) || stringValue(user.handle) || stringValue(user.remiliaUsername) || stringValue(objectValue2(user.profile).username)
    );
    return {
      xHandle: normalizeXHandle(stringValue(user.twitterHandle) || stringValue(user.twitter_handle) || fallbackHandle) || fallbackHandle,
      remiliaUsername: remiliaUsername || null,
      displayName: stringValue(user.displayName) || stringValue(user.display_name) || null,
      pfpProject: stringValue(user.pfpProject) || stringValue(user.pfp_project) || null,
      pfpId: stringValue(user.pfpId) || stringValue(user.pfp_id) || null,
      pfpUrl: stringValue(user.pfpUrl) || stringValue(user.pfp_url) || null,
      beetleCount: numberValue(user.beetles),
      remiStatsScore: numberValue(user.socialCreditScore) ?? numberValue(user.social_credit_score) ?? numberValue(user.socialCredit),
      friendCount: numberValue(user.friendCount) ?? numberValue(user.friend_count)
    };
  }
  function remiStatsUserFromIdentityProfile(profile, fallbackHandle) {
    return {
      username: profile.remiliaUsername || fallbackHandle,
      userHandle: profile.remiliaUsername || fallbackHandle,
      handle: profile.remiliaUsername || fallbackHandle,
      remiliaUsername: profile.remiliaUsername || null,
      twitterHandle: normalizeXHandle(profile.xHandle) || fallbackHandle,
      displayName: profile.displayName,
      pfpProject: profile.pfpProject,
      pfpId: profile.pfpId,
      pfpUrl: profile.pfpUrl,
      beetles: profile.beetleCount,
      socialCreditScore: profile.remiStatsScore,
      friendCount: profile.friendCount
    };
  }
  function profileFromRemiliaResponse(value, fallbackUsername) {
    const data = objectValue2(value);
    const user = objectValue2(data.user);
    if (!Object.keys(user).length) return { remiliaUsername: fallbackUsername };
    const pfp = objectValue2(user.pfp);
    const xHandle = connectedXHandle(user);
    return {
      xHandle: xHandle || null,
      remiliaUsername: normalizeRemiliaUsername(stringValue(user.username) || stringValue(user.userHandle) || fallbackUsername) || fallbackUsername,
      displayName: stringValue(user.displayName) || stringValue(user.display_name) || stringValue(user.name) || null,
      pfpProject: stringValue(pfp.project) || stringValue(user.pfpProject) || null,
      pfpId: stringValue(pfp.id) || stringValue(user.pfpId) || null,
      pfpUrl: stringValue(user.pfpUrl) || stringValue(user.pfp_url) || null,
      beetleCount: numberValue(user.beetles),
      remiStatsScore: numberValue(user.socialCredit) ?? numberValue(user.socialCreditScore),
      friendCount: numberValue(user.friendCount),
      trophyShelves: Array.isArray(user.trophyShelves) ? user.trophyShelves : null,
      allTrophies: Array.isArray(user.allTrophies) ? user.allTrophies : null,
      connections: Array.isArray(user.connections) ? user.connections : null,
      gweiNameCandidates: extractGweiNameCandidates(user)
    };
  }
  function connectedXHandle(user) {
    const direct = normalizeXHandle(
      stringValue(user.twitterHandle) || stringValue(user.twitter_handle) || stringValue(user.twitterUsername) || stringValue(user.twitter_username) || stringValue(user.xHandle) || stringValue(user.x_handle) || stringValue(user.xUsername) || stringValue(user.x_username) || handleFromUrl(stringValue(user.twitterUrl) || stringValue(user.twitter_url) || stringValue(user.xUrl) || stringValue(user.x_url))
    );
    if (direct) return direct;
    if (!Array.isArray(user.connections)) return null;
    for (const item of user.connections) {
      const record = objectValue2(item);
      const provider = String(record.provider || record.type || record.platform || record.service || record.kind || "").toLowerCase();
      if (!/twitter|^x$/.test(provider)) continue;
      const handle = normalizeXHandle(
        stringValue(record.handle) || stringValue(record.username) || stringValue(record.userName) || stringValue(record.user_name) || stringValue(record.screenName) || stringValue(record.screen_name) || stringValue(record.nickname) || stringValue(record.name) || handleFromUrl(stringValue(record.url) || stringValue(record.href) || stringValue(record.profileUrl) || stringValue(record.profile_url))
      );
      if (handle) return handle;
    }
    return null;
  }
  function handleFromUrl(value) {
    const match = value.match(/(?:twitter\.com|x\.com)\/@?([^/?#]+)/i);
    return match ? match[1] || "" : "";
  }
  async function loadIdentityCache() {
    const stored = await chrome.storage.local.get({ [REMINET_IDENTITY_CACHE_KEY]: {} }).catch(() => ({}));
    const raw = stored[REMINET_IDENTITY_CACHE_KEY];
    return raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
  }
  async function rememberIdentityProfile(cache, profile, aliases = {}) {
    const entry = { profile, cachedAt: Date.now() };
    const xHandles = new Set([normalizeXHandle(profile.xHandle), ...(aliases.xHandles || []).map(normalizeXHandle)].filter(Boolean));
    const remiliaUsernames = new Set([normalizeRemiliaUsername(profile.remiliaUsername), ...(aliases.remiliaUsernames || []).map(normalizeRemiliaUsername)].filter(Boolean));
    for (const xHandle of xHandles) cache[identityCacheKeyForXHandle(xHandle)] = entry;
    for (const remiliaUsername of remiliaUsernames) cache[identityCacheKeyForRemiliaUsername(remiliaUsername)] = entry;
    await chrome.storage.local.set({ [REMINET_IDENTITY_CACHE_KEY]: pruneIdentityCache(cache) }).catch(() => void 0);
  }
  function pruneIdentityCache(cache) {
    const entries = Object.entries(cache).filter(([, entry]) => entry && typeof entry.cachedAt === "number" && Boolean(entry.profile)).sort((left, right) => right[1].cachedAt - left[1].cachedAt).slice(0, REMINET_IDENTITY_CACHE_MAX_ENTRIES);
    return Object.fromEntries(entries);
  }
  function freshIdentityEntry(entry) {
    return Boolean(entry?.profile && typeof entry.cachedAt === "number" && Date.now() - entry.cachedAt < REMINET_IDENTITY_CACHE_TTL_MS);
  }
  function hasCurrentIdentitySchema(profile) {
    return Object.prototype.hasOwnProperty.call(profile, "ensName") && Object.prototype.hasOwnProperty.call(profile, "gweiName");
  }
  function objectValue2(value) {
    return value && typeof value === "object" && !Array.isArray(value) ? value : {};
  }
  function stringValue(value) {
    return typeof value === "string" ? value : "";
  }
  function numberValue(value) {
    const numeric = Number(value);
    return Number.isFinite(numeric) ? numeric : null;
  }
  async function fetchMusicJson(url) {
    const parsed = parseAllowedUrl(url, MUSICBRAINZ_JSON_RULES);
    if (!parsed) {
      return { ok: false, status: 0, error: "Unsupported music lookup URL." };
    }
    try {
      const response = await budgetedFetch(parsed.href, {
        credentials: "omit",
        headers: {
          Accept: "application/json",
          "User-Agent": "milXdy/0.1.5 (https://github.com/bonklek/milXdy)"
        }
      }, "music:json");
      if (!response.ok) return { ok: false, status: response.status, error: `HTTP ${response.status}` };
      return { ok: true, status: response.status, data: await response.json() };
    } catch (error) {
      return { ok: false, status: 0, error: error instanceof Error ? error.message : String(error) };
    }
  }
  async function fetchMusicImageDataUrl(url) {
    const parsed = parseAllowedUrl(url, MUSIC_IMAGE_RULES);
    if (!parsed) return { ok: false, status: 0, error: "Unsupported image URL." };
    try {
      const response = await budgetedFetch(parsed.href, { credentials: "omit" }, "music:image");
      if (!response.ok) return { ok: false, status: response.status, error: `HTTP ${response.status}` };
      const contentType = response.headers.get("content-type") || "image/png";
      if (!/^image\//i.test(contentType)) return { ok: false, status: response.status, error: "Unsupported image type." };
      const bytes = new Uint8Array(await response.arrayBuffer());
      return { ok: true, status: response.status, dataUrl: `data:${contentType};base64,${base64Encode(bytes)}` };
    } catch (error) {
      return { ok: false, status: 0, error: error instanceof Error ? error.message : String(error) };
    }
  }
  async function postMusicForm(url, form) {
    const parsed = parseAllowedUrl(url, ACOUSTID_FORM_RULES);
    if (!parsed) {
      return { ok: false, status: 0, error: "Unsupported music lookup URL." };
    }
    try {
      const response = await budgetedFetch(parsed.href, {
        method: "POST",
        credentials: "omit",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8",
          "User-Agent": "milXdy/0.1.5 (https://github.com/bonklek/milXdy)"
        },
        body: new URLSearchParams(form)
      }, "music:postForm");
      if (!response.ok) return { ok: false, status: response.status, error: `HTTP ${response.status}` };
      return { ok: true, status: response.status, data: await response.json() };
    } catch (error) {
      return { ok: false, status: 0, error: error instanceof Error ? error.message : String(error) };
    }
  }
  async function fetchMiladychanJson(url) {
    const parsed = parseAllowedUrl(url, MILADYCHAN_JSON_RULES);
    if (!parsed) {
      return { ok: false, status: 0, error: "Unsupported Miladychan URL." };
    }
    try {
      const response = await budgetedFetch(parsed.href, { credentials: "omit" }, "miladychan:json");
      if (!response.ok) return { ok: false, status: response.status, error: `HTTP ${response.status}` };
      return { ok: true, status: response.status, data: await response.json() };
    } catch (error) {
      return { ok: false, status: 0, error: error instanceof Error ? error.message : String(error) };
    }
  }
  async function fetchImageDataUrl(url) {
    const parsed = parseAllowedUrl(url, MILADY_MAKER_BANNER_RULES);
    if (!parsed) {
      return { ok: false, error: "UNSUPPORTED_IMAGE_URL" };
    }
    try {
      const response = await budgetedFetch(parsed.href, { credentials: "omit" }, "milxdy:imageDataUrl");
      if (!response.ok) return { ok: false, status: response.status, error: `HTTP ${response.status}` };
      const contentType = response.headers.get("content-type") || "image/png";
      if (!/^image\/png\b/i.test(contentType)) return { ok: false, error: "UNSUPPORTED_IMAGE_TYPE" };
      const bytes = new Uint8Array(await response.arrayBuffer());
      return { ok: true, dataUrl: `data:${contentType};base64,${base64Encode(bytes)}` };
    } catch (error) {
      return { ok: false, status: 0, error: error instanceof Error ? error.message : String(error) };
    }
  }
  async function fetchWikiImageDataUrl(url) {
    const parsed = parseAllowedUrl(url, WIKI_IMAGE_RULES);
    if (!parsed) return { ok: false, status: 0, error: "Unsupported wiki image URL." };
    try {
      const response = await budgetedFetch(parsed.href, { credentials: "omit" }, "wiki:image");
      if (!response.ok) return { ok: false, status: response.status, error: `HTTP ${response.status}` };
      const contentType = response.headers.get("content-type") || "image/png";
      if (!/^image\//i.test(contentType)) return { ok: false, status: response.status, error: "Unsupported image type." };
      const bytes = new Uint8Array(await response.arrayBuffer());
      return { ok: true, status: response.status, dataUrl: `data:${contentType};base64,${base64Encode(bytes)}` };
    } catch (error) {
      return { ok: false, status: 0, error: error instanceof Error ? error.message : String(error) };
    }
  }
  async function openWikiSidebarTab(url, sender) {
    if (!isWikiFrameSender(sender)) return { ok: false, status: 0, error: "Unsupported wiki frame sender." };
    const parsed = parseAllowedUrl(url, WIKI_SIDEBAR_OPEN_TAB_RULES);
    if (!parsed) return { ok: false, status: 0, error: "Unsupported wiki sidebar URL." };
    await chrome.tabs.create({ url: parsed.href });
    return { ok: true };
  }
  async function forwardWikiSidebarNavigation(url, sender) {
    if (!isWikiFrameSender(sender) || typeof sender.tab?.id !== "number") return { ok: false, status: 0 };
    const parsed = parseAllowedUrl(url, WIKI_SIDEBAR_NAVIGATION_RULES);
    if (!parsed) return { ok: false, status: 0 };
    await chrome.tabs.sendMessage(sender.tab.id, {
      type: "wikiSidebar:navigated",
      url: parsed.href
    }, { frameId: 0 }).catch(() => void 0);
    return { ok: true };
  }
  async function forwardWikiSidebarNavigateInFrame(url, sender) {
    if (!isWikiFrameSender(sender) || typeof sender.tab?.id !== "number") return { ok: false, status: 0 };
    const parsed = parseAllowedUrl(url, WIKI_SIDEBAR_NAVIGATION_RULES);
    if (!parsed) return { ok: false, status: 0 };
    await chrome.tabs.sendMessage(sender.tab.id, {
      type: "wikiSidebar:navigate",
      url: parsed.href
    }, { frameId: 0 }).catch(() => void 0);
    return { ok: true };
  }
  async function forwardWikiSidebarHistory(direction, sender) {
    if (!isWikiFrameSender(sender) || typeof sender.tab?.id !== "number") return { ok: false, status: 0 };
    await chrome.tabs.sendMessage(sender.tab.id, {
      type: "wikiSidebar:history",
      direction
    }, { frameId: 0 }).catch(() => void 0);
    return { ok: true };
  }
  async function forwardWikiSidebarReadAloudRequest(message, sender) {
    if (!isWikiFrameSender(sender) || typeof sender.tab?.id !== "number") return { ok: false, status: 0 };
    await chrome.tabs.sendMessage(sender.tab.id, message, { frameId: 0 }).catch(() => void 0);
    return { ok: true };
  }
  function isWikiFrameSender(sender) {
    if (sender.frameId === 0) return false;
    const source = sender.url || sender.origin || "";
    try {
      const url = new URL(source);
      return WIKI_SIDEBAR_OPEN_TAB_RULES.some((rule) => parseAllowedUrl(url.href, [rule]) !== null);
    } catch {
      return false;
    }
  }
  function base64Encode(bytes) {
    let binary = "";
    const chunkSize = 32768;
    for (let i = 0; i < bytes.length; i += chunkSize) {
      binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
    }
    return btoa(binary);
  }
  function budgetedFetch(input, init, label) {
    return runNetworkTask(() => fetch(input, init), label);
  }
  chrome.runtime.onInstalled.addListener((details) => {
    scheduleUpdateChecks();
    void runUpdateCheck();
    if (details.reason !== "install") return;
    void chrome.storage.local.set({
      "milxdy.diagnostics.enabled": false,
      "milxdy.apps.firstRun.status": "pending",
      "milxdy.miladychan.enabled": true,
      "milxdy.music.enabled": true,
      "milxdy.reminetChat.enabled": true,
      "milxdy.remistats.beetol.enabled": true
    });
    void chrome.storage.sync.set({
      mode: "milady",
      showTooltips: true,
      soundsEnabled: true
    });
  });
  chrome.runtime.onStartup.addListener(() => {
    scheduleUpdateChecks();
    void runUpdateCheck();
  });
  chrome.alarms.onAlarm.addListener((alarm) => {
    if (alarm.name !== UPDATE_ALARM_NAME) return;
    void runUpdateCheck();
  });
  void scheduleUpdateChecks();
  function scheduleUpdateChecks() {
    void chrome.alarms.create(UPDATE_ALARM_NAME, {
      delayInMinutes: 1,
      periodInMinutes: UPDATE_CHECK_INTERVAL_MINUTES
    });
  }
  async function runUpdateCheck() {
    const status = await checkForUpdate();
    await chrome.storage.local.set({ [UPDATE_STATUS_KEY]: status });
    await renderUpdateBadge(status);
    return status;
  }
  async function renderUpdateBadge(status) {
    if (status.updateAvailable) {
      await browserAction.setBadgeText({ text: "UP" });
      await browserAction.setBadgeBackgroundColor({ color: "#a45100" });
      await browserAction.setBadgeTextColor?.({ color: "#ffffff" });
      return;
    }
    await browserAction.setBadgeText({ text: "" });
  }
})();
