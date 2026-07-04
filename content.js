"use strict";
(() => {
  // src/shared/extensionRuntime.ts
  var invalidated = false;
  function hasExtensionRuntime() {
    return !invalidated && typeof globalThis.chrome?.runtime?.id === "string" && globalThis.chrome.runtime.id.length > 0;
  }
  function markExtensionInvalidated(error) {
    const message = error instanceof Error ? error.message : String(error ?? "");
    if (/extension context invalidated|context invalidated|extension context/i.test(message)) {
      invalidated = true;
      return true;
    }
    return false;
  }
  async function safeLocalGet(input) {
    if (!hasExtensionRuntime()) return null;
    try {
      if (typeof input === "string") {
        return await chrome.storage.local.get([input]);
      }
      return await chrome.storage.local.get(input);
    } catch (error) {
      if (!markExtensionInvalidated(error)) throw error;
      return null;
    }
  }
  async function safeLocalSet(values) {
    if (!hasExtensionRuntime()) return false;
    try {
      await chrome.storage.local.set(values);
      return true;
    } catch (error) {
      if (!markExtensionInvalidated(error)) throw error;
      return false;
    }
  }
  async function safeLocalRemove(keys) {
    if (!hasExtensionRuntime() || keys.length === 0) return false;
    try {
      await chrome.storage.local.remove([...keys]);
      return true;
    } catch (error) {
      if (!markExtensionInvalidated(error)) throw error;
      return false;
    }
  }
  async function safeSyncRemove(keys) {
    if (!hasExtensionRuntime() || keys.length === 0) return false;
    try {
      await chrome.storage.sync.remove([...keys]);
      return true;
    } catch (error) {
      if (!markExtensionInvalidated(error)) throw error;
      return false;
    }
  }
  async function safeRuntimeMessage(message) {
    if (!hasExtensionRuntime()) return null;
    try {
      return await chrome.runtime.sendMessage(message);
    } catch (error) {
      if (!markExtensionInvalidated(error)) throw error;
      return null;
    }
  }

  // src/shared/twitterScanner.ts
  var TWEET = 'article[data-testid="tweet"]';
  var X_ARTICLE = '[data-testid="primaryColumn"]';
  var USER_CELL = '[data-testid="UserCell"], [data-testid="user-cell"]';
  var NOTIFICATION = 'article[data-testid="notification"]';
  var DIRECT_MESSAGE = '[data-testid^="message-"]:not([data-testid^="message-text-"])';
  var PROFILE = '[data-testid="primaryColumn"] [data-testid="UserName"]';
  var ROUTE_BLOCKLIST = /* @__PURE__ */ new Set([
    "home",
    "explore",
    "notifications",
    "messages",
    "settings",
    "compose",
    "search",
    "i",
    "tos",
    "privacy",
    "login",
    "signup",
    "logout",
    "about",
    "jobs",
    "lists",
    "bookmarks",
    "communities",
    "topics",
    "verified-orgs-signup"
  ]);
  var listeners = /* @__PURE__ */ new Set();
  var pending = /* @__PURE__ */ new Map();
  var observer = null;
  var scanScheduled = false;
  var fullScanFrame = null;
  var flushTimer = null;
  var flushFrame = null;
  var safetyTimer = null;
  var diagnosticsWriteTimer = null;
  var safetyScanIntervalMs = 1e4;
  var maxSurfacesPerFlush = 24;
  var maxSurfacesPerScrollFlush = 6;
  var maxSurfacesPerFullScan = 72;
  var maxPendingSurfaces = 144;
  var scrollSettleMs = 160;
  var lastScrollAt = 0;
  var deferredFullScanTimer = null;
  var deferredFlushTimer = null;
  var removeVisibilityListener = null;
  var removeScrollListener = null;
  var removePointerMoveListener = null;
  var enabledSurfaceKinds = /* @__PURE__ */ new Set(["tweet", "xArticle", "userCell", "notification", "directMessage", "profile"]);
  var lastNotificationPointerAt = 0;
  var fullScanNotificationHoverDeferred = false;
  var notificationPointerSettleMs = 120;
  function createScannerCounters() {
    return {
      mutations: 0,
      surfacesQueued: 0,
      surfacesEmitted: 0,
      surfacesDropped: 0,
      surfacesDroppedPendingCap: 0,
      safetyScans: 0,
      scrollEvents: 0,
      notificationPointerEvents: 0,
      fullScanRequestsDeferredForNotificationHover: 0,
      flushesDeferredForNotificationHover: 0,
      fullScanRequestsDeferredForScroll: 0,
      fullScanRequests: 0,
      fullScanRequestsCoalesced: 0,
      fullScanRequestsSkippedHidden: 0,
      fullScans: 0,
      lazyFieldsComputed: 0,
      activeSurfaceKinds: 6,
      maxSurfacesPerFlushBudget: 24,
      maxSurfacesPerScrollFlushBudget: 6,
      maxSurfacesPerFullScanBudget: 72,
      maxPendingSurfacesBudget: 144,
      lastFullScanQueued: 0,
      lastFullScanDropped: 0,
      lastFullScanMs: 0,
      flushes: 0,
      scrollFlushesThrottled: 0,
      maxPendingSurfaces: 0,
      lastFlushBatchSize: 0,
      lastFlushRemaining: 0,
      lastFlushLimit: 0,
      lastFlushReason: "",
      lastFlushMs: 0,
      updatedAt: 0
    };
  }
  var counters = createScannerCounters();
  function subscribeTwitterSurfaces(listener) {
    listeners.add(listener);
    ensureScanner();
    scheduleFullScan();
    return () => {
      listeners.delete(listener);
      if (listeners.size === 0) stopScanner();
    };
  }
  function scheduleTwitterScan() {
    ensureScanner();
    scheduleFullScan();
  }
  function getTwitterScannerCounters() {
    return { ...counters };
  }
  function resetTwitterScannerCounters() {
    Object.assign(counters, createScannerCounters(), {
      activeSurfaceKinds: enabledSurfaceKinds.size,
      maxSurfacesPerFlushBudget: maxSurfacesPerFlush,
      maxSurfacesPerScrollFlushBudget: maxSurfacesPerScrollFlush,
      maxSurfacesPerFullScanBudget: maxSurfacesPerFullScan,
      maxPendingSurfacesBudget: maxPendingSurfaces,
      updatedAt: Date.now()
    });
  }
  function configureTwitterScanner(options) {
    safetyScanIntervalMs = options.safetyScanIntervalMs ?? null;
    if (typeof options.maxSurfacesPerFlush === "number" && Number.isFinite(options.maxSurfacesPerFlush)) {
      maxSurfacesPerFlush = Math.max(1, Math.floor(options.maxSurfacesPerFlush));
      counters.maxSurfacesPerFlushBudget = maxSurfacesPerFlush;
    }
    if (typeof options.maxSurfacesPerScrollFlush === "number" && Number.isFinite(options.maxSurfacesPerScrollFlush)) {
      maxSurfacesPerScrollFlush = Math.max(1, Math.floor(options.maxSurfacesPerScrollFlush));
      counters.maxSurfacesPerScrollFlushBudget = maxSurfacesPerScrollFlush;
    }
    if (typeof options.maxSurfacesPerFullScan === "number" && Number.isFinite(options.maxSurfacesPerFullScan)) {
      maxSurfacesPerFullScan = Math.max(1, Math.floor(options.maxSurfacesPerFullScan));
      counters.maxSurfacesPerFullScanBudget = maxSurfacesPerFullScan;
    }
    if (typeof options.maxPendingSurfaces === "number" && Number.isFinite(options.maxPendingSurfaces)) {
      maxPendingSurfaces = Math.max(maxSurfacesPerFlush, Math.floor(options.maxPendingSurfaces));
      counters.maxPendingSurfacesBudget = maxPendingSurfaces;
    }
    if (typeof options.scrollSettleMs === "number" && Number.isFinite(options.scrollSettleMs)) {
      scrollSettleMs = Math.max(0, Math.floor(options.scrollSettleMs));
    }
    if (options.surfaceKinds) {
      enabledSurfaceKinds = new Set(options.surfaceKinds);
      counters.activeSurfaceKinds = enabledSurfaceKinds.size;
    }
    counters.updatedAt = Date.now();
    scheduleDiagnosticsWrite();
    restartSafetyTimer();
  }
  function ensureScanner() {
    if (observer || !document.body) return;
    observer = new MutationObserver((mutations) => {
      counters.mutations += mutations.length;
      collectMutations(mutations);
      debounceFlush();
    });
    observer.observe(document.body, { childList: true, subtree: true });
    restartSafetyTimer();
    const visibilityListener = () => {
      if (!document.hidden) scheduleFullScan();
    };
    document.addEventListener("visibilitychange", visibilityListener, { passive: true });
    removeVisibilityListener = () => document.removeEventListener("visibilitychange", visibilityListener);
    const scrollListener = () => {
      lastScrollAt = performance.now();
      counters.scrollEvents += 1;
      counters.updatedAt = Date.now();
    };
    window.addEventListener("scroll", scrollListener, { passive: true });
    removeScrollListener = () => window.removeEventListener("scroll", scrollListener);
    const pointerMoveListener = (event) => {
      if (!enabledSurfaceKinds.has("notification") || !isNotificationPointerTarget(event.target)) return;
      lastNotificationPointerAt = performance.now();
      counters.notificationPointerEvents += 1;
      counters.updatedAt = Date.now();
    };
    window.addEventListener("pointermove", pointerMoveListener, { passive: true });
    removePointerMoveListener = () => window.removeEventListener("pointermove", pointerMoveListener);
  }
  function stopScanner() {
    observer?.disconnect();
    observer = null;
    pending.clear();
    scanScheduled = false;
    removeVisibilityListener?.();
    removeVisibilityListener = null;
    removeScrollListener?.();
    removeScrollListener = null;
    removePointerMoveListener?.();
    removePointerMoveListener = null;
    fullScanNotificationHoverDeferred = false;
    if (flushTimer !== null) {
      window.clearTimeout(flushTimer);
      flushTimer = null;
    }
    if (flushFrame !== null) {
      window.cancelAnimationFrame(flushFrame);
      flushFrame = null;
    }
    if (fullScanFrame !== null) {
      window.cancelAnimationFrame(fullScanFrame);
      fullScanFrame = null;
    }
    if (safetyTimer !== null) {
      window.clearInterval(safetyTimer);
      safetyTimer = null;
    }
    if (diagnosticsWriteTimer !== null) {
      window.clearTimeout(diagnosticsWriteTimer);
      diagnosticsWriteTimer = null;
    }
    if (deferredFullScanTimer !== null) {
      window.clearTimeout(deferredFullScanTimer);
      deferredFullScanTimer = null;
    }
    if (deferredFlushTimer !== null) {
      window.clearTimeout(deferredFlushTimer);
      deferredFlushTimer = null;
    }
  }
  function restartSafetyTimer() {
    if (safetyTimer !== null) {
      window.clearInterval(safetyTimer);
      safetyTimer = null;
    }
    if (!observer || safetyScanIntervalMs === null) return;
    safetyTimer = window.setInterval(() => {
      if (document.hidden) return;
      counters.safetyScans += 1;
      scheduleFullScan();
    }, safetyScanIntervalMs);
  }
  function collectMutations(mutations) {
    for (const mutation of mutations) {
      if (mutation.type !== "childList") continue;
      for (const node of Array.from(mutation.addedNodes)) {
        if (!(node instanceof HTMLElement)) continue;
        queueSurfacesFrom(node);
      }
    }
  }
  function scheduleFullScan() {
    counters.fullScanRequests += 1;
    if (document.hidden) {
      counters.fullScanRequestsSkippedHidden += 1;
      counters.updatedAt = Date.now();
      scheduleDiagnosticsWrite();
      return;
    }
    const remainingScrollSettle = scrollSettleRemainingMs();
    if (remainingScrollSettle > 0) {
      counters.fullScanRequestsDeferredForScroll += 1;
      counters.updatedAt = Date.now();
      if (deferredFullScanTimer === null) {
        deferredFullScanTimer = window.setTimeout(() => {
          deferredFullScanTimer = null;
          scheduleFullScan();
        }, remainingScrollSettle);
      }
      scheduleDiagnosticsWrite();
      return;
    }
    const remainingNotificationPointerSettle = notificationPointerSettleRemainingMs();
    if (remainingNotificationPointerSettle > 0 && !fullScanNotificationHoverDeferred) {
      fullScanNotificationHoverDeferred = true;
      counters.fullScanRequestsDeferredForNotificationHover += 1;
      counters.updatedAt = Date.now();
      if (deferredFullScanTimer === null) {
        deferredFullScanTimer = window.setTimeout(() => {
          deferredFullScanTimer = null;
          scheduleFullScan();
        }, remainingNotificationPointerSettle);
      }
      scheduleDiagnosticsWrite();
      return;
    }
    if (fullScanFrame !== null) {
      counters.fullScanRequestsCoalesced += 1;
      return;
    }
    fullScanFrame = window.requestAnimationFrame(() => {
      fullScanFrame = null;
      runFullScan();
    });
  }
  function runFullScan() {
    const startedAt = performance.now();
    fullScanNotificationHoverDeferred = false;
    counters.fullScans += 1;
    const selector = activeSurfaceSelector();
    if (!selector) {
      counters.lastFullScanQueued = 0;
      counters.lastFullScanDropped = 0;
      counters.lastFullScanMs = Math.round((performance.now() - startedAt) * 10) / 10;
      return;
    }
    let queued = 0;
    let dropped = 0;
    for (const surface of Array.from(document.querySelectorAll(selector))) {
      if (queued >= maxSurfacesPerFullScan) {
        dropped += 1;
        continue;
      }
      queueSurface(surface);
      queued += 1;
    }
    counters.lastFullScanQueued = queued;
    counters.lastFullScanDropped = dropped;
    counters.lastFullScanMs = Math.round((performance.now() - startedAt) * 10) / 10;
    counters.surfacesDropped += dropped;
    scheduleFlush();
  }
  function queueSurfacesFrom(node) {
    queueSurface(node);
    const selector = activeSurfaceSelector();
    if (!selector) return;
    const nearest = node.closest(selector);
    if (nearest) queueSurface(nearest);
    for (const surface of Array.from(node.querySelectorAll(selector))) {
      queueSurface(surface);
    }
  }
  function queueSurface(element) {
    const kind = surfaceKind(element);
    if (!kind) return;
    if (!pending.has(element) && pending.size >= maxPendingSurfaces) {
      counters.surfacesDropped += 1;
      counters.surfacesDroppedPendingCap += 1;
      return;
    }
    pending.set(element, kind);
    counters.surfacesQueued += 1;
    counters.maxPendingSurfaces = Math.max(counters.maxPendingSurfaces, pending.size);
  }
  function surfaceKind(element) {
    if (enabledSurfaceKinds.has("tweet") && element.matches(TWEET)) return "tweet";
    if (enabledSurfaceKinds.has("xArticle") && isXArticleRoute() && element.matches(X_ARTICLE)) return "xArticle";
    if (enabledSurfaceKinds.has("userCell") && element.matches(USER_CELL)) return "userCell";
    if (enabledSurfaceKinds.has("notification") && element.matches(NOTIFICATION)) return "notification";
    if (enabledSurfaceKinds.has("directMessage") && element.matches(DIRECT_MESSAGE)) return "directMessage";
    if (enabledSurfaceKinds.has("profile") && element.matches(PROFILE)) return "profile";
    return null;
  }
  function activeSurfaceSelector() {
    const selectors = [];
    if (enabledSurfaceKinds.has("tweet")) selectors.push(TWEET);
    if (enabledSurfaceKinds.has("xArticle") && isXArticleRoute()) selectors.push(X_ARTICLE);
    if (enabledSurfaceKinds.has("userCell")) selectors.push(USER_CELL);
    if (enabledSurfaceKinds.has("notification")) selectors.push(NOTIFICATION);
    if (enabledSurfaceKinds.has("directMessage")) selectors.push(DIRECT_MESSAGE);
    if (enabledSurfaceKinds.has("profile")) selectors.push(PROFILE);
    return selectors.join(",");
  }
  function debounceFlush() {
    if (flushTimer !== null) window.clearTimeout(flushTimer);
    flushTimer = window.setTimeout(() => {
      flushTimer = null;
      scheduleFlush();
    }, 150);
  }
  function scheduleFlush() {
    if (scanScheduled) return;
    const remainingNotificationPointerSettle = pendingOnlyNotificationSurfaces() ? notificationPointerSettleRemainingMs() : 0;
    if (remainingNotificationPointerSettle > 0) {
      counters.flushesDeferredForNotificationHover += 1;
      counters.updatedAt = Date.now();
      if (deferredFlushTimer === null) {
        deferredFlushTimer = window.setTimeout(() => {
          deferredFlushTimer = null;
          scheduleFlush();
        }, remainingNotificationPointerSettle);
      }
      scheduleDiagnosticsWrite();
      return;
    }
    scanScheduled = true;
    flushFrame = window.requestAnimationFrame(() => {
      flushFrame = null;
      flush();
    });
  }
  function flush() {
    scanScheduled = false;
    const startedAt = performance.now();
    const surfaces = [];
    const flushReason = activeFlushReason();
    const flushLimit = activeFlushLimit(flushReason);
    for (const entry of pending.entries()) {
      surfaces.push(entry);
      pending.delete(entry[0]);
      if (surfaces.length >= flushLimit) break;
    }
    for (const [element, kind] of surfaces) {
      if (!element.isConnected) {
        counters.surfacesDropped += 1;
        continue;
      }
      counters.surfacesEmitted += 1;
      const surface = buildSurface(kind, element);
      for (const listener of Array.from(listeners)) {
        listener(surface);
      }
    }
    counters.flushes += 1;
    if (flushReason === "scroll") counters.scrollFlushesThrottled += 1;
    counters.lastFlushBatchSize = surfaces.length;
    counters.lastFlushRemaining = pending.size;
    counters.lastFlushLimit = flushLimit;
    counters.lastFlushReason = flushReason;
    counters.lastFlushMs = Math.round((performance.now() - startedAt) * 10) / 10;
    counters.updatedAt = Date.now();
    scheduleDiagnosticsWrite();
    if (pending.size > 0) scheduleFlush();
  }
  function activeFlushReason() {
    return scrollSettleRemainingMs() > 0 ? "scroll" : "normal";
  }
  function activeFlushLimit(reason = activeFlushReason()) {
    const limit = reason === "scroll" ? Math.min(maxSurfacesPerFlush, maxSurfacesPerScrollFlush) : maxSurfacesPerFlush;
    counters.lastFlushLimit = limit;
    counters.lastFlushReason = reason;
    return limit;
  }
  function scrollSettleRemainingMs() {
    if (scrollSettleMs <= 0 || lastScrollAt <= 0) return 0;
    return Math.max(0, Math.ceil(scrollSettleMs - (performance.now() - lastScrollAt)));
  }
  function notificationPointerSettleRemainingMs() {
    if (notificationPointerSettleMs <= 0 || lastNotificationPointerAt <= 0 || !isNotificationsRoute()) return 0;
    return Math.max(0, Math.ceil(notificationPointerSettleMs - (performance.now() - lastNotificationPointerAt)));
  }
  function pendingOnlyNotificationSurfaces() {
    if (pending.size === 0) return false;
    for (const kind of pending.values()) {
      if (kind !== "notification") return false;
    }
    return true;
  }
  function isNotificationsRoute() {
    return location.pathname === "/notifications" || location.pathname.startsWith("/notifications/");
  }
  function isXArticleRoute() {
    return /^\/i\/article\/\d+/.test(location.pathname);
  }
  function isNotificationPointerTarget(target) {
    if (!(target instanceof Element)) return false;
    if (!isNotificationsRoute()) return false;
    const notification = target.closest('article[data-testid="notification"]');
    if (!notification) return false;
    return Boolean(target.closest([
      'article[data-testid="notification"] a[role="link"]',
      'article[data-testid="notification"] a[href^="/"]',
      'article[data-testid="notification"] [data-testid="User-Name"]',
      'article[data-testid="notification"] [data-testid^="UserAvatar-Container-"]',
      'article[data-testid="notification"] [data-testid="Tweet-User-Avatar"]',
      'article[data-testid="notification"] img[src*="profile_images"]'
    ].join(",")));
  }
  function buildSurface(kind, element) {
    const emittedAt = Date.now();
    const lazy = (compute) => {
      let computed = false;
      let value;
      return () => {
        if (!computed) {
          value = compute();
          computed = true;
          counters.lazyFieldsComputed += 1;
        }
        return value;
      };
    };
    const handle = lazy(() => extractHandle(kind, element));
    const avatarUrl = lazy(() => extractAvatarUrl(kind, element));
    const textContainers = lazy(() => extractTextContainers(kind, element));
    const statusUrl = lazy(() => extractStatusUrl(kind, element));
    const actionRow = lazy(() => extractActionRow(kind, element));
    const cacheKey = lazy(() => stableSurfaceKey(kind, element, handle(), statusUrl()));
    return {
      kind,
      element,
      get handle() {
        return handle();
      },
      get avatarUrl() {
        return avatarUrl();
      },
      get textContainers() {
        return textContainers();
      },
      get statusUrl() {
        return statusUrl();
      },
      get actionRow() {
        return actionRow();
      },
      get cacheKey() {
        return cacheKey();
      },
      emittedAt
    };
  }
  function extractHandle(kind, element) {
    if (kind !== "tweet" && kind !== "xArticle" && kind !== "userCell" && kind !== "profile") return null;
    if (kind === "xArticle") return articleAuthorFromPage(element);
    if (kind === "profile") return normalizeHandle(location.pathname.split("/")[1] ?? "");
    if (kind === "tweet") {
      const fromUserName = tweetAuthorFromUserName(element);
      if (fromUserName) return fromUserName;
      const fromStatus = tweetAuthorFromStatusLink(element);
      if (fromStatus) return fromStatus;
    }
    const avatar = element.querySelector('[data-testid^="UserAvatar-Container-"]');
    const testId = avatar?.getAttribute("data-testid");
    const fromAvatar = testId?.replace("UserAvatar-Container-", "").trim();
    if (fromAvatar && !ROUTE_BLOCKLIST.has(fromAvatar)) return normalizeHandle(fromAvatar);
    let checked = 0;
    for (const link of Array.from(element.querySelectorAll('a[href^="/"], a[href^="https://x.com/"], a[href^="https://twitter.com/"]'))) {
      checked += 1;
      if (checked > 8) break;
      if (link.closest('[data-testid="quoteTweet"]')) continue;
      const handle = normalizeHandle(link.getAttribute("href"));
      if (handle) return handle;
    }
    const labelLink = element.querySelector('a[aria-label*="@"]');
    const labelMatch = labelLink?.getAttribute("aria-label")?.match(/@([a-z0-9_]{1,15})/i);
    return labelMatch ? normalizeHandle(labelMatch[1]) : null;
  }
  function articleAuthorFromPage(element) {
    const authorLink = Array.from(element.querySelectorAll('a[href^="/"], a[href^="https://x.com/"], a[href^="https://twitter.com/"]')).find((link) => {
      const href = link.getAttribute("href") || "";
      if (href.includes("/status/") || href.includes("/i/article/")) return false;
      return Boolean(normalizeHandle(href));
    });
    return normalizeHandle(authorLink?.getAttribute("href"));
  }
  function tweetAuthorFromStatusLink(element) {
    const link = Array.from(element.querySelectorAll('a[href*="/status/"]')).find((anchor) => !anchor.closest('[data-testid="quoteTweet"]'));
    const href = link?.getAttribute("href") || "";
    const match = href.match(/^(?:https?:\/\/(?:twitter|x)\.com)?\/([^/?#]+)\/status\/\d+/i);
    return match ? normalizeHandle(match[1]) : null;
  }
  function tweetAuthorFromUserName(element) {
    const userName = Array.from(element.querySelectorAll('[data-testid="User-Name"]')).find((node) => !node.closest('[data-testid="quoteTweet"]'));
    if (!userName) return null;
    for (const link of Array.from(userName.querySelectorAll('a[href^="/"], a[href^="https://x.com/"], a[href^="https://twitter.com/"]'))) {
      const href = link.getAttribute("href") || "";
      if (href.includes("/status/")) continue;
      const handle = normalizeHandle(href);
      if (handle) return handle;
    }
    return null;
  }
  function extractAvatarUrl(kind, element) {
    if (kind !== "tweet" && kind !== "userCell" && kind !== "profile" && kind !== "directMessage") return null;
    const image = element.querySelector(
      'img[src*="profile_images"], img[src*="pbs.twimg.com/profile_images"], img[src*="twimg.com/profile_images"]'
    );
    return image?.currentSrc || image?.src || null;
  }
  function extractTextContainers(kind, element) {
    if (kind === "tweet") {
      return Array.from(element.querySelectorAll('[data-testid="tweetText"]')).filter((node) => !node.closest('[data-testid="quoteTweet"]'));
    }
    if (kind === "xArticle") {
      return extractArticleTextContainers(element);
    }
    if (kind === "directMessage") {
      return Array.from(element.querySelectorAll('[data-testid^="message-text-"], [dir="auto"]')).slice(0, 6);
    }
    if (kind === "notification") {
      return Array.from(element.querySelectorAll('[dir="auto"], span')).filter(isReadableNotificationTextNode).slice(0, 8);
    }
    if (kind === "profile") {
      const primaryColumn = element.closest('[data-testid="primaryColumn"]');
      const description = primaryColumn?.querySelector('[data-testid="UserDescription"]');
      const containers = description ? [description, ...Array.from(description.querySelectorAll('span, [dir="auto"]'))] : Array.from(element.querySelectorAll('span, [dir="auto"]'));
      return Array.from(new Set(containers)).slice(0, 8);
    }
    return Array.from(element.querySelectorAll('[dir="auto"], span')).slice(0, 8);
  }
  function extractArticleTextContainers(element) {
    const explicit = Array.from(element.querySelectorAll([
      '[data-testid*="article" i] [dir="auto"]',
      '[data-testid*="Article" i] [dir="auto"]',
      '[data-testid*="article" i] p',
      '[data-testid*="Article" i] p',
      '[role="article"] [dir="auto"]',
      'main [dir="auto"]'
    ].join(","))).filter(isReadableArticleTextNode);
    const unique = Array.from(new Set(explicit));
    if (unique.length > 0) return unique;
    return Array.from(element.querySelectorAll('h1, h2, p, [dir="auto"]')).filter(isReadableArticleTextNode);
  }
  function isReadableArticleTextNode(node) {
    if (node.closest('[role="navigation"], nav, header[role="banner"], [data-testid="sidebarColumn"], [data-testid="User-Name"], [data-testid="placementTracking"]')) return false;
    const text = (node.innerText || node.textContent || "").replace(/\s+/g, " ").trim();
    if (text.length < 2) return false;
    if (/^(post|reply|repost|like|share|follow|subscribe)$/i.test(text)) return false;
    return true;
  }
  function isReadableNotificationTextNode(node) {
    if (node.closest([
      '[data-testid="GrokDrawer"]',
      '[data-testid*="grok" i]',
      '[aria-label*="Grok" i]',
      '[href*="/premium_sign_up"]',
      '[href*="/i/premium_sign_up"]',
      "button",
      '[role="button"]'
    ].join(","))) return false;
    const text = (node.innerText || node.textContent || "").replace(/\s+/g, " ").trim();
    if (text.length < 2) return false;
    if (/^(post|reply|repost|like|share|follow|subscribe)$/i.test(text)) return false;
    if (/\bask grok\b/i.test(text)) return false;
    if (/\bsubscribe to unlock\b/i.test(text)) return false;
    if (/\bpremium(?:\+| plus)? subscribers?\b/i.test(text)) return false;
    if (/\/premium_sign_up\b/i.test(text)) return false;
    return true;
  }
  function extractStatusUrl(kind, element) {
    if (kind === "xArticle") return location.href;
    if (kind !== "tweet" && kind !== "notification") return null;
    const link = Array.from(element.querySelectorAll('a[href*="/status/"]')).find((anchor) => !anchor.closest('[data-testid="quoteTweet"]'));
    return link?.href || null;
  }
  function extractActionRow(kind, element) {
    if (kind !== "tweet") return null;
    return element.querySelector('[role="group"][aria-label], [data-testid="reply"], [data-testid="like"]')?.closest('[role="group"], div') || null;
  }
  function stableSurfaceKey(kind, element, handle, statusUrl) {
    if (statusUrl) return `${kind}:${normalizeStatusUrl(statusUrl)}`;
    if (kind === "profile" && handle) return `${kind}:${handle}`;
    const testId = element.getAttribute("data-testid") || "";
    const text = element.textContent?.replace(/\s+/g, " ").trim().slice(0, 80) || "";
    return `${kind}:${handle || "unknown"}:${testId}:${text}`;
  }
  function normalizeStatusUrl(value) {
    const match = value.match(/\/([^/?#]+)\/status\/(\d+)/);
    return match ? `/${match[1].toLowerCase()}/status/${match[2]}` : value;
  }
  function normalizeHandle(value) {
    if (!value) return null;
    const match = value.match(/^(?:https?:\/\/(?:twitter|x)\.com)?\/?([^/?#]+)/i);
    const candidate = (match ? match[1] : value).replace(/^@/, "").toLowerCase();
    if (!/^[a-z0-9_]{1,15}$/.test(candidate)) return null;
    if (ROUTE_BLOCKLIST.has(candidate)) return null;
    return candidate;
  }
  function scheduleDiagnosticsWrite() {
    if (diagnosticsWriteTimer !== null) return;
    diagnosticsWriteTimer = window.setTimeout(async () => {
      diagnosticsWriteTimer = null;
      const stored = await safeLocalGet({ "milxdy.diagnostics.enabled": false });
      if (stored?.["milxdy.diagnostics.enabled"] !== true) return;
      await safeLocalSet({ "milxdy.diagnostics.scanner": getTwitterScannerCounters() });
    }, 1e3);
  }

  // src/shared/disposables.ts
  var DisposableStore = class {
    disposables = /* @__PURE__ */ new Set();
    disposed = false;
    add(disposable) {
      if (this.disposed) {
        disposeOne(disposable);
        return disposable;
      }
      this.disposables.add(disposable);
      return disposable;
    }
    addEvent(target, type, listener, options) {
      target.addEventListener(type, listener, options);
      this.add(() => target.removeEventListener(type, listener, options));
    }
    addChromeStorageListener(listener) {
      chrome.storage.onChanged.addListener(listener);
      this.add(() => chrome.storage.onChanged.removeListener(listener));
    }
    addObserver(observer2) {
      this.add(() => observer2.disconnect());
    }
    addTimer(timer, clear = window.clearTimeout) {
      this.add(() => clear(timer));
    }
    dispose() {
      if (this.disposed) return;
      this.disposed = true;
      for (const disposable of Array.from(this.disposables).reverse()) disposeOne(disposable);
      this.disposables.clear();
    }
  };
  function disposeOne(disposable) {
    try {
      if (typeof disposable === "function") disposable();
      else disposable.dispose();
    } catch {
    }
  }

  // src/shared/performanceDiagnostics.ts
  var FLUSH_DELAY_MS = 1500;
  var metrics = /* @__PURE__ */ new Map();
  var flushTimer2 = null;
  function recordFeatureTiming(featureId, operation, startedAt) {
    const elapsed = Math.round((performance.now() - startedAt) * 10) / 10;
    const key = `${featureId}.${operation}`;
    const current = metrics.get(key) || { count: 0, totalMs: 0, maxMs: 0, lastMs: 0, updatedAt: 0 };
    current.count += 1;
    current.totalMs = Math.round((current.totalMs + elapsed) * 10) / 10;
    current.maxMs = Math.max(current.maxMs, elapsed);
    current.lastMs = elapsed;
    current.updatedAt = Date.now();
    metrics.set(key, current);
    scheduleFlush2();
  }
  function scheduleFlush2() {
    if (flushTimer2 !== null) return;
    flushTimer2 = window.setTimeout(async () => {
      flushTimer2 = null;
      const stored = await safeLocalGet({ "milxdy.diagnostics.enabled": false });
      if (stored?.["milxdy.diagnostics.enabled"] !== true) return;
      const snapshot = {};
      for (const [key, metric] of metrics.entries()) {
        snapshot[key] = {
          ...metric,
          averageMs: metric.count > 0 ? Math.round(metric.totalMs / metric.count * 10) / 10 : 0
        };
      }
      await safeLocalSet({ "milxdy.diagnostics.featureTimings": snapshot });
    }, FLUSH_DELAY_MS);
  }

  // src/shared/overlayAppLayout.ts
  var OVERLAY_APP_LAYOUTS_KEY = "milxdy.overlayApps.layouts.v1";
  var STACK_Z_BASE = 2147483e3;
  var STACK_Z_STEP = 20;
  var loadPromise = null;
  var storeCache = null;
  var stackOrder = [];
  var stackRoots = /* @__PURE__ */ new Map();
  async function resetOverlayAppLayouts() {
    storeCache = { version: 1, apps: {} };
    loadPromise = Promise.resolve(storeCache);
    await chrome.storage.local.set({ [OVERLAY_APP_LAYOUTS_KEY]: storeCache });
  }
  function setOverlayAppStackOrder(order) {
    stackOrder = order.filter((id) => typeof id === "string");
    applyOverlayAppStackOrder();
  }
  function applyOverlayAppStackOrder() {
    for (const [appId, root] of Array.from(stackRoots.entries())) {
      if (!root.isConnected) {
        stackRoots.delete(appId);
        continue;
      }
      const z = zForOverlayApp(appId);
      if (z !== null) root.style.zIndex = String(z);
    }
  }
  function zForOverlayApp(appId) {
    const index = stackOrder.indexOf(appId);
    if (index < 0) return null;
    return STACK_Z_BASE + (stackOrder.length - index) * STACK_Z_STEP;
  }

  // src/shared/overlayDock.ts
  var ROOT_ID = "milxdy-overlay-dock-root";
  var STYLE_ID = "milxdy-overlay-dock-style";
  var SIDE_KEY = "milxdy.overlayDock.side";
  var ORDER_KEY = "milxdy.overlayDock.order";
  var LONG_PRESS_MS = 520;
  var globalKey = "__milxdyOverlayDock";
  var sideListeners = /* @__PURE__ */ new Set();
  function createDockApi() {
    const state = {
      root: null,
      items: /* @__PURE__ */ new Map(),
      side: "right",
      order: [],
      hiddenItems: /* @__PURE__ */ new Set(),
      settingsActions: /* @__PURE__ */ new Map(),
      translate: (text) => text,
      reorderMode: false,
      settingsOpen: false,
      loaded: false,
      loadPromise: null,
      drag: null,
      longPressTimer: null,
      suppressClick: false
    };
    function register(item) {
      state.items.set(item.id, { ...item });
      if (!state.order.includes(item.id)) state.order.push(item.id);
      syncStackOrder();
      void ensureLoaded().then(() => {
        ensureRoot();
        render();
        item.onSideChange?.(state.side);
      });
      return {
        update(update) {
          const current = state.items.get(item.id);
          if (!current) return;
          if (!hasItemChanges(current, update)) return;
          state.items.set(item.id, { ...current, ...update });
          render();
        },
        remove() {
          state.items.delete(item.id);
          syncStackOrder();
          render();
        }
      };
    }
    function getSide() {
      return state.side;
    }
    function setSide(side) {
      if (state.side === side) return;
      state.side = side;
      void chrome.storage.local.set({ [SIDE_KEY]: side });
      notifySide();
      render();
    }
    function setHiddenItems(ids) {
      state.hiddenItems = new Set(ids);
      render();
    }
    function setSettingsAction(id, action) {
      if (action) state.settingsActions.set(id, action);
      else state.settingsActions.delete(id);
      render();
    }
    function setTranslator(translator) {
      state.translate = translator || ((text) => text);
      render();
    }
    function subscribeSide(callback) {
      sideListeners.add(callback);
      callback(state.side);
      return () => sideListeners.delete(callback);
    }
    function notifySide() {
      for (const listener of sideListeners) listener(state.side);
      for (const item of state.items.values()) item.onSideChange?.(state.side);
    }
    async function ensureLoaded() {
      if (state.loaded) return;
      if (state.loadPromise) return state.loadPromise;
      state.loadPromise = chrome.storage.local.get({ [SIDE_KEY]: "right", [ORDER_KEY]: [] }).then((stored) => {
        state.side = stored[SIDE_KEY] === "left" ? "left" : "right";
        state.order = Array.isArray(stored[ORDER_KEY]) ? stored[ORDER_KEY].filter((id) => typeof id === "string") : [];
        state.loaded = true;
        syncStackOrder();
        notifySide();
      }).catch(() => {
        state.loaded = true;
      });
      return state.loadPromise;
    }
    function ensureRoot() {
      injectStyles();
      let root = document.getElementById(ROOT_ID);
      if (!root) {
        root = document.createElement("aside");
        root.id = ROOT_ID;
        root.setAttribute("aria-label", "milXdy overlay dock");
        document.documentElement.appendChild(root);
      }
      state.root = root;
    }
    function orderedItems() {
      const ids = new Set(state.order);
      const missing = Array.from(state.items.keys()).filter((id) => !ids.has(id));
      if (missing.length) state.order.push(...missing);
      const items = state.order.map((id) => state.items.get(id)).filter((item) => item != null && !state.hiddenItems.has(item.id));
      applyBeforePlacements(items);
      return items;
    }
    function applyBeforePlacements(items) {
      for (const item of Array.from(items)) {
        if (!item.beforeId) continue;
        const from = items.findIndex((candidate) => candidate.id === item.id);
        const to = items.findIndex((candidate) => candidate.id === item.beforeId);
        if (from === -1 || to === -1 || from === to - 1) continue;
        items.splice(from, 1);
        const nextTo = items.findIndex((candidate) => candidate.id === item.beforeId);
        if (nextTo === -1) items.push(item);
        else items.splice(nextTo, 0, item);
      }
    }
    function stackableOrder() {
      const ordered = new Set(state.order);
      const ids = [
        ...state.order,
        ...Array.from(state.items.keys()).filter((id) => !ordered.has(id))
      ];
      return ids.filter((id) => state.items.get(id)?.stackable !== false);
    }
    function syncStackOrder() {
      setOverlayAppStackOrder(stackableOrder());
    }
    function getAppOrder() {
      return stackableOrder();
    }
    function setAppOrder(ids) {
      const requested = ids.filter((id) => typeof id === "string" && state.items.get(id)?.stackable !== false);
      const requestedSet = new Set(requested);
      const currentStackable = stackableOrder();
      const mergedStackable = [
        ...requested.filter((id) => currentStackable.includes(id)),
        ...currentStackable.filter((id) => !requestedSet.has(id))
      ];
      const stackableSet = new Set(currentStackable);
      const next = [];
      let stackIndex = 0;
      for (const id of state.order) {
        if (stackableSet.has(id)) {
          const replacement = mergedStackable[stackIndex++];
          if (replacement) next.push(replacement);
        } else {
          next.push(id);
        }
      }
      for (; stackIndex < mergedStackable.length; stackIndex += 1) next.push(mergedStackable[stackIndex]);
      for (const id of Array.from(state.items.keys())) if (!next.includes(id)) next.push(id);
      state.order = next;
      saveOrder();
      syncStackOrder();
      render();
    }
    function hasItemChanges(current, update) {
      for (const key of Object.keys(update)) {
        if (current[key] !== update[key]) return true;
      }
      return false;
    }
    function render() {
      const root = state.root;
      if (!root) return;
      root.dataset.side = state.side;
      root.dataset.reorder = String(state.reorderMode);
      root.dataset.settingsOpen = String(state.settingsOpen);
      let rail = root.querySelector(":scope > .milxdy-overlay-dock-rail");
      if (!rail) {
        rail = document.createElement("div");
        rail.className = "milxdy-overlay-dock-rail";
        root.prepend(rail);
      }
      const items = orderedItems();
      const renderedItemIds = new Set(items.map((item) => item.id));
      for (const button of Array.from(rail.querySelectorAll(":scope > .milxdy-overlay-dock-item[data-item-id]"))) {
        const itemId = button.dataset.itemId;
        if (!itemId || !renderedItemIds.has(itemId)) button.remove();
      }
      let nextNode = rail.firstChild;
      for (const item of items) {
        const button = findItemButton(rail, item.id) || createItemButton(item.id);
        updateItemButton(button, item);
        if (button !== nextNode) rail.insertBefore(button, nextNode);
        nextNode = button.nextSibling;
      }
      for (const extra of Array.from(rail.querySelectorAll(":scope > :not(.milxdy-overlay-dock-item)"))) {
        extra.remove();
      }
    }
    function findItemButton(rail, id) {
      for (const button of Array.from(rail.querySelectorAll(":scope > .milxdy-overlay-dock-item[data-item-id]"))) {
        if (button.dataset.itemId === id) return button;
      }
      return null;
    }
    function createItemButton(id) {
      const button = document.createElement("button");
      button.className = "milxdy-overlay-dock-item";
      button.type = "button";
      button.dataset.itemId = id;
      button.addEventListener("click", (event) => {
        if (state.reorderMode || state.suppressClick) {
          event.preventDefault();
          state.suppressClick = false;
          return;
        }
        const itemId = button.dataset.itemId;
        const item = itemId ? state.items.get(itemId) : null;
        if (!item) return;
        if (item.active && item.onDeactivate) item.onDeactivate();
        else item.onActivate();
      });
      button.addEventListener("pointerdown", (event) => {
        const itemId = button.dataset.itemId;
        if (itemId) startItemPointer(event, itemId);
      });
      attachDockHover(button);
      return button;
    }
    function updateItemButton(button, item) {
      const active = String(Boolean(item.active));
      const title = item.title || item.label;
      if (button.dataset.active !== active) button.dataset.active = active;
      if (button.title !== title) button.title = title;
      if (button.getAttribute("aria-label") !== item.label) button.setAttribute("aria-label", item.label);
      let icon = button.querySelector(":scope > .milxdy-overlay-dock-icon");
      if (!icon) {
        icon = document.createElement("span");
        icon.className = "milxdy-overlay-dock-icon";
        button.prepend(icon);
      }
      updateIcon(icon, item.icon);
      let badge = button.querySelector(":scope > .milxdy-overlay-dock-badge");
      if (item.badgeText) {
        if (!badge) {
          badge = document.createElement("span");
          badge.className = "milxdy-overlay-dock-badge";
          button.append(badge);
        }
        if (badge.textContent !== item.badgeText) badge.textContent = item.badgeText;
      } else {
        badge?.remove();
      }
    }
    function updateIcon(icon, value) {
      if (icon.dataset.icon === value) return;
      icon.dataset.icon = value;
      icon.textContent = "";
      if (/^(https?:|chrome-extension:|moz-extension:|data:|\/)/.test(value)) {
        const image = document.createElement("img");
        image.src = value;
        image.alt = "";
        icon.append(image);
      } else {
        icon.textContent = value;
      }
    }
    function attachDockHover(button) {
      const setHovered = () => {
        if (button.dataset.hovered !== "true") button.dataset.hovered = "true";
      };
      const clearHovered = () => {
        if (button.dataset.hovered === "true") delete button.dataset.hovered;
      };
      const isOutsideBoundary = (event) => {
        return !(event.relatedTarget instanceof Node) || !button.contains(event.relatedTarget);
      };
      button.addEventListener("pointerenter", setHovered);
      button.addEventListener("pointerleave", clearHovered);
      button.addEventListener("mouseover", (event) => {
        if (isOutsideBoundary(event)) setHovered();
      });
      button.addEventListener("mouseout", (event) => {
        if (isOutsideBoundary(event)) clearHovered();
      });
    }
    function startItemPointer(event, id) {
      if (event.button !== 0) return;
      if (state.items.get(id)?.stackable === false) return;
      const button = event.currentTarget;
      state.drag = {
        id,
        pointerId: event.pointerId,
        startY: event.clientY,
        moved: false,
        element: button
      };
      button.setPointerCapture?.(event.pointerId);
      window.addEventListener("pointermove", moveItemPointer);
      window.addEventListener("pointerup", endItemPointer);
      window.addEventListener("pointercancel", cancelItemPointer);
      if (state.longPressTimer !== null) window.clearTimeout(state.longPressTimer);
      state.longPressTimer = window.setTimeout(() => {
        state.reorderMode = true;
        state.longPressTimer = null;
        if (state.root) state.root.dataset.reorder = "true";
      }, LONG_PRESS_MS);
    }
    function moveItemPointer(event) {
      if (!state.drag || state.drag.pointerId !== event.pointerId) return;
      const delta = event.clientY - state.drag.startY;
      if (Math.abs(delta) < 8) return;
      state.drag.moved = true;
      if (state.longPressTimer !== null) {
        window.clearTimeout(state.longPressTimer);
        state.longPressTimer = null;
      }
      if (!state.reorderMode) return;
      const root = state.root;
      const target = event.target instanceof Element ? event.target.closest("[data-item-id]") : null;
      const targetId = target?.dataset.itemId;
      if (!root || !targetId || targetId === state.drag.id) return;
      const from = state.order.indexOf(state.drag.id);
      const to = state.order.indexOf(targetId);
      if (from === -1 || to === -1) return;
      state.order.splice(from, 1);
      state.order.splice(to, 0, state.drag.id);
      syncStackOrder();
      render();
    }
    function endItemPointer(event) {
      if (!state.drag || state.drag.pointerId !== event.pointerId) return;
      if (state.longPressTimer !== null) {
        window.clearTimeout(state.longPressTimer);
        state.longPressTimer = null;
      }
      state.drag.element.releasePointerCapture?.(event.pointerId);
      state.suppressClick = state.drag.moved;
      if (state.reorderMode && state.drag.moved) saveOrder();
      state.drag = null;
      window.removeEventListener("pointermove", moveItemPointer);
      window.removeEventListener("pointerup", endItemPointer);
      window.removeEventListener("pointercancel", cancelItemPointer);
    }
    function cancelItemPointer(event) {
      if (!state.drag || state.drag.pointerId !== event.pointerId) return;
      if (state.longPressTimer !== null) {
        window.clearTimeout(state.longPressTimer);
        state.longPressTimer = null;
      }
      state.drag = null;
      window.removeEventListener("pointermove", moveItemPointer);
      window.removeEventListener("pointerup", endItemPointer);
      window.removeEventListener("pointercancel", cancelItemPointer);
    }
    function saveOrder() {
      void chrome.storage.local.set({ [ORDER_KEY]: state.order });
    }
    function createSettingsPanel(onUpdate) {
      const panel = document.createElement("div");
      panel.className = "milxdy-overlay-dock-settings";
      const title = document.createElement("strong");
      title.textContent = state.translate("Dock");
      const sideGroup = document.createElement("div");
      sideGroup.className = "milxdy-overlay-dock-segment";
      sideGroup.append(
        sideButton(state.translate("Left"), "left", onUpdate),
        sideButton(state.translate("Right"), "right", onUpdate)
      );
      const reorder = document.createElement("button");
      reorder.type = "button";
      reorder.textContent = state.translate(state.reorderMode ? "Done" : "Reorder");
      reorder.addEventListener("click", () => {
        state.reorderMode = !state.reorderMode;
        if (!state.reorderMode) saveOrder();
        render();
        onUpdate?.();
      });
      const reset = document.createElement("button");
      reset.type = "button";
      reset.textContent = state.translate("Reset order");
      reset.addEventListener("click", () => {
        state.order = Array.from(state.items.keys());
        saveOrder();
        syncStackOrder();
        render();
        onUpdate?.();
      });
      const appSection = settingsSection(state.translate("Apps"));
      for (const item of orderedItems().filter((item2) => item2.stackable !== false)) {
        appSection.append(settingsAppRow(item));
      }
      if (!appSection.querySelector(".milxdy-overlay-dock-settings-row")) {
        const empty = document.createElement("span");
        empty.className = "milxdy-overlay-dock-settings-empty";
        empty.textContent = state.translate("No rail apps pinned.");
        appSection.append(empty);
      }
      const featureSection = settingsSection(state.translate("Features"));
      const actions = Array.from(state.settingsActions.entries()).sort(([left], [right]) => left.localeCompare(right)).map(([, action]) => settingsActionButton(action, onUpdate));
      featureSection.append(...actions);
      panel.append(title, sideGroup, reorder, reset, appSection, featureSection);
      return panel;
    }
    function settingsSection(label) {
      const section = document.createElement("section");
      section.className = "milxdy-overlay-dock-settings-section";
      const heading = document.createElement("strong");
      heading.textContent = label;
      section.append(heading);
      return section;
    }
    function settingsAppRow(item) {
      const row = document.createElement("div");
      row.className = "milxdy-overlay-dock-settings-row";
      const handle = document.createElement("span");
      handle.className = "milxdy-overlay-dock-settings-drag";
      handle.setAttribute("aria-hidden", "true");
      handle.textContent = "\u22EE\u22EE";
      const icon = document.createElement("span");
      icon.className = "milxdy-overlay-dock-settings-icon";
      updateIcon(icon, item.icon);
      const label = document.createElement("span");
      label.className = "milxdy-overlay-dock-settings-label";
      label.textContent = item.label;
      row.append(handle, icon, label);
      return row;
    }
    function settingsActionButton(action, onUpdate) {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = action.label;
      if (action.title) button.title = action.title;
      button.addEventListener("click", () => {
        state.settingsOpen = false;
        action.onActivate();
        render();
        onUpdate?.();
      });
      return button;
    }
    function sideButton(label, side, onUpdate) {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = label;
      button.dataset.active = String(state.side === side);
      button.addEventListener("click", () => {
        setSide(side);
        onUpdate?.();
      });
      return button;
    }
    return { register, getSide, setSide, setHiddenItems, setSettingsAction, setTranslator, getAppOrder, setAppOrder, createSettingsPanel, subscribeSide };
  }
  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = `
    #${ROOT_ID} {
      --milxdy-dock-bg: #1f222a;
      --milxdy-dock-panel: #101218;
      --milxdy-dock-border: #8f7932;
      --milxdy-dock-highlight: #454953;
      --milxdy-dock-shadow: #050608;
      --milxdy-dock-scrollbar: #b68e24;
      --milxdy-dock-icon-bg: #101218;
      --milxdy-dock-icon-border: #5e5228;
      --milxdy-dock-icon-shadow: #050608;
      --milxdy-dock-active: #f0b72d;
      --milxdy-dock-top: 16px;
      --milxdy-dock-bottom-clearance: 136px;
      position: fixed;
      top: var(--milxdy-dock-top);
      z-index: 2147483646;
      color-scheme: light dark;
      font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      user-select: none;
    }
    html[data-milxdy-x-theme="light"] #${ROOT_ID},
    html[data-milxdy-settings-theme="light"] #${ROOT_ID},
    html:not([data-milxdy-x-theme="dark"]):not([data-milxdy-x-theme="dim"]) #${ROOT_ID} {
      --milxdy-dock-bg: #d4d0c8;
      --milxdy-dock-panel: #ece9df;
      --milxdy-dock-border: #808080;
      --milxdy-dock-highlight: #ffffff;
      --milxdy-dock-shadow: #404040;
      --milxdy-dock-scrollbar: #808080;
      --milxdy-dock-icon-bg: #ece9df;
      --milxdy-dock-icon-border: #808080;
      --milxdy-dock-icon-shadow: #404040;
      --milxdy-dock-active: #000080;
      color-scheme: light;
    }
    html[data-milxdy-x-theme="dark"] #${ROOT_ID},
    html[data-milxdy-x-theme="dim"] #${ROOT_ID},
    html[data-milxdy-settings-theme="dark"] #${ROOT_ID},
    html:not([data-milxdy-settings-theme="light"])[style*="color-scheme: dark"] #${ROOT_ID} {
      --milxdy-dock-bg: #1f222a;
      --milxdy-dock-panel: #101218;
      --milxdy-dock-border: #8f7932;
      --milxdy-dock-highlight: #454953;
      --milxdy-dock-shadow: #050608;
      --milxdy-dock-scrollbar: #b68e24;
      --milxdy-dock-icon-bg: #101218;
      --milxdy-dock-icon-border: #5e5228;
      --milxdy-dock-icon-shadow: #050608;
      --milxdy-dock-active: #f0b72d;
      color-scheme: dark;
    }
    @media (prefers-color-scheme: light) {
      html:not([data-milxdy-x-theme="dark"]):not([data-milxdy-x-theme="dim"]):not([data-milxdy-settings-theme="dark"]):not([style*="color-scheme: dark"]) #${ROOT_ID} {
        --milxdy-dock-bg: #d4d0c8;
        --milxdy-dock-panel: #ece9df;
        --milxdy-dock-border: #808080;
        --milxdy-dock-highlight: #ffffff;
        --milxdy-dock-shadow: #404040;
        --milxdy-dock-scrollbar: #808080;
        --milxdy-dock-icon-bg: #ece9df;
        --milxdy-dock-icon-border: #808080;
        --milxdy-dock-icon-shadow: #404040;
        --milxdy-dock-active: #000080;
        color-scheme: light;
      }
    }
    #${ROOT_ID}[data-side="left"] { left: 8px; }
    #${ROOT_ID}[data-side="right"] { right: 8px; }
    html:has(body [role="dialog"] [aria-label="Close"]) #${ROOT_ID}[data-side="left"] {
      --milxdy-dock-top: 72px;
      --milxdy-dock-bottom-clearance: 80px;
    }
    .milxdy-overlay-dock-rail {
      display: grid;
      justify-items: center;
      gap: 4px;
      width: 56px;
      max-height: calc(100vh - var(--milxdy-dock-top) - var(--milxdy-dock-bottom-clearance));
      padding: 6px 4px;
      overflow-x: hidden;
      overflow-y: auto;
      border: 2px solid var(--milxdy-dock-border);
      border-radius: 0;
      background: var(--milxdy-dock-bg);
      box-shadow:
        inset 2px 2px 0 var(--milxdy-dock-highlight),
        inset -2px -2px 0 var(--milxdy-dock-shadow),
        5px 5px 0 rgba(0, 0, 0, 0.26);
      scrollbar-width: thin;
      scrollbar-color: var(--milxdy-dock-scrollbar) transparent;
      scroll-snap-type: y proximity;
    }
    .milxdy-overlay-dock-rail::-webkit-scrollbar {
      width: 5px;
    }
    .milxdy-overlay-dock-rail::-webkit-scrollbar-track {
      background: transparent;
    }
    .milxdy-overlay-dock-rail::-webkit-scrollbar-thumb {
      border-radius: 0;
      background: var(--milxdy-dock-scrollbar);
    }
    .milxdy-overlay-dock-item {
      position: relative;
      display: grid;
      place-items: center;
      width: 48px;
      height: 48px;
      margin: 0;
      padding: 0;
      border: 1px solid var(--milxdy-dock-icon-border);
      border-radius: 0;
      background: var(--milxdy-dock-panel);
      color: #fff4cf;
      cursor: pointer;
      font: 900 18px/1 inherit;
      scroll-snap-align: center;
      box-shadow:
        inset 2px 2px 0 var(--milxdy-dock-highlight),
        inset -2px -2px 0 var(--milxdy-dock-shadow);
      transition: none;
    }
    .milxdy-overlay-dock-item[data-hovered="true"],
    .milxdy-overlay-dock-item[data-active="true"] {
      background: var(--milxdy-dock-panel);
      filter: none;
    }
    .milxdy-overlay-dock-item[data-hovered="true"] {
      filter: none;
    }
    .milxdy-overlay-dock-item[data-active="true"]::before {
      content: "";
      position: absolute;
      top: 4px;
      bottom: 4px;
      width: 3px;
      border-radius: 0;
      background: var(--milxdy-dock-active);
      box-shadow: none;
    }
    #${ROOT_ID}[data-side="left"] .milxdy-overlay-dock-item[data-active="true"]::before { left: 0; }
    #${ROOT_ID}[data-side="right"] .milxdy-overlay-dock-item[data-active="true"]::before { right: 0; }
    .milxdy-overlay-dock-item[data-active="true"] {
      box-shadow:
        inset 2px 2px 0 var(--milxdy-dock-shadow),
        inset -2px -2px 0 var(--milxdy-dock-highlight);
    }
    .milxdy-overlay-dock-item[data-item-id="milxdyHideAll"] {
      width: 48px;
      height: 16px;
      min-height: 16px;
      border-width: 1px;
      font: 800 8px/1 var(--milxdy-font-ui, system-ui, sans-serif);
      text-transform: lowercase;
    }
    .milxdy-overlay-dock-item[data-item-id="milxdyHideAll"] .milxdy-overlay-dock-icon {
      width: 100%;
      height: 100%;
      padding: 0 2px;
      color: var(--milxdy-dock-active);
      font: inherit;
      line-height: 14px;
      text-align: center;
      white-space: nowrap;
    }
    .milxdy-overlay-dock-item[data-item-id="milxdyHideAll"]:active {
      transform: translate(1px, 1px);
      box-shadow:
        inset 2px 2px 0 var(--milxdy-dock-shadow),
        inset -1px -1px 0 var(--milxdy-dock-highlight);
    }
    .milxdy-overlay-dock-item[data-item-id="milxdyHideAll"]:active .milxdy-overlay-dock-icon {
      color: color-mix(in srgb, var(--milxdy-dock-active) 78%, var(--milxdy-dock-shadow));
    }
    #${ROOT_ID}[data-reorder="true"] .milxdy-overlay-dock-item {
      cursor: grab;
      animation: milxdy-dock-wiggle 150ms infinite alternate ease-in-out;
    }
    .milxdy-overlay-dock-icon,
    .milxdy-overlay-dock-icon img {
      display: block;
      width: 40px;
      height: 40px;
    }
    .milxdy-overlay-dock-icon {
      display: grid;
      place-items: center;
      overflow: hidden;
      border: 0;
      border-radius: 0;
      background: transparent;
      box-shadow: none;
      transform-origin: center;
      transition: none;
      will-change: transform;
      pointer-events: none;
    }
    .milxdy-overlay-dock-item[data-active="true"] .milxdy-overlay-dock-icon {
      box-shadow: none;
    }
    .milxdy-overlay-dock-item[data-hovered="true"] .milxdy-overlay-dock-icon {
      border-color: transparent;
    }
    .milxdy-overlay-dock-item[data-hovered="true"] .milxdy-overlay-dock-icon {
      transform: none;
    }
    .milxdy-overlay-dock-icon img {
      object-fit: contain;
      filter: drop-shadow(0 2px 3px rgba(0, 0, 0, 0.38));
    }
    html[data-milxdy-settings-theme="light"] .milxdy-overlay-dock-icon img[src^="data:image/svg+xml"] {
      filter: saturate(0.95) drop-shadow(0 2px 3px rgba(15, 23, 42, 0.12));
    }
    .milxdy-overlay-dock-badge {
      position: absolute;
      right: -4px;
      bottom: -5px;
      max-width: 52px;
      overflow: hidden;
      padding: 2px 5px;
      border: 1px solid rgba(0, 0, 0, 0.4);
      border-radius: 0;
      background: #f8d35d;
      color: #191713;
      font: 900 10px/1.2 inherit;
      text-overflow: ellipsis;
      white-space: nowrap;
      pointer-events: none;
    }
    .milxdy-overlay-dock-item[data-item-id="beetol"] .milxdy-overlay-dock-badge {
      right: -2px;
      bottom: -3px;
      max-width: 32px;
      padding: 1px 3px;
      font-size: 8px;
      line-height: 1.15;
    }
    .milxdy-overlay-dock-item[data-item-id="music"] .milxdy-overlay-dock-badge {
      right: -2px;
      bottom: -3px;
      max-width: 32px;
      padding: 1px 3px;
      font-size: 8px;
      line-height: 1.15;
    }
    .milxdy-overlay-dock-settings {
      position: absolute;
      top: 0;
      display: grid;
      gap: 8px;
      width: 150px;
      padding: 10px;
      border: 1px solid rgba(255, 255, 255, 0.18);
      border-radius: 0;
      background: rgba(14, 15, 19, 0.94);
      color: #fff4cf;
      box-shadow: 0 12px 32px rgba(0, 0, 0, 0.34);
    }
    #${ROOT_ID}[data-side="left"] .milxdy-overlay-dock-settings { left: 70px; }
    #${ROOT_ID}[data-side="right"] .milxdy-overlay-dock-settings { right: 70px; }
    .milxdy-overlay-dock-settings strong {
      font-size: 12px;
      line-height: 1.2;
    }
    .milxdy-overlay-dock-settings-section {
      display: grid;
      gap: 5px;
      padding-top: 3px;
      border-top: 1px solid rgba(250, 220, 130, 0.18);
    }
    .milxdy-overlay-dock-settings-section > strong {
      color: var(--milxdy-dock-active);
      font-size: 10px;
      text-transform: uppercase;
    }
    .milxdy-overlay-dock-settings-row {
      display: grid;
      grid-template-columns: 14px 22px minmax(0, 1fr);
      align-items: center;
      gap: 5px;
      min-height: 24px;
      color: inherit;
      font-size: 11px;
      line-height: 1.2;
    }
    .milxdy-overlay-dock-settings-drag {
      color: rgba(255, 244, 207, 0.62);
      font-size: 11px;
      line-height: 1;
    }
    .milxdy-overlay-dock-settings-icon,
    .milxdy-overlay-dock-settings-icon img {
      width: 22px;
      height: 22px;
    }
    .milxdy-overlay-dock-settings-icon {
      display: grid;
      place-items: center;
      overflow: hidden;
    }
    .milxdy-overlay-dock-settings-label {
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .milxdy-overlay-dock-settings-empty {
      color: rgba(255, 244, 207, 0.62);
      font-size: 11px;
      line-height: 1.25;
    }
    .milxdy-overlay-dock-settings button {
      min-height: 28px;
      border: 1px solid rgba(250, 220, 130, 0.24);
      border-radius: 0;
      background: rgba(255, 255, 255, 0.08);
      color: #fff4cf;
      cursor: pointer;
      font: 700 11px/1 inherit;
    }
    .milxdy-overlay-dock-segment {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 5px;
    }
    .milxdy-overlay-dock-segment button[data-active="true"] {
      background: rgba(250, 220, 130, 0.22);
      border-color: rgba(250, 220, 130, 0.48);
    }
    @keyframes milxdy-dock-wiggle {
      from { transform: rotate(-1.3deg); }
      to { transform: rotate(1.3deg); }
    }
    @media (max-width: 720px) {
      #${ROOT_ID} {
        --milxdy-dock-top: 8px;
        --milxdy-dock-bottom-clearance: 96px;
      }
    }
  `;
    document.documentElement.appendChild(style);
  }
  function getOverlayDock() {
    const host = window;
    host[globalKey] ||= createDockApi();
    return host[globalKey];
  }

  // src/shared/overlayAppChrome.ts
  var OVERLAY_APP_CHROME_STYLE_ID = "milxdy-overlay-app-chrome-style";
  var OVERLAY_APP_OPENING_MS = 150;
  var OVERLAY_APP_CLOSING_MS = 130;
  var openingTimers = /* @__PURE__ */ new WeakMap();
  var closingTimers = /* @__PURE__ */ new WeakMap();
  function ensureOverlayAppChromeStyles() {
    if (document.getElementById(OVERLAY_APP_CHROME_STYLE_ID)) return;
    const style = document.createElement("style");
    style.id = OVERLAY_APP_CHROME_STYLE_ID;
    style.textContent = `
    .milxdy-overlay-app-shell {
      --milxdy-overlay-app-surface: #fbfbfb;
      --milxdy-overlay-app-surface-2: #e5e5e5;
      --milxdy-overlay-app-surface-3: #d4d4d4;
      --milxdy-overlay-app-border: #b4b4b4;
      --milxdy-overlay-app-bevel-shadow: #a3a3a3;
      --milxdy-overlay-app-highlight: #ffffff;
      --milxdy-overlay-app-accent: #626bb2;
      --milxdy-overlay-app-title: #171f82;
      --milxdy-overlay-app-text: #19191d;
      --milxdy-overlay-app-muted: rgba(0, 0, 0, 0.58);
      color: var(--milxdy-overlay-app-text);
      font-family: var(--milxdy-font-ui, TwitterChirp, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif);
      letter-spacing: 0;
    }

    .milxdy-overlay-app-shell[data-layout-ready="false"] {
      visibility: hidden !important;
    }

    .milxdy-overlay-app-shell[data-overlay-opening="true"] {
      transform-origin: var(--milxdy-overlay-app-transform-origin, top left);
      animation: milxdy-overlay-app-grow-in 150ms ease-out both;
    }

    .milxdy-overlay-app-shell[data-overlay-closing="true"] {
      pointer-events: none !important;
      transform-origin: var(--milxdy-overlay-app-transform-origin, top left);
      animation: milxdy-overlay-app-shrink-out 130ms ease-in both;
    }

    @keyframes milxdy-overlay-app-grow-in {
      from {
        opacity: 0;
        transform: scale(0.96);
      }
      to {
        opacity: 1;
        transform: scale(1);
      }
    }

    @keyframes milxdy-overlay-app-shrink-out {
      from {
        opacity: 1;
        transform: scale(1);
      }
      to {
        opacity: 0;
        transform: scale(0.96);
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .milxdy-overlay-app-shell[data-overlay-opening="true"],
      .milxdy-overlay-app-shell[data-overlay-closing="true"] {
        animation: none;
      }
    }

    .milxdy-overlay-app-shell,
    .milxdy-overlay-app-shell *,
    .milxdy-overlay-app-shell *::before,
    .milxdy-overlay-app-shell *::after {
      box-sizing: border-box;
    }

    #milxdy-music-root.milxdy-overlay-app-shell {
      --milxdy-overlay-app-surface: var(--music-surface);
      --milxdy-overlay-app-surface-2: var(--music-body-bg);
      --milxdy-overlay-app-surface-3: var(--music-header-bg);
      --milxdy-overlay-app-border: var(--music-border);
      --milxdy-overlay-app-bevel-shadow: color-mix(in srgb, var(--music-border-dark) 52%, #a3a3a3 48%);
      --milxdy-overlay-app-highlight: var(--music-control-highlight);
      --milxdy-overlay-app-accent: var(--music-accent);
      --milxdy-overlay-app-title: var(--music-link);
      --milxdy-overlay-app-text: var(--music-text);
      --milxdy-overlay-app-muted: var(--music-muted);
    }

    .post-reading-player.milxdy-overlay-app-shell {
      --milxdy-overlay-app-surface: var(--post-reading-surface-1);
      --milxdy-overlay-app-surface-2: var(--post-reading-surface-2);
      --milxdy-overlay-app-surface-3: var(--post-reading-surface-3);
      --milxdy-overlay-app-border: var(--post-reading-border);
      --milxdy-overlay-app-bevel-shadow: #a3a3a3;
      --milxdy-overlay-app-highlight: var(--post-reading-highlight);
      --milxdy-overlay-app-accent: var(--post-reading-accent);
      --milxdy-overlay-app-title: var(--post-reading-link);
      --milxdy-overlay-app-text: var(--post-reading-text);
      --milxdy-overlay-app-muted: var(--post-reading-muted);
    }

    #milxdy-wiki-sidebar-root.milxdy-overlay-app-shell {
      --milxdy-overlay-app-surface: #171922;
      --milxdy-overlay-app-surface-2: #20232e;
      --milxdy-overlay-app-surface-3: #292c38;
      --milxdy-overlay-app-border: rgba(252, 224, 150, 0.32);
      --milxdy-overlay-app-bevel-shadow: rgba(252, 224, 150, 0.28);
      --milxdy-overlay-app-highlight: rgba(255, 255, 255, 0.12);
      --milxdy-overlay-app-accent: #fce096;
      --milxdy-overlay-app-title: #fff2ba;
      --milxdy-overlay-app-text: #eef0ff;
      --milxdy-overlay-app-muted: rgba(238, 240, 255, 0.58);
    }

    #milxdy-wiki-sidebar-root.milxdy-overlay-app-shell[data-theme="light"] {
      --milxdy-overlay-app-surface: #fbfbfb;
      --milxdy-overlay-app-surface-2: #eceef4;
      --milxdy-overlay-app-surface-3: #dde0ea;
      --milxdy-overlay-app-border: #b9bccd;
      --milxdy-overlay-app-bevel-shadow: #a3a7ba;
      --milxdy-overlay-app-highlight: #ffffff;
      --milxdy-overlay-app-accent: #626bb2;
      --milxdy-overlay-app-title: #171f82;
      --milxdy-overlay-app-text: #202336;
      --milxdy-overlay-app-muted: rgba(32, 35, 54, 0.58);
    }

    .miladymaxxer-panel.milxdy-overlay-app-shell {
      --milxdy-overlay-app-surface: var(--miladymaxxer-panel-face);
      --milxdy-overlay-app-surface-2: var(--miladymaxxer-panel-surface);
      --milxdy-overlay-app-surface-3: var(--miladymaxxer-panel-button);
      --milxdy-overlay-app-border: var(--miladymaxxer-panel-outline);
      --milxdy-overlay-app-bevel-shadow: var(--miladymaxxer-panel-border-dark);
      --milxdy-overlay-app-highlight: var(--miladymaxxer-panel-border-light);
      --milxdy-overlay-app-accent: var(--miladymaxxer-panel-accent);
      --milxdy-overlay-app-title: var(--miladymaxxer-panel-title-text);
      --milxdy-overlay-app-text: var(--miladymaxxer-panel-text);
      --milxdy-overlay-app-muted: var(--miladymaxxer-panel-muted);
    }

    .milxdy-overlay-app-card {
      border: 1px solid var(--milxdy-overlay-app-border) !important;
      border-right: 3px solid var(--milxdy-overlay-app-bevel-shadow) !important;
      border-bottom: 4px solid var(--milxdy-overlay-app-bevel-shadow) !important;
      border-radius: 6px !important;
      background:
        linear-gradient(180deg, color-mix(in srgb, var(--milxdy-overlay-app-highlight) 72%, transparent) 0, transparent 44px),
        var(--milxdy-overlay-app-surface) !important;
      box-shadow:
        inset 2px 2px 1px color-mix(in srgb, var(--milxdy-overlay-app-highlight) 78%, transparent),
        4px 4px 0 rgba(0, 0, 0, 0.22) !important;
    }

    .milxdy-overlay-app-card:not(.milxdy-overlay-app-shell) {
      position: relative;
    }

    .milxdy-overlay-app-card::before {
      content: "";
      pointer-events: none;
      position: absolute;
      inset: 0;
      z-index: 0;
      background:
        repeating-linear-gradient(0deg, color-mix(in srgb, var(--milxdy-overlay-app-accent) 5%, transparent), color-mix(in srgb, var(--milxdy-overlay-app-accent) 5%, transparent) 1px, transparent 1px, transparent 8px),
        repeating-linear-gradient(90deg, color-mix(in srgb, var(--milxdy-overlay-app-accent) 3.5%, transparent), color-mix(in srgb, var(--milxdy-overlay-app-accent) 3.5%, transparent) 1px, transparent 1px, transparent 8px);
      opacity: 0.68;
    }

    .milxdy-overlay-app-card > * {
      position: relative;
      z-index: 1;
    }

    .milxdy-overlay-app-header {
      cursor: grab !important;
    }

    .milxdy-overlay-app-shell[data-dragging="true"] .milxdy-overlay-app-header {
      cursor: grabbing !important;
    }

    .milxdy-overlay-app-header strong {
      color: var(--milxdy-overlay-app-title);
      letter-spacing: 0;
      text-shadow: 0 1px 0 color-mix(in srgb, var(--milxdy-overlay-app-highlight) 34%, transparent);
    }

    .milxdy-overlay-app-header span {
      color: var(--milxdy-overlay-app-muted);
    }

    .milxdy-overlay-app-header button {
      border-color: color-mix(in srgb, var(--milxdy-overlay-app-border) 78%, transparent) !important;
      background: color-mix(in srgb, var(--milxdy-overlay-app-surface-3) 82%, var(--milxdy-overlay-app-highlight) 18%) !important;
      box-shadow:
        inset 1px 1px 0 color-mix(in srgb, var(--milxdy-overlay-app-highlight) 64%, transparent),
        inset -1px -1px 0 color-mix(in srgb, var(--milxdy-overlay-app-bevel-shadow) 44%, transparent);
    }
  `;
    document.documentElement.appendChild(style);
  }
  function prepareOverlayAppRoot(root) {
    cancelOverlayAppClose(root);
    root.dataset.layoutReady = "false";
    root.dataset.overlayOpening = "false";
    root.dataset.overlayClosing = "false";
  }
  function markOverlayAppLayoutReady(root, ready = true) {
    cancelOverlayAppClose(root);
    if (!ready) {
      root.dataset.layoutReady = "false";
      return;
    }
    const alreadyReady = root.dataset.layoutReady === "true";
    root.dataset.layoutReady = "true";
    if (!alreadyReady) triggerOverlayAppOpening(root);
  }
  function triggerOverlayAppOpening(root) {
    const existing = openingTimers.get(root);
    if (existing) window.clearTimeout(existing);
    root.dataset.overlayOpening = "false";
    window.requestAnimationFrame(() => {
      if (!root.isConnected || root.dataset.layoutReady !== "true") return;
      root.dataset.overlayOpening = "true";
      const timer = window.setTimeout(() => {
        if (root.dataset.overlayOpening === "true") root.dataset.overlayOpening = "false";
        openingTimers.delete(root);
      }, OVERLAY_APP_OPENING_MS);
      openingTimers.set(root, timer);
    });
  }
  function animateOverlayAppClose(root, afterClose) {
    if (!root?.isConnected) {
      afterClose();
      return;
    }
    const existingOpen = openingTimers.get(root);
    if (existingOpen) {
      window.clearTimeout(existingOpen);
      openingTimers.delete(root);
    }
    const existingClose = closingTimers.get(root);
    if (existingClose) window.clearTimeout(existingClose);
    root.dataset.overlayOpening = "false";
    root.dataset.overlayClosing = "true";
    const timer = window.setTimeout(() => {
      closingTimers.delete(root);
      if (root.dataset.overlayClosing === "true") root.dataset.overlayClosing = "false";
      afterClose();
    }, OVERLAY_APP_CLOSING_MS);
    closingTimers.set(root, timer);
  }
  function cancelOverlayAppClose(root) {
    const existing = closingTimers.get(root);
    if (existing) {
      window.clearTimeout(existing);
      closingTimers.delete(root);
    }
    if (root.dataset.overlayClosing === "true") root.dataset.overlayClosing = "false";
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
  async function loadPerformanceMode() {
    const stored = await safeLocalGet({ [PERFORMANCE_MODE_KEY]: DEFAULT_MODE });
    return normalizePerformanceMode(stored?.[PERFORMANCE_MODE_KEY]);
  }
  function normalizePerformanceMode(value) {
    return value === "fast" || value === "full" || value === "developer" || value === "balanced" ? value : DEFAULT_MODE;
  }
  function budgetForPerformanceMode(mode) {
    return PERFORMANCE_BUDGETS[mode] || PERFORMANCE_BUDGETS[DEFAULT_MODE];
  }

  // src/shared/generatedI18n.ts
  var ES_MESSAGES = {
    "extensionDescription": "Configuraci\xF3n del kit de herramientas X/Twitter.",
    "localeAuto": "Autom\xE1tico",
    "localeEnglish": "Ingl\xE9s",
    "localeRussian": "Ruso",
    "localeSpanish": "Espa\xF1ol",
    "localeJapanese": "Japon\xE9s",
    "popupTopbarSubtitle": "Configuraci\xF3n del kit de herramientas X/Twitter",
    "popupFeatureSettings": "Configuraci\xF3n de funciones",
    "popupTabMain": "principal",
    "popupTabAppearance": "Apariencia",
    "popupTabAudio": "Audio",
    "popupTabStats": "Estad\xEDsticas",
    "popupTabWiki": "wiki",
    "popupMainTitle": "principal",
    "popupMainSubtitle": "Tema, actualizaciones, informes y diagn\xF3sticos.",
    "popupOnboardingTitle": "Inicio ligero",
    "popupOnboardingSubtitle": "Configuraci\xF3n de instalaci\xF3n nueva para la experiencia milXdy completa.",
    "popupOnboardingEnableFull": "Habilitar configuraci\xF3n completa",
    "popupOnboardingOpenRemilia": "Abrir RemiliaNET",
    "popupOnboardingRetrySession": "Reintentar sesi\xF3n",
    "popupOnboardingOpenX": "Abrir o actualizar X",
    "popupOnboardingPinnedToolbar": "Fijado en la barra de herramientas",
    "popupOnboardingReviewAppearance": "Revisar la apariencia",
    "popupOnboardingReviewAudio": "Revisar audio",
    "popupDone": "hecho",
    "popupAppearanceTitle": "Apariencia",
    "popupSettingsTheme": "Tema de configuraci\xF3n",
    "popupLanguage": "Idioma",
    "popupThemeLight": "Luz",
    "popupThemeDark": "oscuro",
    "popupThemeSystem": "Sistema",
    "popupPerformanceTitle": "Rendimiento",
    "popupRuntimeMode": "Modo de ejecuci\xF3n",
    "popupApply": "Aplicar",
    "popupApplied": "Aplicado",
    "popupRetry": "Reintentar",
    "popupUpdateChecking": "Buscando actualizaciones...",
    "popupUpdateInstalledLoading": "La versi\xF3n instalada se est\xE1 cargando.",
    "popupCheckUpdates": "Buscar actualizaciones",
    "popupPreferredLlm": "LLM preferido",
    "popupLlmNone": "LLM: ninguno",
    "popupDownload": "Descargar",
    "popupSteps": "Pasos",
    "popupReload": "recargar",
    "popupRelease": "Lanzamiento",
    "popupReportBug": "Informar un error",
    "popupReportBugDetail": "Env\xEDe un informe de error al tweet del recopilador o abra una incidencia de GitHub.",
    "popupLlmAssisted": "LLM asistido",
    "popupReportViaX": "Informar v\xEDa X",
    "popupReportViaGithub": "Informe a trav\xE9s de GitHub",
    "popupRuntimeStatus": "Estado de tiempo de ejecuci\xF3n",
    "popupDiagnosticsTitle": "Diagn\xF3stico",
    "popupCollectCounters": "Recoger contadores de rendimiento",
    "popupCollectCountersDetail": "Almacene contadores locales livianos para solucionar problemas.",
    "popupBenchmarkTitle": "Punto de referencia del perfil m\xE1ximo",
    "popupBenchmarkNote": "Compare Max con Moderate/Min en el mismo feed. Establezca Apariencia, abra X, inicie una carrera y luego despl\xE1cese durante 30 segundos. Ejecute nuevamente en cada perfil para comparar.",
    "popupBenchmarkStart": "Comience el punto de referencia de los 30",
    "popupBenchmarkCopy": "Copiar informe",
    "onboardingProgress": "$1/$2 listo",
    "onboardingSessionReady": "Sesi\xF3n lista",
    "onboardingTaskFullSetup": "Suite completa habilitada",
    "onboardingTaskFullSetupDetail": "Apariencia m\xE1xima, habilitaci\xF3n de aplicaciones, valores predeterminados de audio y pines de riel.",
    "onboardingTaskRemiliaSignedIn": "RemiliaNET inici\xF3 sesi\xF3n",
    "onboardingTaskRemiliaSignedInReady": "Sesi\xF3n de navegador detectada.",
    "onboardingTaskRemiliaSignedInNeeded": "Necesario para Beetol, RemiStats y chat.",
    "onboardingTaskToolbarPinned": "Barra de herramientas fijada",
    "onboardingTaskToolbarPinnedDetail": "Mantenga milXdy a un clic de distancia despu\xE9s de la instalaci\xF3n.",
    "onboardingTaskXOpened": "X abierto o actualizado",
    "onboardingTaskXOpenedDetail": "Abra X para que se puedan montar la barandilla lateral y las aplicaciones habilitadas.",
    "onboardingFullSuitePartial": "Suite completa solicitada para $1. La aplicaci\xF3n pesada $2$3 necesita una configuraci\xF3n de rendimiento m\xE1s alta.",
    "performanceSummaryFast": "Fast mantiene X responsivo: $1 tareas idle/frame, $2 slots de red, $3, $4$5.",
    "performanceSummaryBalanced": "Balanced es el modo predeterminado: $1 tareas idle/frame, $2 slots de red, $3, $4$5.",
    "performanceSummaryFull": "Full precalienta m\xE1s apps: $1 tareas idle/frame, $2 slots de red, $3, $4$5.",
    "performanceSummaryDeveloper": "Developer registra diagn\xF3sticos extra: $1 tareas idle/frame, $2 slots de red, $3, $4$5.",
    "performanceNoIdlePreload": "sin precarga inactiva",
    "performanceIdlePreload": "precarga inactiva despu\xE9s de $1",
    "performanceNoSafetyScans": "sin escaneos de seguridad",
    "performanceSafetyScan": "escaneo de seguridad $1s",
    "performanceDiagnosticsOn": ", diagn\xF3stico en",
    "appsHubLabel": "Aplicaciones",
    "appsHubTitle": "Aplicaciones milXdy",
    "appsHubDockSettings": "Configuraci\xF3n del muelle",
    "appsHubMinimize": "minimizar",
    "appsHubMinimizeApps": "Minimizar aplicaciones",
    "appsHubLightStart": "Inicio ligero",
    "appsHubLightStartCopy": "Elija un conjunto de aplicaciones predeterminado y pines de riel. El rendimiento en tiempo de ejecuci\xF3n permanece controlado por la configuraci\xF3n de Rendimiento.",
    "appsHubKeepDefaults": "Mantener valores predeterminados",
    "appsHubSearchApps": "Buscar aplicaciones",
    "appsHubSearchPlaceholder": "Buscar por nombre, categor\xEDa, datos o permisos",
    "appsHubNoMatches": "Ninguna aplicaci\xF3n coincide con esa b\xFAsqueda.",
    "appsHubSectionApps": "Aplicaciones",
    "appsHubSectionFeatures": "Caracter\xEDsticas",
    "appsHubReorderHint": "reordenar para cambiar la prioridad de apilamiento",
    "appsHubLiteApps": "Aplicaciones ligeras",
    "appsHubBalancedApps": "Aplicaciones equilibradas",
    "appsHubAllApps": "Todas las aplicaciones",
    "appsHubSetup": "Configuraci\xF3n",
    "appsHubSetupDetail": "Vuelva a aplicar la habilitaci\xF3n de aplicaciones y los pines de rieles predeterminados sin cambiar el rendimiento del tiempo de ejecuci\xF3n.",
    "appsHubRuntimeTitle": "Tiempo de ejecuci\xF3n: $1",
    "appsHubRuntimeMeta": "$1 habilitado | $2 fijado | $3 cargado | $4 cargando$5",
    "appsHubRuntimeFailed": "| Error en $1",
    "appsHubAddApps": "Agregar aplicaciones",
    "appsHubOpenTitle": "Abra el centro de aplicaciones milXdy",
    "appsHubResetWindows": "Restablecer posiciones de aplicaciones",
    "appsHubResetWindowsTitle": "Restablecer la ubicaci\xF3n de la ventana de la aplicaci\xF3n de superposici\xF3n guardada",
    "appsHubHideAll": "Ocultar todo",
    "appsHubHideAllTitle": "Ocultar todas las aplicaciones milXdy abiertas",
    "appsHubDragReorder": "Arrastre para reordenar el apilamiento de aplicaciones",
    "appsHubExpand": "Expandir",
    "appsHubCollapse": "Colapso",
    "appsHubUnavailableBuild": "No disponible en esta compilaci\xF3n",
    "appsHubOn": "encendido",
    "appsHubOff": "Apagado",
    "appsHubUnpin": "Desanclar",
    "appsHubPin": "Alfiler",
    "appsHubOpen": "Abierto",
    "appsHubReset": "Reiniciar",
    "appsHubResetSettings": "Restablecer la configuraci\xF3n de la aplicaci\xF3n",
    "appsHubUnavailable": "No disponible",
    "appsHubUnavailableAria": "$1 no est\xE1 disponible en esta compilaci\xF3n",
    "appsHubCannotEnable": "Esta aplicaci\xF3n no se puede habilitar en este momento.",
    "appsHubAlwaysOn": "Siempre encendido",
    "appsHubAlwaysOnAria": "$1 siempre est\xE1 activado",
    "appsHubCoreFeature": "Caracter\xEDstica principal",
    "appsHubDisableAria": "Desactivar $1",
    "appsHubEnableAria": "Activar $1",
    "appsHubDisableDetail": "Haga clic para desactivar esta aplicaci\xF3n.",
    "appsHubEnableDetail": "Haga clic para habilitar esta aplicaci\xF3n.",
    "appsHubNotDeclared": "No declarado.",
    "appsHubPerformanceDetail": "Inicio $1; $2 por superficie; red $3; trabajador $4; DOM $5.",
    "appsHubCostNote": "Costo $1/$2",
    "appsHubRuntimeState": "estado:$1",
    "appsHubRuntimeLoad": "cargar:$1",
    "appsHubRuntimeCost": "costo:$1/$2",
    "appsHubRuntimeDefer": "aplazar:$1",
    "visualAppliedPreset": "Se aplic\xF3 el preajuste $1.",
    "visualDeletedTheme": 'Se elimin\xF3 "$1".',
    "visualSavedAndApplied": 'Guardado y aplicado "$1".',
    "wikiSearchingFor": 'Buscando "$1"...',
    "wikiSearchWords": "$1 (palabras $2)",
    "updateOpenedAsset": "Se abri\xF3 $1.",
    "updateOpenedAssetConfirm": "Se abri\xF3 $1. Confirme que coincida con esta compilaci\xF3n antes de reemplazar archivos.",
    "updateInstalledVersion": "Instalado v$1.",
    "updateAvailableVersion": "Actualizaci\xF3n disponible: v$1",
    "updateAssetDetail": "Instalado v$1. Descargue $2, reemplace los archivos en la misma carpeta y luego vuelva a cargar para conservar la configuraci\xF3n y las estad\xEDsticas.",
    "updateExpectedDetail": "Instalado v$1. Se esperaba $2; abra la p\xE1gina de lanzamiento si la descarga no coincide.",
    "updateErrorDetail": "$1. Instalado v$2.",
    "updateCurrentDetail": "Instalado v$1. \xDAltima verificaci\xF3n $2.",
    "statusActiveQueued": "$1 activo / $2 en cola",
    "benchmarkMaxVsModerate": "M\xE1ximo es $1 frente a Moderado.",
    "benchmarkSampling": "Muestreo para $1: mantenga visible la pesta\xF1a X y despl\xE1cese por el feed hasta que termine...",
    "benchmarkRecordedVerdict": "$1 grabado. Max es $2 frente a Moderado.",
    "benchmarkRecorded": "$1 grabado: promedio de fps de $2, peor brecha de cuadros $3 ms, tareas largas $4.",
    "benchmarkVerdictIntroduced": "presentando $1 Moderado nunca lo hab\xEDa tenido - m\xE1s de 2x",
    "benchmarkVerdictOver2x": "$1x peor ($2): m\xE1s del doble",
    "benchmarkVerdictWorse": "$1x peor ($2)",
    "reportLlmPromptCopied": "Mensaje de LLM copiado. P\xE9guelo en una ventana de chat y luego use el $1 abierto cuando su informe est\xE9 listo.",
    "reportNotificationPromptCopied": "P\xE9guelo en su chat de LLM, responda sus preguntas y luego use el $1 abierto para el informe final de error.",
    "beetolLoginActive": "Iniciar sesi\xF3n activo$1",
    "beetolLastPoke": "\xDAltimo golpe: $1 ($2)",
    "beetolTarget": "Objetivo: $1",
    "beetolError": "Error: $1"
  };
  var JA_MESSAGES = {
    "extensionDescription": "X/Twitter \u30C4\u30FC\u30EB\u30AD\u30C3\u30C8\u306E\u8A2D\u5B9A\u3002",
    "localeAuto": "\u81EA\u52D5",
    "localeEnglish": "\u82F1\u8A9E",
    "localeRussian": "\u30ED\u30B7\u30A2\u8A9E",
    "localeSpanish": "\u30B9\u30DA\u30A4\u30F3\u8A9E",
    "localeJapanese": "\u65E5\u672C\u8A9E",
    "popupTopbarSubtitle": "X/Twitter \u30C4\u30FC\u30EB\u30AD\u30C3\u30C8\u306E\u8A2D\u5B9A",
    "popupFeatureSettings": "\u6A5F\u80FD\u8A2D\u5B9A",
    "popupTabMain": "\u30E1\u30A4\u30F3",
    "popupTabAppearance": "\u5916\u89B3",
    "popupTabAudio": "\u30AA\u30FC\u30C7\u30A3\u30AA",
    "popupTabStats": "\u7D71\u8A08",
    "popupTabWiki": "\u30A6\u30A3\u30AD",
    "popupMainTitle": "\u30E1\u30A4\u30F3",
    "popupMainSubtitle": "\u30C6\u30FC\u30DE\u3001\u66F4\u65B0\u3001\u30EC\u30DD\u30FC\u30C8\u3001\u8A3A\u65AD\u3002",
    "popupOnboardingTitle": "\u30E9\u30A4\u30C8\u30B9\u30BF\u30FC\u30C8",
    "popupOnboardingSubtitle": "\u5B8C\u5168\u306A milXdy \u30A8\u30AF\u30B9\u30DA\u30EA\u30A8\u30F3\u30B9\u306E\u305F\u3081\u306E\u65B0\u898F\u30A4\u30F3\u30B9\u30C8\u30FC\u30EB \u30BB\u30C3\u30C8\u30A2\u30C3\u30D7\u3002",
    "popupOnboardingEnableFull": "\u5B8C\u5168\u306A\u30BB\u30C3\u30C8\u30A2\u30C3\u30D7\u3092\u6709\u52B9\u306B\u3059\u308B",
    "popupOnboardingOpenRemilia": "\u30EC\u30DF\u30EA\u30A2\u30CD\u30C3\u30C8\u3092\u958B\u304F",
    "popupOnboardingRetrySession": "\u30BB\u30C3\u30B7\u30E7\u30F3\u306E\u518D\u8A66\u884C",
    "popupOnboardingOpenX": "X \u3092\u958B\u304F\u304B\u66F4\u65B0\u3057\u307E\u3059",
    "popupOnboardingPinnedToolbar": "\u30C4\u30FC\u30EB\u30D0\u30FC\u306B\u56FA\u5B9A",
    "popupOnboardingReviewAppearance": "\u5916\u89B3\u306E\u30EC\u30D3\u30E5\u30FC",
    "popupOnboardingReviewAudio": "\u30AA\u30FC\u30C7\u30A3\u30AA\u3092\u30EC\u30D3\u30E5\u30FC\u3059\u308B",
    "popupDone": "\u5B8C\u4E86",
    "popupAppearanceTitle": "\u5916\u89B3",
    "popupSettingsTheme": "\u8A2D\u5B9A\u30C6\u30FC\u30DE",
    "popupLanguage": "\u8A00\u8A9E",
    "popupThemeLight": "\u30E9\u30A4\u30C8",
    "popupThemeDark": "\u6697\u3044",
    "popupThemeSystem": "\u30B7\u30B9\u30C6\u30E0",
    "popupPerformanceTitle": "\u30D1\u30D5\u30A9\u30FC\u30DE\u30F3\u30B9",
    "popupRuntimeMode": "\u30E9\u30F3\u30BF\u30A4\u30E0\u30E2\u30FC\u30C9",
    "popupApply": "\u7533\u3057\u8FBC\u3080",
    "popupApplied": "\u9069\u7528\u6E08\u307F",
    "popupRetry": "\u518D\u8A66\u884C",
    "popupUpdateChecking": "\u30A2\u30C3\u30D7\u30C7\u30FC\u30C8\u3092\u30C1\u30A7\u30C3\u30AF\u3057\u3066\u3044\u307E\u3059...",
    "popupUpdateInstalledLoading": "\u30A4\u30F3\u30B9\u30C8\u30FC\u30EB\u3055\u308C\u3066\u3044\u308B\u30D0\u30FC\u30B8\u30E7\u30F3\u3092\u30ED\u30FC\u30C9\u4E2D\u3067\u3059\u3002",
    "popupCheckUpdates": "\u30A2\u30C3\u30D7\u30C7\u30FC\u30C8\u3092\u30C1\u30A7\u30C3\u30AF\u3059\u308B",
    "popupPreferredLlm": "\u63A8\u5968\u3055\u308C\u308B LLM",
    "popupLlmNone": "LLM: \u306A\u3057",
    "popupDownload": "\u30C0\u30A6\u30F3\u30ED\u30FC\u30C9",
    "popupSteps": "\u30B9\u30C6\u30C3\u30D7",
    "popupReload": "\u30EA\u30ED\u30FC\u30C9",
    "popupRelease": "\u30EA\u30EA\u30FC\u30B9",
    "popupReportBug": "\u30D0\u30B0\u3092\u5831\u544A\u3059\u308B",
    "popupReportBugDetail": "\u30D0\u30B0\u30EC\u30DD\u30FC\u30C8\u3092\u30B3\u30EC\u30AF\u30BF\u30FC\u306E\u30C4\u30A4\u30FC\u30C8\u306B\u9001\u4FE1\u3059\u308B\u304B\u3001GitHub \u306E\u554F\u984C\u3092\u30AA\u30FC\u30D7\u30F3\u3057\u3066\u304F\u3060\u3055\u3044\u3002",
    "popupLlmAssisted": "LLM \u652F\u63F4",
    "popupReportViaX": "X\u7D4C\u7531\u3067\u5831\u544A\u3059\u308B",
    "popupReportViaGithub": "GitHub \u7D4C\u7531\u3067\u30EC\u30DD\u30FC\u30C8\u3059\u308B",
    "popupRuntimeStatus": "\u5B9F\u884C\u6642\u306E\u30B9\u30C6\u30FC\u30BF\u30B9",
    "popupDiagnosticsTitle": "\u8A3A\u65AD",
    "popupCollectCounters": "\u30D1\u30D5\u30A9\u30FC\u30DE\u30F3\u30B9\u30AB\u30A6\u30F3\u30BF\u30FC\u3092\u53CE\u96C6\u3059\u308B",
    "popupCollectCountersDetail": "\u30C8\u30E9\u30D6\u30EB\u30B7\u30E5\u30FC\u30C6\u30A3\u30F3\u30B0\u306E\u305F\u3081\u306B\u8EFD\u91CF\u306E\u30ED\u30FC\u30AB\u30EB \u30AB\u30A6\u30F3\u30BF\u3092\u4FDD\u5B58\u3057\u307E\u3059\u3002",
    "popupBenchmarkTitle": "\u6700\u5927\u30D7\u30ED\u30D5\u30A1\u30A4\u30EB\u306E\u30D9\u30F3\u30C1\u30DE\u30FC\u30AF",
    "popupBenchmarkNote": "\u540C\u3058\u30D5\u30A3\u30FC\u30C9\u3067\u6700\u5927\u5024\u3068\u4E2D\u7A0B\u5EA6/\u6700\u5C0F\u5024\u3092\u6BD4\u8F03\u3057\u307E\u3059\u3002\u5916\u89B3\u3092\u8A2D\u5B9A\u3057\u3001X \u3092\u958B\u304D\u3001\u5B9F\u884C\u3092\u958B\u59CB\u3057\u3066\u304B\u3089 30 \u79D2\u9593\u30B9\u30AF\u30ED\u30FC\u30EB\u3057\u307E\u3059\u3002\u5404\u30D7\u30ED\u30D5\u30A1\u30A4\u30EB\u3067\u518D\u5EA6\u5B9F\u884C\u3057\u3066\u6BD4\u8F03\u3057\u307E\u3059\u3002",
    "popupBenchmarkStart": "\u958B\u59CB 30 \u79D2\u306E\u30D9\u30F3\u30C1\u30DE\u30FC\u30AF",
    "popupBenchmarkCopy": "\u30EC\u30DD\u30FC\u30C8\u306E\u30B3\u30D4\u30FC",
    "onboardingProgress": "$1/$2 \u6E96\u5099\u5B8C\u4E86",
    "onboardingSessionReady": "\u30BB\u30C3\u30B7\u30E7\u30F3\u6E96\u5099\u5B8C\u4E86",
    "onboardingTaskFullSetup": "\u30D5\u30EB\u30B9\u30A4\u30FC\u30C8\u304C\u6709\u52B9\u5316",
    "onboardingTaskFullSetupDetail": "\u6700\u5927\u306E\u5916\u89B3\u3001\u30A2\u30D7\u30EA\u306E\u6709\u52B9\u5316\u3001\u30AA\u30FC\u30C7\u30A3\u30AA\u306E\u30C7\u30D5\u30A9\u30EB\u30C8\u3001\u304A\u3088\u3073\u30EC\u30FC\u30EB \u30D4\u30F3\u3002",
    "onboardingTaskRemiliaSignedIn": "\u30EC\u30DF\u30EA\u30A2\u30CD\u30C3\u30C8\u306B\u30B5\u30A4\u30F3\u30A4\u30F3\u3057\u307E\u3057\u305F",
    "onboardingTaskRemiliaSignedInReady": "\u30D6\u30E9\u30A6\u30B6\u30BB\u30C3\u30B7\u30E7\u30F3\u304C\u691C\u51FA\u3055\u308C\u307E\u3057\u305F\u3002",
    "onboardingTaskRemiliaSignedInNeeded": "Beetol\u3001RemiStats poke\u3001\u30C1\u30E3\u30C3\u30C8\u306B\u5FC5\u8981\u3067\u3059\u3002",
    "onboardingTaskToolbarPinned": "\u30C4\u30FC\u30EB\u30D0\u30FC\u304C\u56FA\u5B9A\u3055\u308C\u307E\u3057\u305F",
    "onboardingTaskToolbarPinnedDetail": "\u30A4\u30F3\u30B9\u30C8\u30FC\u30EB\u5F8C\u306F milXdy \u3092 1 \u56DE\u30AF\u30EA\u30C3\u30AF\u3057\u3066\u304F\u3060\u3055\u3044\u3002",
    "onboardingTaskXOpened": "X \u304C\u958B\u304B\u308C\u305F\u304B\u66F4\u65B0\u3055\u308C\u307E\u3057\u305F",
    "onboardingTaskXOpenedDetail": "X \u3092\u958B\u304F\u3068\u3001\u30B5\u30A4\u30C9 \u30EC\u30FC\u30EB\u3068\u6709\u52B9\u306A\u30A2\u30D7\u30EA\u304C\u30DE\u30A6\u30F3\u30C8\u3067\u304D\u308B\u3088\u3046\u306B\u306A\u308A\u307E\u3059\u3002",
    "onboardingFullSuitePartial": "$1 \u306B\u9069\u7528\u3055\u308C\u308B\u30D5\u30EB\u30B9\u30A4\u30FC\u30C8\u3002 $2 \u91CD\u3044\u30A2\u30D7\u30EA$3 \u306B\u306F\u3001\u3088\u308A\u9AD8\u3044\u30D1\u30D5\u30A9\u30FC\u30DE\u30F3\u30B9\u8A2D\u5B9A\u304C\u5FC5\u8981\u3067\u3059\u3002",
    "performanceSummaryFast": "Fast \u306F X \u306E\u5FDC\u7B54\u6027\u3092\u4FDD\u3061\u307E\u3059: $1 idle tasks/frame\u3001\u30CD\u30C3\u30C8\u30EF\u30FC\u30AF slots $2\u3001$3\u3001$4$5\u3002",
    "performanceSummaryBalanced": "Balanced \u306F\u65E2\u5B9A\u30E2\u30FC\u30C9\u3067\u3059: $1 idle tasks/frame\u3001\u30CD\u30C3\u30C8\u30EF\u30FC\u30AF slots $2\u3001$3\u3001$4$5\u3002",
    "performanceSummaryFull": "Full \u306F\u3088\u308A\u591A\u304F\u306E apps \u3092\u30D7\u30EA\u30ED\u30FC\u30C9\u3057\u307E\u3059: $1 idle tasks/frame\u3001\u30CD\u30C3\u30C8\u30EF\u30FC\u30AF slots $2\u3001$3\u3001$4$5\u3002",
    "performanceSummaryDeveloper": "Developer \u306F\u8FFD\u52A0\u8A3A\u65AD\u3092\u8A18\u9332\u3057\u307E\u3059: $1 idle tasks/frame\u3001\u30CD\u30C3\u30C8\u30EF\u30FC\u30AF slots $2\u3001$3\u3001$4$5\u3002",
    "performanceNoIdlePreload": "\u30A2\u30A4\u30C9\u30EB\u30D7\u30EA\u30ED\u30FC\u30C9\u306A\u3057",
    "performanceIdlePreload": "$1 \u5F8C\u306E\u30A2\u30A4\u30C9\u30EB \u30D7\u30EA\u30ED\u30FC\u30C9",
    "performanceNoSafetyScans": "\u5B89\u5168\u30B9\u30AD\u30E3\u30F3\u306F\u3042\u308A\u307E\u305B\u3093",
    "performanceSafetyScan": "\u30BB\u30FC\u30D5\u30C6\u30A3\u30B9\u30AD\u30E3\u30F3 $1",
    "performanceDiagnosticsOn": "\u3001\u8A3A\u65AD\u304C\u30AA\u30F3",
    "appsHubLabel": "\u30A2\u30D7\u30EA",
    "appsHubTitle": "\u30DF\u30EB\u30A8\u30C3\u30AF\u30B9\u30C7\u30A3\u30A2\u30D7\u30EA",
    "appsHubDockSettings": "\u30C9\u30C3\u30AF\u306E\u8A2D\u5B9A",
    "appsHubMinimize": "\u6700\u5C0F\u5316\u3059\u308B",
    "appsHubMinimizeApps": "\u30A2\u30D7\u30EA\u3092\u6700\u5C0F\u5316\u3059\u308B",
    "appsHubLightStart": "\u30E9\u30A4\u30C8\u30B9\u30BF\u30FC\u30C8",
    "appsHubLightStartCopy": "\u30C7\u30D5\u30A9\u30EB\u30C8\u306E\u30A2\u30D7\u30EA \u30BB\u30C3\u30C8\u3068\u30EC\u30FC\u30EB \u30D4\u30F3\u3092\u9078\u629E\u3057\u307E\u3059\u3002\u5B9F\u884C\u6642\u306E\u30D1\u30D5\u30A9\u30FC\u30DE\u30F3\u30B9\u306F\u3001\u30D1\u30D5\u30A9\u30FC\u30DE\u30F3\u30B9\u8A2D\u5B9A\u306B\u3088\u3063\u3066\u5236\u5FA1\u3055\u308C\u307E\u3059\u3002",
    "appsHubKeepDefaults": "\u30C7\u30D5\u30A9\u30EB\u30C8\u3092\u7DAD\u6301\u3059\u308B",
    "appsHubSearchApps": "\u30A2\u30D7\u30EA\u3092\u691C\u7D22\u3059\u308B",
    "appsHubSearchPlaceholder": "\u540D\u524D\u3001\u30AB\u30C6\u30B4\u30EA\u3001\u30C7\u30FC\u30BF\u3001\u307E\u305F\u306F\u6A29\u9650\u3067\u691C\u7D22\u3057\u307E\u3059",
    "appsHubNoMatches": "\u305D\u306E\u691C\u7D22\u306B\u4E00\u81F4\u3059\u308B\u30A2\u30D7\u30EA\u306F\u3042\u308A\u307E\u305B\u3093\u3002",
    "appsHubSectionApps": "\u30A2\u30D7\u30EA",
    "appsHubSectionFeatures": "\u7279\u9577",
    "appsHubReorderHint": "\u30B9\u30BF\u30C3\u30AD\u30F3\u30B0\u512A\u5148\u5EA6\u3092\u5909\u66F4\u3059\u308B\u305F\u3081\u306E\u518D\u6CE8\u6587",
    "appsHubLiteApps": "\u30E9\u30A4\u30C8\u30A2\u30D7\u30EA",
    "appsHubBalancedApps": "\u30D0\u30E9\u30F3\u30B9\u306E\u53D6\u308C\u305F\u30A2\u30D7\u30EA",
    "appsHubAllApps": "\u3059\u3079\u3066\u306E\u30A2\u30D7\u30EA",
    "appsHubSetup": "\u30BB\u30C3\u30C8\u30A2\u30C3\u30D7",
    "appsHubSetupDetail": "\u5B9F\u884C\u6642\u306E\u30D1\u30D5\u30A9\u30FC\u30DE\u30F3\u30B9\u3092\u5909\u66F4\u305B\u305A\u306B\u3001\u30A2\u30D7\u30EA\u306E\u6709\u52B9\u5316\u3068\u30C7\u30D5\u30A9\u30EB\u30C8\u306E\u30EC\u30FC\u30EB \u30D4\u30F3\u3092\u518D\u9069\u7528\u3057\u307E\u3059\u3002",
    "appsHubRuntimeTitle": "\u30E9\u30F3\u30BF\u30A4\u30E0: $1",
    "appsHubRuntimeMeta": "$1 \u6709\u52B9 | $2 \u56FA\u5B9A | $3 \u8AAD\u307F\u8FBC\u307F\u6E08\u307F | $4 \u8AAD\u307F\u8FBC\u307F\u4E2D$5",
    "appsHubRuntimeFailed": "| $1 \u304C\u5931\u6557\u3057\u307E\u3057\u305F",
    "appsHubAddApps": "\u30A2\u30D7\u30EA\u306E\u8FFD\u52A0",
    "appsHubOpenTitle": "milXdy\u30A2\u30D7\u30EA\u30CF\u30D6\u3092\u958B\u304F",
    "appsHubResetWindows": "\u30A2\u30D7\u30EA\u306E\u4F4D\u7F6E\u3092\u30EA\u30BB\u30C3\u30C8\u3059\u308B",
    "appsHubResetWindowsTitle": "\u4FDD\u5B58\u3055\u308C\u305F\u30AA\u30FC\u30D0\u30FC\u30EC\u30A4 \u30A2\u30D7\u30EA\u306E\u30A6\u30A3\u30F3\u30C9\u30A6\u914D\u7F6E\u3092\u30EA\u30BB\u30C3\u30C8\u3059\u308B",
    "appsHubHideAll": "\u3059\u3079\u3066\u96A0\u3059",
    "appsHubHideAllTitle": "\u958B\u3044\u3066\u3044\u308BmilXdy\u30A2\u30D7\u30EA\u3092\u3059\u3079\u3066\u975E\u8868\u793A\u306B\u3059\u308B",
    "appsHubDragReorder": "\u30C9\u30E9\u30C3\u30B0\u3057\u3066\u30A2\u30D7\u30EA\u306E\u30B9\u30BF\u30C3\u30AF\u3092\u4E26\u3079\u66FF\u3048\u307E\u3059",
    "appsHubExpand": "\u62E1\u5927\u3059\u308B",
    "appsHubCollapse": "\u5D29\u58CA\u3059\u308B",
    "appsHubUnavailableBuild": "\u3053\u306E\u30D3\u30EB\u30C9\u3067\u306F\u4F7F\u7528\u3067\u304D\u307E\u305B\u3093",
    "appsHubOn": "\u30AA\u30F3",
    "appsHubOff": "\u30AA\u30D5",
    "appsHubUnpin": "\u56FA\u5B9A\u3092\u89E3\u9664\u3059\u308B",
    "appsHubPin": "\u30D4\u30F3",
    "appsHubOpen": "\u958B\u304F",
    "appsHubReset": "\u30EA\u30BB\u30C3\u30C8",
    "appsHubResetSettings": "\u30A2\u30D7\u30EA\u306E\u8A2D\u5B9A\u3092\u30EA\u30BB\u30C3\u30C8\u3059\u308B",
    "appsHubUnavailable": "\u5229\u7528\u4E0D\u53EF",
    "appsHubUnavailableAria": "$1 \u306F\u3053\u306E\u30D3\u30EB\u30C9\u3067\u306F\u4F7F\u7528\u3067\u304D\u307E\u305B\u3093",
    "appsHubCannotEnable": "\u3053\u306E\u30A2\u30D7\u30EA\u306F\u73FE\u5728\u6709\u52B9\u306B\u3067\u304D\u307E\u305B\u3093\u3002",
    "appsHubAlwaysOn": "\u5E38\u6642\u30AA\u30F3",
    "appsHubAlwaysOnAria": "$1 \u306F\u5E38\u306B\u30AA\u30F3\u3067\u3059",
    "appsHubCoreFeature": "\u30B3\u30A2\u6A5F\u80FD",
    "appsHubDisableAria": "$1 \u3092\u7121\u52B9\u5316",
    "appsHubEnableAria": "$1 \u3092\u6709\u52B9\u5316",
    "appsHubDisableDetail": "\u30AF\u30EA\u30C3\u30AF\u3057\u3066\u3053\u306E\u30A2\u30D7\u30EA\u3092\u7121\u52B9\u306B\u3057\u307E\u3059\u3002",
    "appsHubEnableDetail": "\u30AF\u30EA\u30C3\u30AF\u3057\u3066\u3053\u306E\u30A2\u30D7\u30EA\u3092\u6709\u52B9\u306B\u3057\u307E\u3059\u3002",
    "appsHubNotDeclared": "\u5BA3\u8A00\u3055\u308C\u3066\u3044\u306A\u3044\u3002",
    "appsHubPerformanceDetail": "$1 \u3092\u8D77\u52D5\u3057\u307E\u3059\u3002\u30B5\u30FC\u30D5\u30A7\u30B9\u3054\u3068\u306B $2;\u30CD\u30C3\u30C8\u30EF\u30FC\u30AF$3;\u30EF\u30FC\u30AB\u30FC $4; DOM $5\u3002",
    "appsHubCostNote": "\u30B3\u30B9\u30C8 $1/$2",
    "appsHubRuntimeState": "\u72B6\u614B:$1",
    "appsHubRuntimeLoad": "\u30ED\u30FC\u30C9:$1",
    "appsHubRuntimeCost": "\u30B3\u30B9\u30C8:$1/$2",
    "appsHubRuntimeDefer": "\u5EF6\u671F:$1",
    "visualAppliedPreset": "$1 \u30D7\u30EA\u30BB\u30C3\u30C8\u3092\u9069\u7528\u3057\u307E\u3057\u305F\u3002",
    "visualDeletedTheme": "\u300C$1\u300D\u3092\u524A\u9664\u3057\u307E\u3057\u305F\u3002",
    "visualSavedAndApplied": "\u300C$1\u300D\u3092\u4FDD\u5B58\u3057\u3066\u9069\u7528\u3057\u307E\u3057\u305F\u3002",
    "wikiSearchingFor": "\u300C$1\u300D\u3092\u691C\u7D22\u3057\u3066\u3044\u307E\u3059...",
    "wikiSearchWords": "$1 ($2 \u30EF\u30FC\u30C9)",
    "updateOpenedAsset": "$1\u3092\u30AA\u30FC\u30D7\u30F3\u3057\u307E\u3057\u305F\u3002",
    "updateOpenedAssetConfirm": "$1\u3092\u30AA\u30FC\u30D7\u30F3\u3057\u307E\u3057\u305F\u3002\u30D5\u30A1\u30A4\u30EB\u3092\u7F6E\u304D\u63DB\u3048\u308B\u524D\u306B\u3001\u3053\u306E\u30D3\u30EB\u30C9\u3068\u4E00\u81F4\u3059\u308B\u3053\u3068\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002",
    "updateInstalledVersion": "v$1 \u3092\u30A4\u30F3\u30B9\u30C8\u30FC\u30EB\u3057\u307E\u3057\u305F\u3002",
    "updateAvailableVersion": "\u5229\u7528\u53EF\u80FD\u306A\u30A2\u30C3\u30D7\u30C7\u30FC\u30C8: v$1",
    "updateAssetDetail": "v$1 \u3092\u30A4\u30F3\u30B9\u30C8\u30FC\u30EB\u3057\u307E\u3057\u305F\u3002 $2 \u3092\u30C0\u30A6\u30F3\u30ED\u30FC\u30C9\u3057\u3001\u540C\u3058\u30D5\u30A9\u30EB\u30C0\u30FC\u5185\u306E\u30D5\u30A1\u30A4\u30EB\u3092\u7F6E\u304D\u63DB\u3048\u3066\u304B\u3089\u3001\u30EA\u30ED\u30FC\u30C9\u3057\u3066\u8A2D\u5B9A\u3068\u7D71\u8A08\u3092\u4FDD\u6301\u3057\u307E\u3059\u3002",
    "updateExpectedDetail": "v$1 \u3092\u30A4\u30F3\u30B9\u30C8\u30FC\u30EB\u3057\u307E\u3057\u305F\u3002 $2 \u304C\u4E88\u60F3\u3055\u308C\u307E\u3059\u3002\u30C0\u30A6\u30F3\u30ED\u30FC\u30C9\u304C\u4E00\u81F4\u3057\u306A\u3044\u5834\u5408\u306F\u3001\u30EA\u30EA\u30FC\u30B9 \u30DA\u30FC\u30B8\u3092\u958B\u304D\u307E\u3059\u3002",
    "updateErrorDetail": "$1\u3002 v$2 \u3092\u30A4\u30F3\u30B9\u30C8\u30FC\u30EB\u3057\u307E\u3057\u305F\u3002",
    "updateCurrentDetail": "v$1 \u3092\u30A4\u30F3\u30B9\u30C8\u30FC\u30EB\u3057\u307E\u3057\u305F\u3002\u6700\u5F8C\u306B\u30C1\u30A7\u30C3\u30AF\u3057\u305F\u306E\u306F$2\u3067\u3059\u3002",
    "statusActiveQueued": "$1 \u304C\u30A2\u30AF\u30C6\u30A3\u30D6 / $2 \u304C\u30AD\u30E5\u30FC\u306B\u767B\u9332\u3055\u308C\u3066\u3044\u307E\u3059",
    "benchmarkMaxVsModerate": "\u6700\u5927\u306F $1 \u5BFE\u4E2D\u7A0B\u5EA6\u3067\u3059\u3002",
    "benchmarkSampling": "$1 \u306E\u30B5\u30F3\u30D7\u30EA\u30F3\u30B0 - X \u30BF\u30D6\u3092\u8868\u793A\u3057\u305F\u307E\u307E\u306B\u3057\u3001\u5B8C\u4E86\u3059\u308B\u307E\u3067\u30D5\u30A3\u30FC\u30C9\u3092\u30B9\u30AF\u30ED\u30FC\u30EB\u3057\u307E\u3059...",
    "benchmarkRecordedVerdict": "$1\u3092\u8A18\u9332\u3057\u307E\u3057\u305F\u3002\u6700\u5927\u306F $2 \u5BFE\u4E2D\u7A0B\u5EA6\u3067\u3059\u3002",
    "benchmarkRecorded": "\u8A18\u9332\u3055\u308C\u305F $1: $2 fps \u5E73\u5747\u3001\u6700\u60AA\u306E\u30D5\u30EC\u30FC\u30E0 \u30AE\u30E3\u30C3\u30D7 $3 ms\u3001$4 \u306E\u9577\u3044\u30BF\u30B9\u30AF\u3002",
    "benchmarkVerdictIntroduced": "$1 \u306E\u5C0E\u5165 \u3053\u308C\u307E\u3067\u306B\u306A\u304B\u3063\u305F\u30E2\u30C7\u30EC\u30FC\u30C8 - 2 \u500D\u4EE5\u4E0A",
    "benchmarkVerdictOver2x": "$1x \u60AA\u3044 ($2) - 2 \u500D\u4EE5\u4E0A",
    "benchmarkVerdictWorse": "$1x \u60AA\u3044 ($2)",
    "reportLlmPromptCopied": "LLM \u30D7\u30ED\u30F3\u30D7\u30C8\u304C\u30B3\u30D4\u30FC\u3055\u308C\u307E\u3057\u305F\u3002\u3053\u308C\u3092\u30C1\u30E3\u30C3\u30C8 \u30A6\u30A3\u30F3\u30C9\u30A6\u306B\u8CBC\u308A\u4ED8\u3051\u3001\u30EC\u30DD\u30FC\u30C8\u306E\u6E96\u5099\u304C\u3067\u304D\u305F\u3089\u3001\u958B\u3044\u305F $1 \u3092\u4F7F\u7528\u3057\u307E\u3059\u3002",
    "reportNotificationPromptCopied": "\u3053\u308C\u3092 LLM \u30C1\u30E3\u30C3\u30C8\u306B\u8CBC\u308A\u4ED8\u3051\u3001\u8CEA\u554F\u306B\u7B54\u3048\u3001\u958B\u3044\u305F $1 \u3092\u6700\u7D42\u7684\u306A\u30D0\u30B0 \u30EC\u30DD\u30FC\u30C8\u306B\u4F7F\u7528\u3057\u307E\u3059\u3002",
    "beetolLoginActive": "\u30ED\u30B0\u30A4\u30F3 active$1",
    "beetolLastPoke": "\u6700\u5F8C\u306E\u30DD\u30FC\u30AF: $1 ($2)",
    "beetolTarget": "\u30BF\u30FC\u30B2\u30C3\u30C8: $1",
    "beetolError": "\u30A8\u30E9\u30FC: $1"
  };
  var ES_EXACT_TEXT = {
    "Feature settings": "Configuraci\xF3n de funciones",
    "Appearance": "Apariencia",
    "Performance": "Rendimiento",
    "Runtime status": "Estado de tiempo de ejecuci\xF3n",
    "Privacy and diagnostics": "Privacidad y diagn\xF3stico",
    "Reskin": "Reskin",
    "Loaded apps": "Aplicaciones cargadas",
    "Heavy apps": "Aplicaciones pesadas",
    "Worker-heavy": "Trabajo pesado",
    "Network apps": "Aplicaciones de red",
    "Mode": "Modo",
    "Maxxer matches": "Partidos Maxxer",
    "Avatars checked": "Avatares marcados",
    "Cache hits": "Visitas de cach\xE9",
    "Scanner emitted": "Esc\xE1ner emitido",
    "Scanner flush": "Esc\xE1ner al ras",
    "Detection queue": "Cola de detecci\xF3n",
    "Wiki links": "Enlaces wiki",
    "Fast": "R\xE1pido",
    "Balanced": "equilibrado",
    "Full": "completo",
    "Developer": "Desarrollador",
    "Custom": "personalizado",
    "New": "Nuevo",
    "Apply": "Aplicar",
    "Applied": "Aplicado",
    "Save as": "Guardar como",
    "Delete theme": "Eliminar tema",
    "Export": "Exportar",
    "Import": "Importar",
    "Copy string": "Copiar cadena",
    "Paste string": "Pegar cadena",
    "Remove": "Quitar",
    "Close": "Cerrar",
    "Speed": "Velocidad",
    "Volume": "Volumen",
    "Light": "Luz",
    "Dark": "oscuro",
    "System": "Sistema",
    "Off": "Apagado",
    "Red": "rojo",
    "Green": "Verde",
    "Gold": "oro",
    "Blue": "azul",
    "Purple": "P\xFArpura",
    "Gray": "gris",
    "None": "Ninguno",
    "Left": "Izquierda",
    "Right": "Derecha",
    "Dock": "Muelle",
    "Done": "hecho",
    "Reorder": "Reordenar",
    "Reset order": "Restablecer orden",
    "No rail apps pinned.": "No hay aplicaciones ferroviarias fijadas.",
    "Apps": "Aplicaciones",
    "Features": "Caracter\xEDsticas",
    "Does": "hace",
    "Loads": "Cargas",
    "Data": "Datos",
    "Permissions": "Permisos",
    "Storage": "Almacenamiento",
    "Build": "construir",
    "Included in this build.": "Incluido en esta construcci\xF3n.",
    "Unavailable in this build.": "No disponible en esta compilaci\xF3n.",
    "Rail app": "Aplicaci\xF3n ferroviaria",
    "No rail": "Sin carril",
    "Please change your performance settings to enable": "Cambie su configuraci\xF3n de rendimiento para habilitar",
    "appearance": "apariencia",
    "reading": "leyendo",
    "social": "sociales",
    "media": "medios de comunicaci\xF3n",
    "game": "juego",
    "app": "aplicaci\xF3n",
    "cheap": "barato",
    "moderate": "moderado",
    "heavy": "pesado",
    "none": "ninguno",
    "batched": "por lotes",
    "eager": "ansioso",
    "optional": "opcional",
    "small": "peque\xF1o",
    "large": "grande",
    "local only": "solo local",
    "remote api": "API remota",
    "browser session": "sesi\xF3n del navegador",
    "local files": "archivos locales",
    "app:unavailable": "aplicaci\xF3n: no disponible",
    "app:available": "aplicaci\xF3n: disponible",
    "state:pending": "estado:pendiente",
    "rail:pinned": "carril: fijado",
    "rail:hidden": "carril: oculto",
    "pending": "pendiente",
    "loaded": "cargado",
    "loading": "cargando",
    "failed": "fall\xF3",
    "surface:pending": "superficie:pendiente",
    "import:loading": "importar: cargando",
    "import:loaded": "importar: cargado",
    "startup": "puesta en marcha",
    "surface": "superficie",
    "idle": "inactivo",
    "dockOpen": "muelleAbierto",
    "userAction": "acci\xF3n de usuario",
    "Wiki Links": "Enlaces Wiki",
    "Inline wiki references, previews, and article drafts.": "Referencias wiki en l\xEDnea, vistas previas y borradores de art\xEDculos.",
    "Wiki behavior": "Comportamiento wiki",
    "Linking": "Vinculaci\xF3n",
    "Auto-link Remilia concepts": "Conceptos de Remilia de enlace autom\xE1tico",
    "Turn recognized terms in posts into wiki links.": "Convierta los t\xE9rminos reconocidos en publicaciones en enlaces wiki.",
    "Hover previews": "Vistas previas al pasar el mouse",
    "Load wiki summaries only when a link is hovered.": "Cargue res\xFAmenes wiki solo cuando se coloque el cursor sobre un enlace.",
    "Wiki browser follows dark mode": "El navegador Wiki sigue el modo oscuro",
    "Use a dark Remilia Wiki page theme inside the sidebar when milXdy is dark.": "Utilice un tema oscuro de la p\xE1gina Wiki de Remilia dentro de la barra lateral cuando milXdy est\xE9 oscuro.",
    "Matcher diagnostics": "Diagn\xF3stico de comparaci\xF3n",
    "Show extra matching details while testing.": "Muestre detalles de coincidencia adicionales durante la prueba.",
    "Wiki limits and appearance": "L\xEDmites y apariencia de Wiki",
    "Limits and Style": "L\xEDmites y estilo",
    "Limit links per post": "Limitar enlaces por publicaci\xF3n",
    "Enable max links per post": "Habilitar enlaces m\xE1ximos por publicaci\xF3n",
    "Low-confidence link limit": "L\xEDmite de enlaces de baja confianza",
    "Link accent color": "Color de acento del enlace",
    "Wiki article workflow": "Flujo de trabajo del art\xEDculo wiki",
    "Article Workflow": "Flujo de trabajo del art\xEDculo",
    "Grok draft mode": "Modo borrador grok",
    "Quick draft": "borrador r\xE1pido",
    "Guided research": "Investigaci\xF3n guiada",
    "Saved Link Ideas": "Ideas de enlaces guardados",
    "AI helper": "ayudante de IA",
    "Template": "Plantilla",
    "Right-click posts or profiles on X to save wiki candidates and open prefilled article flows.": "Haga clic con el bot\xF3n derecho en publicaciones o perfiles en X para guardar candidatos de wiki y abrir flujos de art\xEDculos precargados.",
    "No saved entries.": "No hay entradas guardadas.",
    "Saved": "Guardado",
    "New page": "Nueva pagina",
    "Hide search": "Ocultar b\xFAsqueda",
    "Add to page": "A\xF1adir a la p\xE1gina",
    "No matching pages found.": "No se encontraron p\xE1ginas coincidentes.",
    "Add section": "Agregar secci\xF3n",
    "Downloaded remilia-wiki-article-writer.zip.": "Descargado remilia-wiki-article-writer.zip.",
    "Downloaded again.": "Descargado de nuevo.",
    "Finding the latest Wikitool release...": "Buscando la \xFAltima versi\xF3n de Wikitool...",
    "Opened the matching Wikitool release asset.": "Abri\xF3 el recurso de versi\xF3n correspondiente de Wikitool.",
    "Opened the Wikitool release page.": "Abri\xF3 la p\xE1gina de lanzamiento de Wikitool.",
    "Prompt copied.": "Mensaje copiado.",
    "Copy failed. You can still use the downloaded skill zip.": "La copia fall\xF3. A\xFAn puedes usar el archivo zip de habilidad descargado.",
    "AI article helper": "Ayudante de art\xEDculos de IA",
    "Give the downloaded zip to your AI assistant. If it cannot read zip files, unzip it and upload or paste": "Entregue el zip descargado a su asistente de IA. Si no puede leer archivos zip, descompr\xEDmalo y c\xE1rguelo o p\xE9guelo",
    "plus the files in": "adem\xE1s de los archivos en",
    "For the strongest workflow, download Remilia Wikitool too. It gives capable local agents wiki search, article-start briefs, linting, review, and guarded sync commands.": "Para obtener el flujo de trabajo m\xE1s s\xF3lido, descargue tambi\xE9n Remilia Wikitool. Ofrece a los agentes locales capaces b\xFAsqueda en wiki, res\xFAmenes de inicio de art\xEDculos, linting, revisi\xF3n y comandos de sincronizaci\xF3n protegida.",
    "Download again": "Descargar de nuevo",
    "Download Wikitool": "Descargar Wikitool",
    "Release page": "P\xE1gina de lanzamiento",
    "Copy prompt": "Copiar mensaje",
    "Audio": "Audio",
    "Read-aloud playback, voice, and interaction sounds.": "Reproducci\xF3n de lectura en voz alta, voz y sonidos de interacci\xF3n.",
    "Audio quick controls": "Controles r\xE1pidos de audio",
    "Most Used": "M\xE1s utilizado",
    "Show read-aloud controls": "Mostrar controles de lectura en voz alta",
    "Add playback buttons to posts.": "Agregue botones de reproducci\xF3n a las publicaciones.",
    "Autoplay next post": "Reproducir autom\xE1ticamente la siguiente publicaci\xF3n",
    "Continue automatically after a post finishes.": "Continuar autom\xE1ticamente despu\xE9s de que finalice una publicaci\xF3n.",
    "Interaction sounds": "Sonidos de interacci\xF3n",
    "Interaction Sounds": "Sonidos de interacci\xF3n",
    "Milady Maxxer sounds": "Suena Milady Maxxer",
    "Play sounds for Milady Maxxer interactions.": "Reproduzca sonidos para las interacciones de Milady Maxxer.",
    "RemiStats sounds": "Sonidos de RemiStats",
    "Play sound effects for RemiStats actions and pokes.": "Reproduzca efectos de sonido para acciones y golpes de RemiStats.",
    "RemiStats sound volume": "Volumen de sonido de RemiStats",
    "RemiChat sounds": "sonidos de remichat",
    "Play sound effects for sidebar chat events.": "Reproduzca efectos de sonido para eventos de chat de la barra lateral.",
    "RemiChat sound volume": "Volumen de sonido de RemiChat",
    "RemiChat send sound": "RemiChat env\xEDa sonido",
    "Play a cue when you send a sidebar message.": "Reproduce una se\xF1al cuando env\xEDas un mensaje de la barra lateral.",
    "RemiChat react sound": "Sonido de reacci\xF3n de RemiChat",
    "Play a cue when you react to a message.": "Reproduzca una se\xF1al cuando reaccione a un mensaje.",
    "RemiChat reaction alert": "Alerta de reacci\xF3n de RemiChat",
    "Play a cue when someone reacts to your message.": "Reproduzca una se\xF1al cuando alguien reaccione a su mensaje.",
    "RemiChat new message sound": "Sonido de mensaje nuevo de RemiChat",
    "Play a cue when a new message arrives.": "Reproduzca una se\xF1al cuando llegue un nuevo mensaje.",
    "RemiChat poke sound": "Sonido de empuje de RemiChat",
    "Play the poke cue when you poke from sidebar chat.": "Reproduce la se\xF1al de empuje cuando empujas desde el chat de la barra lateral.",
    "Post sound": "publicar sonido",
    "Play the post-send cue.": "Reproduzca la se\xF1al posterior al env\xEDo.",
    "Sidebar click sound": "Sonido de clic en la barra lateral",
    "Play a small pop on left navigation.": "Reproduzca un peque\xF1o pop en la navegaci\xF3n izquierda.",
    "Show-new-posts sound": "Sonido de mostrar nuevas publicaciones",
    "Play a click cue on feed refresh bars.": "Reproduzca una se\xF1al de clic en las barras de actualizaci\xF3n del feed.",
    "Read aloud voice": "Leer en voz alta",
    "Read Aloud Voice": "Leer en voz alta",
    "Auto-select voice": "Seleccionar voz autom\xE1ticamente",
    "Choose a suitable installed voice automatically.": "Elija autom\xE1ticamente una voz instalada adecuada.",
    "Specific voice URI": "URI de voz espec\xEDfica",
    "System default": "Valor predeterminado del sistema",
    "Text-to-speech engine": "Motor de texto a voz",
    "Browser Web Speech": "Discurso web del navegador",
    "Custom HTTP endpoint": "Punto final HTTP personalizado",
    "Custom TTS endpoint": "Punto final TTS personalizado",
    "Custom timing source": "Fuente de sincronizaci\xF3n personalizada",
    "Endpoint word boundaries": "L\xEDmites de palabras de punto final",
    "Audio only": "S\xF3lo audio",
    "Read aloud playback": "Leer reproducci\xF3n en voz alta",
    "Read Aloud Playback": "Leer en voz alta la reproducci\xF3n",
    "Autoplay source": "Fuente de reproducci\xF3n autom\xE1tica",
    "Visible posts": "Publicaciones visibles",
    "Autoscroll timeline": "L\xEDnea de tiempo de desplazamiento autom\xE1tico",
    "Skip promoted posts": "Saltar publicaciones promocionadas",
    "Avoid reading ads.": "Evite leer anuncios.",
    "Completion sound": "Sonido de finalizaci\xF3n",
    "Play a short cue after each post.": "Toque una breve se\xF1al despu\xE9s de cada publicaci\xF3n.",
    "Read aloud content": "Leer contenido en voz alta",
    "Read Aloud Content": "Leer contenido en voz alta",
    "Read quoted posts": "Leer publicaciones citadas",
    "Include quote-post text in playback.": "Incluya texto de cita y publicaci\xF3n en la reproducci\xF3n.",
    "Fetch hidden quote text": "Obtener texto de cotizaci\xF3n oculto",
    "Retrieve quote content when X hides it.": "Recuperar el contenido de la cita cuando X lo oculta.",
    "Fetched quote display": "Visualizaci\xF3n de cotizaci\xF3n recuperada",
    "Scroll into view": "Desplazarse a la vista",
    "Expand inline": "Expandir en l\xEDnea",
    "Keep hidden": "Mantener oculto",
    "Read hyperlinks": "Leer hiperv\xEDnculos",
    "Include link text and URLs.": "Incluya el texto del enlace y las URL.",
    "Read image alt text": "Leer texto alternativo de la imagen",
    "Use alt text when it is available.": "Utilice texto alternativo cuando est\xE9 disponible.",
    "OCR images during playback": "Im\xE1genes OCR durante la reproducci\xF3n",
    "Scan images only after playback starts.": "Escanee im\xE1genes s\xF3lo despu\xE9s de que comience la reproducci\xF3n.",
    "Read link cards": "Leer tarjetas de enlace",
    "Include preview titles and descriptions.": "Incluya t\xEDtulos y descripciones de vista previa.",
    "Expand truncated posts": "Ampliar publicaciones truncadas",
    'Open "show more" before reading.': 'Abra "mostrar m\xE1s" antes de leer.',
    "Read aloud interface": "Interfaz de lectura en voz alta",
    "Read Aloud Interface": "Interfaz de lectura en voz alta",
    "Highlight active post": "Resaltar publicaci\xF3n activa",
    "Mark the post currently being read.": "Marca la publicaci\xF3n que se est\xE1 leyendo actualmente.",
    "Text highlight style": "Estilo de resaltado de texto",
    "Smooth progress": "Progreso fluido",
    "Word by word": "Palabra por palabra",
    "Floating player position": "Posici\xF3n de jugador flotante",
    "Top right": "Arriba a la derecha",
    "Top left": "Arriba a la izquierda",
    "Bottom right": "Abajo a la derecha",
    "Bottom left": "Abajo a la izquierda",
    "Read button placement": "Leer ubicaci\xF3n del bot\xF3n",
    "Auto": "Autom\xE1tico",
    "Post action row": "Fila posterior a la acci\xF3n",
    "Top of post": "Parte superior de la publicaci\xF3n",
    "Read handles instead of names": "Leer identificadores en lugar de nombres",
    "Use @handles for author names.": "Utilice @handles para los nombres de los autores.",
    "Read aloud keyboard shortcuts": "Leer en voz alta atajos de teclado",
    "Keyboard Shortcuts": "Atajos de teclado",
    "Next post": "Siguiente publicaci\xF3n",
    "Previous post": "Publicaci\xF3n anterior",
    "Next chunk": "Siguiente trozo",
    "Previous chunk": "fragmento anterior",
    "Skip OCR": "Saltar OCR",
    "Play or pause": "Reproducir o pausar",
    "RemiStats badges, poke actions, sounds, and Beetol access.": "Insignias de RemiStats, acciones de empuje, sonidos y acceso a Beetol.",
    "RemiNet badges": "Insignias RemNet",
    "Badges": "Insignias",
    "Show RemiStats badges": "Mostrar insignias de RemiStats",
    "Display score badges from the RemiStats API.": "Muestra insignias de puntuaci\xF3n de la API de RemiStats.",
    "Badge detail tooltips": "Informaci\xF3n sobre herramientas de detalles de la insignia",
    "Show RemiStats details on hover.": "Mostrar detalles de RemiStats al pasar el mouse.",
    "Poke users when liking": "Empuja a los usuarios cuando les guste",
    "When you click X's Like button on a tweet, also poke that user on RemiliaNET.": "Cuando haces clic en el bot\xF3n Me gusta de X en un tweet, tambi\xE9n introduce a ese usuario en RemiliaNET.",
    "Like tweets when poking": "Me gusta los tweets al pinchar",
    "After a successful tweet poke, also click X's Like button for that tweet.": "Despu\xE9s de un tweet exitoso, tambi\xE9n haga clic en el bot\xF3n Me gusta de la X para ese tweet.",
    "Show Beetol hunt panel": "Mostrar panel de b\xFAsqueda de Beetol",
    "Mount the Beetol hover panel on X/Twitter. This login also powers RemiStats pokes.": "Monte el panel flotante Beetol en X/Twitter. Este inicio de sesi\xF3n tambi\xE9n impulsa los ataques de RemiStats.",
    "Show RemiliaNET chat on X home": "Mostrar el chat de RemiliaNET en X home",
    "Mount global chat in X's right sidebar when the home timeline is open.": "Monte el chat global en la barra lateral derecha de X cuando la l\xEDnea de tiempo de inicio est\xE9 abierta.",
    "Checking session...": "Sesi\xF3n de comprobaci\xF3n...",
    "Sign in on remilia.net, then retry the browser session to use Beetol hunts and RemiStats pokes.": "Inicie sesi\xF3n en remilia.net, luego vuelva a intentar la sesi\xF3n del navegador para utilizar las b\xFAsquedas de Beetol y los toques de RemiStats.",
    "Log out": "Cerrar sesi\xF3n",
    "Open RemiliaNET": "Abrir RemiliaNET",
    "Retry session": "Reintentar sesi\xF3n",
    "Panel color": "Color del panel",
    "Panel theme": "Tema del panel",
    "Match settings": "Configuraci\xF3n del partido",
    "External RemiNet resources": "Recursos externos de RemiNet",
    "Original RemiStats repository": "Repositorio original de RemiStats",
    "Original Beetol Game page": "P\xE1gina original del juego Beetol",
    "Visual treatment, presets, Milady Maxxer settings, and handle lists.": "Tratamiento visual, ajustes preestablecidos, configuraciones de Milady Maxxer y listas de manejo.",
    "Search appearance settings": "Configuraci\xF3n de apariencia de b\xFAsqueda",
    "Search fonts, PFPs, RemiStats, Maxxer...": "Fuentes de b\xFAsqueda, PFPs, RemiStats, Maxxer...",
    "Visual presets": "Ajustes preestablecidos visuales",
    "Presets": "Preajustes",
    "Visual profile presets": "Ajustes preestablecidos de perfil visual",
    "Remilia client": "cliente remilia",
    "Medium": "Medio",
    "X and Milady": "X y Milady",
    "Minimal": "m\xEDnimo",
    "Mostly X": "Mayormente X",
    "Named theme": "Tema nombrado",
    "Custom visual theme": "Tema visual personalizado",
    "Custom Theme": "Tema personalizado",
    "Saved theme": "Tema guardado",
    "Theme Base": "Base tem\xE1tica",
    "Theme name": "Nombre del tema",
    "My theme": "mi tema",
    "Base profile": "perfil b\xE1sico",
    "Tweet font": "fuente del tuit",
    "X readable": "X legible",
    "Chrome font": "fuente cromada",
    "Layout and Shape": "Dise\xF1o y forma",
    "PFP shape": "Forma PFP",
    "Rounded square": "cuadrado redondeado",
    "Square": "cuadrado",
    "Circle": "circulo",
    "Poke placement": "Colocaci\xF3n de empuje",
    "Action row": "Fila de acci\xF3n",
    "Top metadata": "Metadatos principales",
    "App window style": "Estilo de ventana de la aplicaci\xF3n",
    "Classic bevel": "Bisel cl\xE1sico",
    "Max media height": "Altura m\xE1xima del material",
    "0 disables": "0 desactiva",
    "Green page fade": "Desvanecimiento de la p\xE1gina verde",
    "Fixed Remilia wash behind X.": "Se corrigi\xF3 el lavado de Remilia detr\xE1s de X.",
    "Square media": "medios cuadrados",
    "Remove rounding on images, videos, and quote cards.": "Elimine el redondeo de im\xE1genes, v\xEDdeos y tarjetas de citas.",
    "Quote/media gap": "Brecha de cotizaci\xF3n/medios",
    "Keep whitespace between media and quoted posts.": "Mantenga espacios en blanco entre los medios y las publicaciones citadas.",
    "App shadows": "Sombras de aplicaciones",
    "Show drop shadows under milXdy app windows.": "Muestra sombras debajo de las ventanas de la aplicaci\xF3n milXdy.",
    "Unread notification tint": "Tono de notificaci\xF3n no le\xEDdo",
    "Use the active palette for new notifications.": "Utilice la paleta activa para nuevas notificaciones.",
    "PFP surfaces": "Superficies PFP",
    "Feed PFPs": "Alimentar a las PFP",
    "Apply selected shape in timelines.": "Aplicar la forma seleccionada en l\xEDneas de tiempo.",
    "Notification PFPs": "PFP de notificaci\xF3n",
    "Apply selected shape in notifications.": "Aplicar la forma seleccionada en las notificaciones.",
    "Chat PFPs": "PFP de chat",
    "Apply selected shape in X chat tabs.": "Aplicar la forma seleccionada en X pesta\xF1as de chat.",
    "Buttons and Sounds": "Botones y sonidos",
    "Clickly post button": "Haga clic en el bot\xF3n de publicaci\xF3n",
    "Use a depressed button state.": "Utilice un estado de bot\xF3n presionado.",
    "Sidebar bevel": "Bisel de barra lateral",
    "Give left navigation buttons a raised edge.": "Dale a los botones de navegaci\xF3n izquierdos un borde elevado.",
    "Show-new-posts pill": "P\xEDldora mostrar nuevas publicaciones",
    "Style only the inner oval on feed refresh bars.": "Aplique estilo solo al \xF3valo interior en las barras de actualizaci\xF3n del feed.",
    "PNG Exporter": "Exportador de PNG",
    "Border palette": "paleta de borde",
    "Tweet images": "Tweet im\xE1genes",
    "Include attached media in PNG exports.": "Incluya medios adjuntos en las exportaciones PNG.",
    "Quoted text": "Texto citado",
    "Include quoted post text when available.": "Incluya el texto de la publicaci\xF3n citada cuando est\xE9 disponible.",
    "Quoted images": "Im\xE1genes citadas",
    "Include quoted post media when available.": "Incluya medios de publicaci\xF3n citados cuando est\xE9n disponibles.",
    "Shrink tall images": "Reducir im\xE1genes altas",
    "Keep vertical photos from occupying the full width.": "Evite que las fotograf\xEDas verticales ocupen todo el ancho.",
    "Date": "Fecha",
    "Show the tweet date instead of a link.": "Muestra la fecha del tweet en lugar de un enlace.",
    "Beetle stats": "Estad\xEDsticas del escarabajo",
    "Include beetles and social credit when RemiStats has them.": "Incluya escarabajos y cr\xE9dito social cuando RemiStats los tenga.",
    "Border": "frontera",
    "Draw the frame around the exported PNG card and media.": "Dibuja el marco alrededor de la tarjeta y el medio PNG exportados.",
    "RemiNet Surfaces": "Superficies RemiNet",
    "RemiStats backing box": "Caja de respaldo de RemiStats",
    "Put a grey frame behind stats and poke controls.": "Coloque un marco gris detr\xE1s de las estad\xEDsticas y presione los controles.",
    "Gold poke alerts": "Alertas de golpe de oro",
    'Show incoming "poked you!" flags with a shiny gold finish.': 'Mostrar entrante "\xA1te empuj\xF3!" Banderas con acabado dorado brillante.',
    "RemiNet chat overlay": "Superposici\xF3n de chat de RemiNet",
    "Mount global chat in X's right sidebar.": "Monta el chat global en la barra lateral derecha de X.",
    "Maxxer Visuals": "Im\xE1genes Maxxer",
    "Maxxer intensity": "Intensidad m\xE1xima",
    "Subtle": "sutil",
    "Marked rows": "Filas marcadas",
    "Raised cards": "cartas levantadas",
    "Maxxer barriers": "Barreras Maxxer",
    "Beveled": "biselado",
    "Disable Maxxer entirely": "Deshabilitar Maxxer por completo",
    "Stop Maxxer scanning, badges, sounds, and visual effects on X.": "Detenga el escaneo, las insignias, los sonidos y los efectos visuales de Maxxer en X.",
    "Disable self tracking": "Desactivar el seguimiento autom\xE1tico",
    "Style your own Milady posts without level tracking.": "Dise\xF1e sus propias publicaciones de Milady sin seguimiento de nivel.",
    "Maxxer shimmer": "brillo maxxer",
    "Animate the Milady sheen.": "Anima el brillo de Milady.",
    "RemiStats appearance": "Apariencia de RemiStats",
    "RemiStats and Poke": "RemiStats y Poke",
    "Show metric icons": "Mostrar iconos de m\xE9tricas",
    "Display icon buttons and badge metric icons.": "Mostrar botones de \xEDconos e \xEDconos de m\xE9tricas de insignias.",
    "Score group": "grupo de puntuaci\xF3n",
    "Show the star score metric.": "Muestra la m\xE9trica de puntuaci\xF3n de estrellas.",
    "Beetle group": "grupo escarabajo",
    "Show the beetle count metric.": "Muestre la m\xE9trica del recuento de escarabajos.",
    "Poke action": "acci\xF3n de empujar",
    "Show the remilia.net poke button.": "Muestra el bot\xF3n de empuje de remilia.net.",
    "Milady Maxxer display": "Pantalla Milady Maxxer",
    "Maxxer Behavior": "Comportamiento de Maxxer",
    "Milady Maxxer mode": "Modo Milady Maxxer",
    "Milady effects": "efectos milady",
    "Debug view": "Vista de depuraci\xF3n",
    "Level badge": "Insignia de nivel",
    "Show each account's Milady Maxxer level badge.": "Muestra la insignia de nivel Milady Maxxer de cada cuenta.",
    "Include RemiStats beetle users": "Incluir usuarios de escarabajo RemiStats",
    "Treat users with beetle stats as Milady Maxxer candidates.": "Trate a los usuarios con estad\xEDsticas de escarabajos como candidatos a Milady Maxxer.",
    "Milady/beetle stats only": "Solo estad\xEDsticas de Milady/escarabajo",
    "Hide timeline posts unless the author is detected as Milady or has RemiStats beetles.": "Ocultar publicaciones en la l\xEDnea de tiempo a menos que el autor sea detectado como Milady o tenga escarabajos RemiStats.",
    "Profile card style": "Estilo de tarjeta de perfil",
    "Full treatment": "Tratamiento completo",
    "Hide premium layer": "Ocultar capa premium",
    "Silver only": "S\xF3lo plata",
    "Milady Maxxer handle lists": "Listas de manejo de Milady Maxxer",
    "Handle Lists": "Listas de manejo",
    "Always-allowed handles": "Identificadores siempre permitidos",
    "Manual Milady handles": "Mangos manuales Milady",
    "one handle per line": "un identificador por l\xEDnea",
    "External Milady Maxxer resources": "Recursos externos de Milady Maxxer",
    "Original Miladymaxxer repository": "Repositorio original de Miladymaxxer",
    "Full appearance warning": "Advertencia de apariencia completa",
    "WARNING:": "ADVERTENCIA:",
    "milXdy is in beta. The Full appearance settings are unstable and very laggy. Use with caution.": "milXdy est\xE1 en versi\xF3n beta. La configuraci\xF3n de apariencia completa es inestable y muy lenta. \xDAselo con precauci\xF3n.",
    "I have infinite RAM": "tengo ram infinita",
    "im scared": "tengo miedo",
    "Finish RemiliaNET sign-in, then retry the session.": "Finalice el inicio de sesi\xF3n en RemiliaNET y luego vuelva a intentar la sesi\xF3n.",
    "Full setup canceled.": "Configuraci\xF3n completa cancelada.",
    "Applying full setup...": "Aplicando configuraci\xF3n completa...",
    "Full suite is on. Runtime performance stayed unchanged.": "La suite completa est\xE1 encendida. El rendimiento en tiempo de ejecuci\xF3n se mantuvo sin cambios.",
    "X is ready. The enabled rail apps will mount on refresh.": "X est\xE1 listo. Las aplicaciones ferroviarias habilitadas se montar\xE1n al actualizar.",
    "RemiStats icons are disabled": "Los iconos de RemiStats est\xE1n deshabilitados",
    "Unavailable": "No disponible",
    "Full appearance canceled.": "Aparici\xF3n completa cancelada.",
    "Saved Maxxer setting.": "Configuraci\xF3n guardada de Maxxer.",
    "Applied visual theme.": "Tema visual aplicado.",
    "Paste milXdy appearance string": "Pegar cadena de apariencia milXdy",
    "Select a saved custom theme to delete": "Seleccione un tema personalizado guardado para eliminar",
    "Delete selected custom theme": "Eliminar el tema personalizado seleccionado",
    "Select a saved custom theme to delete.": "Seleccione un tema personalizado guardado para eliminar.",
    "Theme was already removed.": "El tema ya fue eliminado.",
    "Exported theme file.": "Archivo de tema exportado.",
    "Copied share string.": "Cadena compartida copiada.",
    "Imported share string. Apply or save it.": "Cadena compartida importada. Aplicarlo o guardarlo.",
    "Import failed. The share string is invalid.": "La importaci\xF3n fall\xF3. La cadena compartida no es v\xE1lida.",
    "Imported theme. Apply or save it.": "Tema importado. Aplicarlo o guardarlo.",
    "Import failed. Use a milXdy visual theme JSON file.": "La importaci\xF3n fall\xF3. Utilice un archivo JSON de tema visual milXdy.",
    "No maximum": "Sin m\xE1ximo",
    "No release download is available yet. Try refresh first.": "A\xFAn no hay descarga de lanzamiento disponible. Intente actualizar primero.",
    "a release zip": "una cremallera de liberaci\xF3n",
    "Opened the release page.": "Abri\xF3 la p\xE1gina de lanzamiento.",
    "Update steps copied. Replace files in the same folder before using Reload.": "Se copiaron los pasos de actualizaci\xF3n. Reemplace los archivos en la misma carpeta antes de usar Recargar.",
    "Copy failed. Use the README update steps.": "La copia fall\xF3. Utilice los pasos de actualizaci\xF3n README.",
    "Choose an LLM first.": "Elija un LLM primero.",
    "Copy failed. Copy Steps first, then open your LLM manually.": "La copia fall\xF3. Copie los pasos primero, luego abra su LLM manualmente.",
    "Custom LLM URL was not set.": "No se configur\xF3 la URL de LLM personalizada.",
    "LLM prompt copied. Paste it into the opened chat if the site does not accept prefilled text.": "Mensaje de LLM copiado. P\xE9galo en el chat abierto si el sitio no acepta texto precargado.",
    "Reloading extension. Refresh X/Twitter tabs after it comes back.": "Recarga de extensi\xF3n. Actualiza las pesta\xF1as de X/Twitter despu\xE9s de que regresen.",
    "Checking for updates...": "Buscando actualizaciones...",
    "this build's profile archive": "archivo de perfil de esta compilaci\xF3n",
    "Update check failed": "Error en la comprobaci\xF3n de actualizaci\xF3n",
    "milXdy is up to date": "milXdy est\xE1 actualizado",
    "Custom LLM chat URL": "URL de chat de LLM personalizada",
    "recently": "recientemente",
    "Switch to the X/Twitter tab you want to measure, then start the benchmark.": "Cambie a la pesta\xF1a X/Twitter que desea medir y luego inicie la evaluaci\xF3n comparativa.",
    'Enable "Collect performance counters" above so results are saved for comparison.': 'Habilite "Recopilar contadores de rendimiento" arriba para que los resultados se guarden para comparar.',
    "A benchmark is already running on that tab - wait for it to finish.": "Ya se est\xE1 ejecutando una prueba comparativa en esa pesta\xF1a; espere a que finalice.",
    "No frames were sampled. Keep the X tab focused and scroll during the run, then retry.": "No se tomaron muestras de fotogramas. Mantenga la pesta\xF1a X enfocada y despl\xE1cese durante la ejecuci\xF3n, luego vuelva a intentarlo.",
    "Could not reach the X tab - reload it so the latest extension is loaded, then retry.": "No se pudo acceder a la pesta\xF1a X: vuelva a cargarla para que se cargue la \xFAltima extensi\xF3n y luego vuelva a intentarlo.",
    "Report copied to clipboard.": "Informe copiado al portapapeles.",
    "Copy failed. Select the report manually.": "La copia fall\xF3. Seleccione el informe manualmente.",
    "Avg FPS": "FPS promedio",
    "Worst frame gap": "Peor espacio entre cuadros",
    "Frames >50ms": "Fotogramas >50 ms",
    "Frames >100ms": "Fotogramas >100 ms",
    "Long tasks": "Tareas largas",
    "Worst long task": "La peor tarea larga",
    "Max vs Moderate": "M\xE1ximo vs moderado",
    "no worse than Moderate": "no peor que moderado",
    "Copy failed. Disable LLM assisted to open a prefilled report instead.": "La copia fall\xF3. Deshabilite LLM asistido para abrir un informe precargado.",
    "Opened GitHub issue form.": "Formulario de problema de GitHub abierto.",
    "Opened X reply composer.": "Se abri\xF3 el compositor de respuesta X.",
    "LLM prompt copied": "Mensaje de LLM copiado",
    " via browser session": "a trav\xE9s de la sesi\xF3n del navegador",
    "Not signed in": "No iniciado sesi\xF3n",
    "Click Log in on RemiliaNET, finish the site login flow, then click Retry session.": "Haga clic en Iniciar sesi\xF3n en RemiliaNET, finalice el flujo de inicio de sesi\xF3n del sitio y luego haga clic en Reintentar sesi\xF3n.",
    "Checking browser session...": "Comprobando la sesi\xF3n del navegador...",
    "Browser session detected.": "Sesi\xF3n de navegador detectada.",
    "No browser session detected. Complete RemiliaNET SSO first.": "No se detect\xF3 ninguna sesi\xF3n del navegador. Primero complete el SSO de RemiliaNET.",
    "Disconnected from milXdy. Your RemiliaNET website session may still be active.": "Desconectado de milXdy. Es posible que su sesi\xF3n en el sitio web de RemiliaNET a\xFAn est\xE9 activa.",
    "unknown": "desconocido",
    "ok": "bien",
    "Root Visual Enhancements": "Mejoras visuales de ra\xEDz",
    "Adds lightweight X visual markers, notification state, sounds, and Tweet PNG actions.": "Agrega marcadores visuales X livianos, estado de notificaci\xF3n, sonidos y acciones de Tweet PNG.",
    "Core X visual polish, notification state, sounds, and invoked Tweet PNG affordances.": "Pulido visual de Core X, estado de notificaci\xF3n, sonidos y posibilidades de Tweet PNG invocados.",
    "Reads current X page surfaces only.": "Lee \xFAnicamente las superficies de la p\xE1gina X actual.",
    "Uses appearance profile and visual theme settings.": "Utiliza el perfil de apariencia y la configuraci\xF3n del tema visual.",
    "Tweet PNG": "Tuitear PNG",
    "Renders local PNG exports from X share actions when invoked by the user.": "Representa exportaciones PNG locales de acciones compartidas X cuando las invoca el usuario.",
    "Export a reviewed local PNG from a post share action.": "Exporte un PNG local revisado desde una acci\xF3n de compartir publicaci\xF3n.",
    "Renders selected post content locally after user action.": "Representa el contenido de la publicaci\xF3n seleccionada localmente despu\xE9s de la acci\xF3n del usuario.",
    "Uses appearance settings for export styling.": "Utiliza configuraciones de apariencia para exportar estilos.",
    "Remilia Wiki Hyperlinks": "Hiperv\xEDnculos Wiki de Remilia",
    "Links Remilia ecosystem terms on X to local wiki previews.": "Vincula los t\xE9rminos del ecosistema de Remilia en X con vistas previas de la wiki local.",
    "Link Remilia ecosystem terms on X to local wiki previews.": "Vincule los t\xE9rminos del ecosistema de Remilia en X con vistas previas de la wiki local.",
    "Scans visible post text for local term matches.": "Escanea el texto de la publicaci\xF3n visible en busca de coincidencias de t\xE9rminos locales.",
    "Stores wiki hyperlink settings, aliases, and deny terms.": "Almacena configuraciones de hiperv\xEDnculos wiki, alias y t\xE9rminos de denegaci\xF3n.",
    "Remilia Wiki": "Contenido Wiki",
    "Opens Remilia Wiki pages in a docked sidebar surface.": "Abre las p\xE1ginas de Remilia Wiki en una superficie de barra lateral acoplada.",
    "Open Remilia Wiki from the shared side rail and route wiki links into a docked panel.": "Abra Remilia Wiki desde el riel lateral compartido y dirija los enlaces wiki a un panel acoplado.",
    "Displays pages from wiki.remilia.org when opened by the user.": "Muestra p\xE1ginas de wiki.remilia.org cuando las abre el usuario.",
    "Navigates only to validated Remilia Wiki URLs.": "Navega solo a las URL validadas de Remilia Wiki.",
    "Stores sidebar placement and the most recent wiki URL.": "Almacena la ubicaci\xF3n de la barra lateral y la URL wiki m\xE1s reciente.",
    "Post-reading": "Post-lectura",
    "Reads posts aloud and adds a docked playback surface.": "Lee publicaciones en voz alta y agrega una superficie de reproducci\xF3n acoplada.",
    "Read posts aloud from a docked playback surface.": "Lea publicaciones en voz alta desde una superficie de reproducci\xF3n acoplada.",
    "OCR uses packaged local worker assets when image text is requested.": "OCR utiliza recursos de trabajadores locales empaquetados cuando se solicita texto de imagen.",
    "Reads selected post text, quote text, and optional image text locally.": "Lee localmente el texto de la publicaci\xF3n seleccionada, el texto de la cita y el texto de la imagen opcional.",
    "Stores playback, voice, and reader settings.": "Almacena la configuraci\xF3n de reproducci\xF3n, voz y lector.",
    "Adds RemiStats profile and user metrics to X surfaces.": "Agrega perfil de RemiStats y m\xE9tricas de usuario a superficies X.",
    "Show RemiStats profile, post, and poke context on X.": "Muestra el perfil de RemiStats, publica y consulta el contexto en X.",
    "Fetches RemiStats and RemiliaNET profile data for visible handles.": "Obtiene datos de perfil de RemiStats y RemiliaNET para identificadores visibles.",
    "Sends X handles to the RemiStats API when badge data is needed and may resolve verified PFP owners through Ethereum RPC.": "Env\xEDa X identificadores a la API de RemiStats cuando se necesitan datos de insignia y puede resolver propietarios de PFP verificados a trav\xE9s de Ethereum RPC.",
    "Stores badge, poke cooldown, and theme state.": "Almacena insignias, tiempo de reutilizaci\xF3n de empuje y estado del tema.",
    "Milady Maxxer": "Milady Maxxer",
    "Applies Max mode styling and optional Milady image detection.": "Aplica el estilo del modo Max y la detecci\xF3n de im\xE1genes Milady opcional.",
    "Apply Max mode styling, collection detection, and the Maxxer side panel.": "Aplique el estilo del modo Max, la detecci\xF3n de colecciones y el panel lateral de Maxxer.",
    "Runs packaged ONNX model assets for optional image detection.": "Ejecuta recursos del modelo ONNX empaquetados para detecci\xF3n de im\xE1genes opcional.",
    "Processes visible profile/avatar/media images locally and may check cached Remilia identity, RemiStats beetle, and verified PFP owner context.": "Procesa im\xE1genes visibles de perfil/avatar/medios de comunicaci\xF3n localmente y puede verificar la identidad de Remilia en cach\xE9, el escarabajo de RemiStats y el contexto del propietario de PFP verificado.",
    "Stores matched accounts, collected avatars, local player stats, and settings.": "Almacena cuentas coincidentes, avatares recopilados, estad\xEDsticas y configuraciones de jugadores locales.",
    "Beetol": "escarabajo",
    "Adds the Beetol RemiStats game overlay.": "Agrega la superposici\xF3n del juego Beetol RemiStats.",
    "Play the Beetol RemiStats game from the shared side rail.": "Juega al juego Beetol RemiStats desde la barandilla lateral compartida.",
    "Uses the browser RemiliaNET session for authenticated game actions.": "Utiliza la sesi\xF3n del navegador RemiliaNET para acciones de juego autenticadas.",
    "Sends Beetol action requests to RemiliaNET after user interaction.": "Env\xEDa solicitudes de acci\xF3n de Beetol a RemiliaNET despu\xE9s de la interacci\xF3n del usuario.",
    "Stores Beetol enablement, mode, color, and cooldown state.": "Almacena la habilitaci\xF3n, el modo, el color y el estado de enfriamiento de Beetol.",
    "RemiNet Chat": "Chat Reminet",
    "Provides a docked RemiliaNET chat client and X messages integration.": "Proporciona un cliente de chat RemiliaNET acoplado e integraci\xF3n de mensajes X.",
    "Use RemiliaNET chat from the side rail and X messages routes.": "Utilice el chat de RemiliaNET desde la barra lateral y las rutas de mensajes X.",
    "Uses the browser RemiliaNET session and a background WebSocket port.": "Utiliza la sesi\xF3n del navegador RemiliaNET y un puerto WebSocket en segundo plano.",
    "Sends chat reads, sends, reactions, media fetches, and profile lookups to RemiliaNET.": "Env\xEDa lecturas de chat, env\xEDos, reacciones, b\xFAsquedas de medios y b\xFAsquedas de perfiles a RemiliaNET.",
    "Stores chat enablement, profile cache, layout, and sound settings.": "Almacena la configuraci\xF3n de habilitaci\xF3n de chat, cach\xE9 de perfil, dise\xF1o y sonido.",
    "Miladychan Portal": "Portal Miladychan",
    "Browses public Miladychan boards and threads from the shared side rail.": "Explora los tableros e hilos p\xFAblicos de Miladychan desde la barandilla lateral compartida.",
    "Browse public Miladychan boards and threads from the shared side rail.": "Explore los tableros e hilos p\xFAblicos de Miladychan desde la barandilla lateral compartida.",
    "Fetches public board and thread JSON when opened.": "Recupera el tablero p\xFAblico y el hilo JSON cuando se abre.",
    "Requests selected board and thread data from Miladychan.": "Solicita datos seleccionados del tablero y del hilo de Miladychan.",
    "Stores panel layout and theme settings.": "Almacena el dise\xF1o del panel y la configuraci\xF3n del tema.",
    "Music": "musica",
    "Indexes local music, enriches ISRCs, and manages playlists/radio.": "Indexa m\xFAsica local, enriquece los ISRC y gestiona listas de reproducci\xF3n/radio.",
    "Index local music, enrich ISRCs, and manage playlists and radio.": "Indexe m\xFAsica local, enriquezca los ISRC y administre listas de reproducci\xF3n y radio.",
    "Requires user-selected local folder access for music indexing.": "Requiere acceso a la carpeta local seleccionada por el usuario para la indexaci\xF3n de m\xFAsica.",
    "Reads selected local audio files and may send fingerprints or metadata to enrichment services when configured.": "Lee archivos de audio locales seleccionados y puede enviar huellas digitales o metadatos a servicios de enriquecimiento cuando se configura.",
    "Stores music library metadata, playlists, layout, volume, and enrichment settings.": "Almacena metadatos de la biblioteca de m\xFAsica, listas de reproducci\xF3n, dise\xF1o, volumen y configuraciones de enriquecimiento."
  };
  var JA_EXACT_TEXT = {
    "Feature settings": "\u6A5F\u80FD\u8A2D\u5B9A",
    "Appearance": "\u5916\u89B3",
    "Performance": "\u30D1\u30D5\u30A9\u30FC\u30DE\u30F3\u30B9",
    "Runtime status": "\u5B9F\u884C\u6642\u306E\u30B9\u30C6\u30FC\u30BF\u30B9",
    "Privacy and diagnostics": "\u30D7\u30E9\u30A4\u30D0\u30B7\u30FC\u3068\u8A3A\u65AD",
    "Reskin": "\u30EA\u30B9\u30AD\u30F3",
    "Loaded apps": "\u30ED\u30FC\u30C9\u3055\u308C\u305F\u30A2\u30D7\u30EA",
    "Heavy apps": "\u91CD\u3044\u30A2\u30D7\u30EA",
    "Worker-heavy": "\u52B4\u50CD\u8005\u304C\u591A\u3044",
    "Network apps": "\u30CD\u30C3\u30C8\u30EF\u30FC\u30AF\u30A2\u30D7\u30EA",
    "Mode": "\u30E2\u30FC\u30C9",
    "Maxxer matches": "\u30DE\u30AF\u30B5\u30FC\u306E\u8A66\u5408",
    "Avatars checked": "\u30A2\u30D0\u30BF\u30FC\u3092\u30C1\u30A7\u30C3\u30AF\u3057\u307E\u3057\u305F",
    "Cache hits": "\u30AD\u30E3\u30C3\u30B7\u30E5\u30D2\u30C3\u30C8",
    "Scanner emitted": "\u30B9\u30AD\u30E3\u30CA\u30FC\u304C\u767A\u3057\u305F",
    "Scanner flush": "\u30B9\u30AD\u30E3\u30CA\u30D5\u30E9\u30C3\u30B7\u30E5",
    "Detection queue": "\u691C\u51FA\u30AD\u30E5\u30FC",
    "Wiki links": "\u30A6\u30A3\u30AD\u30EA\u30F3\u30AF",
    "Fast": "\u901F\u3044",
    "Balanced": "\u30D0\u30E9\u30F3\u30B9\u306E\u53D6\u308C\u305F",
    "Full": "\u30D5\u30EB",
    "Developer": "\u958B\u767A\u8005",
    "Custom": "\u30AB\u30B9\u30BF\u30E0",
    "New": "\u65B0\u3057\u3044",
    "Apply": "\u7533\u3057\u8FBC\u3080",
    "Applied": "\u9069\u7528\u6E08\u307F",
    "Save as": "\u540D\u524D\u3092\u4ED8\u3051\u3066\u4FDD\u5B58",
    "Delete theme": "\u30C6\u30FC\u30DE\u306E\u524A\u9664",
    "Export": "\u30A8\u30AF\u30B9\u30DD\u30FC\u30C8",
    "Import": "\u30A4\u30F3\u30DD\u30FC\u30C8",
    "Copy string": "\u6587\u5B57\u5217\u3092\u30B3\u30D4\u30FC\u3059\u308B",
    "Paste string": "\u6587\u5B57\u5217\u3092\u8CBC\u308A\u4ED8\u3051\u307E\u3059",
    "Remove": "\u524A\u9664",
    "Close": "\u9589\u3058\u308B",
    "Speed": "\u901F\u5EA6",
    "Volume": "\u30DC\u30EA\u30E5\u30FC\u30E0",
    "Light": "\u30E9\u30A4\u30C8",
    "Dark": "\u6697\u3044",
    "System": "\u30B7\u30B9\u30C6\u30E0",
    "Off": "\u30AA\u30D5",
    "Red": "\u8D64",
    "Green": "\u7DD1",
    "Gold": "\u30B4\u30FC\u30EB\u30C9",
    "Blue": "\u30D6\u30EB\u30FC",
    "Purple": "\u7D2B",
    "Gray": "\u30B0\u30EC\u30FC",
    "None": "\u306A\u3057",
    "Left": "\u5DE6",
    "Right": "\u53F3",
    "Dock": "\u30C9\u30C3\u30AF",
    "Done": "\u5B8C\u4E86",
    "Reorder": "\u518D\u6CE8\u6587",
    "Reset order": "\u9806\u5E8F\u3092\u30EA\u30BB\u30C3\u30C8\u3059\u308B",
    "No rail apps pinned.": "\u9244\u9053\u30A2\u30D7\u30EA\u306F\u56FA\u5B9A\u3055\u308C\u3066\u3044\u307E\u305B\u3093\u3002",
    "Apps": "\u30A2\u30D7\u30EA",
    "Features": "\u7279\u9577",
    "Does": "\u3059\u308B",
    "Loads": "\u8CA0\u8377",
    "Data": "\u30C7\u30FC\u30BF",
    "Permissions": "\u6A29\u9650",
    "Storage": "\u30B9\u30C8\u30EC\u30FC\u30B8",
    "Build": "\u30D3\u30EB\u30C9\u3059\u308B",
    "Included in this build.": "\u3053\u306E\u30D3\u30EB\u30C9\u306B\u542B\u307E\u308C\u3066\u3044\u307E\u3059\u3002",
    "Unavailable in this build.": "\u3053\u306E\u30D3\u30EB\u30C9\u3067\u306F\u4F7F\u7528\u3067\u304D\u307E\u305B\u3093\u3002",
    "Rail app": "\u9244\u9053\u30A2\u30D7\u30EA",
    "No rail": "\u30EC\u30FC\u30EB\u306A\u3057",
    "Please change your performance settings to enable": "\u30D1\u30D5\u30A9\u30FC\u30DE\u30F3\u30B9\u8A2D\u5B9A\u3092\u6709\u52B9\u306B\u5909\u66F4\u3057\u3066\u304F\u3060\u3055\u3044\u3002",
    "appearance": "\u5916\u89B3",
    "reading": "\u8AAD\u66F8",
    "social": "\u793E\u4F1A\u7684",
    "media": "\u30E1\u30C7\u30A3\u30A2",
    "game": "\u30B2\u30FC\u30E0",
    "app": "\u30A2\u30D7\u30EA",
    "cheap": "\u5B89\u3044",
    "moderate": "\u4E2D\u7A0B\u5EA6\u306E",
    "heavy": "\u91CD\u3044",
    "none": "\u306A\u3057",
    "batched": "\u30D0\u30C3\u30C1\u5316\u3055\u308C\u305F",
    "eager": "\u71B1\u5FC3\u306A",
    "optional": "\u30AA\u30D7\u30B7\u30E7\u30F3",
    "small": "\u5C0F\u3055\u3044",
    "large": "\u5927\u304D\u3044",
    "local only": "\u30ED\u30FC\u30AB\u30EB\u306E\u307F",
    "remote api": "\u30EA\u30E2\u30FC\u30C8API",
    "browser session": "\u30D6\u30E9\u30A6\u30B6\u30BB\u30C3\u30B7\u30E7\u30F3",
    "local files": "\u30ED\u30FC\u30AB\u30EB\u30D5\u30A1\u30A4\u30EB",
    "app:unavailable": "\u30A2\u30D7\u30EA:\u5229\u7528\u4E0D\u53EF",
    "app:available": "\u30A2\u30D7\u30EA:\u5229\u7528\u53EF\u80FD",
    "state:pending": "\u72B6\u614B:\u4FDD\u7559\u4E2D",
    "rail:pinned": "\u30EC\u30FC\u30EB:\u30D4\u30F3\u7559\u3081",
    "rail:hidden": "\u30EC\u30FC\u30EB:\u975E\u8868\u793A",
    "pending": "\u4FDD\u7559\u4E2D",
    "loaded": "\u30ED\u30FC\u30C9\u6E08\u307F",
    "loading": "\u8AAD\u307F\u8FBC\u307F\u4E2D",
    "failed": "\u5931\u6557\u3057\u307E\u3057\u305F",
    "surface:pending": "\u30B5\u30FC\u30D5\u30A7\u30B9:\u4FDD\u7559\u4E2D",
    "import:loading": "\u30A4\u30F3\u30DD\u30FC\u30C8:\u30ED\u30FC\u30C9",
    "import:loaded": "\u30A4\u30F3\u30DD\u30FC\u30C8:\u30ED\u30FC\u30C9\u6E08\u307F",
    "startup": "\u30B9\u30BF\u30FC\u30C8\u30A2\u30C3\u30D7",
    "surface": "\u8868\u9762",
    "idle": "\u30A2\u30A4\u30C9\u30EB\u72B6\u614B",
    "dockOpen": "\u30C9\u30C3\u30AF\u958B\u304F",
    "userAction": "\u30E6\u30FC\u30B6\u30FC\u30A2\u30AF\u30B7\u30E7\u30F3",
    "Wiki Links": "\u30A6\u30A3\u30AD\u30EA\u30F3\u30AF",
    "Inline wiki references, previews, and article drafts.": "\u30A4\u30F3\u30E9\u30A4\u30F3 Wiki \u30EA\u30D5\u30A1\u30EC\u30F3\u30B9\u3001\u30D7\u30EC\u30D3\u30E5\u30FC\u3001\u8A18\u4E8B\u306E\u4E0B\u66F8\u304D\u3002",
    "Wiki behavior": "Wiki \u306E\u52D5\u4F5C",
    "Linking": "\u30EA\u30F3\u30AF\u3059\u308B",
    "Auto-link Remilia concepts": "\u30AA\u30FC\u30C8\u30EA\u30F3\u30AF\u30EC\u30DF\u30EA\u30A2\u306E\u30B3\u30F3\u30BB\u30D7\u30C8",
    "Turn recognized terms in posts into wiki links.": "\u6295\u7A3F\u5185\u306E\u8A8D\u8B58\u3055\u308C\u305F\u7528\u8A9E\u3092 Wiki \u30EA\u30F3\u30AF\u306B\u5909\u63DB\u3057\u307E\u3059\u3002",
    "Hover previews": "\u30DB\u30D0\u30FC\u30D7\u30EC\u30D3\u30E5\u30FC",
    "Load wiki summaries only when a link is hovered.": "\u30EA\u30F3\u30AF\u304C\u30DB\u30D0\u30FC\u3055\u308C\u3066\u3044\u308B\u5834\u5408\u306B\u306E\u307F Wiki \u306E\u6982\u8981\u3092\u8AAD\u307F\u8FBC\u307F\u307E\u3059\u3002",
    "Wiki browser follows dark mode": "Wiki\u30D6\u30E9\u30A6\u30B6\u306F\u30C0\u30FC\u30AF\u30E2\u30FC\u30C9\u3092\u8E0F\u8972",
    "Use a dark Remilia Wiki page theme inside the sidebar when milXdy is dark.": "milXdy \u304C\u6697\u3044\u5834\u5408\u306F\u3001\u30B5\u30A4\u30C9\u30D0\u30FC\u5185\u3067\u6697\u3044\u30EC\u30DF\u30EA\u30A2 Wiki \u30DA\u30FC\u30B8 \u30C6\u30FC\u30DE\u3092\u4F7F\u7528\u3057\u307E\u3059\u3002",
    "Matcher diagnostics": "\u30DE\u30C3\u30C1\u30E3\u30FC\u8A3A\u65AD",
    "Show extra matching details while testing.": "\u30C6\u30B9\u30C8\u4E2D\u306B\u8FFD\u52A0\u306E\u4E00\u81F4\u8A73\u7D30\u3092\u8868\u793A\u3057\u307E\u3059\u3002",
    "Wiki limits and appearance": "Wiki \u306E\u5236\u9650\u3068\u5916\u89B3",
    "Limits and Style": "\u9650\u754C\u3068\u30B9\u30BF\u30A4\u30EB",
    "Limit links per post": "\u6295\u7A3F\u3054\u3068\u306E\u30EA\u30F3\u30AF\u3092\u5236\u9650\u3059\u308B",
    "Enable max links per post": "\u6295\u7A3F\u3054\u3068\u306E\u6700\u5927\u30EA\u30F3\u30AF\u3092\u6709\u52B9\u306B\u3059\u308B",
    "Low-confidence link limit": "\u4FE1\u983C\u6027\u306E\u4F4E\u3044\u30EA\u30F3\u30AF\u306E\u5236\u9650",
    "Link accent color": "\u30EA\u30F3\u30AF\u30A2\u30AF\u30BB\u30F3\u30C8\u30AB\u30E9\u30FC",
    "Wiki article workflow": "Wiki \u8A18\u4E8B\u306E\u30EF\u30FC\u30AF\u30D5\u30ED\u30FC",
    "Article Workflow": "\u8A18\u4E8B\u306E\u30EF\u30FC\u30AF\u30D5\u30ED\u30FC",
    "Grok draft mode": "Grok \u30C9\u30E9\u30D5\u30C8\u30E2\u30FC\u30C9",
    "Quick draft": "\u30AF\u30A4\u30C3\u30AF\u30C9\u30E9\u30D5\u30C8",
    "Guided research": "\u30AC\u30A4\u30C9\u4ED8\u304D\u30EA\u30B5\u30FC\u30C1",
    "Saved Link Ideas": "\u4FDD\u5B58\u3055\u308C\u305F\u30EA\u30F3\u30AF\u306E\u30A2\u30A4\u30C7\u30A2",
    "AI helper": "AI\u30D8\u30EB\u30D1\u30FC",
    "Template": "\u30C6\u30F3\u30D7\u30EC\u30FC\u30C8",
    "Right-click posts or profiles on X to save wiki candidates and open prefilled article flows.": "X \u306E\u6295\u7A3F\u307E\u305F\u306F\u30D7\u30ED\u30D5\u30A3\u30FC\u30EB\u3092\u53F3\u30AF\u30EA\u30C3\u30AF\u3057\u3066\u3001Wiki \u5019\u88DC\u3092\u4FDD\u5B58\u3057\u3001\u4E8B\u524D\u5165\u529B\u3055\u308C\u305F\u8A18\u4E8B\u30D5\u30ED\u30FC\u3092\u958B\u304D\u307E\u3059\u3002",
    "No saved entries.": "\u4FDD\u5B58\u3055\u308C\u305F\u30A8\u30F3\u30C8\u30EA\u306F\u3042\u308A\u307E\u305B\u3093\u3002",
    "Saved": "\u4FDD\u5B58\u3055\u308C\u307E\u3057\u305F",
    "New page": "\u65B0\u3057\u3044\u30DA\u30FC\u30B8",
    "Hide search": "\u691C\u7D22\u3092\u975E\u8868\u793A\u306B\u3059\u308B",
    "Add to page": "\u30DA\u30FC\u30B8\u306B\u8FFD\u52A0",
    "No matching pages found.": "\u4E00\u81F4\u3059\u308B\u30DA\u30FC\u30B8\u304C\u898B\u3064\u304B\u308A\u307E\u305B\u3093\u3067\u3057\u305F\u3002",
    "Add section": "\u30BB\u30AF\u30B7\u30E7\u30F3\u3092\u8FFD\u52A0",
    "Downloaded remilia-wiki-article-writer.zip.": "remilia-wiki-article-writer.zip \u3092\u30C0\u30A6\u30F3\u30ED\u30FC\u30C9\u3057\u307E\u3057\u305F\u3002",
    "Downloaded again.": "\u518D\u5EA6\u30C0\u30A6\u30F3\u30ED\u30FC\u30C9\u3057\u307E\u3057\u305F\u3002",
    "Finding the latest Wikitool release...": "\u6700\u65B0\u306E Wikitool \u30EA\u30EA\u30FC\u30B9\u3092\u63A2\u3057\u3066\u3044\u307E\u3059...",
    "Opened the matching Wikitool release asset.": "\u4E00\u81F4\u3059\u308B Wikitool \u30EA\u30EA\u30FC\u30B9 \u30A2\u30BB\u30C3\u30C8\u3092\u958B\u304D\u307E\u3057\u305F\u3002",
    "Opened the Wikitool release page.": "Wikitool \u30EA\u30EA\u30FC\u30B9\u30DA\u30FC\u30B8\u3092\u30AA\u30FC\u30D7\u30F3\u3057\u307E\u3057\u305F\u3002",
    "Prompt copied.": "\u30D7\u30ED\u30F3\u30D7\u30C8\u304C\u30B3\u30D4\u30FC\u3055\u308C\u307E\u3057\u305F\u3002",
    "Copy failed. You can still use the downloaded skill zip.": "\u30B3\u30D4\u30FC\u306B\u5931\u6557\u3057\u307E\u3057\u305F\u3002\u30C0\u30A6\u30F3\u30ED\u30FC\u30C9\u3057\u305F\u30B9\u30AD\u30EB zip \u306F\u5F15\u304D\u7D9A\u304D\u4F7F\u7528\u3067\u304D\u307E\u3059\u3002",
    "AI article helper": "AI\u8A18\u4E8B\u30D8\u30EB\u30D1\u30FC",
    "Give the downloaded zip to your AI assistant. If it cannot read zip files, unzip it and upload or paste": "\u30C0\u30A6\u30F3\u30ED\u30FC\u30C9\u3057\u305F zip \u3092 AI \u30A2\u30B7\u30B9\u30BF\u30F3\u30C8\u306B\u6E21\u3057\u307E\u3059\u3002 If it cannot read zip files, unzip it and upload or paste",
    "plus the files in": "\u30D7\u30E9\u30B9\u5185\u306E\u30D5\u30A1\u30A4\u30EB",
    "For the strongest workflow, download Remilia Wikitool too. It gives capable local agents wiki search, article-start briefs, linting, review, and guarded sync commands.": "For the strongest workflow, download Remilia Wikitool too. It gives capable local agents wiki search, article-start briefs, linting, review, and guarded sync commands.",
    "Download again": "\u518D\u5EA6\u30C0\u30A6\u30F3\u30ED\u30FC\u30C9\u3059\u308B",
    "Download Wikitool": "\u30A6\u30A3\u30AD\u30C4\u30FC\u30EB\u3092\u30C0\u30A6\u30F3\u30ED\u30FC\u30C9",
    "Release page": "\u30EA\u30EA\u30FC\u30B9\u30DA\u30FC\u30B8",
    "Copy prompt": "\u30D7\u30ED\u30F3\u30D7\u30C8\u306E\u30B3\u30D4\u30FC",
    "Audio": "\u30AA\u30FC\u30C7\u30A3\u30AA",
    "Read-aloud playback, voice, and interaction sounds.": "Read-aloud playback, voice, and interaction sounds.",
    "Audio quick controls": "\u30AA\u30FC\u30C7\u30A3\u30AA\u306E\u30AF\u30A4\u30C3\u30AF\u30B3\u30F3\u30C8\u30ED\u30FC\u30EB",
    "Most Used": "\u6700\u3082\u3088\u304F\u4F7F\u308F\u308C\u308B",
    "Show read-aloud controls": "\u8AAD\u307F\u4E0A\u3052\u30B3\u30F3\u30C8\u30ED\u30FC\u30EB\u3092\u8868\u793A\u3059\u308B",
    "Add playback buttons to posts.": "\u6295\u7A3F\u306B\u518D\u751F\u30DC\u30BF\u30F3\u3092\u8FFD\u52A0\u3057\u307E\u3059\u3002",
    "Autoplay next post": "\u6B21\u306E\u6295\u7A3F\u3092\u81EA\u52D5\u518D\u751F\u3059\u308B",
    "Continue automatically after a post finishes.": "\u6295\u7A3F\u304C\u5B8C\u4E86\u3059\u308B\u3068\u81EA\u52D5\u7684\u306B\u7D9A\u884C\u3055\u308C\u307E\u3059\u3002",
    "Interaction sounds": "\u30A4\u30F3\u30BF\u30E9\u30AF\u30B7\u30E7\u30F3\u30B5\u30A6\u30F3\u30C9",
    "Interaction Sounds": "\u30A4\u30F3\u30BF\u30E9\u30AF\u30B7\u30E7\u30F3\u30B5\u30A6\u30F3\u30C9",
    "Milady Maxxer sounds": "\u30DF\u30EC\u30C7\u30A3\u30FB\u30DE\u30AF\u30B5\u30FC\u306E\u30B5\u30A6\u30F3\u30C9",
    "Play sounds for Milady Maxxer interactions.": "Milady Maxxer \u306E\u30A4\u30F3\u30BF\u30E9\u30AF\u30B7\u30E7\u30F3\u7528\u306E\u30B5\u30A6\u30F3\u30C9\u3092\u518D\u751F\u3057\u307E\u3059\u3002",
    "RemiStats sounds": "RemiStats\u306E\u97F3",
    "Play sound effects for RemiStats actions and pokes.": "Play sound effects for RemiStats actions and pokes.",
    "RemiStats sound volume": "RemiStats\u306E\u97F3\u91CF",
    "RemiChat sounds": "\u30EC\u30DF\u30C1\u30E3\u30C3\u30C8\u306E\u97F3",
    "Play sound effects for sidebar chat events.": "\u30B5\u30A4\u30C9\u30D0\u30FC\u306E\u30C1\u30E3\u30C3\u30C8 \u30A4\u30D9\u30F3\u30C8\u306E\u52B9\u679C\u97F3\u3092\u518D\u751F\u3057\u307E\u3059\u3002",
    "RemiChat sound volume": "\u30EC\u30DF\u30C1\u30E3\u30C3\u30C8\u97F3\u91CF",
    "RemiChat send sound": "\u30EC\u30DF\u30C1\u30E3\u30C3\u30C8\u9001\u4FE1\u97F3",
    "Play a cue when you send a sidebar message.": "\u30B5\u30A4\u30C9\u30D0\u30FC \u30E1\u30C3\u30BB\u30FC\u30B8\u3092\u9001\u4FE1\u3059\u308B\u3068\u304D\u306B\u30AD\u30E5\u30FC\u3092\u518D\u751F\u3057\u307E\u3059\u3002",
    "RemiChat react sound": "\u30EC\u30DF\u30C1\u30E3\u30C3\u30C8\u306E\u53CD\u5FDC\u97F3",
    "Play a cue when you react to a message.": "\u30E1\u30C3\u30BB\u30FC\u30B8\u306B\u53CD\u5FDC\u3059\u308B\u3068\u304D\u306B\u30AD\u30E5\u30FC\u3092\u518D\u751F\u3057\u307E\u3059\u3002",
    "RemiChat reaction alert": "\u30EC\u30DF\u30C1\u30E3\u30C3\u30C8\u53CD\u5FDC\u30A2\u30E9\u30FC\u30C8",
    "Play a cue when someone reacts to your message.": "\u8AB0\u304B\u304C\u3042\u306A\u305F\u306E\u30E1\u30C3\u30BB\u30FC\u30B8\u306B\u53CD\u5FDC\u3057\u305F\u3068\u304D\u306B\u5408\u56F3\u3092\u518D\u751F\u3057\u307E\u3059\u3002",
    "RemiChat new message sound": "\u30EC\u30DF\u30C1\u30E3\u30C3\u30C8\u306E\u65B0\u7740\u30E1\u30C3\u30BB\u30FC\u30B8\u97F3",
    "Play a cue when a new message arrives.": "\u65B0\u3057\u3044\u30E1\u30C3\u30BB\u30FC\u30B8\u304C\u5230\u7740\u3057\u305F\u3089\u30AD\u30E5\u30FC\u3092\u518D\u751F\u3057\u307E\u3059\u3002",
    "RemiChat poke sound": "\u30EC\u30DF\u30C1\u30E3\u30C3\u30C8\u306E\u30DD\u30B1\u97F3",
    "Play the poke cue when you poke from sidebar chat.": "\u30B5\u30A4\u30C9\u30D0\u30FC \u30C1\u30E3\u30C3\u30C8\u304B\u3089\u30DD\u30FC\u30AF\u3059\u308B\u3068\u304D\u306B\u30DD\u30FC\u30AF \u30AD\u30E5\u30FC\u3092\u518D\u751F\u3057\u307E\u3059\u3002",
    "Post sound": "\u30DD\u30B9\u30C8\u30B5\u30A6\u30F3\u30C9",
    "Play the post-send cue.": "\u9001\u4FE1\u5F8C\u306E\u30AD\u30E5\u30FC\u3092\u518D\u751F\u3057\u307E\u3059\u3002",
    "Sidebar click sound": "\u30B5\u30A4\u30C9\u30D0\u30FC\u306E\u30AF\u30EA\u30C3\u30AF\u97F3",
    "Play a small pop on left navigation.": "\u5DE6\u5074\u306E\u30CA\u30D3\u30B2\u30FC\u30B7\u30E7\u30F3\u3067\u5C0F\u3055\u306A\u30DD\u30C3\u30D7\u97F3\u3092\u518D\u751F\u3057\u307E\u3059\u3002",
    "Show-new-posts sound": "\u65B0\u3057\u3044\u6295\u7A3F\u306E\u8868\u793A\u97F3",
    "Play a click cue on feed refresh bars.": "\u30D5\u30A3\u30FC\u30C9\u66F4\u65B0\u30D0\u30FC\u3067\u30AF\u30EA\u30C3\u30AF \u30AD\u30E5\u30FC\u3092\u518D\u751F\u3057\u307E\u3059\u3002",
    "Read aloud voice": "\u97F3\u58F0\u8AAD\u307F\u4E0A\u3052",
    "Read Aloud Voice": "\u97F3\u58F0\u8AAD\u307F\u4E0A\u3052",
    "Auto-select voice": "\u97F3\u58F0\u3092\u81EA\u52D5\u9078\u629E",
    "Choose a suitable installed voice automatically.": "\u9069\u5207\u306A\u30A4\u30F3\u30B9\u30C8\u30FC\u30EB\u6E08\u307F\u97F3\u58F0\u304C\u81EA\u52D5\u7684\u306B\u9078\u629E\u3055\u308C\u307E\u3059\u3002",
    "Specific voice URI": "\u7279\u5B9A\u306E\u97F3\u58F0 URI",
    "System default": "\u30B7\u30B9\u30C6\u30E0\u306E\u30C7\u30D5\u30A9\u30EB\u30C8",
    "Text-to-speech engine": "\u30C6\u30AD\u30B9\u30C8\u8AAD\u307F\u4E0A\u3052\u30A8\u30F3\u30B8\u30F3",
    "Browser Web Speech": "\u30D6\u30E9\u30A6\u30B6 Web \u30B9\u30D4\u30FC\u30C1",
    "Custom HTTP endpoint": "\u30AB\u30B9\u30BF\u30E0HTTP\u30A8\u30F3\u30C9\u30DD\u30A4\u30F3\u30C8",
    "Custom TTS endpoint": "\u30AB\u30B9\u30BF\u30E0 TTS \u30A8\u30F3\u30C9\u30DD\u30A4\u30F3\u30C8",
    "Custom timing source": "\u30AB\u30B9\u30BF\u30E0 \u30BF\u30A4\u30DF\u30F3\u30B0 \u30BD\u30FC\u30B9",
    "Endpoint word boundaries": "\u30A8\u30F3\u30C9\u30DD\u30A4\u30F3\u30C8\u306E\u5358\u8A9E\u5883\u754C",
    "Audio only": "\u97F3\u58F0\u306E\u307F",
    "Read aloud playback": "\u8AAD\u307F\u4E0A\u3052\u518D\u751F",
    "Read Aloud Playback": "\u8AAD\u307F\u4E0A\u3052\u518D\u751F",
    "Autoplay source": "\u81EA\u52D5\u518D\u751F\u30BD\u30FC\u30B9",
    "Visible posts": "\u8868\u793A\u3055\u308C\u308B\u6295\u7A3F",
    "Autoscroll timeline": "\u81EA\u52D5\u30B9\u30AF\u30ED\u30FC\u30EB\u306E\u30BF\u30A4\u30E0\u30E9\u30A4\u30F3",
    "Skip promoted posts": "\u30D7\u30ED\u30E2\u30FC\u30C8\u3055\u308C\u305F\u6295\u7A3F\u3092\u30B9\u30AD\u30C3\u30D7\u3059\u308B",
    "Avoid reading ads.": "\u5E83\u544A\u3092\u8AAD\u307E\u306A\u3044\u3067\u304F\u3060\u3055\u3044\u3002",
    "Completion sound": "\u5B8C\u4E86\u97F3",
    "Play a short cue after each post.": "\u5404\u6295\u7A3F\u306E\u5F8C\u306B\u77ED\u3044\u30AD\u30E5\u30FC\u3092\u518D\u751F\u3057\u307E\u3059\u3002",
    "Read aloud content": "\u30B3\u30F3\u30C6\u30F3\u30C4\u3092\u8AAD\u307F\u4E0A\u3052\u308B",
    "Read Aloud Content": "\u8AAD\u307F\u4E0A\u3052\u30B3\u30F3\u30C6\u30F3\u30C4",
    "Read quoted posts": "\u5F15\u7528\u3055\u308C\u305F\u6295\u7A3F\u3092\u8AAD\u3080",
    "Include quote-post text in playback.": "\u518D\u751F\u306B\u5F15\u7528\u6295\u7A3F\u30C6\u30AD\u30B9\u30C8\u3092\u542B\u3081\u307E\u3059\u3002",
    "Fetch hidden quote text": "\u975E\u8868\u793A\u306E\u5F15\u7528\u30C6\u30AD\u30B9\u30C8\u3092\u53D6\u5F97\u3059\u308B",
    "Retrieve quote content when X hides it.": "X \u304C\u975E\u8868\u793A\u306B\u3057\u305F\u5834\u5408\u306B\u5F15\u7528\u30B3\u30F3\u30C6\u30F3\u30C4\u3092\u53D6\u5F97\u3057\u307E\u3059\u3002",
    "Fetched quote display": "\u53D6\u5F97\u3057\u305F\u898B\u7A4D\u8868\u793A",
    "Scroll into view": "\u30B9\u30AF\u30ED\u30FC\u30EB\u3057\u3066\u8868\u793A\u3059\u308B",
    "Expand inline": "\u30A4\u30F3\u30E9\u30A4\u30F3\u5C55\u958B",
    "Keep hidden": "\u96A0\u3057\u3066\u304A\u304F",
    "Read hyperlinks": "\u30CF\u30A4\u30D1\u30FC\u30EA\u30F3\u30AF\u3092\u8AAD\u3080",
    "Include link text and URLs.": "\u30EA\u30F3\u30AF\u30C6\u30AD\u30B9\u30C8\u3068URL\u3092\u542B\u3081\u307E\u3059\u3002",
    "Read image alt text": "\u753B\u50CF\u306E\u4EE3\u66FF\u30C6\u30AD\u30B9\u30C8\u3092\u8AAD\u3080",
    "Use alt text when it is available.": "\u4EE3\u66FF\u30C6\u30AD\u30B9\u30C8\u304C\u5229\u7528\u53EF\u80FD\u306A\u5834\u5408\u306F\u305D\u308C\u3092\u4F7F\u7528\u3057\u307E\u3059\u3002",
    "OCR images during playback": "\u518D\u751F\u4E2D\u306EOCR\u753B\u50CF",
    "Scan images only after playback starts.": "\u753B\u50CF\u306E\u30B9\u30AD\u30E3\u30F3\u306F\u518D\u751F\u958B\u59CB\u5F8C\u306B\u884C\u3063\u3066\u304F\u3060\u3055\u3044\u3002",
    "Read link cards": "\u30EA\u30F3\u30AF\u30AB\u30FC\u30C9\u3092\u8AAD\u3080",
    "Include preview titles and descriptions.": "\u30D7\u30EC\u30D3\u30E5\u30FC\u306E\u30BF\u30A4\u30C8\u30EB\u3068\u8AAC\u660E\u3092\u542B\u3081\u307E\u3059\u3002",
    "Expand truncated posts": "\u5207\u308A\u8A70\u3081\u3089\u308C\u305F\u6295\u7A3F\u3092\u5C55\u958B\u3059\u308B",
    'Open "show more" before reading.': "\u8AAD\u3080\u524D\u306B\u300C\u3082\u3063\u3068\u898B\u308B\u300D\u3092\u958B\u3044\u3066\u304F\u3060\u3055\u3044\u3002",
    "Read aloud interface": "\u8AAD\u307F\u4E0A\u3052\u30A4\u30F3\u30BF\u30FC\u30D5\u30A7\u30A4\u30B9",
    "Read Aloud Interface": "\u8AAD\u307F\u4E0A\u3052\u30A4\u30F3\u30BF\u30FC\u30D5\u30A7\u30A4\u30B9",
    "Highlight active post": "\u30A2\u30AF\u30C6\u30A3\u30D6\u306A\u6295\u7A3F\u3092\u5F37\u8ABF\u8868\u793A\u3059\u308B",
    "Mark the post currently being read.": "\u73FE\u5728\u8AAD\u307E\u308C\u3066\u3044\u308B\u6295\u7A3F\u306B\u30DE\u30FC\u30AF\u3092\u4ED8\u3051\u307E\u3059\u3002",
    "Text highlight style": "\u30C6\u30AD\u30B9\u30C8\u306E\u30CF\u30A4\u30E9\u30A4\u30C8\u30B9\u30BF\u30A4\u30EB",
    "Smooth progress": "\u9806\u8ABF\u306A\u9032\u6357",
    "Word by word": "\u4E00\u8A9E\u4E00\u8A9E",
    "Floating player position": "\u30D5\u30ED\u30FC\u30C6\u30A3\u30F3\u30B0\u30D7\u30EC\u30A4\u30E4\u30FC\u306E\u4F4D\u7F6E",
    "Top right": "\u53F3\u4E0A",
    "Top left": "\u5DE6\u4E0A",
    "Bottom right": "\u53F3\u4E0B",
    "Bottom left": "\u5DE6\u4E0B",
    "Read button placement": "\u8AAD\u307F\u53D6\u308A\u30DC\u30BF\u30F3\u306E\u914D\u7F6E",
    "Auto": "\u81EA\u52D5",
    "Post action row": "\u30DD\u30B9\u30C8\u30A2\u30AF\u30B7\u30E7\u30F3\u884C",
    "Top of post": "\u6295\u7A3F\u306E\u5148\u982D",
    "Read handles instead of names": "\u540D\u524D\u306E\u4EE3\u308F\u308A\u306B\u30CF\u30F3\u30C9\u30EB\u3092\u8AAD\u307F\u53D6\u308B",
    "Use @handles for author names.": "\u8457\u8005\u540D\u306B\u306F @handles \u3092\u4F7F\u7528\u3057\u307E\u3059\u3002",
    "Read aloud keyboard shortcuts": "\u30AD\u30FC\u30DC\u30FC\u30C9 \u30B7\u30E7\u30FC\u30C8\u30AB\u30C3\u30C8\u3092\u8AAD\u307F\u4E0A\u3052\u308B",
    "Keyboard Shortcuts": "\u30AD\u30FC\u30DC\u30FC\u30C9\u30B7\u30E7\u30FC\u30C8\u30AB\u30C3\u30C8",
    "Next post": "\u6B21\u306E\u6295\u7A3F",
    "Previous post": "\u524D\u306E\u6295\u7A3F",
    "Next chunk": "\u6B21\u306E\u30C1\u30E3\u30F3\u30AF",
    "Previous chunk": "\u524D\u306E\u30C1\u30E3\u30F3\u30AF",
    "Skip OCR": "OCR\u3092\u30B9\u30AD\u30C3\u30D7",
    "Play or pause": "\u518D\u751F\u307E\u305F\u306F\u4E00\u6642\u505C\u6B62",
    "RemiStats badges, poke actions, sounds, and Beetol access.": "RemiStats \u30D0\u30C3\u30B8\u3001\u30DD\u30FC\u30AF \u30A2\u30AF\u30B7\u30E7\u30F3\u3001\u30B5\u30A6\u30F3\u30C9\u3001\u304A\u3088\u3073 Beetol \u3078\u306E\u30A2\u30AF\u30BB\u30B9\u3002",
    "RemiNet badges": "\u30EC\u30DF\u30CD\u30C3\u30C8\u30D0\u30C3\u30B8",
    "Badges": "\u30D0\u30C3\u30B8",
    "Show RemiStats badges": "RemiStats \u30D0\u30C3\u30B8\u3092\u8868\u793A\u3059\u308B",
    "Display score badges from the RemiStats API.": "RemiStats API\u304B\u3089\u30B9\u30B3\u30A2\u30D0\u30C3\u30B8\u3092\u8868\u793A\u3057\u307E\u3059\u3002",
    "Badge detail tooltips": "\u30D0\u30C3\u30B8\u306E\u8A73\u7D30\u30C4\u30FC\u30EB\u30C1\u30C3\u30D7",
    "Show RemiStats details on hover.": "\u30DB\u30D0\u30FC\u4E0A\u306B RemiStats \u306E\u8A73\u7D30\u3092\u8868\u793A\u3057\u307E\u3059\u3002",
    "Poke users when liking": "\u3044\u3044\u306D\u3092\u3057\u305F\u3068\u304D\u306B\u30E6\u30FC\u30B6\u30FC\u3092\u6311\u767A\u3059\u308B",
    "When you click X's Like button on a tweet, also poke that user on RemiliaNET.": "\u30C4\u30A4\u30FC\u30C8\u306B\u3042\u308B X \u306E\u300C\u3044\u3044\u306D\uFF01\u300D\u30DC\u30BF\u30F3\u3092\u30AF\u30EA\u30C3\u30AF\u3059\u308B\u3068\u3001\u305D\u306E\u30E6\u30FC\u30B6\u30FC\u3092 RemiliaNET \u4E0A\u3067\u7A81\u304F\u3053\u3068\u3082\u3067\u304D\u307E\u3059\u3002",
    "Like tweets when poking": "\u3064\u3064\u304F\u3068\u30C4\u30A4\u30FC\u30C8\u306B\u3044\u3044\u306D\uFF01",
    "After a successful tweet poke, also click X's Like button for that tweet.": "\u30C4\u30A4\u30FC\u30C8\u306E\u30DD\u30FC\u30AF\u304C\u6210\u529F\u3057\u305F\u3089\u3001\u305D\u306E\u30C4\u30A4\u30FC\u30C8\u306B\u5BFE\u3059\u308B X \u306E\u300C\u3044\u3044\u306D\uFF01\u300D\u30DC\u30BF\u30F3\u3082\u30AF\u30EA\u30C3\u30AF\u3057\u307E\u3059\u3002",
    "Show Beetol hunt panel": "\u30D3\u30FC\u30C8\u30EB\u30CF\u30F3\u30C8\u30D1\u30CD\u30EB\u3092\u8868\u793A",
    "Mount the Beetol hover panel on X/Twitter. This login also powers RemiStats pokes.": "X/Twitter \u306B Beetol \u30DB\u30D0\u30FC \u30D1\u30CD\u30EB\u3092\u30DE\u30A6\u30F3\u30C8\u3057\u307E\u3059\u3002\u3053\u306E\u30ED\u30B0\u30A4\u30F3\u306F RemiStats \u306E\u30DD\u30FC\u30AF\u306B\u3082\u4F7F\u7528\u3055\u308C\u307E\u3059\u3002",
    "Show RemiliaNET chat on X home": "X \u30DB\u30FC\u30E0\u306B RemiliaNET \u30C1\u30E3\u30C3\u30C8\u3092\u8868\u793A\u3059\u308B",
    "Mount global chat in X's right sidebar when the home timeline is open.": "\u30DB\u30FC\u30E0\u30BF\u30A4\u30E0\u30E9\u30A4\u30F3\u304C\u958B\u3044\u3066\u3044\u308B\u3068\u304D\u306B\u3001X \u306E\u53F3\u5074\u306E\u30B5\u30A4\u30C9\u30D0\u30FC\u306B\u30B0\u30ED\u30FC\u30D0\u30EB \u30C1\u30E3\u30C3\u30C8\u3092\u30DE\u30A6\u30F3\u30C8\u3057\u307E\u3059\u3002",
    "Checking session...": "\u30BB\u30C3\u30B7\u30E7\u30F3\u3092\u78BA\u8A8D\u4E2D...",
    "Sign in on remilia.net, then retry the browser session to use Beetol hunts and RemiStats pokes.": "remilia.net \u306B\u30B5\u30A4\u30F3\u30A4\u30F3\u3057\u3001\u30D6\u30E9\u30A6\u30B6 \u30BB\u30C3\u30B7\u30E7\u30F3\u3092\u518D\u8A66\u884C\u3057\u3066\u3001Beetol \u30CF\u30F3\u30C8\u3068 RemiStats poke \u3092\u4F7F\u7528\u3057\u307E\u3059\u3002",
    "Log out": "\u30ED\u30B0\u30A2\u30A6\u30C8",
    "Open RemiliaNET": "\u30EC\u30DF\u30EA\u30A2\u30CD\u30C3\u30C8\u3092\u958B\u304F",
    "Retry session": "\u30BB\u30C3\u30B7\u30E7\u30F3\u306E\u518D\u8A66\u884C",
    "Panel color": "\u30D1\u30CD\u30EB\u30AB\u30E9\u30FC",
    "Panel theme": "\u30D1\u30CD\u30EB\u30C6\u30FC\u30DE",
    "Match settings": "\u8A2D\u5B9A\u3092\u4E00\u81F4\u3055\u305B\u308B",
    "External RemiNet resources": "\u5916\u90E8 RemiNet \u30EA\u30BD\u30FC\u30B9",
    "Original RemiStats repository": "\u30AA\u30EA\u30B8\u30CA\u30EB\u306E RemiStats \u30EA\u30DD\u30B8\u30C8\u30EA",
    "Original Beetol Game page": "\u30AA\u30EA\u30B8\u30CA\u30EB\u30D3\u30FC\u30C8\u30EB\u30B2\u30FC\u30E0\u30DA\u30FC\u30B8",
    "Visual treatment, presets, Milady Maxxer settings, and handle lists.": "\u30D3\u30B8\u30E5\u30A2\u30EB\u51E6\u7406\u3001\u30D7\u30EA\u30BB\u30C3\u30C8\u3001Milady Maxxer \u8A2D\u5B9A\u3001\u304A\u3088\u3073\u30CF\u30F3\u30C9\u30EB \u30EA\u30B9\u30C8\u3002",
    "Search appearance settings": "\u691C\u7D22\u306E\u5916\u89B3\u8A2D\u5B9A",
    "Search fonts, PFPs, RemiStats, Maxxer...": "\u30D5\u30A9\u30F3\u30C8\u3001PFP\u3001RemiStats\u3001Maxxer \u3092\u691C\u7D22...",
    "Visual presets": "\u30D3\u30B8\u30E5\u30A2\u30EB\u30D7\u30EA\u30BB\u30C3\u30C8",
    "Presets": "\u30D7\u30EA\u30BB\u30C3\u30C8",
    "Visual profile presets": "\u30D3\u30B8\u30E5\u30A2\u30EB\u30D7\u30ED\u30D5\u30A1\u30A4\u30EB\u306E\u30D7\u30EA\u30BB\u30C3\u30C8",
    "Remilia client": "\u30EC\u30DF\u30EA\u30A2\u30AF\u30E9\u30A4\u30A2\u30F3\u30C8",
    "Medium": "\u4E2D",
    "X and Milady": "X\u3068\u30DF\u30EC\u30C7\u30A3",
    "Minimal": "\u6700\u5C0F\u9650",
    "Mostly X": "\u307B\u3068\u3093\u3069X",
    "Named theme": "\u540D\u524D\u4ED8\u304D\u30C6\u30FC\u30DE",
    "Custom visual theme": "\u30AB\u30B9\u30BF\u30E0\u30D3\u30B8\u30E5\u30A2\u30EB\u30C6\u30FC\u30DE",
    "Custom Theme": "\u30AB\u30B9\u30BF\u30E0\u30C6\u30FC\u30DE",
    "Saved theme": "\u4FDD\u5B58\u3055\u308C\u305F\u30C6\u30FC\u30DE",
    "Theme Base": "\u30C6\u30FC\u30DE\u30D9\u30FC\u30B9",
    "Theme name": "\u30C6\u30FC\u30DE\u540D",
    "My theme": "\u79C1\u306E\u30C6\u30FC\u30DE",
    "Base profile": "\u57FA\u672C\u30D7\u30ED\u30D5\u30A1\u30A4\u30EB",
    "Tweet font": "\u30C4\u30A4\u30FC\u30C8\u30D5\u30A9\u30F3\u30C8",
    "X readable": "X \u8AAD\u307F\u53D6\u308A\u53EF\u80FD",
    "Chrome font": "\u30AF\u30ED\u30E0\u30D5\u30A9\u30F3\u30C8",
    "Layout and Shape": "\u30EC\u30A4\u30A2\u30A6\u30C8\u3068\u5F62\u72B6",
    "PFP shape": "PFP\u5F62\u72B6",
    "Rounded square": "\u4E38\u307F\u3092\u5E2F\u3073\u305F\u6B63\u65B9\u5F62",
    "Square": "\u6B63\u65B9\u5F62",
    "Circle": "\u30B5\u30FC\u30AF\u30EB",
    "Poke placement": "\u30DD\u30FC\u30AF\u306E\u914D\u7F6E",
    "Action row": "\u30A2\u30AF\u30B7\u30E7\u30F3\u884C",
    "Top metadata": "\u4E0A\u4F4D\u306E\u30E1\u30BF\u30C7\u30FC\u30BF",
    "App window style": "\u30A2\u30D7\u30EA\u30A6\u30A3\u30F3\u30C9\u30A6\u306E\u30B9\u30BF\u30A4\u30EB",
    "Classic bevel": "\u30AF\u30E9\u30B7\u30C3\u30AF\u30D9\u30D9\u30EB",
    "Max media height": "\u30E1\u30C7\u30A3\u30A2\u306E\u6700\u5927\u9AD8\u3055",
    "0 disables": "0 \u306F\u7121\u52B9\u306B\u306A\u308A\u307E\u3059",
    "Green page fade": "\u30B0\u30EA\u30FC\u30F3\u30DA\u30FC\u30B8\u306E\u892A\u8272",
    "Fixed Remilia wash behind X.": "\u30EC\u30DF\u30EA\u30A2\u304CX\u306E\u5F8C\u308D\u3067\u6D17\u3046\u554F\u984C\u3092\u4FEE\u6B63\u3002",
    "Square media": "\u30B9\u30AF\u30A8\u30A2\u30E1\u30C7\u30A3\u30A2",
    "Remove rounding on images, videos, and quote cards.": "\u753B\u50CF\u3001\u30D3\u30C7\u30AA\u3001\u5F15\u7528\u30AB\u30FC\u30C9\u306E\u4E38\u3081\u3092\u524A\u9664\u3057\u307E\u3059\u3002",
    "Quote/media gap": "\u5F15\u7528/\u30E1\u30C7\u30A3\u30A2\u30AE\u30E3\u30C3\u30D7",
    "Keep whitespace between media and quoted posts.": "\u30E1\u30C7\u30A3\u30A2\u3068\u5F15\u7528\u3055\u308C\u305F\u6295\u7A3F\u306E\u9593\u306B\u306F\u7A7A\u767D\u3092\u5165\u308C\u3066\u304F\u3060\u3055\u3044\u3002",
    "App shadows": "\u30A2\u30D7\u30EA\u306E\u30B7\u30E3\u30C9\u30A6",
    "Show drop shadows under milXdy app windows.": "milXdy \u30A2\u30D7\u30EA \u30A6\u30A3\u30F3\u30C9\u30A6\u306E\u4E0B\u306B\u30C9\u30ED\u30C3\u30D7 \u30B7\u30E3\u30C9\u30A6\u3092\u8868\u793A\u3057\u307E\u3059\u3002",
    "Unread notification tint": "\u672A\u8AAD\u901A\u77E5\u306E\u8272\u5408\u3044",
    "Use the active palette for new notifications.": "\u65B0\u3057\u3044\u901A\u77E5\u306B\u306F\u30A2\u30AF\u30C6\u30A3\u30D6\u306A\u30D1\u30EC\u30C3\u30C8\u3092\u4F7F\u7528\u3057\u307E\u3059\u3002",
    "PFP surfaces": "PFP \u8868\u9762",
    "Feed PFPs": "\u30D5\u30A3\u30FC\u30C9 PFP",
    "Apply selected shape in timelines.": "\u9078\u629E\u3057\u305F\u30B7\u30A7\u30A4\u30D7\u3092\u30BF\u30A4\u30E0\u30E9\u30A4\u30F3\u306B\u9069\u7528\u3057\u307E\u3059\u3002",
    "Notification PFPs": "\u901A\u77E5 PFP",
    "Apply selected shape in notifications.": "\u9078\u629E\u3057\u305F\u5F62\u72B6\u3092\u901A\u77E5\u306B\u9069\u7528\u3057\u307E\u3059\u3002",
    "Chat PFPs": "\u30C1\u30E3\u30C3\u30C8 PFP",
    "Apply selected shape in X chat tabs.": "\u9078\u629E\u3057\u305F\u5F62\u72B6\u3092 X \u30C1\u30E3\u30C3\u30C8 \u30BF\u30D6\u306B\u9069\u7528\u3057\u307E\u3059\u3002",
    "Buttons and Sounds": "\u30DC\u30BF\u30F3\u3068\u30B5\u30A6\u30F3\u30C9",
    "Clickly post button": "\u30AF\u30EA\u30C3\u30AF\u3057\u3066\u6295\u7A3F\u30DC\u30BF\u30F3",
    "Use a depressed button state.": "\u30DC\u30BF\u30F3\u304C\u62BC\u3055\u308C\u305F\u72B6\u614B\u3092\u4F7F\u7528\u3057\u307E\u3059\u3002",
    "Sidebar bevel": "\u30B5\u30A4\u30C9\u30D0\u30FC\u306E\u30D9\u30D9\u30EB",
    "Give left navigation buttons a raised edge.": "\u5DE6\u5074\u306E\u30CA\u30D3\u30B2\u30FC\u30B7\u30E7\u30F3 \u30DC\u30BF\u30F3\u306E\u30A8\u30C3\u30B8\u3092\u9AD8\u304F\u3057\u307E\u3059\u3002",
    "Show-new-posts pill": "\u65B0\u3057\u3044\u6295\u7A3F\u306E\u8868\u793A\u30D4\u30EB",
    "Style only the inner oval on feed refresh bars.": "\u30D5\u30A3\u30FC\u30C9\u66F4\u65B0\u30D0\u30FC\u306E\u5185\u5074\u306E\u6955\u5186\u306E\u307F\u3092\u30B9\u30BF\u30A4\u30EB\u8A2D\u5B9A\u3057\u307E\u3059\u3002",
    "PNG Exporter": "PNG \u30A8\u30AF\u30B9\u30DD\u30FC\u30BF\u30FC",
    "Border palette": "\u30DC\u30FC\u30C0\u30FC\u30D1\u30EC\u30C3\u30C8",
    "Tweet images": "\u753B\u50CF\u3092\u30C4\u30A4\u30FC\u30C8\u3059\u308B",
    "Include attached media in PNG exports.": "\u6DFB\u4ED8\u3055\u308C\u305F\u30E1\u30C7\u30A3\u30A2\u3092 PNG \u30A8\u30AF\u30B9\u30DD\u30FC\u30C8\u306B\u542B\u3081\u307E\u3059\u3002",
    "Quoted text": "\u5F15\u7528\u3055\u308C\u305F\u30C6\u30AD\u30B9\u30C8",
    "Include quoted post text when available.": "\u53EF\u80FD\u306A\u5834\u5408\u306F\u3001\u5F15\u7528\u3055\u308C\u305F\u6295\u7A3F\u30C6\u30AD\u30B9\u30C8\u3092\u542B\u3081\u307E\u3059\u3002",
    "Quoted images": "\u5F15\u7528\u753B\u50CF",
    "Include quoted post media when available.": "\u53EF\u80FD\u306A\u5834\u5408\u306F\u3001\u5F15\u7528\u3055\u308C\u305F\u6295\u7A3F\u30E1\u30C7\u30A3\u30A2\u3092\u542B\u3081\u307E\u3059\u3002",
    "Shrink tall images": "\u7E26\u9577\u306E\u753B\u50CF\u3092\u7E2E\u5C0F\u3059\u308B",
    "Keep vertical photos from occupying the full width.": "\u7E26\u9577\u306E\u5199\u771F\u304C\u5E45\u5168\u4F53\u3092\u5360\u3081\u306A\u3044\u3088\u3046\u306B\u3057\u3066\u304F\u3060\u3055\u3044\u3002",
    "Date": "\u65E5\u4ED8",
    "Show the tweet date instead of a link.": "\u30EA\u30F3\u30AF\u306E\u4EE3\u308F\u308A\u306B\u30C4\u30A4\u30FC\u30C8\u306E\u65E5\u4ED8\u3092\u8868\u793A\u3057\u307E\u3059\u3002",
    "Beetle stats": "\u30AB\u30D6\u30C8\u30E0\u30B7\u306E\u7D71\u8A08",
    "Include beetles and social credit when RemiStats has them.": "RemiStats \u306B\u30AB\u30D6\u30C8\u30E0\u30B7\u3084\u793E\u4F1A\u7684\u4FE1\u7528\u304C\u3042\u308B\u5834\u5408\u306F\u3001\u305D\u308C\u3089\u3082\u542B\u3081\u307E\u3059\u3002",
    "Border": "\u5883\u754C\u7DDA",
    "Draw the frame around the exported PNG card and media.": "\u30A8\u30AF\u30B9\u30DD\u30FC\u30C8\u3057\u305F PNG \u30AB\u30FC\u30C9\u3068\u30E1\u30C7\u30A3\u30A2\u306E\u5468\u56F2\u306B\u30D5\u30EC\u30FC\u30E0\u3092\u63CF\u753B\u3057\u307E\u3059\u3002",
    "RemiNet Surfaces": "\u30EC\u30DF\u30CD\u30C3\u30C8\u8868\u9762",
    "RemiStats backing box": "RemiStats\u306E\u30D0\u30C3\u30AD\u30F3\u30B0\u30DC\u30C3\u30AF\u30B9",
    "Put a grey frame behind stats and poke controls.": "\u30B9\u30C6\u30FC\u30BF\u30B9\u3068\u30DD\u30FC\u30AF\u30B3\u30F3\u30C8\u30ED\u30FC\u30EB\u306E\u5F8C\u308D\u306B\u7070\u8272\u306E\u30D5\u30EC\u30FC\u30E0\u3092\u7F6E\u304D\u307E\u3059\u3002",
    "Gold poke alerts": "\u30B4\u30FC\u30EB\u30C9\u30DD\u30B1\u30A2\u30E9\u30FC\u30C8",
    'Show incoming "poked you!" flags with a shiny gold finish.': "\u53D7\u4FE1\u3057\u305F\u300C\u7A81\u3044\u305F\u3088!\u300D\u3092\u8868\u793A\u3057\u307E\u3059\u3002\u5149\u6CA2\u306E\u3042\u308B\u30B4\u30FC\u30EB\u30C9\u4ED5\u4E0A\u3052\u306E\u65D7\u3002",
    "RemiNet chat overlay": "RemiNet \u30C1\u30E3\u30C3\u30C8 \u30AA\u30FC\u30D0\u30FC\u30EC\u30A4",
    "Mount global chat in X's right sidebar.": "X \u306E\u53F3\u5074\u306E\u30B5\u30A4\u30C9\u30D0\u30FC\u306B\u30B0\u30ED\u30FC\u30D0\u30EB \u30C1\u30E3\u30C3\u30C8\u3092\u30DE\u30A6\u30F3\u30C8\u3057\u307E\u3059\u3002",
    "Maxxer Visuals": "\u30DE\u30AF\u30B5\u30FC\u30D3\u30B8\u30E5\u30A2\u30EB",
    "Maxxer intensity": "\u30DE\u30C3\u30AF\u30B9\u30B5\u30FC\u306E\u5F37\u5EA6",
    "Subtle": "\u5FAE\u5999\u306A",
    "Marked rows": "\u30DE\u30FC\u30AF\u3055\u308C\u305F\u884C",
    "Raised cards": "\u30EC\u30A4\u30BA\u30AB\u30FC\u30C9",
    "Maxxer barriers": "\u30DE\u30AF\u30B5\u30FC\u30D0\u30EA\u30A2",
    "Beveled": "\u9762\u53D6\u308A\u3055\u308C\u305F",
    "Disable Maxxer entirely": "Maxxer \u3092\u5B8C\u5168\u306B\u7121\u52B9\u306B\u3059\u308B",
    "Stop Maxxer scanning, badges, sounds, and visual effects on X.": "X \u4E0A\u306E Maxxer \u30B9\u30AD\u30E3\u30F3\u3001\u30D0\u30C3\u30B8\u3001\u30B5\u30A6\u30F3\u30C9\u3001\u304A\u3088\u3073\u8996\u899A\u52B9\u679C\u3092\u505C\u6B62\u3057\u307E\u3059\u3002",
    "Disable self tracking": "\u81EA\u5DF1\u8FFD\u8DE1\u3092\u7121\u52B9\u306B\u3059\u308B",
    "Style your own Milady posts without level tracking.": "\u30EC\u30D9\u30EB\u8FFD\u8DE1\u306A\u3057\u3067\u3001\u72EC\u81EA\u306E Milady \u6295\u7A3F\u3092\u30B9\u30BF\u30A4\u30EB\u8A2D\u5B9A\u3067\u304D\u307E\u3059\u3002",
    "Maxxer shimmer": "\u30DE\u30C3\u30AF\u30B9\u30B5\u30FC\u30B7\u30DE\u30FC",
    "Animate the Milady sheen.": "Milady \u306E\u5149\u6CA2\u3092\u30A2\u30CB\u30E1\u30FC\u30B7\u30E7\u30F3\u5316\u3057\u307E\u3059\u3002",
    "RemiStats appearance": "\u30EC\u30DF\u30B9\u30BF\u30C3\u30C4\u306E\u5916\u89B3",
    "RemiStats and Poke": "RemiStats\u3068\u30DD\u30B1",
    "Show metric icons": "\u30E1\u30C8\u30EA\u30C3\u30AF\u30A2\u30A4\u30B3\u30F3\u3092\u8868\u793A",
    "Display icon buttons and badge metric icons.": "\u30A2\u30A4\u30B3\u30F3 \u30DC\u30BF\u30F3\u3068\u30D0\u30C3\u30B8 \u30E1\u30C8\u30EA\u30C3\u30AF \u30A2\u30A4\u30B3\u30F3\u3092\u8868\u793A\u3057\u307E\u3059\u3002",
    "Score group": "\u30B9\u30B3\u30A2\u30B0\u30EB\u30FC\u30D7",
    "Show the star score metric.": "\u30B9\u30BF\u30FC\u30B9\u30B3\u30A2\u306E\u30E1\u30C8\u30EA\u30AF\u30B9\u3092\u8868\u793A\u3057\u307E\u3059\u3002",
    "Beetle group": "\u30AB\u30D6\u30C8\u30E0\u30B7\u30B0\u30EB\u30FC\u30D7",
    "Show the beetle count metric.": "\u30AB\u30D6\u30C8\u30E0\u30B7\u306E\u6570\u306E\u30E1\u30C8\u30EA\u30AF\u30B9\u3092\u8868\u793A\u3057\u307E\u3059\u3002",
    "Poke action": "\u7A81\u304F\u30A2\u30AF\u30B7\u30E7\u30F3",
    "Show the remilia.net poke button.": "remilia.net\u306E\u30DD\u30B1\u30DC\u30BF\u30F3\u3092\u8868\u793A\u3057\u307E\u3059\u3002",
    "Milady Maxxer display": "\u30DF\u30EC\u30C7\u30A3\u30DE\u30AF\u30B5\u30FC\u306E\u30C7\u30A3\u30B9\u30D7\u30EC\u30A4",
    "Maxxer Behavior": "\u30DE\u30C3\u30AF\u30B9\u30B5\u30FC\u306E\u52D5\u4F5C",
    "Milady Maxxer mode": "\u30DF\u30EC\u30C7\u30A3\u30DE\u30AD\u30B5\u30FC\u30E2\u30FC\u30C9",
    "Milady effects": "\u30DF\u30EC\u30C7\u30A3\u30A8\u30D5\u30A7\u30AF\u30C8",
    "Debug view": "\u30C7\u30D0\u30C3\u30B0\u30D3\u30E5\u30FC",
    "Level badge": "\u30EC\u30D9\u30EB\u30D0\u30C3\u30B8",
    "Show each account's Milady Maxxer level badge.": "\u5404\u30A2\u30AB\u30A6\u30F3\u30C8\u306E Milady Maxxer \u30EC\u30D9\u30EB\u306E\u30D0\u30C3\u30B8\u3092\u8868\u793A\u3057\u307E\u3059\u3002",
    "Include RemiStats beetle users": "RemiStats \u30AB\u30D6\u30C8\u30E0\u30B7 \u30E6\u30FC\u30B6\u30FC\u3092\u542B\u3081\u308B",
    "Treat users with beetle stats as Milady Maxxer candidates.": "\u30AB\u30D6\u30C8\u30E0\u30B7\u306E\u7D71\u8A08\u3092\u6301\u3064\u30E6\u30FC\u30B6\u30FC\u3092 Milady Maxxer \u5019\u88DC\u3068\u3057\u3066\u6271\u3044\u307E\u3059\u3002",
    "Milady/beetle stats only": "\u30DF\u30EC\u30C7\u30A3/\u30AB\u30D6\u30C8\u30E0\u30B7\u7D71\u8A08\u306E\u307F",
    "Hide timeline posts unless the author is detected as Milady or has RemiStats beetles.": "\u6295\u7A3F\u8005\u304C Milady \u3068\u3057\u3066\u691C\u51FA\u3055\u308C\u308B\u304B\u3001RemiStats \u30AB\u30D6\u30C8\u30E0\u30B7\u3092\u6301\u3063\u3066\u3044\u308B\u5834\u5408\u3092\u9664\u304D\u3001\u30BF\u30A4\u30E0\u30E9\u30A4\u30F3\u306E\u6295\u7A3F\u3092\u975E\u8868\u793A\u306B\u3057\u307E\u3059\u3002",
    "Profile card style": "\u30D7\u30ED\u30D5\u30A3\u30FC\u30EB\u30AB\u30FC\u30C9\u306E\u30B9\u30BF\u30A4\u30EB",
    "Full treatment": "\u5B8C\u5168\u306A\u6CBB\u7642",
    "Hide premium layer": "\u30D7\u30EC\u30DF\u30A2\u30E0\u30EC\u30A4\u30E4\u30FC\u3092\u975E\u8868\u793A\u306B\u3059\u308B",
    "Silver only": "\u30B7\u30EB\u30D0\u30FC\u306E\u307F",
    "Milady Maxxer handle lists": "Milady Maxxer\u306E\u30CF\u30F3\u30C9\u30EB\u4E00\u89A7",
    "Handle Lists": "\u30CF\u30F3\u30C9\u30EB\u30EA\u30B9\u30C8",
    "Always-allowed handles": "\u5E38\u306B\u8A31\u53EF\u3055\u308C\u308B\u30CF\u30F3\u30C9\u30EB",
    "Manual Milady handles": "\u624B\u52D5\u30DF\u30EC\u30C7\u30A3\u30CF\u30F3\u30C9\u30EB",
    "one handle per line": "1 \u884C\u306B 1 \u3064\u306E\u30CF\u30F3\u30C9\u30EB",
    "External Milady Maxxer resources": "Milady Maxxer \u306E\u5916\u90E8\u30EA\u30BD\u30FC\u30B9",
    "Original Miladymaxxer repository": "\u30AA\u30EA\u30B8\u30CA\u30EB\u306E Miladymaxxer \u30EA\u30DD\u30B8\u30C8\u30EA",
    "Full appearance warning": "\u5B8C\u5168\u5916\u89B3\u8B66\u544A",
    "WARNING:": "\u8B66\u544A:",
    "milXdy is in beta. The Full appearance settings are unstable and very laggy. Use with caution.": "milXdy \u306F\u30D9\u30FC\u30BF\u7248\u3067\u3059\u3002\u5B8C\u5168\u306A\u5916\u89B3\u8A2D\u5B9A\u306F\u4E0D\u5B89\u5B9A\u3067\u3001\u975E\u5E38\u306B\u9045\u308C\u307E\u3059\u3002\u614E\u91CD\u306B\u4F7F\u7528\u3057\u3066\u304F\u3060\u3055\u3044\u3002",
    "I have infinite RAM": "\u7121\u9650\u306ERAM\u304C\u3042\u308A\u307E\u3059",
    "im scared": "\u6016\u3044\u3067\u3059",
    "Finish RemiliaNET sign-in, then retry the session.": "RemiliaNET \u30B5\u30A4\u30F3\u30A4\u30F3\u3092\u5B8C\u4E86\u3057\u3066\u304B\u3089\u3001\u30BB\u30C3\u30B7\u30E7\u30F3\u3092\u518D\u8A66\u884C\u3057\u307E\u3059\u3002",
    "Full setup canceled.": "\u30D5\u30EB\u30BB\u30C3\u30C8\u30A2\u30C3\u30D7\u304C\u30AD\u30E3\u30F3\u30BB\u30EB\u3055\u308C\u307E\u3057\u305F\u3002",
    "Applying full setup...": "\u5B8C\u5168\u306A\u30BB\u30C3\u30C8\u30A2\u30C3\u30D7\u3092\u9069\u7528\u3057\u3066\u3044\u307E\u3059...",
    "Full suite is on. Runtime performance stayed unchanged.": "\u30D5\u30EB\u30B9\u30A4\u30FC\u30C8\u304C\u30AA\u30F3\u306B\u306A\u3063\u3066\u3044\u307E\u3059\u3002\u5B9F\u884C\u6642\u306E\u30D1\u30D5\u30A9\u30FC\u30DE\u30F3\u30B9\u306F\u5909\u308F\u308A\u307E\u305B\u3093\u3067\u3057\u305F\u3002",
    "X is ready. The enabled rail apps will mount on refresh.": "X\u306F\u6E96\u5099\u304C\u3067\u304D\u3066\u3044\u307E\u3059\u3002\u6709\u52B9\u306A\u30EC\u30FC\u30EB \u30A2\u30D7\u30EA\u306F\u66F4\u65B0\u6642\u306B\u30DE\u30A6\u30F3\u30C8\u3055\u308C\u307E\u3059\u3002",
    "RemiStats icons are disabled": "RemiStats \u30A2\u30A4\u30B3\u30F3\u304C\u7121\u52B9\u306B\u306A\u3063\u3066\u3044\u307E\u3059",
    "Unavailable": "\u5229\u7528\u4E0D\u53EF",
    "Full appearance canceled.": "\u30D5\u30EB\u51FA\u6F14\u30AD\u30E3\u30F3\u30BB\u30EB\u3002",
    "Saved Maxxer setting.": "Maxxer\u8A2D\u5B9A\u3092\u4FDD\u5B58\u3057\u307E\u3057\u305F\u3002",
    "Applied visual theme.": "\u9069\u7528\u3055\u308C\u305F\u30D3\u30B8\u30E5\u30A2\u30EB\u30C6\u30FC\u30DE\u3002",
    "Paste milXdy appearance string": "milXdy \u306E\u5916\u89B3\u6587\u5B57\u5217\u3092\u8CBC\u308A\u4ED8\u3051\u307E\u3059",
    "Select a saved custom theme to delete": "\u524A\u9664\u3059\u308B\u4FDD\u5B58\u6E08\u307F\u30AB\u30B9\u30BF\u30E0\u30C6\u30FC\u30DE\u3092\u9078\u629E\u3057\u307E\u3059",
    "Delete selected custom theme": "\u9078\u629E\u3057\u305F\u30AB\u30B9\u30BF\u30E0\u30C6\u30FC\u30DE\u3092\u524A\u9664\u3057\u307E\u3059",
    "Select a saved custom theme to delete.": "\u524A\u9664\u3059\u308B\u4FDD\u5B58\u6E08\u307F\u306E\u30AB\u30B9\u30BF\u30E0 \u30C6\u30FC\u30DE\u3092\u9078\u629E\u3057\u307E\u3059\u3002",
    "Theme was already removed.": "\u30C6\u30FC\u30DE\u306F\u3059\u3067\u306B\u524A\u9664\u3055\u308C\u3066\u3044\u307E\u3059\u3002",
    "Exported theme file.": "\u30C6\u30FC\u30DE\u30D5\u30A1\u30A4\u30EB\u3092\u30A8\u30AF\u30B9\u30DD\u30FC\u30C8\u3057\u307E\u3057\u305F\u3002",
    "Copied share string.": "\u30B3\u30D4\u30FC\u3055\u308C\u305F\u5171\u6709\u6587\u5B57\u5217\u3002",
    "Imported share string. Apply or save it.": "\u30A4\u30F3\u30DD\u30FC\u30C8\u3055\u308C\u305F\u5171\u6709\u6587\u5B57\u5217\u3002\u9069\u7528\u307E\u305F\u306F\u4FDD\u5B58\u3057\u307E\u3059\u3002",
    "Import failed. The share string is invalid.": "\u30A4\u30F3\u30DD\u30FC\u30C8\u306B\u5931\u6557\u3057\u307E\u3057\u305F\u3002\u5171\u6709\u6587\u5B57\u5217\u304C\u7121\u52B9\u3067\u3059\u3002",
    "Imported theme. Apply or save it.": "\u30A4\u30F3\u30DD\u30FC\u30C8\u3055\u308C\u305F\u30C6\u30FC\u30DE\u3002\u9069\u7528\u307E\u305F\u306F\u4FDD\u5B58\u3057\u307E\u3059\u3002",
    "Import failed. Use a milXdy visual theme JSON file.": "\u30A4\u30F3\u30DD\u30FC\u30C8\u306B\u5931\u6557\u3057\u307E\u3057\u305F\u3002 milXdy \u30D3\u30B8\u30E5\u30A2\u30EB \u30C6\u30FC\u30DE JSON \u30D5\u30A1\u30A4\u30EB\u3092\u4F7F\u7528\u3057\u307E\u3059\u3002",
    "No maximum": "\u4E0A\u9650\u306A\u3057",
    "No release download is available yet. Try refresh first.": "\u307E\u3060\u30C0\u30A6\u30F3\u30ED\u30FC\u30C9\u3067\u304D\u308B\u30EA\u30EA\u30FC\u30B9\u306F\u3042\u308A\u307E\u305B\u3093\u3002\u307E\u305A\u30EA\u30D5\u30EC\u30C3\u30B7\u30E5\u3057\u3066\u307F\u3066\u304F\u3060\u3055\u3044\u3002",
    "a release zip": "\u30EA\u30EA\u30FC\u30B9\u30B8\u30C3\u30D7",
    "Opened the release page.": "\u30EA\u30EA\u30FC\u30B9\u30DA\u30FC\u30B8\u3092\u958B\u8A2D\u3057\u307E\u3057\u305F\u3002",
    "Update steps copied. Replace files in the same folder before using Reload.": "\u66F4\u65B0\u30B9\u30C6\u30C3\u30D7\u304C\u30B3\u30D4\u30FC\u3055\u308C\u307E\u3057\u305F\u3002\u518D\u30ED\u30FC\u30C9\u3092\u4F7F\u7528\u3059\u308B\u524D\u306B\u3001\u540C\u3058\u30D5\u30A9\u30EB\u30C0\u30FC\u5185\u306E\u30D5\u30A1\u30A4\u30EB\u3092\u7F6E\u304D\u63DB\u3048\u3066\u304F\u3060\u3055\u3044\u3002",
    "Copy failed. Use the README update steps.": "\u30B3\u30D4\u30FC\u306B\u5931\u6557\u3057\u307E\u3057\u305F\u3002 README \u306E\u66F4\u65B0\u624B\u9806\u3092\u4F7F\u7528\u3057\u3066\u304F\u3060\u3055\u3044\u3002",
    "Choose an LLM first.": "\u307E\u305A LLM \u3092\u9078\u629E\u3057\u307E\u3059\u3002",
    "Copy failed. Copy Steps first, then open your LLM manually.": "\u30B3\u30D4\u30FC\u306B\u5931\u6557\u3057\u307E\u3057\u305F\u3002\u307E\u305A\u30B9\u30C6\u30C3\u30D7\u3092\u30B3\u30D4\u30FC\u3057\u3066\u304B\u3089\u3001LLM \u3092\u624B\u52D5\u3067\u958B\u304D\u307E\u3059\u3002",
    "Custom LLM URL was not set.": "\u30AB\u30B9\u30BF\u30E0 LLM URL \u304C\u8A2D\u5B9A\u3055\u308C\u3066\u3044\u307E\u305B\u3093\u3067\u3057\u305F\u3002",
    "LLM prompt copied. Paste it into the opened chat if the site does not accept prefilled text.": "LLM \u30D7\u30ED\u30F3\u30D7\u30C8\u304C\u30B3\u30D4\u30FC\u3055\u308C\u307E\u3057\u305F\u3002\u30B5\u30A4\u30C8\u304C\u4E8B\u524D\u5165\u529B\u30C6\u30AD\u30B9\u30C8\u3092\u53D7\u3051\u5165\u308C\u306A\u3044\u5834\u5408\u306F\u3001\u958B\u3044\u3066\u3044\u308B\u30C1\u30E3\u30C3\u30C8\u306B\u305D\u308C\u3092\u8CBC\u308A\u4ED8\u3051\u307E\u3059\u3002",
    "Reloading extension. Refresh X/Twitter tabs after it comes back.": "\u62E1\u5F35\u6A5F\u80FD\u3092\u30EA\u30ED\u30FC\u30C9\u3057\u3066\u3044\u307E\u3059\u3002\u623B\u3063\u305F\u3089\u3001X/Twitter \u30BF\u30D6\u3092\u66F4\u65B0\u3057\u307E\u3059\u3002",
    "Checking for updates...": "\u30A2\u30C3\u30D7\u30C7\u30FC\u30C8\u3092\u30C1\u30A7\u30C3\u30AF\u3057\u3066\u3044\u307E\u3059...",
    "this build's profile archive": "\u3053\u306E\u30D3\u30EB\u30C9\u306E\u30D7\u30ED\u30D5\u30A1\u30A4\u30EB \u30A2\u30FC\u30AB\u30A4\u30D6",
    "Update check failed": "\u66F4\u65B0\u30C1\u30A7\u30C3\u30AF\u306B\u5931\u6557\u3057\u307E\u3057\u305F",
    "milXdy is up to date": "milXdy\u306F\u6700\u65B0\u3067\u3059",
    "Custom LLM chat URL": "\u30AB\u30B9\u30BF\u30E0 LLM \u30C1\u30E3\u30C3\u30C8 URL",
    "recently": "\u6700\u8FD1",
    "Switch to the X/Twitter tab you want to measure, then start the benchmark.": "\u6E2C\u5B9A\u3057\u305F\u3044X/Twitter\u30BF\u30D6\u306B\u5207\u308A\u66FF\u3048\u3066\u30D9\u30F3\u30C1\u30DE\u30FC\u30AF\u3092\u958B\u59CB\u3057\u307E\u3059\u3002",
    'Enable "Collect performance counters" above so results are saved for comparison.': "\u4E0A\u8A18\u306E\u300C\u30D1\u30D5\u30A9\u30FC\u30DE\u30F3\u30B9 \u30AB\u30A6\u30F3\u30BF\u30FC\u306E\u53CE\u96C6\u300D\u3092\u6709\u52B9\u306B\u3059\u308B\u3068\u3001\u7D50\u679C\u304C\u6BD4\u8F03\u306E\u305F\u3081\u306B\u4FDD\u5B58\u3055\u308C\u307E\u3059\u3002",
    "A benchmark is already running on that tab - wait for it to finish.": "\u30D9\u30F3\u30C1\u30DE\u30FC\u30AF\u306F\u305D\u306E\u30BF\u30D6\u3067\u3059\u3067\u306B\u5B9F\u884C\u3055\u308C\u3066\u3044\u307E\u3059\u3002\u5B8C\u4E86\u3059\u308B\u307E\u3067\u5F85\u3061\u307E\u3059\u3002",
    "No frames were sampled. Keep the X tab focused and scroll during the run, then retry.": "\u30D5\u30EC\u30FC\u30E0\u306F\u30B5\u30F3\u30D7\u30EA\u30F3\u30B0\u3055\u308C\u307E\u305B\u3093\u3067\u3057\u305F\u3002\u5B9F\u884C\u4E2D\u306F [X] \u30BF\u30D6\u306B\u30D5\u30A9\u30FC\u30AB\u30B9\u3092\u5F53\u3066\u305F\u307E\u307E\u30B9\u30AF\u30ED\u30FC\u30EB\u3057\u3001\u518D\u8A66\u884C\u3057\u3066\u304F\u3060\u3055\u3044\u3002",
    "Could not reach the X tab - reload it so the latest extension is loaded, then retry.": "[X] \u30BF\u30D6\u306B\u30A2\u30AF\u30BB\u30B9\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F\u3002\u6700\u65B0\u306E\u62E1\u5F35\u6A5F\u80FD\u304C\u30ED\u30FC\u30C9\u3055\u308C\u308B\u3088\u3046\u306B\u518D\u30ED\u30FC\u30C9\u3057\u3066\u304B\u3089\u3001\u518D\u8A66\u884C\u3057\u3066\u304F\u3060\u3055\u3044\u3002",
    "Report copied to clipboard.": "\u30EC\u30DD\u30FC\u30C8\u304C\u30AF\u30EA\u30C3\u30D7\u30DC\u30FC\u30C9\u306B\u30B3\u30D4\u30FC\u3055\u308C\u307E\u3057\u305F\u3002",
    "Copy failed. Select the report manually.": "\u30B3\u30D4\u30FC\u306B\u5931\u6557\u3057\u307E\u3057\u305F\u3002\u30EC\u30DD\u30FC\u30C8\u3092\u624B\u52D5\u3067\u9078\u629E\u3057\u307E\u3059\u3002",
    "Avg FPS": "\u5E73\u5747 FPS",
    "Worst frame gap": "\u6700\u60AA\u306E\u30D5\u30EC\u30FC\u30E0\u30AE\u30E3\u30C3\u30D7",
    "Frames >50ms": "\u30D5\u30EC\u30FC\u30E0 >50ms",
    "Frames >100ms": "\u30D5\u30EC\u30FC\u30E0 >100ms",
    "Long tasks": "\u9577\u3044\u30BF\u30B9\u30AF",
    "Worst long task": "\u6700\u60AA\u306E\u9577\u6642\u9593\u30BF\u30B9\u30AF",
    "Max vs Moderate": "\u6700\u5927 vs \u4E2D\u7A0B\u5EA6",
    "no worse than Moderate": "\u4E2D\u7A0B\u5EA6\u3088\u308A\u60AA\u304F\u306A\u3044",
    "Copy failed. Disable LLM assisted to open a prefilled report instead.": "\u30B3\u30D4\u30FC\u306B\u5931\u6557\u3057\u307E\u3057\u305F\u3002\u4EE3\u308F\u308A\u306B\u4E8B\u524D\u5165\u529B\u3055\u308C\u305F\u30EC\u30DD\u30FC\u30C8\u3092\u958B\u304F\u305F\u3081\u306E LLM \u652F\u63F4\u3092\u7121\u52B9\u306B\u3057\u307E\u3059\u3002",
    "Opened GitHub issue form.": "GitHub \u306E\u554F\u984C\u30D5\u30A9\u30FC\u30E0\u3092\u958B\u8A2D\u3057\u307E\u3057\u305F\u3002",
    "Opened X reply composer.": "X\u30EA\u30D7\u30E9\u30A4\u30B3\u30F3\u30DD\u30FC\u30B6\u30FC\u3092\u958B\u304D\u307E\u3057\u305F\u3002",
    "LLM prompt copied": "LLM \u30D7\u30ED\u30F3\u30D7\u30C8\u304C\u30B3\u30D4\u30FC\u3055\u308C\u307E\u3057\u305F",
    " via browser session": "\u30D6\u30E9\u30A6\u30B6\u30BB\u30C3\u30B7\u30E7\u30F3\u7D4C\u7531",
    "Not signed in": "\u30B5\u30A4\u30F3\u30A4\u30F3\u3057\u3066\u3044\u307E\u305B\u3093",
    "Click Log in on RemiliaNET, finish the site login flow, then click Retry session.": "\u300CRemiliaNET \u306B\u30ED\u30B0\u30A4\u30F3\u300D\u3092\u30AF\u30EA\u30C3\u30AF\u3057\u3001\u30B5\u30A4\u30C8\u306E\u30ED\u30B0\u30A4\u30F3\u30D5\u30ED\u30FC\u3092\u7D42\u4E86\u3057\u3066\u3001\u300C\u30BB\u30C3\u30B7\u30E7\u30F3\u3092\u518D\u8A66\u884C\u300D\u3092\u30AF\u30EA\u30C3\u30AF\u3057\u307E\u3059\u3002",
    "Checking browser session...": "\u30D6\u30E9\u30A6\u30B6\u30BB\u30C3\u30B7\u30E7\u30F3\u3092\u78BA\u8A8D\u3057\u3066\u3044\u307E\u3059...",
    "Browser session detected.": "\u30D6\u30E9\u30A6\u30B6\u30BB\u30C3\u30B7\u30E7\u30F3\u304C\u691C\u51FA\u3055\u308C\u307E\u3057\u305F\u3002",
    "No browser session detected. Complete RemiliaNET SSO first.": "\u30D6\u30E9\u30A6\u30B6\u30BB\u30C3\u30B7\u30E7\u30F3\u304C\u691C\u51FA\u3055\u308C\u307E\u305B\u3093\u3067\u3057\u305F\u3002\u307E\u305A RemiliaNET SSO \u3092\u5B8C\u4E86\u3057\u307E\u3059\u3002",
    "Disconnected from milXdy. Your RemiliaNET website session may still be active.": "milXdy\u304B\u3089\u5207\u65AD\u3055\u308C\u307E\u3057\u305F\u3002 RemiliaNET Web \u30B5\u30A4\u30C8\u306E\u30BB\u30C3\u30B7\u30E7\u30F3\u306F\u307E\u3060\u30A2\u30AF\u30C6\u30A3\u30D6\u3067\u3042\u308B\u53EF\u80FD\u6027\u304C\u3042\u308A\u307E\u3059\u3002",
    "unknown": "\u4E0D\u660E",
    "ok": "\u308F\u304B\u308A\u307E\u3057\u305F",
    "Root Visual Enhancements": "\u30EB\u30FC\u30C8\u306E\u30D3\u30B8\u30E5\u30A2\u30EB\u5F37\u5316",
    "Adds lightweight X visual markers, notification state, sounds, and Tweet PNG actions.": "\u8EFD\u91CF\u306E X \u30D3\u30B8\u30E5\u30A2\u30EB \u30DE\u30FC\u30AB\u30FC\u3001\u901A\u77E5\u72B6\u614B\u3001\u30B5\u30A6\u30F3\u30C9\u3001Tweet PNG \u30A2\u30AF\u30B7\u30E7\u30F3\u3092\u8FFD\u52A0\u3057\u307E\u3059\u3002",
    "Core X visual polish, notification state, sounds, and invoked Tweet PNG affordances.": "Core X \u306E\u30D3\u30B8\u30E5\u30A2\u30EB\u306E\u6D17\u7DF4\u3001\u901A\u77E5\u72B6\u614B\u3001\u30B5\u30A6\u30F3\u30C9\u3001\u304A\u3088\u3073\u547C\u3073\u51FA\u3055\u308C\u305F Tweet PNG \u30A2\u30D5\u30A9\u30FC\u30C0\u30F3\u30B9\u3002",
    "Reads current X page surfaces only.": "\u73FE\u5728\u306E X \u30DA\u30FC\u30B8 \u30B5\u30FC\u30D5\u30A7\u30B9\u306E\u307F\u3092\u8AAD\u307F\u53D6\u308A\u307E\u3059\u3002",
    "Uses appearance profile and visual theme settings.": "\u5916\u89B3\u30D7\u30ED\u30D5\u30A1\u30A4\u30EB\u3068\u30D3\u30B8\u30E5\u30A2\u30EB\u30C6\u30FC\u30DE\u8A2D\u5B9A\u3092\u4F7F\u7528\u3057\u307E\u3059\u3002",
    "Tweet PNG": "\u30C4\u30A4\u30FC\u30C8PNG",
    "Renders local PNG exports from X share actions when invoked by the user.": "\u30E6\u30FC\u30B6\u30FC\u304C\u547C\u3073\u51FA\u3059\u3068\u3001X \u5171\u6709\u30A2\u30AF\u30B7\u30E7\u30F3\u304B\u3089\u30ED\u30FC\u30AB\u30EB PNG \u30A8\u30AF\u30B9\u30DD\u30FC\u30C8\u3092\u30EC\u30F3\u30C0\u30EA\u30F3\u30B0\u3057\u307E\u3059\u3002",
    "Export a reviewed local PNG from a post share action.": "\u5171\u6709\u5F8C\u306E\u30A2\u30AF\u30B7\u30E7\u30F3\u304B\u3089\u30EC\u30D3\u30E5\u30FC\u6E08\u307F\u306E\u30ED\u30FC\u30AB\u30EB PNG \u3092\u30A8\u30AF\u30B9\u30DD\u30FC\u30C8\u3057\u307E\u3059\u3002",
    "Renders selected post content locally after user action.": "\u30E6\u30FC\u30B6\u30FC\u30A2\u30AF\u30B7\u30E7\u30F3\u5F8C\u306B\u3001\u9078\u629E\u3057\u305F\u6295\u7A3F\u30B3\u30F3\u30C6\u30F3\u30C4\u3092\u30ED\u30FC\u30AB\u30EB\u306B\u30EC\u30F3\u30C0\u30EA\u30F3\u30B0\u3057\u307E\u3059\u3002",
    "Uses appearance settings for export styling.": "\u30A8\u30AF\u30B9\u30DD\u30FC\u30C8\u306E\u30B9\u30BF\u30A4\u30EB\u8A2D\u5B9A\u306B\u5916\u89B3\u8A2D\u5B9A\u3092\u4F7F\u7528\u3057\u307E\u3059\u3002",
    "Remilia Wiki Hyperlinks": "\u30EC\u30DF\u30EA\u30A2 Wiki \u306E\u30CF\u30A4\u30D1\u30FC\u30EA\u30F3\u30AF",
    "Links Remilia ecosystem terms on X to local wiki previews.": "X \u306E\u30EC\u30DF\u30EA\u30A2 \u30A8\u30B3\u30B7\u30B9\u30C6\u30E0\u7528\u8A9E\u3092\u30ED\u30FC\u30AB\u30EB Wiki \u30D7\u30EC\u30D3\u30E5\u30FC\u306B\u30EA\u30F3\u30AF\u3057\u307E\u3059\u3002",
    "Link Remilia ecosystem terms on X to local wiki previews.": "X \u306E\u30EC\u30DF\u30EA\u30A2 \u30A8\u30B3\u30B7\u30B9\u30C6\u30E0\u6761\u4EF6\u3092\u30ED\u30FC\u30AB\u30EB Wiki \u30D7\u30EC\u30D3\u30E5\u30FC\u306B\u30EA\u30F3\u30AF\u3057\u307E\u3059\u3002",
    "Scans visible post text for local term matches.": "\u8868\u793A\u3055\u308C\u3066\u3044\u308B\u6295\u7A3F\u30C6\u30AD\u30B9\u30C8\u3092\u30B9\u30AD\u30E3\u30F3\u3057\u3066\u3001\u30ED\u30FC\u30AB\u30EB\u7528\u8A9E\u306B\u4E00\u81F4\u3059\u308B\u3082\u306E\u3092\u63A2\u3057\u307E\u3059\u3002",
    "Stores wiki hyperlink settings, aliases, and deny terms.": "Wiki \u306E\u30CF\u30A4\u30D1\u30FC\u30EA\u30F3\u30AF\u8A2D\u5B9A\u3001\u30A8\u30A4\u30EA\u30A2\u30B9\u3001\u304A\u3088\u3073\u62D2\u5426\u6761\u4EF6\u3092\u4FDD\u5B58\u3057\u307E\u3059\u3002",
    "Remilia Wiki": "\u30EC\u30DF\u30EA\u30A2 Wiki",
    "Opens Remilia Wiki pages in a docked sidebar surface.": "\u30C9\u30C3\u30AD\u30F3\u30B0\u3055\u308C\u305F\u30B5\u30A4\u30C9\u30D0\u30FC\u753B\u9762\u3067\u30EC\u30DF\u30EA\u30A2 Wiki \u30DA\u30FC\u30B8\u3092\u958B\u304D\u307E\u3059\u3002",
    "Open Remilia Wiki from the shared side rail and route wiki links into a docked panel.": "\u5171\u6709\u30B5\u30A4\u30C9 \u30EC\u30FC\u30EB\u304B\u3089 Remilia Wiki \u3092\u958B\u304D\u3001Wiki \u30EA\u30F3\u30AF\u3092\u30C9\u30C3\u30AD\u30F3\u30B0\u3055\u308C\u305F\u30D1\u30CD\u30EB\u306B\u30EB\u30FC\u30C6\u30A3\u30F3\u30B0\u3057\u307E\u3059\u3002",
    "Displays pages from wiki.remilia.org when opened by the user.": "\u30E6\u30FC\u30B6\u30FC\u304C\u958B\u304F\u3068 wiki.remilia.org \u306E\u30DA\u30FC\u30B8\u304C\u8868\u793A\u3055\u308C\u307E\u3059\u3002",
    "Navigates only to validated Remilia Wiki URLs.": "\u691C\u8A3C\u3055\u308C\u305F Remilia Wiki URL \u306E\u307F\u306B\u79FB\u52D5\u3057\u307E\u3059\u3002",
    "Stores sidebar placement and the most recent wiki URL.": "\u30B5\u30A4\u30C9\u30D0\u30FC\u306E\u914D\u7F6E\u3068\u6700\u65B0\u306E Wiki URL \u3092\u4FDD\u5B58\u3057\u307E\u3059\u3002",
    "Post-reading": "\u8AAD\u66F8\u5F8C",
    "Reads posts aloud and adds a docked playback surface.": "\u6295\u7A3F\u3092\u8AAD\u307F\u4E0A\u3052\u3001\u30C9\u30C3\u30AD\u30F3\u30B0\u3055\u308C\u305F\u518D\u751F\u30B5\u30FC\u30D5\u30A7\u30B9\u3092\u8FFD\u52A0\u3057\u307E\u3059\u3002",
    "Read posts aloud from a docked playback surface.": "\u30C9\u30C3\u30AD\u30F3\u30B0\u3055\u308C\u305F\u518D\u751F\u9762\u304B\u3089\u6295\u7A3F\u3092\u8AAD\u307F\u4E0A\u3052\u307E\u3059\u3002",
    "OCR uses packaged local worker assets when image text is requested.": "OCR \u306F\u3001\u753B\u50CF\u30C6\u30AD\u30B9\u30C8\u304C\u8981\u6C42\u3055\u308C\u305F\u3068\u304D\u306B\u3001\u30D1\u30C3\u30B1\u30FC\u30B8\u5316\u3055\u308C\u305F\u30ED\u30FC\u30AB\u30EB \u30EF\u30FC\u30AB\u30FC \u30A2\u30BB\u30C3\u30C8\u3092\u4F7F\u7528\u3057\u307E\u3059\u3002",
    "Reads selected post text, quote text, and optional image text locally.": "\u9078\u629E\u3057\u305F\u6295\u7A3F\u30C6\u30AD\u30B9\u30C8\u3001\u5F15\u7528\u30C6\u30AD\u30B9\u30C8\u3001\u304A\u3088\u3073\u30AA\u30D7\u30B7\u30E7\u30F3\u306E\u753B\u50CF\u30C6\u30AD\u30B9\u30C8\u3092\u30ED\u30FC\u30AB\u30EB\u3067\u8AAD\u307F\u53D6\u308A\u307E\u3059\u3002",
    "Stores playback, voice, and reader settings.": "\u518D\u751F\u3001\u97F3\u58F0\u3001\u30EA\u30FC\u30C0\u30FC\u306E\u8A2D\u5B9A\u3092\u4FDD\u5B58\u3057\u307E\u3059\u3002",
    "Adds RemiStats profile and user metrics to X surfaces.": "RemiStats \u30D7\u30ED\u30D5\u30A1\u30A4\u30EB\u3068\u30E6\u30FC\u30B6\u30FC \u30E1\u30C8\u30EA\u30AF\u30B9\u3092 X \u30B5\u30FC\u30D5\u30A7\u30B9\u306B\u8FFD\u52A0\u3057\u307E\u3059\u3002",
    "Show RemiStats profile, post, and poke context on X.": "RemiStats \u306E\u30D7\u30ED\u30D5\u30A3\u30FC\u30EB\u3092\u8868\u793A\u3057\u3001X \u306B\u6295\u7A3F\u3057\u3001\u30B3\u30F3\u30C6\u30AD\u30B9\u30C8\u3092\u30DD\u30FC\u30AF\u3057\u307E\u3059\u3002",
    "Fetches RemiStats and RemiliaNET profile data for visible handles.": "\u8868\u793A\u3055\u308C\u3066\u3044\u308B\u30CF\u30F3\u30C9\u30EB\u306E RemiStats \u304A\u3088\u3073 RemiliaNET \u30D7\u30ED\u30D5\u30A1\u30A4\u30EB \u30C7\u30FC\u30BF\u3092\u53D6\u5F97\u3057\u307E\u3059\u3002",
    "Sends X handles to the RemiStats API when badge data is needed and may resolve verified PFP owners through Ethereum RPC.": "\u30D0\u30C3\u30B8 \u30C7\u30FC\u30BF\u304C\u5FC5\u8981\u306A\u5834\u5408\u306B X \u30CF\u30F3\u30C9\u30EB\u3092 RemiStats API \u306B\u9001\u4FE1\u3057\u3001Ethereum RPC \u3092\u901A\u3058\u3066\u691C\u8A3C\u6E08\u307F\u306E PFP \u6240\u6709\u8005\u3092\u89E3\u6C7A\u3059\u308B\u5834\u5408\u304C\u3042\u308A\u307E\u3059\u3002",
    "Stores badge, poke cooldown, and theme state.": "\u30D0\u30C3\u30B8\u3001\u30DD\u30FC\u30AF\u306E\u30AF\u30FC\u30EB\u30C0\u30A6\u30F3\u3001\u30C6\u30FC\u30DE\u306E\u72B6\u614B\u3092\u4FDD\u5B58\u3057\u307E\u3059\u3002",
    "Milady Maxxer": "\u30DF\u30EC\u30C7\u30A3\u30FB\u30DE\u30AF\u30B5\u30FC",
    "Applies Max mode styling and optional Milady image detection.": "Max \u30E2\u30FC\u30C9\u306E\u30B9\u30BF\u30A4\u30EA\u30F3\u30B0\u3068\u30AA\u30D7\u30B7\u30E7\u30F3\u306E Milady \u753B\u50CF\u691C\u51FA\u3092\u9069\u7528\u3057\u307E\u3059\u3002",
    "Apply Max mode styling, collection detection, and the Maxxer side panel.": "Max \u30E2\u30FC\u30C9\u306E\u30B9\u30BF\u30A4\u30EB\u8A2D\u5B9A\u3001\u30B3\u30EC\u30AF\u30B7\u30E7\u30F3\u691C\u51FA\u3001\u304A\u3088\u3073 Maxxer \u30B5\u30A4\u30C9 \u30D1\u30CD\u30EB\u3092\u9069\u7528\u3057\u307E\u3059\u3002",
    "Runs packaged ONNX model assets for optional image detection.": "\u30AA\u30D7\u30B7\u30E7\u30F3\u306E\u753B\u50CF\u691C\u51FA\u306E\u305F\u3081\u306B\u30D1\u30C3\u30B1\u30FC\u30B8\u5316\u3055\u308C\u305F ONNX \u30E2\u30C7\u30EB \u30A2\u30BB\u30C3\u30C8\u3092\u5B9F\u884C\u3057\u307E\u3059\u3002",
    "Processes visible profile/avatar/media images locally and may check cached Remilia identity, RemiStats beetle, and verified PFP owner context.": "\u8868\u793A\u3055\u308C\u3066\u3044\u308B\u30D7\u30ED\u30D5\u30A3\u30FC\u30EB/\u30A2\u30D0\u30BF\u30FC/\u30E1\u30C7\u30A3\u30A2\u753B\u50CF\u3092\u30ED\u30FC\u30AB\u30EB\u3067\u51E6\u7406\u3057\u3001\u30AD\u30E3\u30C3\u30B7\u30E5\u3055\u308C\u305F Remilia ID\u3001RemiStats beetle\u3001\u304A\u3088\u3073\u691C\u8A3C\u3055\u308C\u305F PFP \u6240\u6709\u8005\u306E\u30B3\u30F3\u30C6\u30AD\u30B9\u30C8\u3092\u30C1\u30A7\u30C3\u30AF\u3059\u308B\u5834\u5408\u304C\u3042\u308A\u307E\u3059\u3002",
    "Stores matched accounts, collected avatars, local player stats, and settings.": "\u4E00\u81F4\u3057\u305F\u30A2\u30AB\u30A6\u30F3\u30C8\u3001\u53CE\u96C6\u3057\u305F\u30A2\u30D0\u30BF\u30FC\u3001\u30ED\u30FC\u30AB\u30EB \u30D7\u30EC\u30FC\u30E4\u30FC\u306E\u7D71\u8A08\u60C5\u5831\u3001\u8A2D\u5B9A\u3092\u4FDD\u5B58\u3057\u307E\u3059\u3002",
    "Beetol": "\u30D3\u30FC\u30C8\u30EB",
    "Adds the Beetol RemiStats game overlay.": "Beetol RemiStats \u30B2\u30FC\u30E0\u30AA\u30FC\u30D0\u30FC\u30EC\u30A4\u3092\u8FFD\u52A0\u3057\u307E\u3059\u3002",
    "Play the Beetol RemiStats game from the shared side rail.": "\u5171\u6709\u30B5\u30A4\u30C9 \u30EC\u30FC\u30EB\u304B\u3089 Beetol RemiStats \u30B2\u30FC\u30E0\u3092\u30D7\u30EC\u30A4\u3057\u307E\u3059\u3002",
    "Uses the browser RemiliaNET session for authenticated game actions.": "\u8A8D\u8A3C\u3055\u308C\u305F\u30B2\u30FC\u30E0 \u30A2\u30AF\u30B7\u30E7\u30F3\u306B\u306F\u30D6\u30E9\u30A6\u30B6 RemiliaNET \u30BB\u30C3\u30B7\u30E7\u30F3\u3092\u4F7F\u7528\u3057\u307E\u3059\u3002",
    "Sends Beetol action requests to RemiliaNET after user interaction.": "\u30E6\u30FC\u30B6\u30FC\u64CD\u4F5C\u5F8C\u306B Beetol \u30A2\u30AF\u30B7\u30E7\u30F3 \u30EA\u30AF\u30A8\u30B9\u30C8\u3092 RemiliaNET \u306B\u9001\u4FE1\u3057\u307E\u3059\u3002",
    "Stores Beetol enablement, mode, color, and cooldown state.": "Beetol \u306E\u6709\u52B9\u5316\u3001\u30E2\u30FC\u30C9\u3001\u8272\u3001\u30AF\u30FC\u30EB\u30C0\u30A6\u30F3\u72B6\u614B\u3092\u4FDD\u5B58\u3057\u307E\u3059\u3002",
    "RemiNet Chat": "\u30EC\u30DF\u30CD\u30C3\u30C8\u30C1\u30E3\u30C3\u30C8",
    "Provides a docked RemiliaNET chat client and X messages integration.": "\u30C9\u30C3\u30AD\u30F3\u30B0\u3055\u308C\u305F RemiliaNET \u30C1\u30E3\u30C3\u30C8 \u30AF\u30E9\u30A4\u30A2\u30F3\u30C8\u3068 X \u30E1\u30C3\u30BB\u30FC\u30B8\u306E\u7D71\u5408\u3092\u63D0\u4F9B\u3057\u307E\u3059\u3002",
    "Use RemiliaNET chat from the side rail and X messages routes.": "\u30B5\u30A4\u30C9 \u30EC\u30FC\u30EB\u3068 X \u30E1\u30C3\u30BB\u30FC\u30B8 \u30EB\u30FC\u30C8\u304B\u3089 RemiliaNET \u30C1\u30E3\u30C3\u30C8\u3092\u4F7F\u7528\u3057\u307E\u3059\u3002",
    "Uses the browser RemiliaNET session and a background WebSocket port.": "\u30D6\u30E9\u30A6\u30B6\u306E RemiliaNET \u30BB\u30C3\u30B7\u30E7\u30F3\u3068\u30D0\u30C3\u30AF\u30B0\u30E9\u30A6\u30F3\u30C9\u306E WebSocket \u30DD\u30FC\u30C8\u3092\u4F7F\u7528\u3057\u307E\u3059\u3002",
    "Sends chat reads, sends, reactions, media fetches, and profile lookups to RemiliaNET.": "\u30C1\u30E3\u30C3\u30C8\u306E\u8AAD\u307F\u53D6\u308A\u3001\u9001\u4FE1\u3001\u53CD\u5FDC\u3001\u30E1\u30C7\u30A3\u30A2\u306E\u53D6\u5F97\u3001\u30D7\u30ED\u30D5\u30A1\u30A4\u30EB\u306E\u691C\u7D22\u3092 RemiliaNET \u306B\u9001\u4FE1\u3057\u307E\u3059\u3002",
    "Stores chat enablement, profile cache, layout, and sound settings.": "\u30C1\u30E3\u30C3\u30C8\u306E\u6709\u52B9\u5316\u3001\u30D7\u30ED\u30D5\u30A1\u30A4\u30EB \u30AD\u30E3\u30C3\u30B7\u30E5\u3001\u30EC\u30A4\u30A2\u30A6\u30C8\u3001\u30B5\u30A6\u30F3\u30C9\u8A2D\u5B9A\u3092\u4FDD\u5B58\u3057\u307E\u3059\u3002",
    "Miladychan Portal": "\u30DF\u30EC\u30C7\u30A3\u30C1\u30E3\u30F3\u30DD\u30FC\u30BF\u30EB",
    "Browses public Miladychan boards and threads from the shared side rail.": "\u5171\u6709\u30B5\u30A4\u30C9\u30EC\u30FC\u30EB\u304B\u3089\u516C\u958B Miladychan \u30DC\u30FC\u30C9\u3068\u30B9\u30EC\u30C3\u30C9\u3092\u95B2\u89A7\u3057\u307E\u3059\u3002",
    "Browse public Miladychan boards and threads from the shared side rail.": "\u5171\u6709\u30B5\u30A4\u30C9\u30EC\u30FC\u30EB\u304B\u3089\u516C\u958B Miladychan \u30DC\u30FC\u30C9\u3068\u30B9\u30EC\u30C3\u30C9\u3092\u95B2\u89A7\u3057\u307E\u3059\u3002",
    "Fetches public board and thread JSON when opened.": "\u958B\u304B\u308C\u305F\u3068\u304D\u306B\u516C\u958B\u30DC\u30FC\u30C9\u3068\u30B9\u30EC\u30C3\u30C9\u306E JSON \u3092\u53D6\u5F97\u3057\u307E\u3059\u3002",
    "Requests selected board and thread data from Miladychan.": "\u9078\u629E\u3057\u305F\u30DC\u30FC\u30C9\u3068\u30B9\u30EC\u30C3\u30C9\u306E\u30C7\u30FC\u30BF\u3092 Miladychan \u306B\u8981\u6C42\u3057\u307E\u3059\u3002",
    "Stores panel layout and theme settings.": "\u30D1\u30CD\u30EB\u306E\u30EC\u30A4\u30A2\u30A6\u30C8\u3068\u30C6\u30FC\u30DE\u306E\u8A2D\u5B9A\u3092\u4FDD\u5B58\u3057\u307E\u3059\u3002",
    "Music": "\u97F3\u697D",
    "Indexes local music, enriches ISRCs, and manages playlists/radio.": "\u30ED\u30FC\u30AB\u30EB\u97F3\u697D\u306E\u30A4\u30F3\u30C7\u30C3\u30AF\u30B9\u4ED8\u3051\u3001ISRC \u306E\u5F37\u5316\u3001\u30D7\u30EC\u30A4\u30EA\u30B9\u30C8/\u30E9\u30B8\u30AA\u306E\u7BA1\u7406\u3092\u884C\u3044\u307E\u3059\u3002",
    "Index local music, enrich ISRCs, and manage playlists and radio.": "\u30ED\u30FC\u30AB\u30EB\u97F3\u697D\u306E\u30A4\u30F3\u30C7\u30C3\u30AF\u30B9\u3092\u4F5C\u6210\u3057\u3001ISRC \u3092\u5F37\u5316\u3057\u3001\u30D7\u30EC\u30A4\u30EA\u30B9\u30C8\u3068\u30E9\u30B8\u30AA\u3092\u7BA1\u7406\u3057\u307E\u3059\u3002",
    "Requires user-selected local folder access for music indexing.": "\u97F3\u697D\u306E\u30A4\u30F3\u30C7\u30C3\u30AF\u30B9\u4F5C\u6210\u306B\u306F\u3001\u30E6\u30FC\u30B6\u30FC\u304C\u9078\u629E\u3057\u305F\u30ED\u30FC\u30AB\u30EB \u30D5\u30A9\u30EB\u30C0\u30FC\u3078\u306E\u30A2\u30AF\u30BB\u30B9\u304C\u5FC5\u8981\u3067\u3059\u3002",
    "Reads selected local audio files and may send fingerprints or metadata to enrichment services when configured.": "\u9078\u629E\u3055\u308C\u305F\u30ED\u30FC\u30AB\u30EB \u30AA\u30FC\u30C7\u30A3\u30AA \u30D5\u30A1\u30A4\u30EB\u3092\u8AAD\u307F\u53D6\u308A\u3001\u69CB\u6210\u6642\u306B\u30D5\u30A3\u30F3\u30AC\u30FC\u30D7\u30EA\u30F3\u30C8\u307E\u305F\u306F\u30E1\u30BF\u30C7\u30FC\u30BF\u3092\u30A8\u30F3\u30EA\u30C3\u30C1\u30E1\u30F3\u30C8 \u30B5\u30FC\u30D3\u30B9\u306B\u9001\u4FE1\u3059\u308B\u5834\u5408\u304C\u3042\u308A\u307E\u3059\u3002",
    "Stores music library metadata, playlists, layout, volume, and enrichment settings.": "\u97F3\u697D\u30E9\u30A4\u30D6\u30E9\u30EA\u306E\u30E1\u30BF\u30C7\u30FC\u30BF\u3001\u30D7\u30EC\u30A4\u30EA\u30B9\u30C8\u3001\u30EC\u30A4\u30A2\u30A6\u30C8\u3001\u97F3\u91CF\u3001\u30A8\u30F3\u30EA\u30C3\u30C1\u30E1\u30F3\u30C8\u8A2D\u5B9A\u3092\u4FDD\u5B58\u3057\u307E\u3059\u3002"
  };

  // src/shared/i18n.ts
  var LOCALE_STORAGE_KEY = "milxdy.locale";
  var RU_MESSAGES = {
    extensionDescription: "\u041D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438 \u043D\u0430\u0431\u043E\u0440\u0430 \u0438\u043D\u0441\u0442\u0440\u0443\u043C\u0435\u043D\u0442\u043E\u0432 \u0434\u043B\u044F X/Twitter.",
    localeAuto: "\u0410\u0432\u0442\u043E",
    localeEnglish: "English",
    localeRussian: "\u0420\u0443\u0441\u0441\u043A\u0438\u0439",
    localeSpanish: "Espa\xF1ol",
    localeJapanese: "\u65E5\u672C\u8A9E",
    popupTopbarSubtitle: "\u041D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438 \u043D\u0430\u0431\u043E\u0440\u0430 \u0438\u043D\u0441\u0442\u0440\u0443\u043C\u0435\u043D\u0442\u043E\u0432 \u0434\u043B\u044F X/Twitter",
    popupFeatureSettings: "\u041D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438 \u0444\u0443\u043D\u043A\u0446\u0438\u0439",
    popupTabMain: "\u0413\u043B\u0430\u0432\u043D\u043E\u0435",
    popupTabAppearance: "\u0412\u043D\u0435\u0448\u043D\u0438\u0439 \u0432\u0438\u0434",
    popupTabAudio: "\u0410\u0443\u0434\u0438\u043E",
    popupTabStats: "\u0421\u0442\u0430\u0442\u0438\u0441\u0442\u0438\u043A\u0430",
    popupTabWiki: "Wiki",
    popupMainTitle: "\u0413\u043B\u0430\u0432\u043D\u043E\u0435",
    popupMainSubtitle: "\u0422\u0435\u043C\u0430, \u043E\u0431\u043D\u043E\u0432\u043B\u0435\u043D\u0438\u044F, \u043E\u0442\u0447\u0435\u0442\u044B \u0438 \u0434\u0438\u0430\u0433\u043D\u043E\u0441\u0442\u0438\u043A\u0430.",
    popupOnboardingTitle: "\u041B\u0435\u0433\u043A\u0438\u0439 \u0441\u0442\u0430\u0440\u0442",
    popupOnboardingSubtitle: "\u041F\u0435\u0440\u0432\u0438\u0447\u043D\u0430\u044F \u043D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0430 \u043F\u043E\u043B\u043D\u043E\u0433\u043E milXdy.",
    popupOnboardingEnableFull: "\u0412\u043A\u043B\u044E\u0447\u0438\u0442\u044C \u043F\u043E\u043B\u043D\u044B\u0439 \u043D\u0430\u0431\u043E\u0440",
    popupOnboardingOpenRemilia: "\u041E\u0442\u043A\u0440\u044B\u0442\u044C RemiliaNET",
    popupOnboardingRetrySession: "\u041F\u0440\u043E\u0432\u0435\u0440\u0438\u0442\u044C \u0441\u0435\u0441\u0441\u0438\u044E",
    popupOnboardingOpenX: "\u041E\u0442\u043A\u0440\u044B\u0442\u044C \u0438\u043B\u0438 \u043E\u0431\u043D\u043E\u0432\u0438\u0442\u044C X",
    popupOnboardingPinnedToolbar: "\u0417\u0430\u043A\u0440\u0435\u043F\u043B\u0435\u043D\u043E \u0432 \u043F\u0430\u043D\u0435\u043B\u0438",
    popupOnboardingReviewAppearance: "\u041F\u0440\u043E\u0432\u0435\u0440\u0438\u0442\u044C \u0432\u043D\u0435\u0448\u043D\u0438\u0439 \u0432\u0438\u0434",
    popupOnboardingReviewAudio: "\u041F\u0440\u043E\u0432\u0435\u0440\u0438\u0442\u044C \u0430\u0443\u0434\u0438\u043E",
    popupDone: "\u0413\u043E\u0442\u043E\u0432\u043E",
    popupAppearanceTitle: "\u0412\u043D\u0435\u0448\u043D\u0438\u0439 \u0432\u0438\u0434",
    popupSettingsTheme: "\u0422\u0435\u043C\u0430 \u043D\u0430\u0441\u0442\u0440\u043E\u0435\u043A",
    popupLanguage: "\u042F\u0437\u044B\u043A",
    popupThemeLight: "\u0421\u0432\u0435\u0442\u043B\u0430\u044F",
    popupThemeDark: "\u0422\u0435\u043C\u043D\u0430\u044F",
    popupThemeSystem: "\u0421\u0438\u0441\u0442\u0435\u043C\u043D\u0430\u044F",
    popupPerformanceTitle: "\u041F\u0440\u043E\u0438\u0437\u0432\u043E\u0434\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0441\u0442\u044C",
    popupRuntimeMode: "\u0420\u0435\u0436\u0438\u043C runtime",
    popupApply: "\u041F\u0440\u0438\u043C\u0435\u043D\u0438\u0442\u044C",
    popupApplied: "\u041F\u0440\u0438\u043C\u0435\u043D\u0435\u043D\u043E",
    popupRetry: "\u041F\u043E\u0432\u0442\u043E\u0440\u0438\u0442\u044C",
    popupUpdateChecking: "\u041F\u0440\u043E\u0432\u0435\u0440\u044F\u0435\u043C \u043E\u0431\u043D\u043E\u0432\u043B\u0435\u043D\u0438\u044F...",
    popupUpdateInstalledLoading: "\u0417\u0430\u0433\u0440\u0443\u0436\u0430\u0435\u0442\u0441\u044F \u0443\u0441\u0442\u0430\u043D\u043E\u0432\u043B\u0435\u043D\u043D\u0430\u044F \u0432\u0435\u0440\u0441\u0438\u044F.",
    popupCheckUpdates: "\u041F\u0440\u043E\u0432\u0435\u0440\u0438\u0442\u044C \u043E\u0431\u043D\u043E\u0432\u043B\u0435\u043D\u0438\u044F",
    popupPreferredLlm: "\u041F\u0440\u0435\u0434\u043F\u043E\u0447\u0438\u0442\u0430\u0435\u043C\u0430\u044F LLM",
    popupLlmNone: "LLM: \u043D\u0435\u0442",
    popupDownload: "\u0421\u043A\u0430\u0447\u0430\u0442\u044C",
    popupSteps: "\u0428\u0430\u0433\u0438",
    popupReload: "\u041F\u0435\u0440\u0435\u0437\u0430\u0433\u0440\u0443\u0437\u0438\u0442\u044C",
    popupRelease: "\u0420\u0435\u043B\u0438\u0437",
    popupReportBug: "\u0421\u043E\u043E\u0431\u0449\u0438\u0442\u044C \u043E\u0431 \u043E\u0448\u0438\u0431\u043A\u0435",
    popupReportBugDetail: "\u041E\u0442\u043F\u0440\u0430\u0432\u0438\u0442\u044C \u043E\u0442\u0447\u0435\u0442 \u0432 collector tweet \u0438\u043B\u0438 \u043E\u0442\u043A\u0440\u044B\u0442\u044C GitHub issue.",
    popupLlmAssisted: "\u0441 LLM",
    popupReportViaX: "\u041E\u0442\u0447\u0435\u0442 \u0447\u0435\u0440\u0435\u0437 X",
    popupReportViaGithub: "\u041E\u0442\u0447\u0435\u0442 \u0447\u0435\u0440\u0435\u0437 GitHub",
    popupRuntimeStatus: "\u0421\u0442\u0430\u0442\u0443\u0441 runtime",
    popupDiagnosticsTitle: "\u0414\u0438\u0430\u0433\u043D\u043E\u0441\u0442\u0438\u043A\u0430",
    popupCollectCounters: "\u0421\u043E\u0431\u0438\u0440\u0430\u0442\u044C \u0441\u0447\u0435\u0442\u0447\u0438\u043A\u0438 \u043F\u0440\u043E\u0438\u0437\u0432\u043E\u0434\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0441\u0442\u0438",
    popupCollectCountersDetail: "\u0425\u0440\u0430\u043D\u0438\u0442\u044C \u043B\u0435\u0433\u043A\u0438\u0435 \u043B\u043E\u043A\u0430\u043B\u044C\u043D\u044B\u0435 \u0441\u0447\u0435\u0442\u0447\u0438\u043A\u0438 \u0434\u043B\u044F \u0434\u0438\u0430\u0433\u043D\u043E\u0441\u0442\u0438\u043A\u0438.",
    popupBenchmarkTitle: "\u0411\u0435\u043D\u0447\u043C\u0430\u0440\u043A Max profile",
    popupBenchmarkNote: "\u0421\u0440\u0430\u0432\u043D\u0438\u0442\u0435 Max \u0441 Moderate/Min \u043D\u0430 \u043E\u0434\u043D\u043E\u0439 \u043B\u0435\u043D\u0442\u0435. \u0412\u044B\u0431\u0435\u0440\u0438\u0442\u0435 Appearance, \u043E\u0442\u043A\u0440\u043E\u0439\u0442\u0435 X, \u0437\u0430\u043F\u0443\u0441\u0442\u0438\u0442\u0435 \u043F\u0440\u043E\u0433\u043E\u043D \u0438 \u0441\u043A\u0440\u043E\u043B\u043B\u044C\u0442\u0435 30 \u0441\u0435\u043A\u0443\u043D\u0434. \u041F\u043E\u0432\u0442\u043E\u0440\u0438\u0442\u0435 \u043D\u0430 \u043A\u0430\u0436\u0434\u043E\u043C \u043F\u0440\u043E\u0444\u0438\u043B\u0435.",
    popupBenchmarkStart: "\u0417\u0430\u043F\u0443\u0441\u0442\u0438\u0442\u044C \u0431\u0435\u043D\u0447\u043C\u0430\u0440\u043A 30\u0441",
    popupBenchmarkCopy: "\u0421\u043A\u043E\u043F\u0438\u0440\u043E\u0432\u0430\u0442\u044C \u043E\u0442\u0447\u0435\u0442",
    onboardingProgress: "$1/$2 \u0433\u043E\u0442\u043E\u0432\u043E",
    onboardingSessionReady: "\u0421\u0435\u0441\u0441\u0438\u044F \u0433\u043E\u0442\u043E\u0432\u0430",
    onboardingTaskFullSetup: "\u041F\u043E\u043B\u043D\u044B\u0439 \u043D\u0430\u0431\u043E\u0440 \u0432\u043A\u043B\u044E\u0447\u0435\u043D",
    onboardingTaskFullSetupDetail: "Max appearance, \u043F\u0440\u0438\u043B\u043E\u0436\u0435\u043D\u0438\u044F, \u0430\u0443\u0434\u0438\u043E \u0438 rail pins.",
    onboardingTaskRemiliaSignedIn: "\u0412\u0445\u043E\u0434 \u0432 RemiliaNET \u0432\u044B\u043F\u043E\u043B\u043D\u0435\u043D",
    onboardingTaskRemiliaSignedInReady: "\u0421\u0435\u0441\u0441\u0438\u044F \u0431\u0440\u0430\u0443\u0437\u0435\u0440\u0430 \u043D\u0430\u0439\u0434\u0435\u043D\u0430.",
    onboardingTaskRemiliaSignedInNeeded: "\u041D\u0443\u0436\u043D\u043E \u0434\u043B\u044F Beetol, RemiStats pokes \u0438 \u0447\u0430\u0442\u0430.",
    onboardingTaskToolbarPinned: "\u0417\u0430\u043A\u0440\u0435\u043F\u043B\u0435\u043D\u043E \u0432 toolbar",
    onboardingTaskToolbarPinnedDetail: "milXdy \u0431\u0443\u0434\u0435\u0442 \u0432\u0441\u0435\u0433\u0434\u0430 \u0432 \u043E\u0434\u0438\u043D \u043A\u043B\u0438\u043A.",
    onboardingTaskXOpened: "X \u043E\u0442\u043A\u0440\u044B\u0442 \u0438\u043B\u0438 \u043E\u0431\u043D\u043E\u0432\u043B\u0435\u043D",
    onboardingTaskXOpenedDetail: "\u041E\u0442\u043A\u0440\u043E\u0439\u0442\u0435 X, \u0447\u0442\u043E\u0431\u044B side rail \u0438 \u0432\u043A\u043B\u044E\u0447\u0435\u043D\u043D\u044B\u0435 \u043F\u0440\u0438\u043B\u043E\u0436\u0435\u043D\u0438\u044F \u0441\u043C\u043E\u043D\u0442\u0438\u0440\u043E\u0432\u0430\u043B\u0438\u0441\u044C.",
    onboardingFullSuitePartial: "\u041F\u043E\u043B\u043D\u044B\u0439 \u043D\u0430\u0431\u043E\u0440 \u043F\u0440\u0438\u043C\u0435\u043D\u0435\u043D \u0434\u043B\u044F $1. $2 \u0442\u044F\u0436\u0435\u043B\u044B\u0445 app$3 \u0442\u0440\u0435\u0431\u0443\u044E\u0442 \u0431\u043E\u043B\u0435\u0435 \u0432\u044B\u0441\u043E\u043A\u0438\u0439 \u0440\u0435\u0436\u0438\u043C Performance.",
    performanceSummaryFast: "Fast \u0431\u0435\u0440\u0435\u0436\u0435\u0442 \u043E\u0442\u0437\u044B\u0432\u0447\u0438\u0432\u043E\u0441\u0442\u044C X: $1 idle tasks/frame, $2 network slots, $3, $4$5.",
    performanceSummaryBalanced: "Balanced \u2014 \u0440\u0435\u0436\u0438\u043C \u043F\u043E \u0443\u043C\u043E\u043B\u0447\u0430\u043D\u0438\u044E: $1 idle tasks/frame, $2 network slots, $3, $4$5.",
    performanceSummaryFull: "Full \u043F\u0440\u043E\u0433\u0440\u0435\u0432\u0430\u0435\u0442 \u0431\u043E\u043B\u044C\u0448\u0435 \u043F\u0440\u0438\u043B\u043E\u0436\u0435\u043D\u0438\u0439: $1 idle tasks/frame, $2 network slots, $3, $4$5.",
    performanceSummaryDeveloper: "Developer \u043F\u0438\u0448\u0435\u0442 \u0434\u043E\u043F\u043E\u043B\u043D\u0438\u0442\u0435\u043B\u044C\u043D\u0443\u044E \u0434\u0438\u0430\u0433\u043D\u043E\u0441\u0442\u0438\u043A\u0443: $1 idle tasks/frame, $2 network slots, $3, $4$5.",
    performanceNoIdlePreload: "\u0431\u0435\u0437 idle preload",
    performanceIdlePreload: "idle preload \u0447\u0435\u0440\u0435\u0437 $1\u0441",
    performanceNoSafetyScans: "\u0431\u0435\u0437 safety scans",
    performanceSafetyScan: "safety scan $1\u0441",
    performanceDiagnosticsOn: ", \u0434\u0438\u0430\u0433\u043D\u043E\u0441\u0442\u0438\u043A\u0430 \u0432\u043A\u043B\u044E\u0447\u0435\u043D\u0430",
    appsHubLabel: "Apps",
    appsHubTitle: "milXdy Apps",
    appsHubDockSettings: "\u041D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438 dock",
    appsHubMinimize: "\u0421\u0432\u0435\u0440\u043D\u0443\u0442\u044C",
    appsHubMinimizeApps: "\u0421\u0432\u0435\u0440\u043D\u0443\u0442\u044C Apps",
    appsHubLightStart: "\u041B\u0435\u0433\u043A\u0438\u0439 \u0441\u0442\u0430\u0440\u0442",
    appsHubLightStartCopy: "\u0412\u044B\u0431\u0435\u0440\u0438\u0442\u0435 \u043D\u0430\u0431\u043E\u0440 \u043F\u0440\u0438\u043B\u043E\u0436\u0435\u043D\u0438\u0439 \u0438 rail pins. \u041F\u0440\u043E\u0438\u0437\u0432\u043E\u0434\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0441\u0442\u044C runtime \u0443\u043F\u0440\u0430\u0432\u043B\u044F\u0435\u0442\u0441\u044F \u043D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u043E\u0439 Performance.",
    appsHubKeepDefaults: "\u041E\u0441\u0442\u0430\u0432\u0438\u0442\u044C \u043F\u043E \u0443\u043C\u043E\u043B\u0447\u0430\u043D\u0438\u044E",
    appsHubSearchApps: "\u041F\u043E\u0438\u0441\u043A \u043F\u0440\u0438\u043B\u043E\u0436\u0435\u043D\u0438\u0439",
    appsHubSearchPlaceholder: "\u0418\u0441\u043A\u0430\u0442\u044C \u043F\u043E \u043D\u0430\u0437\u0432\u0430\u043D\u0438\u044E, \u043A\u0430\u0442\u0435\u0433\u043E\u0440\u0438\u0438, \u0434\u0430\u043D\u043D\u044B\u043C \u0438\u043B\u0438 permissions",
    appsHubNoMatches: "\u041D\u0435\u0442 \u043F\u0440\u0438\u043B\u043E\u0436\u0435\u043D\u0438\u0439 \u043F\u043E\u0434 \u044D\u0442\u043E\u0442 \u043F\u043E\u0438\u0441\u043A.",
    appsHubSectionApps: "Apps",
    appsHubSectionFeatures: "\u0424\u0438\u0447\u0438",
    appsHubReorderHint: "\u043F\u0435\u0440\u0435\u0442\u0430\u0449\u0438\u0442\u0435, \u0447\u0442\u043E\u0431\u044B \u0438\u0437\u043C\u0435\u043D\u0438\u0442\u044C \u043F\u0440\u0438\u043E\u0440\u0438\u0442\u0435\u0442",
    appsHubLiteApps: "Lite apps",
    appsHubBalancedApps: "Balanced apps",
    appsHubAllApps: "All apps",
    appsHubSetup: "\u041D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0430",
    appsHubSetupDetail: "\u041F\u043E\u0432\u0442\u043E\u0440\u043D\u043E \u043F\u0440\u0438\u043C\u0435\u043D\u0438\u0442\u044C \u0432\u043A\u043B\u044E\u0447\u0435\u043D\u043D\u044B\u0435 \u043F\u0440\u0438\u043B\u043E\u0436\u0435\u043D\u0438\u044F \u0438 rail pins, \u043D\u0435 \u043C\u0435\u043D\u044F\u044F \u043F\u0440\u043E\u0438\u0437\u0432\u043E\u0434\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0441\u0442\u044C.",
    appsHubRuntimeTitle: "Runtime: $1",
    appsHubRuntimeMeta: "$1 \u0432\u043A\u043B\u044E\u0447\u0435\u043D\u043E | $2 pinned | $3 \u0437\u0430\u0433\u0440\u0443\u0436\u0435\u043D\u043E | $4 \u0437\u0430\u0433\u0440\u0443\u0436\u0430\u0435\u0442\u0441\u044F$5",
    appsHubRuntimeFailed: " | $1 failed",
    appsHubAddApps: "\u0414\u043E\u0431\u0430\u0432\u0438\u0442\u044C Apps",
    appsHubOpenTitle: "\u041E\u0442\u043A\u0440\u044B\u0442\u044C milXdy Apps Hub",
    appsHubResetWindows: "\u0421\u0431\u0440\u043E\u0441\u0438\u0442\u044C \u043E\u043A\u043D\u0430",
    appsHubResetWindowsTitle: "\u0421\u0431\u0440\u043E\u0441\u0438\u0442\u044C \u0441\u043E\u0445\u0440\u0430\u043D\u0435\u043D\u043D\u043E\u0435 \u043F\u043E\u043B\u043E\u0436\u0435\u043D\u0438\u0435 \u043E\u043A\u043E\u043D \u043F\u0440\u0438\u043B\u043E\u0436\u0435\u043D\u0438\u0439",
    appsHubHideAll: "\u0421\u043A\u0440\u044B\u0442\u044C \u0432\u0441\u0435",
    appsHubHideAllTitle: "\u0421\u043A\u0440\u044B\u0442\u044C \u0432\u0441\u0435 \u043E\u0442\u043A\u0440\u044B\u0442\u044B\u0435 \u043F\u0440\u0438\u043B\u043E\u0436\u0435\u043D\u0438\u044F milXdy",
    appsHubDragReorder: "\u041F\u0435\u0440\u0435\u0442\u0430\u0449\u0438\u0442\u0435, \u0447\u0442\u043E\u0431\u044B \u0438\u0437\u043C\u0435\u043D\u0438\u0442\u044C \u043F\u043E\u0440\u044F\u0434\u043E\u043A",
    appsHubExpand: "\u0420\u0430\u0441\u043A\u0440\u044B\u0442\u044C",
    appsHubCollapse: "\u0421\u0432\u0435\u0440\u043D\u0443\u0442\u044C",
    appsHubUnavailableBuild: "\u041D\u0435\u0434\u043E\u0441\u0442\u0443\u043F\u043D\u043E \u0432 \u044D\u0442\u043E\u0439 \u0441\u0431\u043E\u0440\u043A\u0435",
    appsHubOn: "\u0412\u043A\u043B",
    appsHubOff: "\u0412\u044B\u043A\u043B",
    appsHubUnpin: "\u041E\u0442\u043A\u0440\u0435\u043F\u0438\u0442\u044C",
    appsHubPin: "\u0417\u0430\u043A\u0440\u0435\u043F\u0438\u0442\u044C",
    appsHubOpen: "\u041E\u0442\u043A\u0440\u044B\u0442\u044C",
    appsHubReset: "\u0421\u0431\u0440\u043E\u0441",
    appsHubResetSettings: "\u0421\u0431\u0440\u043E\u0441\u0438\u0442\u044C \u043D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438 \u043F\u0440\u0438\u043B\u043E\u0436\u0435\u043D\u0438\u044F",
    appsHubUnavailable: "\u041D\u0435\u0434\u043E\u0441\u0442\u0443\u043F\u043D\u043E",
    appsHubUnavailableAria: "$1 \u043D\u0435\u0434\u043E\u0441\u0442\u0443\u043F\u043D\u043E \u0432 \u044D\u0442\u043E\u0439 \u0441\u0431\u043E\u0440\u043A\u0435",
    appsHubCannotEnable: "\u042D\u0442\u043E \u043F\u0440\u0438\u043B\u043E\u0436\u0435\u043D\u0438\u0435 \u0441\u0435\u0439\u0447\u0430\u0441 \u043D\u0435\u043B\u044C\u0437\u044F \u0432\u043A\u043B\u044E\u0447\u0438\u0442\u044C.",
    appsHubAlwaysOn: "\u0412\u0441\u0435\u0433\u0434\u0430 \u0432\u043A\u043B\u044E\u0447\u0435\u043D\u043E",
    appsHubAlwaysOnAria: "$1 \u0432\u0441\u0435\u0433\u0434\u0430 \u0432\u043A\u043B\u044E\u0447\u0435\u043D\u043E",
    appsHubCoreFeature: "\u0411\u0430\u0437\u043E\u0432\u0430\u044F \u0444\u0438\u0447\u0430",
    appsHubDisableAria: "\u0412\u044B\u043A\u043B\u044E\u0447\u0438\u0442\u044C $1",
    appsHubEnableAria: "\u0412\u043A\u043B\u044E\u0447\u0438\u0442\u044C $1",
    appsHubDisableDetail: "\u041D\u0430\u0436\u043C\u0438\u0442\u0435, \u0447\u0442\u043E\u0431\u044B \u0432\u044B\u043A\u043B\u044E\u0447\u0438\u0442\u044C \u043F\u0440\u0438\u043B\u043E\u0436\u0435\u043D\u0438\u0435.",
    appsHubEnableDetail: "\u041D\u0430\u0436\u043C\u0438\u0442\u0435, \u0447\u0442\u043E\u0431\u044B \u0432\u043A\u043B\u044E\u0447\u0438\u0442\u044C \u043F\u0440\u0438\u043B\u043E\u0436\u0435\u043D\u0438\u0435.",
    appsHubNotDeclared: "\u041D\u0435 \u0443\u043A\u0430\u0437\u0430\u043D\u043E.",
    appsHubPerformanceDetail: "\u0421\u0442\u0430\u0440\u0442 $1; per-surface $2; \u0441\u0435\u0442\u044C $3; worker $4; DOM $5.",
    appsHubCostNote: "\u0421\u0442\u043E\u0438\u043C\u043E\u0441\u0442\u044C $1/$2",
    appsHubRuntimeState: "\u0441\u043E\u0441\u0442\u043E\u044F\u043D\u0438\u0435:$1",
    appsHubRuntimeLoad: "\u0437\u0430\u0433\u0440\u0443\u0437\u043A\u0430:$1",
    appsHubRuntimeCost: "\u0441\u0442\u043E\u0438\u043C\u043E\u0441\u0442\u044C:$1/$2",
    appsHubRuntimeDefer: "\u043E\u0442\u043B\u043E\u0436\u0435\u043D\u043E:$1",
    visualAppliedPreset: "\u041F\u0440\u0438\u043C\u0435\u043D\u0435\u043D \u043F\u0440\u0435\u0441\u0435\u0442 $1.",
    visualDeletedTheme: '\u0423\u0434\u0430\u043B\u0435\u043D\u0430 \u0442\u0435\u043C\u0430 "$1".',
    visualSavedAndApplied: '\u0421\u043E\u0445\u0440\u0430\u043D\u0435\u043D\u043E \u0438 \u043F\u0440\u0438\u043C\u0435\u043D\u0435\u043D\u043E "$1".',
    wikiSearchingFor: '\u0418\u0449\u0435\u043C "$1"...',
    wikiSearchWords: "$1 ($2 \u0441\u043B\u043E\u0432)",
    updateOpenedAsset: "\u041E\u0442\u043A\u0440\u044B\u0442 $1.",
    updateOpenedAssetConfirm: "\u041E\u0442\u043A\u0440\u044B\u0442 $1. \u041F\u0440\u043E\u0432\u0435\u0440\u044C\u0442\u0435, \u0447\u0442\u043E \u043E\u043D \u043F\u043E\u0434\u0445\u043E\u0434\u0438\u0442 \u044D\u0442\u043E\u0439 \u0441\u0431\u043E\u0440\u043A\u0435, \u043F\u0435\u0440\u0435\u0434 \u0437\u0430\u043C\u0435\u043D\u043E\u0439 \u0444\u0430\u0439\u043B\u043E\u0432.",
    updateInstalledVersion: "\u0423\u0441\u0442\u0430\u043D\u043E\u0432\u043B\u0435\u043D\u0430 v$1.",
    updateAvailableVersion: "\u0414\u043E\u0441\u0442\u0443\u043F\u043D\u043E \u043E\u0431\u043D\u043E\u0432\u043B\u0435\u043D\u0438\u0435: v$1",
    updateAssetDetail: "\u0423\u0441\u0442\u0430\u043D\u043E\u0432\u043B\u0435\u043D\u0430 v$1. \u0421\u043A\u0430\u0447\u0430\u0439\u0442\u0435 $2, \u0437\u0430\u043C\u0435\u043D\u0438\u0442\u0435 \u0444\u0430\u0439\u043B\u044B \u0432 \u0442\u043E\u0439 \u0436\u0435 \u043F\u0430\u043F\u043A\u0435 \u0438 \u043F\u0435\u0440\u0435\u0437\u0430\u0433\u0440\u0443\u0437\u0438\u0442\u0435 \u0440\u0430\u0441\u0448\u0438\u0440\u0435\u043D\u0438\u0435, \u0447\u0442\u043E\u0431\u044B \u0441\u043E\u0445\u0440\u0430\u043D\u0438\u0442\u044C \u043D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438 \u0438 \u0441\u0442\u0430\u0442\u0438\u0441\u0442\u0438\u043A\u0443.",
    updateExpectedDetail: "\u0423\u0441\u0442\u0430\u043D\u043E\u0432\u043B\u0435\u043D\u0430 v$1. \u041E\u0436\u0438\u0434\u0430\u043B\u0441\u044F $2; \u043E\u0442\u043A\u0440\u043E\u0439\u0442\u0435 \u0441\u0442\u0440\u0430\u043D\u0438\u0446\u0443 \u0440\u0435\u043B\u0438\u0437\u0430, \u0435\u0441\u043B\u0438 Download \u043D\u0435 \u0441\u043E\u0432\u043F\u0430\u0434\u0430\u0435\u0442.",
    updateErrorDetail: "$1. \u0423\u0441\u0442\u0430\u043D\u043E\u0432\u043B\u0435\u043D\u0430 v$2.",
    updateCurrentDetail: "\u0423\u0441\u0442\u0430\u043D\u043E\u0432\u043B\u0435\u043D\u0430 v$1. \u041F\u043E\u0441\u043B\u0435\u0434\u043D\u044F\u044F \u043F\u0440\u043E\u0432\u0435\u0440\u043A\u0430: $2.",
    statusActiveQueued: "$1 \u0430\u043A\u0442\u0438\u0432\u043D\u043E / $2 \u0432 \u043E\u0447\u0435\u0440\u0435\u0434\u0438",
    benchmarkMaxVsModerate: "Max: $1 \u043F\u043E \u0441\u0440\u0430\u0432\u043D\u0435\u043D\u0438\u044E \u0441 Moderate.",
    benchmarkSampling: "\u0421\u043D\u0438\u043C\u0430\u0435\u043C \u0432\u044B\u0431\u043E\u0440\u043A\u0443 $1\u0441 - \u0434\u0435\u0440\u0436\u0438\u0442\u0435 \u0432\u043A\u043B\u0430\u0434\u043A\u0443 X \u0432\u0438\u0434\u0438\u043C\u043E\u0439 \u0438 \u0441\u043A\u0440\u043E\u043B\u043B\u044C\u0442\u0435 \u043B\u0435\u043D\u0442\u0443 \u0434\u043E \u0437\u0430\u0432\u0435\u0440\u0448\u0435\u043D\u0438\u044F...",
    benchmarkRecordedVerdict: "\u0417\u0430\u043F\u0438\u0441\u0430\u043D $1. Max: $2 \u043F\u043E \u0441\u0440\u0430\u0432\u043D\u0435\u043D\u0438\u044E \u0441 Moderate.",
    benchmarkRecorded: "\u0417\u0430\u043F\u0438\u0441\u0430\u043D $1: $2 fps \u0441\u0440\u0435\u0434\u043D\u0435\u0435, \u0445\u0443\u0434\u0448\u0438\u0439 frame gap $3 \u043C\u0441, long tasks: $4.",
    benchmarkVerdictIntroduced: "\u0434\u043E\u0431\u0430\u0432\u043B\u044F\u0435\u0442 $1, \u043A\u043E\u0442\u043E\u0440\u043E\u0433\u043E \u043D\u0435 \u0431\u044B\u043B\u043E \u0432 Moderate - \u0431\u043E\u043B\u044C\u0448\u0435 2x",
    benchmarkVerdictOver2x: "\u0445\u0443\u0436\u0435 \u0432 $1x ($2) - \u0431\u043E\u043B\u044C\u0448\u0435 2x",
    benchmarkVerdictWorse: "\u0445\u0443\u0436\u0435 \u0432 $1x ($2)",
    reportLlmPromptCopied: "LLM prompt \u0441\u043A\u043E\u043F\u0438\u0440\u043E\u0432\u0430\u043D. \u0412\u0441\u0442\u0430\u0432\u044C\u0442\u0435 \u0435\u0433\u043E \u0432 \u0447\u0430\u0442, \u0437\u0430\u0442\u0435\u043C \u0438\u0441\u043F\u043E\u043B\u044C\u0437\u0443\u0439\u0442\u0435 \u043E\u0442\u043A\u0440\u044B\u0442\u044B\u0439 $1, \u043A\u043E\u0433\u0434\u0430 \u043E\u0442\u0447\u0435\u0442 \u0431\u0443\u0434\u0435\u0442 \u0433\u043E\u0442\u043E\u0432.",
    reportNotificationPromptCopied: "\u0412\u0441\u0442\u0430\u0432\u044C\u0442\u0435 prompt \u0432 LLM-\u0447\u0430\u0442, \u043E\u0442\u0432\u0435\u0442\u044C\u0442\u0435 \u043D\u0430 \u0432\u043E\u043F\u0440\u043E\u0441\u044B, \u0437\u0430\u0442\u0435\u043C \u0438\u0441\u043F\u043E\u043B\u044C\u0437\u0443\u0439\u0442\u0435 \u043E\u0442\u043A\u0440\u044B\u0442\u044B\u0439 $1 \u0434\u043B\u044F \u0444\u0438\u043D\u0430\u043B\u044C\u043D\u043E\u0433\u043E bug report.",
    beetolLoginActive: "\u041B\u043E\u0433\u0438\u043D \u0430\u043A\u0442\u0438\u0432\u0435\u043D$1",
    beetolLastPoke: "\u041F\u043E\u0441\u043B\u0435\u0434\u043D\u0438\u0439 poke: $1 ($2)",
    beetolTarget: "\u0426\u0435\u043B\u044C: $1",
    beetolError: "\u041E\u0448\u0438\u0431\u043A\u0430: $1"
  };
  var RU_EXACT_TEXT = {
    "Feature settings": "\u041D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438 \u0444\u0443\u043D\u043A\u0446\u0438\u0439",
    "Appearance": "\u0412\u043D\u0435\u0448\u043D\u0438\u0439 \u0432\u0438\u0434",
    "Performance": "\u041F\u0440\u043E\u0438\u0437\u0432\u043E\u0434\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0441\u0442\u044C",
    "Runtime status": "\u0421\u0442\u0430\u0442\u0443\u0441 runtime",
    "Privacy and diagnostics": "\u041F\u0440\u0438\u0432\u0430\u0442\u043D\u043E\u0441\u0442\u044C \u0438 \u0434\u0438\u0430\u0433\u043D\u043E\u0441\u0442\u0438\u043A\u0430",
    "Reskin": "Reskin",
    "Loaded apps": "\u0417\u0430\u0433\u0440\u0443\u0436\u0435\u043D\u043D\u044B\u0435 apps",
    "Heavy apps": "\u0422\u044F\u0436\u0435\u043B\u044B\u0435 apps",
    "Worker-heavy": "Worker-heavy",
    "Network apps": "\u0421\u0435\u0442\u0435\u0432\u044B\u0435 apps",
    "Mode": "\u0420\u0435\u0436\u0438\u043C",
    "Maxxer matches": "\u0421\u043E\u0432\u043F\u0430\u0434\u0435\u043D\u0438\u044F Maxxer",
    "Avatars checked": "\u041F\u0440\u043E\u0432\u0435\u0440\u0435\u043D\u043E \u0430\u0432\u0430\u0442\u0430\u0440\u043E\u0432",
    "Cache hits": "\u041F\u043E\u043F\u0430\u0434\u0430\u043D\u0438\u044F \u043A\u0435\u0448\u0430",
    "Scanner emitted": "Scanner emitted",
    "Scanner flush": "Scanner flush",
    "Detection queue": "\u041E\u0447\u0435\u0440\u0435\u0434\u044C detection",
    "Wiki links": "Wiki-\u0441\u0441\u044B\u043B\u043A\u0438",
    "Fast": "\u0411\u044B\u0441\u0442\u0440\u044B\u0439",
    "Balanced": "\u0421\u0431\u0430\u043B\u0430\u043D\u0441\u0438\u0440\u043E\u0432\u0430\u043D\u043D\u044B\u0439",
    "Full": "\u041F\u043E\u043B\u043D\u044B\u0439",
    "Developer": "\u0420\u0430\u0437\u0440\u0430\u0431\u043E\u0442\u0447\u0438\u043A",
    "Custom": "\u041A\u0430\u0441\u0442\u043E\u043C",
    "New": "\u041D\u043E\u0432\u0430\u044F",
    "Apply": "\u041F\u0440\u0438\u043C\u0435\u043D\u0438\u0442\u044C",
    "Applied": "\u041F\u0440\u0438\u043C\u0435\u043D\u0435\u043D\u043E",
    "Save as": "\u0421\u043E\u0445\u0440\u0430\u043D\u0438\u0442\u044C \u043A\u0430\u043A",
    "Delete theme": "\u0423\u0434\u0430\u043B\u0438\u0442\u044C \u0442\u0435\u043C\u0443",
    "Export": "\u042D\u043A\u0441\u043F\u043E\u0440\u0442",
    "Import": "\u0418\u043C\u043F\u043E\u0440\u0442",
    "Copy string": "\u0421\u043A\u043E\u043F\u0438\u0440\u043E\u0432\u0430\u0442\u044C \u0441\u0442\u0440\u043E\u043A\u0443",
    "Paste string": "\u0412\u0441\u0442\u0430\u0432\u0438\u0442\u044C \u0441\u0442\u0440\u043E\u043A\u0443",
    "Remove": "\u0423\u0434\u0430\u043B\u0438\u0442\u044C",
    "Close": "\u0417\u0430\u043A\u0440\u044B\u0442\u044C",
    "Speed": "\u0421\u043A\u043E\u0440\u043E\u0441\u0442\u044C",
    "Volume": "\u0413\u0440\u043E\u043C\u043A\u043E\u0441\u0442\u044C",
    "Light": "\u0421\u0432\u0435\u0442\u043B\u0430\u044F",
    "Dark": "\u0422\u0435\u043C\u043D\u0430\u044F",
    "System": "\u0421\u0438\u0441\u0442\u0435\u043C\u043D\u0430\u044F",
    "Off": "\u0412\u044B\u043A\u043B",
    "Red": "\u041A\u0440\u0430\u0441\u043D\u044B\u0439",
    "Green": "\u0417\u0435\u043B\u0435\u043D\u044B\u0439",
    "Gold": "\u0417\u043E\u043B\u043E\u0442\u043E\u0439",
    "Blue": "\u0421\u0438\u043D\u0438\u0439",
    "Purple": "\u0424\u0438\u043E\u043B\u0435\u0442\u043E\u0432\u044B\u0439",
    "Gray": "\u0421\u0435\u0440\u044B\u0439",
    "None": "\u041D\u0435\u0442",
    "Left": "\u0421\u043B\u0435\u0432\u0430",
    "Right": "\u0421\u043F\u0440\u0430\u0432\u0430",
    "Dock": "Dock",
    "Done": "\u0413\u043E\u0442\u043E\u0432\u043E",
    "Reorder": "\u041F\u043E\u0440\u044F\u0434\u043E\u043A",
    "Reset order": "\u0421\u0431\u0440\u043E\u0441\u0438\u0442\u044C \u043F\u043E\u0440\u044F\u0434\u043E\u043A",
    "No rail apps pinned.": "\u041D\u0435\u0442 \u0437\u0430\u043A\u0440\u0435\u043F\u043B\u0435\u043D\u043D\u044B\u0445 rail-\u043F\u0440\u0438\u043B\u043E\u0436\u0435\u043D\u0438\u0439.",
    "Apps": "Apps",
    "Features": "\u0424\u0438\u0447\u0438",
    "Does": "\u0427\u0442\u043E \u0434\u0435\u043B\u0430\u0435\u0442",
    "Loads": "\u0417\u0430\u0433\u0440\u0443\u0437\u043A\u0430",
    "Data": "\u0414\u0430\u043D\u043D\u044B\u0435",
    "Permissions": "\u0420\u0430\u0437\u0440\u0435\u0448\u0435\u043D\u0438\u044F",
    "Storage": "\u0425\u0440\u0430\u043D\u0438\u043B\u0438\u0449\u0435",
    "Build": "\u0421\u0431\u043E\u0440\u043A\u0430",
    "Included in this build.": "\u0412\u043A\u043B\u044E\u0447\u0435\u043D\u043E \u0432 \u044D\u0442\u0443 \u0441\u0431\u043E\u0440\u043A\u0443.",
    "Unavailable in this build.": "\u041D\u0435\u0434\u043E\u0441\u0442\u0443\u043F\u043D\u043E \u0432 \u044D\u0442\u043E\u0439 \u0441\u0431\u043E\u0440\u043A\u0435.",
    "Rail app": "Rail-\u043F\u0440\u0438\u043B\u043E\u0436\u0435\u043D\u0438\u0435",
    "No rail": "\u0411\u0435\u0437 rail",
    "Please change your performance settings to enable": "\u0418\u0437\u043C\u0435\u043D\u0438\u0442\u0435 \u043D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438 Performance, \u0447\u0442\u043E\u0431\u044B \u0432\u043A\u043B\u044E\u0447\u0438\u0442\u044C",
    "appearance": "\u0432\u043D\u0435\u0448\u043D\u0438\u0439 \u0432\u0438\u0434",
    "reading": "\u0447\u0442\u0435\u043D\u0438\u0435",
    "social": "\u0441\u043E\u0446\u0438\u0430\u043B\u044C\u043D\u043E\u0435",
    "media": "\u043C\u0435\u0434\u0438\u0430",
    "game": "\u0438\u0433\u0440\u0430",
    "app": "\u043F\u0440\u0438\u043B\u043E\u0436\u0435\u043D\u0438\u0435",
    "cheap": "\u0434\u0435\u0448\u0435\u0432\u043E",
    "moderate": "\u0441\u0440\u0435\u0434\u043D\u0435",
    "heavy": "\u0442\u044F\u0436\u0435\u043B\u043E",
    "none": "\u043D\u0435\u0442",
    "batched": "\u0431\u0430\u0442\u0447\u0430\u043C\u0438",
    "eager": "\u0441\u0440\u0430\u0437\u0443",
    "optional": "\u043E\u043F\u0446\u0438\u043E\u043D\u0430\u043B\u044C\u043D\u043E",
    "small": "\u043C\u0430\u043B\u043E",
    "large": "\u043C\u043D\u043E\u0433\u043E",
    "local only": "\u0442\u043E\u043B\u044C\u043A\u043E \u043B\u043E\u043A\u0430\u043B\u044C\u043D\u043E",
    "remote api": "\u0443\u0434\u0430\u043B\u0435\u043D\u043D\u044B\u0439 API",
    "browser session": "\u0441\u0435\u0441\u0441\u0438\u044F \u0431\u0440\u0430\u0443\u0437\u0435\u0440\u0430",
    "local files": "\u043B\u043E\u043A\u0430\u043B\u044C\u043D\u044B\u0435 \u0444\u0430\u0439\u043B\u044B",
    "app:unavailable": "\u043F\u0440\u0438\u043B\u043E\u0436\u0435\u043D\u0438\u0435: \u043D\u0435\u0434\u043E\u0441\u0442\u0443\u043F\u043D\u043E",
    "app:available": "\u043F\u0440\u0438\u043B\u043E\u0436\u0435\u043D\u0438\u0435: \u0434\u043E\u0441\u0442\u0443\u043F\u043D\u043E",
    "state:pending": "\u0441\u043E\u0441\u0442\u043E\u044F\u043D\u0438\u0435: \u043E\u0436\u0438\u0434\u0430\u043D\u0438\u0435",
    "rail:pinned": "rail: \u0437\u0430\u043A\u0440\u0435\u043F\u043B\u0435\u043D\u043E",
    "rail:hidden": "rail: \u0441\u043A\u0440\u044B\u0442\u043E",
    "pending": "\u043E\u0436\u0438\u0434\u0430\u043D\u0438\u0435",
    "loaded": "\u0437\u0430\u0433\u0440\u0443\u0436\u0435\u043D\u043E",
    "loading": "\u0437\u0430\u0433\u0440\u0443\u0437\u043A\u0430",
    "failed": "\u043E\u0448\u0438\u0431\u043A\u0430",
    "surface:pending": "surface: \u043E\u0436\u0438\u0434\u0430\u043D\u0438\u0435",
    "import:loading": "import: \u0437\u0430\u0433\u0440\u0443\u0437\u043A\u0430",
    "import:loaded": "import: \u0437\u0430\u0433\u0440\u0443\u0436\u0435\u043D\u043E",
    "startup": "\u0441\u0442\u0430\u0440\u0442",
    "surface": "\u043F\u043E\u0432\u0435\u0440\u0445\u043D\u043E\u0441\u0442\u044C",
    "idle": "idle",
    "dockOpen": "\u043E\u0442\u043A\u0440\u044B\u0442\u0438\u0435 dock",
    "userAction": "\u0434\u0435\u0439\u0441\u0442\u0432\u0438\u0435 \u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u044F",
    "Wiki Links": "Wiki-\u0441\u0441\u044B\u043B\u043A\u0438",
    "Inline wiki references, previews, and article drafts.": "Inline-\u0441\u0441\u044B\u043B\u043A\u0438 \u043D\u0430 wiki, \u043F\u0440\u0435\u0432\u044C\u044E \u0438 \u0447\u0435\u0440\u043D\u043E\u0432\u0438\u043A\u0438 \u0441\u0442\u0430\u0442\u0435\u0439.",
    "Wiki behavior": "\u041F\u043E\u0432\u0435\u0434\u0435\u043D\u0438\u0435 Wiki",
    "Linking": "\u0421\u0441\u044B\u043B\u043A\u0438",
    "Auto-link Remilia concepts": "\u0410\u0432\u0442\u043E\u0441\u0441\u044B\u043B\u043A\u0438 \u043D\u0430 Remilia-\u043A\u043E\u043D\u0446\u0435\u043F\u0442\u044B",
    "Turn recognized terms in posts into wiki links.": "\u041F\u0440\u0435\u0432\u0440\u0430\u0449\u0430\u0442\u044C \u0440\u0430\u0441\u043F\u043E\u0437\u043D\u0430\u043D\u043D\u044B\u0435 \u0442\u0435\u0440\u043C\u0438\u043D\u044B \u0432 \u043F\u043E\u0441\u0442\u0430\u0445 \u0432 wiki-\u0441\u0441\u044B\u043B\u043A\u0438.",
    "Hover previews": "\u041F\u0440\u0435\u0432\u044C\u044E \u043F\u0440\u0438 \u043D\u0430\u0432\u0435\u0434\u0435\u043D\u0438\u0438",
    "Load wiki summaries only when a link is hovered.": "\u0417\u0430\u0433\u0440\u0443\u0436\u0430\u0442\u044C wiki-\u0441\u0432\u043E\u0434\u043A\u0438 \u0442\u043E\u043B\u044C\u043A\u043E \u043F\u0440\u0438 \u043D\u0430\u0432\u0435\u0434\u0435\u043D\u0438\u0438 \u043D\u0430 \u0441\u0441\u044B\u043B\u043A\u0443.",
    "Wiki browser follows dark mode": "Wiki-\u0431\u0440\u0430\u0443\u0437\u0435\u0440 \u0441\u043B\u0435\u0434\u0443\u0435\u0442 \u0442\u0435\u043C\u043D\u043E\u0439 \u0442\u0435\u043C\u0435",
    "Use a dark Remilia Wiki page theme inside the sidebar when milXdy is dark.": "\u0418\u0441\u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u044C \u0442\u0435\u043C\u043D\u0443\u044E \u0442\u0435\u043C\u0443 Remilia Wiki \u0432 \u0441\u0430\u0439\u0434\u0431\u0430\u0440\u0435, \u043A\u043E\u0433\u0434\u0430 milXdy \u0432 \u0442\u0435\u043C\u043D\u043E\u0439 \u0442\u0435\u043C\u0435.",
    "Matcher diagnostics": "\u0414\u0438\u0430\u0433\u043D\u043E\u0441\u0442\u0438\u043A\u0430 matcher",
    "Show extra matching details while testing.": "\u041F\u043E\u043A\u0430\u0437\u044B\u0432\u0430\u0442\u044C \u0434\u043E\u043F\u043E\u043B\u043D\u0438\u0442\u0435\u043B\u044C\u043D\u044B\u0435 \u0434\u0435\u0442\u0430\u043B\u0438 \u0441\u043E\u0432\u043F\u0430\u0434\u0435\u043D\u0438\u0439 \u0432\u043E \u0432\u0440\u0435\u043C\u044F \u0442\u0435\u0441\u0442\u043E\u0432.",
    "Wiki limits and appearance": "\u041B\u0438\u043C\u0438\u0442\u044B \u0438 \u0432\u043D\u0435\u0448\u043D\u0438\u0439 \u0432\u0438\u0434 Wiki",
    "Limits and Style": "\u041B\u0438\u043C\u0438\u0442\u044B \u0438 \u0441\u0442\u0438\u043B\u044C",
    "Limit links per post": "\u041B\u0438\u043C\u0438\u0442 \u0441\u0441\u044B\u043B\u043E\u043A \u043D\u0430 \u043F\u043E\u0441\u0442",
    "Enable max links per post": "\u0412\u043A\u043B\u044E\u0447\u0438\u0442\u044C \u043C\u0430\u043A\u0441\u0438\u043C\u0443\u043C \u0441\u0441\u044B\u043B\u043E\u043A \u043D\u0430 \u043F\u043E\u0441\u0442",
    "Low-confidence link limit": "\u041B\u0438\u043C\u0438\u0442 \u0441\u0441\u044B\u043B\u043E\u043A \u043D\u0438\u0437\u043A\u043E\u0439 \u0443\u0432\u0435\u0440\u0435\u043D\u043D\u043E\u0441\u0442\u0438",
    "Link accent color": "\u0410\u043A\u0446\u0435\u043D\u0442\u043D\u044B\u0439 \u0446\u0432\u0435\u0442 \u0441\u0441\u044B\u043B\u043E\u043A",
    "Wiki article workflow": "\u041F\u0440\u043E\u0446\u0435\u0441\u0441 wiki-\u0441\u0442\u0430\u0442\u0435\u0439",
    "Article Workflow": "\u041F\u0440\u043E\u0446\u0435\u0441\u0441 \u0441\u0442\u0430\u0442\u0435\u0439",
    "Grok draft mode": "\u0420\u0435\u0436\u0438\u043C \u0447\u0435\u0440\u043D\u043E\u0432\u0438\u043A\u0430 Grok",
    "Quick draft": "\u0411\u044B\u0441\u0442\u0440\u044B\u0439 \u0447\u0435\u0440\u043D\u043E\u0432\u0438\u043A",
    "Guided research": "\u0418\u0441\u0441\u043B\u0435\u0434\u043E\u0432\u0430\u043D\u0438\u0435 \u0441 \u043F\u043E\u0434\u0441\u043A\u0430\u0437\u043A\u0430\u043C\u0438",
    "Saved Link Ideas": "\u0421\u043E\u0445\u0440\u0430\u043D\u0435\u043D\u043D\u044B\u0435 \u0438\u0434\u0435\u0438 \u0441\u0441\u044B\u043B\u043E\u043A",
    "AI helper": "AI-\u043F\u043E\u043C\u043E\u0449\u043D\u0438\u043A",
    "Template": "\u0428\u0430\u0431\u043B\u043E\u043D",
    "Right-click posts or profiles on X to save wiki candidates and open prefilled article flows.": "\u041A\u043B\u0438\u043A\u0430\u0439\u0442\u0435 \u043F\u0440\u0430\u0432\u043E\u0439 \u043A\u043D\u043E\u043F\u043A\u043E\u0439 \u043F\u043E \u043F\u043E\u0441\u0442\u0430\u043C \u0438\u043B\u0438 \u043F\u0440\u043E\u0444\u0438\u043B\u044F\u043C \u0432 X, \u0447\u0442\u043E\u0431\u044B \u0441\u043E\u0445\u0440\u0430\u043D\u044F\u0442\u044C wiki-\u043A\u0430\u043D\u0434\u0438\u0434\u0430\u0442\u043E\u0432 \u0438 \u043E\u0442\u043A\u0440\u044B\u0432\u0430\u0442\u044C \u0437\u0430\u0440\u0430\u043D\u0435\u0435 \u0437\u0430\u043F\u043E\u043B\u043D\u0435\u043D\u043D\u044B\u0435 \u0441\u0446\u0435\u043D\u0430\u0440\u0438\u0438 \u0441\u0442\u0430\u0442\u0435\u0439.",
    "No saved entries.": "\u0421\u043E\u0445\u0440\u0430\u043D\u0435\u043D\u043D\u044B\u0445 \u0437\u0430\u043F\u0438\u0441\u0435\u0439 \u043D\u0435\u0442.",
    "Saved": "\u0421\u043E\u0445\u0440\u0430\u043D\u0435\u043D\u043E",
    "New page": "\u041D\u043E\u0432\u0430\u044F \u0441\u0442\u0440\u0430\u043D\u0438\u0446\u0430",
    "Hide search": "\u0421\u043A\u0440\u044B\u0442\u044C \u043F\u043E\u0438\u0441\u043A",
    "Add to page": "\u0414\u043E\u0431\u0430\u0432\u0438\u0442\u044C \u043D\u0430 \u0441\u0442\u0440\u0430\u043D\u0438\u0446\u0443",
    "No matching pages found.": "\u041F\u043E\u0434\u0445\u043E\u0434\u044F\u0449\u0438\u0435 \u0441\u0442\u0440\u0430\u043D\u0438\u0446\u044B \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D\u044B.",
    "Add section": "\u0414\u043E\u0431\u0430\u0432\u0438\u0442\u044C \u0440\u0430\u0437\u0434\u0435\u043B",
    "Downloaded remilia-wiki-article-writer.zip.": "\u0421\u043A\u0430\u0447\u0430\u043D remilia-wiki-article-writer.zip.",
    "Downloaded again.": "\u0421\u043A\u0430\u0447\u0430\u043D\u043E \u0437\u0430\u043D\u043E\u0432\u043E.",
    "Finding the latest Wikitool release...": "\u0418\u0449\u0435\u043C \u043F\u043E\u0441\u043B\u0435\u0434\u043D\u0438\u0439 \u0440\u0435\u043B\u0438\u0437 Wikitool...",
    "Opened the matching Wikitool release asset.": "\u041E\u0442\u043A\u0440\u044B\u0442 \u043F\u043E\u0434\u0445\u043E\u0434\u044F\u0449\u0438\u0439 asset \u0440\u0435\u043B\u0438\u0437\u0430 Wikitool.",
    "Opened the Wikitool release page.": "\u041E\u0442\u043A\u0440\u044B\u0442\u0430 \u0441\u0442\u0440\u0430\u043D\u0438\u0446\u0430 \u0440\u0435\u043B\u0438\u0437\u0430 Wikitool.",
    "Prompt copied.": "Prompt \u0441\u043A\u043E\u043F\u0438\u0440\u043E\u0432\u0430\u043D.",
    "Copy failed. You can still use the downloaded skill zip.": "\u041A\u043E\u043F\u0438\u0440\u043E\u0432\u0430\u043D\u0438\u0435 \u043D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C. \u0421\u043A\u0430\u0447\u0430\u043D\u043D\u044B\u0439 skill zip \u0432\u0441\u0451 \u0440\u0430\u0432\u043D\u043E \u043C\u043E\u0436\u043D\u043E \u0438\u0441\u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u044C.",
    "AI article helper": "AI-\u043F\u043E\u043C\u043E\u0449\u043D\u0438\u043A \u0434\u043B\u044F \u0441\u0442\u0430\u0442\u044C\u0438",
    "Give the downloaded zip to your AI assistant. If it cannot read zip files, unzip it and upload or paste": "\u041F\u0435\u0440\u0435\u0434\u0430\u0439\u0442\u0435 \u0441\u043A\u0430\u0447\u0430\u043D\u043D\u044B\u0439 zip \u0441\u0432\u043E\u0435\u043C\u0443 AI-\u043F\u043E\u043C\u043E\u0449\u043D\u0438\u043A\u0443. \u0415\u0441\u043B\u0438 \u043E\u043D \u043D\u0435 \u0447\u0438\u0442\u0430\u0435\u0442 zip-\u0444\u0430\u0439\u043B\u044B, \u0440\u0430\u0441\u043F\u0430\u043A\u0443\u0439\u0442\u0435 \u0430\u0440\u0445\u0438\u0432 \u0438 \u0437\u0430\u0433\u0440\u0443\u0437\u0438\u0442\u0435 \u0438\u043B\u0438 \u0432\u0441\u0442\u0430\u0432\u044C\u0442\u0435",
    "plus the files in": "\u043F\u043B\u044E\u0441 \u0444\u0430\u0439\u043B\u044B \u0438\u0437",
    "For the strongest workflow, download Remilia Wikitool too. It gives capable local agents wiki search, article-start briefs, linting, review, and guarded sync commands.": "\u0414\u043B\u044F \u043B\u0443\u0447\u0448\u0435\u0433\u043E \u043F\u0440\u043E\u0446\u0435\u0441\u0441\u0430 \u0441\u043A\u0430\u0447\u0430\u0439\u0442\u0435 \u0442\u0430\u043A\u0436\u0435 Remilia Wikitool: \u043E\u043D \u0434\u0430\u0435\u0442 \u043B\u043E\u043A\u0430\u043B\u044C\u043D\u044B\u043C \u0430\u0433\u0435\u043D\u0442\u0430\u043C wiki-\u043F\u043E\u0438\u0441\u043A, \u0431\u0440\u0438\u0444\u044B \u0434\u043B\u044F \u0441\u0442\u0430\u0440\u0442\u0430 \u0441\u0442\u0430\u0442\u0435\u0439, lint, review \u0438 \u0437\u0430\u0449\u0438\u0449\u0435\u043D\u043D\u044B\u0435 \u043A\u043E\u043C\u0430\u043D\u0434\u044B \u0441\u0438\u043D\u0445\u0440\u043E\u043D\u0438\u0437\u0430\u0446\u0438\u0438.",
    "Download again": "\u0421\u043A\u0430\u0447\u0430\u0442\u044C \u0437\u0430\u043D\u043E\u0432\u043E",
    "Download Wikitool": "\u0421\u043A\u0430\u0447\u0430\u0442\u044C Wikitool",
    "Release page": "\u0421\u0442\u0440\u0430\u043D\u0438\u0446\u0430 \u0440\u0435\u043B\u0438\u0437\u0430",
    "Copy prompt": "\u0421\u043A\u043E\u043F\u0438\u0440\u043E\u0432\u0430\u0442\u044C prompt",
    "Audio": "\u0410\u0443\u0434\u0438\u043E",
    "Read-aloud playback, voice, and interaction sounds.": "\u041E\u0437\u0432\u0443\u0447\u043A\u0430 \u043F\u043E\u0441\u0442\u043E\u0432, \u0433\u043E\u043B\u043E\u0441 \u0438 \u0437\u0432\u0443\u043A\u0438 \u0432\u0437\u0430\u0438\u043C\u043E\u0434\u0435\u0439\u0441\u0442\u0432\u0438\u0439.",
    "Audio quick controls": "\u0411\u044B\u0441\u0442\u0440\u044B\u0435 \u0430\u0443\u0434\u0438\u043E-\u043D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438",
    "Most Used": "\u0427\u0430\u0441\u0442\u043E \u0438\u0441\u043F\u043E\u043B\u044C\u0437\u0443\u0435\u043C\u043E\u0435",
    "Show read-aloud controls": "\u041F\u043E\u043A\u0430\u0437\u044B\u0432\u0430\u0442\u044C \u0443\u043F\u0440\u0430\u0432\u043B\u0435\u043D\u0438\u0435 \u043E\u0437\u0432\u0443\u0447\u043A\u043E\u0439",
    "Add playback buttons to posts.": "\u0414\u043E\u0431\u0430\u0432\u043B\u044F\u0442\u044C \u043A\u043D\u043E\u043F\u043A\u0438 \u0432\u043E\u0441\u043F\u0440\u043E\u0438\u0437\u0432\u0435\u0434\u0435\u043D\u0438\u044F \u043A \u043F\u043E\u0441\u0442\u0430\u043C.",
    "Autoplay next post": "\u0410\u0432\u0442\u043E\u0432\u043E\u0441\u043F\u0440\u043E\u0438\u0437\u0432\u0435\u0434\u0435\u043D\u0438\u0435 \u0441\u043B\u0435\u0434\u0443\u044E\u0449\u0435\u0433\u043E \u043F\u043E\u0441\u0442\u0430",
    "Continue automatically after a post finishes.": "\u0410\u0432\u0442\u043E\u043C\u0430\u0442\u0438\u0447\u0435\u0441\u043A\u0438 \u043F\u0440\u043E\u0434\u043E\u043B\u0436\u0430\u0442\u044C \u043F\u043E\u0441\u043B\u0435 \u0437\u0430\u0432\u0435\u0440\u0448\u0435\u043D\u0438\u044F \u043F\u043E\u0441\u0442\u0430.",
    "Interaction sounds": "\u0417\u0432\u0443\u043A\u0438 \u0432\u0437\u0430\u0438\u043C\u043E\u0434\u0435\u0439\u0441\u0442\u0432\u0438\u0439",
    "Interaction Sounds": "\u0417\u0432\u0443\u043A\u0438 \u0432\u0437\u0430\u0438\u043C\u043E\u0434\u0435\u0439\u0441\u0442\u0432\u0438\u0439",
    "Milady Maxxer sounds": "\u0417\u0432\u0443\u043A\u0438 Milady Maxxer",
    "Play sounds for Milady Maxxer interactions.": "\u0412\u043E\u0441\u043F\u0440\u043E\u0438\u0437\u0432\u043E\u0434\u0438\u0442\u044C \u0437\u0432\u0443\u043A\u0438 \u0434\u043B\u044F \u0434\u0435\u0439\u0441\u0442\u0432\u0438\u0439 Milady Maxxer.",
    "RemiStats sounds": "\u0417\u0432\u0443\u043A\u0438 RemiStats",
    "Play sound effects for RemiStats actions and pokes.": "\u0412\u043E\u0441\u043F\u0440\u043E\u0438\u0437\u0432\u043E\u0434\u0438\u0442\u044C \u0437\u0432\u0443\u043A\u0438 \u0434\u043B\u044F \u0434\u0435\u0439\u0441\u0442\u0432\u0438\u0439 RemiStats \u0438 pokes.",
    "RemiStats sound volume": "\u0413\u0440\u043E\u043C\u043A\u043E\u0441\u0442\u044C \u0437\u0432\u0443\u043A\u043E\u0432 RemiStats",
    "RemiChat sounds": "\u0417\u0432\u0443\u043A\u0438 RemiChat",
    "Play sound effects for sidebar chat events.": "\u0412\u043E\u0441\u043F\u0440\u043E\u0438\u0437\u0432\u043E\u0434\u0438\u0442\u044C \u0437\u0432\u0443\u043A\u0438 \u0441\u043E\u0431\u044B\u0442\u0438\u0439 \u0447\u0430\u0442\u0430 \u0432 \u0441\u0430\u0439\u0434\u0431\u0430\u0440\u0435.",
    "RemiChat sound volume": "\u0413\u0440\u043E\u043C\u043A\u043E\u0441\u0442\u044C RemiChat",
    "RemiChat send sound": "\u0417\u0432\u0443\u043A \u043E\u0442\u043F\u0440\u0430\u0432\u043A\u0438 RemiChat",
    "Play a cue when you send a sidebar message.": "\u041F\u0440\u043E\u0438\u0433\u0440\u044B\u0432\u0430\u0442\u044C \u0441\u0438\u0433\u043D\u0430\u043B \u043F\u0440\u0438 \u043E\u0442\u043F\u0440\u0430\u0432\u043A\u0435 \u0441\u043E\u043E\u0431\u0449\u0435\u043D\u0438\u044F \u0432 \u0441\u0430\u0439\u0434\u0431\u0430\u0440\u0435.",
    "RemiChat react sound": "\u0417\u0432\u0443\u043A \u0440\u0435\u0430\u043A\u0446\u0438\u0438 RemiChat",
    "Play a cue when you react to a message.": "\u041F\u0440\u043E\u0438\u0433\u0440\u044B\u0432\u0430\u0442\u044C \u0441\u0438\u0433\u043D\u0430\u043B \u043F\u0440\u0438 \u0440\u0435\u0430\u043A\u0446\u0438\u0438 \u043D\u0430 \u0441\u043E\u043E\u0431\u0449\u0435\u043D\u0438\u0435.",
    "RemiChat reaction alert": "\u041E\u043F\u043E\u0432\u0435\u0449\u0435\u043D\u0438\u0435 \u043E \u0440\u0435\u0430\u043A\u0446\u0438\u0438 RemiChat",
    "Play a cue when someone reacts to your message.": "\u041F\u0440\u043E\u0438\u0433\u0440\u044B\u0432\u0430\u0442\u044C \u0441\u0438\u0433\u043D\u0430\u043B, \u043A\u043E\u0433\u0434\u0430 \u043A\u0442\u043E-\u0442\u043E \u0440\u0435\u0430\u0433\u0438\u0440\u0443\u0435\u0442 \u043D\u0430 \u0432\u0430\u0448\u0435 \u0441\u043E\u043E\u0431\u0449\u0435\u043D\u0438\u0435.",
    "RemiChat new message sound": "\u0417\u0432\u0443\u043A \u043D\u043E\u0432\u043E\u0433\u043E \u0441\u043E\u043E\u0431\u0449\u0435\u043D\u0438\u044F RemiChat",
    "Play a cue when a new message arrives.": "\u041F\u0440\u043E\u0438\u0433\u0440\u044B\u0432\u0430\u0442\u044C \u0441\u0438\u0433\u043D\u0430\u043B \u043F\u0440\u0438 \u043D\u043E\u0432\u043E\u043C \u0441\u043E\u043E\u0431\u0449\u0435\u043D\u0438\u0438.",
    "RemiChat poke sound": "\u0417\u0432\u0443\u043A poke \u0432 RemiChat",
    "Play the poke cue when you poke from sidebar chat.": "\u041F\u0440\u043E\u0438\u0433\u0440\u044B\u0432\u0430\u0442\u044C poke-\u0441\u0438\u0433\u043D\u0430\u043B \u043F\u0440\u0438 poke \u0438\u0437 \u0441\u0430\u0439\u0434\u0431\u0430\u0440-\u0447\u0430\u0442\u0430.",
    "Post sound": "\u0417\u0432\u0443\u043A \u043F\u043E\u0441\u0442\u0430",
    "Play the post-send cue.": "\u041F\u0440\u043E\u0438\u0433\u0440\u044B\u0432\u0430\u0442\u044C \u0441\u0438\u0433\u043D\u0430\u043B \u043E\u0442\u043F\u0440\u0430\u0432\u043A\u0438 \u043F\u043E\u0441\u0442\u0430.",
    "Sidebar click sound": "\u0417\u0432\u0443\u043A \u043A\u043B\u0438\u043A\u0430 \u0441\u0430\u0439\u0434\u0431\u0430\u0440\u0430",
    "Play a small pop on left navigation.": "\u041F\u0440\u043E\u0438\u0433\u0440\u044B\u0432\u0430\u0442\u044C \u043A\u043E\u0440\u043E\u0442\u043A\u0438\u0439 pop \u0432 \u043B\u0435\u0432\u043E\u0439 \u043D\u0430\u0432\u0438\u0433\u0430\u0446\u0438\u0438.",
    "Show-new-posts sound": "\u0417\u0432\u0443\u043A \u043D\u043E\u0432\u044B\u0445 \u043F\u043E\u0441\u0442\u043E\u0432",
    "Play a click cue on feed refresh bars.": "\u041F\u0440\u043E\u0438\u0433\u0440\u044B\u0432\u0430\u0442\u044C click \u043D\u0430 \u043F\u043B\u0430\u0448\u043A\u0430\u0445 \u043E\u0431\u043D\u043E\u0432\u043B\u0435\u043D\u0438\u044F \u043B\u0435\u043D\u0442\u044B.",
    "Read aloud voice": "\u0413\u043E\u043B\u043E\u0441 \u043E\u0437\u0432\u0443\u0447\u043A\u0438",
    "Read Aloud Voice": "\u0413\u043E\u043B\u043E\u0441 \u043E\u0437\u0432\u0443\u0447\u043A\u0438",
    "Auto-select voice": "\u0410\u0432\u0442\u043E\u0432\u044B\u0431\u043E\u0440 \u0433\u043E\u043B\u043E\u0441\u0430",
    "Choose a suitable installed voice automatically.": "\u0410\u0432\u0442\u043E\u043C\u0430\u0442\u0438\u0447\u0435\u0441\u043A\u0438 \u0432\u044B\u0431\u0438\u0440\u0430\u0442\u044C \u043F\u043E\u0434\u0445\u043E\u0434\u044F\u0449\u0438\u0439 \u0443\u0441\u0442\u0430\u043D\u043E\u0432\u043B\u0435\u043D\u043D\u044B\u0439 \u0433\u043E\u043B\u043E\u0441.",
    "Specific voice URI": "URI \u043A\u043E\u043D\u043A\u0440\u0435\u0442\u043D\u043E\u0433\u043E \u0433\u043E\u043B\u043E\u0441\u0430",
    "System default": "\u0421\u0438\u0441\u0442\u0435\u043C\u043D\u044B\u0439 \u043F\u043E \u0443\u043C\u043E\u043B\u0447\u0430\u043D\u0438\u044E",
    "Text-to-speech engine": "\u0414\u0432\u0438\u0436\u043E\u043A text-to-speech",
    "Browser Web Speech": "Browser Web Speech",
    "Custom HTTP endpoint": "\u041A\u0430\u0441\u0442\u043E\u043C\u043D\u044B\u0439 HTTP endpoint",
    "Custom TTS endpoint": "\u041A\u0430\u0441\u0442\u043E\u043C\u043D\u044B\u0439 TTS endpoint",
    "Custom timing source": "\u041A\u0430\u0441\u0442\u043E\u043C\u043D\u044B\u0439 \u0438\u0441\u0442\u043E\u0447\u043D\u0438\u043A \u0442\u0430\u0439\u043C\u0438\u043D\u0433\u043E\u0432",
    "Endpoint word boundaries": "\u0413\u0440\u0430\u043D\u0438\u0446\u044B \u0441\u043B\u043E\u0432 \u0438\u0437 endpoint",
    "Audio only": "\u0422\u043E\u043B\u044C\u043A\u043E \u0430\u0443\u0434\u0438\u043E",
    "Read aloud playback": "\u0412\u043E\u0441\u043F\u0440\u043E\u0438\u0437\u0432\u0435\u0434\u0435\u043D\u0438\u0435 \u043E\u0437\u0432\u0443\u0447\u043A\u0438",
    "Read Aloud Playback": "\u0412\u043E\u0441\u043F\u0440\u043E\u0438\u0437\u0432\u0435\u0434\u0435\u043D\u0438\u0435 \u043E\u0437\u0432\u0443\u0447\u043A\u0438",
    "Autoplay source": "\u0418\u0441\u0442\u043E\u0447\u043D\u0438\u043A \u0430\u0432\u0442\u043E\u0432\u043E\u0441\u043F\u0440\u043E\u0438\u0437\u0432\u0435\u0434\u0435\u043D\u0438\u044F",
    "Visible posts": "\u0412\u0438\u0434\u0438\u043C\u044B\u0435 \u043F\u043E\u0441\u0442\u044B",
    "Autoscroll timeline": "\u0410\u0432\u0442\u043E\u0441\u043A\u0440\u043E\u043B\u043B \u043B\u0435\u043D\u0442\u044B",
    "Skip promoted posts": "\u041F\u0440\u043E\u043F\u0443\u0441\u043A\u0430\u0442\u044C promoted-\u043F\u043E\u0441\u0442\u044B",
    "Avoid reading ads.": "\u041D\u0435 \u0447\u0438\u0442\u0430\u0442\u044C \u0440\u0435\u043A\u043B\u0430\u043C\u0443.",
    "Completion sound": "\u0417\u0432\u0443\u043A \u0437\u0430\u0432\u0435\u0440\u0448\u0435\u043D\u0438\u044F",
    "Play a short cue after each post.": "\u041F\u0440\u043E\u0438\u0433\u0440\u044B\u0432\u0430\u0442\u044C \u043A\u043E\u0440\u043E\u0442\u043A\u0438\u0439 \u0441\u0438\u0433\u043D\u0430\u043B \u043F\u043E\u0441\u043B\u0435 \u043A\u0430\u0436\u0434\u043E\u0433\u043E \u043F\u043E\u0441\u0442\u0430.",
    "Read aloud content": "\u041A\u043E\u043D\u0442\u0435\u043D\u0442 \u043E\u0437\u0432\u0443\u0447\u043A\u0438",
    "Read Aloud Content": "\u041A\u043E\u043D\u0442\u0435\u043D\u0442 \u043E\u0437\u0432\u0443\u0447\u043A\u0438",
    "Read quoted posts": "\u0427\u0438\u0442\u0430\u0442\u044C \u0446\u0438\u0442\u0438\u0440\u0443\u0435\u043C\u044B\u0435 \u043F\u043E\u0441\u0442\u044B",
    "Include quote-post text in playback.": "\u0412\u043A\u043B\u044E\u0447\u0430\u0442\u044C \u0442\u0435\u043A\u0441\u0442 \u0446\u0438\u0442\u0438\u0440\u0443\u0435\u043C\u044B\u0445 \u043F\u043E\u0441\u0442\u043E\u0432 \u0432 \u043E\u0437\u0432\u0443\u0447\u043A\u0443.",
    "Fetch hidden quote text": "\u041F\u043E\u043B\u0443\u0447\u0430\u0442\u044C \u0441\u043A\u0440\u044B\u0442\u044B\u0439 \u0442\u0435\u043A\u0441\u0442 \u0446\u0438\u0442\u0430\u0442",
    "Retrieve quote content when X hides it.": "\u041F\u043E\u043B\u0443\u0447\u0430\u0442\u044C \u043A\u043E\u043D\u0442\u0435\u043D\u0442 \u0446\u0438\u0442\u0430\u0442\u044B, \u043A\u043E\u0433\u0434\u0430 X \u0435\u0433\u043E \u0441\u043A\u0440\u044B\u0432\u0430\u0435\u0442.",
    "Fetched quote display": "\u041F\u043E\u043A\u0430\u0437 \u043F\u043E\u043B\u0443\u0447\u0435\u043D\u043D\u043E\u0439 \u0446\u0438\u0442\u0430\u0442\u044B",
    "Scroll into view": "\u041F\u0440\u043E\u043A\u0440\u0443\u0442\u0438\u0442\u044C \u0432 \u0432\u0438\u0434\u0438\u043C\u0443\u044E \u043E\u0431\u043B\u0430\u0441\u0442\u044C",
    "Expand inline": "\u0420\u0430\u0437\u0432\u0435\u0440\u043D\u0443\u0442\u044C inline",
    "Keep hidden": "\u041E\u0441\u0442\u0430\u0432\u0438\u0442\u044C \u0441\u043A\u0440\u044B\u0442\u044B\u043C",
    "Read hyperlinks": "\u0427\u0438\u0442\u0430\u0442\u044C \u0433\u0438\u043F\u0435\u0440\u0441\u0441\u044B\u043B\u043A\u0438",
    "Include link text and URLs.": "\u0412\u043A\u043B\u044E\u0447\u0430\u0442\u044C \u0442\u0435\u043A\u0441\u0442 \u0441\u0441\u044B\u043B\u043E\u043A \u0438 URL.",
    "Read image alt text": "\u0427\u0438\u0442\u0430\u0442\u044C alt-\u0442\u0435\u043A\u0441\u0442 \u0438\u0437\u043E\u0431\u0440\u0430\u0436\u0435\u043D\u0438\u0439",
    "Use alt text when it is available.": "\u0418\u0441\u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u044C alt-\u0442\u0435\u043A\u0441\u0442, \u043A\u043E\u0433\u0434\u0430 \u043E\u043D \u0434\u043E\u0441\u0442\u0443\u043F\u0435\u043D.",
    "OCR images during playback": "OCR \u0438\u0437\u043E\u0431\u0440\u0430\u0436\u0435\u043D\u0438\u0439 \u0432\u043E \u0432\u0440\u0435\u043C\u044F \u043E\u0437\u0432\u0443\u0447\u043A\u0438",
    "Scan images only after playback starts.": "\u0421\u043A\u0430\u043D\u0438\u0440\u043E\u0432\u0430\u0442\u044C \u0438\u0437\u043E\u0431\u0440\u0430\u0436\u0435\u043D\u0438\u044F \u0442\u043E\u043B\u044C\u043A\u043E \u043F\u043E\u0441\u043B\u0435 \u0441\u0442\u0430\u0440\u0442\u0430 \u0432\u043E\u0441\u043F\u0440\u043E\u0438\u0437\u0432\u0435\u0434\u0435\u043D\u0438\u044F.",
    "Read link cards": "\u0427\u0438\u0442\u0430\u0442\u044C \u043A\u0430\u0440\u0442\u043E\u0447\u043A\u0438 \u0441\u0441\u044B\u043B\u043E\u043A",
    "Include preview titles and descriptions.": "\u0412\u043A\u043B\u044E\u0447\u0430\u0442\u044C \u0437\u0430\u0433\u043E\u043B\u043E\u0432\u043A\u0438 \u0438 \u043E\u043F\u0438\u0441\u0430\u043D\u0438\u044F \u043F\u0440\u0435\u0432\u044C\u044E.",
    "Expand truncated posts": "\u0420\u0430\u0437\u0432\u043E\u0440\u0430\u0447\u0438\u0432\u0430\u0442\u044C \u043E\u0431\u0440\u0435\u0437\u0430\u043D\u043D\u044B\u0435 \u043F\u043E\u0441\u0442\u044B",
    'Open "show more" before reading.': '\u041E\u0442\u043A\u0440\u044B\u0432\u0430\u0442\u044C "show more" \u043F\u0435\u0440\u0435\u0434 \u0447\u0442\u0435\u043D\u0438\u0435\u043C.',
    "Read aloud interface": "\u0418\u043D\u0442\u0435\u0440\u0444\u0435\u0439\u0441 \u043E\u0437\u0432\u0443\u0447\u043A\u0438",
    "Read Aloud Interface": "\u0418\u043D\u0442\u0435\u0440\u0444\u0435\u0439\u0441 \u043E\u0437\u0432\u0443\u0447\u043A\u0438",
    "Highlight active post": "\u041F\u043E\u0434\u0441\u0432\u0435\u0447\u0438\u0432\u0430\u0442\u044C \u0430\u043A\u0442\u0438\u0432\u043D\u044B\u0439 \u043F\u043E\u0441\u0442",
    "Mark the post currently being read.": "\u041E\u0442\u043C\u0435\u0447\u0430\u0442\u044C \u043F\u043E\u0441\u0442, \u043A\u043E\u0442\u043E\u0440\u044B\u0439 \u0441\u0435\u0439\u0447\u0430\u0441 \u0447\u0438\u0442\u0430\u0435\u0442\u0441\u044F.",
    "Text highlight style": "\u0421\u0442\u0438\u043B\u044C \u043F\u043E\u0434\u0441\u0432\u0435\u0442\u043A\u0438 \u0442\u0435\u043A\u0441\u0442\u0430",
    "Smooth progress": "\u041F\u043B\u0430\u0432\u043D\u044B\u0439 \u043F\u0440\u043E\u0433\u0440\u0435\u0441\u0441",
    "Word by word": "\u0421\u043B\u043E\u0432\u043E \u0437\u0430 \u0441\u043B\u043E\u0432\u043E\u043C",
    "Floating player position": "\u041F\u043E\u0437\u0438\u0446\u0438\u044F \u043F\u043B\u0430\u0432\u0430\u044E\u0449\u0435\u0433\u043E \u043F\u043B\u0435\u0435\u0440\u0430",
    "Top right": "\u0421\u0432\u0435\u0440\u0445\u0443 \u0441\u043F\u0440\u0430\u0432\u0430",
    "Top left": "\u0421\u0432\u0435\u0440\u0445\u0443 \u0441\u043B\u0435\u0432\u0430",
    "Bottom right": "\u0421\u043D\u0438\u0437\u0443 \u0441\u043F\u0440\u0430\u0432\u0430",
    "Bottom left": "\u0421\u043D\u0438\u0437\u0443 \u0441\u043B\u0435\u0432\u0430",
    "Read button placement": "\u041F\u043E\u043B\u043E\u0436\u0435\u043D\u0438\u0435 \u043A\u043D\u043E\u043F\u043A\u0438 \u0447\u0442\u0435\u043D\u0438\u044F",
    "Auto": "\u0410\u0432\u0442\u043E",
    "Post action row": "\u0421\u0442\u0440\u043E\u043A\u0430 \u0434\u0435\u0439\u0441\u0442\u0432\u0438\u0439 \u043F\u043E\u0441\u0442\u0430",
    "Top of post": "\u0412\u0435\u0440\u0445 \u043F\u043E\u0441\u0442\u0430",
    "Read handles instead of names": "\u0427\u0438\u0442\u0430\u0442\u044C handles \u0432\u043C\u0435\u0441\u0442\u043E \u0438\u043C\u0435\u043D",
    "Use @handles for author names.": "\u0418\u0441\u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u044C @handles \u0434\u043B\u044F \u0438\u043C\u0435\u043D \u0430\u0432\u0442\u043E\u0440\u043E\u0432.",
    "Read aloud keyboard shortcuts": "\u0413\u043E\u0440\u044F\u0447\u0438\u0435 \u043A\u043B\u0430\u0432\u0438\u0448\u0438 \u043E\u0437\u0432\u0443\u0447\u043A\u0438",
    "Keyboard Shortcuts": "\u0413\u043E\u0440\u044F\u0447\u0438\u0435 \u043A\u043B\u0430\u0432\u0438\u0448\u0438",
    "Next post": "\u0421\u043B\u0435\u0434\u0443\u044E\u0449\u0438\u0439 \u043F\u043E\u0441\u0442",
    "Previous post": "\u041F\u0440\u0435\u0434\u044B\u0434\u0443\u0449\u0438\u0439 \u043F\u043E\u0441\u0442",
    "Next chunk": "\u0421\u043B\u0435\u0434\u0443\u044E\u0449\u0438\u0439 \u0444\u0440\u0430\u0433\u043C\u0435\u043D\u0442",
    "Previous chunk": "\u041F\u0440\u0435\u0434\u044B\u0434\u0443\u0449\u0438\u0439 \u0444\u0440\u0430\u0433\u043C\u0435\u043D\u0442",
    "Skip OCR": "\u041F\u0440\u043E\u043F\u0443\u0441\u0442\u0438\u0442\u044C OCR",
    "Play or pause": "\u0412\u043E\u0441\u043F\u0440\u043E\u0438\u0437\u0432\u0435\u0441\u0442\u0438 \u0438\u043B\u0438 \u043F\u0430\u0443\u0437\u0430",
    "RemiStats badges, poke actions, sounds, and Beetol access.": "\u0411\u0435\u0439\u0434\u0436\u0438 RemiStats, poke-\u0434\u0435\u0439\u0441\u0442\u0432\u0438\u044F, \u0437\u0432\u0443\u043A\u0438 \u0438 \u0434\u043E\u0441\u0442\u0443\u043F \u043A Beetol.",
    "RemiNet badges": "\u0411\u0435\u0439\u0434\u0436\u0438 RemiNet",
    "Badges": "\u0411\u0435\u0439\u0434\u0436\u0438",
    "Show RemiStats badges": "\u041F\u043E\u043A\u0430\u0437\u044B\u0432\u0430\u0442\u044C \u0431\u0435\u0439\u0434\u0436\u0438 RemiStats",
    "Display score badges from the RemiStats API.": "\u041F\u043E\u043A\u0430\u0437\u044B\u0432\u0430\u0442\u044C score-\u0431\u0435\u0439\u0434\u0436\u0438 \u0438\u0437 API RemiStats.",
    "Badge detail tooltips": "\u041F\u043E\u0434\u0441\u043A\u0430\u0437\u043A\u0438 \u0434\u0435\u0442\u0430\u043B\u0435\u0439 \u0431\u0435\u0439\u0434\u0436\u0430",
    "Show RemiStats details on hover.": "\u041F\u043E\u043A\u0430\u0437\u044B\u0432\u0430\u0442\u044C \u0434\u0435\u0442\u0430\u043B\u0438 RemiStats \u043F\u0440\u0438 \u043D\u0430\u0432\u0435\u0434\u0435\u043D\u0438\u0438.",
    "Poke users when liking": "Poke \u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u0435\u0439 \u043F\u0440\u0438 \u043B\u0430\u0439\u043A\u0435",
    "When you click X's Like button on a tweet, also poke that user on RemiliaNET.": "\u041A\u043E\u0433\u0434\u0430 \u0432\u044B \u043D\u0430\u0436\u0438\u043C\u0430\u0435\u0442\u0435 Like \u0432 X, \u0442\u0430\u043A\u0436\u0435 \u043E\u0442\u043F\u0440\u0430\u0432\u043B\u044F\u0442\u044C poke \u044D\u0442\u043E\u043C\u0443 \u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u044E \u043D\u0430 RemiliaNET.",
    "Like tweets when poking": "\u041B\u0430\u0439\u043A\u0430\u0442\u044C \u0442\u0432\u0438\u0442\u044B \u043F\u0440\u0438 poke",
    "After a successful tweet poke, also click X's Like button for that tweet.": "\u041F\u043E\u0441\u043B\u0435 \u0443\u0441\u043F\u0435\u0448\u043D\u043E\u0433\u043E poke \u0442\u0430\u043A\u0436\u0435 \u043D\u0430\u0436\u0438\u043C\u0430\u0442\u044C Like \u0434\u043B\u044F \u044D\u0442\u043E\u0433\u043E \u0442\u0432\u0438\u0442\u0430 \u0432 X.",
    "Show Beetol hunt panel": "\u041F\u043E\u043A\u0430\u0437\u044B\u0432\u0430\u0442\u044C \u043F\u0430\u043D\u0435\u043B\u044C \u043E\u0445\u043E\u0442\u044B Beetol",
    "Mount the Beetol hover panel on X/Twitter. This login also powers RemiStats pokes.": "\u041C\u043E\u043D\u0442\u0438\u0440\u043E\u0432\u0430\u0442\u044C hover-\u043F\u0430\u043D\u0435\u043B\u044C Beetol \u0432 X/Twitter. \u042D\u0442\u043E\u0442 \u043B\u043E\u0433\u0438\u043D \u0442\u0430\u043A\u0436\u0435 \u043D\u0443\u0436\u0435\u043D \u0434\u043B\u044F RemiStats pokes.",
    "Show RemiliaNET chat on X home": "\u041F\u043E\u043A\u0430\u0437\u044B\u0432\u0430\u0442\u044C \u0447\u0430\u0442 RemiliaNET \u043D\u0430 \u0433\u043B\u0430\u0432\u043D\u043E\u0439 X",
    "Mount global chat in X's right sidebar when the home timeline is open.": "\u041C\u043E\u043D\u0442\u0438\u0440\u043E\u0432\u0430\u0442\u044C \u0433\u043B\u043E\u0431\u0430\u043B\u044C\u043D\u044B\u0439 \u0447\u0430\u0442 \u0432 \u043F\u0440\u0430\u0432\u043E\u043C \u0441\u0430\u0439\u0434\u0431\u0430\u0440\u0435 X, \u043A\u043E\u0433\u0434\u0430 \u043E\u0442\u043A\u0440\u044B\u0442\u0430 \u0434\u043E\u043C\u0430\u0448\u043D\u044F\u044F \u043B\u0435\u043D\u0442\u0430.",
    "Checking session...": "\u041F\u0440\u043E\u0432\u0435\u0440\u044F\u0435\u043C \u0441\u0435\u0441\u0441\u0438\u044E...",
    "Sign in on remilia.net, then retry the browser session to use Beetol hunts and RemiStats pokes.": "\u0412\u043E\u0439\u0434\u0438\u0442\u0435 \u043D\u0430 remilia.net, \u0437\u0430\u0442\u0435\u043C \u043F\u043E\u0432\u0442\u043E\u0440\u0438\u0442\u0435 \u043F\u0440\u043E\u0432\u0435\u0440\u043A\u0443 \u0431\u0440\u0430\u0443\u0437\u0435\u0440\u043D\u043E\u0439 \u0441\u0435\u0441\u0441\u0438\u0438, \u0447\u0442\u043E\u0431\u044B \u0438\u0441\u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u044C \u043E\u0445\u043E\u0442\u044B Beetol \u0438 RemiStats pokes.",
    "Log out": "\u0412\u044B\u0439\u0442\u0438",
    "Open RemiliaNET": "\u041E\u0442\u043A\u0440\u044B\u0442\u044C RemiliaNET",
    "Retry session": "\u041F\u0440\u043E\u0432\u0435\u0440\u0438\u0442\u044C \u0441\u0435\u0441\u0441\u0438\u044E",
    "Panel color": "\u0426\u0432\u0435\u0442 \u043F\u0430\u043D\u0435\u043B\u0438",
    "Panel theme": "\u0422\u0435\u043C\u0430 \u043F\u0430\u043D\u0435\u043B\u0438",
    "Match settings": "\u041A\u0430\u043A \u0432 \u043D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0430\u0445",
    "External RemiNet resources": "\u0412\u043D\u0435\u0448\u043D\u0438\u0435 \u0440\u0435\u0441\u0443\u0440\u0441\u044B RemiNet",
    "Original RemiStats repository": "\u041E\u0440\u0438\u0433\u0438\u043D\u0430\u043B\u044C\u043D\u044B\u0439 \u0440\u0435\u043F\u043E\u0437\u0438\u0442\u043E\u0440\u0438\u0439 RemiStats",
    "Original Beetol Game page": "\u041E\u0440\u0438\u0433\u0438\u043D\u0430\u043B\u044C\u043D\u0430\u044F \u0441\u0442\u0440\u0430\u043D\u0438\u0446\u0430 Beetol Game",
    "Visual treatment, presets, Milady Maxxer settings, and handle lists.": "\u0412\u0438\u0437\u0443\u0430\u043B\u044C\u043D\u044B\u0439 \u0441\u0442\u0438\u043B\u044C, \u043F\u0440\u0435\u0441\u0435\u0442\u044B, \u043D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438 Milady Maxxer \u0438 \u0441\u043F\u0438\u0441\u043A\u0438 handles.",
    "Search appearance settings": "\u041F\u043E\u0438\u0441\u043A \u043D\u0430\u0441\u0442\u0440\u043E\u0435\u043A \u0432\u043D\u0435\u0448\u043D\u0435\u0433\u043E \u0432\u0438\u0434\u0430",
    "Search fonts, PFPs, RemiStats, Maxxer...": "\u0418\u0441\u043A\u0430\u0442\u044C \u0448\u0440\u0438\u0444\u0442\u044B, PFP, RemiStats, Maxxer...",
    "Visual presets": "\u0412\u0438\u0437\u0443\u0430\u043B\u044C\u043D\u044B\u0435 \u043F\u0440\u0435\u0441\u0435\u0442\u044B",
    "Presets": "\u041F\u0440\u0435\u0441\u0435\u0442\u044B",
    "Visual profile presets": "\u041F\u0440\u0435\u0441\u0435\u0442\u044B \u0432\u0438\u0437\u0443\u0430\u043B\u044C\u043D\u043E\u0433\u043E \u043F\u0440\u043E\u0444\u0438\u043B\u044F",
    "Remilia client": "Remilia-\u043A\u043B\u0438\u0435\u043D\u0442",
    "Medium": "\u0421\u0440\u0435\u0434\u043D\u0438\u0439",
    "X and Milady": "X \u0438 Milady",
    "Minimal": "\u041C\u0438\u043D\u0438\u043C\u0430\u043B\u044C\u043D\u044B\u0439",
    "Mostly X": "\u0412 \u043E\u0441\u043D\u043E\u0432\u043D\u043E\u043C X",
    "Named theme": "\u0418\u043C\u0435\u043D\u043D\u0430\u044F \u0442\u0435\u043C\u0430",
    "Custom visual theme": "\u041A\u0430\u0441\u0442\u043E\u043C\u043D\u0430\u044F \u0432\u0438\u0437\u0443\u0430\u043B\u044C\u043D\u0430\u044F \u0442\u0435\u043C\u0430",
    "Custom Theme": "\u041A\u0430\u0441\u0442\u043E\u043C\u043D\u0430\u044F \u0442\u0435\u043C\u0430",
    "Saved theme": "\u0421\u043E\u0445\u0440\u0430\u043D\u0435\u043D\u043D\u0430\u044F \u0442\u0435\u043C\u0430",
    "Theme Base": "\u041E\u0441\u043D\u043E\u0432\u0430 \u0442\u0435\u043C\u044B",
    "Theme name": "\u041D\u0430\u0437\u0432\u0430\u043D\u0438\u0435 \u0442\u0435\u043C\u044B",
    "My theme": "\u041C\u043E\u044F \u0442\u0435\u043C\u0430",
    "Base profile": "\u0411\u0430\u0437\u043E\u0432\u044B\u0439 \u043F\u0440\u043E\u0444\u0438\u043B\u044C",
    "Tweet font": "\u0428\u0440\u0438\u0444\u0442 \u0442\u0432\u0438\u0442\u043E\u0432",
    "X readable": "\u0427\u0438\u0442\u0430\u0435\u043C\u044B\u0439 X",
    "Chrome font": "\u0428\u0440\u0438\u0444\u0442 \u0438\u043D\u0442\u0435\u0440\u0444\u0435\u0439\u0441\u0430",
    "Layout and Shape": "\u0420\u0430\u0441\u043A\u043B\u0430\u0434\u043A\u0430 \u0438 \u0444\u043E\u0440\u043C\u0430",
    "PFP shape": "\u0424\u043E\u0440\u043C\u0430 PFP",
    "Rounded square": "\u0421\u043A\u0440\u0443\u0433\u043B\u0435\u043D\u043D\u044B\u0439 \u043A\u0432\u0430\u0434\u0440\u0430\u0442",
    "Square": "\u041A\u0432\u0430\u0434\u0440\u0430\u0442",
    "Circle": "\u041A\u0440\u0443\u0433",
    "Poke placement": "\u041F\u043E\u043B\u043E\u0436\u0435\u043D\u0438\u0435 poke",
    "Action row": "\u0421\u0442\u0440\u043E\u043A\u0430 \u0434\u0435\u0439\u0441\u0442\u0432\u0438\u0439",
    "Top metadata": "\u0412\u0435\u0440\u0445\u043D\u0438\u0435 \u043C\u0435\u0442\u0430\u0434\u0430\u043D\u043D\u044B\u0435",
    "App window style": "\u0421\u0442\u0438\u043B\u044C \u043E\u043A\u043E\u043D \u043F\u0440\u0438\u043B\u043E\u0436\u0435\u043D\u0438\u0439",
    "Classic bevel": "\u041A\u043B\u0430\u0441\u0441\u0438\u0447\u0435\u0441\u043A\u0438\u0439 bevel",
    "Max media height": "\u041C\u0430\u043A\u0441. \u0432\u044B\u0441\u043E\u0442\u0430 \u043C\u0435\u0434\u0438\u0430",
    "0 disables": "0 \u043E\u0442\u043A\u043B\u044E\u0447\u0430\u0435\u0442",
    "Green page fade": "\u0417\u0435\u043B\u0435\u043D\u044B\u0439 fade \u0441\u0442\u0440\u0430\u043D\u0438\u0446\u044B",
    "Fixed Remilia wash behind X.": "\u0424\u0438\u043A\u0441\u0438\u0440\u043E\u0432\u0430\u043D\u043D\u044B\u0439 Remilia wash \u043F\u043E\u0437\u0430\u0434\u0438 X.",
    "Square media": "\u041A\u0432\u0430\u0434\u0440\u0430\u0442\u043D\u044B\u0435 \u043C\u0435\u0434\u0438\u0430",
    "Remove rounding on images, videos, and quote cards.": "\u0423\u0431\u0438\u0440\u0430\u0442\u044C \u0441\u043A\u0440\u0443\u0433\u043B\u0435\u043D\u0438\u044F \u0443 \u0438\u0437\u043E\u0431\u0440\u0430\u0436\u0435\u043D\u0438\u0439, \u0432\u0438\u0434\u0435\u043E \u0438 \u043A\u0430\u0440\u0442\u043E\u0447\u0435\u043A \u0446\u0438\u0442\u0430\u0442.",
    "Quote/media gap": "\u041E\u0442\u0441\u0442\u0443\u043F \u0446\u0438\u0442\u0430\u0442\u044B/\u043C\u0435\u0434\u0438\u0430",
    "Keep whitespace between media and quoted posts.": "\u041E\u0441\u0442\u0430\u0432\u043B\u044F\u0442\u044C \u043F\u0440\u043E\u0441\u0442\u0440\u0430\u043D\u0441\u0442\u0432\u043E \u043C\u0435\u0436\u0434\u0443 \u043C\u0435\u0434\u0438\u0430 \u0438 \u0446\u0438\u0442\u0438\u0440\u0443\u0435\u043C\u044B\u043C\u0438 \u043F\u043E\u0441\u0442\u0430\u043C\u0438.",
    "App shadows": "\u0422\u0435\u043D\u0438 \u043F\u0440\u0438\u043B\u043E\u0436\u0435\u043D\u0438\u0439",
    "Show drop shadows under milXdy app windows.": "\u041F\u043E\u043A\u0430\u0437\u044B\u0432\u0430\u0442\u044C \u0442\u0435\u043D\u0438 \u043F\u043E\u0434 \u043E\u043A\u043D\u0430\u043C\u0438 \u043F\u0440\u0438\u043B\u043E\u0436\u0435\u043D\u0438\u0439 milXdy.",
    "Unread notification tint": "\u0422\u043E\u043D\u0438\u0440\u043E\u0432\u043A\u0430 \u043D\u0435\u043F\u0440\u043E\u0447\u0438\u0442\u0430\u043D\u043D\u044B\u0445 \u0443\u0432\u0435\u0434\u043E\u043C\u043B\u0435\u043D\u0438\u0439",
    "Use the active palette for new notifications.": "\u0418\u0441\u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u044C \u0430\u043A\u0442\u0438\u0432\u043D\u0443\u044E \u043F\u0430\u043B\u0438\u0442\u0440\u0443 \u0434\u043B\u044F \u043D\u043E\u0432\u044B\u0445 \u0443\u0432\u0435\u0434\u043E\u043C\u043B\u0435\u043D\u0438\u0439.",
    "PFP surfaces": "PFP-\u043F\u043E\u0432\u0435\u0440\u0445\u043D\u043E\u0441\u0442\u0438",
    "Feed PFPs": "PFP \u0432 \u043B\u0435\u043D\u0442\u0435",
    "Apply selected shape in timelines.": "\u041F\u0440\u0438\u043C\u0435\u043D\u044F\u0442\u044C \u0432\u044B\u0431\u0440\u0430\u043D\u043D\u0443\u044E \u0444\u043E\u0440\u043C\u0443 \u0432 \u043B\u0435\u043D\u0442\u0430\u0445.",
    "Notification PFPs": "PFP \u0432 \u0443\u0432\u0435\u0434\u043E\u043C\u043B\u0435\u043D\u0438\u044F\u0445",
    "Apply selected shape in notifications.": "\u041F\u0440\u0438\u043C\u0435\u043D\u044F\u0442\u044C \u0432\u044B\u0431\u0440\u0430\u043D\u043D\u0443\u044E \u0444\u043E\u0440\u043C\u0443 \u0432 \u0443\u0432\u0435\u0434\u043E\u043C\u043B\u0435\u043D\u0438\u044F\u0445.",
    "Chat PFPs": "PFP \u0432 \u0447\u0430\u0442\u0430\u0445",
    "Apply selected shape in X chat tabs.": "\u041F\u0440\u0438\u043C\u0435\u043D\u044F\u0442\u044C \u0432\u044B\u0431\u0440\u0430\u043D\u043D\u0443\u044E \u0444\u043E\u0440\u043C\u0443 \u0432\u043E \u0432\u043A\u043B\u0430\u0434\u043A\u0430\u0445 \u0447\u0430\u0442\u0430 X.",
    "Buttons and Sounds": "\u041A\u043D\u043E\u043F\u043A\u0438 \u0438 \u0437\u0432\u0443\u043A\u0438",
    "Clickly post button": "Clickly-\u043A\u043D\u043E\u043F\u043A\u0430 \u043F\u043E\u0441\u0442\u0430",
    "Use a depressed button state.": "\u0418\u0441\u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u044C \u0432\u0434\u0430\u0432\u043B\u0435\u043D\u043D\u043E\u0435 \u0441\u043E\u0441\u0442\u043E\u044F\u043D\u0438\u0435 \u043A\u043D\u043E\u043F\u043A\u0438.",
    "Sidebar bevel": "Bevel \u0441\u0430\u0439\u0434\u0431\u0430\u0440\u0430",
    "Give left navigation buttons a raised edge.": "\u0414\u043E\u0431\u0430\u0432\u043B\u044F\u0442\u044C \u0440\u0435\u043B\u044C\u0435\u0444\u043D\u044B\u0439 \u043A\u0440\u0430\u0439 \u043A\u043D\u043E\u043F\u043A\u0430\u043C \u043B\u0435\u0432\u043E\u0439 \u043D\u0430\u0432\u0438\u0433\u0430\u0446\u0438\u0438.",
    "Show-new-posts pill": "Pill \u043D\u043E\u0432\u044B\u0445 \u043F\u043E\u0441\u0442\u043E\u0432",
    "Style only the inner oval on feed refresh bars.": "\u0421\u0442\u0438\u043B\u0438\u0437\u043E\u0432\u0430\u0442\u044C \u0442\u043E\u043B\u044C\u043A\u043E \u0432\u043D\u0443\u0442\u0440\u0435\u043D\u043D\u0438\u0439 \u043E\u0432\u0430\u043B \u043D\u0430 \u043F\u043B\u0430\u0448\u043A\u0430\u0445 \u043E\u0431\u043D\u043E\u0432\u043B\u0435\u043D\u0438\u044F \u043B\u0435\u043D\u0442\u044B.",
    "PNG Exporter": "PNG-\u044D\u043A\u0441\u043F\u043E\u0440\u0442\u0435\u0440",
    "Border palette": "\u041F\u0430\u043B\u0438\u0442\u0440\u0430 \u0440\u0430\u043C\u043A\u0438",
    "Tweet images": "\u0418\u0437\u043E\u0431\u0440\u0430\u0436\u0435\u043D\u0438\u044F \u0442\u0432\u0438\u0442\u0430",
    "Include attached media in PNG exports.": "\u0412\u043A\u043B\u044E\u0447\u0430\u0442\u044C \u0432\u043B\u043E\u0436\u0435\u043D\u043D\u044B\u0435 \u043C\u0435\u0434\u0438\u0430 \u0432 PNG-\u044D\u043A\u0441\u043F\u043E\u0440\u0442.",
    "Quoted text": "\u0422\u0435\u043A\u0441\u0442 \u0446\u0438\u0442\u0430\u0442\u044B",
    "Include quoted post text when available.": "\u0412\u043A\u043B\u044E\u0447\u0430\u0442\u044C \u0442\u0435\u043A\u0441\u0442 \u0446\u0438\u0442\u0438\u0440\u0443\u0435\u043C\u043E\u0433\u043E \u043F\u043E\u0441\u0442\u0430, \u043A\u043E\u0433\u0434\u0430 \u043E\u043D \u0434\u043E\u0441\u0442\u0443\u043F\u0435\u043D.",
    "Quoted images": "\u0418\u0437\u043E\u0431\u0440\u0430\u0436\u0435\u043D\u0438\u044F \u0446\u0438\u0442\u0430\u0442\u044B",
    "Include quoted post media when available.": "\u0412\u043A\u043B\u044E\u0447\u0430\u0442\u044C \u043C\u0435\u0434\u0438\u0430 \u0446\u0438\u0442\u0438\u0440\u0443\u0435\u043C\u043E\u0433\u043E \u043F\u043E\u0441\u0442\u0430, \u043A\u043E\u0433\u0434\u0430 \u043E\u043D\u0438 \u0434\u043E\u0441\u0442\u0443\u043F\u043D\u044B.",
    "Shrink tall images": "\u0421\u0436\u0438\u043C\u0430\u0442\u044C \u0432\u044B\u0441\u043E\u043A\u0438\u0435 \u0438\u0437\u043E\u0431\u0440\u0430\u0436\u0435\u043D\u0438\u044F",
    "Keep vertical photos from occupying the full width.": "\u041D\u0435 \u0434\u0430\u0432\u0430\u0442\u044C \u0432\u0435\u0440\u0442\u0438\u043A\u0430\u043B\u044C\u043D\u044B\u043C \u0444\u043E\u0442\u043E \u0437\u0430\u043D\u0438\u043C\u0430\u0442\u044C \u0432\u0441\u044E \u0448\u0438\u0440\u0438\u043D\u0443.",
    "Date": "\u0414\u0430\u0442\u0430",
    "Show the tweet date instead of a link.": "\u041F\u043E\u043A\u0430\u0437\u044B\u0432\u0430\u0442\u044C \u0434\u0430\u0442\u0443 \u0442\u0432\u0438\u0442\u0430 \u0432\u043C\u0435\u0441\u0442\u043E \u0441\u0441\u044B\u043B\u043A\u0438.",
    "Beetle stats": "\u0421\u0442\u0430\u0442\u044B Beetle",
    "Include beetles and social credit when RemiStats has them.": "\u0412\u043A\u043B\u044E\u0447\u0430\u0442\u044C beetles \u0438 social credit, \u043A\u043E\u0433\u0434\u0430 \u043E\u043D\u0438 \u0435\u0441\u0442\u044C \u0432 RemiStats.",
    "Border": "\u0420\u0430\u043C\u043A\u0430",
    "Draw the frame around the exported PNG card and media.": "\u0420\u0438\u0441\u043E\u0432\u0430\u0442\u044C \u0440\u0430\u043C\u043A\u0443 \u0432\u043E\u043A\u0440\u0443\u0433 \u044D\u043A\u0441\u043F\u043E\u0440\u0442\u0438\u0440\u0443\u0435\u043C\u043E\u0439 PNG-\u043A\u0430\u0440\u0442\u043E\u0447\u043A\u0438 \u0438 \u043C\u0435\u0434\u0438\u0430.",
    "RemiNet Surfaces": "\u041F\u043E\u0432\u0435\u0440\u0445\u043D\u043E\u0441\u0442\u0438 RemiNet",
    "RemiStats backing box": "\u0424\u043E\u043D-\u0431\u043E\u043A\u0441 RemiStats",
    "Put a grey frame behind stats and poke controls.": "\u0414\u043E\u0431\u0430\u0432\u043B\u044F\u0442\u044C \u0441\u0435\u0440\u0443\u044E \u0440\u0430\u043C\u043A\u0443 \u0437\u0430 stats \u0438 poke-\u043A\u043E\u043D\u0442\u0440\u043E\u043B\u0430\u043C\u0438.",
    "Gold poke alerts": "\u0417\u043E\u043B\u043E\u0442\u044B\u0435 poke-\u0443\u0432\u0435\u0434\u043E\u043C\u043B\u0435\u043D\u0438\u044F",
    'Show incoming "poked you!" flags with a shiny gold finish.': '\u041F\u043E\u043A\u0430\u0437\u044B\u0432\u0430\u0442\u044C \u0432\u0445\u043E\u0434\u044F\u0449\u0438\u0435 "poked you!" \u0444\u043B\u0430\u0433\u0438 \u0441 \u0431\u043B\u0435\u0441\u0442\u044F\u0449\u0435\u0439 \u0437\u043E\u043B\u043E\u0442\u043E\u0439 \u043E\u0442\u0434\u0435\u043B\u043A\u043E\u0439.',
    "RemiNet chat overlay": "\u041E\u0432\u0435\u0440\u043B\u0435\u0439 \u0447\u0430\u0442\u0430 RemiNet",
    "Mount global chat in X's right sidebar.": "\u041C\u043E\u043D\u0442\u0438\u0440\u043E\u0432\u0430\u0442\u044C \u0433\u043B\u043E\u0431\u0430\u043B\u044C\u043D\u044B\u0439 \u0447\u0430\u0442 \u0432 \u043F\u0440\u0430\u0432\u043E\u043C \u0441\u0430\u0439\u0434\u0431\u0430\u0440\u0435 X.",
    "Maxxer Visuals": "\u0412\u0438\u0437\u0443\u0430\u043B Maxxer",
    "Maxxer intensity": "\u0418\u043D\u0442\u0435\u043D\u0441\u0438\u0432\u043D\u043E\u0441\u0442\u044C Maxxer",
    "Subtle": "\u041C\u044F\u0433\u043A\u0430\u044F",
    "Marked rows": "\u041E\u0442\u043C\u0435\u0447\u0435\u043D\u043D\u044B\u0435 \u0441\u0442\u0440\u043E\u043A\u0438",
    "Raised cards": "\u041F\u0440\u0438\u043F\u043E\u0434\u043D\u044F\u0442\u044B\u0435 \u043A\u0430\u0440\u0442\u043E\u0447\u043A\u0438",
    "Maxxer barriers": "\u0420\u0430\u0437\u0434\u0435\u043B\u0438\u0442\u0435\u043B\u0438 Maxxer",
    "Beveled": "Beveled",
    "Disable Maxxer entirely": "\u041F\u043E\u043B\u043D\u043E\u0441\u0442\u044C\u044E \u043E\u0442\u043A\u043B\u044E\u0447\u0438\u0442\u044C Maxxer",
    "Stop Maxxer scanning, badges, sounds, and visual effects on X.": "\u041E\u0441\u0442\u0430\u043D\u043E\u0432\u0438\u0442\u044C \u0441\u043A\u0430\u043D\u0438\u0440\u043E\u0432\u0430\u043D\u0438\u0435 Maxxer, \u0431\u0435\u0439\u0434\u0436\u0438, \u0437\u0432\u0443\u043A\u0438 \u0438 \u0432\u0438\u0437\u0443\u0430\u043B\u044C\u043D\u044B\u0435 \u044D\u0444\u0444\u0435\u043A\u0442\u044B \u0432 X.",
    "Disable self tracking": "\u041E\u0442\u043A\u043B\u044E\u0447\u0438\u0442\u044C \u043E\u0442\u0441\u043B\u0435\u0436\u0438\u0432\u0430\u043D\u0438\u0435 \u0441\u0435\u0431\u044F",
    "Style your own Milady posts without level tracking.": "\u0421\u0442\u0438\u043B\u0438\u0437\u043E\u0432\u0430\u0442\u044C \u0441\u0432\u043E\u0438 Milady-\u043F\u043E\u0441\u0442\u044B \u0431\u0435\u0437 \u0442\u0440\u0435\u043A\u0438\u043D\u0433\u0430 \u0443\u0440\u043E\u0432\u043D\u044F.",
    "Maxxer shimmer": "\u0428\u0438\u043C\u043C\u0435\u0440 Maxxer",
    "Animate the Milady sheen.": "\u0410\u043D\u0438\u043C\u0438\u0440\u043E\u0432\u0430\u0442\u044C Milady-\u0431\u043B\u0435\u0441\u043A.",
    "RemiStats appearance": "\u0412\u043D\u0435\u0448\u043D\u0438\u0439 \u0432\u0438\u0434 RemiStats",
    "RemiStats and Poke": "RemiStats \u0438 Poke",
    "Show metric icons": "\u041F\u043E\u043A\u0430\u0437\u044B\u0432\u0430\u0442\u044C \u0438\u043A\u043E\u043D\u043A\u0438 \u043C\u0435\u0442\u0440\u0438\u043A",
    "Display icon buttons and badge metric icons.": "\u041F\u043E\u043A\u0430\u0437\u044B\u0432\u0430\u0442\u044C \u043A\u043D\u043E\u043F\u043A\u0438-\u0438\u043A\u043E\u043D\u043A\u0438 \u0438 \u0438\u043A\u043E\u043D\u043A\u0438 \u043C\u0435\u0442\u0440\u0438\u043A \u0431\u0435\u0439\u0434\u0436\u0430.",
    "Score group": "\u0413\u0440\u0443\u043F\u043F\u0430 score",
    "Show the star score metric.": "\u041F\u043E\u043A\u0430\u0437\u044B\u0432\u0430\u0442\u044C \u043C\u0435\u0442\u0440\u0438\u043A\u0443 star score.",
    "Beetle group": "\u0413\u0440\u0443\u043F\u043F\u0430 beetle",
    "Show the beetle count metric.": "\u041F\u043E\u043A\u0430\u0437\u044B\u0432\u0430\u0442\u044C \u043C\u0435\u0442\u0440\u0438\u043A\u0443 \u043A\u043E\u043B\u0438\u0447\u0435\u0441\u0442\u0432\u0430 beetle.",
    "Poke action": "Poke-\u0434\u0435\u0439\u0441\u0442\u0432\u0438\u0435",
    "Show the remilia.net poke button.": "\u041F\u043E\u043A\u0430\u0437\u044B\u0432\u0430\u0442\u044C \u043A\u043D\u043E\u043F\u043A\u0443 poke \u0441 remilia.net.",
    "Milady Maxxer display": "\u041E\u0442\u043E\u0431\u0440\u0430\u0436\u0435\u043D\u0438\u0435 Milady Maxxer",
    "Maxxer Behavior": "\u041F\u043E\u0432\u0435\u0434\u0435\u043D\u0438\u0435 Maxxer",
    "Milady Maxxer mode": "\u0420\u0435\u0436\u0438\u043C Milady Maxxer",
    "Milady effects": "Milady-\u044D\u0444\u0444\u0435\u043A\u0442\u044B",
    "Debug view": "Debug-\u0432\u0438\u0434",
    "Level badge": "\u0411\u0435\u0439\u0434\u0436 \u0443\u0440\u043E\u0432\u043D\u044F",
    "Show each account's Milady Maxxer level badge.": "\u041F\u043E\u043A\u0430\u0437\u044B\u0432\u0430\u0442\u044C \u0431\u0435\u0439\u0434\u0436 \u0443\u0440\u043E\u0432\u043D\u044F Milady Maxxer \u0443 \u043A\u0430\u0436\u0434\u043E\u0433\u043E \u0430\u043A\u043A\u0430\u0443\u043D\u0442\u0430.",
    "Include RemiStats beetle users": "\u0412\u043A\u043B\u044E\u0447\u0430\u0442\u044C \u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u0435\u0439 \u0441 beetle \u0438\u0437 RemiStats",
    "Treat users with beetle stats as Milady Maxxer candidates.": "\u0421\u0447\u0438\u0442\u0430\u0442\u044C \u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u0435\u0439 \u0441 beetle-\u0441\u0442\u0430\u0442\u0430\u043C\u0438 \u043A\u0430\u043D\u0434\u0438\u0434\u0430\u0442\u0430\u043C\u0438 Milady Maxxer.",
    "Milady/beetle stats only": "\u0422\u043E\u043B\u044C\u043A\u043E Milady/beetle stats",
    "Hide timeline posts unless the author is detected as Milady or has RemiStats beetles.": "\u0421\u043A\u0440\u044B\u0432\u0430\u0442\u044C \u043F\u043E\u0441\u0442\u044B \u043B\u0435\u043D\u0442\u044B, \u0435\u0441\u043B\u0438 \u0430\u0432\u0442\u043E\u0440 \u043D\u0435 \u0440\u0430\u0441\u043F\u043E\u0437\u043D\u0430\u043D \u043A\u0430\u043A Milady \u0438 \u043D\u0435 \u0438\u043C\u0435\u0435\u0442 RemiStats beetles.",
    "Profile card style": "\u0421\u0442\u0438\u043B\u044C \u043A\u0430\u0440\u0442\u043E\u0447\u043A\u0438 \u043F\u0440\u043E\u0444\u0438\u043B\u044F",
    "Full treatment": "\u041F\u043E\u043B\u043D\u0430\u044F \u043E\u0431\u0440\u0430\u0431\u043E\u0442\u043A\u0430",
    "Hide premium layer": "\u0421\u043A\u0440\u044B\u0442\u044C premium-\u0441\u043B\u043E\u0439",
    "Silver only": "\u0422\u043E\u043B\u044C\u043A\u043E silver",
    "Milady Maxxer handle lists": "\u0421\u043F\u0438\u0441\u043A\u0438 handles Milady Maxxer",
    "Handle Lists": "\u0421\u043F\u0438\u0441\u043A\u0438 handles",
    "Always-allowed handles": "\u0412\u0441\u0435\u0433\u0434\u0430 \u0440\u0430\u0437\u0440\u0435\u0448\u0435\u043D\u043D\u044B\u0435 handles",
    "Manual Milady handles": "\u0420\u0443\u0447\u043D\u043E\u0439 \u0441\u043F\u0438\u0441\u043E\u043A Milady handles",
    "one handle per line": "\u043E\u0434\u0438\u043D handle \u043D\u0430 \u0441\u0442\u0440\u043E\u043A\u0443",
    "External Milady Maxxer resources": "\u0412\u043D\u0435\u0448\u043D\u0438\u0435 \u0440\u0435\u0441\u0443\u0440\u0441\u044B Milady Maxxer",
    "Original Miladymaxxer repository": "\u041E\u0440\u0438\u0433\u0438\u043D\u0430\u043B\u044C\u043D\u044B\u0439 \u0440\u0435\u043F\u043E\u0437\u0438\u0442\u043E\u0440\u0438\u0439 Miladymaxxer",
    "Full appearance warning": "\u041F\u0440\u0435\u0434\u0443\u043F\u0440\u0435\u0436\u0434\u0435\u043D\u0438\u0435 \u043E Full Appearance",
    "WARNING:": "\u0412\u041D\u0418\u041C\u0410\u041D\u0418\u0415:",
    "milXdy is in beta. The Full appearance settings are unstable and very laggy. Use with caution.": "milXdy \u0432 \u0431\u0435\u0442\u0435. \u041D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438 Full appearance \u043D\u0435\u0441\u0442\u0430\u0431\u0438\u043B\u044C\u043D\u044B \u0438 \u043C\u043E\u0433\u0443\u0442 \u0441\u0438\u043B\u044C\u043D\u043E \u043B\u0430\u0433\u0430\u0442\u044C. \u0418\u0441\u043F\u043E\u043B\u044C\u0437\u0443\u0439\u0442\u0435 \u043E\u0441\u0442\u043E\u0440\u043E\u0436\u043D\u043E.",
    "I have infinite RAM": "\u0423 \u043C\u0435\u043D\u044F \u0431\u0435\u0441\u043A\u043E\u043D\u0435\u0447\u043D\u0430\u044F RAM",
    "im scared": "\u043C\u043D\u0435 \u0441\u0442\u0440\u0430\u0448\u043D\u043E",
    "Finish RemiliaNET sign-in, then retry the session.": "\u0417\u0430\u0432\u0435\u0440\u0448\u0438\u0442\u0435 \u0432\u0445\u043E\u0434 \u0432 RemiliaNET, \u0437\u0430\u0442\u0435\u043C \u043F\u0440\u043E\u0432\u0435\u0440\u044C\u0442\u0435 \u0441\u0435\u0441\u0441\u0438\u044E \u0441\u043D\u043E\u0432\u0430.",
    "Full setup canceled.": "\u041F\u043E\u043B\u043D\u0430\u044F \u043D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0430 \u043E\u0442\u043C\u0435\u043D\u0435\u043D\u0430.",
    "Applying full setup...": "\u041F\u0440\u0438\u043C\u0435\u043D\u044F\u0435\u043C \u043F\u043E\u043B\u043D\u0443\u044E \u043D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0443...",
    "Full suite is on. Runtime performance stayed unchanged.": "\u041F\u043E\u043B\u043D\u044B\u0439 \u043D\u0430\u0431\u043E\u0440 \u0432\u043A\u043B\u044E\u0447\u0435\u043D. \u041F\u0440\u043E\u0438\u0437\u0432\u043E\u0434\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0441\u0442\u044C runtime \u043D\u0435 \u043C\u0435\u043D\u044F\u043B\u0430\u0441\u044C.",
    "X is ready. The enabled rail apps will mount on refresh.": "X \u0433\u043E\u0442\u043E\u0432. \u0412\u043A\u043B\u044E\u0447\u0435\u043D\u043D\u044B\u0435 rail apps \u0441\u043C\u043E\u043D\u0442\u0438\u0440\u0443\u044E\u0442\u0441\u044F \u043F\u043E\u0441\u043B\u0435 \u043E\u0431\u043D\u043E\u0432\u043B\u0435\u043D\u0438\u044F.",
    "RemiStats icons are disabled": "\u0418\u043A\u043E\u043D\u043A\u0438 RemiStats \u043E\u0442\u043A\u043B\u044E\u0447\u0435\u043D\u044B",
    "Unavailable": "\u041D\u0435\u0434\u043E\u0441\u0442\u0443\u043F\u043D\u043E",
    "Full appearance canceled.": "Full appearance \u043E\u0442\u043C\u0435\u043D\u0435\u043D.",
    "Saved Maxxer setting.": "\u041D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0430 Maxxer \u0441\u043E\u0445\u0440\u0430\u043D\u0435\u043D\u0430.",
    "Applied visual theme.": "\u0412\u0438\u0437\u0443\u0430\u043B\u044C\u043D\u0430\u044F \u0442\u0435\u043C\u0430 \u043F\u0440\u0438\u043C\u0435\u043D\u0435\u043D\u0430.",
    "Paste milXdy appearance string": "\u0412\u0441\u0442\u0430\u0432\u044C\u0442\u0435 \u0441\u0442\u0440\u043E\u043A\u0443 \u0432\u043D\u0435\u0448\u043D\u0435\u0433\u043E \u0432\u0438\u0434\u0430 milXdy",
    "Select a saved custom theme to delete": "\u0412\u044B\u0431\u0435\u0440\u0438\u0442\u0435 \u0441\u043E\u0445\u0440\u0430\u043D\u0435\u043D\u043D\u0443\u044E \u043A\u0430\u0441\u0442\u043E\u043C\u043D\u0443\u044E \u0442\u0435\u043C\u0443 \u0434\u043B\u044F \u0443\u0434\u0430\u043B\u0435\u043D\u0438\u044F",
    "Delete selected custom theme": "\u0423\u0434\u0430\u043B\u0438\u0442\u044C \u0432\u044B\u0431\u0440\u0430\u043D\u043D\u0443\u044E \u043A\u0430\u0441\u0442\u043E\u043C\u043D\u0443\u044E \u0442\u0435\u043C\u0443",
    "Select a saved custom theme to delete.": "\u0412\u044B\u0431\u0435\u0440\u0438\u0442\u0435 \u0441\u043E\u0445\u0440\u0430\u043D\u0435\u043D\u043D\u0443\u044E \u043A\u0430\u0441\u0442\u043E\u043C\u043D\u0443\u044E \u0442\u0435\u043C\u0443 \u0434\u043B\u044F \u0443\u0434\u0430\u043B\u0435\u043D\u0438\u044F.",
    "Theme was already removed.": "\u0422\u0435\u043C\u0430 \u0443\u0436\u0435 \u0443\u0434\u0430\u043B\u0435\u043D\u0430.",
    "Exported theme file.": "\u0424\u0430\u0439\u043B \u0442\u0435\u043C\u044B \u044D\u043A\u0441\u043F\u043E\u0440\u0442\u0438\u0440\u043E\u0432\u0430\u043D.",
    "Copied share string.": "Share-\u0441\u0442\u0440\u043E\u043A\u0430 \u0441\u043A\u043E\u043F\u0438\u0440\u043E\u0432\u0430\u043D\u0430.",
    "Imported share string. Apply or save it.": "Share-\u0441\u0442\u0440\u043E\u043A\u0430 \u0438\u043C\u043F\u043E\u0440\u0442\u0438\u0440\u043E\u0432\u0430\u043D\u0430. \u041F\u0440\u0438\u043C\u0435\u043D\u0438\u0442\u0435 \u0438\u043B\u0438 \u0441\u043E\u0445\u0440\u0430\u043D\u0438\u0442\u0435 \u0435\u0451.",
    "Import failed. The share string is invalid.": "\u0418\u043C\u043F\u043E\u0440\u0442 \u043D\u0435 \u0443\u0434\u0430\u043B\u0441\u044F. Share-\u0441\u0442\u0440\u043E\u043A\u0430 \u043D\u0435\u043A\u043E\u0440\u0440\u0435\u043A\u0442\u043D\u0430.",
    "Imported theme. Apply or save it.": "\u0422\u0435\u043C\u0430 \u0438\u043C\u043F\u043E\u0440\u0442\u0438\u0440\u043E\u0432\u0430\u043D\u0430. \u041F\u0440\u0438\u043C\u0435\u043D\u0438\u0442\u0435 \u0438\u043B\u0438 \u0441\u043E\u0445\u0440\u0430\u043D\u0438\u0442\u0435 \u0435\u0451.",
    "Import failed. Use a milXdy visual theme JSON file.": "\u0418\u043C\u043F\u043E\u0440\u0442 \u043D\u0435 \u0443\u0434\u0430\u043B\u0441\u044F. \u0418\u0441\u043F\u043E\u043B\u044C\u0437\u0443\u0439\u0442\u0435 JSON-\u0444\u0430\u0439\u043B \u0432\u0438\u0437\u0443\u0430\u043B\u044C\u043D\u043E\u0439 \u0442\u0435\u043C\u044B milXdy.",
    "No maximum": "\u0411\u0435\u0437 \u043C\u0430\u043A\u0441\u0438\u043C\u0443\u043C\u0430",
    "No release download is available yet. Try refresh first.": "\u0421\u0441\u044B\u043B\u043A\u0430 \u043D\u0430 \u0441\u043A\u0430\u0447\u0438\u0432\u0430\u043D\u0438\u0435 \u0440\u0435\u043B\u0438\u0437\u0430 \u043F\u043E\u043A\u0430 \u043D\u0435\u0434\u043E\u0441\u0442\u0443\u043F\u043D\u0430. \u0421\u043D\u0430\u0447\u0430\u043B\u0430 \u043F\u043E\u043F\u0440\u043E\u0431\u0443\u0439\u0442\u0435 \u043E\u0431\u043D\u043E\u0432\u0438\u0442\u044C.",
    "a release zip": "release zip",
    "Opened the release page.": "\u041E\u0442\u043A\u0440\u044B\u0442\u0430 \u0441\u0442\u0440\u0430\u043D\u0438\u0446\u0430 \u0440\u0435\u043B\u0438\u0437\u0430.",
    "Update steps copied. Replace files in the same folder before using Reload.": "\u0428\u0430\u0433\u0438 \u043E\u0431\u043D\u043E\u0432\u043B\u0435\u043D\u0438\u044F \u0441\u043A\u043E\u043F\u0438\u0440\u043E\u0432\u0430\u043D\u044B. \u0417\u0430\u043C\u0435\u043D\u0438\u0442\u0435 \u0444\u0430\u0439\u043B\u044B \u0432 \u0442\u043E\u0439 \u0436\u0435 \u043F\u0430\u043F\u043A\u0435 \u043F\u0435\u0440\u0435\u0434 Reload.",
    "Copy failed. Use the README update steps.": "\u041A\u043E\u043F\u0438\u0440\u043E\u0432\u0430\u043D\u0438\u0435 \u043D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C. \u0418\u0441\u043F\u043E\u043B\u044C\u0437\u0443\u0439\u0442\u0435 \u0448\u0430\u0433\u0438 \u043E\u0431\u043D\u043E\u0432\u043B\u0435\u043D\u0438\u044F \u0438\u0437 README.",
    "Choose an LLM first.": "\u0421\u043D\u0430\u0447\u0430\u043B\u0430 \u0432\u044B\u0431\u0435\u0440\u0438\u0442\u0435 LLM.",
    "Copy failed. Copy Steps first, then open your LLM manually.": "\u041A\u043E\u043F\u0438\u0440\u043E\u0432\u0430\u043D\u0438\u0435 \u043D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C. \u0421\u043D\u0430\u0447\u0430\u043B\u0430 \u0441\u043A\u043E\u043F\u0438\u0440\u0443\u0439\u0442\u0435 Steps, \u0437\u0430\u0442\u0435\u043C \u043E\u0442\u043A\u0440\u043E\u0439\u0442\u0435 LLM \u0432\u0440\u0443\u0447\u043D\u0443\u044E.",
    "Custom LLM URL was not set.": "URL \u043A\u0430\u0441\u0442\u043E\u043C\u043D\u043E\u0439 LLM \u043D\u0435 \u0437\u0430\u0434\u0430\u043D.",
    "LLM prompt copied. Paste it into the opened chat if the site does not accept prefilled text.": "LLM prompt \u0441\u043A\u043E\u043F\u0438\u0440\u043E\u0432\u0430\u043D. \u0412\u0441\u0442\u0430\u0432\u044C\u0442\u0435 \u0435\u0433\u043E \u0432 \u043E\u0442\u043A\u0440\u044B\u0442\u044B\u0439 \u0447\u0430\u0442, \u0435\u0441\u043B\u0438 \u0441\u0430\u0439\u0442 \u043D\u0435 \u043F\u0440\u0438\u043D\u0438\u043C\u0430\u0435\u0442 \u0437\u0430\u0440\u0430\u043D\u0435\u0435 \u0437\u0430\u043F\u043E\u043B\u043D\u0435\u043D\u043D\u044B\u0439 \u0442\u0435\u043A\u0441\u0442.",
    "Reloading extension. Refresh X/Twitter tabs after it comes back.": "\u041F\u0435\u0440\u0435\u0437\u0430\u0433\u0440\u0443\u0436\u0430\u0435\u043C \u0440\u0430\u0441\u0448\u0438\u0440\u0435\u043D\u0438\u0435. \u041E\u0431\u043D\u043E\u0432\u0438\u0442\u0435 \u0432\u043A\u043B\u0430\u0434\u043A\u0438 X/Twitter \u043F\u043E\u0441\u043B\u0435 \u0435\u0433\u043E \u0432\u043E\u0437\u0432\u0440\u0430\u0442\u0430.",
    "Checking for updates...": "\u041F\u0440\u043E\u0432\u0435\u0440\u044F\u0435\u043C \u043E\u0431\u043D\u043E\u0432\u043B\u0435\u043D\u0438\u044F...",
    "this build's profile archive": "\u0430\u0440\u0445\u0438\u0432 \u043F\u0440\u043E\u0444\u0438\u043B\u044F \u044D\u0442\u043E\u0439 \u0441\u0431\u043E\u0440\u043A\u0438",
    "Update check failed": "\u041F\u0440\u043E\u0432\u0435\u0440\u043A\u0430 \u043E\u0431\u043D\u043E\u0432\u043B\u0435\u043D\u0438\u0439 \u043D\u0435 \u0443\u0434\u0430\u043B\u0430\u0441\u044C",
    "milXdy is up to date": "milXdy \u043E\u0431\u043D\u043E\u0432\u043B\u0435\u043D",
    "Custom LLM chat URL": "URL \u043A\u0430\u0441\u0442\u043E\u043C\u043D\u043E\u0433\u043E LLM-\u0447\u0430\u0442\u0430",
    "recently": "\u043D\u0435\u0434\u0430\u0432\u043D\u043E",
    "Switch to the X/Twitter tab you want to measure, then start the benchmark.": "\u041F\u0435\u0440\u0435\u043A\u043B\u044E\u0447\u0438\u0442\u0435\u0441\u044C \u043D\u0430 \u0432\u043A\u043B\u0430\u0434\u043A\u0443 X/Twitter, \u043A\u043E\u0442\u043E\u0440\u0443\u044E \u0445\u043E\u0442\u0438\u0442\u0435 \u0438\u0437\u043C\u0435\u0440\u0438\u0442\u044C, \u0437\u0430\u0442\u0435\u043C \u0437\u0430\u043F\u0443\u0441\u0442\u0438\u0442\u0435 \u0431\u0435\u043D\u0447\u043C\u0430\u0440\u043A.",
    'Enable "Collect performance counters" above so results are saved for comparison.': '\u0412\u043A\u043B\u044E\u0447\u0438\u0442\u0435 \u0432\u044B\u0448\u0435 "Collect performance counters", \u0447\u0442\u043E\u0431\u044B \u0440\u0435\u0437\u0443\u043B\u044C\u0442\u0430\u0442\u044B \u0441\u043E\u0445\u0440\u0430\u043D\u044F\u043B\u0438\u0441\u044C \u0434\u043B\u044F \u0441\u0440\u0430\u0432\u043D\u0435\u043D\u0438\u044F.',
    "A benchmark is already running on that tab - wait for it to finish.": "\u041D\u0430 \u044D\u0442\u043E\u0439 \u0432\u043A\u043B\u0430\u0434\u043A\u0435 \u0443\u0436\u0435 \u0438\u0434\u0435\u0442 \u0431\u0435\u043D\u0447\u043C\u0430\u0440\u043A - \u0434\u043E\u0436\u0434\u0438\u0442\u0435\u0441\u044C \u0437\u0430\u0432\u0435\u0440\u0448\u0435\u043D\u0438\u044F.",
    "No frames were sampled. Keep the X tab focused and scroll during the run, then retry.": "\u041A\u0430\u0434\u0440\u044B \u043D\u0435 \u0431\u044B\u043B\u0438 \u0441\u043E\u0431\u0440\u0430\u043D\u044B. \u0414\u0435\u0440\u0436\u0438\u0442\u0435 \u0432\u043A\u043B\u0430\u0434\u043A\u0443 X \u0430\u043A\u0442\u0438\u0432\u043D\u043E\u0439 \u0438 \u0441\u043A\u0440\u043E\u043B\u043B\u044C\u0442\u0435 \u0432\u043E \u0432\u0440\u0435\u043C\u044F \u043F\u0440\u043E\u0433\u043E\u043D\u0430, \u0437\u0430\u0442\u0435\u043C \u043F\u043E\u0432\u0442\u043E\u0440\u0438\u0442\u0435.",
    "Could not reach the X tab - reload it so the latest extension is loaded, then retry.": "\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0434\u043E\u0441\u0442\u0443\u0447\u0430\u0442\u044C\u0441\u044F \u0434\u043E \u0432\u043A\u043B\u0430\u0434\u043A\u0438 X - \u043E\u0431\u043D\u043E\u0432\u0438\u0442\u0435 \u0435\u0451, \u0447\u0442\u043E\u0431\u044B \u0437\u0430\u0433\u0440\u0443\u0437\u0438\u043B\u0430\u0441\u044C \u043D\u043E\u0432\u0430\u044F \u0432\u0435\u0440\u0441\u0438\u044F \u0440\u0430\u0441\u0448\u0438\u0440\u0435\u043D\u0438\u044F, \u0437\u0430\u0442\u0435\u043C \u043F\u043E\u0432\u0442\u043E\u0440\u0438\u0442\u0435.",
    "Report copied to clipboard.": "\u041E\u0442\u0447\u0435\u0442 \u0441\u043A\u043E\u043F\u0438\u0440\u043E\u0432\u0430\u043D \u0432 \u0431\u0443\u0444\u0435\u0440.",
    "Copy failed. Select the report manually.": "\u041A\u043E\u043F\u0438\u0440\u043E\u0432\u0430\u043D\u0438\u0435 \u043D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C. \u0412\u044B\u0434\u0435\u043B\u0438\u0442\u0435 \u043E\u0442\u0447\u0435\u0442 \u0432\u0440\u0443\u0447\u043D\u0443\u044E.",
    "Avg FPS": "\u0421\u0440\u0435\u0434\u043D\u0438\u0439 FPS",
    "Worst frame gap": "\u0425\u0443\u0434\u0448\u0438\u0439 frame gap",
    "Frames >50ms": "\u041A\u0430\u0434\u0440\u044B >50\u043C\u0441",
    "Frames >100ms": "\u041A\u0430\u0434\u0440\u044B >100\u043C\u0441",
    "Long tasks": "Long tasks",
    "Worst long task": "\u0425\u0443\u0434\u0448\u0438\u0439 long task",
    "Max vs Moderate": "Max vs Moderate",
    "no worse than Moderate": "\u043D\u0435 \u0445\u0443\u0436\u0435 Moderate",
    "Copy failed. Disable LLM assisted to open a prefilled report instead.": "\u041A\u043E\u043F\u0438\u0440\u043E\u0432\u0430\u043D\u0438\u0435 \u043D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C. \u041E\u0442\u043A\u043B\u044E\u0447\u0438\u0442\u0435 LLM assisted, \u0447\u0442\u043E\u0431\u044B \u043E\u0442\u043A\u0440\u044B\u0442\u044C \u0437\u0430\u0440\u0430\u043D\u0435\u0435 \u0437\u0430\u043F\u043E\u043B\u043D\u0435\u043D\u043D\u044B\u0439 \u043E\u0442\u0447\u0435\u0442.",
    "Opened GitHub issue form.": "\u041E\u0442\u043A\u0440\u044B\u0442\u0430 \u0444\u043E\u0440\u043C\u0430 GitHub issue.",
    "Opened X reply composer.": "\u041E\u0442\u043A\u0440\u044B\u0442 \u043A\u043E\u043C\u043F\u043E\u0437\u0435\u0440 \u043E\u0442\u0432\u0435\u0442\u0430 X.",
    "LLM prompt copied": "LLM prompt \u0441\u043A\u043E\u043F\u0438\u0440\u043E\u0432\u0430\u043D",
    " via browser session": " \u0447\u0435\u0440\u0435\u0437 \u0431\u0440\u0430\u0443\u0437\u0435\u0440\u043D\u0443\u044E \u0441\u0435\u0441\u0441\u0438\u044E",
    "Not signed in": "\u0412\u0445\u043E\u0434 \u043D\u0435 \u0432\u044B\u043F\u043E\u043B\u043D\u0435\u043D",
    "Click Log in on RemiliaNET, finish the site login flow, then click Retry session.": "\u041D\u0430\u0436\u043C\u0438\u0442\u0435 Log in \u043D\u0430 RemiliaNET, \u0437\u0430\u0432\u0435\u0440\u0448\u0438\u0442\u0435 \u0432\u0445\u043E\u0434 \u043D\u0430 \u0441\u0430\u0439\u0442\u0435, \u0437\u0430\u0442\u0435\u043C \u043D\u0430\u0436\u043C\u0438\u0442\u0435 Retry session.",
    "Checking browser session...": "\u041F\u0440\u043E\u0432\u0435\u0440\u044F\u0435\u043C \u0431\u0440\u0430\u0443\u0437\u0435\u0440\u043D\u0443\u044E \u0441\u0435\u0441\u0441\u0438\u044E...",
    "Browser session detected.": "\u0411\u0440\u0430\u0443\u0437\u0435\u0440\u043D\u0430\u044F \u0441\u0435\u0441\u0441\u0438\u044F \u043D\u0430\u0439\u0434\u0435\u043D\u0430.",
    "No browser session detected. Complete RemiliaNET SSO first.": "\u0411\u0440\u0430\u0443\u0437\u0435\u0440\u043D\u0430\u044F \u0441\u0435\u0441\u0441\u0438\u044F \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D\u0430. \u0421\u043D\u0430\u0447\u0430\u043B\u0430 \u0437\u0430\u0432\u0435\u0440\u0448\u0438\u0442\u0435 RemiliaNET SSO.",
    "Disconnected from milXdy. Your RemiliaNET website session may still be active.": "\u041E\u0442\u043A\u043B\u044E\u0447\u0435\u043D\u043E \u043E\u0442 milXdy. \u0421\u0435\u0441\u0441\u0438\u044F \u0441\u0430\u0439\u0442\u0430 RemiliaNET \u043C\u043E\u0436\u0435\u0442 \u043E\u0441\u0442\u0430\u0442\u044C\u0441\u044F \u0430\u043A\u0442\u0438\u0432\u043D\u043E\u0439.",
    "unknown": "\u043D\u0435\u0438\u0437\u0432\u0435\u0441\u0442\u043D\u043E",
    "ok": "ok",
    "Root Visual Enhancements": "\u0411\u0430\u0437\u043E\u0432\u044B\u0435 \u0432\u0438\u0437\u0443\u0430\u043B\u044C\u043D\u044B\u0435 \u0443\u043B\u0443\u0447\u0448\u0435\u043D\u0438\u044F",
    "Adds lightweight X visual markers, notification state, sounds, and Tweet PNG actions.": "\u0414\u043E\u0431\u0430\u0432\u043B\u044F\u0435\u0442 \u043B\u0435\u0433\u043A\u0438\u0435 \u0432\u0438\u0437\u0443\u0430\u043B\u044C\u043D\u044B\u0435 \u043C\u0430\u0440\u043A\u0435\u0440\u044B X, \u0441\u043E\u0441\u0442\u043E\u044F\u043D\u0438\u0435 \u0443\u0432\u0435\u0434\u043E\u043C\u043B\u0435\u043D\u0438\u0439, \u0437\u0432\u0443\u043A\u0438 \u0438 \u0434\u0435\u0439\u0441\u0442\u0432\u0438\u044F Tweet PNG.",
    "Core X visual polish, notification state, sounds, and invoked Tweet PNG affordances.": "\u0411\u0430\u0437\u043E\u0432\u0430\u044F \u043F\u043E\u043B\u0438\u0440\u043E\u0432\u043A\u0430 \u0438\u043D\u0442\u0435\u0440\u0444\u0435\u0439\u0441\u0430 X, \u0441\u043E\u0441\u0442\u043E\u044F\u043D\u0438\u0435 \u0443\u0432\u0435\u0434\u043E\u043C\u043B\u0435\u043D\u0438\u0439, \u0437\u0432\u0443\u043A\u0438 \u0438 \u0434\u0435\u0439\u0441\u0442\u0432\u0438\u044F Tweet PNG \u043F\u043E \u0437\u0430\u043F\u0440\u043E\u0441\u0443.",
    "Reads current X page surfaces only.": "\u0427\u0438\u0442\u0430\u0435\u0442 \u0442\u043E\u043B\u044C\u043A\u043E \u043F\u043E\u0432\u0435\u0440\u0445\u043D\u043E\u0441\u0442\u0438 \u0442\u0435\u043A\u0443\u0449\u0435\u0439 \u0441\u0442\u0440\u0430\u043D\u0438\u0446\u044B X.",
    "Uses appearance profile and visual theme settings.": "\u0418\u0441\u043F\u043E\u043B\u044C\u0437\u0443\u0435\u0442 \u043F\u0440\u043E\u0444\u0438\u043B\u044C \u0432\u043D\u0435\u0448\u043D\u0435\u0433\u043E \u0432\u0438\u0434\u0430 \u0438 \u043D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438 \u0432\u0438\u0437\u0443\u0430\u043B\u044C\u043D\u043E\u0439 \u0442\u0435\u043C\u044B.",
    "Tweet PNG": "Tweet PNG",
    "Renders local PNG exports from X share actions when invoked by the user.": "\u0420\u0435\u043D\u0434\u0435\u0440\u0438\u0442 \u043B\u043E\u043A\u0430\u043B\u044C\u043D\u044B\u0439 PNG-\u044D\u043A\u0441\u043F\u043E\u0440\u0442 \u0438\u0437 \u0434\u0435\u0439\u0441\u0442\u0432\u0438\u0439 \u0448\u0430\u0440\u0438\u043D\u0433\u0430 X \u043F\u043E \u0437\u0430\u043F\u0440\u043E\u0441\u0443 \u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u044F.",
    "Export a reviewed local PNG from a post share action.": "\u042D\u043A\u0441\u043F\u043E\u0440\u0442\u0438\u0440\u043E\u0432\u0430\u0442\u044C \u043F\u0440\u043E\u0432\u0435\u0440\u0435\u043D\u043D\u044B\u0439 \u043B\u043E\u043A\u0430\u043B\u044C\u043D\u044B\u0439 PNG \u0438\u0437 \u0434\u0435\u0439\u0441\u0442\u0432\u0438\u044F \u0448\u0430\u0440\u0438\u043D\u0433\u0430 \u043F\u043E\u0441\u0442\u0430.",
    "Renders selected post content locally after user action.": "\u041B\u043E\u043A\u0430\u043B\u044C\u043D\u043E \u0440\u0435\u043D\u0434\u0435\u0440\u0438\u0442 \u0432\u044B\u0431\u0440\u0430\u043D\u043D\u044B\u0439 \u043A\u043E\u043D\u0442\u0435\u043D\u0442 \u043F\u043E\u0441\u0442\u0430 \u043F\u043E\u0441\u043B\u0435 \u0434\u0435\u0439\u0441\u0442\u0432\u0438\u044F \u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u044F.",
    "Uses appearance settings for export styling.": "\u0418\u0441\u043F\u043E\u043B\u044C\u0437\u0443\u0435\u0442 \u043D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438 \u0432\u043D\u0435\u0448\u043D\u0435\u0433\u043E \u0432\u0438\u0434\u0430 \u0434\u043B\u044F \u0441\u0442\u0438\u043B\u044F \u044D\u043A\u0441\u043F\u043E\u0440\u0442\u0430.",
    "Remilia Wiki Hyperlinks": "\u0413\u0438\u043F\u0435\u0440\u0441\u0441\u044B\u043B\u043A\u0438 Remilia Wiki",
    "Links Remilia ecosystem terms on X to local wiki previews.": "\u0421\u0432\u044F\u0437\u044B\u0432\u0430\u0435\u0442 \u0442\u0435\u0440\u043C\u0438\u043D\u044B \u044D\u043A\u043E\u0441\u0438\u0441\u0442\u0435\u043C\u044B Remilia \u0432 X \u0441 \u043B\u043E\u043A\u0430\u043B\u044C\u043D\u044B\u043C\u0438 wiki-\u043F\u0440\u0435\u0432\u044C\u044E.",
    "Link Remilia ecosystem terms on X to local wiki previews.": "\u0421\u0432\u044F\u0437\u044B\u0432\u0430\u0442\u044C \u0442\u0435\u0440\u043C\u0438\u043D\u044B \u044D\u043A\u043E\u0441\u0438\u0441\u0442\u0435\u043C\u044B Remilia \u0432 X \u0441 \u043B\u043E\u043A\u0430\u043B\u044C\u043D\u044B\u043C\u0438 wiki-\u043F\u0440\u0435\u0432\u044C\u044E.",
    "Scans visible post text for local term matches.": "\u0421\u043A\u0430\u043D\u0438\u0440\u0443\u0435\u0442 \u0432\u0438\u0434\u0438\u043C\u044B\u0439 \u0442\u0435\u043A\u0441\u0442 \u043F\u043E\u0441\u0442\u043E\u0432 \u043D\u0430 \u043B\u043E\u043A\u0430\u043B\u044C\u043D\u044B\u0435 \u0441\u043E\u0432\u043F\u0430\u0434\u0435\u043D\u0438\u044F \u0442\u0435\u0440\u043C\u0438\u043D\u043E\u0432.",
    "Stores wiki hyperlink settings, aliases, and deny terms.": "\u0425\u0440\u0430\u043D\u0438\u0442 \u043D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438 wiki-\u0441\u0441\u044B\u043B\u043E\u043A, \u0430\u043B\u0438\u0430\u0441\u044B \u0438 \u0437\u0430\u043F\u0440\u0435\u0449\u0435\u043D\u043D\u044B\u0435 \u0442\u0435\u0440\u043C\u0438\u043D\u044B.",
    "Remilia Wiki": "Remilia Wiki",
    "Opens Remilia Wiki pages in a docked sidebar surface.": "\u041E\u0442\u043A\u0440\u044B\u0432\u0430\u0435\u0442 \u0441\u0442\u0440\u0430\u043D\u0438\u0446\u044B Remilia Wiki \u0432 \u0437\u0430\u043A\u0440\u0435\u043F\u043B\u0435\u043D\u043D\u043E\u0439 \u0431\u043E\u043A\u043E\u0432\u043E\u0439 \u043F\u0430\u043D\u0435\u043B\u0438.",
    "Open Remilia Wiki from the shared side rail and route wiki links into a docked panel.": "\u041E\u0442\u043A\u0440\u044B\u0432\u0430\u0442\u044C Remilia Wiki \u0438\u0437 \u043E\u0431\u0449\u0435\u0433\u043E side rail \u0438 \u043D\u0430\u043F\u0440\u0430\u0432\u043B\u044F\u0442\u044C wiki-\u0441\u0441\u044B\u043B\u043A\u0438 \u0432 \u0437\u0430\u043A\u0440\u0435\u043F\u043B\u0435\u043D\u043D\u0443\u044E \u043F\u0430\u043D\u0435\u043B\u044C.",
    "Displays pages from wiki.remilia.org when opened by the user.": "\u041F\u043E\u043A\u0430\u0437\u044B\u0432\u0430\u0435\u0442 \u0441\u0442\u0440\u0430\u043D\u0438\u0446\u044B wiki.remilia.org, \u043A\u043E\u0433\u0434\u0430 \u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u044C \u0438\u0445 \u043E\u0442\u043A\u0440\u044B\u0432\u0430\u0435\u0442.",
    "Navigates only to validated Remilia Wiki URLs.": "\u041F\u0435\u0440\u0435\u0445\u043E\u0434\u0438\u0442 \u0442\u043E\u043B\u044C\u043A\u043E \u043F\u043E \u043F\u0440\u043E\u0432\u0435\u0440\u0435\u043D\u043D\u044B\u043C URL Remilia Wiki.",
    "Stores sidebar placement and the most recent wiki URL.": "\u0425\u0440\u0430\u043D\u0438\u0442 \u043F\u043E\u043B\u043E\u0436\u0435\u043D\u0438\u0435 \u0441\u0430\u0439\u0434\u0431\u0430\u0440\u0430 \u0438 \u043F\u043E\u0441\u043B\u0435\u0434\u043D\u0438\u0439 URL wiki.",
    "Post-reading": "\u041E\u0437\u0432\u0443\u0447\u043A\u0430 \u043F\u043E\u0441\u0442\u043E\u0432",
    "Reads posts aloud and adds a docked playback surface.": "\u0427\u0438\u0442\u0430\u0435\u0442 \u043F\u043E\u0441\u0442\u044B \u0432\u0441\u043B\u0443\u0445 \u0438 \u0434\u043E\u0431\u0430\u0432\u043B\u044F\u0435\u0442 \u0437\u0430\u043A\u0440\u0435\u043F\u043B\u0435\u043D\u043D\u0443\u044E \u043F\u0430\u043D\u0435\u043B\u044C \u0432\u043E\u0441\u043F\u0440\u043E\u0438\u0437\u0432\u0435\u0434\u0435\u043D\u0438\u044F.",
    "Read posts aloud from a docked playback surface.": "\u0427\u0438\u0442\u0430\u0442\u044C \u043F\u043E\u0441\u0442\u044B \u0432\u0441\u043B\u0443\u0445 \u0438\u0437 \u0437\u0430\u043A\u0440\u0435\u043F\u043B\u0435\u043D\u043D\u043E\u0439 \u043F\u0430\u043D\u0435\u043B\u0438 \u0432\u043E\u0441\u043F\u0440\u043E\u0438\u0437\u0432\u0435\u0434\u0435\u043D\u0438\u044F.",
    "OCR uses packaged local worker assets when image text is requested.": "OCR \u0438\u0441\u043F\u043E\u043B\u044C\u0437\u0443\u0435\u0442 \u043B\u043E\u043A\u0430\u043B\u044C\u043D\u044B\u0435 worker-\u0430\u0441\u0441\u0435\u0442\u044B \u0438\u0437 \u043F\u0430\u043A\u0435\u0442\u0430, \u043A\u043E\u0433\u0434\u0430 \u0437\u0430\u043F\u0440\u043E\u0448\u0435\u043D \u0442\u0435\u043A\u0441\u0442 \u0438\u0437\u043E\u0431\u0440\u0430\u0436\u0435\u043D\u0438\u0439.",
    "Reads selected post text, quote text, and optional image text locally.": "\u041B\u043E\u043A\u0430\u043B\u044C\u043D\u043E \u0447\u0438\u0442\u0430\u0435\u0442 \u0432\u044B\u0431\u0440\u0430\u043D\u043D\u044B\u0439 \u0442\u0435\u043A\u0441\u0442 \u043F\u043E\u0441\u0442\u0430, \u0442\u0435\u043A\u0441\u0442 \u0446\u0438\u0442\u0430\u0442\u044B \u0438 \u043E\u043F\u0446\u0438\u043E\u043D\u0430\u043B\u044C\u043D\u043E \u0442\u0435\u043A\u0441\u0442 \u0438\u0437\u043E\u0431\u0440\u0430\u0436\u0435\u043D\u0438\u044F.",
    "Stores playback, voice, and reader settings.": "\u0425\u0440\u0430\u043D\u0438\u0442 \u043D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438 \u0432\u043E\u0441\u043F\u0440\u043E\u0438\u0437\u0432\u0435\u0434\u0435\u043D\u0438\u044F, \u0433\u043E\u043B\u043E\u0441\u0430 \u0438 reader.",
    "Adds RemiStats profile and user metrics to X surfaces.": "\u0414\u043E\u0431\u0430\u0432\u043B\u044F\u0435\u0442 \u043C\u0435\u0442\u0440\u0438\u043A\u0438 \u043F\u0440\u043E\u0444\u0438\u043B\u0435\u0439 \u0438 \u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u0435\u0439 RemiStats \u043D\u0430 \u043F\u043E\u0432\u0435\u0440\u0445\u043D\u043E\u0441\u0442\u0438 X.",
    "Show RemiStats profile, post, and poke context on X.": "\u041F\u043E\u043A\u0430\u0437\u044B\u0432\u0430\u0442\u044C \u043A\u043E\u043D\u0442\u0435\u043A\u0441\u0442 \u043F\u0440\u043E\u0444\u0438\u043B\u044F, \u043F\u043E\u0441\u0442\u0430 \u0438 poke RemiStats \u0432 X.",
    "Fetches RemiStats and RemiliaNET profile data for visible handles.": "\u041F\u043E\u043B\u0443\u0447\u0430\u0435\u0442 \u0434\u0430\u043D\u043D\u044B\u0435 \u043F\u0440\u043E\u0444\u0438\u043B\u0435\u0439 RemiStats \u0438 RemiliaNET \u0434\u043B\u044F \u0432\u0438\u0434\u0438\u043C\u044B\u0445 handles.",
    "Sends X handles to the RemiStats API when badge data is needed and may resolve verified PFP owners through Ethereum RPC.": "\u041E\u0442\u043F\u0440\u0430\u0432\u043B\u044F\u0435\u0442 X handles \u0432 API RemiStats, \u043A\u043E\u0433\u0434\u0430 \u043D\u0443\u0436\u043D\u044B \u0434\u0430\u043D\u043D\u044B\u0435 \u0431\u0435\u0439\u0434\u0436\u0430, \u0438 \u043C\u043E\u0436\u0435\u0442 \u043E\u043F\u0440\u0435\u0434\u0435\u043B\u044F\u0442\u044C verified PFP \u0432\u043B\u0430\u0434\u0435\u043B\u044C\u0446\u0435\u0432 \u0447\u0435\u0440\u0435\u0437 Ethereum RPC.",
    "Stores badge, poke cooldown, and theme state.": "\u0425\u0440\u0430\u043D\u0438\u0442 \u0431\u0435\u0439\u0434\u0436\u0438, cooldown poke \u0438 \u0441\u043E\u0441\u0442\u043E\u044F\u043D\u0438\u0435 \u0442\u0435\u043C\u044B.",
    "Milady Maxxer": "Milady Maxxer",
    "Applies Max mode styling and optional Milady image detection.": "\u041F\u0440\u0438\u043C\u0435\u043D\u044F\u0435\u0442 \u0441\u0442\u0438\u043B\u044C Max mode \u0438 \u043E\u043F\u0446\u0438\u043E\u043D\u0430\u043B\u044C\u043D\u043E\u0435 \u0440\u0430\u0441\u043F\u043E\u0437\u043D\u0430\u0432\u0430\u043D\u0438\u0435 \u0438\u0437\u043E\u0431\u0440\u0430\u0436\u0435\u043D\u0438\u0439 Milady.",
    "Apply Max mode styling, collection detection, and the Maxxer side panel.": "\u041F\u0440\u0438\u043C\u0435\u043D\u044F\u0442\u044C \u0441\u0442\u0438\u043B\u044C Max mode, \u0440\u0430\u0441\u043F\u043E\u0437\u043D\u0430\u0432\u0430\u043D\u0438\u0435 \u043A\u043E\u043B\u043B\u0435\u043A\u0446\u0438\u0439 \u0438 \u0431\u043E\u043A\u043E\u0432\u0443\u044E \u043F\u0430\u043D\u0435\u043B\u044C Maxxer.",
    "Runs packaged ONNX model assets for optional image detection.": "\u0417\u0430\u043F\u0443\u0441\u043A\u0430\u0435\u0442 \u043F\u0430\u043A\u0435\u0442\u043D\u044B\u0435 ONNX-\u043C\u043E\u0434\u0435\u043B\u0438 \u0434\u043B\u044F \u043E\u043F\u0446\u0438\u043E\u043D\u0430\u043B\u044C\u043D\u043E\u0433\u043E \u0440\u0430\u0441\u043F\u043E\u0437\u043D\u0430\u0432\u0430\u043D\u0438\u044F \u0438\u0437\u043E\u0431\u0440\u0430\u0436\u0435\u043D\u0438\u0439.",
    "Processes visible profile/avatar/media images locally and may check cached Remilia identity, RemiStats beetle, and verified PFP owner context.": "\u041B\u043E\u043A\u0430\u043B\u044C\u043D\u043E \u043E\u0431\u0440\u0430\u0431\u0430\u0442\u044B\u0432\u0430\u0435\u0442 \u0432\u0438\u0434\u0438\u043C\u044B\u0435 \u0438\u0437\u043E\u0431\u0440\u0430\u0436\u0435\u043D\u0438\u044F \u043F\u0440\u043E\u0444\u0438\u043B\u0435\u0439, \u0430\u0432\u0430\u0442\u0430\u0440\u043E\u0432 \u0438 \u043C\u0435\u0434\u0438\u0430, \u0430 \u0442\u0430\u043A\u0436\u0435 \u043C\u043E\u0436\u0435\u0442 \u043F\u0440\u043E\u0432\u0435\u0440\u044F\u0442\u044C cached Remilia identity, RemiStats beetle \u0438 \u043A\u043E\u043D\u0442\u0435\u043A\u0441\u0442 verified PFP owner.",
    "Stores matched accounts, collected avatars, local player stats, and settings.": "\u0425\u0440\u0430\u043D\u0438\u0442 \u0441\u043E\u0432\u043F\u0430\u0432\u0448\u0438\u0435 \u0430\u043A\u043A\u0430\u0443\u043D\u0442\u044B, \u0441\u043E\u0431\u0440\u0430\u043D\u043D\u044B\u0435 \u0430\u0432\u0430\u0442\u0430\u0440\u044B, \u043B\u043E\u043A\u0430\u043B\u044C\u043D\u0443\u044E \u0441\u0442\u0430\u0442\u0438\u0441\u0442\u0438\u043A\u0443 \u0438\u0433\u0440\u043E\u043A\u0430 \u0438 \u043D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438.",
    "Beetol": "Beetol",
    "Adds the Beetol RemiStats game overlay.": "\u0414\u043E\u0431\u0430\u0432\u043B\u044F\u0435\u0442 \u0438\u0433\u0440\u043E\u0432\u043E\u0439 \u043E\u0432\u0435\u0440\u043B\u0435\u0439 Beetol RemiStats.",
    "Play the Beetol RemiStats game from the shared side rail.": "\u0418\u0433\u0440\u0430\u0442\u044C \u0432 Beetol RemiStats \u0438\u0437 \u043E\u0431\u0449\u0435\u0433\u043E side rail.",
    "Uses the browser RemiliaNET session for authenticated game actions.": "\u0418\u0441\u043F\u043E\u043B\u044C\u0437\u0443\u0435\u0442 \u0431\u0440\u0430\u0443\u0437\u0435\u0440\u043D\u0443\u044E \u0441\u0435\u0441\u0441\u0438\u044E RemiliaNET \u0434\u043B\u044F \u0430\u0432\u0442\u043E\u0440\u0438\u0437\u043E\u0432\u0430\u043D\u043D\u044B\u0445 \u0438\u0433\u0440\u043E\u0432\u044B\u0445 \u0434\u0435\u0439\u0441\u0442\u0432\u0438\u0439.",
    "Sends Beetol action requests to RemiliaNET after user interaction.": "\u041E\u0442\u043F\u0440\u0430\u0432\u043B\u044F\u0435\u0442 \u0437\u0430\u043F\u0440\u043E\u0441\u044B \u0434\u0435\u0439\u0441\u0442\u0432\u0438\u0439 Beetol \u0432 RemiliaNET \u043F\u043E\u0441\u043B\u0435 \u0434\u0435\u0439\u0441\u0442\u0432\u0438\u044F \u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u044F.",
    "Stores Beetol enablement, mode, color, and cooldown state.": "\u0425\u0440\u0430\u043D\u0438\u0442 \u0432\u043A\u043B\u044E\u0447\u0435\u043D\u0438\u0435 Beetol, \u0440\u0435\u0436\u0438\u043C, \u0446\u0432\u0435\u0442 \u0438 \u0441\u043E\u0441\u0442\u043E\u044F\u043D\u0438\u0435 cooldown.",
    "RemiNet Chat": "\u0427\u0430\u0442 RemiNet",
    "Provides a docked RemiliaNET chat client and X messages integration.": "\u0414\u043E\u0431\u0430\u0432\u043B\u044F\u0435\u0442 \u0437\u0430\u043A\u0440\u0435\u043F\u043B\u0435\u043D\u043D\u044B\u0439 \u043A\u043B\u0438\u0435\u043D\u0442 \u0447\u0430\u0442\u0430 RemiliaNET \u0438 \u0438\u043D\u0442\u0435\u0433\u0440\u0430\u0446\u0438\u044E \u0441 \u0441\u043E\u043E\u0431\u0449\u0435\u043D\u0438\u044F\u043C\u0438 X.",
    "Use RemiliaNET chat from the side rail and X messages routes.": "\u0418\u0441\u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u044C \u0447\u0430\u0442 RemiliaNET \u0438\u0437 side rail \u0438 \u043C\u0430\u0440\u0448\u0440\u0443\u0442\u043E\u0432 \u0441\u043E\u043E\u0431\u0449\u0435\u043D\u0438\u0439 X.",
    "Uses the browser RemiliaNET session and a background WebSocket port.": "\u0418\u0441\u043F\u043E\u043B\u044C\u0437\u0443\u0435\u0442 \u0431\u0440\u0430\u0443\u0437\u0435\u0440\u043D\u0443\u044E \u0441\u0435\u0441\u0441\u0438\u044E RemiliaNET \u0438 background WebSocket port.",
    "Sends chat reads, sends, reactions, media fetches, and profile lookups to RemiliaNET.": "\u041E\u0442\u043F\u0440\u0430\u0432\u043B\u044F\u0435\u0442 \u0447\u0442\u0435\u043D\u0438\u0435 \u0447\u0430\u0442\u0430, \u0441\u043E\u043E\u0431\u0449\u0435\u043D\u0438\u044F, \u0440\u0435\u0430\u043A\u0446\u0438\u0438, \u0437\u0430\u0433\u0440\u0443\u0437\u043A\u0443 \u043C\u0435\u0434\u0438\u0430 \u0438 lookup \u043F\u0440\u043E\u0444\u0438\u043B\u0435\u0439 \u0432 RemiliaNET.",
    "Stores chat enablement, profile cache, layout, and sound settings.": "\u0425\u0440\u0430\u043D\u0438\u0442 \u0432\u043A\u043B\u044E\u0447\u0435\u043D\u0438\u0435 \u0447\u0430\u0442\u0430, \u043A\u0435\u0448 \u043F\u0440\u043E\u0444\u0438\u043B\u0435\u0439, layout \u0438 \u043D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438 \u0437\u0432\u0443\u043A\u0430.",
    "Miladychan Portal": "\u041F\u043E\u0440\u0442\u0430\u043B Miladychan",
    "Browses public Miladychan boards and threads from the shared side rail.": "\u041F\u0440\u043E\u0441\u043C\u0430\u0442\u0440\u0438\u0432\u0430\u0435\u0442 \u043F\u0443\u0431\u043B\u0438\u0447\u043D\u044B\u0435 boards \u0438 threads Miladychan \u0438\u0437 \u043E\u0431\u0449\u0435\u0433\u043E side rail.",
    "Browse public Miladychan boards and threads from the shared side rail.": "\u041F\u0440\u043E\u0441\u043C\u0430\u0442\u0440\u0438\u0432\u0430\u0442\u044C \u043F\u0443\u0431\u043B\u0438\u0447\u043D\u044B\u0435 boards \u0438 threads Miladychan \u0438\u0437 \u043E\u0431\u0449\u0435\u0433\u043E side rail.",
    "Fetches public board and thread JSON when opened.": "\u041F\u043E\u043B\u0443\u0447\u0430\u0435\u0442 \u043F\u0443\u0431\u043B\u0438\u0447\u043D\u044B\u0439 JSON boards \u0438 threads \u043F\u0440\u0438 \u043E\u0442\u043A\u0440\u044B\u0442\u0438\u0438.",
    "Requests selected board and thread data from Miladychan.": "\u0417\u0430\u043F\u0440\u0430\u0448\u0438\u0432\u0430\u0435\u0442 \u0432\u044B\u0431\u0440\u0430\u043D\u043D\u044B\u0435 \u0434\u0430\u043D\u043D\u044B\u0435 board \u0438 thread \u0443 Miladychan.",
    "Stores panel layout and theme settings.": "\u0425\u0440\u0430\u043D\u0438\u0442 layout \u043F\u0430\u043D\u0435\u043B\u0438 \u0438 \u043D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438 \u0442\u0435\u043C\u044B.",
    "Music": "\u041C\u0443\u0437\u044B\u043A\u0430",
    "Indexes local music, enriches ISRCs, and manages playlists/radio.": "\u0418\u043D\u0434\u0435\u043A\u0441\u0438\u0440\u0443\u0435\u0442 \u043B\u043E\u043A\u0430\u043B\u044C\u043D\u0443\u044E \u043C\u0443\u0437\u044B\u043A\u0443, \u043E\u0431\u043E\u0433\u0430\u0449\u0430\u0435\u0442 ISRC \u0438 \u0443\u043F\u0440\u0430\u0432\u043B\u044F\u0435\u0442 \u043F\u043B\u0435\u0439\u043B\u0438\u0441\u0442\u0430\u043C\u0438/\u0440\u0430\u0434\u0438\u043E.",
    "Index local music, enrich ISRCs, and manage playlists and radio.": "\u0418\u043D\u0434\u0435\u043A\u0441\u0438\u0440\u043E\u0432\u0430\u0442\u044C \u043B\u043E\u043A\u0430\u043B\u044C\u043D\u0443\u044E \u043C\u0443\u0437\u044B\u043A\u0443, \u043E\u0431\u043E\u0433\u0430\u0449\u0430\u0442\u044C ISRC \u0438 \u0443\u043F\u0440\u0430\u0432\u043B\u044F\u0442\u044C \u043F\u043B\u0435\u0439\u043B\u0438\u0441\u0442\u0430\u043C\u0438 \u0438 \u0440\u0430\u0434\u0438\u043E.",
    "Requires user-selected local folder access for music indexing.": "\u0422\u0440\u0435\u0431\u0443\u0435\u0442 \u0432\u044B\u0431\u0440\u0430\u043D\u043D\u043E\u0433\u043E \u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u0435\u043C \u0434\u043E\u0441\u0442\u0443\u043F\u0430 \u043A \u043B\u043E\u043A\u0430\u043B\u044C\u043D\u043E\u0439 \u043F\u0430\u043F\u043A\u0435 \u0434\u043B\u044F \u0438\u043D\u0434\u0435\u043A\u0441\u0430\u0446\u0438\u0438 \u043C\u0443\u0437\u044B\u043A\u0438.",
    "Reads selected local audio files and may send fingerprints or metadata to enrichment services when configured.": "\u0427\u0438\u0442\u0430\u0435\u0442 \u0432\u044B\u0431\u0440\u0430\u043D\u043D\u044B\u0435 \u043B\u043E\u043A\u0430\u043B\u044C\u043D\u044B\u0435 \u0430\u0443\u0434\u0438\u043E\u0444\u0430\u0439\u043B\u044B \u0438 \u043C\u043E\u0436\u0435\u0442 \u043E\u0442\u043F\u0440\u0430\u0432\u043B\u044F\u0442\u044C fingerprints \u0438\u043B\u0438 metadata \u0432 \u0441\u0435\u0440\u0432\u0438\u0441\u044B \u043E\u0431\u043E\u0433\u0430\u0449\u0435\u043D\u0438\u044F, \u0435\u0441\u043B\u0438 \u044D\u0442\u043E \u043D\u0430\u0441\u0442\u0440\u043E\u0435\u043D\u043E.",
    "Stores music library metadata, playlists, layout, volume, and enrichment settings.": "\u0425\u0440\u0430\u043D\u0438\u0442 \u043C\u0435\u0442\u0430\u0434\u0430\u043D\u043D\u044B\u0435 \u043C\u0443\u0437\u044B\u043A\u0430\u043B\u044C\u043D\u043E\u0439 \u0431\u0438\u0431\u043B\u0438\u043E\u0442\u0435\u043A\u0438, \u043F\u043B\u0435\u0439\u043B\u0438\u0441\u0442\u044B, layout, \u0433\u0440\u043E\u043C\u043A\u043E\u0441\u0442\u044C \u0438 \u043D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438 \u043E\u0431\u043E\u0433\u0430\u0449\u0435\u043D\u0438\u044F."
  };
  var MESSAGES_BY_LOCALE = {
    ru: RU_MESSAGES,
    es: ES_MESSAGES,
    ja: JA_MESSAGES
  };
  var EXACT_TEXT_BY_LOCALE = {
    ru: RU_EXACT_TEXT,
    es: ES_EXACT_TEXT,
    ja: JA_EXACT_TEXT
  };
  var activeLocale = detectSystemLocale();
  var activePreference = "auto";
  async function initializeLocalization() {
    const stored = await chrome.storage.local.get({ [LOCALE_STORAGE_KEY]: "auto" }).catch(() => ({ [LOCALE_STORAGE_KEY]: "auto" }));
    activePreference = normalizeLocalePreference(stored[LOCALE_STORAGE_KEY]);
    activeLocale = resolveLocale(activePreference);
    return activeLocale;
  }
  function observeLocalizationChanges(callback) {
    const listener = (changes, area) => {
      if (area !== "local" || !changes[LOCALE_STORAGE_KEY]) return;
      activePreference = normalizeLocalePreference(changes[LOCALE_STORAGE_KEY].newValue);
      activeLocale = resolveLocale(activePreference);
      callback(activeLocale);
    };
    chrome.storage.onChanged.addListener(listener);
    return () => chrome.storage.onChanged.removeListener(listener);
  }
  function t(key, fallback, substitutions = []) {
    const template = MESSAGES_BY_LOCALE[activeLocale]?.[key] || fallback;
    return substitutions.reduce(
      (text, value, index) => text.replaceAll(`$${index + 1}`, String(value)),
      template
    );
  }
  function tx(fallback) {
    return EXACT_TEXT_BY_LOCALE[activeLocale]?.[fallback] || fallback;
  }
  function applyDocumentLocale(documentRef = document, options = {}) {
    const root = documentRef.documentElement;
    if (options.setLang !== false) root.lang = activeLocale;
    root.dataset.milxdyLocale = activeLocale;
    root.dataset.milxdyLocaleScript = localeScript(activeLocale);
  }
  function normalizeLocalePreference(value) {
    return value === "ru" || value === "en" || value === "es" || value === "ja" || value === "auto" ? value : "auto";
  }
  function resolveLocale(preference) {
    return preference === "auto" ? detectSystemLocale() : preference;
  }
  function detectSystemLocale() {
    const candidates = [
      chrome.i18n?.getUILanguage?.(),
      ...Array.from(navigator.languages || []),
      navigator.language
    ];
    for (const candidate of candidates) {
      if (typeof candidate !== "string") continue;
      const language = candidate.toLowerCase().split("-")[0];
      if (language === "ru" || language === "es" || language === "ja") return language;
    }
    return "en";
  }
  function localeScript(locale) {
    if (locale === "ru") return "cyrillic";
    if (locale === "ja") return "cjk";
    return "latin";
  }

  // src/shared/contentRuntime.ts
  var DIAGNOSTIC_FLUSH_MS = 1200;
  var RUNTIME_IMPORT_FLAG = "__milxdyContentRuntimeLoading";
  var TWEET_SCAFFOLD_STYLE_ID = "milxdy-tweet-scaffold-style";
  var RAIL_PIN_KEY = "milxdy.apps.railPinned";
  var RAIL_UNPIN_KEY = "milxdy.apps.railUnpinned";
  var FIRST_RUN_STATUS_KEY = "milxdy.apps.firstRun.status";
  var HUB_PANEL_ID = "milxdy-app-hub-panel";
  function createContentRuntime(apps) {
    const state = {
      apps,
      enabledApps: /* @__PURE__ */ new Set(),
      loaded: /* @__PURE__ */ new Map(),
      loading: /* @__PURE__ */ new Map(),
      unloadingApps: /* @__PURE__ */ new Set(),
      appDisposables: /* @__PURE__ */ new Map(),
      appAbortControllers: /* @__PURE__ */ new Map(),
      diagnostics: new Map(apps.map((app) => [app.id, appDiagnosticsBase(app, "pending")])),
      route: currentRoute(null),
      disposed: false,
      diagnosticsTimer: null,
      unsubscribeSurfaces: null,
      unpatchHistory: null,
      performanceMode: "balanced",
      budget: budgetForPerformanceMode("balanced"),
      effectiveBudget: budgetForPerformanceMode("balanced"),
      startupBudgetTimer: null,
      startupBudgetActive: false,
      dockRegistrations: /* @__PURE__ */ new Map(),
      hideAllDockRegistration: null,
      hubDockRegistration: null,
      hubPanelRoot: null,
      hubSearchQuery: "",
      hubExpandedApps: /* @__PURE__ */ new Set(),
      hubDockSettingsOpen: false,
      hubAppDrag: null,
      iconTheme: currentAppIconTheme(),
      firstRunPending: false,
      railPinnedApps: /* @__PURE__ */ new Set(),
      railUnpinnedApps: /* @__PURE__ */ new Set(),
      railPinsExplicit: false,
      idlePreloadTimer: null,
      routeSurfaceImports: 0,
      pendingSurfaceImports: /* @__PURE__ */ new Set(),
      importAvoidance: {},
      surfaceCounts: {},
      surfaceAppIndex: /* @__PURE__ */ new Map(),
      surfaceDeliveries: {},
      surfaceSkips: {},
      surfaceDeliveryCache: /* @__PURE__ */ new WeakMap(),
      surfaceDeliveryKeyCache: /* @__PURE__ */ new Map(),
      surfaceDeliveryQueues: /* @__PURE__ */ new Map(),
      surfaceDeliveryStats: {
        queued: 0,
        droppedQueueCap: 0,
        dedupedByElement: 0,
        dedupedByKey: 0,
        keyCacheSize: 0,
        drains: 0,
        lastDrainBatchSize: 0,
        lastDrainMs: 0
      },
      tweetScaffoldSignatures: /* @__PURE__ */ new WeakMap(),
      tweetScaffoldStats: createTweetScaffoldStats(),
      networkQueue: [],
      activeNetworkTasks: 0,
      networkStats: {
        queued: 0,
        started: 0,
        completed: 0,
        failed: 0,
        canceled: 0,
        maxDepth: 0,
        maxActive: 0,
        lastLabel: "",
        lastLatencyMs: 0
      },
      idleQueueDepth: 0,
      idleQueueMaxDepth: 0,
      idleSchedulerStats: {
        queued: 0,
        started: 0,
        completed: 0,
        canceled: 0,
        flushes: 0,
        maxDepth: 0
      },
      longTasks: [],
      layoutShifts: [],
      tweetHeightChanges: [],
      longTaskObserver: null,
      layoutShiftObserver: null,
      runtimeDisposables: new DisposableStore()
    };
    const scheduler = createRuntimeScheduler(
      () => state.effectiveBudget,
      () => state.disposed,
      (depth) => {
        state.idleQueueDepth = depth;
        state.idleQueueMaxDepth = Math.max(state.idleQueueMaxDepth, depth);
      },
      state.idleSchedulerStats
    );
    async function boot() {
      const bootStartedAt = performance.now();
      await initializeLocalization();
      applyDocumentLocale(document, { setLang: false });
      getOverlayDock().setTranslator(tx);
      state.runtimeDisposables.add(observeLocalizationChanges(() => {
        applyDocumentLocale(document, { setLang: false });
        getOverlayDock().setTranslator(tx);
        for (const app of state.apps) updateDockRegistrationLabel(app);
        registerHubDockMetadata();
        renderHubPanel();
      }));
      resetRuntimeCounters();
      resetTwitterScannerCounters();
      state.performanceMode = await loadPerformanceMode();
      state.budget = budgetForPerformanceMode(state.performanceMode);
      activateStartupBudgetWindow();
      applyRuntimeDocumentMarkers(state.performanceMode);
      injectTweetScaffoldStyles();
      await loadFirstRunState();
      configureTwitterScannerFromEffectiveBudget();
      configurePerformanceObservers();
      startRouteService();
      await loadRailPins();
      registerHubDockMetadata();
      const enablementStartedAt = performance.now();
      const enablement = await Promise.all(state.apps.map(async (app) => ({
        app,
        enabled: app.available !== false && await app.isEnabled()
      })));
      const startupApps = [];
      const metadataStartedAt = performance.now();
      for (const { app, enabled } of enablement) {
        if (enabled) {
          state.enabledApps.add(app.id);
          updateDockRegistration(app);
          if (shouldLoadAtStartup(app)) startupApps.push(app);
          else updateAppDiagnostics(app, "pending", { deferredReason: deferredReason(app) });
        } else updateAppDiagnostics(app, "disabled");
      }
      syncHiddenRailItems();
      updateScannerConfiguration();
      recordRuntimeDiagnostic("runtime.metadata", {
        appCount: state.apps.length,
        enabledApps: Array.from(state.enabledApps).sort(),
        enablementMs: Math.round((metadataStartedAt - enablementStartedAt) * 10) / 10,
        metadataMs: Math.round((performance.now() - metadataStartedAt) * 10) / 10,
        updatedAt: Date.now()
      });
      for (const app of startupApps) await loadApp(app, "startup");
      loadRouteApps("routeInitial");
      state.unsubscribeSurfaces = subscribeTwitterSurfaces(handleSurface);
      observeEnablement();
      observeRailPins();
      observePerformanceMode();
      observeAppIconTheme();
      scheduleIdlePreloads();
      maybeOpenFirstRunHub();
      recordRuntimeDiagnostic("runtime.bootstrap", {
        mode: state.performanceMode,
        bootMs: Math.round((performance.now() - bootStartedAt) * 10) / 10,
        updatedAt: Date.now()
      });
      flushDiagnosticsSoon();
    }
    async function loadApp(app, reason = "explicit") {
      if (app.available === false) {
        recordImportAvoided(app, `unavailable:${reason}`);
        updateAppDiagnostics(app, "disabled", { deferredReason: app.unavailableReason || "unavailableInBuild" });
        return null;
      }
      if (state.disposed) return null;
      if (!state.enabledApps.has(app.id)) {
        recordImportAvoided(app, `disabled:${reason}`);
        return null;
      }
      const existing = state.loaded.get(app.id);
      if (existing && state.unloadingApps.has(app.id)) {
        recordImportAvoided(app, `unloading:${reason}`);
        return null;
      }
      if (existing) return existing;
      const pending2 = state.loading.get(app.id);
      if (pending2) {
        recordImportAvoided(app, `importInFlight:${reason}`);
        return pending2;
      }
      const startedAt = performance.now();
      const importPromise = (async () => {
        injectStylesheets(app);
        const importUrl = chrome.runtime.getURL(app.contentEntry);
        const host = window;
        host[RUNTIME_IMPORT_FLAG] = app.id;
        let module;
        try {
          module = await import(importUrl);
        } finally {
          delete host[RUNTIME_IMPORT_FLAG];
        }
        if (!state.enabledApps.has(app.id) || state.disposed) {
          recordImportAvoided(app, `disabledAfterImport:${reason}`);
          return null;
        }
        state.loaded.set(app.id, module);
        const disposables = new DisposableStore();
        const abortController = new AbortController();
        state.appDisposables.set(app.id, disposables);
        state.appAbortControllers.set(app.id, abortController);
        await module.boot?.({
          manifest: app,
          signal: abortController.signal,
          scheduleScan: scheduleTwitterScan,
          loadAppById,
          scheduler,
          sendMessage: (message, label) => sendAppMessage(app, message, label),
          recordDiagnostic: (key, value) => recordRuntimeDiagnostic(`${app.id}.${key}`, value),
          addDisposable: (disposable) => disposables.add(disposable)
        });
        if (!state.enabledApps.has(app.id) || state.disposed) {
          recordImportAvoided(app, `disabledAfterBoot:${reason}`);
          if (!state.unloadingApps.has(app.id)) {
            state.unloadingApps.add(app.id);
            abortAppWork(app.id);
            try {
              await Promise.resolve(module.disable?.());
              await Promise.resolve(module.dispose?.());
            } finally {
              disposables.dispose();
              state.appDisposables.delete(app.id);
              state.appAbortControllers.delete(app.id);
              state.loaded.delete(app.id);
              state.unloadingApps.delete(app.id);
              updateScannerConfiguration();
              reconcileAppAfterUnload(app);
              flushDiagnosticsSoon();
            }
          }
          return null;
        }
        await module.enable?.();
        updateScannerConfiguration();
        const loadMs = Math.round((performance.now() - startedAt) * 10) / 10;
        updateAppDiagnostics(app, "loaded", { loadedAt: Date.now(), loadMs });
        recordFeatureTiming(app.id, "load", startedAt);
        recordRuntimeDiagnostic(`appImport.${app.id}`, { reason, loadMs, updatedAt: Date.now() });
        notifyLoadedAppOfRoute(app, module);
        flushDiagnosticsSoon();
        return module;
      })();
      state.loading.set(app.id, importPromise);
      try {
        return await importPromise;
      } catch (error) {
        delete window[RUNTIME_IMPORT_FLAG];
        state.appDisposables.get(app.id)?.dispose();
        state.appDisposables.delete(app.id);
        abortAppWork(app.id);
        state.appAbortControllers.delete(app.id);
        state.loaded.delete(app.id);
        state.unloadingApps.delete(app.id);
        state.pendingSurfaceImports.delete(app.id);
        updateAppDiagnostics(app, "failed", { error: errorMessage(error) });
        flushDiagnosticsSoon();
        throw error;
      } finally {
        state.loading.delete(app.id);
      }
    }
    function notifyRoute() {
      const next = currentRoute(state.route.href);
      if (next.href === state.route.href && next.visible === state.route.visible) return;
      state.route = next;
      state.routeSurfaceImports = 0;
      for (const app of state.apps) {
        const module = state.loaded.get(app.id);
        if (module?.onRouteChange) {
          const startedAt = performance.now();
          void Promise.resolve(module.onRouteChange(next)).finally(() => recordFeatureTiming(app.id, "route", startedAt));
          continue;
        }
        if (shouldLoadForRoute(app, next)) void loadApp(app, "route");
      }
      scheduleTwitterScan();
      scheduleIdlePreloads();
      flushDiagnosticsSoon();
    }
    function loadRouteApps(reason) {
      for (const app of state.apps) {
        if (shouldLoadForRoute(app, state.route)) void loadApp(app, reason);
      }
    }
    async function dispose() {
      state.disposed = true;
      state.unsubscribeSurfaces?.();
      state.unpatchHistory?.();
      state.runtimeDisposables.dispose();
      if (state.diagnosticsTimer !== null) window.clearTimeout(state.diagnosticsTimer);
      if (state.idlePreloadTimer !== null) window.clearTimeout(state.idlePreloadTimer);
      clearStartupBudgetTimer();
      state.longTaskObserver?.disconnect();
      state.layoutShiftObserver?.disconnect();
      for (const registration of state.dockRegistrations.values()) registration.remove();
      state.dockRegistrations.clear();
      state.hideAllDockRegistration?.remove();
      state.hideAllDockRegistration = null;
      state.hubDockRegistration?.remove();
      state.hubDockRegistration = null;
      state.hubPanelRoot?.remove();
      state.hubPanelRoot = null;
      clearSurfaceDeliveryQueues();
      for (const appId of Array.from(state.appAbortControllers.keys())) abortAppWork(appId);
      await Promise.all(Array.from(state.loaded.values()).map(async (module) => {
        await Promise.resolve(module.disable?.());
        await Promise.resolve(module.dispose?.());
      }));
      for (const disposables of state.appDisposables.values()) disposables.dispose();
      state.appDisposables.clear();
      state.appAbortControllers.clear();
      state.loaded.clear();
      state.unloadingApps.clear();
      state.pendingSurfaceImports.clear();
      cancelNetworkQueue();
    }
    function diagnostics() {
      return Array.from(state.diagnostics.values());
    }
    function loadAppById(id, reason = "userAction") {
      const app = state.apps.find((candidate) => candidate.id === id);
      if (!app) return Promise.resolve(null);
      return loadApp(app, reason);
    }
    function sendAppMessage(app, message, label = "runtimeMessage") {
      if (state.disposed || !state.enabledApps.has(app.id)) {
        recordImportAvoided(app, `message:${label}:disabled`);
        return Promise.resolve(null);
      }
      return new Promise((resolve, reject) => {
        const task = {
          id: state.networkStats.queued + 1,
          appId: app.id,
          label: `${app.id}.${label}`,
          queuedAt: performance.now(),
          message,
          resolve,
          reject,
          canceled: false
        };
        state.networkQueue.push(task);
        state.networkStats.queued += 1;
        state.networkStats.maxDepth = Math.max(state.networkStats.maxDepth, state.networkQueue.length);
        flushDiagnosticsSoon();
        drainNetworkQueue();
      });
    }
    function startRouteService() {
      state.runtimeDisposables.addEvent(window, "popstate", notifyRoute, { passive: true });
      state.runtimeDisposables.addEvent(window, "hashchange", notifyRoute, { passive: true });
      state.runtimeDisposables.addEvent(document, "visibilitychange", notifyRoute, { passive: true });
      state.unpatchHistory = patchHistory(notifyRoute);
      notifyRoute();
    }
    function observeEnablement() {
      const listener = (changes, area) => {
        for (const app of state.apps) {
          const keys = area === "local" ? app.storageKeys.local : area === "sync" ? app.storageKeys.sync : void 0;
          if (!keys?.some((key) => changes[key])) continue;
          void app.isEnabled().then((enabled) => {
            if (enabled) {
              state.enabledApps.add(app.id);
              updateScannerConfiguration();
              updateDockRegistration(app);
              if (shouldLoadForRoute(app, state.route)) void loadApp(app, "enablementRoute");
              else if (shouldLoadAtStartup(app)) void loadApp(app, "enablement");
              else updateAppDiagnostics(app, "pending", { deferredReason: deferredReason(app) });
            } else {
              state.enabledApps.delete(app.id);
              updateScannerConfiguration();
              void disableApp(app);
            }
            syncHiddenRailItems();
            renderHubPanel();
          });
        }
      };
      chrome.storage.onChanged.addListener(listener);
      state.runtimeDisposables.add(() => chrome.storage.onChanged.removeListener(listener));
    }
    function observeRailPins() {
      const listener = (changes, area) => {
        if (area !== "local" || !changes[RAIL_PIN_KEY] && !changes[RAIL_UNPIN_KEY]) return;
        if (changes[RAIL_PIN_KEY]) applyStoredRailPins(changes[RAIL_PIN_KEY].newValue);
        if (changes[RAIL_UNPIN_KEY]) applyStoredRailUnpins(changes[RAIL_UNPIN_KEY].newValue);
        for (const app of state.apps) updateDockRegistration(app);
        syncHiddenRailItems();
        renderHubPanel();
      };
      chrome.storage.onChanged.addListener(listener);
      state.runtimeDisposables.add(() => chrome.storage.onChanged.removeListener(listener));
    }
    function observePerformanceMode() {
      const listener = (changes, area) => {
        if (area !== "local" || !changes[PERFORMANCE_MODE_KEY]) return;
        state.performanceMode = normalizePerformanceMode(changes[PERFORMANCE_MODE_KEY].newValue);
        state.budget = budgetForPerformanceMode(state.performanceMode);
        activateStartupBudgetWindow();
        applyRuntimeDocumentMarkers(state.performanceMode);
        updateScannerConfiguration();
        configurePerformanceObservers();
        recordRuntimeDiagnostic("runtime.performanceMode", {
          mode: state.performanceMode,
          budget: state.budget,
          effectiveBudget: state.effectiveBudget,
          startupBudgetActive: state.startupBudgetActive,
          updatedAt: Date.now()
        });
        drainNetworkQueue();
        scheduleIdlePreloads();
      };
      chrome.storage.onChanged.addListener(listener);
      state.runtimeDisposables.add(() => chrome.storage.onChanged.removeListener(listener));
    }
    function observeAppIconTheme() {
      const update = () => {
        const nextTheme = currentAppIconTheme();
        if (state.iconTheme === nextTheme) return;
        state.iconTheme = nextTheme;
        updateThemedAppIcons();
        renderHubPanel();
      };
      const observer2 = new MutationObserver(update);
      observer2.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["data-milxdy-x-theme", "data-milxdy-settings-theme", "style", "class"]
      });
      const media = window.matchMedia?.("(prefers-color-scheme: dark)");
      media?.addEventListener?.("change", update);
      state.runtimeDisposables.add(() => {
        observer2.disconnect();
        media?.removeEventListener?.("change", update);
      });
    }
    function disableApp(app) {
      state.enabledApps.delete(app.id);
      updateScannerConfiguration();
      updateAppDiagnostics(app, "disabled");
      flushDiagnosticsSoon();
      state.dockRegistrations.get(app.id)?.remove();
      state.dockRegistrations.delete(app.id);
      state.pendingSurfaceImports.delete(app.id);
      clearSurfaceDeliveryQueueForApp(app.id);
      cancelNetworkQueueForApp(app.id);
      const module = state.loaded.get(app.id);
      if (state.unloadingApps.has(app.id)) return;
      if (!module) return;
      state.unloadingApps.add(app.id);
      abortAppWork(app.id);
      void Promise.resolve(module.disable?.()).then(() => Promise.resolve(module.dispose?.())).finally(() => {
        state.appDisposables.get(app.id)?.dispose();
        state.appDisposables.delete(app.id);
        state.appAbortControllers.delete(app.id);
        state.loaded.delete(app.id);
        state.unloadingApps.delete(app.id);
        updateScannerConfiguration();
        reconcileAppAfterUnload(app);
        flushDiagnosticsSoon();
      });
    }
    function reconcileAppAfterUnload(app) {
      if (state.disposed || !state.enabledApps.has(app.id)) return;
      updateDockRegistration(app);
      if (shouldLoadAtStartup(app)) void loadApp(app, "reenableAfterUnload");
      else updateAppDiagnostics(app, "pending", { deferredReason: deferredReason(app) });
      syncHiddenRailItems();
      renderHubPanel();
    }
    function abortAppWork(appId) {
      const controller = state.appAbortControllers.get(appId);
      if (!controller || controller.signal.aborted) return;
      controller.abort();
    }
    function resetRuntimeCounters() {
      state.importAvoidance = {};
      state.surfaceCounts = {};
      state.surfaceDeliveries = {};
      state.surfaceSkips = {};
      state.surfaceDeliveryCache = /* @__PURE__ */ new WeakMap();
      state.surfaceDeliveryKeyCache.clear();
      state.surfaceDeliveryStats = {
        queued: 0,
        droppedQueueCap: 0,
        dedupedByElement: 0,
        dedupedByKey: 0,
        keyCacheSize: 0,
        drains: 0,
        lastDrainBatchSize: 0,
        lastDrainMs: 0
      };
      state.tweetScaffoldSignatures = /* @__PURE__ */ new WeakMap();
      state.tweetScaffoldStats = createTweetScaffoldStats();
      state.routeSurfaceImports = 0;
    }
    function activateStartupBudgetWindow() {
      clearStartupBudgetTimer();
      const startup = state.budget.startup;
      if (state.performanceMode === "developer" || !startup || startup.durationMs <= 0) {
        state.effectiveBudget = state.budget;
        state.startupBudgetActive = false;
        return;
      }
      const { durationMs, ...overrides } = startup;
      state.effectiveBudget = {
        ...state.budget,
        ...overrides,
        mode: state.budget.mode,
        startup: state.budget.startup
      };
      state.startupBudgetActive = true;
      state.startupBudgetTimer = window.setTimeout(() => {
        state.startupBudgetTimer = null;
        state.effectiveBudget = state.budget;
        state.startupBudgetActive = false;
        updateScannerConfiguration();
        scheduleTwitterScan();
        drainNetworkQueue();
        scheduleIdlePreloads();
        flushDiagnosticsSoon();
        recordRuntimeDiagnostic("runtime.startupBudget", {
          mode: state.performanceMode,
          restored: true,
          durationMs,
          updatedAt: Date.now()
        });
      }, durationMs);
    }
    function clearStartupBudgetTimer() {
      if (state.startupBudgetTimer === null) return;
      window.clearTimeout(state.startupBudgetTimer);
      state.startupBudgetTimer = null;
    }
    function updateScannerConfiguration() {
      state.surfaceAppIndex = buildSurfaceAppIndex();
      configureTwitterScannerFromEffectiveBudget(Array.from(state.surfaceAppIndex.keys()));
    }
    function configureTwitterScannerFromEffectiveBudget(surfaceKinds) {
      const budget = state.effectiveBudget;
      configureTwitterScanner({
        safetyScanIntervalMs: budget.safetyScanIntervalMs,
        maxSurfacesPerFlush: budget.maxScannerSurfacesPerFlush,
        maxSurfacesPerScrollFlush: budget.maxScannerSurfacesPerScrollFlush,
        maxSurfacesPerFullScan: budget.maxScannerSurfacesPerFullScan,
        maxPendingSurfaces: budget.maxScannerPendingSurfaces,
        scrollSettleMs: budget.scrollSettleMs,
        surfaceKinds
      });
    }
    function buildSurfaceAppIndex() {
      const index = /* @__PURE__ */ new Map();
      for (const app of state.apps) {
        if (!state.enabledApps.has(app.id)) continue;
        for (const surface of scannerSurfacesForApp(app)) {
          if (surface === "tweet" || surface === "xArticle" || surface === "userCell" || surface === "notification" || surface === "directMessage" || surface === "profile") {
            if (surfaceDeliveryBlockedByPerformance(app, surface)) continue;
            const appsForSurface = index.get(surface) || [];
            appsForSurface.push(app);
            index.set(surface, appsForSurface);
          }
        }
      }
      return index;
    }
    function interestedSurfaceKinds() {
      return Array.from(state.surfaceAppIndex.keys());
    }
    function scannerSurfacesForApp(app) {
      if (state.loaded.has(app.id) && app.deliverySurfaces) return app.deliverySurfaces;
      return app.surfaces;
    }
    function handleSurface(surface) {
      if (document.hidden) return;
      state.surfaceCounts[surface.kind] = (state.surfaceCounts[surface.kind] || 0) + 1;
      const surfaceIsWithinBudget = surfaceWithinBudget(surface);
      if (surface.kind === "tweet" && surfaceIsWithinBudget) prepareTweetScaffold(surface);
      for (const app of state.surfaceAppIndex.get(surface.kind) || []) {
        const blockedReason = surfaceDeliveryBlockedByPerformance(app, surface.kind);
        if (blockedReason) {
          recordImportAvoided(app, `surface:${surface.kind}:${blockedReason}`);
          recordSurfaceSkip(app, surface, blockedReason);
          continue;
        }
        const module = state.loaded.get(app.id);
        const shouldDeliverSurface = appDeliversSurface(app, surface.kind);
        if (!module?.onSurface) {
          const importDecision = app.loadTriggers.includes("surface") ? surfaceImportDecision(app, surface, surfaceIsWithinBudget) : { mode: "blocked", reason: "noSurfaceTrigger" };
          if (importDecision.mode === "immediate") {
            reserveSurfaceImport(app);
            void loadApp(app, `surface:${surface.kind}`).then((loaded) => {
              if (loaded?.onSurface && shouldDeliverSurface) deliverSurface(app, loaded, surface, surfaceIsWithinBudget);
            });
          } else if (importDecision.mode === "idle") {
            scheduleIdleSurfaceImport(app, surface, surfaceIsWithinBudget, shouldDeliverSurface);
          } else {
            recordImportAvoided(app, `surface:${surface.kind}:${importDecision.reason}`);
            recordSurfaceSkip(app, surface, importDecision.reason);
          }
          continue;
        }
        if (!shouldDeliverSurface) {
          recordSurfaceSkip(app, surface, "deliverySurface");
          continue;
        }
        deliverSurface(app, module, surface, surfaceIsWithinBudget);
      }
    }
    function deliverSurface(app, module, surface, surfaceIsWithinBudget) {
      if (!surfaceIsWithinBudget) {
        recordImportAvoided(app, `offscreen:${surface.kind}`);
        recordSurfaceSkip(app, surface, "offscreen");
        return;
      }
      prepareTweetFeatureScaffold(app, surface);
      if (surfaceWasRecentlyDelivered(app, surface)) {
        recordSurfaceSkip(app, surface, "dedupe");
        return;
      }
      recordSurfaceDelivery(app, surface);
      queueSurfaceDelivery({
        app,
        module,
        surface,
        startedAt: performance.now(),
        heightBefore: measureSurfaceHeight(surface)
      });
    }
    function queueSurfaceDelivery(delivery) {
      let queue = state.surfaceDeliveryQueues.get(delivery.app.id);
      if (!queue) {
        queue = { deliveries: [], cancelDrain: null };
        state.surfaceDeliveryQueues.set(delivery.app.id, queue);
      }
      while (queue.deliveries.length >= state.effectiveBudget.maxSurfaceDeliveryQueuePerApp) {
        const dropped = queue.deliveries.shift();
        if (!dropped) break;
        state.surfaceDeliveryStats.droppedQueueCap += 1;
        recordSurfaceSkip(dropped.app, dropped.surface, "queueCap");
      }
      queue.deliveries.push(delivery);
      state.surfaceDeliveryStats.queued += 1;
      scheduleSurfaceDeliveryDrain(delivery.app.id, queue);
    }
    function scheduleSurfaceDeliveryDrain(appId, queue) {
      if (queue.cancelDrain) return;
      queue.cancelDrain = scheduler.idle(() => {
        queue.cancelDrain = null;
        void drainSurfaceDeliveryQueue(appId, queue);
      }, { timeout: state.effectiveBudget.idleSurfaceTimeoutMs });
    }
    async function drainSurfaceDeliveryQueue(appId, queue) {
      if (state.disposed || !state.enabledApps.has(appId)) {
        clearSurfaceDeliveryQueueForApp(appId);
        return;
      }
      const startedAt = performance.now();
      const batchSize = Math.max(1, state.effectiveBudget.maxIdleTasksPerFrame);
      const batch = queue.deliveries.splice(0, batchSize);
      try {
        for (const delivery of batch) {
          if (state.disposed || !state.enabledApps.has(delivery.app.id)) break;
          if (state.loaded.get(delivery.app.id) !== delivery.module) continue;
          if (!delivery.surface.element.isConnected) {
            recordSurfaceSkip(delivery.app, delivery.surface, "disconnected");
            continue;
          }
          await Promise.resolve(delivery.module.onSurface?.(delivery.surface)).finally(() => {
            recordFeatureTiming(delivery.app.id, `surface.${delivery.surface.kind}`, delivery.startedAt);
            recordSurfaceHeightChange(delivery.app, delivery.surface, delivery.heightBefore);
          });
        }
      } finally {
        state.surfaceDeliveryStats.drains += 1;
        state.surfaceDeliveryStats.lastDrainBatchSize = batch.length;
        state.surfaceDeliveryStats.lastDrainMs = Math.round((performance.now() - startedAt) * 10) / 10;
        flushDiagnosticsSoon();
      }
      if (queue.deliveries.length > 0) scheduleSurfaceDeliveryDrain(appId, queue);
      else state.surfaceDeliveryQueues.delete(appId);
    }
    function clearSurfaceDeliveryQueueForApp(appId) {
      const queue = state.surfaceDeliveryQueues.get(appId);
      if (!queue) return;
      queue.cancelDrain?.();
      queue.deliveries.length = 0;
      state.surfaceDeliveryQueues.delete(appId);
    }
    function clearSurfaceDeliveryQueues() {
      for (const appId of Array.from(state.surfaceDeliveryQueues.keys())) clearSurfaceDeliveryQueueForApp(appId);
    }
    function prepareTweetScaffold(surface) {
      applyTweetScaffold(surface, {
        headerMarkers: state.enabledApps.has("rootVisuals"),
        postReadingSlot: false,
        remistatsSlots: false
      });
    }
    function prepareTweetFeatureScaffold(app, surface) {
      if (surface.kind !== "tweet") return;
      const needsPostReadingSlot = app.id === "post-reading";
      const needsRemistatsSlots = app.id === "remistats";
      if (!needsPostReadingSlot && !needsRemistatsSlots) return;
      applyTweetScaffold(surface, {
        headerMarkers: state.enabledApps.has("rootVisuals"),
        postReadingSlot: needsPostReadingSlot,
        remistatsSlots: needsRemistatsSlots
      });
    }
    function applyTweetScaffold(surface, options) {
      if (tweetSurfaceIsInsideQuote(surface)) return;
      const placement = document.documentElement.dataset.milxdyPostReadingButtonPlacement === "actions" ? "actions" : "header";
      const pokePlacement = document.documentElement.dataset.milxdyVisualPokePlacement === "top" ? "top" : "actions";
      const requestedTokens = [
        options.headerMarkers ? "header" : "",
        options.postReadingSlot ? `post:${placement}` : "",
        options.remistatsSlots ? `remistats:${pokePlacement}` : ""
      ].filter(Boolean);
      if (requestedTokens.length === 0) return;
      state.tweetScaffoldStats.attempts += 1;
      const previousSignature = state.tweetScaffoldSignatures.get(surface.element) || "";
      const completedTokens = new Set(previousSignature.split("|").filter(Boolean));
      for (const token of requestedTokens) {
        if (completedTokens.has(token) && !tweetScaffoldTokenPresent(surface, token)) completedTokens.delete(token);
      }
      if (requestedTokens.every((token) => completedTokens.has(token))) {
        state.tweetScaffoldStats.skipsBySignature += 1;
        flushDiagnosticsSoon();
        return;
      }
      const startedAt = performance.now();
      injectTweetScaffoldStyles();
      if (surface.element.dataset.milxdyTweetScaffold !== "true") surface.element.dataset.milxdyTweetScaffold = "true";
      if (options.headerMarkers && !completedTokens.has("header") && markTweetHeaderScaffold(surface.element)) {
        completedTokens.add("header");
      }
      if (options.postReadingSlot && !completedTokens.has(`post:${placement}`)) {
        const result = ensurePostReadingButtonSlot(surface);
        if (result === "created") recordTweetScaffoldSlotCreated(`post-reading-${placement}`);
        if (result !== "missing") completedTokens.add(`post:${placement}`);
      }
      if (options.remistatsSlots && !completedTokens.has(`remistats:${pokePlacement}`)) {
        const badgeResult = ensureRemistatsBadgeSlot(surface);
        const actionResult = pokePlacement === "top" ? "present" : ensureRemistatsActionPokeSlot(surface);
        if (badgeResult === "created") recordTweetScaffoldSlotCreated("remistats-badge");
        if (actionResult === "created") recordTweetScaffoldSlotCreated("remistats-action-poke");
        if (badgeResult !== "missing" && actionResult !== "missing") completedTokens.add(`remistats:${pokePlacement}`);
      }
      state.tweetScaffoldSignatures.set(surface.element, Array.from(completedTokens).sort().join("|"));
      const duration = Math.round((performance.now() - startedAt) * 10) / 10;
      state.tweetScaffoldStats.lastDurationMs = duration;
      state.tweetScaffoldStats.durationMs = Math.round((state.tweetScaffoldStats.durationMs + duration) * 10) / 10;
      state.tweetScaffoldStats.maxDurationMs = Math.max(state.tweetScaffoldStats.maxDurationMs, duration);
      flushDiagnosticsSoon();
    }
    function tweetScaffoldTokenPresent(surface, token) {
      if (token === "header") {
        return Boolean(findOwnedTweetNode(surface, '[data-milxdy-tweet-header="true"], [data-milxdy-display-name="true"], [data-milxdy-metadata-row="true"]'));
      }
      if (token === "post:header") {
        return Boolean(findOwnedTweetNode(surface, '[data-milxdy-tweet-slot="post-reading-header-action"]'));
      }
      if (token === "post:actions") {
        return Boolean(findOwnedTweetNode(surface, '[data-milxdy-tweet-slot="post-reading-action"]'));
      }
      if (token === "remistats:top") {
        return Boolean(findOwnedTweetNode(surface, '[data-milxdy-tweet-slot="remistats-badge"]'));
      }
      if (token === "remistats:actions") {
        const hasBadge = Boolean(findOwnedTweetNode(surface, '[data-milxdy-tweet-slot="remistats-badge"]'));
        const hasAction = Boolean(findOwnedTweetNode(
          surface,
          '[data-milxdy-tweet-slot="remistats-action-poke"], [data-reminet-action-poke-group="true"]'
        ));
        return hasBadge && hasAction;
      }
      return false;
    }
    function tweetNodeBelongsToSurface(surface, node) {
      if (!node || !surface.element.contains(node)) return false;
      const ownerTweet = node.closest('[data-testid="tweet"]');
      if (ownerTweet && ownerTweet !== surface.element && surface.element.contains(ownerTweet)) return false;
      const quoteTweet = node.closest('[data-testid="quoteTweet"]');
      if (quoteTweet && quoteTweet !== surface.element && surface.element.contains(quoteTweet)) return false;
      return true;
    }
    function tweetSurfaceIsInsideQuote(surface) {
      const quoteTweet = surface.element.closest('[data-testid="quoteTweet"]');
      return Boolean(quoteTweet && quoteTweet !== surface.element);
    }
    function findOwnedTweetNode(surface, selector) {
      return Array.from(surface.element.querySelectorAll(selector)).find((element) => tweetNodeBelongsToSurface(surface, element));
    }
    function recordTweetScaffoldSlotCreated(slot) {
      state.tweetScaffoldStats.createdSlots += 1;
      state.tweetScaffoldStats.createdBySlot[slot] = (state.tweetScaffoldStats.createdBySlot[slot] || 0) + 1;
    }
    function ensurePostReadingButtonSlot(surface) {
      const placement = document.documentElement.dataset.milxdyPostReadingButtonPlacement || "auto";
      return placement === "actions" ? ensurePostReadingActionSlot(surface) : ensurePostReadingHeaderSlot(surface);
    }
    function ensurePostReadingHeaderSlot(surface) {
      if (surface.element.querySelector('[data-milxdy-tweet-slot="post-reading-header-action"]')) return "present";
      const actionRow = surface.actionRow;
      const anchor = Array.from(surface.element.querySelectorAll('button, [role="button"], a, [aria-label], [data-testid]')).find((button) => {
        if (button.closest('[data-testid="quoteTweet"]')) return false;
        if (actionRow?.contains(button)) return false;
        const text = [
          button.getAttribute("aria-label") || "",
          button.getAttribute("data-testid") || "",
          button.textContent || "",
          button instanceof HTMLAnchorElement ? button.href : ""
        ].join(" ").toLowerCase();
        return text.includes("grok");
      }) || Array.from(surface.element.querySelectorAll('[data-testid="caret"], [aria-label*="More"], [aria-label*="more"], button, [role="button"], a')).find((button) => {
        if (button.closest('[data-testid="quoteTweet"]')) return false;
        if (actionRow?.contains(button)) return false;
        const label = `${button.getAttribute("aria-label") || ""} ${button.getAttribute("data-testid") || ""}`.toLowerCase();
        return label.includes("caret") || label.includes("more");
      });
      if (!anchor?.parentElement) return "missing";
      const slot = document.createElement("span");
      slot.dataset.milxdyTweetSlot = "post-reading-header-action";
      slot.dataset.postReadingButtonSlot = "true";
      slot.className = "post-reading-button-slot post-reading-button-slot--header";
      slot.setAttribute("aria-hidden", "true");
      if (anchor.getAttribute("data-testid") === "caret") anchor.parentElement.insertBefore(slot, anchor);
      else anchor.parentElement.insertBefore(slot, anchor.nextSibling);
      markPostReadingHeaderControlHost(slot);
      return "created";
    }
    function markPostReadingHeaderControlHost(slot) {
      let host = slot.parentElement;
      for (let depth = 0; host && depth < 5; depth += 1, host = host.parentElement) {
        const buttons = Array.from(host.querySelectorAll('button, [role="button"]'));
        const hasTweetControl = buttons.some((button) => {
          const label = `${button.getAttribute("aria-label") || ""} ${button.getAttribute("data-testid") || ""}`.toLowerCase();
          return label.includes("grok") || label.includes("caret") || label.includes("more");
        });
        if (!hasTweetControl || !host.contains(slot)) continue;
        host.dataset.milxdyPostReadingHeaderControls = "true";
        return;
      }
    }
    function ensurePostReadingActionSlot(surface) {
      if (surface.element.querySelector('[data-milxdy-tweet-slot="post-reading-action"]')) return "present";
      const actionRow = surface.actionRow;
      if (!actionRow) return "missing";
      const slot = document.createElement("span");
      slot.dataset.milxdyTweetSlot = "post-reading-action";
      slot.className = "post-reading-button-slot";
      slot.setAttribute("aria-hidden", "true");
      const anchor = Array.from(actionRow.querySelectorAll('[data-testid="reply"], [data-testid="retweet"], [data-testid="like"], [role="button"], button')).filter((button) => !button.closest('[data-testid="quoteTweet"]')).at(-1);
      if (anchor?.parentElement) anchor.parentElement.insertBefore(slot, anchor.nextSibling);
      else actionRow.append(slot);
      return "created";
    }
    function ensureRemistatsBadgeSlot(surface) {
      if (findOwnedTweetNode(surface, '[data-milxdy-tweet-slot="remistats-badge"]')) return "present";
      const anchor = findOwnedTweetNode(surface, "time") || findOwnedTweetNode(surface, '[data-testid="User-Name"] [dir="ltr"], [data-testid="User-Name"]');
      const parent = anchor?.parentElement;
      if (!anchor || !parent) return "missing";
      const slot = document.createElement("span");
      slot.dataset.milxdyTweetSlot = "remistats-badge";
      slot.dataset.reminetBadgeSlot = "true";
      slot.dataset.reminetState = "reserved";
      slot.className = "reminet-badge-slot";
      slot.setAttribute("aria-hidden", "true");
      parent.insertBefore(slot, anchor.nextSibling);
      return "created";
    }
    function ensureRemistatsActionPokeSlot(surface) {
      if (findOwnedTweetNode(surface, '[data-reminet-action-poke-group="true"], [data-milxdy-tweet-slot="remistats-action-poke"]')) return "present";
      const actionRow = surface.actionRow;
      if (!actionRow) return "missing";
      const slot = document.createElement("span");
      slot.dataset.milxdyTweetSlot = "remistats-action-poke";
      slot.dataset.reminetActionPokeGroup = "true";
      slot.dataset.reminetPokeState = "empty";
      slot.className = "reminet-action-poke-group";
      slot.setAttribute("aria-hidden", "true");
      const like = actionRow.querySelector('[data-testid="like"], [data-testid="unlike"]');
      const likeSlot = like?.closest('[role="group"] > div') || like?.parentElement?.parentElement;
      if (likeSlot) likeSlot.insertAdjacentElement("afterend", slot);
      else actionRow.append(slot);
      return "created";
    }
    function markTweetHeaderScaffold(tweet) {
      let marked = false;
      for (const userName of Array.from(tweet.querySelectorAll('[data-testid="User-Name"]'))) {
        if (!tweetNodeBelongsToSurface({ element: tweet }, userName)) continue;
        const displayNameLink = findDisplayNameLink(userName);
        if (!displayNameLink) continue;
        const displayRow = displayNameLink.parentElement;
        const metadataRow = findMetadataRow(userName, displayRow);
        userName.dataset.milxdyTweetHeader = "true";
        displayRow?.setAttribute("data-milxdy-display-name-row", "true");
        displayNameLink.setAttribute("data-milxdy-display-name", "true");
        metadataRow?.setAttribute("data-milxdy-metadata-row", "true");
        marked = true;
      }
      return marked;
    }
    function findDisplayNameLink(userName) {
      const links = Array.from(userName.querySelectorAll('a[role="link"], a[href^="/"]'));
      return links.find((link) => {
        if (link.querySelector("time")) return false;
        const text = (link.textContent || "").trim();
        return Boolean(text) && !text.startsWith("@");
      }) || null;
    }
    function findMetadataRow(userName, displayRow) {
      const time = userName.querySelector("time");
      const handle = Array.from(userName.querySelectorAll("span")).find((span) => {
        return (span.textContent || "").trim().startsWith("@");
      });
      const candidates = [time, handle].flatMap((element) => {
        const rows = [];
        let current = element?.parentElement;
        while (current && current !== userName) {
          if (current.tagName === "DIV") rows.push(current);
          current = current.parentElement;
        }
        return rows;
      });
      return candidates.find((row) => row !== displayRow && !row.contains(displayRow)) || (displayRow?.parentElement ?? null);
    }
    function registerDockMetadata(app) {
      if (!app.dock || app.available === false || state.dockRegistrations.has(app.id)) return;
      const registration = getOverlayDock().register({
        id: app.id,
        label: appDockLabel(app),
        icon: app.dock.icon ? runtimeAssetUrl(resolveAppIconAsset(app.dock.icon)) : dockIconForApp(app),
        title: appDisplayName(app),
        active: false,
        onActivate: () => {
          void loadApp(app, "dockOpen").then((module) => {
            void Promise.resolve(module?.open?.());
          });
        },
        onDeactivate: () => {
          const module = state.loaded.get(app.id);
          void Promise.resolve(module?.close?.());
        }
      });
      state.dockRegistrations.set(app.id, registration);
    }
    function updateDockRegistrationLabel(app) {
      const registration = state.dockRegistrations.get(app.id);
      if (!registration || !app.dock) return;
      registration.update({
        label: appDockLabel(app),
        title: appDisplayName(app)
      });
    }
    function updateThemedAppIcons() {
      for (const app of state.apps) {
        const registration = state.dockRegistrations.get(app.id);
        if (!registration || !app.dock?.icon) continue;
        registration.update({ icon: runtimeAssetUrl(resolveAppIconAsset(app.dock.icon)) });
      }
    }
    function updateDockRegistration(app) {
      if (!app.dock) return;
      if (state.enabledApps.has(app.id) && isRailPinned(app)) {
        registerDockMetadata(app);
        return;
      }
      state.dockRegistrations.get(app.id)?.remove();
      state.dockRegistrations.delete(app.id);
    }
    async function loadRailPins() {
      const stored = await safeLocalGet({ [RAIL_PIN_KEY]: null, [RAIL_UNPIN_KEY]: [] });
      applyStoredRailPins(stored?.[RAIL_PIN_KEY]);
      applyStoredRailUnpins(stored?.[RAIL_UNPIN_KEY]);
    }
    async function loadFirstRunState() {
      const stored = await safeLocalGet({ [FIRST_RUN_STATUS_KEY]: "complete" });
      state.firstRunPending = stored?.[FIRST_RUN_STATUS_KEY] === "pending";
    }
    function applyStoredRailPins(value) {
      if (!Array.isArray(value)) {
        state.railPinsExplicit = false;
        state.railPinnedApps.clear();
        return;
      }
      state.railPinsExplicit = true;
      state.railPinnedApps = new Set(value.filter((id) => typeof id === "string"));
    }
    function applyStoredRailUnpins(value) {
      state.railUnpinnedApps = new Set(
        Array.isArray(value) ? value.filter((id) => typeof id === "string") : []
      );
    }
    function isRailPinned(app) {
      if (!app.dock || app.available === false || app.hub?.rail.supported === false) return false;
      if (state.railUnpinnedApps.has(app.id)) return false;
      if (state.railPinnedApps.has(app.id)) return true;
      return state.enabledApps.has(app.id) && app.hub?.rail.defaultPinned === true;
    }
    function currentRailPins() {
      const next = new Set(state.railPinnedApps);
      for (const app of state.apps.filter((app2) => app2.available !== false && app2.dock && app2.hub?.rail.supported !== false && app2.hub?.rail.defaultPinned === true && state.enabledApps.has(app2.id)).filter((app2) => !state.railUnpinnedApps.has(app2.id))) {
        next.add(app.id);
      }
      return Array.from(next);
    }
    function ensureDefaultRailPin(app) {
      if (!app.dock || app.available === false || app.hub?.rail.supported === false || app.hub?.rail.defaultPinned !== true) return;
      if (state.railUnpinnedApps.has(app.id) || state.railPinnedApps.has(app.id)) return;
      state.railPinnedApps.add(app.id);
      state.railPinsExplicit = true;
      void persistRailVisibility();
    }
    function setRailPinned(appId, pinned) {
      const next = new Set(currentRailPins());
      if (pinned) {
        next.add(appId);
        state.railUnpinnedApps.delete(appId);
      } else {
        next.delete(appId);
        state.railUnpinnedApps.add(appId);
      }
      state.railPinsExplicit = true;
      state.railPinnedApps = next;
      void persistRailVisibility();
      const app = state.apps.find((candidate) => candidate.id === appId);
      if (app) updateDockRegistration(app);
      syncHiddenRailItems();
      renderHubPanel();
    }
    function persistRailVisibility() {
      return safeLocalSet({
        [RAIL_PIN_KEY]: Array.from(state.railPinnedApps),
        [RAIL_UNPIN_KEY]: Array.from(state.railUnpinnedApps)
      });
    }
    function setAppEnabled(app, enabled) {
      if (app.available === false) {
        recordRuntimeDiagnostic(`hub.enablement.${app.id}`, {
          enabled: false,
          error: app.unavailableReason || "unavailableInBuild",
          updatedAt: Date.now()
        });
        renderHubPanel();
        return;
      }
      const performanceBlock = enabled ? appEnableBlockedByPerformance(app) : null;
      if (performanceBlock) {
        recordRuntimeDiagnostic(`hub.enablement.${app.id}`, {
          enabled: false,
          error: performanceBlock,
          mode: state.performanceMode,
          updatedAt: Date.now()
        });
        window.alert(performanceBlock);
        renderHubPanel();
        return;
      }
      if (!app.setEnabled) return;
      const startedAt = performance.now();
      void app.setEnabled(enabled).then(() => app.isEnabled()).then((isEnabled) => {
        if (isEnabled) {
          state.enabledApps.add(app.id);
          ensureDefaultRailPin(app);
          updateScannerConfiguration();
          updateDockRegistration(app);
          if (shouldLoadForRoute(app, state.route)) void loadApp(app, "hubEnableRoute");
          else if (shouldLoadAtStartup(app)) void loadApp(app, "hubEnable");
          else updateAppDiagnostics(app, "pending", { deferredReason: deferredReason(app) });
        } else {
          state.enabledApps.delete(app.id);
          updateScannerConfiguration();
          void disableApp(app);
        }
        syncHiddenRailItems();
        renderHubPanel();
        recordRuntimeDiagnostic(`hub.enablement.${app.id}`, {
          enabled: isEnabled,
          updateMs: Math.round((performance.now() - startedAt) * 10) / 10,
          updatedAt: Date.now()
        });
      }).catch((error) => {
        recordRuntimeDiagnostic(`hub.enablement.${app.id}`, {
          error: errorMessage(error),
          updatedAt: Date.now()
        });
        renderHubPanel();
      });
    }
    function resetAppSettings(app) {
      if (app.available === false) return;
      const keys = appStorageKeys(app);
      if (keys.local.length === 0 && keys.sync.length === 0) return;
      const startedAt = performance.now();
      void Promise.all([
        keys.local.length ? safeLocalRemove(keys.local) : Promise.resolve(true),
        keys.sync.length ? safeSyncRemove(keys.sync) : Promise.resolve(true)
      ]).then(async ([localRemoved, syncRemoved]) => {
        const isEnabled = await app.isEnabled();
        if (isEnabled) {
          state.enabledApps.add(app.id);
          ensureDefaultRailPin(app);
          updateScannerConfiguration();
          updateDockRegistration(app);
          if (shouldLoadForRoute(app, state.route)) void loadApp(app, "hubResetRoute");
          else if (shouldLoadAtStartup(app)) void loadApp(app, "hubReset");
          else updateAppDiagnostics(app, "pending", { deferredReason: deferredReason(app) });
        } else {
          state.enabledApps.delete(app.id);
          updateScannerConfiguration();
          void disableApp(app);
        }
        syncHiddenRailItems();
        renderHubPanel();
        recordRuntimeDiagnostic(`hub.reset.${app.id}`, {
          enabled: isEnabled,
          localKeys: keys.local,
          syncKeys: keys.sync,
          localRemoved,
          syncRemoved,
          updateMs: Math.round((performance.now() - startedAt) * 10) / 10,
          updatedAt: Date.now()
        });
      }).catch((error) => {
        recordRuntimeDiagnostic(`hub.reset.${app.id}`, {
          localKeys: keys.local,
          syncKeys: keys.sync,
          error: errorMessage(error),
          updatedAt: Date.now()
        });
        renderHubPanel();
      });
    }
    function maybeOpenFirstRunHub() {
      if (!state.firstRunPending || document.hidden) return;
      scheduler.timeout(() => {
        if (state.disposed || !state.firstRunPending) return;
        openHubPanel();
      }, 800);
    }
    function completeFirstRun(status) {
      state.firstRunPending = false;
      void safeLocalSet({ [FIRST_RUN_STATUS_KEY]: status });
      renderHubPanel();
    }
    function applyAppPreset(preset) {
      const startedAt = performance.now();
      const presetApps = state.apps.filter((app) => app.available !== false && app.setEnabled).filter((app) => preset === "full" || app.hub?.presets.includes(preset) === true);
      const blockedApps = presetApps.filter((app) => appEnableBlockedByPerformance(app));
      const enabledTasks = state.apps.filter((app) => app.available !== false && app.setEnabled).filter((app) => preset === "full" || app.hub?.presets.includes(preset) === true).filter((app) => !appEnableBlockedByPerformance(app)).map(async (app) => {
        await app.setEnabled?.(true);
        state.enabledApps.add(app.id);
        updateDockRegistration(app);
      });
      const pinned = state.apps.filter((app) => app.available !== false && app.dock && app.hub?.rail.supported !== false && app.hub?.rail.defaultPinned && app.hub.presets.includes(preset)).filter((app) => !appEnableBlockedByPerformance(app)).map((app) => app.id);
      state.railPinsExplicit = true;
      state.railPinnedApps = new Set(pinned);
      for (const appId of pinned) state.railUnpinnedApps.delete(appId);
      const performanceMode = preset === "lite" ? "fast" : preset === "full" ? "full" : "balanced";
      void Promise.all(enabledTasks).then(() => safeLocalSet({
        [RAIL_PIN_KEY]: pinned,
        [RAIL_UNPIN_KEY]: Array.from(state.railUnpinnedApps),
        [FIRST_RUN_STATUS_KEY]: "complete",
        [PERFORMANCE_MODE_KEY]: performanceMode
      })).then(async () => {
        state.firstRunPending = false;
        state.performanceMode = performanceMode;
        state.budget = budgetForPerformanceMode(performanceMode);
        activateStartupBudgetWindow();
        applyRuntimeDocumentMarkers(performanceMode);
        configureTwitterScannerFromEffectiveBudget(interestedSurfaceKinds());
        for (const app of state.apps) {
          if (await app.isEnabled()) {
            state.enabledApps.add(app.id);
            updateDockRegistration(app);
          } else {
            state.enabledApps.delete(app.id);
            updateDockRegistration(app);
          }
        }
        updateScannerConfiguration();
        syncHiddenRailItems();
        scheduleIdlePreloads();
        renderHubPanel();
        recordRuntimeDiagnostic("hub.preset", {
          preset,
          performanceMode: state.performanceMode,
          enabledTargetCount: enabledTasks.length,
          blockedTargetCount: blockedApps.length,
          blockedApps: blockedApps.map((app) => app.id),
          enabledApps: Array.from(state.enabledApps),
          railPinnedApps: pinned,
          updateMs: Math.round((performance.now() - startedAt) * 10) / 10,
          updatedAt: Date.now()
        });
      }).catch((error) => {
        recordRuntimeDiagnostic("hub.preset", {
          preset,
          error: errorMessage(error),
          updatedAt: Date.now()
        });
        renderHubPanel();
      });
    }
    function syncHiddenRailItems() {
      const hidden = state.apps.filter((app) => app.dock && app.hub?.rail.supported !== false && !isRailPinned(app)).map((app) => app.id);
      getOverlayDock().setHiddenItems(hidden);
    }
    function registerHubDockMetadata() {
      registerHideAllDockMetadata();
      if (state.hubDockRegistration) {
        state.hubDockRegistration.update({
          label: t("appsHubLabel", "Apps"),
          title: t("appsHubTitle", "milXdy Apps")
        });
        getOverlayDock().setSettingsAction("milxdy.addApps", {
          label: t("appsHubAddApps", "Add Apps"),
          title: t("appsHubOpenTitle", "Open milXdy Apps Hub"),
          onActivate: openHubPanel
        });
        getOverlayDock().setSettingsAction("milxdy.resetAppPositions", {
          label: t("appsHubResetWindows", "Reset app positions"),
          title: t("appsHubResetWindowsTitle", "Reset saved overlay app window placement"),
          onActivate: () => void resetAppPositions()
        });
        return;
      }
      state.hubDockRegistration = getOverlayDock().register({
        id: "milxdyHub",
        label: t("appsHubLabel", "Apps"),
        icon: hubDockIcon(),
        stackable: false,
        title: t("appsHubTitle", "milXdy Apps"),
        active: false,
        onActivate: () => {
          openHubPanel();
        },
        onDeactivate: () => {
          closeHubPanel();
        }
      });
      getOverlayDock().setSettingsAction("milxdy.addApps", {
        label: t("appsHubAddApps", "Add Apps"),
        title: t("appsHubOpenTitle", "Open milXdy Apps Hub"),
        onActivate: openHubPanel
      });
      getOverlayDock().setSettingsAction("milxdy.resetAppPositions", {
        label: t("appsHubResetWindows", "Reset app positions"),
        title: t("appsHubResetWindowsTitle", "Reset saved overlay app window placement"),
        onActivate: () => void resetAppPositions()
      });
      state.runtimeDisposables.add(() => getOverlayDock().setSettingsAction("milxdy.addApps", null));
      state.runtimeDisposables.add(() => getOverlayDock().setSettingsAction("milxdy.resetAppPositions", null));
    }
    function registerHideAllDockMetadata() {
      if (state.hideAllDockRegistration) {
        state.hideAllDockRegistration.update({
          label: t("appsHubHideAll", "Hide all"),
          title: t("appsHubHideAllTitle", "Hide all open milXdy apps")
        });
        return;
      }
      state.hideAllDockRegistration = getOverlayDock().register({
        id: "milxdyHideAll",
        label: t("appsHubHideAll", "Hide all"),
        icon: "hide all",
        stackable: false,
        beforeId: "milxdyHub",
        title: t("appsHubHideAllTitle", "Hide all open milXdy apps"),
        active: false,
        onActivate: () => {
          void hideAllOverlayApps();
        }
      });
    }
    async function hideAllOverlayApps() {
      closeHubPanel();
      const closers = state.apps.filter((app) => app.dock && app.available !== false).map((app) => {
        const module = state.loaded.get(app.id);
        state.dockRegistrations.get(app.id)?.update({ active: false });
        return module?.close ? Promise.resolve(module.close()) : Promise.resolve();
      });
      await Promise.allSettled(closers);
      recordRuntimeDiagnostic("dock.hideAll", {
        appCount: closers.length,
        updatedAt: Date.now()
      });
    }
    async function resetAppPositions() {
      await resetOverlayAppLayouts();
      recordRuntimeDiagnostic("hub.resetAppPositions", {
        updatedAt: Date.now()
      });
      renderHubPanel();
    }
    function openHubPanel() {
      ensureHubPanel();
      renderHubPanel();
      state.hubDockRegistration?.update({ active: true, title: t("appsHubTitle", "milXdy Apps") });
    }
    function closeHubPanel() {
      const root = state.hubPanelRoot;
      state.hubPanelRoot = null;
      state.hubDockRegistration?.update({ active: false });
      animateOverlayAppClose(root, () => root?.remove());
    }
    function ensureHubPanel() {
      ensureOverlayAppChromeStyles();
      let root = state.hubPanelRoot;
      if (root?.isConnected) return root;
      root = document.getElementById(HUB_PANEL_ID);
      if (!root) {
        root = document.createElement("aside");
        root.id = HUB_PANEL_ID;
        root.className = "milxdy-app-hub-panel milxdy-overlay-app-shell";
        prepareOverlayAppRoot(root);
        root.setAttribute("role", "region");
        root.setAttribute("aria-label", t("appsHubTitle", "milXdy Apps"));
      } else {
        root.classList.add("milxdy-overlay-app-shell");
      }
      state.hubPanelRoot = root;
      document.documentElement.append(root);
      return root;
    }
    function renderHubPanel() {
      const root = state.hubPanelRoot;
      if (!root?.isConnected) return;
      const dockSide = getOverlayDock().getSide();
      root.dataset.side = dockSide;
      root.style.setProperty("--milxdy-overlay-app-transform-origin", dockSide === "right" ? "top right" : "top left");
      root.innerHTML = "";
      const header = document.createElement("div");
      header.className = "milxdy-app-hub-header";
      const title = document.createElement("strong");
      title.textContent = t("appsHubLabel", "Apps");
      const headerActions = document.createElement("div");
      headerActions.className = "milxdy-app-hub-header-actions";
      const settings = document.createElement("button");
      settings.type = "button";
      settings.className = "milxdy-app-hub-settings-button";
      settings.title = t("appsHubDockSettings", "Dock settings");
      settings.setAttribute("aria-label", t("appsHubDockSettings", "Dock settings"));
      settings.setAttribute("aria-expanded", String(state.hubDockSettingsOpen));
      settings.textContent = "\u2699";
      settings.addEventListener("click", () => {
        state.hubDockSettingsOpen = !state.hubDockSettingsOpen;
        renderHubPanel();
      });
      const close = document.createElement("button");
      close.type = "button";
      close.textContent = t("appsHubMinimize", "Minimize");
      close.title = t("appsHubMinimizeApps", "Minimize Apps");
      close.setAttribute("aria-label", t("appsHubMinimizeApps", "Minimize Apps"));
      close.addEventListener("click", closeHubPanel);
      headerActions.append(settings, close);
      header.append(title, headerActions);
      if (state.firstRunPending) {
        const firstRun = document.createElement("section");
        firstRun.className = "milxdy-app-hub-first-run";
        const heading = document.createElement("strong");
        heading.textContent = t("appsHubLightStart", "Light Start");
        const copy = document.createElement("p");
        copy.textContent = t("appsHubLightStartCopy", "Choose a default app set and rail pins. Runtime performance stays controlled by the Performance setting.");
        const actions = presetActions();
        const skip = document.createElement("button");
        skip.type = "button";
        skip.textContent = t("appsHubKeepDefaults", "Keep defaults");
        skip.addEventListener("click", () => completeFirstRun("skipped"));
        actions.append(skip);
        firstRun.append(heading, copy, actions);
        root.append(header, firstRun);
      } else {
        root.append(header);
      }
      if (state.hubDockSettingsOpen) {
        const dockSettings = getOverlayDock().createSettingsPanel(renderHubPanel);
        dockSettings.classList.add("milxdy-app-hub-dock-settings");
        dockSettings.append(appHubSetupSettings());
        root.append(dockSettings);
      }
      root.append(appHubRuntimeSummary());
      const search = document.createElement("label");
      search.className = "milxdy-app-hub-search";
      const searchLabel = document.createElement("span");
      searchLabel.textContent = t("appsHubSearchApps", "Search apps");
      const searchInput = document.createElement("input");
      searchInput.type = "search";
      searchInput.placeholder = t("appsHubSearchPlaceholder", "Search by name, category, data, or permissions");
      searchInput.value = state.hubSearchQuery;
      searchInput.addEventListener("input", () => {
        state.hubSearchQuery = searchInput.value;
        renderHubPanel();
        const nextInput = state.hubPanelRoot?.querySelector(".milxdy-app-hub-search input");
        nextInput?.focus();
        const position = nextInput?.value.length ?? 0;
        nextInput?.setSelectionRange(position, position);
      });
      search.append(searchLabel, searchInput);
      root.append(search);
      const list = document.createElement("div");
      list.className = "milxdy-app-hub-list";
      const hubApps = state.apps.filter((candidate) => candidate.hub).filter((app) => appMatchesHubSearch(app, state.hubSearchQuery));
      const railApps = orderedHubRailApps(hubApps);
      const featureApps = hubApps.filter((app) => !isHubRailApp(app));
      appendHubSection(list, "Apps", railApps);
      appendHubSection(list, "Features", featureApps);
      if (hubApps.length === 0) {
        const empty = document.createElement("p");
        empty.className = "milxdy-app-hub-empty";
        empty.textContent = t("appsHubNoMatches", "No apps match that search.");
        list.append(empty);
      }
      root.append(list);
      markOverlayAppLayoutReady(root, true);
    }
    function orderedHubRailApps(apps2) {
      const byId = new Map(apps2.filter(isHubRailApp).map((app) => [app.id, app]));
      const ordered = [];
      for (const id of getOverlayDock().getAppOrder()) {
        const app = byId.get(id);
        if (!app) continue;
        ordered.push(app);
        byId.delete(id);
      }
      ordered.push(...Array.from(byId.values()));
      return ordered;
    }
    function appendHubSection(list, label, apps2) {
      if (!apps2.length) return;
      const section = document.createElement("section");
      section.className = "milxdy-app-hub-section";
      section.dataset.section = label.toLowerCase();
      const heading = document.createElement("div");
      heading.className = "milxdy-app-hub-section-title";
      const headingLabel = document.createElement("strong");
      headingLabel.textContent = hubSectionLabel(label);
      heading.append(headingLabel);
      if (label === "Apps") {
        const hint = document.createElement("span");
        hint.textContent = t("appsHubReorderHint", "reorder to change stacking priority");
        heading.append(hint);
      }
      section.append(heading);
      for (const app of apps2) section.append(appHubCard(app));
      list.append(section);
    }
    function isHubRailApp(app) {
      return Boolean(app.dock && app.hub?.rail.supported !== false);
    }
    function appDisplayName(app) {
      return tx(app.name);
    }
    function appDockLabel(app) {
      return tx(app.dock?.label || app.name);
    }
    function appDescription(app) {
      return tx(app.hub?.shortDescription || app.description);
    }
    function hubSectionLabel(label) {
      if (label === "Apps") return t("appsHubSectionApps", "Apps");
      if (label === "Features") return t("appsHubSectionFeatures", "Features");
      return label;
    }
    function presetButton(label, preset) {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = label;
      button.addEventListener("click", () => applyAppPreset(preset));
      return button;
    }
    function presetActions() {
      const actions = document.createElement("div");
      actions.className = "milxdy-app-hub-preset-actions";
      actions.append(
        presetButton(t("appsHubLiteApps", "Lite apps"), "lite"),
        presetButton(t("appsHubBalancedApps", "Balanced apps"), "balanced"),
        presetButton(t("appsHubAllApps", "All apps"), "full")
      );
      return actions;
    }
    function appHubSetupSettings() {
      const section = document.createElement("section");
      section.className = "milxdy-app-hub-setup-settings";
      const title = document.createElement("strong");
      title.textContent = t("appsHubSetup", "Setup");
      const detail = document.createElement("span");
      detail.textContent = t("appsHubSetupDetail", "Reapply app enablement and default rail pins without changing runtime performance.");
      section.append(title, detail, presetActions());
      return section;
    }
    function appHubRuntimeSummary() {
      const summary = document.createElement("section");
      summary.className = "milxdy-app-hub-runtime";
      summary.dataset.performanceMode = state.performanceMode;
      const loadedCount = state.loaded.size;
      const loadingCount = state.loading.size;
      const enabledCount = state.enabledApps.size;
      const pinnedCount = currentRailPins().filter((id) => state.enabledApps.has(id)).length;
      const failedCount = diagnostics().filter((app) => app.state === "failed").length;
      const title = document.createElement("strong");
      title.textContent = t("appsHubRuntimeTitle", "Runtime: $1", [state.performanceMode]);
      const meta = document.createElement("span");
      meta.textContent = t(
        "appsHubRuntimeMeta",
        "$1 enabled | $2 pinned | $3 loaded | $4 loading$5",
        [
          enabledCount,
          pinnedCount,
          loadedCount,
          loadingCount,
          failedCount ? t("appsHubRuntimeFailed", " | $1 failed", [failedCount]) : ""
        ]
      );
      summary.append(title, meta);
      return summary;
    }
    function appHubCard(app) {
      const card = document.createElement("section");
      card.className = "milxdy-app-hub-card";
      card.dataset.hubAppId = app.id;
      card.dataset.tier = isHubRailApp(app) ? "app" : "feature";
      card.dataset.available = String(app.available !== false);
      card.dataset.enabled = String(state.enabledApps.has(app.id));
      card.dataset.pinned = String(isRailPinned(app));
      card.dataset.expanded = String(state.hubExpandedApps.has(app.id));
      const icon = document.createElement("span");
      icon.className = "milxdy-app-hub-icon";
      if (app.dock?.icon) {
        const image = document.createElement("img");
        image.className = "milxdy-app-hub-icon-img";
        image.src = runtimeAssetUrl(resolveAppIconAsset(app.dock.icon));
        image.alt = "";
        image.decoding = "async";
        icon.appendChild(image);
      } else {
        icon.textContent = (appDockLabel(app) || appDisplayName(app)).slice(0, 1).toUpperCase();
      }
      const summary = document.createElement("button");
      summary.className = "milxdy-app-hub-card-summary";
      summary.type = "button";
      summary.setAttribute("aria-expanded", String(state.hubExpandedApps.has(app.id)));
      summary.setAttribute("aria-label", `${state.hubExpandedApps.has(app.id) ? t("appsHubCollapse", "Collapse") : t("appsHubExpand", "Expand")} ${appDisplayName(app)}`);
      if (isHubRailApp(app)) {
        const dragHandle = document.createElement("span");
        dragHandle.className = "milxdy-app-hub-drag-handle";
        dragHandle.title = t("appsHubDragReorder", "Drag to reorder app stacking");
        dragHandle.setAttribute("aria-hidden", "true");
        dragHandle.textContent = "\u22EE\u22EE";
        dragHandle.addEventListener("pointerdown", (event) => startHubAppDrag(event, app.id));
        summary.append(dragHandle);
      }
      const summaryTitle = document.createElement("strong");
      summaryTitle.textContent = appDisplayName(app);
      const expandIcon = document.createElement("span");
      expandIcon.className = "milxdy-app-hub-expand-icon";
      summary.append(icon, summaryTitle, expandIcon);
      summary.addEventListener("click", () => {
        if (state.hubExpandedApps.has(app.id)) state.hubExpandedApps.delete(app.id);
        else state.hubExpandedApps.add(app.id);
        renderHubPanel();
      });
      const body = document.createElement("div");
      body.className = "milxdy-app-hub-body";
      const enableControl = appHubEnableControl(app);
      const description = document.createElement("p");
      description.textContent = appDescription(app);
      const meta = document.createElement("span");
      meta.textContent = `${tx(app.hub?.category || "app")} | ${app.available === false ? t("appsHubUnavailableBuild", "Unavailable in this build") : state.enabledApps.has(app.id) ? t("appsHubOn", "On") : t("appsHubOff", "Off")}`;
      const notes = appHubMetadataNotes(app);
      const runtime = document.createElement("span");
      runtime.className = "milxdy-app-hub-runtime-state";
      runtime.textContent = appRuntimeSummary(app);
      if (enableControl) body.append(enableControl);
      body.append(description, meta, notes);
      if (app.available === false && app.unavailableReason) {
        const unavailable = document.createElement("span");
        unavailable.className = "milxdy-app-hub-unavailable";
        unavailable.textContent = tx(app.unavailableReason);
        body.append(unavailable);
      }
      body.append(runtime);
      const controls = document.createElement("div");
      controls.className = "milxdy-app-hub-controls";
      if (app.available !== false && app.dock && app.hub?.rail.supported !== false) {
        const pin = document.createElement("button");
        pin.type = "button";
        pin.textContent = isRailPinned(app) ? t("appsHubUnpin", "Unpin") : t("appsHubPin", "Pin");
        pin.disabled = !state.enabledApps.has(app.id);
        pin.addEventListener("click", () => setRailPinned(app.id, !isRailPinned(app)));
        controls.append(pin);
      }
      if (app.available !== false && app.dock && state.enabledApps.has(app.id)) {
        const open = document.createElement("button");
        open.type = "button";
        open.textContent = t("appsHubOpen", "Open");
        open.addEventListener("click", () => {
          void loadApp(app, "hubOpen").then((module) => Promise.resolve(module?.open?.()));
        });
        controls.append(open);
      }
      if (app.available !== false && hasResettableStorage(app)) {
        const reset = document.createElement("button");
        reset.type = "button";
        reset.textContent = t("appsHubReset", "Reset");
        reset.title = t("appsHubResetSettings", "Reset app settings");
        reset.addEventListener("click", () => resetAppSettings(app));
        controls.append(reset);
      }
      body.append(appHubDetails(app));
      card.append(summary, body, controls);
      return card;
    }
    function appHubEnableControl(app) {
      const row = document.createElement("div");
      row.className = "milxdy-app-hub-enable-row";
      const toggle = document.createElement("button");
      toggle.type = "button";
      toggle.className = "milxdy-app-hub-switch";
      const switchKnob = document.createElement("span");
      switchKnob.className = "milxdy-app-hub-switch-knob";
      const switchText = document.createElement("span");
      switchText.className = "milxdy-app-hub-switch-text";
      const detail = document.createElement("span");
      detail.className = "milxdy-app-hub-enable-detail";
      if (app.available === false) {
        toggle.disabled = true;
        toggle.dataset.checked = "false";
        toggle.setAttribute("role", "switch");
        toggle.setAttribute("aria-checked", "false");
        toggle.setAttribute("aria-disabled", "true");
        toggle.setAttribute("aria-label", t("appsHubUnavailableAria", "$1 unavailable in this build", [appDisplayName(app)]));
        switchText.textContent = t("appsHubUnavailable", "Unavailable");
        detail.textContent = app.unavailableReason ? tx(app.unavailableReason) : t("appsHubCannotEnable", "This app cannot be enabled right now.");
      } else if (!app.setEnabled) {
        toggle.disabled = true;
        toggle.dataset.checked = "true";
        toggle.setAttribute("role", "switch");
        toggle.setAttribute("aria-checked", "true");
        toggle.setAttribute("aria-disabled", "true");
        toggle.setAttribute("aria-label", t("appsHubAlwaysOnAria", "$1 is always on", [appDisplayName(app)]));
        switchText.textContent = t("appsHubAlwaysOn", "Always on");
        detail.textContent = t("appsHubCoreFeature", "Core feature");
      } else {
        const enabled = state.enabledApps.has(app.id);
        const performanceBlock = enabled ? null : appEnableBlockedByPerformance(app);
        toggle.dataset.checked = String(enabled);
        toggle.setAttribute("role", "switch");
        toggle.setAttribute("aria-checked", String(enabled));
        if (performanceBlock) {
          toggle.dataset.performanceBlocked = "true";
          toggle.setAttribute("aria-disabled", "true");
        }
        toggle.setAttribute("aria-label", performanceBlock || t(enabled ? "appsHubDisableAria" : "appsHubEnableAria", `${enabled ? "Disable" : "Enable"} $1`, [appDisplayName(app)]));
        toggle.title = performanceBlock || "";
        switchText.textContent = enabled ? t("appsHubOn", "On") : t("appsHubOff", "Off");
        detail.textContent = performanceBlock || (enabled ? t("appsHubDisableDetail", "Click to disable this app.") : t("appsHubEnableDetail", "Click to enable this app."));
        toggle.addEventListener("click", () => setAppEnabled(app, !state.enabledApps.has(app.id)));
      }
      toggle.append(switchKnob, switchText);
      row.append(toggle, detail);
      return row;
    }
    function startHubAppDrag(event, appId) {
      if (event.button !== 0) return;
      event.preventDefault();
      event.stopPropagation();
      state.hubAppDrag = { appId, pointerId: event.pointerId, moved: false };
      const target = event.currentTarget instanceof HTMLElement ? event.currentTarget : null;
      target?.setPointerCapture?.(event.pointerId);
      document.documentElement.dataset.milxdyHubReordering = "true";
      window.addEventListener("pointermove", moveHubAppDrag);
      window.addEventListener("pointerup", endHubAppDrag);
      window.addEventListener("pointercancel", endHubAppDrag);
    }
    function moveHubAppDrag(event) {
      const drag = state.hubAppDrag;
      if (!drag || drag.pointerId !== event.pointerId) return;
      const target = document.elementFromPoint(event.clientX, event.clientY)?.closest('.milxdy-app-hub-card[data-tier="app"][data-hub-app-id]');
      const targetId = target?.dataset.hubAppId;
      if (!targetId || targetId === drag.appId) return;
      drag.moved = true;
      const order = getOverlayDock().getAppOrder();
      const from = order.indexOf(drag.appId);
      const to = order.indexOf(targetId);
      if (from < 0 || to < 0) return;
      order.splice(from, 1);
      order.splice(to, 0, drag.appId);
      getOverlayDock().setAppOrder(order);
      renderHubPanel();
    }
    function endHubAppDrag(event) {
      if (!state.hubAppDrag || state.hubAppDrag.pointerId !== event.pointerId) return;
      state.hubAppDrag = null;
      delete document.documentElement.dataset.milxdyHubReordering;
      window.removeEventListener("pointermove", moveHubAppDrag);
      window.removeEventListener("pointerup", endHubAppDrag);
      window.removeEventListener("pointercancel", endHubAppDrag);
    }
    function appMatchesHubSearch(app, query) {
      const normalized = query.trim().toLowerCase();
      if (!normalized) return true;
      const searchable = [
        app.name,
        appDisplayName(app),
        app.id,
        app.description,
        appDescription(app),
        app.hub?.category,
        tx(app.hub?.category || ""),
        app.hub?.shortDescription,
        app.hub?.longDescription,
        app.available === false ? "unavailable off disabled" : state.enabledApps.has(app.id) ? "enabled on" : "disabled off",
        ...app.hub?.privacyLabels || [],
        ...app.hub?.permissionNotes || [],
        ...app.hub?.dataNotes || [],
        ...app.hub?.remoteServices || [],
        ...app.hub?.localStorageNotes || [],
        ...app.permissions?.hosts || [],
        ...app.loadTriggers
      ].filter(Boolean).join(" ").toLowerCase();
      return searchable.includes(normalized);
    }
    function appHubDetails(app) {
      const details = document.createElement("div");
      details.className = "milxdy-app-hub-details";
      details.append(
        appHubDetailRow("Does", tx(app.hub?.longDescription || app.description)),
        appHubDetailRow("Performance", t("appsHubPerformanceDetail", "Startup $1; per-surface $2; network $3; worker $4; DOM $5.", [tx(app.cost.startup), tx(app.cost.perSurface), tx(app.cost.network), tx(app.cost.worker), tx(app.cost.domWrite)])),
        appHubDetailRow("Loads", listText(app.loadTriggers)),
        appHubDetailRow("Data", listText(app.hub?.dataNotes)),
        appHubDetailRow("Permissions", listText(app.hub?.permissionNotes) || listText(app.permissions?.hosts)),
        appHubDetailRow("Storage", listText(app.hub?.localStorageNotes) || storageKeySummary(app)),
        appHubDetailRow("Build", app.available === false ? tx(app.unavailableReason || "Unavailable in this build.") : tx("Included in this build."))
      );
      return details;
    }
    function appHubDetailRow(label, value) {
      const row = document.createElement("div");
      row.className = "milxdy-app-hub-detail-row";
      const term = document.createElement("strong");
      term.textContent = tx(label);
      const text = document.createElement("span");
      text.textContent = value || t("appsHubNotDeclared", "Not declared.");
      row.append(term, text);
      return row;
    }
    function appHubMetadataNotes(app) {
      const notes = document.createElement("div");
      notes.className = "milxdy-app-hub-notes";
      notes.append(
        appHubNote(t("appsHubCostNote", "Cost $1/$2", [tx(app.cost.startup), tx(app.cost.perSurface)])),
        appHubNote(tx(app.dock && app.hub?.rail.supported !== false ? "Rail app" : "No rail"))
      );
      for (const label of app.hub?.privacyLabels || []) {
        notes.append(appHubNote(tx(label.replace(/-/g, " "))));
      }
      for (const service of app.hub?.remoteServices || []) {
        notes.append(appHubNote(service));
      }
      return notes;
    }
    function appHubNote(text) {
      const note = document.createElement("span");
      note.className = "milxdy-app-hub-note";
      note.textContent = text;
      return note;
    }
    function listText(values) {
      return values?.filter(Boolean).map((value) => tx(value)).join("; ") || "";
    }
    function hasResettableStorage(app) {
      const keys = appStorageKeys(app);
      return keys.local.length > 0 || keys.sync.length > 0;
    }
    function appStorageKeys(app) {
      return {
        local: app.storageKeys.local || [],
        sync: app.storageKeys.sync || []
      };
    }
    function storageKeySummary(app) {
      const storageKeys = appStorageKeys(app);
      const keys = [
        ...storageKeys.local.map((key) => `local:${key}`),
        ...storageKeys.sync.map((key) => `sync:${key}`)
      ];
      return keys.join("; ");
    }
    function appRuntimeSummary(app) {
      const diagnostic = state.diagnostics.get(app.id);
      const parts = [
        tx(app.available === false ? "app:unavailable" : "app:available"),
        t("appsHubRuntimeState", "state:$1", [tx(diagnostic?.state || "pending")]),
        tx(isRailPinned(app) ? "rail:pinned" : "rail:hidden"),
        t("appsHubRuntimeLoad", "load:$1", [app.loadTriggers.map((trigger) => tx(trigger)).join(",")]),
        t("appsHubRuntimeCost", "cost:$1/$2", [tx(app.cost.startup), tx(app.cost.perSurface)])
      ];
      if (diagnostic?.deferredReason) parts.push(t("appsHubRuntimeDefer", "defer:$1", [tx(diagnostic.deferredReason)]));
      if (diagnostic?.loadMs !== void 0) parts.push(`loadMs:${diagnostic.loadMs}`);
      if (state.pendingSurfaceImports.has(app.id)) parts.push(tx("surface:pending"));
      if (state.loading.has(app.id)) parts.push(tx("import:loading"));
      if (state.loaded.has(app.id)) parts.push(tx("import:loaded"));
      return parts.join(" | ");
    }
    function appEnableBlockedByPerformance(app) {
      if (app.available === false || !app.setEnabled) return null;
      if (app.id === "reminetChat" && state.performanceMode !== "fast") return null;
      if (allowsFastModerateSurfaceImport(app)) return null;
      if (state.performanceMode === "fast" && app.loadTriggers.includes("surface") && !isCheapSurfaceImport(app)) {
        return tx("Please change your performance settings to enable");
      }
      if (app.cost.startup === "heavy" && app.loadTriggers.includes("startup") && !state.effectiveBudget.allowHeavyStartup) {
        return tx("Please change your performance settings to enable");
      }
      if (app.cost.perSurface === "heavy" && app.loadTriggers.includes("surface") && !state.effectiveBudget.allowHeavySurfaceImports) {
        return tx("Please change your performance settings to enable");
      }
      if (app.cost.worker === "heavy" && state.performanceMode !== "full" && state.performanceMode !== "developer") {
        return tx("Please change your performance settings to enable");
      }
      if (app.cost.domWrite === "large" && app.loadTriggers.includes("surface") && !state.effectiveBudget.allowHeavySurfaceImports) {
        return tx("Please change your performance settings to enable");
      }
      return null;
    }
    function shouldLoadAtStartup(app) {
      if (!app.loadTriggers.includes("startup")) return false;
      if (app.cost.startup === "heavy" && !state.effectiveBudget.allowHeavyStartup) return false;
      if (app.cost.worker === "heavy" && !state.effectiveBudget.allowWorkerPreload) return false;
      return true;
    }
    function surfaceImportDecision(app, surface, surfaceIsWithinBudget) {
      if (state.loaded.has(app.id)) return { mode: "immediate" };
      if (state.loading.has(app.id)) return { mode: "blocked", reason: "importInFlight" };
      if (state.pendingSurfaceImports.has(app.id)) return { mode: "blocked", reason: "surfaceImportPending" };
      if (state.routeSurfaceImports >= state.effectiveBudget.maxSurfaceImportsPerRoute) return { mode: "blocked", reason: "routeImportCap" };
      if (!surfaceIsWithinBudget) return { mode: "blocked", reason: "offscreen" };
      const performanceBlock = surfaceDeliveryBlockedByPerformance(app, surface.kind);
      if (performanceBlock) return { mode: "blocked", reason: performanceBlock };
      if (state.performanceMode === "fast" && !isCheapSurfaceImport(app) && !allowsFastModerateSurfaceImport(app)) return { mode: "blocked", reason: "fastSurfaceCost" };
      if (state.performanceMode === "balanced" && shouldIdleSurfaceImport(app)) return { mode: "idle" };
      return { mode: "immediate" };
    }
    function reserveSurfaceImport(app) {
      state.routeSurfaceImports += 1;
      recordRuntimeDiagnostic(`surfaceImport.${app.id}`, {
        mode: state.performanceMode,
        startupBudgetActive: state.startupBudgetActive,
        routeImports: state.routeSurfaceImports,
        routeImportCap: state.effectiveBudget.maxSurfaceImportsPerRoute,
        updatedAt: Date.now()
      });
    }
    function scheduleIdleSurfaceImport(app, surface, surfaceIsWithinBudget, shouldDeliverSurface) {
      state.pendingSurfaceImports.add(app.id);
      reserveSurfaceImport(app);
      recordImportAvoided(app, `surface:${surface.kind}:idleDeferred`);
      scheduler.idle(() => {
        if (!state.pendingSurfaceImports.has(app.id)) return;
        state.pendingSurfaceImports.delete(app.id);
        if (state.disposed || !state.enabledApps.has(app.id)) {
          recordImportAvoided(app, `surface:${surface.kind}:idleDisabled`);
          return;
        }
        if (!surface.element.isConnected) {
          recordSurfaceSkip(app, surface, "idleDisconnected");
          return;
        }
        const stillWithinBudget = surfaceWithinBudget(surface);
        if (!stillWithinBudget) {
          recordSurfaceSkip(app, surface, "idleOffscreen");
          return;
        }
        void loadApp(app, `surfaceIdle:${surface.kind}`).then((loaded) => {
          if (loaded?.onSurface && shouldDeliverSurface) deliverSurface(app, loaded, surface, surfaceIsWithinBudget || stillWithinBudget);
        });
      }, { timeout: Math.max(state.effectiveBudget.idleSurfaceTimeoutMs, 1e3) });
    }
    function isCheapSurfaceImport(app) {
      return app.cost.perSurface === "cheap" && app.cost.network === "none" && app.cost.worker !== "heavy" && app.cost.domWrite === "small";
    }
    function allowsFastModerateSurfaceImport(app) {
      return app.id === "remistats";
    }
    function shouldIdleSurfaceImport(app) {
      return app.cost.perSurface !== "cheap" || app.cost.network !== "none" || app.cost.worker === "heavy" || app.cost.domWrite !== "small";
    }
    function surfaceDeliveryBlockedByPerformance(app, surfaceKind2) {
      if (state.performanceMode === "fast" && !isCheapSurfaceImport(app) && !allowsFastModerateSurfaceImport(app)) return "fastSurfaceCost";
      if (app.cost.perSurface === "heavy" && !state.effectiveBudget.allowHeavySurfaceImports) return "heavySurface";
      if (app.cost.worker === "heavy" && !state.effectiveBudget.allowWorkerPreload) return "heavyWorker";
      if (surfaceKind2 === "tweet" && app.cost.domWrite === "large" && !state.effectiveBudget.allowHeavySurfaceImports) return "largeDomWrite";
      return null;
    }
    function appDeliversSurface(app, surfaceKind2) {
      return app.deliverySurfaces ? app.deliverySurfaces.includes(surfaceKind2) : app.surfaces.includes(surfaceKind2);
    }
    function surfaceWithinBudget(surface) {
      if (surface.kind === "profile") return true;
      const rect = surface.element.getBoundingClientRect();
      const margin = state.effectiveBudget.visibleSurfaceMarginPx;
      return rect.bottom >= -margin && rect.top <= window.innerHeight + margin;
    }
    function scheduleIdlePreloads() {
      if (state.idlePreloadTimer !== null) {
        window.clearTimeout(state.idlePreloadTimer);
        state.idlePreloadTimer = null;
      }
      if (state.performanceMode !== "full" && state.performanceMode !== "developer") return;
      if (state.effectiveBudget.idlePreloadDelayMs === null || document.hidden) return;
      state.idlePreloadTimer = window.setTimeout(() => {
        state.idlePreloadTimer = null;
        for (const app of state.apps) {
          if (!app.loadTriggers.includes("idle") || state.loaded.has(app.id)) continue;
          if (app.cost.startup === "heavy" && !state.effectiveBudget.allowHeavyIdlePreload) {
            recordImportAvoided(app, "idle:heavy");
            continue;
          }
          void app.isEnabled().then((enabled) => {
            if (enabled) {
              void loadApp(app, "idle").finally(() => scheduleProgressiveIdlePreload());
            } else {
              scheduleProgressiveIdlePreload();
            }
          });
          break;
        }
      }, state.effectiveBudget.idlePreloadDelayMs);
    }
    function scheduleProgressiveIdlePreload() {
      if (state.performanceMode !== "full" && state.performanceMode !== "developer") return;
      if (state.disposed || document.hidden) return;
      scheduleIdlePreloads();
    }
    function deferredReason(app) {
      if (app.dock && app.loadTriggers.includes("dockOpen")) return "metadataDock";
      if (app.loadTriggers.includes("userAction")) return "userAction";
      if (app.loadTriggers.includes("surface")) return "surface";
      if (app.loadTriggers.includes("idle")) return "idle";
      return "performanceMode";
    }
    function shouldLoadForRoute(app, route) {
      if (!state.enabledApps.has(app.id) || state.loaded.has(app.id) || state.loading.has(app.id)) return false;
      if (!app.surfaces.includes("route") || !app.loadTriggers.includes("surface")) return false;
      if (app.id === "reminetChat") return isMessagesRoutePath(route.pathname);
      return false;
    }
    function isMessagesRoutePath(pathname) {
      return pathname === "/messages" || pathname.startsWith("/messages/") || pathname === "/i/chat" || pathname === "/i/chat/" || pathname.startsWith("/i/chat/");
    }
    function recordImportAvoided(app, reason) {
      const key = `${app.id}.${reason}`;
      state.importAvoidance[key] = (state.importAvoidance[key] || 0) + 1;
    }
    function recordSurfaceDelivery(app, surface) {
      const key = `${app.id}.${surface.kind}`;
      state.surfaceDeliveries[key] = (state.surfaceDeliveries[key] || 0) + 1;
    }
    function recordSurfaceSkip(app, surface, reason) {
      const key = `${app.id}.${surface.kind}.${reason}`;
      state.surfaceSkips[key] = (state.surfaceSkips[key] || 0) + 1;
    }
    function surfaceWasRecentlyDelivered(app, surface) {
      if (!state.effectiveBudget.dedupeSurfaceElements) return false;
      const deliveredApps = state.surfaceDeliveryCache.get(surface.element) || /* @__PURE__ */ new Set();
      if (deliveredApps.has(app.id)) {
        state.surfaceDeliveryStats.dedupedByElement += 1;
        return true;
      }
      deliveredApps.add(app.id);
      state.surfaceDeliveryCache.set(surface.element, deliveredApps);
      if (state.effectiveBudget.surfaceDedupeTtlMs > 0) {
        const now = Date.now();
        purgeExpiredSurfaceDeliveryKeys(now);
        const key = `${app.id}:${surface.cacheKey}`;
        const deliveredAt = state.surfaceDeliveryKeyCache.get(key);
        if (deliveredAt !== void 0 && now - deliveredAt < state.effectiveBudget.surfaceDedupeTtlMs) {
          state.surfaceDeliveryStats.dedupedByKey += 1;
          return true;
        }
        state.surfaceDeliveryKeyCache.set(key, now);
        state.surfaceDeliveryStats.keyCacheSize = state.surfaceDeliveryKeyCache.size;
      }
      return false;
    }
    function purgeExpiredSurfaceDeliveryKeys(now = Date.now()) {
      const ttl = state.effectiveBudget.surfaceDedupeTtlMs;
      if (ttl <= 0) {
        state.surfaceDeliveryKeyCache.clear();
        state.surfaceDeliveryStats.keyCacheSize = 0;
        return;
      }
      if (state.surfaceDeliveryKeyCache.size < 800) return;
      for (const [key, deliveredAt] of state.surfaceDeliveryKeyCache) {
        if (now - deliveredAt >= ttl) state.surfaceDeliveryKeyCache.delete(key);
      }
      if (state.surfaceDeliveryKeyCache.size > 1200) {
        const overflow = state.surfaceDeliveryKeyCache.size - 1200;
        let deleted = 0;
        for (const key of state.surfaceDeliveryKeyCache.keys()) {
          state.surfaceDeliveryKeyCache.delete(key);
          deleted += 1;
          if (deleted >= overflow) break;
        }
      }
      state.surfaceDeliveryStats.keyCacheSize = state.surfaceDeliveryKeyCache.size;
    }
    function measureSurfaceHeight(surface) {
      if (!state.effectiveBudget.diagnostics || surface.kind !== "tweet" || !surface.element.isConnected) return null;
      return Math.round(surface.element.getBoundingClientRect().height * 10) / 10;
    }
    function recordSurfaceHeightChange(app, surface, before) {
      if (before === null || surface.kind !== "tweet" || !surface.element.isConnected) return;
      const after = measureSurfaceHeight(surface);
      if (after === null) return;
      const delta = Math.round((after - before) * 10) / 10;
      if (Math.abs(delta) <= 1) return;
      state.tweetHeightChanges.push({
        appId: app.id,
        before,
        after,
        delta,
        cacheKey: surface.cacheKey,
        recordedAt: Date.now()
      });
      if (state.tweetHeightChanges.length > 100) state.tweetHeightChanges.splice(0, state.tweetHeightChanges.length - 100);
      flushDiagnosticsSoon();
    }
    function drainNetworkQueue() {
      if (state.disposed) {
        cancelNetworkQueue();
        return;
      }
      while (state.activeNetworkTasks < Math.max(1, state.effectiveBudget.networkConcurrency) && state.networkQueue.length > 0) {
        const task = state.networkQueue.shift();
        if (!task) return;
        if (task.canceled) {
          state.networkStats.canceled += 1;
          continue;
        }
        state.activeNetworkTasks += 1;
        state.networkStats.started += 1;
        state.networkStats.maxActive = Math.max(state.networkStats.maxActive, state.activeNetworkTasks);
        safeRuntimeMessage(task.message).then((response) => {
          finishNetworkTask(task, true);
          task.resolve(response);
        }, (error) => {
          finishNetworkTask(task, false);
          task.reject(error);
        }).finally(() => {
          state.activeNetworkTasks = Math.max(0, state.activeNetworkTasks - 1);
          drainNetworkQueue();
        });
      }
    }
    function finishNetworkTask(task, ok) {
      if (ok) state.networkStats.completed += 1;
      else state.networkStats.failed += 1;
      state.networkStats.lastLabel = task.label;
      state.networkStats.lastLatencyMs = Math.round((performance.now() - task.queuedAt) * 10) / 10;
      flushDiagnosticsSoon();
    }
    function cancelNetworkQueue() {
      for (const task of state.networkQueue.splice(0)) {
        task.canceled = true;
        state.networkStats.canceled += 1;
        task.resolve(null);
      }
    }
    function cancelNetworkQueueForApp(appId) {
      for (let index = state.networkQueue.length - 1; index >= 0; index -= 1) {
        const task = state.networkQueue[index];
        if (!task || task.appId !== appId) continue;
        state.networkQueue.splice(index, 1);
        task.canceled = true;
        state.networkStats.canceled += 1;
        task.resolve(null);
      }
    }
    function notifyLoadedAppOfRoute(app, module) {
      if (!module.onRouteChange) return;
      void Promise.resolve(module.onRouteChange(state.route)).finally(() => recordFeatureTiming(app.id, "route.initial", performance.now()));
    }
    function updateAppDiagnostics(app, loadState, values = {}) {
      state.diagnostics.set(app.id, {
        ...appDiagnosticsBase(app, loadState),
        ...values
      });
    }
    function flushDiagnosticsSoon() {
      if (state.diagnosticsTimer !== null) return;
      state.diagnosticsTimer = window.setTimeout(async () => {
        state.diagnosticsTimer = null;
        const stored = await safeLocalGet({ "milxdy.diagnostics.enabled": false });
        if (stored?.["milxdy.diagnostics.enabled"] !== true) return;
        await safeLocalSet({
          "milxdy.diagnostics.apps": diagnostics(),
          "milxdy.diagnostics.runtime": {
            mode: state.performanceMode,
            budget: state.budget,
            effectiveBudget: state.effectiveBudget,
            startupBudgetActive: state.startupBudgetActive,
            route: state.route,
            loadedApps: Array.from(state.loaded.keys()).sort(),
            loadingApps: Array.from(state.loading.keys()).sort(),
            loadedHeavyApps: loadedAppsByCost((app) => app.cost.startup === "heavy" || app.cost.perSurface === "heavy" || app.cost.domWrite === "large"),
            loadedWorkerHeavyApps: loadedAppsByCost((app) => app.cost.worker === "heavy"),
            loadedNetworkApps: loadedAppsByCost((app) => app.cost.network !== "none"),
            pendingSurfaceImports: Array.from(state.pendingSurfaceImports).sort(),
            deferredApps: diagnostics().filter((app) => app.state === "pending").map((app) => ({ id: app.id, reason: app.deferredReason })),
            importAvoidance: state.importAvoidance,
            surfaceCounts: state.surfaceCounts,
            surfaceDeliveries: state.surfaceDeliveries,
            surfaceSkips: state.surfaceSkips,
            activeSurfaceKinds: interestedSurfaceKinds(),
            idleQueueDepth: state.idleQueueDepth,
            idleQueueMaxDepth: state.idleQueueMaxDepth,
            idleScheduler: state.idleSchedulerStats,
            scaffold: state.tweetScaffoldStats,
            surfaceDelivery: state.surfaceDeliveryStats,
            surfaceDeliveryQueueDepth: Array.from(state.surfaceDeliveryQueues.entries()).reduce((depths, [appId, queue]) => {
              depths[appId] = queue.deliveries.length;
              return depths;
            }, {}),
            network: {
              ...state.networkStats,
              active: state.activeNetworkTasks,
              queuedDepth: state.networkQueue.length,
              concurrency: state.effectiveBudget.networkConcurrency
            },
            longTasks: state.longTasks.slice(-25),
            layoutShifts: state.layoutShifts.slice(-25),
            tweetHeightChanges: state.tweetHeightChanges.slice(-25),
            routeSurfaceImports: state.routeSurfaceImports,
            scanner: getTwitterScannerCounters(),
            updatedAt: Date.now()
          }
        });
      }, DIAGNOSTIC_FLUSH_MS);
    }
    function recordRuntimeDiagnostic(key, value) {
      void safeLocalGet({ "milxdy.diagnostics.enabled": false }).then((stored) => {
        if (stored?.["milxdy.diagnostics.enabled"] !== true) return;
        void safeLocalSet({ [`milxdy.diagnostics.${key}`]: value });
      });
    }
    function loadedAppsByCost(matches) {
      return state.apps.filter((app) => state.loaded.has(app.id) && matches(app)).map((app) => app.id).sort();
    }
    function configurePerformanceObservers() {
      state.longTaskObserver?.disconnect();
      state.layoutShiftObserver?.disconnect();
      state.longTaskObserver = null;
      state.layoutShiftObserver = null;
      state.longTasks = [];
      state.layoutShifts = [];
      if (!state.effectiveBudget.diagnostics || typeof PerformanceObserver === "undefined") return;
      try {
        state.longTaskObserver = new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            state.longTasks.push({
              startTime: Math.round(entry.startTime * 10) / 10,
              duration: Math.round(entry.duration * 10) / 10,
              name: entry.name
            });
          }
          if (state.longTasks.length > 100) state.longTasks.splice(0, state.longTasks.length - 100);
          flushDiagnosticsSoon();
        });
        state.longTaskObserver.observe({ entryTypes: ["longtask"] });
      } catch {
        state.longTaskObserver = null;
      }
      try {
        state.layoutShiftObserver = new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            const layoutShift = entry;
            if (layoutShift.hadRecentInput) continue;
            state.layoutShifts.push({
              startTime: Math.round(entry.startTime * 10) / 10,
              value: Math.round((layoutShift.value ?? 0) * 1e4) / 1e4,
              marker: layoutShiftMarker(layoutShift)
            });
          }
          if (state.layoutShifts.length > 100) state.layoutShifts.splice(0, state.layoutShifts.length - 100);
          flushDiagnosticsSoon();
        });
        state.layoutShiftObserver.observe({ type: "layout-shift", buffered: true });
      } catch {
        state.layoutShiftObserver = null;
      }
    }
    return { boot, loadApp, notifyRoute, dispose, diagnostics };
  }
  function createTweetScaffoldStats() {
    return {
      attempts: 0,
      skipsBySignature: 0,
      createdSlots: 0,
      createdBySlot: {},
      durationMs: 0,
      lastDurationMs: 0,
      maxDurationMs: 0
    };
  }
  function appDiagnosticsBase(app, state) {
    return {
      id: app.id,
      state,
      contentEntry: app.contentEntry,
      available: app.available !== false,
      unavailableReason: app.unavailableReason,
      hub: app.hub ? {
        category: app.hub.category,
        railSupported: app.hub.rail.supported,
        railDefaultPinned: app.hub.rail.defaultPinned,
        presets: app.hub.presets
      } : void 0
    };
  }
  function applyRuntimeDocumentMarkers(mode) {
    const root = document.documentElement;
    root.dataset.milxdyPerformanceMode = mode;
    root.dataset.milxdyVersion = true ? "0.2.1" : "unknown";
    root.dataset.milxdyBuildProfile = true ? "full" : "full";
    root.dataset.milxdyBuildTarget = true ? "chromium" : "chromium";
  }
  function createRuntimeScheduler(getBudget, isDisposed, updateDepth, stats) {
    const queue = [];
    let nextTaskId = 1;
    let drainCancel = null;
    const compactQueue = () => {
      for (let index = queue.length - 1; index >= 0; index -= 1) {
        if (queue[index]?.canceled) queue.splice(index, 1);
      }
      updateDepth(queue.length);
    };
    const scheduleDrain = () => {
      if (drainCancel || isDisposed() || queue.length === 0) return;
      const run = (deadline) => drain(deadline);
      if (typeof window.requestIdleCallback === "function") {
        const id = window.requestIdleCallback(run, { timeout: getBudget().idleSurfaceTimeoutMs });
        drainCancel = () => window.cancelIdleCallback?.(id);
      } else {
        const id = window.setTimeout(() => run(), 16);
        drainCancel = () => window.clearTimeout(id);
      }
    };
    const drain = (deadline) => {
      drainCancel = null;
      if (isDisposed()) {
        queue.length = 0;
        updateDepth(0);
        return;
      }
      compactQueue();
      stats.flushes += 1;
      const budget = getBudget();
      let processed = 0;
      while (queue.length > 0 && processed < budget.maxIdleTasksPerFrame) {
        const now = performance.now();
        const task = queue[0];
        if (!task) break;
        const timedOut = now - task.queuedAt >= task.timeoutMs;
        if (deadline && processed > 0 && deadline.timeRemaining() < 4 && !timedOut) break;
        queue.shift();
        updateDepth(queue.length);
        if (task.canceled) {
          stats.canceled += 1;
          continue;
        }
        stats.started += 1;
        try {
          task.callback();
        } finally {
          stats.completed += 1;
        }
        processed += 1;
      }
      if (queue.length > 0) scheduleDrain();
    };
    return {
      idle(callback, options) {
        if (isDisposed()) return () => void 0;
        const task = {
          id: nextTaskId,
          callback,
          queuedAt: performance.now(),
          timeoutMs: options?.timeout ?? getBudget().idleSurfaceTimeoutMs,
          canceled: false
        };
        nextTaskId += 1;
        queue.push(task);
        stats.queued += 1;
        stats.maxDepth = Math.max(stats.maxDepth, queue.length);
        updateDepth(queue.length);
        scheduleDrain();
        return () => {
          if (task.canceled) return;
          task.canceled = true;
          stats.canceled += 1;
          compactQueue();
        };
      },
      timeout(callback, delayMs) {
        const id = window.setTimeout(callback, delayMs);
        return () => window.clearTimeout(id);
      }
    };
  }
  function injectStylesheets(app) {
    for (const sheet of app.css || []) {
      if (document.getElementById(sheet.id)) continue;
      const link = document.createElement("link");
      link.id = sheet.id;
      link.rel = "stylesheet";
      link.href = chrome.runtime.getURL(sheet.path);
      document.documentElement.appendChild(link);
    }
  }
  function injectTweetScaffoldStyles() {
    if (document.getElementById(TWEET_SCAFFOLD_STYLE_ID)) return;
    const style = document.createElement("style");
    style.id = TWEET_SCAFFOLD_STYLE_ID;
    style.textContent = `
    [data-milxdy-tweet-slot] {
      box-sizing: border-box;
      contain: layout style paint;
    }
    [data-milxdy-tweet-slot="post-reading-action"]:empty,
    [data-milxdy-tweet-slot="remistats-badge"]:empty,
    [data-milxdy-tweet-slot="remistats-badge"][data-reminet-state="reserved"] {
      display: inline-flex;
      width: 0;
      min-width: 0;
      height: 0;
      margin: 0;
      padding: 0;
      overflow: visible;
      pointer-events: none;
      vertical-align: top;
    }
    [data-milxdy-tweet-slot="post-reading-header-action"] {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex: 0 0 22px;
      width: 22px;
      min-width: 22px;
      height: 20px;
      min-height: 20px;
      margin: 0;
      padding: 0;
      overflow: visible;
      pointer-events: none;
      vertical-align: middle;
    }
    [data-milxdy-post-reading-header-controls="true"] {
      align-items: center !important;
      min-height: 20px !important;
      height: 20px !important;
    }
    [data-milxdy-post-reading-header-controls="true"] [aria-label="Grok actions"],
    [data-milxdy-post-reading-header-controls="true"] [data-testid="caret"],
    [data-milxdy-post-reading-header-controls="true"] [data-milxdy-tweet-slot="post-reading-header-action"],
    [data-milxdy-post-reading-header-controls="true"] .post-reading-button {
      min-height: 20px !important;
      height: 20px !important;
    }
    [data-milxdy-tweet-slot="post-reading-header-action"] > .post-reading-button {
      pointer-events: auto;
    }
    [data-milxdy-tweet-slot="remistats-action-poke"] {
      display: flex;
      position: relative;
      align-items: center;
      justify-content: flex-start;
      flex: 1 1 0%;
      align-self: center;
      width: auto;
      min-width: 0;
      height: 0;
      margin: 0;
      overflow: visible;
      pointer-events: none;
      opacity: 0;
    }
    #${HUB_PANEL_ID} {
      --milxdy-hub-face: #1f222a;
      --milxdy-hub-panel: #101218;
      --milxdy-hub-list: #08090d;
      --milxdy-hub-input: #08090d;
      --milxdy-hub-border-light: #454953;
      --milxdy-hub-border-dark: #050608;
      --milxdy-hub-outline: #8f7932;
      --milxdy-hub-title: #081d68;
      --milxdy-hub-title-text: #fff2b8;
      --milxdy-hub-button: #20232b;
      --milxdy-hub-row: #101218;
      --milxdy-hub-row-hover: #1b1d1d;
      --milxdy-hub-row-line: rgba(191, 151, 38, 0.48);
      --milxdy-hub-text: #f2ecd5;
      --milxdy-hub-muted: rgba(242, 236, 213, 0.62);
      --milxdy-hub-soft: rgba(242, 236, 213, 0.76);
      --milxdy-hub-accent: #f0b72d;
      --milxdy-hub-button-border: rgba(191, 151, 38, 0.52);
      --milxdy-hub-switch-on: #0f6b52;
      --milxdy-hub-switch-on-border: #69e0af;
      --milxdy-hub-switch-on-text: #ffffff;
      --milxdy-hub-font-ui: TwitterChirp, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      position: fixed;
      top: 16px;
      bottom: 136px;
      width: min(360px, calc(100vw - 92px));
      z-index: 2147483002;
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
      gap: 8px;
      padding: 10px;
      color: var(--milxdy-hub-text, var(--milxdy-text, #eef0ff));
      background: var(--milxdy-hub-face);
      border: 2px solid var(--milxdy-hub-outline);
      border-radius: 0;
      box-shadow:
        inset 2px 2px 0 var(--milxdy-hub-border-light),
        inset -2px -2px 0 var(--milxdy-hub-border-dark),
        8px 8px 0 rgba(0, 0, 0, 0.34);
      font-family: var(--milxdy-hub-font-ui);
    }
    html[data-milxdy-locale-script="cyrillic"] #${HUB_PANEL_ID} {
      --milxdy-hub-font-ui: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Noto Sans", Arial, sans-serif;
    }
    html[data-milxdy-locale-script="cjk"] #${HUB_PANEL_ID} {
      --milxdy-hub-font-ui: -apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans JP", "Hiragino Sans", "Yu Gothic", Meiryo, sans-serif;
    }
    #${HUB_PANEL_ID}[data-side="left"] { left: 76px; }
    #${HUB_PANEL_ID}[data-side="right"] { right: 76px; }
    .milxdy-app-hub-header {
      display: flex;
      align-items: center;
      gap: 10px;
      justify-content: space-between;
      min-height: 34px;
      margin: -4px -4px 4px;
      padding: 3px 4px 3px 9px;
      border: 2px solid var(--milxdy-hub-outline);
      background: var(--milxdy-hub-title);
      box-shadow:
        inset 2px 2px 0 var(--milxdy-hub-border-light),
        inset -2px -2px 0 rgba(0, 0, 0, 0.76);
    }
    .milxdy-app-hub-header strong {
      color: var(--milxdy-hub-title-text);
      font-size: 15px;
      line-height: 1.2;
      text-transform: none;
    }
    .milxdy-app-hub-header-actions {
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .milxdy-app-hub-settings-button {
      display: inline-grid;
      width: 34px;
      min-height: 34px;
      place-items: center;
      padding: 0;
      font-family: "Segoe UI Symbol", "Apple Symbols", var(--milxdy-font-ui, system-ui, sans-serif);
      font-size: 20px;
      line-height: 1;
    }
    #${HUB_PANEL_ID} .milxdy-app-hub-dock-settings {
      position: static;
      display: grid;
      width: auto;
      box-sizing: border-box;
      padding: 10px;
      border: 2px solid var(--milxdy-hub-outline);
      border-radius: 0;
      background: var(--milxdy-hub-panel);
      color: inherit;
      box-shadow:
        inset 1px 1px 0 var(--milxdy-hub-border-dark),
        inset -1px -1px 0 var(--milxdy-hub-border-light);
    }
    #${HUB_PANEL_ID} .milxdy-app-hub-dock-settings button {
      min-height: 30px;
      border: 1px solid var(--milxdy-hub-button-border);
      border-radius: 0;
      background: var(--milxdy-hub-button);
      color: inherit;
      cursor: pointer;
      font: inherit;
      font-size: 12px;
      line-height: 1;
    }
    .milxdy-app-hub-list {
      display: flex;
      flex-direction: column;
      gap: 0;
      overflow: auto;
      padding: 3px;
      border: 2px solid var(--milxdy-hub-outline);
      background: var(--milxdy-hub-list);
      box-shadow:
        inset 2px 2px 0 var(--milxdy-hub-border-dark),
        inset -2px -2px 0 rgba(255, 244, 207, 0.12);
      scrollbar-width: auto;
      scrollbar-color: var(--milxdy-hub-outline) var(--milxdy-hub-panel);
    }
    .milxdy-app-hub-list::-webkit-scrollbar {
      width: 16px;
    }
    .milxdy-app-hub-list::-webkit-scrollbar-track {
      border-left: 1px solid var(--milxdy-hub-border-dark);
      background: var(--milxdy-hub-panel);
    }
    .milxdy-app-hub-list::-webkit-scrollbar-thumb {
      border: 2px solid var(--milxdy-hub-panel);
      background: var(--milxdy-hub-outline);
      box-shadow:
        inset 1px 1px 0 var(--milxdy-hub-border-light),
        inset -1px -1px 0 var(--milxdy-hub-border-dark);
    }
    .milxdy-app-hub-section {
      display: grid;
      gap: 0;
      border-bottom: 2px solid var(--milxdy-hub-outline);
    }
    .milxdy-app-hub-section:last-child {
      border-bottom: 0;
    }
    .milxdy-app-hub-section-title {
      position: sticky;
      top: 0;
      z-index: 2;
      display: flex;
      align-items: center;
      justify-content: flex-start;
      gap: 6px;
      padding: 5px 7px;
      border-bottom: 1px solid var(--milxdy-hub-row-line);
      background: var(--milxdy-hub-panel);
      color: var(--milxdy-hub-accent);
      line-height: 1.2;
    }
    .milxdy-app-hub-section-title strong {
      font-size: 11px;
      line-height: 1.2;
      text-transform: uppercase;
    }
    .milxdy-app-hub-section-title span {
      color: var(--milxdy-hub-muted);
      font-size: 10px;
      line-height: 1.2;
      text-transform: none;
      white-space: nowrap;
    }
    .milxdy-app-hub-search {
      display: flex;
      flex-direction: column;
      gap: 5px;
      padding: 8px 10px;
      border: 2px solid var(--milxdy-hub-outline);
      border-radius: 0;
      background: var(--milxdy-hub-panel);
      box-shadow:
        inset 1px 1px 0 var(--milxdy-hub-border-dark),
        inset -1px -1px 0 var(--milxdy-hub-border-light);
    }
    .milxdy-app-hub-search span {
      color: var(--milxdy-hub-muted);
      font-size: 11px;
      font-weight: 700;
      line-height: 1.2;
    }
    .milxdy-app-hub-search input {
      min-height: 32px;
      box-sizing: border-box;
      border: 2px solid var(--milxdy-hub-outline);
      border-radius: 0;
      background: var(--milxdy-hub-input);
      color: inherit;
      font: inherit;
      font-size: 12px;
      padding: 0 9px;
      outline: none;
    }
    .milxdy-app-hub-search input:focus {
      border-color: var(--milxdy-hub-accent);
      box-shadow: 0 0 0 2px rgba(248, 211, 93, 0.12);
    }
    .milxdy-app-hub-empty {
      margin: 0;
      padding: 10px;
      color: var(--milxdy-hub-muted);
      font-size: 12px;
      line-height: 1.35;
    }
    .milxdy-app-hub-runtime {
      display: flex;
      flex-direction: column;
      gap: 3px;
      padding: 8px 10px;
      border: 2px solid var(--milxdy-hub-outline);
      border-radius: 0;
      background: var(--milxdy-hub-panel);
      box-shadow:
        inset 1px 1px 0 var(--milxdy-hub-border-dark),
        inset -1px -1px 0 var(--milxdy-hub-border-light);
    }
    .milxdy-app-hub-runtime strong {
      font-size: 12px;
      line-height: 1.2;
    }
    .milxdy-app-hub-runtime span,
    .milxdy-app-hub-runtime-state {
      color: var(--milxdy-hub-muted);
      font-size: 11px;
      line-height: 1.3;
      word-break: break-word;
    }
    .milxdy-app-hub-first-run {
      display: flex;
      flex-direction: column;
      gap: 8px;
      padding: 10px;
      border: 1px solid rgba(248, 211, 93, 0.28);
      border-radius: 0;
      background: rgba(248, 211, 93, 0.1);
    }
    .milxdy-app-hub-first-run strong {
      font-size: 13px;
      line-height: 1.2;
    }
    .milxdy-app-hub-first-run p {
      margin: 0;
      color: var(--milxdy-hub-soft);
      font-size: 12px;
      line-height: 1.35;
    }
    .milxdy-app-hub-preset-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }
    .milxdy-app-hub-setup-settings {
      display: grid;
      gap: 6px;
      padding-top: 8px;
      margin-top: 8px;
      border-top: 1px solid var(--milxdy-hub-row-line);
    }
    .milxdy-app-hub-setup-settings span {
      color: var(--milxdy-hub-soft);
      font-size: 12px;
      line-height: 1.35;
    }
    .milxdy-app-hub-card {
      display: grid;
      gap: 5px;
      padding: 6px 7px;
      border: 0;
      border-bottom: 1px solid var(--milxdy-hub-row-line);
      border-radius: 0;
      background: var(--milxdy-hub-row);
      box-shadow: none;
    }
    .milxdy-app-hub-card:last-child {
      border-bottom: 0;
    }
    .milxdy-app-hub-card:hover {
      background: var(--milxdy-hub-row-hover);
    }
    .milxdy-app-hub-card[data-enabled="false"] {
      opacity: 0.62;
    }
    .milxdy-app-hub-card[data-available="false"] {
      opacity: 0.52;
    }
    .milxdy-app-hub-card-summary {
      display: grid;
      grid-template-columns: 32px minmax(0, 1fr) 18px;
      align-items: center;
      gap: 8px;
      width: 100%;
      padding: 0;
      border: 0;
      background: transparent;
      color: inherit;
      cursor: pointer;
      font: inherit;
      text-align: left;
    }
    .milxdy-app-hub-card[data-tier="app"] .milxdy-app-hub-card-summary {
      grid-template-columns: 14px 32px minmax(0, 1fr) 18px;
    }
    .milxdy-app-hub-drag-handle {
      display: inline-grid;
      width: 14px;
      height: 28px;
      place-items: center;
      color: var(--milxdy-hub-muted);
      cursor: grab;
      font-size: 12px;
      line-height: 1;
      touch-action: none;
    }
    html[data-milxdy-hub-reordering="true"] .milxdy-app-hub-drag-handle,
    .milxdy-app-hub-drag-handle:active {
      color: var(--milxdy-hub-accent);
      cursor: grabbing;
    }
    .milxdy-app-hub-card-summary strong {
      min-width: 0;
      overflow: hidden;
      color: inherit;
      font-size: 13px;
      line-height: 1.2;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .milxdy-app-hub-expand-icon {
      position: relative;
      display: inline-grid;
      width: 16px;
      height: 16px;
      justify-self: center;
      place-items: center;
      border: 1px solid var(--milxdy-hub-button-border);
      background: var(--milxdy-hub-button);
      box-shadow:
        inset 1px 1px 0 var(--milxdy-hub-border-light),
        inset -1px -1px 0 rgba(0, 0, 0, 0.58);
      transform: rotate(0deg);
      transform-origin: 50% 35%;
      transition: transform 140ms ease;
    }
    .milxdy-app-hub-expand-icon::before {
      content: "";
      width: 0;
      height: 0;
      border-left: 4px solid transparent;
      border-right: 4px solid transparent;
      border-top: 6px solid var(--milxdy-hub-accent);
    }
    .milxdy-app-hub-card[data-expanded="true"] .milxdy-app-hub-expand-icon {
      transform: rotate(180deg);
    }
    .milxdy-app-hub-icon {
      flex: 0 0 30px;
      width: 32px;
      height: 32px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
      border-radius: 0;
      background: rgba(248, 211, 93, 0.16);
      color: var(--milxdy-hub-accent);
      font-size: 14px;
      font-weight: 800;
      box-shadow:
        inset 1px 1px 0 var(--milxdy-hub-border-light),
        inset -1px -1px 0 rgba(0, 0, 0, 0.5);
    }
    .milxdy-app-hub-icon-img {
      width: 100%;
      height: 100%;
      object-fit: contain;
      display: block;
    }
    .milxdy-app-hub-body {
      min-width: 0;
      display: none;
      flex-direction: column;
      gap: 3px;
    }
    .milxdy-app-hub-card[data-expanded="true"] .milxdy-app-hub-body {
      display: flex;
    }
    .milxdy-app-hub-body p {
      margin: 0;
      color: var(--milxdy-hub-soft);
      font-size: 12px;
      line-height: 1.35;
    }
    .milxdy-app-hub-unavailable {
      color: var(--milxdy-hub-accent);
      font-size: 11px;
      line-height: 1.3;
    }
    .milxdy-app-hub-notes {
      display: flex;
      flex-wrap: wrap;
      gap: 4px;
    }
    .milxdy-app-hub-note {
      max-width: 100%;
      box-sizing: border-box;
      padding: 2px 5px;
      border: 1px solid var(--milxdy-hub-button-border);
      border-radius: 0;
      background: rgba(255, 255, 255, 0.035);
      overflow-wrap: anywhere;
      text-transform: none;
    }
    .milxdy-app-hub-details {
      display: flex;
      flex-direction: column;
      gap: 5px;
      margin-top: 3px;
      padding-top: 6px;
      border-top: 1px solid var(--milxdy-hub-row-line);
    }
    .milxdy-app-hub-detail-row {
      display: grid;
      grid-template-columns: 72px minmax(0, 1fr);
      gap: 6px;
      align-items: start;
    }
    .milxdy-app-hub-detail-row strong,
    .milxdy-app-hub-detail-row span {
      font-size: 11px;
      line-height: 1.3;
    }
    .milxdy-app-hub-detail-row strong {
      color: var(--milxdy-hub-accent);
    }
    .milxdy-app-hub-detail-row span {
      color: var(--milxdy-hub-muted);
      overflow-wrap: anywhere;
      text-transform: none;
    }
    .milxdy-app-hub-body span {
      color: var(--milxdy-hub-muted);
      font-size: 11px;
      line-height: 1.2;
      text-transform: capitalize;
    }
    .milxdy-app-hub-enable-row {
      display: grid;
      grid-template-columns: minmax(112px, auto) minmax(0, 1fr);
      align-items: center;
      gap: 8px;
      padding: 3px 0 5px;
    }
    .milxdy-app-hub-enable-row .milxdy-app-hub-enable-detail {
      color: var(--milxdy-hub-soft);
      font-size: 11px;
      line-height: 1.25;
      text-transform: none;
    }
    .milxdy-app-hub-controls {
      display: none;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 6px;
    }
    .milxdy-app-hub-card[data-expanded="true"] .milxdy-app-hub-controls {
      display: grid;
    }
    .milxdy-app-hub-header button,
    .milxdy-app-hub-preset-actions button,
    .milxdy-app-hub-enable-row button,
    .milxdy-app-hub-controls button {
      border: 2px solid var(--milxdy-hub-button-border);
      border-radius: 0;
      background: var(--milxdy-hub-button);
      color: inherit;
      font: inherit;
      font-size: 12px;
      line-height: 1;
      padding: 7px 9px;
      cursor: pointer;
      box-shadow:
        inset 2px 2px 0 var(--milxdy-hub-border-light),
        inset -2px -2px 0 rgba(0, 0, 0, 0.58);
    }
    .milxdy-app-hub-header button:active,
    .milxdy-app-hub-preset-actions button:active,
    .milxdy-app-hub-enable-row button:active,
    .milxdy-app-hub-controls button:active {
      box-shadow:
        inset 2px 2px 0 rgba(0, 0, 0, 0.58),
        inset -2px -2px 0 rgba(255, 244, 207, 0.18);
      transform: translate(1px, 1px);
    }
    .milxdy-app-hub-enable-row button:disabled,
    .milxdy-app-hub-controls button:disabled {
      cursor: default;
      opacity: 0.52;
    }
    .milxdy-app-hub-enable-row button:disabled:active {
      transform: none;
    }
    .milxdy-app-hub-enable-row .milxdy-app-hub-switch,
    .milxdy-app-hub-controls .milxdy-app-hub-switch {
      grid-column: 1 / -1;
      display: grid;
      grid-template-columns: 30px minmax(0, 1fr);
      align-items: center;
      gap: 7px;
      min-height: 32px;
      text-align: left;
    }
    .milxdy-app-hub-enable-row .milxdy-app-hub-switch {
      grid-column: auto;
    }
    .milxdy-app-hub-enable-row .milxdy-app-hub-switch[data-checked="true"],
    .milxdy-app-hub-controls .milxdy-app-hub-switch[data-checked="true"] {
      border-color: var(--milxdy-hub-switch-on-border);
      background: var(--milxdy-hub-switch-on);
      color: var(--milxdy-hub-switch-on-text);
      box-shadow:
        inset 2px 2px 0 rgba(255, 255, 255, 0.22),
        inset -2px -2px 0 rgba(0, 0, 0, 0.46);
    }
    .milxdy-app-hub-switch-knob {
      position: relative;
      width: 30px;
      height: 16px;
      border-radius: 999px;
      background: rgba(238, 240, 255, 0.2);
      box-shadow: inset 0 0 0 1px rgba(238, 240, 255, 0.18);
    }
    .milxdy-app-hub-switch-knob::after {
      content: "";
      position: absolute;
      top: 3px;
      left: 3px;
      width: 10px;
      height: 10px;
      border-radius: 999px;
      background: rgba(238, 240, 255, 0.88);
      transition: transform 140ms ease;
    }
    .milxdy-app-hub-switch[data-checked="true"] .milxdy-app-hub-switch-knob {
      background: rgba(255, 255, 255, 0.24);
      box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.52);
    }
    .milxdy-app-hub-switch[data-checked="true"] .milxdy-app-hub-switch-knob::after {
      transform: translateX(14px);
      background: #ffffff;
      box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.28);
    }
    .milxdy-app-hub-switch[data-checked="true"] .milxdy-app-hub-switch-text {
      color: #ffffff;
    }
    .milxdy-app-hub-switch[data-performance-blocked="true"] {
      cursor: help;
      opacity: 0.54;
      filter: grayscale(0.75);
    }
    .milxdy-app-hub-switch[data-performance-blocked="true"] .milxdy-app-hub-switch-knob {
      border-color: rgba(128, 128, 128, 0.52);
      background: rgba(128, 128, 128, 0.22);
    }
    .milxdy-app-hub-switch-text {
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    html[data-milxdy-x-theme="light"] #${HUB_PANEL_ID},
    html[data-milxdy-settings-theme="light"] #${HUB_PANEL_ID},
    html:not([data-milxdy-x-theme="dark"]):not([data-milxdy-x-theme="dim"]) #${HUB_PANEL_ID} {
      --milxdy-hub-face: #d4d0c8;
      --milxdy-hub-panel: #ece9df;
      --milxdy-hub-list: #ffffff;
      --milxdy-hub-input: #ffffff;
      --milxdy-hub-border-light: #ffffff;
      --milxdy-hub-border-dark: #404040;
      --milxdy-hub-outline: #808080;
      --milxdy-hub-title: #000080;
      --milxdy-hub-title-text: #ffffff;
      --milxdy-hub-button: #d4d0c8;
      --milxdy-hub-row: #ece9df;
      --milxdy-hub-row-hover: #fff6cb;
      --milxdy-hub-row-line: rgba(64, 64, 64, 0.42);
      --milxdy-hub-text: #101014;
      --milxdy-hub-muted: rgba(16, 16, 20, 0.62);
      --milxdy-hub-soft: rgba(16, 16, 20, 0.74);
      --milxdy-hub-accent: #000080;
      --milxdy-hub-button-border: #808080;
      --milxdy-hub-switch-on: #005c3b;
      --milxdy-hub-switch-on-border: #003f29;
      --milxdy-hub-switch-on-text: #ffffff;
      color: var(--milxdy-hub-text);
      background: var(--milxdy-hub-face);
      border-color: var(--milxdy-hub-outline);
      box-shadow:
        inset 2px 2px 0 var(--milxdy-hub-border-light),
        inset -2px -2px 0 var(--milxdy-hub-border-dark),
        8px 8px 0 rgba(15, 23, 42, 0.18);
    }
    html[data-milxdy-x-theme="light"] .milxdy-app-hub-card,
    html[data-milxdy-settings-theme="light"] .milxdy-app-hub-card,
    html:not([data-milxdy-x-theme="dark"]):not([data-milxdy-x-theme="dim"]) .milxdy-app-hub-card {
      border-color: var(--milxdy-hub-row-line);
      background: var(--milxdy-hub-row);
    }
    html[data-milxdy-x-theme="light"] #${HUB_PANEL_ID} .milxdy-app-hub-dock-settings,
    html[data-milxdy-settings-theme="light"] #${HUB_PANEL_ID} .milxdy-app-hub-dock-settings,
    html:not([data-milxdy-x-theme="dark"]):not([data-milxdy-x-theme="dim"]) #${HUB_PANEL_ID} .milxdy-app-hub-dock-settings {
      border-color: var(--milxdy-hub-outline);
      background: var(--milxdy-hub-panel);
    }
    html[data-milxdy-x-theme="light"] #${HUB_PANEL_ID} .milxdy-app-hub-dock-settings button,
    html[data-milxdy-settings-theme="light"] #${HUB_PANEL_ID} .milxdy-app-hub-dock-settings button,
    html:not([data-milxdy-x-theme="dark"]):not([data-milxdy-x-theme="dim"]) #${HUB_PANEL_ID} .milxdy-app-hub-dock-settings button {
      border-color: var(--milxdy-hub-button-border);
      background: var(--milxdy-hub-button);
    }
    html[data-milxdy-x-theme="light"] .milxdy-app-hub-runtime,
    html[data-milxdy-settings-theme="light"] .milxdy-app-hub-runtime,
    html:not([data-milxdy-x-theme="dark"]):not([data-milxdy-x-theme="dim"]) .milxdy-app-hub-runtime {
      border-color: var(--milxdy-hub-outline);
      background: var(--milxdy-hub-panel);
    }
    html[data-milxdy-x-theme="light"] .milxdy-app-hub-search,
    html[data-milxdy-settings-theme="light"] .milxdy-app-hub-search,
    html:not([data-milxdy-x-theme="dark"]):not([data-milxdy-x-theme="dim"]) .milxdy-app-hub-search {
      border-color: var(--milxdy-hub-outline);
      background: var(--milxdy-hub-panel);
    }
    html[data-milxdy-x-theme="light"] .milxdy-app-hub-search span,
    html[data-milxdy-x-theme="light"] .milxdy-app-hub-empty,
    html[data-milxdy-settings-theme="light"] .milxdy-app-hub-search span,
    html[data-milxdy-settings-theme="light"] .milxdy-app-hub-empty,
    html:not([data-milxdy-x-theme="dark"]):not([data-milxdy-x-theme="dim"]) .milxdy-app-hub-search span,
    html:not([data-milxdy-x-theme="dark"]):not([data-milxdy-x-theme="dim"]) .milxdy-app-hub-empty {
      color: var(--milxdy-hub-muted);
    }
    html[data-milxdy-x-theme="light"] .milxdy-app-hub-search input,
    html[data-milxdy-settings-theme="light"] .milxdy-app-hub-search input,
    html:not([data-milxdy-x-theme="dark"]):not([data-milxdy-x-theme="dim"]) .milxdy-app-hub-search input {
      border-color: var(--milxdy-hub-outline);
      background: var(--milxdy-hub-input);
    }
    html[data-milxdy-x-theme="light"] .milxdy-app-hub-first-run,
    html[data-milxdy-settings-theme="light"] .milxdy-app-hub-first-run,
    html:not([data-milxdy-x-theme="dark"]):not([data-milxdy-x-theme="dim"]) .milxdy-app-hub-first-run {
      border-color: rgba(98, 107, 178, 0.28);
      background: rgba(98, 107, 178, 0.1);
    }
    html[data-milxdy-x-theme="light"] .milxdy-app-hub-first-run p,
    html[data-milxdy-settings-theme="light"] .milxdy-app-hub-first-run p,
    html:not([data-milxdy-x-theme="dark"]):not([data-milxdy-x-theme="dim"]) .milxdy-app-hub-first-run p {
      color: var(--milxdy-hub-soft);
    }
    html[data-milxdy-x-theme="light"] .milxdy-app-hub-body p,
    html[data-milxdy-settings-theme="light"] .milxdy-app-hub-body p,
    html:not([data-milxdy-x-theme="dark"]):not([data-milxdy-x-theme="dim"]) .milxdy-app-hub-body p {
      color: var(--milxdy-hub-soft);
    }
    html[data-milxdy-x-theme="light"] .milxdy-app-hub-body span,
    html[data-milxdy-settings-theme="light"] .milxdy-app-hub-body span,
    html:not([data-milxdy-x-theme="dark"]):not([data-milxdy-x-theme="dim"]) .milxdy-app-hub-body span {
      color: var(--milxdy-hub-muted);
    }
    .milxdy-app-hub-body .milxdy-app-hub-switch[data-checked="true"] .milxdy-app-hub-switch-text {
      color: #ffffff !important;
    }
    html[data-milxdy-x-theme="light"] .milxdy-app-hub-unavailable,
    html[data-milxdy-settings-theme="light"] .milxdy-app-hub-unavailable,
    html:not([data-milxdy-x-theme="dark"]):not([data-milxdy-x-theme="dim"]) .milxdy-app-hub-unavailable {
      color: rgba(126, 86, 20, 0.78);
    }
    html[data-milxdy-x-theme="light"] .milxdy-app-hub-note,
    html[data-milxdy-settings-theme="light"] .milxdy-app-hub-note,
    html:not([data-milxdy-x-theme="dark"]):not([data-milxdy-x-theme="dim"]) .milxdy-app-hub-note {
      border-color: var(--milxdy-hub-button-border);
      background: var(--milxdy-hub-input);
    }
    html[data-milxdy-x-theme="light"] .milxdy-app-hub-details,
    html[data-milxdy-settings-theme="light"] .milxdy-app-hub-details,
    html:not([data-milxdy-x-theme="dark"]):not([data-milxdy-x-theme="dim"]) .milxdy-app-hub-details {
      border-color: var(--milxdy-hub-row-line);
    }
    html[data-milxdy-x-theme="light"] .milxdy-app-hub-detail-row strong,
    html[data-milxdy-settings-theme="light"] .milxdy-app-hub-detail-row strong,
    html:not([data-milxdy-x-theme="dark"]):not([data-milxdy-x-theme="dim"]) .milxdy-app-hub-detail-row strong {
      color: rgba(126, 86, 20, 0.82);
    }
    html[data-milxdy-x-theme="light"] .milxdy-app-hub-detail-row span,
    html[data-milxdy-settings-theme="light"] .milxdy-app-hub-detail-row span,
    html:not([data-milxdy-x-theme="dark"]):not([data-milxdy-x-theme="dim"]) .milxdy-app-hub-detail-row span {
      color: var(--milxdy-hub-muted);
    }
    html[data-milxdy-x-theme="light"] .milxdy-app-hub-runtime span,
    html[data-milxdy-x-theme="light"] .milxdy-app-hub-runtime-state,
    html[data-milxdy-settings-theme="light"] .milxdy-app-hub-runtime span,
    html[data-milxdy-settings-theme="light"] .milxdy-app-hub-runtime-state,
    html:not([data-milxdy-x-theme="dark"]):not([data-milxdy-x-theme="dim"]) .milxdy-app-hub-runtime span,
    html:not([data-milxdy-x-theme="dark"]):not([data-milxdy-x-theme="dim"]) .milxdy-app-hub-runtime-state {
      color: var(--milxdy-hub-muted);
    }
    html[data-milxdy-x-theme="dark"] #${HUB_PANEL_ID},
    html[data-milxdy-x-theme="dim"] #${HUB_PANEL_ID},
    html[data-milxdy-settings-theme="dark"] #${HUB_PANEL_ID} {
      --milxdy-hub-face: #1f222a;
      --milxdy-hub-panel: #101218;
      --milxdy-hub-list: #08090d;
      --milxdy-hub-input: #08090d;
      --milxdy-hub-border-light: #454953;
      --milxdy-hub-border-dark: #050608;
      --milxdy-hub-outline: #8f7932;
      --milxdy-hub-title: #081d68;
      --milxdy-hub-title-text: #fff2b8;
      --milxdy-hub-button: #20232b;
      --milxdy-hub-row: #101218;
      --milxdy-hub-row-hover: #1b1d1d;
      --milxdy-hub-row-line: rgba(191, 151, 38, 0.48);
      --milxdy-hub-text: #f2ecd5;
      --milxdy-hub-muted: rgba(242, 236, 213, 0.62);
      --milxdy-hub-soft: rgba(242, 236, 213, 0.76);
      --milxdy-hub-accent: #f0b72d;
      --milxdy-hub-button-border: rgba(191, 151, 38, 0.52);
      color: var(--milxdy-hub-text);
      background: var(--milxdy-hub-face);
      border-color: var(--milxdy-hub-outline);
      box-shadow:
        inset 2px 2px 0 var(--milxdy-hub-border-light),
        inset -2px -2px 0 var(--milxdy-hub-border-dark),
        8px 8px 0 rgba(0, 0, 0, 0.34);
    }
  `;
    document.documentElement.appendChild(style);
  }
  function dockIconForApp(app) {
    const letter = (app.dock?.label || app.name || app.id).trim().slice(0, 1).toUpperCase() || "?";
    const svg = [
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">',
      '<rect width="48" height="48" rx="8" fill="transparent"/>',
      '<rect x="5" y="5" width="38" height="38" rx="7" fill="#f8d35d" opacity=".16"/>',
      `<text x="24" y="31" text-anchor="middle" font-family="Arial,sans-serif" font-size="22" font-weight="900" fill="#f8d35d">${letter}</text>`,
      "</svg>"
    ].join("");
    return `data:image/svg+xml,${encodeURIComponent(svg)}`;
  }
  function resolveAppIconAsset(icon) {
    if (typeof icon === "string") return icon;
    return currentAppIconTheme() === "dark" ? icon.dark : icon.light;
  }
  function currentAppIconTheme() {
    const root = document.documentElement;
    const xTheme = root.dataset.milxdyXTheme;
    const settingsTheme = root.dataset.milxdySettingsTheme;
    if (xTheme === "dark" || xTheme === "dim" || settingsTheme === "dark") return "dark";
    if (xTheme === "light" || settingsTheme === "light") return "light";
    if (root.style.colorScheme === "dark") return "dark";
    return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  function hubDockIcon() {
    const svg = [
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">',
      '<rect width="48" height="48" rx="8" fill="transparent"/>',
      '<circle cx="16" cy="16" r="5" fill="#f8d35d"/>',
      '<circle cx="32" cy="16" r="5" fill="#f8d35d" opacity=".82"/>',
      '<circle cx="16" cy="32" r="5" fill="#f8d35d" opacity=".82"/>',
      '<circle cx="32" cy="32" r="5" fill="#f8d35d"/>',
      "</svg>"
    ].join("");
    return `data:image/svg+xml,${encodeURIComponent(svg)}`;
  }
  function runtimeAssetUrl(value) {
    return /^(https?:|chrome-extension:|moz-extension:|data:|\/)/.test(value) ? value : chrome.runtime.getURL(value);
  }
  function currentRoute(previousHref) {
    return {
      href: location.href,
      pathname: location.pathname,
      previousHref,
      visible: !document.hidden,
      changedAt: Date.now()
    };
  }
  function patchHistory(callback) {
    const originalPushState = history.pushState;
    const originalReplaceState = history.replaceState;
    const schedule = () => queueMicrotask(callback);
    history.pushState = function pushState(...args) {
      const result = originalPushState.apply(this, args);
      schedule();
      return result;
    };
    history.replaceState = function replaceState(...args) {
      const result = originalReplaceState.apply(this, args);
      schedule();
      return result;
    };
    return () => {
      history.pushState = originalPushState;
      history.replaceState = originalReplaceState;
    };
  }
  function layoutShiftMarker(entry) {
    const selectors = [
      ["post-reading", "[data-post-reading-button='true'], .post-reading-button"],
      ["remistats", "[data-reminet-badge='true'], .reminet-score-badge, [data-reminet-action-poke-group='true']"],
      ["wiki", "[data-remilia-wiki-hyperlink], .remilia-wiki-link"],
      ["maxxer", "[data-miladymaxxer-effect], .miladymaxxer-level-inline, [data-miladymaxxer]"],
      ["rootVisuals", "[data-milxdy-display-name-row='true'], [data-milxdy-tweet-header='true']"],
      ["tweet", "article[data-testid='tweet']"]
    ];
    for (const source of entry.sources || []) {
      const element = source.node instanceof Element ? source.node : source.node?.parentElement;
      if (!element) continue;
      for (const [label, selector] of selectors) {
        if (element.matches(selector) || element.closest(selector)) return label;
      }
    }
    return "unknown";
  }
  function errorMessage(error) {
    return error instanceof Error ? error.message : String(error);
  }

  // src/shared/reskinProfile.ts
  var RESKIN_PROFILE_KEY = "milxdy.settings.reskinProfile";
  var VISUAL_THEME_KEY = "milxdy.settings.visualTheme";
  var DEFAULT_RESKIN_PROFILE = "moderate";
  var DEFAULT_VISUAL_THEME = {
    profile: DEFAULT_RESKIN_PROFILE,
    tweetFont: "twitter",
    uiFont: "hei",
    backgroundFade: true,
    squareMedia: true,
    pfpShape: "rounded-square",
    pfpFeed: true,
    pfpNotifications: true,
    pfpChat: true,
    quoteMediaGap: false,
    appWindowStyle: "reminet",
    appShadows: true,
    maxMediaHeight: 520,
    postButtonClickly: true,
    postSound: true,
    sidebarBevel: false,
    sidebarSound: false,
    newPostsPill: true,
    newPostsSound: true,
    notificationUnreadTint: true,
    remistatsBox: false,
    incomingPokeGold: true,
    pokePlacement: "actions",
    reminetChatOverlay: false,
    miladyOnly: false,
    disableMaxxer: false,
    disableSelfTracking: false,
    maxxerIntensity: "marked",
    maxxerSeparators: "subtle",
    maxxerShimmer: true,
    tweetPngIncludeImages: true,
    tweetPngIncludeQuoteText: true,
    tweetPngIncludeQuoteImages: true,
    tweetPngShrinkTallImages: true,
    tweetPngIncludeDate: true,
    tweetPngIncludeStats: true,
    tweetPngBorder: true,
    tweetPngBorderPalette: "purple"
  };
  var VISUAL_PRESETS = {
    max: {
      ...DEFAULT_VISUAL_THEME,
      profile: "max",
      tweetFont: "hei",
      uiFont: "hei",
      backgroundFade: true,
      squareMedia: true,
      pfpShape: "rounded-square",
      pfpFeed: true,
      pfpNotifications: true,
      pfpChat: true,
      quoteMediaGap: false,
      appWindowStyle: "reminet",
      appShadows: true,
      maxMediaHeight: 480,
      postButtonClickly: true,
      postSound: true,
      sidebarBevel: true,
      sidebarSound: true,
      newPostsPill: true,
      newPostsSound: true,
      notificationUnreadTint: true,
      remistatsBox: false,
      incomingPokeGold: true,
      pokePlacement: "actions",
      reminetChatOverlay: true,
      miladyOnly: false,
      disableMaxxer: false,
      disableSelfTracking: false,
      maxxerIntensity: "card",
      maxxerSeparators: "beveled",
      maxxerShimmer: true,
      tweetPngIncludeImages: true,
      tweetPngIncludeQuoteText: true,
      tweetPngIncludeQuoteImages: true,
      tweetPngShrinkTallImages: true,
      tweetPngIncludeDate: true,
      tweetPngIncludeStats: true,
      tweetPngBorder: true,
      tweetPngBorderPalette: "purple"
    },
    moderate: {
      ...DEFAULT_VISUAL_THEME,
      profile: "moderate",
      tweetFont: "mincho",
      uiFont: "hei",
      backgroundFade: true,
      squareMedia: true,
      pfpShape: "rounded-square",
      pfpFeed: true,
      pfpNotifications: true,
      pfpChat: false,
      quoteMediaGap: true,
      appWindowStyle: "reminet",
      appShadows: true,
      maxMediaHeight: 560,
      postButtonClickly: true,
      postSound: true,
      sidebarBevel: false,
      sidebarSound: false,
      newPostsPill: true,
      newPostsSound: false,
      notificationUnreadTint: true,
      remistatsBox: false,
      incomingPokeGold: true,
      pokePlacement: "actions",
      reminetChatOverlay: false,
      miladyOnly: false,
      disableMaxxer: false,
      disableSelfTracking: false,
      maxxerIntensity: "marked",
      maxxerSeparators: "subtle",
      maxxerShimmer: false,
      tweetPngIncludeImages: true,
      tweetPngIncludeQuoteText: true,
      tweetPngIncludeQuoteImages: true,
      tweetPngShrinkTallImages: true,
      tweetPngIncludeDate: true,
      tweetPngIncludeStats: true,
      tweetPngBorder: true,
      tweetPngBorderPalette: "purple"
    },
    min: {
      ...DEFAULT_VISUAL_THEME,
      profile: "min",
      tweetFont: "twitter",
      uiFont: "system",
      backgroundFade: false,
      squareMedia: false,
      pfpShape: "circle",
      pfpFeed: false,
      pfpNotifications: false,
      pfpChat: false,
      quoteMediaGap: true,
      appWindowStyle: "reminet",
      appShadows: false,
      maxMediaHeight: 0,
      postButtonClickly: false,
      postSound: false,
      sidebarBevel: false,
      sidebarSound: false,
      newPostsPill: false,
      newPostsSound: false,
      notificationUnreadTint: false,
      remistatsBox: false,
      incomingPokeGold: false,
      pokePlacement: "actions",
      reminetChatOverlay: false,
      miladyOnly: false,
      disableMaxxer: false,
      disableSelfTracking: false,
      maxxerIntensity: "subtle",
      maxxerSeparators: "none",
      maxxerShimmer: false,
      tweetPngIncludeImages: true,
      tweetPngIncludeQuoteText: true,
      tweetPngIncludeQuoteImages: true,
      tweetPngShrinkTallImages: true,
      tweetPngIncludeDate: true,
      tweetPngIncludeStats: true,
      tweetPngBorder: false,
      tweetPngBorderPalette: "gray"
    }
  };
  function normalizeReskinProfile(value) {
    return value === "max" || value === "moderate" || value === "min" ? value : DEFAULT_RESKIN_PROFILE;
  }
  function normalizeVisualTheme(value, profileFallback = DEFAULT_RESKIN_PROFILE) {
    const record = value && typeof value === "object" ? value : {};
    const profile = normalizeReskinProfile(record.profile ?? profileFallback);
    const fallback = VISUAL_PRESETS[profile];
    return {
      profile,
      tweetFont: oneOf(record.tweetFont, ["twitter", "hei", "mincho", "menlo"], fallback.tweetFont),
      uiFont: oneOf(record.uiFont, ["hei", "menlo", "system"], fallback.uiFont),
      backgroundFade: booleanValue(record.backgroundFade, fallback.backgroundFade),
      squareMedia: booleanValue(record.squareMedia, fallback.squareMedia),
      pfpShape: oneOf(record.pfpShape, ["circle", "rounded-square", "square"], fallback.pfpShape),
      pfpFeed: booleanValue(record.pfpFeed, fallback.pfpFeed),
      pfpNotifications: booleanValue(record.pfpNotifications, fallback.pfpNotifications),
      pfpChat: booleanValue(record.pfpChat, fallback.pfpChat),
      quoteMediaGap: booleanValue(record.quoteMediaGap, fallback.quoteMediaGap),
      appWindowStyle: oneOf(record.appWindowStyle, ["reminet", "classic"], fallback.appWindowStyle),
      appShadows: booleanValue(record.appShadows, fallback.appShadows),
      maxMediaHeight: numberValue(record.maxMediaHeight, fallback.maxMediaHeight, 0, 1200),
      postButtonClickly: booleanValue(record.postButtonClickly, fallback.postButtonClickly),
      postSound: booleanValue(record.postSound, fallback.postSound),
      sidebarBevel: booleanValue(record.sidebarBevel, fallback.sidebarBevel),
      sidebarSound: booleanValue(record.sidebarSound, fallback.sidebarSound),
      newPostsPill: booleanValue(record.newPostsPill, fallback.newPostsPill),
      newPostsSound: booleanValue(record.newPostsSound, fallback.newPostsSound),
      notificationUnreadTint: booleanValue(record.notificationUnreadTint, fallback.notificationUnreadTint),
      remistatsBox: booleanValue(record.remistatsBox, fallback.remistatsBox),
      incomingPokeGold: booleanValue(record.incomingPokeGold, fallback.incomingPokeGold),
      pokePlacement: oneOf(record.pokePlacement, ["top", "actions"], fallback.pokePlacement),
      reminetChatOverlay: booleanValue(record.reminetChatOverlay, fallback.reminetChatOverlay),
      miladyOnly: booleanValue(record.miladyOnly, fallback.miladyOnly),
      disableMaxxer: booleanValue(record.disableMaxxer, fallback.disableMaxxer),
      disableSelfTracking: booleanValue(record.disableSelfTracking, fallback.disableSelfTracking),
      maxxerIntensity: oneOf(record.maxxerIntensity, ["subtle", "marked", "card"], fallback.maxxerIntensity),
      maxxerSeparators: oneOf(record.maxxerSeparators, ["subtle", "beveled", "none"], fallback.maxxerSeparators),
      maxxerShimmer: booleanValue(record.maxxerShimmer, fallback.maxxerShimmer),
      tweetPngIncludeImages: booleanValue(record.tweetPngIncludeImages, fallback.tweetPngIncludeImages),
      tweetPngIncludeQuoteText: booleanValue(record.tweetPngIncludeQuoteText, fallback.tweetPngIncludeQuoteText),
      tweetPngIncludeQuoteImages: booleanValue(record.tweetPngIncludeQuoteImages, fallback.tweetPngIncludeQuoteImages),
      tweetPngShrinkTallImages: booleanValue(record.tweetPngShrinkTallImages, fallback.tweetPngShrinkTallImages),
      tweetPngIncludeDate: booleanValue(record.tweetPngIncludeDate, fallback.tweetPngIncludeDate),
      tweetPngIncludeStats: booleanValue(record.tweetPngIncludeStats, fallback.tweetPngIncludeStats),
      tweetPngBorder: booleanValue(record.tweetPngBorder, fallback.tweetPngBorder),
      tweetPngBorderPalette: oneOf(record.tweetPngBorderPalette, ["purple", "gray", "blue", "green"], fallback.tweetPngBorderPalette)
    };
  }
  function oneOf(value, allowed, fallback) {
    return typeof value === "string" && allowed.includes(value) ? value : fallback;
  }
  function booleanValue(value, fallback) {
    return typeof value === "boolean" ? value : fallback;
  }
  function numberValue(value, fallback, min, max) {
    if (typeof value !== "number" || !Number.isFinite(value)) return fallback;
    return Math.min(max, Math.max(min, Math.round(value)));
  }

  // src/shared/firstPartyApps.json
  var firstPartyApps_default = [{ id: "rootVisuals", name: "Root Visual Enhancements", version: "0.1.5", description: "Adds lightweight X visual markers, notification state, sounds, and Tweet PNG actions.", entryName: "features/rootVisuals", entryPoint: "src/entries/rootVisualsContent.ts", contentEntry: "features/rootVisuals.js", defaultEnabled: true, storageKeys: { local: ["milxdy.settings.reskinProfile", "milxdy.settings.visualTheme"] }, surfaces: ["tweet", "notification"], deliverySurfaces: ["notification"], cost: { startup: "moderate", perSurface: "cheap", network: "none", worker: "none", domWrite: "small" }, loadTriggers: ["startup", "surface", "idle"], hub: { category: "appearance", shortDescription: "Core X visual polish, notification state, sounds, and invoked Tweet PNG affordances.", rail: { supported: false, defaultPinned: false }, presets: ["lite", "balanced", "full"], dataNotes: ["Reads current X page surfaces only."], localStorageNotes: ["Uses appearance profile and visual theme settings."], privacyLabels: ["local-only"] } }, { id: "tweetPng", name: "Tweet PNG", version: "0.1.5", description: "Renders local PNG exports from X share actions when invoked by the user.", entryName: "features/tweetPng", entryPoint: "src/entries/tweetPngContent.ts", contentEntry: "features/tweetPng.js", defaultEnabled: true, storageKeys: { local: ["milxdy.settings.reskinProfile", "milxdy.settings.visualTheme"] }, surfaces: [], cost: { startup: "moderate", perSurface: "cheap", network: "none", worker: "none", domWrite: "large" }, loadTriggers: ["userAction"], hub: { category: "media", shortDescription: "Export a reviewed local PNG from a post share action.", rail: { supported: false, defaultPinned: false }, presets: ["balanced", "full"], dataNotes: ["Renders selected post content locally after user action."], localStorageNotes: ["Uses appearance settings for export styling."], privacyLabels: ["local-only"] } }, { id: "wiki", name: "Remilia Wiki Hyperlinks", version: "0.1.5", description: "Links Remilia ecosystem terms on X to local wiki previews.", entryName: "features/wiki", entryPoint: "src/entries/wikiContent.ts", contentEntry: "features/wiki.js", defaultEnabled: true, storageKeys: { local: ["remiliaWikiHyperlink.settings"] }, surfaces: ["tweet", "userCell", "profile"], cost: { startup: "moderate", perSurface: "moderate", network: "none", worker: "none", domWrite: "moderate" }, loadTriggers: ["surface", "idle"], hub: { category: "reading", shortDescription: "Link Remilia ecosystem terms on X to local wiki previews.", rail: { supported: false, defaultPinned: false }, presets: ["balanced", "full"], dataNotes: ["Scans visible post text for local term matches."], localStorageNotes: ["Stores wiki hyperlink settings, aliases, and deny terms."], privacyLabels: ["local-only"] }, assets: ["wiki-helper"] }, { id: "wikiSidebar", name: "Remilia Wiki", version: "0.2.0", description: "Opens Remilia Wiki pages in a docked sidebar surface.", entryName: "features/wikiSidebar", entryPoint: "src/entries/wikiSidebarContent.ts", contentEntry: "features/wikiSidebar.js", defaultEnabled: true, storageKeys: { local: ["remiliaWikiHyperlink.settings", "milxdy.wikiSidebar.lastUrl"] }, surfaces: ["overlayApp"], cost: { startup: "cheap", perSurface: "cheap", network: "none", worker: "none", domWrite: "small" }, loadTriggers: ["dockOpen", "userAction"], hub: { category: "reading", shortDescription: "Open Remilia Wiki from the shared side rail and route wiki links into a docked panel.", rail: { supported: true, defaultPinned: true }, presets: ["balanced", "full"], permissionNotes: ["Displays pages from wiki.remilia.org when opened by the user."], dataNotes: ["Navigates only to validated Remilia Wiki URLs."], remoteServices: ["remilia.wiki", "wiki.remilia.org"], localStorageNotes: ["Stores sidebar placement and the most recent wiki URL."], privacyLabels: ["remote-api"] }, dock: { label: "Remilia Wiki", icon: "wikiSidebar/remilia-wiki-favicon.png", defaultSide: "right" }, permissions: { hosts: ["https://remilia.wiki/*", "https://wiki.remilia.org/*"] }, assets: ["wikiSidebar"] }, { id: "post-reading", name: "Post-reading", version: "0.1.5", description: "Reads posts aloud and adds a docked playback surface.", entryName: "features/post-reading", entryPoint: "src/entries/postReadingContent.ts", contentEntry: "features/post-reading.js", defaultEnabled: true, storageKeys: { sync: ["enabled"] }, surfaces: ["tweet", "xArticle", "overlayApp"], cost: { startup: "moderate", perSurface: "cheap", network: "none", worker: "optional", domWrite: "small" }, loadTriggers: ["surface", "dockOpen"], hub: { category: "reading", shortDescription: "Read posts aloud from a docked playback surface.", rail: { supported: true, defaultPinned: true }, presets: ["lite", "balanced", "full"], permissionNotes: ["OCR uses packaged local worker assets when image text is requested."], dataNotes: ["Reads selected post text, quote text, and optional image text locally."], localStorageNotes: ["Stores playback, voice, and reader settings."], privacyLabels: ["local-only"] }, dock: { label: "Post-reading", icon: { light: "post-reading/post-reading-logo.png", dark: "post-reading/post-reading-logo-outline.png" }, defaultSide: "right" }, background: { messageTypes: ["post-reading:*"], services: ["ocr", "tts"] }, assets: ["ocr", "post-reading"], requiredOutputs: ["ocr.html", "ocrHost.js"] }, { id: "remistats", name: "RemiStats", version: "0.1.5", description: "Adds RemiStats profile and user metrics to X surfaces.", entryName: "features/remistats", entryPoint: "src/entries/remistatsContent.ts", contentEntry: "features/remistats.js", defaultEnabled: true, storageKeys: { sync: ["milxdy.remistats.enabled", "milxdy.remistats.likeAutoPoke", "milxdy.remistats.pokeAutoLike"] }, surfaces: ["tweet", "userCell", "profile", "route"], cost: { startup: "moderate", perSurface: "moderate", network: "batched", worker: "none", domWrite: "moderate" }, loadTriggers: ["surface", "idle"], hub: { category: "social", shortDescription: "Show RemiStats profile, post, and poke context on X.", rail: { supported: false, defaultPinned: false }, presets: ["balanced", "full"], permissionNotes: ["Fetches RemiStats and RemiliaNET profile data for visible handles."], dataNotes: ["Sends X handles to the RemiStats API when badge data is needed and may resolve verified PFP owners through Ethereum RPC."], remoteServices: ["api.remistats.net", "pfp.remilia.net", "www.remilia.net", "ethereum.publicnode.com"], localStorageNotes: ["Stores badge, poke cooldown, and theme state."], privacyLabels: ["remote-api"] }, background: { messageTypes: ["remistats:getUser", "reminetIdentity:getProfile"] }, permissions: { hosts: ["https://api.remistats.net/*", "https://pfp.remilia.net/*", "https://www.remilia.net/*", "https://ethereum.publicnode.com/*"] }, css: [{ id: "milxdy-remistats-styles", path: "remistats/remistats.css", source: "src/features/remistats/remistats.css", targetDir: "remistats", target: "remistats.css" }], assets: ["remistats"] }, { id: "miladymaxxer", name: "Milady Maxxer", version: "0.1.5", description: "Applies Max mode styling and optional Milady image detection.", entryName: "features/miladymaxxer", entryPoint: "src/entries/miladymaxxerContent.ts", contentEntry: "features/miladymaxxer.js", defaultEnabled: true, storageKeys: { sync: ["mode"], local: ["milxdy.settings.reskinProfile", "milxdy.settings.visualTheme"] }, surfaces: ["tweet", "userCell", "profile", "route", "overlayApp"], cost: { startup: "heavy", perSurface: "heavy", network: "batched", worker: "heavy", domWrite: "large" }, loadTriggers: ["surface", "dockOpen", "idle"], hub: { category: "appearance", shortDescription: "Apply Max mode styling, collection detection, and the Maxxer side panel.", rail: { supported: true, defaultPinned: true }, presets: ["full"], permissionNotes: ["Runs packaged ONNX model assets for optional image detection."], dataNotes: ["Processes visible profile/avatar/media images locally and may check cached Remilia identity, RemiStats beetle, and verified PFP owner context."], remoteServices: ["api.remistats.net", "pfp.remilia.net", "www.remilia.net", "ethereum.publicnode.com"], localStorageNotes: ["Stores matched accounts, collected avatars, local player stats, and settings."], privacyLabels: ["local-only", "remote-api"] }, dock: { label: "Maxxer", icon: "miladymaxxer/milady-logo.png", defaultSide: "right" }, background: { messageTypes: ["milady:*", "reminetIdentity:getProfile"], services: ["onnx"] }, permissions: { hosts: ["https://api.remistats.net/*", "https://pfp.remilia.net/*", "https://www.remilia.net/*", "https://ethereum.publicnode.com/*"] }, assets: ["miladymaxxer", "models", "generated", "ort"], requiredOutputs: ["worker.js"] }, { id: "beetol", name: "Beetol", version: "0.1.5", description: "Adds the Beetol RemiStats game overlay.", entryName: "features/beetol", entryPoint: "src/entries/beetolContent.ts", contentEntry: "features/beetol.js", defaultEnabled: true, storageKeys: { local: ["milxdy.remistats.beetol.enabled", "milxdy.bextol.enabled"] }, surfaces: ["overlayApp"], cost: { startup: "heavy", perSurface: "moderate", network: "batched", worker: "none", domWrite: "large" }, loadTriggers: ["dockOpen", "idle"], hub: { category: "game", shortDescription: "Play the Beetol RemiStats game from the shared side rail.", rail: { supported: true, defaultPinned: true }, presets: ["full"], permissionNotes: ["Uses the browser RemiliaNET session for authenticated game actions."], dataNotes: ["Sends Beetol action requests to RemiliaNET after user interaction."], remoteServices: ["www.remilia.net"], localStorageNotes: ["Stores Beetol enablement, mode, color, and cooldown state."], privacyLabels: ["browser-session", "remote-api"] }, dock: { label: "Beetol", icon: "beetol/icons/hunt-beetle.png", defaultSide: "right" }, background: { messageTypes: ["beetol:*"], services: ["remiliaAuth"] }, permissions: { hosts: ["https://www.remilia.net/*"] }, css: [{ id: "milxdy-beetol-styles", path: "beetol/content.css", source: "src/features/beetol/content.css", targetDir: "beetol", target: "content.css" }], assets: ["beetol"] }, { id: "reminetChat", name: "RemiNet Chat", version: "0.1.5", description: "Provides a docked RemiliaNET chat client and X messages integration.", entryName: "features/reminetChat", entryPoint: "src/entries/reminetChatContent.ts", contentEntry: "features/reminetChat.js", defaultEnabled: true, storageKeys: { local: ["milxdy.reminetChat.enabled", "milxdy.settings.theme"] }, surfaces: ["directMessage", "route", "overlayApp"], cost: { startup: "heavy", perSurface: "moderate", network: "eager", worker: "none", domWrite: "large" }, loadTriggers: ["dockOpen", "surface"], hub: { category: "social", shortDescription: "Use RemiliaNET chat from the side rail and X messages routes.", rail: { supported: true, defaultPinned: true }, presets: ["balanced", "full"], permissionNotes: ["Uses the browser RemiliaNET session and a background WebSocket port."], dataNotes: ["Sends chat reads, sends, reactions, media fetches, and profile lookups to RemiliaNET."], remoteServices: ["www.remilia.net"], localStorageNotes: ["Stores chat enablement, profile cache, layout, and sound settings."], privacyLabels: ["browser-session", "remote-api"] }, dock: { label: "RemiNet Chat", icon: "remistats/star.svg", defaultSide: "right" }, background: { messageTypes: ["reminetChat:*"], services: ["remiliaAuth"] }, permissions: { hosts: ["https://www.remilia.net/*"] }, css: [{ id: "milxdy-reminet-chat-styles", path: "reminetChat/content.css", source: "src/features/reminetChat/content.css", targetDir: "reminetChat", target: "content.css" }], assets: ["reminetChat"] }, { id: "miladychanSpotlight", name: "Miladychan Portal", version: "0.2.0", description: "Browses public Miladychan boards and threads from the shared side rail.", entryName: "features/miladychanSpotlight", entryPoint: "src/entries/miladychanSpotlightContent.ts", contentEntry: "features/miladychanSpotlight.js", defaultEnabled: true, storageKeys: { local: ["milxdy.miladychan.enabled", "milxdy.settings.theme"] }, surfaces: ["overlayApp"], cost: { startup: "heavy", perSurface: "cheap", network: "batched", worker: "none", domWrite: "large" }, loadTriggers: ["dockOpen", "idle"], hub: { category: "social", shortDescription: "Browse public Miladychan boards and threads from the shared side rail.", rail: { supported: true, defaultPinned: true }, presets: ["full"], permissionNotes: ["Fetches public board and thread JSON when opened."], dataNotes: ["Requests selected board and thread data from Miladychan."], remoteServices: ["boards.miladychan.org"], localStorageNotes: ["Stores panel layout and theme settings."], privacyLabels: ["remote-api"] }, dock: { label: "Miladychan", icon: "miladychanSpotlight/notification-icon.png", defaultSide: "right" }, background: { messageTypes: ["miladychan:fetchJson"] }, permissions: { hosts: ["https://boards.miladychan.org/*"] }, css: [{ id: "milxdy-miladychan-spotlight-styles", path: "miladychanSpotlight/content.css", source: "src/features/miladychanSpotlight/content.css", targetDir: "miladychanSpotlight", target: "content.css" }], assets: ["miladychanSpotlight"] }, { id: "music", name: "Music", version: "0.2.0", description: "Indexes local music, enriches ISRCs, and manages playlists/radio.", entryName: "features/music", entryPoint: "src/entries/musicContent.ts", contentEntry: "features/music.js", defaultEnabled: true, storageKeys: { local: ["milxdy.music.enabled", "milxdy.settings.theme"] }, surfaces: ["overlayApp"], cost: { startup: "heavy", perSurface: "cheap", network: "batched", worker: "heavy", domWrite: "large" }, loadTriggers: ["dockOpen", "idle"], hub: { category: "media", shortDescription: "Index local music, enrich ISRCs, and manage playlists and radio.", rail: { supported: true, defaultPinned: true }, presets: ["full"], permissionNotes: ["Requires user-selected local folder access for music indexing."], dataNotes: ["Reads selected local audio files and may send fingerprints or metadata to enrichment services when configured."], remoteServices: ["musicbrainz.org", "api.acoustid.org"], localStorageNotes: ["Stores music library metadata, playlists, layout, volume, and enrichment settings."], privacyLabels: ["local-files", "remote-api"] }, dock: { label: "Music", icon: "music/milxdy-music-logo.png", defaultSide: "right" }, background: { messageTypes: ["music:*"], services: ["musicBrainz", "acoustId", "imageProxy"] }, permissions: { hosts: ["https://musicbrainz.org/*", "https://api.acoustid.org/*"] }, css: [{ id: "milxdy-music-styles", path: "music/content.css", source: "src/features/music/content.css", targetDir: "music", target: "content.css" }], assets: ["music"], requiredOutputs: ["features/chromaprint.wasm"] }];

  // src/shared/firstPartyApps.ts
  var LEGACY_BEETOL_PREFIX = "bextol";
  var registry = firstPartyApps_default;
  var defaultEnabledById = new Map(registry.map((app) => [app.id, app.defaultEnabled]));
  var isEnabledById = {
    rootVisuals: async () => defaultAppEnabled("rootVisuals"),
    tweetPng: async () => defaultAppEnabled("tweetPng"),
    wiki: async () => {
      const stored = await chrome.storage.local.get("remiliaWikiHyperlink.settings");
      const settings = objectValue(stored["remiliaWikiHyperlink.settings"]);
      return enabledFromStoredValue(settings.enabled, defaultAppEnabled("wiki"));
    },
    wikiSidebar: async () => {
      const stored = await chrome.storage.local.get("remiliaWikiHyperlink.settings");
      const settings = objectValue(stored["remiliaWikiHyperlink.settings"]);
      return enabledFromStoredValue(settings.enabled, defaultAppEnabled("wikiSidebar"));
    },
    "post-reading": async () => {
      const stored = await chrome.storage.sync.get("enabled");
      return enabledFromStoredValue(stored.enabled, defaultAppEnabled("post-reading"));
    },
    remistats: async () => {
      const stored = await chrome.storage.sync.get("milxdy.remistats.enabled");
      return enabledFromStoredValue(stored["milxdy.remistats.enabled"], defaultAppEnabled("remistats"));
    },
    miladymaxxer: async () => {
      const [syncStored, localStored] = await Promise.all([
        chrome.storage.sync.get("mode"),
        chrome.storage.local.get({
          [RESKIN_PROFILE_KEY]: DEFAULT_RESKIN_PROFILE,
          [VISUAL_THEME_KEY]: DEFAULT_VISUAL_THEME
        })
      ]);
      const profile = normalizeReskinProfile(localStored[RESKIN_PROFILE_KEY]);
      const theme = normalizeVisualTheme(localStored[VISUAL_THEME_KEY], profile);
      const mode = typeof syncStored.mode === "string" ? syncStored.mode : defaultAppEnabled("miladymaxxer") ? "milady" : "off";
      return mode !== "off" && !theme.disableMaxxer;
    },
    beetol: async () => {
      const legacyKey = `milxdy.${LEGACY_BEETOL_PREFIX}.enabled`;
      const stored = await chrome.storage.local.get(["milxdy.remistats.beetol.enabled", legacyKey]);
      return enabledFromStoredValue(
        stored["milxdy.remistats.beetol.enabled"] ?? stored[legacyKey],
        defaultAppEnabled("beetol")
      );
    },
    reminetChat: async () => {
      const stored = await chrome.storage.local.get("milxdy.reminetChat.enabled");
      return enabledFromStoredValue(stored["milxdy.reminetChat.enabled"], defaultAppEnabled("reminetChat"));
    },
    miladychanSpotlight: async () => {
      const stored = await chrome.storage.local.get("milxdy.miladychan.enabled");
      return enabledFromStoredValue(stored["milxdy.miladychan.enabled"], defaultAppEnabled("miladychanSpotlight"));
    },
    music: async () => {
      const stored = await chrome.storage.local.get("milxdy.music.enabled");
      return enabledFromStoredValue(stored["milxdy.music.enabled"], defaultAppEnabled("music"));
    }
  };
  var setEnabledById = {
    wiki: async (enabled) => {
      const stored = await chrome.storage.local.get("remiliaWikiHyperlink.settings");
      const settings = objectValue(stored["remiliaWikiHyperlink.settings"]);
      await chrome.storage.local.set({
        "remiliaWikiHyperlink.settings": {
          ...settings,
          enabled
        }
      });
    },
    wikiSidebar: async (enabled) => {
      const stored = await chrome.storage.local.get("remiliaWikiHyperlink.settings");
      const settings = objectValue(stored["remiliaWikiHyperlink.settings"]);
      await chrome.storage.local.set({
        "remiliaWikiHyperlink.settings": {
          ...settings,
          enabled
        }
      });
    },
    "post-reading": async (enabled) => {
      await chrome.storage.sync.set({ enabled });
    },
    remistats: async (enabled) => {
      await chrome.storage.sync.set({ "milxdy.remistats.enabled": enabled });
    },
    miladymaxxer: async (enabled) => {
      await chrome.storage.sync.set({ mode: enabled ? "milady" : "off" });
    },
    beetol: async (enabled) => {
      await chrome.storage.local.set({ "milxdy.remistats.beetol.enabled": enabled });
    },
    reminetChat: async (enabled) => {
      await chrome.storage.local.set({ "milxdy.reminetChat.enabled": enabled });
    },
    miladychanSpotlight: async (enabled) => {
      await chrome.storage.local.set({ "milxdy.miladychan.enabled": enabled });
    },
    music: async (enabled) => {
      await chrome.storage.local.set({ "milxdy.music.enabled": enabled });
    }
  };
  var FIRST_PARTY_APPS = registry.map((app) => {
    const { entryName: _entryName, entryPoint: _entryPoint, requiredOutputs, css, assets, ...manifest } = app;
    const isEnabled = isEnabledById[app.id];
    if (!isEnabled) throw new Error(`Missing first-party app enablement adapter for ${app.id}`);
    const setEnabled = setEnabledById[app.id];
    return {
      ...manifest,
      available: true,
      unavailableReason: void 0,
      css: css?.map((sheet) => ({ id: sheet.id, path: sheet.path })),
      package: {
        assets,
        webAccessibleAssets: requiredOutputs
      },
      isEnabled,
      setEnabled
    };
  });
  var FIRST_PARTY_APP_IDS = FIRST_PARTY_APPS.map((app) => app.id);
  function objectValue(value) {
    return value && typeof value === "object" ? value : {};
  }
  function defaultAppEnabled(id) {
    return defaultEnabledById.get(id) === true;
  }
  function enabledFromStoredValue(value, fallback) {
    return typeof value === "boolean" ? value : fallback;
  }

  // src/shared/maxProfileBenchmark.ts
  var DIAGNOSTICS_ENABLED_KEY = "milxdy.diagnostics.enabled";
  var FEATURE_TIMINGS_KEY = "milxdy.diagnostics.featureTimings";
  var BENCHMARK_RESULT_PREFIX = "milxdy.diagnostics.benchmark.";
  var BENCHMARK_START_MESSAGE = "milxdy:benchmark:start";
  var DEFAULT_BENCHMARK_DURATION_MS = 3e4;
  var FEATURE_TIMING_FLUSH_WAIT_MS = 1700;
  var running = false;
  function isBenchmarkStartMessage(value) {
    return typeof value === "object" && value !== null && value.type === BENCHMARK_START_MESSAGE;
  }
  async function readProfile() {
    const stored = await safeLocalGet({ [RESKIN_PROFILE_KEY]: DEFAULT_RESKIN_PROFILE });
    return normalizeReskinProfile(stored?.[RESKIN_PROFILE_KEY]);
  }
  async function readCumulativeTimings() {
    const stored = await safeLocalGet({ [FEATURE_TIMINGS_KEY]: {} });
    const raw = stored?.[FEATURE_TIMINGS_KEY];
    if (typeof raw !== "object" || raw === null) return {};
    const out = {};
    for (const [key, value] of Object.entries(raw)) {
      if (typeof value !== "object" || value === null) continue;
      const metric = value;
      out[key] = {
        count: typeof metric.count === "number" ? metric.count : 0,
        totalMs: typeof metric.totalMs === "number" ? metric.totalMs : 0,
        maxMs: typeof metric.maxMs === "number" ? metric.maxMs : 0
      };
    }
    return out;
  }
  function diffTimings(start, end) {
    const out = {};
    for (const [key, endMetric] of Object.entries(end)) {
      const startMetric = start[key] ?? { count: 0, totalMs: 0, maxMs: 0 };
      const count = endMetric.count - startMetric.count;
      if (count <= 0) continue;
      const totalMs = endMetric.totalMs - startMetric.totalMs;
      out[key] = {
        count,
        totalMs: round(totalMs),
        maxMs: endMetric.maxMs,
        // cumulative max; not derivable per-window
        averageMs: round(totalMs / count)
      };
    }
    return out;
  }
  function round(value, places = 1) {
    const factor = 10 ** places;
    return Math.round(value * factor) / factor;
  }
  function delay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
  async function runBenchmark(durationMs = DEFAULT_BENCHMARK_DURATION_MS) {
    if (running) return null;
    if (typeof requestAnimationFrame !== "function" || typeof performance === "undefined") return null;
    running = true;
    try {
      const baselineTimings = await readCumulativeTimings();
      let longTasks = 0;
      let longTaskTotalMs = 0;
      let worstLongTaskMs = 0;
      let observer2 = null;
      if (typeof PerformanceObserver === "function") {
        try {
          observer2 = new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) {
              if (entry.duration < 50) continue;
              longTasks += 1;
              longTaskTotalMs += entry.duration;
              worstLongTaskMs = Math.max(worstLongTaskMs, entry.duration);
            }
          });
          observer2.observe({ entryTypes: ["longtask"] });
        } catch {
          observer2 = null;
        }
      }
      const startedAt = performance.now();
      let frames = 0;
      let worstFrameGapMs = 0;
      let framesOver50ms = 0;
      let framesOver100ms = 0;
      let firstFrameAt = 0;
      let lastFrameAt = 0;
      let haveFirstFrame = false;
      await new Promise((resolve) => {
        let settled = false;
        const finish = () => {
          if (settled) return;
          settled = true;
          resolve();
        };
        const tick = (now) => {
          if (settled) return;
          if (!haveFirstFrame) {
            haveFirstFrame = true;
            firstFrameAt = now;
            lastFrameAt = now;
          } else {
            const gap = now - lastFrameAt;
            lastFrameAt = now;
            frames += 1;
            if (gap > worstFrameGapMs) worstFrameGapMs = gap;
            if (gap > 50) framesOver50ms += 1;
            if (gap > 100) framesOver100ms += 1;
          }
          if (now - startedAt >= durationMs) {
            finish();
            return;
          }
          requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
        setTimeout(finish, durationMs + 2e3);
      });
      const finishedAt = performance.now();
      observer2?.disconnect();
      if (frames === 0) return null;
      await delay(FEATURE_TIMING_FLUSH_WAIT_MS);
      const endTimings = await readCumulativeTimings();
      const elapsedSec = (lastFrameAt - firstFrameAt) / 1e3;
      const result = {
        profile: await readProfile(),
        durationMs: Math.round(finishedAt - startedAt),
        startedAt: Math.round(startedAt),
        finishedAt: Math.round(finishedAt),
        frames,
        averageFps: elapsedSec > 0 ? round(frames / elapsedSec) : 0,
        worstFrameGapMs: round(worstFrameGapMs),
        framesOver50ms,
        framesOver100ms,
        longTasks,
        longTaskTotalMs: round(longTaskTotalMs),
        worstLongTaskMs: round(worstLongTaskMs),
        featureTimings: diffTimings(baselineTimings, endTimings)
      };
      const enabled = await safeLocalGet({ [DIAGNOSTICS_ENABLED_KEY]: false });
      if (enabled?.[DIAGNOSTICS_ENABLED_KEY] === true) {
        await safeLocalSet({ [`${BENCHMARK_RESULT_PREFIX}${result.profile}`]: result });
      }
      return result;
    } finally {
      running = false;
    }
  }
  function setupMaxProfileBenchmark() {
    if (!hasExtensionRuntime() || typeof chrome?.runtime?.onMessage?.addListener !== "function") return;
    chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
      if (!isBenchmarkStartMessage(message)) return void 0;
      if (running) {
        sendResponse({ ok: false, busy: true });
        return false;
      }
      const duration = typeof message.durationMs === "number" && message.durationMs > 0 ? message.durationMs : DEFAULT_BENCHMARK_DURATION_MS;
      void runBenchmark(duration).then((result) => {
        sendResponse({ ok: result !== null, busy: false, result });
      });
      return true;
    });
  }

  // src/shared/json.ts
  function parseJsonObject(value) {
    if (!value) return null;
    try {
      const parsed = JSON.parse(value);
      return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : null;
    } catch {
      return null;
    }
  }

  // src/shared/reskinStyles.ts
  var RESKIN_STYLE_ID = "milxdy-reskin-profile-style";
  var RESKIN_CSS = `
  @font-face {
    font-family: "Milxdy Remilia Mincho";
    src: url("__MILXDY_FONT_BASE__RemiliaMincho-Regular.otf") format("opentype");
    font-weight: 400;
    font-style: normal;
    font-display: swap;
  }

  @font-face {
    font-family: "Milxdy Remilia Hei";
    src: url("__MILXDY_FONT_BASE__Hei.ttf") format("truetype");
    font-weight: 400;
    font-style: normal;
    font-display: swap;
  }

  @font-face {
    font-family: "Milxdy Remilia Menlo";
    src: url("__MILXDY_FONT_BASE__Menlo.woff2") format("woff2");
    font-weight: 400;
    font-style: normal;
    font-display: swap;
  }

  :root {
    --milxdy-rn-blue: #626bb2;
    --milxdy-rn-blue-dark: #171f82;
    --milxdy-green: #2f4d0c;
    --milxdy-green-soft: #b9d9b7;
    --milxdy-mint-bg: #f4ffee;
    --milxdy-pink: #f1a8b7;
    --milxdy-pink-dark: #b35e7d;
    --milxdy-gold: #f2bc21;
    --milxdy-gold-dark: #dda004;
    --milxdy-cream: #ffffee;
    --milxdy-surface: #fbfbfb;
    --milxdy-surface-2: #e5e5e5;
    --milxdy-border: #b4b4b4;
    --milxdy-border-dark: #464a6c;
    --milxdy-text: #19191d;
    --milxdy-muted: rgba(0, 0, 0, 0.56);
    --milxdy-frame-shadow: 0 5px 2.5px rgba(0, 0, 0, 0.15);
    --milxdy-font-tweet: TwitterChirp, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    --milxdy-font-ui: "Milxdy Remilia Hei", "Milxdy Remilia Menlo", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    --milxdy-font-mono: "Milxdy Remilia Menlo", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  }

  html[data-milxdy-locale-script="cyrillic"] {
    --milxdy-font-ui: TwitterChirp, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Noto Sans", Arial, sans-serif;
    --milxdy-font-mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace;
  }

  html[data-milxdy-locale-script="cjk"] {
    --milxdy-font-ui: TwitterChirp, -apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans JP", "Hiragino Sans", "Yu Gothic", Meiryo, sans-serif;
    --milxdy-font-mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace;
  }

  @media (prefers-color-scheme: dark) {
    :root {
      --milxdy-rn-blue: #9ea7ff;
      --milxdy-rn-blue-dark: #cbd0ff;
      --milxdy-green: #c9f0a8;
      --milxdy-green-soft: #263f2b;
      --milxdy-mint-bg: #101b13;
      --milxdy-pink: #7b4056;
      --milxdy-pink-dark: #ffc2d2;
      --milxdy-gold: #ffd978;
      --milxdy-gold-dark: #ffe7a8;
      --milxdy-cream: #f4ffe8;
      --milxdy-surface: #171820;
      --milxdy-surface-2: #20222d;
      --milxdy-border: #4c5064;
      --milxdy-border-dark: #858cc9;
      --milxdy-text: #f0f1f8;
      --milxdy-muted: rgba(240, 241, 248, 0.62);
      --milxdy-frame-shadow: 0 5px 2.5px rgba(0, 0, 0, 0.42);
    }
  }

  html[data-milxdy-reskin-profile][data-milxdy-x-theme="light"] {
    --milxdy-rn-blue: #626bb2;
    --milxdy-rn-blue-dark: #171f82;
    --milxdy-green: #2f4d0c;
    --milxdy-green-soft: #b9d9b7;
    --milxdy-mint-bg: #f4ffee;
    --milxdy-pink: #f1a8b7;
    --milxdy-pink-dark: #b35e7d;
    --milxdy-gold: #f2bc21;
    --milxdy-gold-dark: #dda004;
    --milxdy-cream: #ffffee;
    --milxdy-surface: #fbfbfb;
    --milxdy-surface-2: #e5e5e5;
    --milxdy-border: #b4b4b4;
    --milxdy-border-dark: #464a6c;
    --milxdy-text: #19191d;
    --milxdy-muted: rgba(0, 0, 0, 0.56);
    --milxdy-frame-shadow: 0 5px 2.5px rgba(0, 0, 0, 0.15);
  }

  html[data-milxdy-reskin-profile]:not([data-milxdy-settings-theme="light"])[style*="background-color: rgb(0, 0, 0)"],
  html[data-milxdy-reskin-profile]:not([data-milxdy-settings-theme="light"])[style*="background-color: rgb(22, 24, 28)"],
  html[data-milxdy-reskin-profile][data-milxdy-x-theme="dark"],
  html[data-milxdy-reskin-profile][data-milxdy-x-theme="dim"],
  html[data-milxdy-reskin-profile]:not([data-milxdy-settings-theme="light"]):has(body[style*="background-color: rgb(0, 0, 0)"]),
  html[data-milxdy-reskin-profile]:not([data-milxdy-settings-theme="light"]):has(body[style*="background-color: rgb(22, 24, 28)"]) {
    --milxdy-rn-blue: #9ea7ff;
    --milxdy-rn-blue-dark: #cbd0ff;
    --milxdy-green: #c9f0a8;
    --milxdy-green-soft: #263f2b;
    --milxdy-mint-bg: #101b13;
    --milxdy-pink: #7b4056;
    --milxdy-pink-dark: #ffc2d2;
    --milxdy-gold: #ffd978;
    --milxdy-gold-dark: #ffe7a8;
    --milxdy-cream: #f4ffe8;
    --milxdy-surface: #171820;
    --milxdy-surface-2: #20222d;
    --milxdy-border: #4c5064;
    --milxdy-border-dark: #858cc9;
    --milxdy-text: #f0f1f8;
    --milxdy-muted: rgba(240, 241, 248, 0.62);
    --milxdy-frame-shadow: 0 5px 2.5px rgba(0, 0, 0, 0.42);
  }

  html[data-milxdy-reskin-profile] .remilia-wiki-preview,
  html[data-milxdy-reskin-profile] .post-reading-player,
  html[data-milxdy-reskin-profile] .post-reading-settings,
  html[data-milxdy-reskin-profile] .reminet-tooltip,
  html[data-milxdy-reskin-profile] #beetol-hunter-root .beetol-panel,
  html[data-milxdy-reskin-profile] #beetol-hunter-root .beetol-tab,
  html[data-milxdy-reskin-profile] #milxdy-reminet-chat-root .milxdy-chat-card {
    font-family: "Milxdy Remilia Hei", "Milxdy Remilia Menlo", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace !important;
    letter-spacing: 0 !important;
  }

  html[data-milxdy-locale-script="cyrillic"][data-milxdy-reskin-profile] .remilia-wiki-preview,
  html[data-milxdy-locale-script="cyrillic"][data-milxdy-reskin-profile] .post-reading-player,
  html[data-milxdy-locale-script="cyrillic"][data-milxdy-reskin-profile] .post-reading-settings,
  html[data-milxdy-locale-script="cyrillic"][data-milxdy-reskin-profile] .reminet-tooltip,
  html[data-milxdy-locale-script="cyrillic"][data-milxdy-reskin-profile] #beetol-hunter-root .beetol-panel,
  html[data-milxdy-locale-script="cyrillic"][data-milxdy-reskin-profile] #beetol-hunter-root .beetol-tab,
  html[data-milxdy-locale-script="cyrillic"][data-milxdy-reskin-profile] #milxdy-reminet-chat-root .milxdy-chat-card,
  html[data-milxdy-locale-script="cjk"][data-milxdy-reskin-profile] .remilia-wiki-preview,
  html[data-milxdy-locale-script="cjk"][data-milxdy-reskin-profile] .post-reading-player,
  html[data-milxdy-locale-script="cjk"][data-milxdy-reskin-profile] .post-reading-settings,
  html[data-milxdy-locale-script="cjk"][data-milxdy-reskin-profile] .reminet-tooltip,
  html[data-milxdy-locale-script="cjk"][data-milxdy-reskin-profile] #beetol-hunter-root .beetol-panel,
  html[data-milxdy-locale-script="cjk"][data-milxdy-reskin-profile] #beetol-hunter-root .beetol-tab,
  html[data-milxdy-locale-script="cjk"][data-milxdy-reskin-profile] #milxdy-reminet-chat-root .milxdy-chat-card {
    font-family: var(--milxdy-font-ui) !important;
  }

  html[data-milxdy-settings-theme="light"],
  html[data-milxdy-settings-theme="light"] body,
  html[data-milxdy-settings-theme="light"] #react-root,
  html[data-milxdy-settings-theme="light"] main,
  html[data-milxdy-settings-theme="light"] [data-testid="primaryColumn"],
  html[data-milxdy-settings-theme="light"] [data-testid="sidebarColumn"] {
    background-color: #ffffff !important;
    color: #0f1419 !important;
    color-scheme: light !important;
  }

  html[data-milxdy-settings-theme="light"] [data-testid="primaryColumn"] > div > div:first-child,
  html[data-milxdy-settings-theme="light"] [data-testid="primaryColumn"] [role="navigation"],
  html[data-milxdy-settings-theme="light"] [data-testid="sidebarColumn"] [role="search"],
  html[data-milxdy-settings-theme="light"] [data-testid="sidebarColumn"] [role="search"] *,
  html[data-milxdy-settings-theme="light"] [aria-label="Search query"],
  html[data-milxdy-settings-theme="light"] [data-testid="SearchBox_Search_Input"],
  html[data-milxdy-settings-theme="light"] [data-testid="DMDrawer"],
  html[data-milxdy-settings-theme="light"] [data-testid="GrokDrawer"],
  html[data-milxdy-settings-theme="light"] [aria-label*="Grok" i][role="button"],
  html[data-milxdy-settings-theme="light"] [aria-label*="Chat" i][role="button"] {
    background-color: #ffffff !important;
    color: #0f1419 !important;
    border-color: #eff3f4 !important;
    color-scheme: light !important;
  }

  html[data-milxdy-settings-theme="light"] [data-testid="sidebarColumn"] [role="search"] > div,
  html[data-milxdy-settings-theme="light"] [data-testid="sidebarColumn"] [role="search"] label,
  html[data-milxdy-settings-theme="light"] [data-testid="sidebarColumn"] [role="search"] [dir],
  html[data-milxdy-settings-theme="light"] [data-testid="SearchBox_Search_Input"] {
    background-color: #eff3f4 !important;
    color: #0f1419 !important;
  }

  html[data-milxdy-settings-theme="light"] [style*="background-color: rgb(0, 0, 0)"],
  html[data-milxdy-settings-theme="light"] [style*="background-color: rgb(22, 24, 28)"],
  html[data-milxdy-settings-theme="light"] [style*="background-color: rgb(32, 35, 39)"],
  html[data-milxdy-settings-theme="light"] [style*="background-color: rgb(39, 44, 48)"],
  html[data-milxdy-settings-theme="light"] [style*="background-color: rgba(0, 0, 0"],
  html[data-milxdy-settings-theme="light"] [style*="background-color: rgba(22, 24, 28"],
  html[data-milxdy-settings-theme="light"] [style*="background-color: rgba(32, 35, 39"] {
    background-color: #ffffff !important;
  }

  html[data-milxdy-settings-theme="light"] [style*="background-color: rgb(21, 32, 43)"],
  html[data-milxdy-settings-theme="light"] [style*="background-color: rgb(25, 39, 52)"],
  html[data-milxdy-settings-theme="light"] [style*="background-color: rgb(30, 39, 50)"] {
    background-color: #f7f9f9 !important;
  }

  html[data-milxdy-settings-theme="light"] [style*="border-color: rgb(47, 51, 54)"],
  html[data-milxdy-settings-theme="light"] [style*="border-color: rgb(56, 68, 77)"],
  html[data-milxdy-settings-theme="light"] [style*="border-color: rgba(47, 51, 54"],
  html[data-milxdy-settings-theme="light"] [style*="border-color: rgba(56, 68, 77"],
  html[data-milxdy-settings-theme="light"] [style*="border-bottom-color: rgb(47, 51, 54)"],
  html[data-milxdy-settings-theme="light"] [style*="border-bottom-color: rgb(56, 68, 77)"],
  html[data-milxdy-settings-theme="light"] [style*="border-bottom-color: rgba(47, 51, 54"],
  html[data-milxdy-settings-theme="light"] [style*="border-bottom-color: rgba(56, 68, 77"] {
    border-color: #eff3f4 !important;
  }

  html[data-milxdy-settings-theme="light"] [style*="color: rgb(231, 233, 234)"],
  html[data-milxdy-settings-theme="light"] [style*="color: rgb(247, 249, 249)"] {
    color: #0f1419 !important;
  }

  html[data-milxdy-settings-theme="light"] [style*="color: rgb(113, 118, 123)"],
  html[data-milxdy-settings-theme="light"] [style*="color: rgb(139, 152, 165)"] {
    color: #536471 !important;
  }

  html[data-milxdy-settings-theme="dark"],
  html[data-milxdy-settings-theme="dark"] body,
  html[data-milxdy-settings-theme="dark"] #react-root,
  html[data-milxdy-settings-theme="dark"] main,
  html[data-milxdy-settings-theme="dark"] [data-testid="primaryColumn"],
  html[data-milxdy-settings-theme="dark"] [data-testid="sidebarColumn"] {
    background-color: #000000 !important;
    color: #e7e9ea !important;
    color-scheme: dark !important;
  }

  html[data-milxdy-settings-theme="dark"] [data-testid="primaryColumn"] > div > div:first-child,
  html[data-milxdy-settings-theme="dark"] [data-testid="primaryColumn"] [role="navigation"],
  html[data-milxdy-settings-theme="dark"] [data-testid="sidebarColumn"] [role="search"],
  html[data-milxdy-settings-theme="dark"] [data-testid="sidebarColumn"] [role="search"] *,
  html[data-milxdy-settings-theme="dark"] [aria-label="Search query"],
  html[data-milxdy-settings-theme="dark"] [data-testid="SearchBox_Search_Input"],
  html[data-milxdy-settings-theme="dark"] [data-testid="DMDrawer"],
  html[data-milxdy-settings-theme="dark"] [data-testid="GrokDrawer"],
  html[data-milxdy-settings-theme="dark"] [aria-label*="Grok" i][role="button"],
  html[data-milxdy-settings-theme="dark"] [aria-label*="Chat" i][role="button"] {
    background-color: #000000 !important;
    color: #e7e9ea !important;
    border-color: #2f3336 !important;
    color-scheme: dark !important;
  }

  html[data-milxdy-settings-theme="dark"] [data-testid="sidebarColumn"] [role="search"] > div,
  html[data-milxdy-settings-theme="dark"] [data-testid="sidebarColumn"] [role="search"] label,
  html[data-milxdy-settings-theme="dark"] [data-testid="sidebarColumn"] [role="search"] [dir],
  html[data-milxdy-settings-theme="dark"] [data-testid="SearchBox_Search_Input"] {
    background-color: #202327 !important;
    color: #e7e9ea !important;
  }

  html[data-milxdy-settings-theme="dark"] [style*="background-color: rgb(255, 255, 255)"],
  html[data-milxdy-settings-theme="dark"] [style*="background-color: rgb(247, 249, 249)"],
  html[data-milxdy-settings-theme="dark"] [style*="background-color: rgb(239, 243, 244)"],
  html[data-milxdy-settings-theme="dark"] [style*="background-color: rgba(255, 255, 255"],
  html[data-milxdy-settings-theme="dark"] [style*="background-color: rgba(247, 249, 249"],
  html[data-milxdy-settings-theme="dark"] [style*="background-color: rgba(239, 243, 244"] {
    background-color: #000000 !important;
  }

  html[data-milxdy-settings-theme="dark"] [style*="border-color: rgb(239, 243, 244)"],
  html[data-milxdy-settings-theme="dark"] [style*="border-color: rgb(207, 217, 222)"],
  html[data-milxdy-settings-theme="dark"] [style*="border-bottom-color: rgb(239, 243, 244)"],
  html[data-milxdy-settings-theme="dark"] [style*="border-bottom-color: rgb(207, 217, 222)"] {
    border-color: #2f3336 !important;
  }

  html[data-milxdy-settings-theme="dark"] [style*="color: rgb(15, 20, 25)"],
  html[data-milxdy-settings-theme="dark"] [style*="color: rgb(0, 0, 0)"] {
    color: #e7e9ea !important;
  }

  html[data-milxdy-settings-theme="dark"] [style*="color: rgb(83, 100, 113)"],
  html[data-milxdy-settings-theme="dark"] [style*="color: rgb(113, 118, 123)"] {
    color: #71767b !important;
  }

  html[data-milxdy-reskin-profile="moderate"] .remilia-wiki-preview,
  html[data-milxdy-reskin-profile="moderate"] .post-reading-player,
  html[data-milxdy-reskin-profile="moderate"] .post-reading-settings {
    border-color: color-mix(in srgb, var(--milxdy-pink-dark) 42%, var(--milxdy-border)) !important;
    background:
      linear-gradient(180deg, rgba(255, 255, 255, 0.74), rgba(255, 255, 255, 0) 38px),
      var(--milxdy-surface) !important;
    color: var(--milxdy-text) !important;
  }

  html[data-milxdy-reskin-profile="moderate"] .remilia-wiki-link {
    color: var(--remilia-wiki-link-color, var(--milxdy-pink-dark)) !important;
  }

  html[data-milxdy-reskin-profile="moderate"] .post-reading-button:hover,
  html[data-milxdy-reskin-profile="moderate"] .post-reading-button[aria-pressed="true"],
  html[data-milxdy-reskin-profile="moderate"] .post-reading-control:hover {
    color: var(--milxdy-pink-dark) !important;
    background: color-mix(in srgb, var(--milxdy-pink) 28%, transparent) !important;
  }

  html[data-milxdy-reskin-profile="moderate"] .reminet-badge-content,
  html[data-milxdy-reskin-profile="moderate"] .reminet-compact-badge {
    border: 1px solid color-mix(in srgb, var(--milxdy-rn-blue) 48%, var(--milxdy-border)) !important;
    border-radius: 5px !important;
    background: color-mix(in srgb, var(--milxdy-rn-blue) 10%, var(--milxdy-surface)) !important;
  }

  html[data-milxdy-reskin-profile="moderate"] #beetol-hunter-root {
    --beetol-accent: var(--milxdy-green);
    --beetol-accent-strong: #23784b;
  }

  html[data-milxdy-reskin-profile="max"] .remilia-wiki-preview,
  html[data-milxdy-reskin-profile="max"] .post-reading-player,
  html[data-milxdy-reskin-profile="max"] .post-reading-settings,
  html[data-milxdy-reskin-profile="max"] .reminet-tooltip {
    border: 1px solid var(--milxdy-border) !important;
    border-right: 3px solid #a3a3a3 !important;
    border-bottom: 4px solid #a3a3a3 !important;
    border-radius: 6px !important;
    background:
      linear-gradient(180deg, rgba(255, 255, 255, 0.72), rgba(255, 255, 255, 0) 38px),
      var(--milxdy-surface) !important;
    color: var(--milxdy-text) !important;
    box-shadow: var(--milxdy-frame-shadow) !important;
  }

  html[data-milxdy-reskin-profile="max"] .remilia-wiki-link {
    color: var(--milxdy-pink-dark) !important;
    text-decoration-style: solid !important;
  }

  html[data-milxdy-reskin-profile="max"] .post-reading-player {
    border-radius: 999px !important;
  }

  html[data-milxdy-reskin-profile="max"] .post-reading-button:hover,
  html[data-milxdy-reskin-profile="max"] .post-reading-button[aria-pressed="true"],
  html[data-milxdy-reskin-profile="max"] .post-reading-control:hover {
    color: var(--milxdy-pink-dark) !important;
    background: color-mix(in srgb, var(--milxdy-pink) 36%, transparent) !important;
  }

  html[data-milxdy-reskin-profile][data-milxdy-x-theme="dark"] .post-reading-player,
  html[data-milxdy-reskin-profile][data-milxdy-x-theme="dark"] .post-reading-settings,
  html[data-milxdy-reskin-profile][data-milxdy-x-theme="dim"] .post-reading-player,
  html[data-milxdy-reskin-profile][data-milxdy-x-theme="dim"] .post-reading-settings {
    border-color: color-mix(in srgb, var(--milxdy-border-dark) 72%, #ffffff 12%) !important;
    border-right-color: color-mix(in srgb, var(--milxdy-border-dark) 84%, #000000) !important;
    border-bottom-color: color-mix(in srgb, var(--milxdy-border-dark) 84%, #000000) !important;
    background:
      linear-gradient(180deg, rgba(255, 255, 255, 0.08), rgba(255, 255, 255, 0) 18px),
      linear-gradient(180deg, rgb(37, 39, 48), rgb(23, 24, 32)) !important;
    color: #f4ffe8 !important;
    box-shadow:
      0 8px 24px rgba(0, 0, 0, 0.42),
      inset 1px 1px 0 rgba(255, 255, 255, 0.12) !important;
  }

  html[data-milxdy-reskin-profile][data-milxdy-x-theme="dark"] .post-reading-title,
  html[data-milxdy-reskin-profile][data-milxdy-x-theme="dark"] .post-reading-button,
  html[data-milxdy-reskin-profile][data-milxdy-x-theme="dark"] .post-reading-ocr,
  html[data-milxdy-reskin-profile][data-milxdy-x-theme="dark"] .post-reading-hint,
  html[data-milxdy-reskin-profile][data-milxdy-x-theme="dark"] .post-reading-settings label,
  html[data-milxdy-reskin-profile][data-milxdy-x-theme="dim"] .post-reading-title,
  html[data-milxdy-reskin-profile][data-milxdy-x-theme="dim"] .post-reading-button,
  html[data-milxdy-reskin-profile][data-milxdy-x-theme="dim"] .post-reading-ocr,
  html[data-milxdy-reskin-profile][data-milxdy-x-theme="dim"] .post-reading-hint,
  html[data-milxdy-reskin-profile][data-milxdy-x-theme="dim"] .post-reading-settings label {
    color: #f4ffe8 !important;
  }

  html[data-milxdy-reskin-profile][data-milxdy-x-theme="dark"] .post-reading-control,
  html[data-milxdy-reskin-profile][data-milxdy-x-theme="dark"] .post-reading-close,
  html[data-milxdy-reskin-profile][data-milxdy-x-theme="dim"] .post-reading-control,
  html[data-milxdy-reskin-profile][data-milxdy-x-theme="dim"] .post-reading-close {
    color: #f4ffe8 !important;
  }

  html[data-milxdy-reskin-profile][data-milxdy-x-theme="dark"] .post-reading-control:hover,
  html[data-milxdy-reskin-profile][data-milxdy-x-theme="dark"] .post-reading-button:hover,
  html[data-milxdy-reskin-profile][data-milxdy-x-theme="dark"] .post-reading-button[aria-pressed="true"],
  html[data-milxdy-reskin-profile][data-milxdy-x-theme="dark"] .post-reading-close:hover,
  html[data-milxdy-reskin-profile][data-milxdy-x-theme="dim"] .post-reading-control:hover,
  html[data-milxdy-reskin-profile][data-milxdy-x-theme="dim"] .post-reading-button:hover,
  html[data-milxdy-reskin-profile][data-milxdy-x-theme="dim"] .post-reading-button[aria-pressed="true"],
  html[data-milxdy-reskin-profile][data-milxdy-x-theme="dim"] .post-reading-close:hover {
    color: #ffc2d2 !important;
    background: rgba(255, 194, 210, 0.14) !important;
  }

  html[data-milxdy-reskin-profile="max"][data-milxdy-visual-remistats-box="true"] .reminet-badge-content,
  html[data-milxdy-reskin-profile="max"][data-milxdy-visual-remistats-box="true"] .reminet-compact-badge,
  html[data-milxdy-reskin-profile="max"][data-milxdy-visual-remistats-box="true"] .reminet-incoming-poke-flag {
    border: 1px solid var(--milxdy-border) !important;
    border-right: 2px solid var(--milxdy-border-dark) !important;
    border-bottom: 2px solid var(--milxdy-border-dark) !important;
    border-radius: 5px !important;
    background: color-mix(in srgb, var(--milxdy-rn-blue) 16%, var(--milxdy-surface)) !important;
    color: var(--milxdy-rn-blue-dark) !important;
    box-shadow: inset 1px 1px 0 rgba(255, 255, 255, 0.52) !important;
  }

  html[data-milxdy-reskin-profile="max"] #beetol-hunter-root {
    --beetol-accent: var(--milxdy-green);
    --beetol-accent-strong: #23784b;
    --beetol-panel: color-mix(in srgb, var(--milxdy-surface) 96%, transparent);
    --beetol-button: color-mix(in srgb, var(--milxdy-green-soft) 34%, var(--milxdy-surface));
    --beetol-border: var(--milxdy-border);
    --beetol-text: var(--milxdy-text);
    --beetol-muted: var(--milxdy-muted);
  }

  html[data-milxdy-reskin-profile="min"] .remilia-wiki-preview {
    border-radius: 6px !important;
    box-shadow: 0 4px 14px rgba(0, 0, 0, 0.14) !important;
  }

  html[data-milxdy-reskin-profile="min"] .reminet-badge-content {
    padding-left: 4px !important;
    padding-right: 4px !important;
    background: transparent !important;
  }

  html[data-milxdy-reskin-profile="max"] {
    background:
      linear-gradient(180deg, rgba(217, 240, 214, 0.42), rgba(244, 255, 238, 0.2) 180px, transparent 360px),
      var(--milxdy-surface) !important;
    background-attachment: fixed, fixed !important;
    background-repeat: no-repeat, repeat !important;
    background-size: 100vw 420px, auto !important;
  }

  html[data-milxdy-reskin-profile="moderate"] {
    background: color-mix(in srgb, var(--milxdy-green-soft) 20%, var(--milxdy-surface)) !important;
  }

  html[data-milxdy-reskin-profile="max"] body,
  html[data-milxdy-reskin-profile="moderate"] body {
    background: transparent !important;
  }

  html[data-milxdy-reskin-profile="max"][data-milxdy-visual-background-fade="false"],
  html[data-milxdy-reskin-profile="moderate"][data-milxdy-visual-background-fade="false"] {
    background: var(--milxdy-surface) !important;
  }

  html[data-milxdy-reskin-profile="max"][style*="background-color: rgb(0, 0, 0)"],
  html[data-milxdy-reskin-profile="max"][style*="background-color: rgb(22, 24, 28)"],
  html[data-milxdy-reskin-profile="max"][data-milxdy-x-theme="dark"],
  html[data-milxdy-reskin-profile="max"][data-milxdy-x-theme="dim"],
  html[data-milxdy-reskin-profile="max"]:has(body[style*="background-color: rgb(0, 0, 0)"]),
  html[data-milxdy-reskin-profile="max"]:has(body[style*="background-color: rgb(22, 24, 28)"]) {
    background:
      linear-gradient(180deg, rgba(43, 70, 48, 0.4), rgba(16, 27, 19, 0.24) 180px, transparent 360px),
      var(--milxdy-surface) !important;
  }

  html[data-milxdy-reskin-profile="moderate"][style*="background-color: rgb(0, 0, 0)"],
  html[data-milxdy-reskin-profile="moderate"][style*="background-color: rgb(22, 24, 28)"],
  html[data-milxdy-reskin-profile="moderate"][data-milxdy-x-theme="dark"],
  html[data-milxdy-reskin-profile="moderate"][data-milxdy-x-theme="dim"] {
    background: color-mix(in srgb, var(--milxdy-green-soft) 14%, var(--milxdy-surface)) !important;
  }

  html[data-milxdy-reskin-profile="max"] body,
  html[data-milxdy-reskin-profile="max"] button,
  html[data-milxdy-reskin-profile="max"] input,
  html[data-milxdy-reskin-profile="max"] textarea,
  html[data-milxdy-reskin-profile="max"] select {
    font-family: var(--milxdy-font-ui) !important;
    letter-spacing: 0 !important;
  }

  html[data-milxdy-reskin-profile="moderate"] button,
  html[data-milxdy-reskin-profile="moderate"] input,
  html[data-milxdy-reskin-profile="moderate"] textarea,
  html[data-milxdy-reskin-profile="moderate"] select {
    font-family: var(--milxdy-font-ui) !important;
    letter-spacing: 0 !important;
  }

  html[data-milxdy-reskin-profile="max"] article [data-testid="tweetText"],
  html[data-milxdy-reskin-profile="max"] article [data-testid="tweetText"] *,
  html[data-milxdy-reskin-profile="max"] [data-testid="quoteTweet"] [data-testid="tweetText"],
  html[data-milxdy-reskin-profile="max"] [data-testid="quoteTweet"] [data-testid="tweetText"] * {
    font-family: var(--milxdy-font-tweet) !important;
    letter-spacing: 0 !important;
  }

  html[data-milxdy-reskin-profile="moderate"] article [data-testid="tweetText"],
  html[data-milxdy-reskin-profile="moderate"] article [data-testid="tweetText"] *,
  html[data-milxdy-reskin-profile="moderate"] [data-testid="quoteTweet"] [data-testid="tweetText"],
  html[data-milxdy-reskin-profile="moderate"] [data-testid="quoteTweet"] [data-testid="tweetText"] * {
    font-family: var(--milxdy-font-tweet) !important;
    letter-spacing: 0 !important;
  }

  html[data-milxdy-reskin-profile="max"] header[role="banner"],
  html[data-milxdy-reskin-profile="max"] header[role="banner"] *,
  html[data-milxdy-reskin-profile="max"] [data-testid="sidebarColumn"],
  html[data-milxdy-reskin-profile="max"] [data-testid="sidebarColumn"] *,
  html[data-milxdy-reskin-profile="max"] [data-testid="User-Name"],
  html[data-milxdy-reskin-profile="max"] [data-testid="User-Name"] *,
  html[data-milxdy-reskin-profile="max"] time,
  html[data-milxdy-reskin-profile="max"] [data-testid="app-bar-close"] {
    font-family: var(--milxdy-font-ui) !important;
    letter-spacing: 0 !important;
  }

  html[data-milxdy-reskin-profile="moderate"] header[role="banner"],
  html[data-milxdy-reskin-profile="moderate"] header[role="banner"] *,
  html[data-milxdy-reskin-profile="moderate"] article [data-testid="User-Name"],
  html[data-milxdy-reskin-profile="moderate"] article [data-testid="User-Name"] *,
  html[data-milxdy-reskin-profile="moderate"] [data-testid="primaryColumn"] [data-testid="UserName"],
  html[data-milxdy-reskin-profile="moderate"] [data-testid="primaryColumn"] [data-testid="UserName"] *,
  html[data-milxdy-reskin-profile="moderate"] article time,
  html[data-milxdy-reskin-profile="moderate"] [data-testid="app-bar-close"] {
    font-family: var(--milxdy-font-ui) !important;
    letter-spacing: 0 !important;
  }

  html[data-milxdy-reskin-profile="max"] [data-testid="User-Name"] span,
  html[data-milxdy-reskin-profile="max"] article time {
    font-family: var(--milxdy-font-mono) !important;
  }

  html[data-milxdy-reskin-profile="moderate"] article [data-testid="User-Name"] span,
  html[data-milxdy-reskin-profile="moderate"] article time {
    font-family: var(--milxdy-font-mono) !important;
  }

  html[data-milxdy-reskin-profile="moderate"] article [data-testid="User-Name"],
  html[data-milxdy-reskin-profile="moderate"] article [data-testid="User-Name"] *,
  html[data-milxdy-reskin-profile="moderate"] [data-testid="primaryColumn"] [data-testid="UserName"],
  html[data-milxdy-reskin-profile="moderate"] [data-testid="primaryColumn"] [data-testid="UserName"] *,
  html[data-milxdy-reskin-profile="moderate"] article time {
    font-family: TwitterChirp, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif !important;
    letter-spacing: 0 !important;
  }

  html[data-milxdy-reskin-profile="moderate"] [data-testid="UserDescription"],
  html[data-milxdy-reskin-profile="moderate"] [data-testid="UserDescription"] * {
    font-family: var(--milxdy-font-tweet) !important;
    letter-spacing: 0 !important;
  }

  html[data-milxdy-reskin-profile="moderate"] article [data-milxdy-tweet-header="true"] {
    align-items: center !important;
    column-gap: 4px !important;
    display: flex !important;
    flex-wrap: wrap !important;
    min-width: 0 !important;
    row-gap: 1px !important;
  }

  html[data-milxdy-reskin-profile="moderate"] article [data-milxdy-display-name-row="true"] {
    flex: 1 1 100% !important;
    max-width: 100% !important;
    min-width: 0 !important;
    overflow: hidden !important;
  }

  html[data-milxdy-reskin-profile="moderate"] article [data-milxdy-display-name="true"],
  html[data-milxdy-reskin-profile="moderate"] article [data-milxdy-display-name="true"] span {
    max-width: 100% !important;
    min-width: 0 !important;
    overflow: hidden !important;
    overflow-wrap: normal !important;
    text-overflow: ellipsis !important;
    white-space: nowrap !important;
  }

  html[data-milxdy-reskin-profile="moderate"] article [data-milxdy-metadata-row="true"] {
    align-items: center !important;
    display: flex !important;
    flex: 1 1 100% !important;
    flex-wrap: nowrap !important;
    gap: 4px !important;
    max-width: 100% !important;
    min-height: 17px !important;
    min-width: 0 !important;
    overflow: visible !important;
  }

  html[data-milxdy-reskin-profile="moderate"] article [data-milxdy-metadata-row="true"] a,
  html[data-milxdy-reskin-profile="moderate"] article [data-milxdy-metadata-row="true"] div,
  html[data-milxdy-reskin-profile="moderate"] article [data-milxdy-metadata-row="true"] span {
    flex: 0 1 auto !important;
    max-width: none !important;
    min-width: auto !important;
    overflow: visible !important;
    overflow-wrap: normal !important;
    text-overflow: clip !important;
    white-space: nowrap !important;
  }

  html[data-milxdy-reskin-profile="moderate"] article [data-milxdy-metadata-row="true"] .reminet-badge-slot,
  html[data-milxdy-reskin-profile="moderate"] article [data-milxdy-metadata-row="true"] .reminet-score-badge {
    flex: 0 0 auto !important;
    margin-left: 4px !important;
    min-width: 0 !important;
  }

  html[data-milxdy-reskin-profile="max"] article [data-milxdy-tweet-header="true"],
  html[data-milxdy-reskin-profile="max"] article [data-milxdy-display-name-row="true"],
  html[data-milxdy-reskin-profile="max"] article [data-milxdy-metadata-row="true"] {
    min-width: 0 !important;
  }

  html[data-milxdy-reskin-profile="max"] article [data-milxdy-display-name-row="true"] {
    flex: 1 1 100% !important;
    max-width: 100% !important;
    overflow: hidden !important;
  }

  html[data-milxdy-reskin-profile="max"] article [data-milxdy-display-name="true"],
  html[data-milxdy-reskin-profile="max"] article [data-milxdy-display-name="true"] span {
    min-width: 0 !important;
    max-width: 100% !important;
    overflow: hidden !important;
    overflow-wrap: normal !important;
    text-overflow: ellipsis !important;
    white-space: nowrap !important;
  }

  html[data-milxdy-reskin-profile="max"] article [data-milxdy-metadata-row="true"] {
    align-items: center !important;
    display: flex !important;
    flex: 1 1 auto !important;
    flex-wrap: nowrap !important;
    gap: 4px !important;
    max-width: 100% !important;
    min-height: 17px !important;
    min-width: 0 !important;
    overflow: visible !important;
  }

  html[data-milxdy-reskin-profile="max"] article [data-milxdy-metadata-row="true"] a,
  html[data-milxdy-reskin-profile="max"] article [data-milxdy-metadata-row="true"] span {
    min-width: auto !important;
    max-width: none !important;
    overflow: visible !important;
    overflow-wrap: normal !important;
    text-overflow: clip !important;
    white-space: nowrap !important;
  }

  html[data-milxdy-reskin-profile="max"] article [data-milxdy-metadata-row="true"] .reminet-badge-slot,
  html[data-milxdy-reskin-profile="max"] article [data-milxdy-metadata-row="true"] .reminet-score-badge {
    flex: 0 0 auto !important;
    min-width: 0 !important;
  }

  html[data-milxdy-reskin-profile="max"] article [data-testid="User-Name"] time,
  html[data-milxdy-reskin-profile="max"] article [data-testid="User-Name"] time *,
  html[data-milxdy-reskin-profile="max"] article [data-testid="User-Name"] .miladymaxxer-level-inline,
  html[data-milxdy-reskin-profile="max"] article [data-testid="User-Name"] .reminet-score-badge {
    flex: 0 0 auto !important;
    white-space: nowrap !important;
  }

  html[data-milxdy-reskin-profile="max"] article [data-testid="tweetPhoto"],
  html[data-milxdy-reskin-profile="max"] article [data-testid="videoPlayer"],
  html[data-milxdy-reskin-profile="max"] article div[aria-label="Image"] {
    max-height: var(--milxdy-max-media-height, none) !important;
  }

  html[data-milxdy-reskin-profile="max"]:not([data-milxdy-visual-max-media-height="0"]) article [data-testid="tweetPhoto"],
  html[data-milxdy-reskin-profile="max"]:not([data-milxdy-visual-max-media-height="0"]) article [data-testid="videoPlayer"],
  html[data-milxdy-reskin-profile="max"]:not([data-milxdy-visual-max-media-height="0"]) article div[aria-label="Image"] {
    overflow: hidden !important;
  }

  html[data-milxdy-reskin-profile="max"]:not([data-milxdy-visual-max-media-height="0"]) article [data-testid="tweetPhoto"] img,
  html[data-milxdy-reskin-profile="max"]:not([data-milxdy-visual-max-media-height="0"]) article [data-testid="videoPlayer"] video,
  html[data-milxdy-reskin-profile="max"]:not([data-milxdy-visual-max-media-height="0"]) article div[aria-label="Image"] img {
    max-height: var(--milxdy-max-media-height, none) !important;
    object-fit: contain !important;
  }

  html[data-milxdy-reskin-profile="max"] [aria-modal="true"] [data-testid="tweetPhoto"],
  html[data-milxdy-reskin-profile="max"] [aria-modal="true"] [data-testid="videoPlayer"],
  html[data-milxdy-reskin-profile="max"] [aria-modal="true"] div[aria-label="Image"],
  html[data-milxdy-reskin-profile="max"] [role="dialog"] [data-testid="tweetPhoto"],
  html[data-milxdy-reskin-profile="max"] [role="dialog"] [data-testid="videoPlayer"],
  html[data-milxdy-reskin-profile="max"] [role="dialog"] div[aria-label="Image"] {
    max-height: none !important;
    overflow: visible !important;
  }

  html[data-milxdy-reskin-profile="max"] [aria-modal="true"] [data-testid="tweetPhoto"] img,
  html[data-milxdy-reskin-profile="max"] [aria-modal="true"] [data-testid="videoPlayer"] video,
  html[data-milxdy-reskin-profile="max"] [aria-modal="true"] div[aria-label="Image"] img,
  html[data-milxdy-reskin-profile="max"] [role="dialog"] [data-testid="tweetPhoto"] img,
  html[data-milxdy-reskin-profile="max"] [role="dialog"] [data-testid="videoPlayer"] video,
  html[data-milxdy-reskin-profile="max"] [role="dialog"] div[aria-label="Image"] img {
    max-height: none !important;
  }

  html[data-milxdy-reskin-profile="moderate"]:not([data-milxdy-visual-max-media-height="0"]) [data-testid="tweetPhoto"],
  html[data-milxdy-reskin-profile="moderate"]:not([data-milxdy-visual-max-media-height="0"]) [data-testid="videoPlayer"],
  html[data-milxdy-reskin-profile="moderate"]:not([data-milxdy-visual-max-media-height="0"]) div[aria-label="Image"] {
    max-height: var(--milxdy-max-media-height, none) !important;
    overflow: hidden !important;
  }

  html[data-milxdy-reskin-profile="moderate"]:not([data-milxdy-visual-max-media-height="0"]) [data-testid="tweetPhoto"] img,
  html[data-milxdy-reskin-profile="moderate"]:not([data-milxdy-visual-max-media-height="0"]) [data-testid="videoPlayer"] video,
  html[data-milxdy-reskin-profile="moderate"]:not([data-milxdy-visual-max-media-height="0"]) div[aria-label="Image"] img {
    max-height: var(--milxdy-max-media-height, none) !important;
    object-fit: contain !important;
  }

  html[data-milxdy-reskin-profile="max"] main[role="main"] > div > div:first-child,
  html[data-milxdy-reskin-profile="max"] [data-testid="primaryColumn"] > div > div:first-child {
    background:
      linear-gradient(180deg, color-mix(in srgb, var(--milxdy-green-soft) 72%, #ffffff), color-mix(in srgb, var(--milxdy-green-soft) 26%, #ffffff)) !important;
    border-bottom: 1px solid var(--milxdy-green) !important;
    box-shadow: inset 2px 2px 1px rgba(255, 255, 255, 0.55) !important;
  }

  html[data-milxdy-reskin-profile="moderate"] main[role="main"] > div > div:first-child,
  html[data-milxdy-reskin-profile="moderate"] [data-testid="primaryColumn"] > div > div:first-child {
    background: color-mix(in srgb, var(--milxdy-green-soft) 42%, var(--milxdy-surface)) !important;
    border-bottom: 1px solid color-mix(in srgb, var(--milxdy-green) 38%, transparent) !important;
    box-shadow: none !important;
  }

  html[data-milxdy-reskin-profile="max"][style*="background-color: rgb(0, 0, 0)"] main[role="main"] > div > div:first-child,
  html[data-milxdy-reskin-profile="max"][style*="background-color: rgb(0, 0, 0)"] [data-testid="primaryColumn"] > div > div:first-child,
  html[data-milxdy-reskin-profile="max"][style*="background-color: rgb(22, 24, 28)"] main[role="main"] > div > div:first-child,
  html[data-milxdy-reskin-profile="max"][style*="background-color: rgb(22, 24, 28)"] [data-testid="primaryColumn"] > div > div:first-child,
  html[data-milxdy-reskin-profile="max"]:has(body[style*="background-color: rgb(0, 0, 0)"]) main[role="main"] > div > div:first-child,
  html[data-milxdy-reskin-profile="max"]:has(body[style*="background-color: rgb(0, 0, 0)"]) [data-testid="primaryColumn"] > div > div:first-child,
  html[data-milxdy-reskin-profile="max"]:has(body[style*="background-color: rgb(22, 24, 28)"]) main[role="main"] > div > div:first-child,
  html[data-milxdy-reskin-profile="max"]:has(body[style*="background-color: rgb(22, 24, 28)"]) [data-testid="primaryColumn"] > div > div:first-child {
    background:
      linear-gradient(180deg, color-mix(in srgb, var(--milxdy-green-soft) 78%, var(--milxdy-surface-2)), color-mix(in srgb, var(--milxdy-green-soft) 34%, var(--milxdy-surface))) !important;
    box-shadow: inset 2px 2px 1px rgba(255, 255, 255, 0.08) !important;
  }

  html[data-milxdy-reskin-profile="moderate"][style*="background-color: rgb(0, 0, 0)"] main[role="main"] > div > div:first-child,
  html[data-milxdy-reskin-profile="moderate"][style*="background-color: rgb(0, 0, 0)"] [data-testid="primaryColumn"] > div > div:first-child,
  html[data-milxdy-reskin-profile="moderate"][style*="background-color: rgb(22, 24, 28)"] main[role="main"] > div > div:first-child,
  html[data-milxdy-reskin-profile="moderate"][style*="background-color: rgb(22, 24, 28)"] [data-testid="primaryColumn"] > div > div:first-child,
  html[data-milxdy-reskin-profile="moderate"][data-milxdy-x-theme="dark"] main[role="main"] > div > div:first-child,
  html[data-milxdy-reskin-profile="moderate"][data-milxdy-x-theme="dark"] [data-testid="primaryColumn"] > div > div:first-child,
  html[data-milxdy-reskin-profile="moderate"][data-milxdy-x-theme="dim"] main[role="main"] > div > div:first-child,
  html[data-milxdy-reskin-profile="moderate"][data-milxdy-x-theme="dim"] [data-testid="primaryColumn"] > div > div:first-child {
    background: color-mix(in srgb, var(--milxdy-green-soft) 22%, var(--milxdy-surface-2)) !important;
  }

  html[data-milxdy-reskin-profile="max"] [data-testid="primaryColumn"],
  html[data-milxdy-reskin-profile="max"] [data-testid="sidebarColumn"] {
    border-color: var(--milxdy-border) !important;
  }

  html[data-milxdy-reskin-profile="max"] [data-testid="primaryColumn"] {
    background:
      repeating-linear-gradient(0deg, rgba(98, 107, 178, 0.028), rgba(98, 107, 178, 0.028) 1px, transparent 1px, transparent 8px),
      var(--milxdy-surface) !important;
  }

  html[data-milxdy-reskin-profile="max"] [data-testid="sidebarColumn"] section,
  html[data-milxdy-reskin-profile="max"] [data-testid="sidebarColumn"] [aria-label],
  html[data-milxdy-reskin-profile="max"] [data-testid="sidebarColumn"] [role="search"] {
    border-radius: 6px !important;
  }

  html[data-milxdy-reskin-profile="max"] header[role="banner"] nav a,
  html[data-milxdy-reskin-profile="max"] header[role="banner"] nav a *,
  html[data-milxdy-reskin-profile="max"] [data-testid="AppTabBar_Home_Link"],
  html[data-milxdy-reskin-profile="max"] [data-testid="AppTabBar_Home_Link"] *,
  html[data-milxdy-reskin-profile="max"] [data-testid="AppTabBar_Explore_Link"],
  html[data-milxdy-reskin-profile="max"] [data-testid="AppTabBar_Explore_Link"] *,
  html[data-milxdy-reskin-profile="max"] [data-testid="AppTabBar_Notifications_Link"],
  html[data-milxdy-reskin-profile="max"] [data-testid="AppTabBar_Notifications_Link"] *,
  html[data-milxdy-reskin-profile="max"] [data-testid="AppTabBar_Messages_Link"],
  html[data-milxdy-reskin-profile="max"] [data-testid="AppTabBar_Messages_Link"] * {
    font-family: var(--milxdy-font-ui) !important;
    letter-spacing: 0 !important;
    border-radius: 5px !important;
    color: var(--milxdy-green) !important;
    transition: background 120ms ease, transform 120ms ease !important;
  }

  html[data-milxdy-reskin-profile="moderate"] header[role="banner"] nav a,
  html[data-milxdy-reskin-profile="moderate"] header[role="banner"] nav a *,
  html[data-milxdy-reskin-profile="moderate"] [data-testid^="AppTabBar_"],
  html[data-milxdy-reskin-profile="moderate"] [data-testid^="AppTabBar_"] *,
  html[data-milxdy-reskin-profile="moderate"] header[role="banner"] svg,
  html[data-milxdy-reskin-profile="moderate"] header[role="banner"] svg * {
    color: var(--milxdy-green) !important;
    fill: currentColor !important;
  }

  html[data-milxdy-reskin-profile="moderate"] [data-testid^="AppTabBar_"] span:not([aria-hidden="true"]),
  html[data-milxdy-reskin-profile="moderate"] header[role="banner"] nav a span:not([aria-hidden="true"]) {
    font-weight: 700 !important;
  }

  @media (prefers-color-scheme: dark) {
    html[data-milxdy-reskin-profile="max"] header[role="banner"] nav a,
    html[data-milxdy-reskin-profile="max"] header[role="banner"] nav a *,
    html[data-milxdy-reskin-profile="max"] [data-testid^="AppTabBar_"],
    html[data-milxdy-reskin-profile="max"] [data-testid^="AppTabBar_"] * {
      color: var(--milxdy-green) !important;
      fill: currentColor !important;
    }
  }

  html[data-milxdy-reskin-profile="max"][style*="background-color: rgb(0, 0, 0)"] header[role="banner"] nav a,
  html[data-milxdy-reskin-profile="max"][style*="background-color: rgb(0, 0, 0)"] header[role="banner"] nav a *,
  html[data-milxdy-reskin-profile="max"][style*="background-color: rgb(0, 0, 0)"] [data-testid^="AppTabBar_"],
  html[data-milxdy-reskin-profile="max"][style*="background-color: rgb(0, 0, 0)"] [data-testid^="AppTabBar_"] *,
  html[data-milxdy-reskin-profile="max"][data-milxdy-x-theme="dark"] header[role="banner"] nav a,
  html[data-milxdy-reskin-profile="max"][data-milxdy-x-theme="dark"] header[role="banner"] nav a *,
  html[data-milxdy-reskin-profile="max"][data-milxdy-x-theme="dark"] [data-testid^="AppTabBar_"],
  html[data-milxdy-reskin-profile="max"][data-milxdy-x-theme="dark"] [data-testid^="AppTabBar_"] *,
  html[data-milxdy-reskin-profile="max"][data-milxdy-x-theme="dim"] header[role="banner"] nav a,
  html[data-milxdy-reskin-profile="max"][data-milxdy-x-theme="dim"] header[role="banner"] nav a *,
  html[data-milxdy-reskin-profile="max"][data-milxdy-x-theme="dim"] [data-testid^="AppTabBar_"],
  html[data-milxdy-reskin-profile="max"][data-milxdy-x-theme="dim"] [data-testid^="AppTabBar_"] *,
  html[data-milxdy-reskin-profile="max"][style*="background-color: rgb(22, 24, 28)"] header[role="banner"] nav a,
  html[data-milxdy-reskin-profile="max"][style*="background-color: rgb(22, 24, 28)"] header[role="banner"] nav a *,
  html[data-milxdy-reskin-profile="max"][style*="background-color: rgb(22, 24, 28)"] [data-testid^="AppTabBar_"],
  html[data-milxdy-reskin-profile="max"][style*="background-color: rgb(22, 24, 28)"] [data-testid^="AppTabBar_"] *,
  html[data-milxdy-reskin-profile="max"]:has(body[style*="background-color: rgb(0, 0, 0)"]) header[role="banner"] nav a,
  html[data-milxdy-reskin-profile="max"]:has(body[style*="background-color: rgb(0, 0, 0)"]) header[role="banner"] nav a *,
  html[data-milxdy-reskin-profile="max"]:has(body[style*="background-color: rgb(0, 0, 0)"]) [data-testid^="AppTabBar_"],
  html[data-milxdy-reskin-profile="max"]:has(body[style*="background-color: rgb(0, 0, 0)"]) [data-testid^="AppTabBar_"] *,
  html[data-milxdy-reskin-profile="max"]:has(body[style*="background-color: rgb(22, 24, 28)"]) header[role="banner"] nav a,
  html[data-milxdy-reskin-profile="max"]:has(body[style*="background-color: rgb(22, 24, 28)"]) header[role="banner"] nav a *,
  html[data-milxdy-reskin-profile="max"]:has(body[style*="background-color: rgb(22, 24, 28)"]) [data-testid^="AppTabBar_"],
  html[data-milxdy-reskin-profile="max"]:has(body[style*="background-color: rgb(22, 24, 28)"]) [data-testid^="AppTabBar_"] * {
    color: var(--milxdy-green) !important;
    fill: currentColor !important;
  }

  html[data-milxdy-reskin-profile="max"] header[role="banner"] nav a:hover {
    background: color-mix(in srgb, var(--milxdy-green-soft) 42%, transparent) !important;
    transform: translate(1px, 1px) !important;
  }

  html[data-milxdy-reskin-profile="max"] header[role="banner"] nav a:hover *,
  html[data-milxdy-reskin-profile="max"] [data-testid^="AppTabBar_"]:hover,
  html[data-milxdy-reskin-profile="max"] [data-testid^="AppTabBar_"]:hover * {
    background-color: transparent !important;
  }

  html[data-milxdy-reskin-profile="max"] [data-testid="AppTabBar_Notifications_Link"] span[aria-hidden="true"],
  html[data-milxdy-reskin-profile="max"] [data-testid="AppTabBar_Notifications_Link"]:hover span[aria-hidden="true"],
  html[data-milxdy-reskin-profile="max"] [data-testid="AppTabBar_Messages_Link"] span[aria-hidden="true"],
  html[data-milxdy-reskin-profile="max"] [data-testid="AppTabBar_Messages_Link"]:hover span[aria-hidden="true"],
  html[data-milxdy-reskin-profile="max"] a[href="/notifications"] span[aria-hidden="true"],
  html[data-milxdy-reskin-profile="max"] a[href="/notifications"]:hover span[aria-hidden="true"],
  html[data-milxdy-reskin-profile="max"] a[href="/messages"] span[aria-hidden="true"],
  html[data-milxdy-reskin-profile="max"] a[href="/messages"]:hover span[aria-hidden="true"],
  html[data-milxdy-reskin-profile="max"] [data-testid="AppTabBar_Notifications_Link"] div[aria-live] span,
  html[data-milxdy-reskin-profile="max"] [data-testid="AppTabBar_Notifications_Link"]:hover div[aria-live] span,
  html[data-milxdy-reskin-profile="max"] [data-testid="AppTabBar_Messages_Link"] div[aria-live] span,
  html[data-milxdy-reskin-profile="max"] [data-testid="AppTabBar_Messages_Link"]:hover div[aria-live] span,
  html[data-milxdy-reskin-profile="max"] a[href="/notifications"] div[aria-live] span,
  html[data-milxdy-reskin-profile="max"] a[href="/notifications"]:hover div[aria-live] span,
  html[data-milxdy-reskin-profile="max"] a[href="/messages"] div[aria-live] span,
  html[data-milxdy-reskin-profile="max"] a[href="/messages"]:hover div[aria-live] span,
  html[data-milxdy-reskin-profile="moderate"] [data-testid="AppTabBar_Notifications_Link"] span[aria-hidden="true"],
  html[data-milxdy-reskin-profile="moderate"] [data-testid="AppTabBar_Notifications_Link"]:hover span[aria-hidden="true"],
  html[data-milxdy-reskin-profile="moderate"] [data-testid="AppTabBar_Messages_Link"] span[aria-hidden="true"],
  html[data-milxdy-reskin-profile="moderate"] [data-testid="AppTabBar_Messages_Link"]:hover span[aria-hidden="true"],
  html[data-milxdy-reskin-profile="moderate"] a[href="/notifications"] span[aria-hidden="true"],
  html[data-milxdy-reskin-profile="moderate"] a[href="/notifications"]:hover span[aria-hidden="true"],
  html[data-milxdy-reskin-profile="moderate"] a[href="/messages"] span[aria-hidden="true"],
  html[data-milxdy-reskin-profile="moderate"] a[href="/messages"]:hover span[aria-hidden="true"],
  html[data-milxdy-reskin-profile="moderate"] [data-testid="AppTabBar_Notifications_Link"] div[aria-live] span,
  html[data-milxdy-reskin-profile="moderate"] [data-testid="AppTabBar_Notifications_Link"]:hover div[aria-live] span,
  html[data-milxdy-reskin-profile="moderate"] [data-testid="AppTabBar_Messages_Link"] div[aria-live] span,
  html[data-milxdy-reskin-profile="moderate"] [data-testid="AppTabBar_Messages_Link"]:hover div[aria-live] span,
  html[data-milxdy-reskin-profile="moderate"] a[href="/notifications"] div[aria-live] span,
  html[data-milxdy-reskin-profile="moderate"] a[href="/notifications"]:hover div[aria-live] span,
  html[data-milxdy-reskin-profile="moderate"] a[href="/messages"] div[aria-live] span,
  html[data-milxdy-reskin-profile="moderate"] a[href="/messages"]:hover div[aria-live] span {
    background-color: rgb(29, 155, 240) !important;
    color: #ffffff !important;
  }

  html[data-milxdy-reskin-profile="max"] [data-testid="AppTabBar_Notifications_Link"] span[aria-hidden="true"],
  html[data-milxdy-reskin-profile="max"] [data-testid="AppTabBar_Notifications_Link"] div[aria-live] span,
  html[data-milxdy-reskin-profile="max"] [data-testid="AppTabBar_Messages_Link"] span[aria-hidden="true"],
  html[data-milxdy-reskin-profile="max"] [data-testid="AppTabBar_Messages_Link"] div[aria-live] span,
  html[data-milxdy-reskin-profile="max"] a[href="/notifications"] span[aria-hidden="true"],
  html[data-milxdy-reskin-profile="max"] a[href="/notifications"] div[aria-live] span,
  html[data-milxdy-reskin-profile="max"] a[href="/messages"] span[aria-hidden="true"],
  html[data-milxdy-reskin-profile="max"] a[href="/messages"] div[aria-live] span,
  html[data-milxdy-reskin-profile="moderate"] [data-testid="AppTabBar_Notifications_Link"] span[aria-hidden="true"],
  html[data-milxdy-reskin-profile="moderate"] [data-testid="AppTabBar_Notifications_Link"] div[aria-live] span,
  html[data-milxdy-reskin-profile="moderate"] [data-testid="AppTabBar_Messages_Link"] span[aria-hidden="true"],
  html[data-milxdy-reskin-profile="moderate"] [data-testid="AppTabBar_Messages_Link"] div[aria-live] span,
  html[data-milxdy-reskin-profile="moderate"] a[href="/notifications"] span[aria-hidden="true"],
  html[data-milxdy-reskin-profile="moderate"] a[href="/notifications"] div[aria-live] span,
  html[data-milxdy-reskin-profile="moderate"] a[href="/messages"] span[aria-hidden="true"],
  html[data-milxdy-reskin-profile="moderate"] a[href="/messages"] div[aria-live] span {
    align-items: center !important;
    border-radius: 3px !important;
    box-sizing: border-box !important;
    display: inline-flex !important;
    justify-content: center !important;
    line-height: 1 !important;
    min-height: 16px !important;
    min-width: 16px !important;
    padding: 0 4px !important;
    text-align: center !important;
  }

  html[data-milxdy-reskin-profile="max"][data-milxdy-visual-sidebar-bevel="true"] header[role="banner"] nav a,
  html[data-milxdy-reskin-profile="max"][data-milxdy-visual-sidebar-bevel="true"] [data-testid^="AppTabBar_"] {
    border: 1px solid transparent !important;
    border-right-width: 2px !important;
    border-bottom-width: 2px !important;
  }

  html[data-milxdy-reskin-profile="max"][data-milxdy-visual-sidebar-bevel="true"] header[role="banner"] nav a:hover,
  html[data-milxdy-reskin-profile="max"][data-milxdy-visual-sidebar-bevel="true"] [data-testid^="AppTabBar_"]:hover {
    border-color: color-mix(in srgb, var(--milxdy-green) 42%, transparent) !important;
    box-shadow: inset 1px 1px 0 rgba(255, 255, 255, 0.35) !important;
  }

  html[data-milxdy-reskin-profile="max"] header[role="banner"] svg {
    color: var(--milxdy-green) !important;
    fill: currentColor !important;
    stroke: currentColor !important;
  }

  @media (prefers-color-scheme: dark) {
    html[data-milxdy-reskin-profile] header[role="banner"],
    html[data-milxdy-reskin-profile] header[role="banner"] nav,
    html[data-milxdy-reskin-profile] header[role="banner"] a,
    html[data-milxdy-reskin-profile] header[role="banner"] a > div,
    html[data-milxdy-reskin-profile] header[role="banner"] svg,
    html[data-milxdy-reskin-profile] header[role="banner"] svg *,
    html[data-milxdy-reskin-profile] header[role="banner"] svg path,
    html[data-milxdy-reskin-profile] header[role="banner"] svg g,
    html[data-milxdy-reskin-profile] header[role="banner"] svg circle,
    html[data-milxdy-reskin-profile] header[role="banner"] svg rect {
      color: var(--milxdy-green) !important;
      fill: currentColor !important;
    }
  }

  html[data-milxdy-reskin-profile][data-milxdy-x-theme="dark"] header[role="banner"],
  html[data-milxdy-reskin-profile][data-milxdy-x-theme="dark"] header[role="banner"] nav,
  html[data-milxdy-reskin-profile][data-milxdy-x-theme="dark"] header[role="banner"] a,
  html[data-milxdy-reskin-profile][data-milxdy-x-theme="dark"] header[role="banner"] a > div,
  html[data-milxdy-reskin-profile][data-milxdy-x-theme="dark"] header[role="banner"] svg,
  html[data-milxdy-reskin-profile][data-milxdy-x-theme="dark"] header[role="banner"] svg *,
  html[data-milxdy-reskin-profile][data-milxdy-x-theme="dark"] header[role="banner"] svg path,
  html[data-milxdy-reskin-profile][data-milxdy-x-theme="dark"] header[role="banner"] svg g,
  html[data-milxdy-reskin-profile][data-milxdy-x-theme="dark"] header[role="banner"] svg circle,
  html[data-milxdy-reskin-profile][data-milxdy-x-theme="dark"] header[role="banner"] svg rect,
  html[data-milxdy-reskin-profile][data-milxdy-x-theme="dim"] header[role="banner"],
  html[data-milxdy-reskin-profile][data-milxdy-x-theme="dim"] header[role="banner"] nav,
  html[data-milxdy-reskin-profile][data-milxdy-x-theme="dim"] header[role="banner"] a,
  html[data-milxdy-reskin-profile][data-milxdy-x-theme="dim"] header[role="banner"] a > div,
  html[data-milxdy-reskin-profile][data-milxdy-x-theme="dim"] header[role="banner"] svg,
  html[data-milxdy-reskin-profile][data-milxdy-x-theme="dim"] header[role="banner"] svg *,
  html[data-milxdy-reskin-profile][data-milxdy-x-theme="dim"] header[role="banner"] svg path,
  html[data-milxdy-reskin-profile][data-milxdy-x-theme="dim"] header[role="banner"] svg g,
  html[data-milxdy-reskin-profile][data-milxdy-x-theme="dim"] header[role="banner"] svg circle,
  html[data-milxdy-reskin-profile][data-milxdy-x-theme="dim"] header[role="banner"] svg rect {
    color: var(--milxdy-green) !important;
    fill: currentColor !important;
  }

  html[data-milxdy-reskin-profile="max"] header[role="banner"] svg *,
  html[data-milxdy-reskin-profile="max"] [data-testid^="AppTabBar_"] svg,
  html[data-milxdy-reskin-profile="max"] [data-testid^="AppTabBar_"] svg *,
  html[data-milxdy-reskin-profile="max"] header[role="banner"] nav a svg,
  html[data-milxdy-reskin-profile="max"] header[role="banner"] nav a svg * {
    color: var(--milxdy-green) !important;
    fill: currentColor !important;
  }

  html[data-milxdy-reskin-profile="max"][data-milxdy-x-theme="dark"] header[role="banner"] svg,
  html[data-milxdy-reskin-profile="max"][data-milxdy-x-theme="dark"] header[role="banner"] svg *,
  html[data-milxdy-reskin-profile="max"][data-milxdy-x-theme="dark"] [data-testid^="AppTabBar_"] svg,
  html[data-milxdy-reskin-profile="max"][data-milxdy-x-theme="dark"] [data-testid^="AppTabBar_"] svg *,
  html[data-milxdy-reskin-profile="max"][data-milxdy-x-theme="dim"] header[role="banner"] svg,
  html[data-milxdy-reskin-profile="max"][data-milxdy-x-theme="dim"] header[role="banner"] svg *,
  html[data-milxdy-reskin-profile="max"][data-milxdy-x-theme="dim"] [data-testid^="AppTabBar_"] svg,
  html[data-milxdy-reskin-profile="max"][data-milxdy-x-theme="dim"] [data-testid^="AppTabBar_"] svg *,
  html[data-milxdy-reskin-profile="max"][style*="background-color: rgb(0, 0, 0)"] header[role="banner"] svg,
  html[data-milxdy-reskin-profile="max"][style*="background-color: rgb(0, 0, 0)"] header[role="banner"] svg *,
  html[data-milxdy-reskin-profile="max"][style*="background-color: rgb(22, 24, 28)"] header[role="banner"] svg,
  html[data-milxdy-reskin-profile="max"][style*="background-color: rgb(22, 24, 28)"] header[role="banner"] svg * {
    color: var(--milxdy-green) !important;
    fill: currentColor !important;
  }

  html[data-milxdy-reskin-profile="max"] [data-testid="SideNav_NewTweet_Button"],
  html[data-milxdy-reskin-profile="max"] [data-testid="tweetButtonInline"],
  html[data-milxdy-reskin-profile="max"] [data-testid="tweetButton"] {
    border: 1px solid var(--milxdy-border-dark) !important;
    border-right: 3px solid var(--milxdy-border-dark) !important;
    border-bottom: 3px solid var(--milxdy-border-dark) !important;
    border-radius: 0 !important;
    background: var(--milxdy-rn-blue) !important;
    color: #ffffff !important;
    box-shadow: inset 2px 2px 1px rgba(255, 255, 255, 0.32) !important;
    text-transform: uppercase !important;
    transform: translate(0, 0) !important;
    transition: transform 80ms ease, box-shadow 80ms ease, filter 80ms ease !important;
  }

  html[data-milxdy-reskin-profile="max"] [data-testid="SideNav_NewTweet_Button"] svg,
  html[data-milxdy-reskin-profile="max"] [data-testid="SideNav_NewTweet_Button"] svg *,
  html[data-milxdy-reskin-profile="max"] [data-testid="tweetButtonInline"] svg,
  html[data-milxdy-reskin-profile="max"] [data-testid="tweetButtonInline"] svg *,
  html[data-milxdy-reskin-profile="max"] [data-testid="tweetButton"] svg,
  html[data-milxdy-reskin-profile="max"] [data-testid="tweetButton"] svg *,
  html[data-milxdy-reskin-profile="max"] a[href="/messages/compose"] svg,
  html[data-milxdy-reskin-profile="max"] a[href="/messages/compose"] svg *,
  html[data-milxdy-reskin-profile="max"] a[href="/i/chat/compose"] svg,
  html[data-milxdy-reskin-profile="max"] a[href="/i/chat/compose"] svg *,
  html[data-milxdy-reskin-profile="max"] [aria-label*="Compose"] svg,
  html[data-milxdy-reskin-profile="max"] [aria-label*="Compose"] svg *,
  html[data-milxdy-reskin-profile="max"] [aria-label*="New message"] svg,
  html[data-milxdy-reskin-profile="max"] [aria-label*="New message"] svg *,
  html[data-milxdy-reskin-profile="max"] [data-testid*="Compose"] svg,
  html[data-milxdy-reskin-profile="max"] [data-testid*="Compose"] svg *,
  html[data-milxdy-reskin-profile="max"] [data-testid*="compose"] svg,
  html[data-milxdy-reskin-profile="max"] [data-testid*="compose"] svg * {
    color: #ffffff !important;
    fill: currentColor !important;
    stroke: currentColor !important;
  }

  html[data-milxdy-reskin-profile="max"] [data-testid="SideNav_NewTweet_Button"]:hover,
  html[data-milxdy-reskin-profile="max"] [data-testid="tweetButtonInline"]:hover,
  html[data-milxdy-reskin-profile="max"] [data-testid="tweetButton"]:hover {
    filter: brightness(1.04) !important;
  }

  html[data-milxdy-reskin-profile="max"] [data-testid="SideNav_NewTweet_Button"]:active,
  html[data-milxdy-reskin-profile="max"] [data-testid="tweetButtonInline"]:active,
  html[data-milxdy-reskin-profile="max"] [data-testid="tweetButton"]:active {
    border-right-width: 1px !important;
    border-bottom-width: 1px !important;
    transform: translate(2px, 2px) !important;
    box-shadow:
      inset 2px 2px 4px rgba(0, 0, 0, 0.24),
      inset -1px -1px 0 rgba(255, 255, 255, 0.18) !important;
    filter: brightness(0.96) !important;
  }

  html[data-milxdy-reskin-profile="max"][data-milxdy-visual-post-button="flat"] [data-testid="SideNav_NewTweet_Button"],
  html[data-milxdy-reskin-profile="max"][data-milxdy-visual-post-button="flat"] [data-testid="tweetButtonInline"],
  html[data-milxdy-reskin-profile="max"][data-milxdy-visual-post-button="flat"] [data-testid="tweetButton"] {
    border-width: 1px !important;
    box-shadow: none !important;
    transform: none !important;
  }

  html[data-milxdy-reskin-profile="moderate"][data-milxdy-visual-post-button="clickly"] [data-testid="SideNav_NewTweet_Button"],
  html[data-milxdy-reskin-profile="moderate"][data-milxdy-visual-post-button="clickly"] [data-testid="tweetButtonInline"],
  html[data-milxdy-reskin-profile="moderate"][data-milxdy-visual-post-button="clickly"] [data-testid="tweetButton"] {
    border: 1px solid var(--milxdy-border-dark) !important;
    border-right: 3px solid var(--milxdy-border-dark) !important;
    border-bottom: 3px solid var(--milxdy-border-dark) !important;
    border-radius: 0 !important;
    background: var(--milxdy-rn-blue) !important;
    color: #ffffff !important;
    box-shadow: none !important;
    filter: none !important;
    text-transform: uppercase !important;
    transform: translate(0, 0) !important;
    transition: transform 80ms ease !important;
  }

  html[data-milxdy-reskin-profile="moderate"][data-milxdy-visual-post-button="clickly"] [data-testid="SideNav_NewTweet_Button"] *,
  html[data-milxdy-reskin-profile="moderate"][data-milxdy-visual-post-button="clickly"] [data-testid="tweetButtonInline"] *,
  html[data-milxdy-reskin-profile="moderate"][data-milxdy-visual-post-button="clickly"] [data-testid="tweetButton"] * {
    text-transform: uppercase !important;
  }

  html[data-milxdy-reskin-profile="moderate"][data-milxdy-visual-post-button="clickly"] [data-testid="SideNav_NewTweet_Button"]:hover,
  html[data-milxdy-reskin-profile="moderate"][data-milxdy-visual-post-button="clickly"] [data-testid="tweetButtonInline"]:hover,
  html[data-milxdy-reskin-profile="moderate"][data-milxdy-visual-post-button="clickly"] [data-testid="tweetButton"]:hover {
    filter: none !important;
  }

  html[data-milxdy-reskin-profile="moderate"][data-milxdy-visual-post-button="clickly"] [data-testid="SideNav_NewTweet_Button"]:active,
  html[data-milxdy-reskin-profile="moderate"][data-milxdy-visual-post-button="clickly"] [data-testid="tweetButtonInline"]:active,
  html[data-milxdy-reskin-profile="moderate"][data-milxdy-visual-post-button="clickly"] [data-testid="tweetButton"]:active {
    border-right-width: 1px !important;
    border-bottom-width: 1px !important;
    transform: translate(2px, 2px) !important;
    box-shadow: none !important;
    filter: none !important;
  }

  html[data-milxdy-reskin-profile="max"] button:not(.post-reading-button):not(.post-reading-control):not(.reminet-poke-button):not(.beetol-action):not(.beetol-icon-btn),
  html[data-milxdy-reskin-profile="max"] [role="button"] {
    border-radius: 0 !important;
  }

  html[data-milxdy-reskin-profile="moderate"] button:not(.post-reading-button):not(.post-reading-control):not(.reminet-poke-button):not(.beetol-action):not(.beetol-icon-btn),
  html[data-milxdy-reskin-profile="moderate"] [role="button"] {
    border-radius: 0 !important;
  }

  html[data-milxdy-reskin-profile="max"] :is(
    [data-testid="dm-composer-attachment-button"],
    [data-testid="dm-composer-gif-button"],
    [data-testid="dm-composer-emoji-button"],
    [data-testid="dm-composer-send-button"],
    [data-testid="dm-composer-voice-button"]
  ) {
    border: 0 !important;
    border-radius: 999px !important;
    background: transparent !important;
    box-shadow: none !important;
    color: rgb(29, 155, 240) !important;
    text-shadow: none !important;
    text-transform: none !important;
    transform: none !important;
  }

  html[data-milxdy-reskin-profile="max"] :is(
    [data-testid="dm-composer-attachment-button"],
    [data-testid="dm-composer-gif-button"],
    [data-testid="dm-composer-emoji-button"],
    [data-testid="dm-composer-send-button"],
    [data-testid="dm-composer-voice-button"]
  ):hover {
    background: rgba(29, 155, 240, 0.1) !important;
    filter: none !important;
  }

  html[data-milxdy-reskin-profile="max"] :is(
    [data-testid="dm-composer-attachment-button"],
    [data-testid="dm-composer-gif-button"],
    [data-testid="dm-composer-emoji-button"],
    [data-testid="dm-composer-send-button"],
    [data-testid="dm-composer-voice-button"]
  ):where(:disabled, [aria-disabled="true"]) {
    opacity: 0.5 !important;
  }

  html[data-milxdy-reskin-profile="max"] :is(
    [data-testid="dm-composer-attachment-button"],
    [data-testid="dm-composer-gif-button"],
    [data-testid="dm-composer-emoji-button"],
    [data-testid="dm-composer-send-button"],
    [data-testid="dm-composer-voice-button"]
  ) svg,
  html[data-milxdy-reskin-profile="max"] :is(
    [data-testid="dm-composer-attachment-button"],
    [data-testid="dm-composer-gif-button"],
    [data-testid="dm-composer-emoji-button"],
    [data-testid="dm-composer-send-button"],
    [data-testid="dm-composer-voice-button"]
  ) svg * {
    color: rgb(29, 155, 240) !important;
    fill: currentColor !important;
    stroke: currentColor !important;
  }

  html[data-milxdy-reskin-profile="max"] :is(
    [data-testid="dm-composer-attachment-button"],
    [data-testid="dm-composer-gif-button"],
    [data-testid="dm-composer-emoji-button"],
    [data-testid="dm-composer-send-button"],
    [data-testid="dm-composer-voice-button"]
  ) * {
    color: rgb(29, 155, 240) !important;
  }

  html[data-milxdy-reskin-profile="max"] :is(
    [data-testid="dm-composer-textarea"],
    [data-testid="dm-composer-input"],
    [data-testid="dm-composer-editor"]
  ),
  html[data-milxdy-reskin-profile="max"] :is(
    [data-testid="dm-composer-textarea"],
    [data-testid="dm-composer-input"],
    [data-testid="dm-composer-editor"]
  ) * {
    font-family: var(--milxdy-font-tweet) !important;
    font-weight: 400 !important;
    letter-spacing: 0 !important;
    text-shadow: none !important;
  }

  html[data-milxdy-reskin-profile="max"] [data-testid="ScrollSnap-List"] {
    background: color-mix(in srgb, var(--milxdy-mint-bg) 36%, transparent) !important;
  }

  html[data-milxdy-reskin-profile="max"] [data-testid="cellInnerDiv"] > div,
  html[data-milxdy-reskin-profile="max"] article {
    border-color: color-mix(in srgb, var(--milxdy-border) 76%, transparent) !important;
  }

  html[data-milxdy-reskin-profile="max"] article:not([data-miladymaxxer-effect]) {
    background:
      linear-gradient(180deg, rgba(255, 255, 255, 0.5), rgba(255, 255, 255, 0) 34px),
      color-mix(in srgb, var(--milxdy-surface) 92%, var(--milxdy-mint-bg)) !important;
  }

  html[data-milxdy-reskin-profile="max"][style*="background-color: rgb(0, 0, 0)"] article:not([data-miladymaxxer-effect]),
  html[data-milxdy-reskin-profile="max"][style*="background-color: rgb(22, 24, 28)"] article:not([data-miladymaxxer-effect]),
  html[data-milxdy-reskin-profile="max"][data-milxdy-x-theme="dark"] article:not([data-miladymaxxer-effect]),
  html[data-milxdy-reskin-profile="max"][data-milxdy-x-theme="dim"] article:not([data-miladymaxxer-effect]),
  html[data-milxdy-reskin-profile="max"]:has(body[style*="background-color: rgb(0, 0, 0)"]) article:not([data-miladymaxxer-effect]),
  html[data-milxdy-reskin-profile="max"]:has(body[style*="background-color: rgb(22, 24, 28)"]) article:not([data-miladymaxxer-effect]) {
    background:
      linear-gradient(180deg, rgba(255, 255, 255, 0.025), rgba(255, 255, 255, 0) 24px),
      color-mix(in srgb, var(--milxdy-surface) 86%, var(--milxdy-mint-bg)) !important;
  }

  html[data-milxdy-reskin-profile="max"] article,
  html[data-milxdy-reskin-profile="max"] article > div,
  html[data-milxdy-reskin-profile="max"] [data-testid="cellInnerDiv"] > div,
  html[data-milxdy-reskin-profile="max"] [data-testid="primaryColumn"],
  html[data-milxdy-reskin-profile="max"] [data-testid="sidebarColumn"],
  html[data-milxdy-reskin-profile="max"] [data-testid="sidebarColumn"] *,
  html[data-milxdy-reskin-profile="max"] [data-testid="tweetPhoto"],
  html[data-milxdy-reskin-profile="max"] [data-testid="videoPlayer"],
  html[data-milxdy-reskin-profile="max"] [data-testid="card.wrapper"],
  html[data-milxdy-reskin-profile="max"] [data-testid="card.layoutLarge.media"],
  html[data-milxdy-reskin-profile="max"] [data-testid="quoteTweet"],
  html[data-milxdy-reskin-profile="max"] div[aria-label="Image"],
  html[data-milxdy-reskin-profile="max"] a[href*="/photo/"],
  html[data-milxdy-reskin-profile="max"] img {
    border-radius: 0 !important;
  }

  html[data-milxdy-reskin-profile="max"] [data-testid="tweetPhoto"] img,
  html[data-milxdy-reskin-profile="max"] [data-testid="videoPlayer"] video,
  html[data-milxdy-reskin-profile="max"] [data-testid="quoteTweet"] {
    border-radius: 0 !important;
  }

  html[data-milxdy-reskin-profile="max"] [data-testid="tweetPhoto"] + [data-testid="quoteTweet"],
  html[data-milxdy-reskin-profile="max"] [data-testid="videoPlayer"] + [data-testid="quoteTweet"],
  html[data-milxdy-reskin-profile="max"] [data-testid="card.wrapper"] + [data-testid="quoteTweet"],
  html[data-milxdy-reskin-profile="max"] [data-testid="quoteTweet"] {
    margin-top: 0 !important;
  }

  html[data-milxdy-reskin-profile="max"] [data-testid="tweetPhoto"],
  html[data-milxdy-reskin-profile="max"] [data-testid="videoPlayer"],
  html[data-milxdy-reskin-profile="max"] [data-testid="quoteTweet"] {
    overflow: hidden !important;
  }

  html[data-milxdy-reskin-profile="max"] [data-testid="Tweet-User-Avatar"],
  html[data-milxdy-reskin-profile="max"] [data-testid="Tweet-User-Avatar"] *,
  html[data-milxdy-reskin-profile="max"] [data-testid="UserAvatar-Container-unknown"],
  html[data-milxdy-reskin-profile="max"] [data-testid="UserAvatar-Container-unknown"] *,
  html[data-milxdy-reskin-profile="max"] [aria-label="Timeline: Messages"] [data-testid^="UserAvatar-Container-"],
  html[data-milxdy-reskin-profile="max"] [aria-label="Timeline: Messages"] [data-testid^="UserAvatar-Container-"] *,
  html[data-milxdy-reskin-profile="max"] [data-testid="dm-container"] [data-testid^="UserAvatar-Container-"],
  html[data-milxdy-reskin-profile="max"] [data-testid="dm-container"] [data-testid^="UserAvatar-Container-"] *,
  html[data-milxdy-reskin-profile="max"] a[href*="/photo"] img[src*="profile_images"],
  html[data-milxdy-reskin-profile="max"] img[src*="profile_images"] {
    border-radius: 7px !important;
  }

  html[data-milxdy-reskin-profile="max"][data-milxdy-visual-square-media="false"] [data-testid="tweetPhoto"],
  html[data-milxdy-reskin-profile="max"][data-milxdy-visual-square-media="false"] [data-testid="tweetPhoto"] img,
  html[data-milxdy-reskin-profile="max"][data-milxdy-visual-square-media="false"] [data-testid="videoPlayer"],
  html[data-milxdy-reskin-profile="max"][data-milxdy-visual-square-media="false"] [data-testid="videoPlayer"] video,
  html[data-milxdy-reskin-profile="max"][data-milxdy-visual-square-media="false"] [data-testid="card.wrapper"],
  html[data-milxdy-reskin-profile="max"][data-milxdy-visual-square-media="false"] [data-testid="quoteTweet"],
  html[data-milxdy-reskin-profile="max"][data-milxdy-visual-square-media="false"] div[aria-label="Image"],
  html[data-milxdy-reskin-profile="max"][data-milxdy-visual-square-media="false"] a[href*="/photo/"] {
    border-radius: 16px !important;
  }

  html[data-milxdy-reskin-profile="max"][data-milxdy-visual-quote-media-gap="true"] [data-testid="tweetPhoto"] + [data-testid="quoteTweet"],
  html[data-milxdy-reskin-profile="max"][data-milxdy-visual-quote-media-gap="true"] [data-testid="videoPlayer"] + [data-testid="quoteTweet"],
  html[data-milxdy-reskin-profile="max"][data-milxdy-visual-quote-media-gap="true"] [data-testid="card.wrapper"] + [data-testid="quoteTweet"],
  html[data-milxdy-reskin-profile="max"][data-milxdy-visual-quote-media-gap="true"] [data-testid="quoteTweet"] {
    margin-top: 12px !important;
  }

  html[data-milxdy-reskin-profile="moderate"][data-milxdy-visual-square-media="true"] [data-testid="tweetPhoto"],
  html[data-milxdy-reskin-profile="moderate"][data-milxdy-visual-square-media="true"] [data-testid="tweetPhoto"] img,
  html[data-milxdy-reskin-profile="moderate"][data-milxdy-visual-square-media="true"] [data-testid="videoPlayer"],
  html[data-milxdy-reskin-profile="moderate"][data-milxdy-visual-square-media="true"] [data-testid="videoPlayer"] video,
  html[data-milxdy-reskin-profile="moderate"][data-milxdy-visual-square-media="true"] [data-testid="card.wrapper"],
  html[data-milxdy-reskin-profile="moderate"][data-milxdy-visual-square-media="true"] [data-testid="quoteTweet"],
  html[data-milxdy-reskin-profile="moderate"][data-milxdy-visual-square-media="true"] div[aria-label="Image"],
  html[data-milxdy-reskin-profile="moderate"][data-milxdy-visual-square-media="true"] a[href*="/photo/"] {
    border-radius: 0 !important;
  }

  html[data-milxdy-reskin-profile="moderate"][data-milxdy-visual-square-media="true"] [data-testid="tweetPhoto"],
  html[data-milxdy-reskin-profile="moderate"][data-milxdy-visual-square-media="true"] [data-testid="videoPlayer"],
  html[data-milxdy-reskin-profile="moderate"][data-milxdy-visual-square-media="true"] [data-testid="quoteTweet"] {
    overflow: hidden !important;
  }

  html[data-milxdy-reskin-profile="moderate"][data-milxdy-visual-quote-media-gap="true"] [data-testid="tweetPhoto"] + [data-testid="quoteTweet"],
  html[data-milxdy-reskin-profile="moderate"][data-milxdy-visual-quote-media-gap="true"] [data-testid="videoPlayer"] + [data-testid="quoteTweet"],
  html[data-milxdy-reskin-profile="moderate"][data-milxdy-visual-quote-media-gap="true"] [data-testid="card.wrapper"] + [data-testid="quoteTweet"],
  html[data-milxdy-reskin-profile="moderate"][data-milxdy-visual-quote-media-gap="true"] [data-testid="quoteTweet"] {
    margin-top: 12px !important;
  }

  html[data-milxdy-reskin-profile="max"][data-milxdy-visual-pfp-shape="circle"] [data-testid="Tweet-User-Avatar"],
  html[data-milxdy-reskin-profile="max"][data-milxdy-visual-pfp-shape="circle"] [data-testid="Tweet-User-Avatar"] *,
  html[data-milxdy-reskin-profile="max"][data-milxdy-visual-pfp-shape="circle"] [data-testid="UserAvatar-Container-unknown"],
  html[data-milxdy-reskin-profile="max"][data-milxdy-visual-pfp-shape="circle"] [data-testid="UserAvatar-Container-unknown"] *,
  html[data-milxdy-reskin-profile="max"][data-milxdy-visual-pfp-chat="true"][data-milxdy-visual-pfp-shape="circle"] [aria-label="Timeline: Messages"] [data-testid^="UserAvatar-Container-"],
  html[data-milxdy-reskin-profile="max"][data-milxdy-visual-pfp-chat="true"][data-milxdy-visual-pfp-shape="circle"] [aria-label="Timeline: Messages"] [data-testid^="UserAvatar-Container-"] *,
  html[data-milxdy-reskin-profile="max"][data-milxdy-visual-pfp-chat="true"][data-milxdy-visual-pfp-shape="circle"] [data-testid="dm-container"] [data-testid^="UserAvatar-Container-"],
  html[data-milxdy-reskin-profile="max"][data-milxdy-visual-pfp-chat="true"][data-milxdy-visual-pfp-shape="circle"] [data-testid="dm-container"] [data-testid^="UserAvatar-Container-"] *,
  html[data-milxdy-reskin-profile="max"][data-milxdy-visual-pfp-shape="circle"] img[src*="profile_images"] {
    border-radius: 999px !important;
  }

  html[data-milxdy-reskin-profile="max"][data-milxdy-visual-pfp-shape="square"] [data-testid="Tweet-User-Avatar"],
  html[data-milxdy-reskin-profile="max"][data-milxdy-visual-pfp-shape="square"] [data-testid="Tweet-User-Avatar"] *,
  html[data-milxdy-reskin-profile="max"][data-milxdy-visual-pfp-shape="square"] [data-testid="UserAvatar-Container-unknown"],
  html[data-milxdy-reskin-profile="max"][data-milxdy-visual-pfp-shape="square"] [data-testid="UserAvatar-Container-unknown"] *,
  html[data-milxdy-reskin-profile="max"][data-milxdy-visual-pfp-chat="true"][data-milxdy-visual-pfp-shape="square"] [aria-label="Timeline: Messages"] [data-testid^="UserAvatar-Container-"],
  html[data-milxdy-reskin-profile="max"][data-milxdy-visual-pfp-chat="true"][data-milxdy-visual-pfp-shape="square"] [aria-label="Timeline: Messages"] [data-testid^="UserAvatar-Container-"] *,
  html[data-milxdy-reskin-profile="max"][data-milxdy-visual-pfp-chat="true"][data-milxdy-visual-pfp-shape="square"] [data-testid="dm-container"] [data-testid^="UserAvatar-Container-"],
  html[data-milxdy-reskin-profile="max"][data-milxdy-visual-pfp-chat="true"][data-milxdy-visual-pfp-shape="square"] [data-testid="dm-container"] [data-testid^="UserAvatar-Container-"] *,
  html[data-milxdy-reskin-profile="max"][data-milxdy-visual-pfp-shape="square"] img[src*="profile_images"] {
    border-radius: 0 !important;
  }

  html[data-milxdy-reskin-profile="moderate"][data-milxdy-visual-pfp-shape="rounded-square"][data-milxdy-visual-pfp-feed="true"] article [data-testid="Tweet-User-Avatar"],
  html[data-milxdy-reskin-profile="moderate"][data-milxdy-visual-pfp-shape="rounded-square"][data-milxdy-visual-pfp-feed="true"] article [data-testid="Tweet-User-Avatar"] *,
  html[data-milxdy-reskin-profile="moderate"][data-milxdy-visual-pfp-shape="rounded-square"][data-milxdy-visual-pfp-feed="true"] article img[src*="profile_images"],
  html[data-milxdy-reskin-profile="moderate"][data-milxdy-visual-pfp-shape="rounded-square"][data-milxdy-visual-pfp-feed="true"] [data-testid^="UserAvatar-Container-"],
  html[data-milxdy-reskin-profile="moderate"][data-milxdy-visual-pfp-shape="rounded-square"][data-milxdy-visual-pfp-feed="true"] [data-testid^="UserAvatar-Container-"] *,
  html[data-milxdy-reskin-profile="moderate"][data-milxdy-visual-pfp-shape="rounded-square"][data-milxdy-visual-pfp-feed="true"] [data-testid="primaryColumn"] [data-testid^="UserAvatar-Container-"],
  html[data-milxdy-reskin-profile="moderate"][data-milxdy-visual-pfp-shape="rounded-square"][data-milxdy-visual-pfp-feed="true"] [data-testid="primaryColumn"] [data-testid^="UserAvatar-Container-"] *,
  html[data-milxdy-reskin-profile="moderate"][data-milxdy-visual-pfp-shape="rounded-square"][data-milxdy-visual-pfp-feed="true"] [role="dialog"] [data-testid="Tweet-User-Avatar"],
  html[data-milxdy-reskin-profile="moderate"][data-milxdy-visual-pfp-shape="rounded-square"][data-milxdy-visual-pfp-feed="true"] [role="dialog"] [data-testid="Tweet-User-Avatar"] *,
  html[data-milxdy-reskin-profile="moderate"][data-milxdy-visual-pfp-shape="rounded-square"][data-milxdy-visual-pfp-feed="true"] [role="dialog"] [data-testid^="UserAvatar-Container-"],
  html[data-milxdy-reskin-profile="moderate"][data-milxdy-visual-pfp-shape="rounded-square"][data-milxdy-visual-pfp-feed="true"] [role="dialog"] [data-testid^="UserAvatar-Container-"] *,
  html[data-milxdy-reskin-profile="moderate"][data-milxdy-visual-pfp-shape="rounded-square"][data-milxdy-visual-pfp-feed="true"] [role="dialog"] img[src*="profile_images"],
  html[data-milxdy-reskin-profile="moderate"][data-milxdy-visual-pfp-shape="rounded-square"][data-milxdy-visual-pfp-notifications="true"] [aria-label="Timeline: Notifications"] [data-testid^="UserAvatar-Container-"],
  html[data-milxdy-reskin-profile="moderate"][data-milxdy-visual-pfp-shape="rounded-square"][data-milxdy-visual-pfp-notifications="true"] [aria-label="Timeline: Notifications"] [data-testid^="UserAvatar-Container-"] *,
  html[data-milxdy-reskin-profile="moderate"][data-milxdy-visual-pfp-shape="rounded-square"][data-milxdy-visual-pfp-notifications="true"] [aria-label="Timeline: Notifications"] img[src*="profile_images"] {
    border-radius: 7px !important;
  }

  html[data-milxdy-reskin-profile="moderate"][data-milxdy-visual-pfp-shape="square"][data-milxdy-visual-pfp-feed="true"] article [data-testid="Tweet-User-Avatar"],
  html[data-milxdy-reskin-profile="moderate"][data-milxdy-visual-pfp-shape="square"][data-milxdy-visual-pfp-feed="true"] article [data-testid="Tweet-User-Avatar"] *,
  html[data-milxdy-reskin-profile="moderate"][data-milxdy-visual-pfp-shape="square"][data-milxdy-visual-pfp-feed="true"] article img[src*="profile_images"],
  html[data-milxdy-reskin-profile="moderate"][data-milxdy-visual-pfp-shape="square"][data-milxdy-visual-pfp-feed="true"] [data-testid^="UserAvatar-Container-"],
  html[data-milxdy-reskin-profile="moderate"][data-milxdy-visual-pfp-shape="square"][data-milxdy-visual-pfp-feed="true"] [data-testid^="UserAvatar-Container-"] *,
  html[data-milxdy-reskin-profile="moderate"][data-milxdy-visual-pfp-shape="square"][data-milxdy-visual-pfp-feed="true"] [data-testid="primaryColumn"] [data-testid^="UserAvatar-Container-"],
  html[data-milxdy-reskin-profile="moderate"][data-milxdy-visual-pfp-shape="square"][data-milxdy-visual-pfp-feed="true"] [data-testid="primaryColumn"] [data-testid^="UserAvatar-Container-"] *,
  html[data-milxdy-reskin-profile="moderate"][data-milxdy-visual-pfp-shape="square"][data-milxdy-visual-pfp-feed="true"] [role="dialog"] [data-testid="Tweet-User-Avatar"],
  html[data-milxdy-reskin-profile="moderate"][data-milxdy-visual-pfp-shape="square"][data-milxdy-visual-pfp-feed="true"] [role="dialog"] [data-testid="Tweet-User-Avatar"] *,
  html[data-milxdy-reskin-profile="moderate"][data-milxdy-visual-pfp-shape="square"][data-milxdy-visual-pfp-feed="true"] [role="dialog"] [data-testid^="UserAvatar-Container-"],
  html[data-milxdy-reskin-profile="moderate"][data-milxdy-visual-pfp-shape="square"][data-milxdy-visual-pfp-feed="true"] [role="dialog"] [data-testid^="UserAvatar-Container-"] *,
  html[data-milxdy-reskin-profile="moderate"][data-milxdy-visual-pfp-shape="square"][data-milxdy-visual-pfp-feed="true"] [role="dialog"] img[src*="profile_images"],
  html[data-milxdy-reskin-profile="moderate"][data-milxdy-visual-pfp-shape="square"][data-milxdy-visual-pfp-notifications="true"] [aria-label="Timeline: Notifications"] [data-testid^="UserAvatar-Container-"],
  html[data-milxdy-reskin-profile="moderate"][data-milxdy-visual-pfp-shape="square"][data-milxdy-visual-pfp-notifications="true"] [aria-label="Timeline: Notifications"] [data-testid^="UserAvatar-Container-"] *,
  html[data-milxdy-reskin-profile="moderate"][data-milxdy-visual-pfp-shape="square"][data-milxdy-visual-pfp-notifications="true"] [aria-label="Timeline: Notifications"] img[src*="profile_images"] {
    border-radius: 0 !important;
  }

  html[data-milxdy-reskin-profile="moderate"] [data-testid="primaryColumn"] a[href*="/photo"] img[src*="profile_images"],
  html[data-milxdy-reskin-profile="moderate"] [data-testid="primaryColumn"] a[href*="/photo"] div[style*="border-radius"],
  html[data-milxdy-reskin-profile="moderate"] [data-testid="primaryColumn"] a[href*="/photo"] div[style*="overflow"] {
    border-radius: 0 !important;
  }

  html[data-milxdy-reskin-profile="moderate"] [data-testid="primaryColumn"] a[href*="/photo"] {
    border-radius: 0 !important;
    overflow: hidden !important;
  }

  html[data-milxdy-reskin-profile="max"][data-milxdy-visual-pfp-feed="false"] article [data-testid="Tweet-User-Avatar"],
  html[data-milxdy-reskin-profile="max"][data-milxdy-visual-pfp-feed="false"] article [data-testid="Tweet-User-Avatar"] *,
  html[data-milxdy-reskin-profile="max"][data-milxdy-visual-pfp-notifications="false"] [aria-label="Timeline: Notifications"] [data-testid^="UserAvatar-Container-"],
  html[data-milxdy-reskin-profile="max"][data-milxdy-visual-pfp-notifications="false"] [aria-label="Timeline: Notifications"] [data-testid^="UserAvatar-Container-"] *,
  html[data-milxdy-reskin-profile="max"][data-milxdy-visual-pfp-chat="false"] [aria-label="Timeline: Messages"] [data-testid^="UserAvatar-Container-"],
  html[data-milxdy-reskin-profile="max"][data-milxdy-visual-pfp-chat="false"] [aria-label="Timeline: Messages"] [data-testid^="UserAvatar-Container-"] *,
  html[data-milxdy-reskin-profile="max"][data-milxdy-visual-pfp-chat="false"] [data-testid="dm-container"] [data-testid^="UserAvatar-Container-"],
  html[data-milxdy-reskin-profile="max"][data-milxdy-visual-pfp-chat="false"] [data-testid="dm-container"] [data-testid^="UserAvatar-Container-"] *,
  html[data-milxdy-reskin-profile="max"][data-milxdy-visual-pfp-chat="false"] [aria-label="Timeline: Messages"] img[src*="profile_images"],
  html[data-milxdy-reskin-profile="max"][data-milxdy-visual-pfp-chat="false"] [data-testid="dm-container"] img[src*="profile_images"],
  html[data-milxdy-reskin-profile="max"][data-milxdy-visual-pfp-chat="false"] [data-testid="dm-message-list"] img[src*="profile_images"],
  html[data-milxdy-reskin-profile="max"][data-milxdy-visual-pfp-chat="false"] [data-testid="dm-message-list-container"] img[src*="profile_images"] {
    border-radius: 999px !important;
  }

  html[data-milxdy-reskin-profile="max"] article a {
    color: var(--milxdy-rn-blue-dark) !important;
    text-decoration-color: color-mix(in srgb, var(--milxdy-rn-blue) 60%, transparent) !important;
  }

  html[data-milxdy-reskin-profile="max"][data-milxdy-visual-notification-unread-tint="true"] [aria-label="Timeline: Notifications"] [data-testid="cellInnerDiv"][style*="background-color: rgba(29, 155, 240"],
  html[data-milxdy-reskin-profile="max"][data-milxdy-visual-notification-unread-tint="true"] [aria-label="Timeline: Notifications"] [data-testid="cellInnerDiv"][style*="background-color: rgb(232, 245, 253"],
  html[data-milxdy-reskin-profile="max"][data-milxdy-visual-notification-unread-tint="true"] [aria-label="Timeline: Notifications"] [data-testid="cellInnerDiv"] > div[style*="background-color: rgba(29, 155, 240"],
  html[data-milxdy-reskin-profile="max"][data-milxdy-visual-notification-unread-tint="true"] [aria-label="Timeline: Notifications"] [data-testid="cellInnerDiv"] > div[style*="background-color: rgb(232, 245, 253"],
  html[data-milxdy-reskin-profile="max"][data-milxdy-visual-notification-unread-tint="true"] [aria-label="Timeline: Notifications"] article[data-testid="notification"][style*="background-color: rgba(29, 155, 240"],
  html[data-milxdy-reskin-profile="max"][data-milxdy-visual-notification-unread-tint="true"] [aria-label="Timeline: Notifications"] article[data-testid="notification"][style*="background-color: rgb(232, 245, 253"] {
    background:
      linear-gradient(90deg, color-mix(in srgb, var(--milxdy-green) 20%, transparent), transparent 72%),
      color-mix(in srgb, var(--milxdy-green-soft) 38%, var(--milxdy-surface)) !important;
    box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--milxdy-green) 18%, transparent) !important;
    position: relative !important;
  }

  html[data-milxdy-reskin-profile="max"][data-milxdy-x-theme="dark"][data-milxdy-visual-notification-unread-tint="true"] [aria-label="Timeline: Notifications"] [data-testid="cellInnerDiv"][style*="background-color: rgba(29, 155, 240"],
  html[data-milxdy-reskin-profile="max"][data-milxdy-x-theme="dark"][data-milxdy-visual-notification-unread-tint="true"] [aria-label="Timeline: Notifications"] [data-testid="cellInnerDiv"][style*="background-color: rgb(22, 36, 46"],
  html[data-milxdy-reskin-profile="max"][data-milxdy-x-theme="dark"][data-milxdy-visual-notification-unread-tint="true"] [aria-label="Timeline: Notifications"] [data-testid="cellInnerDiv"] > div[style*="background-color: rgba(29, 155, 240"],
  html[data-milxdy-reskin-profile="max"][data-milxdy-x-theme="dark"][data-milxdy-visual-notification-unread-tint="true"] [aria-label="Timeline: Notifications"] [data-testid="cellInnerDiv"] > div[style*="background-color: rgb(22, 36, 46"],
  html[data-milxdy-reskin-profile="max"][data-milxdy-x-theme="dim"][data-milxdy-visual-notification-unread-tint="true"] [aria-label="Timeline: Notifications"] [data-testid="cellInnerDiv"][style*="background-color: rgba(29, 155, 240"],
  html[data-milxdy-reskin-profile="max"][data-milxdy-x-theme="dim"][data-milxdy-visual-notification-unread-tint="true"] [aria-label="Timeline: Notifications"] [data-testid="cellInnerDiv"][style*="background-color: rgb(22, 36, 46"],
  html[data-milxdy-reskin-profile="max"][data-milxdy-x-theme="dim"][data-milxdy-visual-notification-unread-tint="true"] [aria-label="Timeline: Notifications"] [data-testid="cellInnerDiv"] > div[style*="background-color: rgba(29, 155, 240"],
  html[data-milxdy-reskin-profile="max"][data-milxdy-x-theme="dim"][data-milxdy-visual-notification-unread-tint="true"] [aria-label="Timeline: Notifications"] [data-testid="cellInnerDiv"] > div[style*="background-color: rgb(22, 36, 46"] {
    background:
      linear-gradient(90deg, rgba(201, 240, 168, 0.24), rgba(201, 240, 168, 0.05) 58%, rgba(201, 240, 168, 0) 86%),
      rgb(31, 42, 34) !important;
    box-shadow:
      inset 0 0 0 1px rgba(201, 240, 168, 0.2),
      inset 3px 0 0 rgba(201, 240, 168, 0.95) !important;
  }

  html[data-milxdy-reskin-profile="moderate"][data-milxdy-visual-notification-unread-tint="true"] [aria-label="Timeline: Notifications"] [data-testid="cellInnerDiv"][style*="background-color: rgba(29, 155, 240"],
  html[data-milxdy-reskin-profile="moderate"][data-milxdy-visual-notification-unread-tint="true"] [aria-label="Timeline: Notifications"] [data-testid="cellInnerDiv"][style*="background-color: rgb(232, 245, 253"],
  html[data-milxdy-reskin-profile="moderate"][data-milxdy-visual-notification-unread-tint="true"] [aria-label="Timeline: Notifications"] [data-testid="cellInnerDiv"] > div[style*="background-color: rgba(29, 155, 240"],
  html[data-milxdy-reskin-profile="moderate"][data-milxdy-visual-notification-unread-tint="true"] [aria-label="Timeline: Notifications"] [data-testid="cellInnerDiv"] > div[style*="background-color: rgb(232, 245, 253"],
  html[data-milxdy-reskin-profile="moderate"][data-milxdy-visual-notification-unread-tint="true"] [aria-label="Timeline: Notifications"] article[data-testid="notification"][style*="background-color: rgba(29, 155, 240"],
  html[data-milxdy-reskin-profile="moderate"][data-milxdy-visual-notification-unread-tint="true"] [aria-label="Timeline: Notifications"] article[data-testid="notification"][style*="background-color: rgb(232, 245, 253"] {
    background:
      linear-gradient(90deg, color-mix(in srgb, var(--milxdy-green) 16%, transparent), transparent 72%),
      color-mix(in srgb, var(--milxdy-green-soft) 28%, var(--milxdy-surface)) !important;
    box-shadow: inset 3px 0 0 color-mix(in srgb, var(--milxdy-green) 64%, transparent) !important;
  }

  html[data-milxdy-reskin-profile="moderate"][data-milxdy-x-theme="dark"][data-milxdy-visual-notification-unread-tint="true"] [aria-label="Timeline: Notifications"] [data-testid="cellInnerDiv"][style*="background-color: rgba(29, 155, 240"],
  html[data-milxdy-reskin-profile="moderate"][data-milxdy-x-theme="dark"][data-milxdy-visual-notification-unread-tint="true"] [aria-label="Timeline: Notifications"] [data-testid="cellInnerDiv"][style*="background-color: rgb(22, 36, 46"],
  html[data-milxdy-reskin-profile="moderate"][data-milxdy-x-theme="dark"][data-milxdy-visual-notification-unread-tint="true"] [aria-label="Timeline: Notifications"] [data-testid="cellInnerDiv"] > div[style*="background-color: rgba(29, 155, 240"],
  html[data-milxdy-reskin-profile="moderate"][data-milxdy-x-theme="dark"][data-milxdy-visual-notification-unread-tint="true"] [aria-label="Timeline: Notifications"] [data-testid="cellInnerDiv"] > div[style*="background-color: rgb(22, 36, 46"],
  html[data-milxdy-reskin-profile="moderate"][data-milxdy-x-theme="dim"][data-milxdy-visual-notification-unread-tint="true"] [aria-label="Timeline: Notifications"] [data-testid="cellInnerDiv"][style*="background-color: rgba(29, 155, 240"],
  html[data-milxdy-reskin-profile="moderate"][data-milxdy-x-theme="dim"][data-milxdy-visual-notification-unread-tint="true"] [aria-label="Timeline: Notifications"] [data-testid="cellInnerDiv"][style*="background-color: rgb(22, 36, 46"],
  html[data-milxdy-reskin-profile="moderate"][data-milxdy-x-theme="dim"][data-milxdy-visual-notification-unread-tint="true"] [aria-label="Timeline: Notifications"] [data-testid="cellInnerDiv"] > div[style*="background-color: rgba(29, 155, 240"],
  html[data-milxdy-reskin-profile="moderate"][data-milxdy-x-theme="dim"][data-milxdy-visual-notification-unread-tint="true"] [aria-label="Timeline: Notifications"] [data-testid="cellInnerDiv"] > div[style*="background-color: rgb(22, 36, 46"] {
    background:
      linear-gradient(90deg, rgba(201, 240, 168, 0.18), rgba(201, 240, 168, 0.04) 58%, rgba(201, 240, 168, 0) 86%),
      rgb(31, 42, 34) !important;
    box-shadow: inset 3px 0 0 rgba(201, 240, 168, 0.78) !important;
  }

  html[data-milxdy-reskin-profile="max"][data-milxdy-visual-notification-unread-tint="true"] [data-testid="cellInnerDiv"]:has(article[data-testid="notification"][data-milxdy-notification-unread="true"]) > div,
  html[data-milxdy-reskin-profile="max"][data-milxdy-visual-notification-unread-tint="true"] [data-testid="cellInnerDiv"][data-milxdy-notification-unread="true"] > div,
  html[data-milxdy-reskin-profile="max"][data-milxdy-visual-notification-unread-tint="true"] article[data-testid="notification"][data-milxdy-notification-unread="true"] {
    background:
      linear-gradient(90deg, color-mix(in srgb, var(--milxdy-green) 20%, transparent), transparent 72%),
      color-mix(in srgb, var(--milxdy-green-soft) 38%, var(--milxdy-surface)) !important;
    box-shadow:
      inset 0 0 0 1px color-mix(in srgb, var(--milxdy-green) 18%, transparent),
      inset 3px 0 0 color-mix(in srgb, var(--milxdy-green) 72%, var(--milxdy-rn-blue)) !important;
    position: relative !important;
  }

  html[data-milxdy-reskin-profile="max"][data-milxdy-x-theme="dark"][data-milxdy-visual-notification-unread-tint="true"] [data-testid="cellInnerDiv"]:has(article[data-testid="notification"][data-milxdy-notification-unread="true"]) > div,
  html[data-milxdy-reskin-profile="max"][data-milxdy-x-theme="dark"][data-milxdy-visual-notification-unread-tint="true"] [data-testid="cellInnerDiv"][data-milxdy-notification-unread="true"] > div,
  html[data-milxdy-reskin-profile="max"][data-milxdy-x-theme="dark"][data-milxdy-visual-notification-unread-tint="true"] article[data-testid="notification"][data-milxdy-notification-unread="true"],
  html[data-milxdy-reskin-profile="max"][data-milxdy-x-theme="dim"][data-milxdy-visual-notification-unread-tint="true"] [data-testid="cellInnerDiv"]:has(article[data-testid="notification"][data-milxdy-notification-unread="true"]) > div,
  html[data-milxdy-reskin-profile="max"][data-milxdy-x-theme="dim"][data-milxdy-visual-notification-unread-tint="true"] [data-testid="cellInnerDiv"][data-milxdy-notification-unread="true"] > div,
  html[data-milxdy-reskin-profile="max"][data-milxdy-x-theme="dim"][data-milxdy-visual-notification-unread-tint="true"] article[data-testid="notification"][data-milxdy-notification-unread="true"] {
    background:
      linear-gradient(90deg, rgba(201, 240, 168, 0.24), rgba(201, 240, 168, 0.05) 58%, rgba(201, 240, 168, 0) 86%),
      rgb(31, 42, 34) !important;
    box-shadow:
      inset 0 0 0 1px rgba(201, 240, 168, 0.2),
      inset 3px 0 0 rgba(201, 240, 168, 0.95) !important;
  }

  html[data-milxdy-reskin-profile="moderate"][data-milxdy-visual-notification-unread-tint="true"] [data-testid="cellInnerDiv"][data-milxdy-notification-unread="true"] > div,
  html[data-milxdy-reskin-profile="moderate"][data-milxdy-visual-notification-unread-tint="true"] article[data-testid="notification"][data-milxdy-notification-unread="true"] {
    background:
      linear-gradient(90deg, color-mix(in srgb, var(--milxdy-green) 16%, transparent), transparent 72%),
      color-mix(in srgb, var(--milxdy-green-soft) 28%, var(--milxdy-surface)) !important;
    box-shadow: inset 3px 0 0 color-mix(in srgb, var(--milxdy-green) 64%, transparent) !important;
  }

  html[data-milxdy-reskin-profile="moderate"][data-milxdy-x-theme="dark"][data-milxdy-visual-notification-unread-tint="true"] [data-testid="cellInnerDiv"][data-milxdy-notification-unread="true"] > div,
  html[data-milxdy-reskin-profile="moderate"][data-milxdy-x-theme="dark"][data-milxdy-visual-notification-unread-tint="true"] article[data-testid="notification"][data-milxdy-notification-unread="true"],
  html[data-milxdy-reskin-profile="moderate"][data-milxdy-x-theme="dim"][data-milxdy-visual-notification-unread-tint="true"] [data-testid="cellInnerDiv"][data-milxdy-notification-unread="true"] > div,
  html[data-milxdy-reskin-profile="moderate"][data-milxdy-x-theme="dim"][data-milxdy-visual-notification-unread-tint="true"] article[data-testid="notification"][data-milxdy-notification-unread="true"] {
    background:
      linear-gradient(90deg, rgba(201, 240, 168, 0.18), rgba(201, 240, 168, 0.04) 58%, rgba(201, 240, 168, 0) 86%),
      rgb(31, 42, 34) !important;
    box-shadow: inset 3px 0 0 rgba(201, 240, 168, 0.78) !important;
  }

  html[data-milxdy-reskin-profile="max"][data-milxdy-visual-new-posts-pill="true"] [data-milxdy-show-new-posts="true"] {
    transition: background 80ms ease, transform 80ms ease !important;
  }

  html[data-milxdy-reskin-profile="max"][data-milxdy-visual-new-posts-pill="true"] [data-milxdy-show-new-posts="true"] span {
    border-radius: 999px !important;
    padding: 4px 12px !important;
  }

  html[data-milxdy-reskin-profile="max"][data-milxdy-visual-new-posts-pill="true"] [data-milxdy-show-new-posts="true"]:hover {
    background: transparent !important;
  }

  html[data-milxdy-reskin-profile="max"][data-milxdy-visual-new-posts-pill="true"] [data-milxdy-show-new-posts="true"]:hover span {
    background: color-mix(in srgb, var(--milxdy-green-soft) 52%, transparent) !important;
  }

  html[data-milxdy-reskin-profile="max"][data-milxdy-visual-new-posts-pill="true"] [data-milxdy-show-new-posts="true"]:active span {
    transform: translate(1px, 1px) !important;
    filter: brightness(0.94) !important;
  }

  html[data-milxdy-reskin-profile="moderate"][data-milxdy-visual-new-posts-pill="true"] [data-milxdy-show-new-posts="true"] {
    transition: background 80ms ease, transform 80ms ease !important;
  }

  html[data-milxdy-reskin-profile="moderate"][data-milxdy-visual-new-posts-pill="true"] [data-milxdy-show-new-posts="true"] span {
    border-radius: 999px !important;
    padding: 4px 12px !important;
  }

  html[data-milxdy-reskin-profile="moderate"][data-milxdy-visual-new-posts-pill="true"] [data-milxdy-show-new-posts="true"]:hover {
    background: transparent !important;
  }

  html[data-milxdy-reskin-profile="moderate"][data-milxdy-visual-new-posts-pill="true"] [data-milxdy-show-new-posts="true"]:hover span {
    background: color-mix(in srgb, var(--milxdy-green-soft) 42%, transparent) !important;
  }

  html[data-milxdy-reskin-profile="moderate"][data-milxdy-visual-new-posts-pill="true"] [data-milxdy-show-new-posts="true"]:active span {
    transform: translate(1px, 1px) !important;
    filter: brightness(0.94) !important;
  }

  html[data-milxdy-visual-remistats-box="false"] .reminet-badge-content,
  html[data-milxdy-visual-remistats-box="false"] .reminet-compact-badge,
  html[data-milxdy-visual-remistats-box="false"] .reminet-incoming-poke-flag {
    border-color: transparent !important;
    border-right-color: transparent !important;
    border-bottom-color: transparent !important;
    background: transparent !important;
    box-shadow: none !important;
  }

  html[data-milxdy-visual-incoming-poke-gold="true"] .reminet-incoming-poke-flag,
  html[data-milxdy-visual-remistats-box="false"][data-milxdy-visual-incoming-poke-gold="true"] .reminet-incoming-poke-flag {
    border-color: rgba(199, 142, 15, 0.58) !important;
    background:
      linear-gradient(135deg, rgba(255, 247, 186, 0.92) 0%, rgba(246, 203, 79, 0.82) 45%, rgba(178, 112, 9, 0.9) 100%) !important;
    box-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.72),
      0 0 0 1px rgba(255, 231, 146, 0.18),
      0 0 10px rgba(246, 203, 79, 0.34) !important;
    color: #4d3000 !important;
    text-shadow: 0 1px 0 rgba(255, 255, 255, 0.55) !important;
  }

  html[data-milxdy-reskin-profile="max"] [data-testid="like"] svg,
  html[data-milxdy-reskin-profile="max"] [data-testid="reply"] svg,
  html[data-milxdy-reskin-profile="max"] [data-testid="retweet"] svg,
  html[data-milxdy-reskin-profile="max"] [data-testid="bookmark"] svg,
  html[data-milxdy-reskin-profile="max"] [data-testid="share"] svg {
    color: var(--milxdy-border-dark) !important;
  }

  html[data-milxdy-reskin-profile="max"] [aria-label="Timeline: Trending now"],
  html[data-milxdy-reskin-profile="max"] [aria-label="Who to follow"],
  html[data-milxdy-reskin-profile="max"] aside [role="complementary"] > div > div {
    border: 1px solid var(--milxdy-border) !important;
    border-right: 3px solid #a3a3a3 !important;
    border-bottom: 4px solid #a3a3a3 !important;
    border-radius: 0 !important;
    background:
      linear-gradient(180deg, rgba(255, 255, 255, 0.72), rgba(255, 255, 255, 0) 38px),
      var(--milxdy-surface) !important;
    box-shadow: var(--milxdy-frame-shadow) !important;
    overflow: hidden !important;
  }

  html[data-milxdy-reskin-profile="max"][style*="background-color: rgb(0, 0, 0)"] [aria-label="Timeline: Trending now"],
  html[data-milxdy-reskin-profile="max"][style*="background-color: rgb(0, 0, 0)"] [aria-label="Who to follow"],
  html[data-milxdy-reskin-profile="max"][style*="background-color: rgb(0, 0, 0)"] aside [role="complementary"] > div > div,
  html[data-milxdy-reskin-profile="max"][style*="background-color: rgb(22, 24, 28)"] [aria-label="Timeline: Trending now"],
  html[data-milxdy-reskin-profile="max"][style*="background-color: rgb(22, 24, 28)"] [aria-label="Who to follow"],
  html[data-milxdy-reskin-profile="max"][style*="background-color: rgb(22, 24, 28)"] aside [role="complementary"] > div > div,
  html[data-milxdy-reskin-profile="max"]:has(body[style*="background-color: rgb(0, 0, 0)"]) [aria-label="Timeline: Trending now"],
  html[data-milxdy-reskin-profile="max"]:has(body[style*="background-color: rgb(0, 0, 0)"]) [aria-label="Who to follow"],
  html[data-milxdy-reskin-profile="max"]:has(body[style*="background-color: rgb(0, 0, 0)"]) aside [role="complementary"] > div > div,
  html[data-milxdy-reskin-profile="max"]:has(body[style*="background-color: rgb(22, 24, 28)"]) [aria-label="Timeline: Trending now"],
  html[data-milxdy-reskin-profile="max"]:has(body[style*="background-color: rgb(22, 24, 28)"]) [aria-label="Who to follow"],
  html[data-milxdy-reskin-profile="max"]:has(body[style*="background-color: rgb(22, 24, 28)"]) aside [role="complementary"] > div > div {
    background:
      linear-gradient(180deg, rgba(255, 255, 255, 0.045), rgba(255, 255, 255, 0) 38px),
      var(--milxdy-surface) !important;
  }

  html[data-milxdy-reskin-profile="max"] [role="tablist"] [role="tab"][aria-selected="true"] {
    color: var(--milxdy-rn-blue-dark) !important;
  }

  html[data-milxdy-reskin-profile="max"] [role="tablist"] [role="tab"][aria-selected="true"]::after {
    background: var(--milxdy-rn-blue) !important;
  }

  html[data-milxdy-reskin-profile="max"] div[role="dialog"],
  html[data-milxdy-reskin-profile="max"] div[aria-modal="true"] {
    border: 1px solid var(--milxdy-border) !important;
    border-right: 3px solid #a3a3a3 !important;
    border-bottom: 4px solid #a3a3a3 !important;
    border-radius: 0 !important;
    background:
      linear-gradient(180deg, rgba(255, 255, 255, 0.72), rgba(255, 255, 255, 0) 38px),
      var(--milxdy-surface) !important;
  }

  html[data-milxdy-reskin-profile="max"][style*="background-color: rgb(0, 0, 0)"] div[role="dialog"],
  html[data-milxdy-reskin-profile="max"][style*="background-color: rgb(0, 0, 0)"] div[aria-modal="true"],
  html[data-milxdy-reskin-profile="max"][style*="background-color: rgb(22, 24, 28)"] div[role="dialog"],
  html[data-milxdy-reskin-profile="max"][style*="background-color: rgb(22, 24, 28)"] div[aria-modal="true"],
  html[data-milxdy-reskin-profile="max"]:has(body[style*="background-color: rgb(0, 0, 0)"]) div[role="dialog"],
  html[data-milxdy-reskin-profile="max"]:has(body[style*="background-color: rgb(0, 0, 0)"]) div[aria-modal="true"],
  html[data-milxdy-reskin-profile="max"]:has(body[style*="background-color: rgb(22, 24, 28)"]) div[role="dialog"],
  html[data-milxdy-reskin-profile="max"]:has(body[style*="background-color: rgb(22, 24, 28)"]) div[aria-modal="true"] {
    background:
      linear-gradient(180deg, rgba(255, 255, 255, 0.045), rgba(255, 255, 255, 0) 38px),
      var(--milxdy-surface) !important;
  }

  html[data-milxdy-reskin-profile="max"] #milxdy-reminet-chat-root .milxdy-chat-card,
  html[data-milxdy-reskin-profile="max"] #beetol-hunter-root .beetol-panel,
  html[data-milxdy-reskin-profile="max"] #beetol-hunter-root .beetol-tab {
    border-radius: 0 !important;
    border-right-width: 3px !important;
    border-bottom-width: 4px !important;
  }

  html[data-milxdy-reskin-profile="moderate"] .reminet-tooltip,
  html[data-milxdy-reskin-profile="max"] .reminet-tooltip {
    border-radius: 6px !important;
    border-right-width: 3px !important;
    border-bottom-width: 4px !important;
  }

  html[data-milxdy-reskin-profile="min"] .reminet-tooltip,
  html[data-milxdy-reskin-profile="min"] .post-reading-player,
  html[data-milxdy-reskin-profile="min"] #beetol-hunter-root {
    box-shadow: none !important;
  }

  html[data-milxdy-visual-app-window-style="reminet"] .milxdy-overlay-app-shell,
  html[data-milxdy-visual-app-window-style="reminet"] #milxdy-app-hub-panel,
  html[data-milxdy-visual-app-window-style="reminet"] .miladymaxxer-panel {
    --milxdy-overlay-app-surface: #fbfbfb;
    --milxdy-overlay-app-surface-2: #e5e5e5;
    --milxdy-overlay-app-surface-3: #d4d4d4;
    --milxdy-overlay-app-border: #b4b4b4;
    --milxdy-overlay-app-bevel-shadow: #a3a3a3;
    --milxdy-overlay-app-highlight: #ffffff;
    --milxdy-overlay-app-accent: #626bb2;
    --milxdy-overlay-app-title: #171f82;
    --milxdy-overlay-app-text: #19191d;
    --milxdy-overlay-app-muted: rgba(0, 0, 0, 0.58);
  }

  html[data-milxdy-visual-app-window-style="reminet"] #milxdy-app-hub-panel {
    --milxdy-hub-face: #fbfbfb;
    --milxdy-hub-panel: #e5e5e5;
    --milxdy-hub-list: #ffffff;
    --milxdy-hub-input: #ffffff;
    --milxdy-hub-border-light: #ffffff;
    --milxdy-hub-border-dark: #a3a3a3;
    --milxdy-hub-outline: #b4b4b4;
    --milxdy-hub-title: #d4d4d4;
    --milxdy-hub-title-text: #171f82;
    --milxdy-hub-button: #d4d4d4;
    --milxdy-hub-row: #f8f8fb;
    --milxdy-hub-row-hover: #ffffff;
    --milxdy-hub-row-line: rgba(98, 107, 178, 0.2);
    --milxdy-hub-text: #19191d;
    --milxdy-hub-muted: rgba(0, 0, 0, 0.58);
    --milxdy-hub-soft: rgba(0, 0, 0, 0.72);
    --milxdy-hub-accent: #171f82;
    --milxdy-hub-button-border: #b4b4b4;
    border: 1px solid var(--milxdy-hub-outline) !important;
    border-right: 3px solid var(--milxdy-hub-border-dark) !important;
    border-bottom: 4px solid var(--milxdy-hub-border-dark) !important;
    border-radius: 6px !important;
    background:
      linear-gradient(180deg, rgba(255, 255, 255, 0.72), rgba(255, 255, 255, 0) 42px),
      var(--milxdy-hub-face) !important;
    box-shadow:
      inset 2px 2px 1px var(--milxdy-hub-border-light),
      4px 4px 0 rgba(0, 0, 0, 0.22) !important;
  }

  html[data-milxdy-visual-app-window-style="reminet"] .miladymaxxer-panel {
    --miladymaxxer-panel-face: #fbfbfb;
    --miladymaxxer-panel-surface: #e5e5e5;
    --miladymaxxer-panel-list: #ffffff;
    --miladymaxxer-panel-input: #ffffff;
    --miladymaxxer-panel-border-light: #ffffff;
    --miladymaxxer-panel-border-dark: #a3a3a3;
    --miladymaxxer-panel-outline: #b4b4b4;
    --miladymaxxer-panel-title: #d4d4d4;
    --miladymaxxer-panel-title-text: #171f82;
    --miladymaxxer-panel-button: #d4d4d4;
    --miladymaxxer-panel-row: #f8f8fb;
    --miladymaxxer-panel-row-hover: #ffffff;
    --miladymaxxer-panel-line: rgba(98, 107, 178, 0.2);
    --miladymaxxer-panel-text: #19191d;
    --miladymaxxer-panel-muted: rgba(0, 0, 0, 0.58);
    --miladymaxxer-panel-soft: rgba(0, 0, 0, 0.72);
    --miladymaxxer-panel-accent: #171f82;
    --miladymaxxer-panel-button-border: #b4b4b4;
    border: 1px solid var(--miladymaxxer-panel-outline) !important;
    border-right: 3px solid var(--miladymaxxer-panel-border-dark) !important;
    border-bottom: 4px solid var(--miladymaxxer-panel-border-dark) !important;
    border-radius: 6px !important;
    background:
      linear-gradient(180deg, rgba(255, 255, 255, 0.72), rgba(255, 255, 255, 0) 42px),
      var(--miladymaxxer-panel-face) !important;
    box-shadow:
      inset 2px 2px 1px var(--miladymaxxer-panel-border-light),
      4px 4px 0 rgba(0, 0, 0, 0.22) !important;
  }

  html[data-milxdy-visual-app-window-style="reminet"] #milxdy-app-hub-panel .milxdy-app-hub-header,
  html[data-milxdy-visual-app-window-style="reminet"] .miladymaxxer-panel-header {
    border: 0 !important;
    border-bottom: 1px solid var(--milxdy-overlay-app-border, #b4b4b4) !important;
    border-radius: 0 !important;
    background: var(--milxdy-overlay-app-surface-3, #d4d4d4) !important;
    box-shadow: inset 2px 2px 1px rgba(255, 255, 255, 0.52) !important;
  }

  html[data-milxdy-visual-app-window-style="reminet"] #milxdy-app-hub-panel .milxdy-app-hub-header strong,
  html[data-milxdy-visual-app-window-style="reminet"] .miladymaxxer-panel-header strong {
    color: var(--milxdy-overlay-app-title, #171f82) !important;
    text-shadow: 1px 1px 0 #ffffff !important;
  }

  html[data-milxdy-visual-app-window-style="reminet"] #milxdy-app-hub-panel button,
  html[data-milxdy-visual-app-window-style="reminet"] .miladymaxxer-panel button {
    border-width: 1px 3px 3px 1px !important;
    border-radius: 5px !important;
  }

  html[data-milxdy-visual-app-window-style="classic"] .milxdy-overlay-app-shell,
  html[data-milxdy-visual-app-window-style="classic"] #milxdy-reminet-chat-root,
  html[data-milxdy-visual-app-window-style="classic"] #milxdy-miladychan-root,
  html[data-milxdy-visual-app-window-style="classic"] #milxdy-music-root {
    --milxdy-overlay-app-surface: #d4d0c8;
    --milxdy-overlay-app-surface-2: #ece9df;
    --milxdy-overlay-app-surface-3: #000080;
    --milxdy-overlay-app-border: #808080;
    --milxdy-overlay-app-bevel-shadow: #404040;
    --milxdy-overlay-app-highlight: #ffffff;
    --milxdy-overlay-app-accent: #000080;
    --milxdy-overlay-app-title: #ffffff;
    --milxdy-overlay-app-text: #101014;
    --milxdy-overlay-app-muted: rgba(16, 16, 20, 0.62);
  }

  html[data-milxdy-visual-app-window-style="classic"] #milxdy-reminet-chat-root,
  html[data-milxdy-visual-app-window-style="classic"] #milxdy-miladychan-root {
    --rn-accent: #000080;
    --rn-link: #ffffff;
    --rn-surface-1: #d4d0c8;
    --rn-surface-2: #ece9df;
    --rn-surface-3: #000080;
    --rn-border: #808080;
    --rn-border-dark: #404040;
    --rn-text: #101014;
    --rn-muted: rgba(16, 16, 20, 0.62);
    --rn-highlight: #ffffff;
    --mc-accent: #000080;
    --mc-link: #ffffff;
    --mc-surface-1: #d4d0c8;
    --mc-surface-2: #ece9df;
    --mc-surface-3: #000080;
    --mc-border: #808080;
    --mc-border-dark: #404040;
    --mc-text: #101014;
    --mc-muted: rgba(16, 16, 20, 0.62);
    --mc-highlight: #ffffff;
  }

  html[data-milxdy-visual-app-window-style="classic"] #milxdy-music-root {
    --music-surface: #d4d0c8;
    --music-panel: #ece9df;
    --music-bar: #d4d0c8;
    --music-border: #808080;
    --music-border-dark: #404040;
    --music-text: #101014;
    --music-muted: rgba(16, 16, 20, 0.62);
    --music-link: #000080;
    --music-accent: #000080;
    --music-header-bg: #000080;
    --music-body-bg: #ece9df;
    --music-player-bg: #d4d0c8;
    --music-control: #d4d0c8;
    --music-control-border: #808080;
    --music-control-highlight: #ffffff;
    --music-control-shadow: #404040;
  }

  html[data-milxdy-visual-app-window-style="classic"] .milxdy-overlay-app-card,
  html[data-milxdy-visual-app-window-style="classic"] #milxdy-reminet-chat-root .milxdy-chat-card,
  html[data-milxdy-visual-app-window-style="classic"] #milxdy-miladychan-root .milxdy-chan-card,
  html[data-milxdy-visual-app-window-style="classic"] #milxdy-music-root .milxdy-music-card {
    border: 2px solid var(--milxdy-overlay-app-border, #808080) !important;
    border-radius: 0 !important;
    background: var(--milxdy-overlay-app-surface, #d4d0c8) !important;
    box-shadow:
      inset 2px 2px 0 var(--milxdy-overlay-app-highlight, #ffffff),
      inset -2px -2px 0 var(--milxdy-overlay-app-bevel-shadow, #404040),
      8px 8px 0 rgba(0, 0, 0, 0.24) !important;
  }

  html[data-milxdy-visual-app-window-style="classic"] .milxdy-overlay-app-card::before,
  html[data-milxdy-visual-app-window-style="classic"] #milxdy-reminet-chat-root .milxdy-chat-card::before,
  html[data-milxdy-visual-app-window-style="classic"] #milxdy-miladychan-root .milxdy-chan-card::before,
  html[data-milxdy-visual-app-window-style="classic"] #milxdy-music-root .milxdy-music-card::before {
    opacity: 0 !important;
  }

  html[data-milxdy-visual-app-window-style="classic"] .milxdy-overlay-app-header,
  html[data-milxdy-visual-app-window-style="classic"] #milxdy-reminet-chat-root .milxdy-chat-header,
  html[data-milxdy-visual-app-window-style="classic"] #milxdy-miladychan-root .milxdy-chan-header,
  html[data-milxdy-visual-app-window-style="classic"] #milxdy-music-root .milxdy-music-header {
    border: 2px solid var(--milxdy-overlay-app-border, #808080) !important;
    background: var(--milxdy-overlay-app-surface-3, #000080) !important;
    box-shadow:
      inset 2px 2px 0 var(--milxdy-overlay-app-highlight, #ffffff),
      inset -2px -2px 0 var(--milxdy-overlay-app-bevel-shadow, #404040) !important;
  }

  html[data-milxdy-visual-app-window-style="classic"] .milxdy-overlay-app-header strong,
  html[data-milxdy-visual-app-window-style="classic"] #milxdy-reminet-chat-root .milxdy-chat-header strong,
  html[data-milxdy-visual-app-window-style="classic"] #milxdy-miladychan-root .milxdy-chan-header strong,
  html[data-milxdy-visual-app-window-style="classic"] #milxdy-music-root .milxdy-music-title strong {
    color: var(--milxdy-overlay-app-title, #ffffff) !important;
    text-shadow: none !important;
  }

  html[data-milxdy-visual-app-window-style="classic"] .milxdy-overlay-app-header span,
  html[data-milxdy-visual-app-window-style="classic"] #milxdy-reminet-chat-root .milxdy-chat-header span,
  html[data-milxdy-visual-app-window-style="classic"] #milxdy-miladychan-root .milxdy-chan-header span,
  html[data-milxdy-visual-app-window-style="classic"] #milxdy-music-root .milxdy-music-title span {
    color: rgba(255, 255, 255, 0.72) !important;
  }

  html[data-milxdy-visual-app-window-style="classic"] .milxdy-overlay-app-header button,
  html[data-milxdy-visual-app-window-style="classic"] #milxdy-reminet-chat-root .milxdy-chat-header button,
  html[data-milxdy-visual-app-window-style="classic"] #milxdy-miladychan-root .milxdy-chan-header button,
  html[data-milxdy-visual-app-window-style="classic"] #milxdy-music-root .milxdy-music-header button {
    border-width: 2px !important;
    border-radius: 0 !important;
    background: var(--milxdy-overlay-app-surface, #d4d0c8) !important;
    color: #101014 !important;
    box-shadow:
      inset 2px 2px 0 var(--milxdy-overlay-app-highlight, #ffffff),
      inset -2px -2px 0 var(--milxdy-overlay-app-bevel-shadow, #404040) !important;
  }

  html[data-milxdy-visual-app-shadows="false"] .milxdy-overlay-app-card,
  html[data-milxdy-visual-app-shadows="false"] #milxdy-app-hub-panel,
  html[data-milxdy-visual-app-shadows="false"] #milxdy-wiki-sidebar-root,
  html[data-milxdy-visual-app-shadows="false"] .post-reading-player,
  html[data-milxdy-visual-app-shadows="false"] .post-reading-box,
  html[data-milxdy-visual-app-shadows="false"] #milxdy-music-root .milxdy-music-card,
  html[data-milxdy-visual-app-shadows="false"] #milxdy-reminet-chat-root .milxdy-chat-card,
  html[data-milxdy-visual-app-shadows="false"] #milxdy-miladychan-root .milxdy-chan-card,
  html[data-milxdy-visual-app-shadows="false"] #beetol-hunter-root .beetol-panel,
  html[data-milxdy-visual-app-shadows="false"] #beetol-hunter-root .beetol-tab,
  html[data-milxdy-visual-app-shadows="false"] .miladymaxxer-panel {
    box-shadow: none !important;
    filter: none !important;
  }

  html[data-milxdy-reskin-profile="max"] [data-testid="primaryColumn"],
  html[data-milxdy-reskin-profile="max"] [data-testid="sidebarColumn"],
  html[data-milxdy-reskin-profile="max"] [data-testid="cellInnerDiv"],
  html[data-milxdy-reskin-profile="max"] [data-testid="cellInnerDiv"] > div,
  html[data-milxdy-reskin-profile="max"] article,
  html[data-milxdy-reskin-profile="max"] header[role="banner"],
  html[data-milxdy-reskin-profile="max"] header[role="banner"] nav,
  html[data-milxdy-reskin-profile="max"] header[role="banner"] nav a,
  html[data-milxdy-reskin-profile="max"] [role="button"],
  html[data-milxdy-reskin-profile="max"] button {
    transition-property: background-color, color, opacity, filter, transform, box-shadow, border-color !important;
  }

  @media (prefers-reduced-motion: reduce) {
    html[data-milxdy-reskin-profile] *,
    html[data-milxdy-reskin-profile] *::before,
    html[data-milxdy-reskin-profile] *::after {
      animation-duration: 0.001ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.001ms !important;
      scroll-behavior: auto !important;
    }
  }
`;
  function injectReskinStyles() {
    if (document.getElementById(RESKIN_STYLE_ID)) return;
    const style = document.createElement("style");
    style.id = RESKIN_STYLE_ID;
    style.textContent = RESKIN_CSS.replaceAll("__MILXDY_FONT_BASE__", chrome.runtime.getURL("remilia-fonts/"));
    document.documentElement.appendChild(style);
  }

  // src/shared/rootVisualState.ts
  var SETTINGS_THEME_KEY = "milxdy.settings.theme";
  var DIAGNOSTICS_ENABLED_KEY2 = "milxdy.diagnostics.enabled";
  var ROOT_VISUAL_DIAGNOSTICS_KEY = "milxdy.diagnostics.rootVisualState";
  var rootVisualDiagnostics = {
    datasetWrites: 0,
    datasetNoops: 0,
    styleWrites: 0,
    styleNoops: 0,
    profileApplications: 0,
    profileNoops: 0,
    themeApplications: 0,
    themeNoops: 0,
    updatedAt: 0
  };
  var lastReskinSignature = null;
  var diagnosticsWriteTimer2 = null;
  var diagnosticsEnabled = false;
  async function setupRootVisualState() {
    resetRootVisualDiagnostics();
    initializeRootDiagnosticsGate();
    injectReskinStyles();
    applyReskinProfile(DEFAULT_RESKIN_PROFILE, DEFAULT_VISUAL_THEME);
    const stored = await chrome.storage.local.get({
      [RESKIN_PROFILE_KEY]: DEFAULT_RESKIN_PROFILE,
      [VISUAL_THEME_KEY]: DEFAULT_VISUAL_THEME,
      [SETTINGS_THEME_KEY]: "system"
    });
    setupXThemeDetection(stored[SETTINGS_THEME_KEY]);
    applyReskinProfile(stored[RESKIN_PROFILE_KEY], stored[VISUAL_THEME_KEY]);
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area === "local" && (changes[RESKIN_PROFILE_KEY] || changes[VISUAL_THEME_KEY])) {
        void chrome.storage.local.get({
          [RESKIN_PROFILE_KEY]: DEFAULT_RESKIN_PROFILE,
          [VISUAL_THEME_KEY]: DEFAULT_VISUAL_THEME
        }).then((next) => applyReskinProfile(next[RESKIN_PROFILE_KEY], next[VISUAL_THEME_KEY]));
      }
    });
  }
  function applyReskinProfile(profileValue, visualValue) {
    const profile = normalizeReskinProfile(profileValue);
    const theme = normalizeVisualTheme(visualValue, profile);
    const root = document.documentElement;
    const signature = visualThemeSignature(theme);
    if (signature === lastReskinSignature) {
      rootVisualDiagnostics.profileNoops += 1;
      rootVisualDiagnostics.updatedAt = Date.now();
      scheduleRootVisualDiagnosticsWrite();
      return;
    }
    lastReskinSignature = signature;
    rootVisualDiagnostics.profileApplications += 1;
    setDatasetValue(root, "milxdyReskinProfile", theme.profile);
    setDatasetValue(root, "milxdyVisualBackgroundFade", String(theme.backgroundFade));
    setDatasetValue(root, "milxdyVisualSquareMedia", String(theme.squareMedia));
    setDatasetValue(root, "milxdyVisualPfpShape", theme.pfpShape);
    setDatasetValue(root, "milxdyVisualPfpFeed", String(theme.pfpFeed));
    setDatasetValue(root, "milxdyVisualPfpNotifications", String(theme.pfpNotifications));
    setDatasetValue(root, "milxdyVisualPfpChat", String(theme.pfpChat));
    setDatasetValue(root, "milxdyVisualQuoteMediaGap", String(theme.quoteMediaGap));
    setDatasetValue(root, "milxdyVisualAppWindowStyle", theme.appWindowStyle);
    setDatasetValue(root, "milxdyVisualAppShadows", String(theme.appShadows));
    setDatasetValue(root, "milxdyVisualMaxMediaHeight", String(theme.maxMediaHeight));
    setDatasetValue(root, "milxdyVisualPostButton", theme.postButtonClickly ? "clickly" : "flat");
    setDatasetValue(root, "milxdyVisualPostSound", String(theme.postSound));
    setDatasetValue(root, "milxdyVisualSidebarBevel", String(theme.sidebarBevel));
    setDatasetValue(root, "milxdyVisualSidebarSound", String(theme.sidebarSound));
    setDatasetValue(root, "milxdyVisualNewPostsPill", String(theme.newPostsPill));
    setDatasetValue(root, "milxdyVisualNewPostsSound", String(theme.newPostsSound));
    setDatasetValue(root, "milxdyVisualNotificationUnreadTint", String(theme.notificationUnreadTint));
    setDatasetValue(root, "milxdyVisualRemistatsBox", String(theme.remistatsBox));
    setDatasetValue(root, "milxdyVisualIncomingPokeGold", String(theme.incomingPokeGold));
    setDatasetValue(root, "milxdyVisualPokePlacement", theme.pokePlacement);
    setDatasetValue(root, "milxdyVisualReminetChatOverlay", String(theme.reminetChatOverlay));
    setDatasetValue(root, "milxdyVisualMiladyOnly", String(theme.miladyOnly));
    setDatasetValue(root, "milxdyVisualDisableMaxxer", String(theme.disableMaxxer));
    setDatasetValue(root, "milxdyVisualDisableSelfTracking", String(theme.disableSelfTracking));
    setDatasetValue(root, "milxdyVisualMaxxerIntensity", theme.maxxerIntensity);
    setDatasetValue(root, "milxdyVisualMaxxerSeparators", theme.maxxerSeparators);
    setDatasetValue(root, "milxdyVisualMaxxerShimmer", String(theme.maxxerShimmer));
    setDatasetValue(root, "milxdyVisualTweetPngBorderPalette", theme.tweetPngBorderPalette);
    setStyleValue(root, "--milxdy-font-tweet", tweetFontStack(theme.tweetFont));
    setStyleValue(root, "--milxdy-font-ui", uiFontStack(theme.uiFont));
    setStyleValue(root, "--milxdy-font-mono", '"Milxdy Remilia Menlo", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace');
    setStyleValue(root, "--milxdy-max-media-height", theme.maxMediaHeight > 0 ? `${theme.maxMediaHeight}px` : "none");
  }
  function visualThemeSignature(theme) {
    return JSON.stringify(theme);
  }
  function resetRootVisualDiagnostics() {
    rootVisualDiagnostics.datasetWrites = 0;
    rootVisualDiagnostics.datasetNoops = 0;
    rootVisualDiagnostics.styleWrites = 0;
    rootVisualDiagnostics.styleNoops = 0;
    rootVisualDiagnostics.profileApplications = 0;
    rootVisualDiagnostics.profileNoops = 0;
    rootVisualDiagnostics.themeApplications = 0;
    rootVisualDiagnostics.themeNoops = 0;
    rootVisualDiagnostics.updatedAt = Date.now();
    diagnosticsEnabled = false;
    lastReskinSignature = null;
    if (diagnosticsWriteTimer2 !== null) {
      window.clearTimeout(diagnosticsWriteTimer2);
      diagnosticsWriteTimer2 = null;
    }
  }
  function initializeRootDiagnosticsGate() {
    void chrome.storage.local.get({ [DIAGNOSTICS_ENABLED_KEY2]: false }).then((stored) => {
      diagnosticsEnabled = stored?.[DIAGNOSTICS_ENABLED_KEY2] === true;
      if (diagnosticsEnabled) scheduleRootVisualDiagnosticsWrite();
    }).catch(() => void 0);
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area !== "local" || !changes[DIAGNOSTICS_ENABLED_KEY2]) return;
      diagnosticsEnabled = changes[DIAGNOSTICS_ENABLED_KEY2].newValue === true;
      if (diagnosticsEnabled) scheduleRootVisualDiagnosticsWrite();
    });
  }
  function scheduleRootVisualDiagnosticsWrite() {
    rootVisualDiagnostics.updatedAt = Date.now();
    if (!diagnosticsEnabled || diagnosticsWriteTimer2 !== null) return;
    diagnosticsWriteTimer2 = window.setTimeout(() => {
      diagnosticsWriteTimer2 = null;
      if (!diagnosticsEnabled) return;
      void chrome.storage.local.set({ [ROOT_VISUAL_DIAGNOSTICS_KEY]: { ...rootVisualDiagnostics } }).catch(() => void 0);
    }, 1e3);
  }
  function setDatasetValue(element, key, value) {
    if (element.dataset[key] === value) {
      rootVisualDiagnostics.datasetNoops += 1;
      scheduleRootVisualDiagnosticsWrite();
      return;
    }
    element.dataset[key] = value;
    rootVisualDiagnostics.datasetWrites += 1;
    scheduleRootVisualDiagnosticsWrite();
  }
  function setupXThemeDetection(initialSettingsTheme) {
    let queued = false;
    let lastAppliedTheme = null;
    let lastSettingsTheme = null;
    let settingsTheme = normalizeSettingsTheme(initialSettingsTheme);
    const update = () => {
      const root = document.documentElement;
      const detectedTheme = detectXTheme();
      const theme = resolveEffectiveXTheme(settingsTheme, detectedTheme);
      if (settingsTheme === lastSettingsTheme && theme === lastAppliedTheme) {
        applySidebarThemeOverride(theme, false);
        rootVisualDiagnostics.themeNoops += 1;
        scheduleRootVisualDiagnosticsWrite();
        return;
      }
      setDatasetValue(root, "milxdySettingsTheme", settingsTheme);
      setDatasetValue(root, "milxdyXTheme", theme);
      applyNativeThemeHints(settingsTheme);
      applySidebarThemeOverride(theme, theme !== lastAppliedTheme);
      lastSettingsTheme = settingsTheme;
      lastAppliedTheme = theme;
      rootVisualDiagnostics.themeApplications += 1;
      scheduleRootVisualDiagnosticsWrite();
    };
    const scheduleUpdate = () => {
      if (queued) return;
      queued = true;
      window.requestAnimationFrame(() => {
        queued = false;
        update();
      });
    };
    update();
    window.matchMedia?.("(prefers-color-scheme: dark)").addEventListener("change", scheduleUpdate);
    const observer2 = new MutationObserver(scheduleUpdate);
    observer2.observe(document.documentElement, { attributes: true, attributeFilter: ["style", "class", "data-color-mode", "data-theme"] });
    if (document.body) observer2.observe(document.body, { attributes: true, attributeFilter: ["class", "style", "data-color-mode", "data-theme"] });
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area !== "local" || !changes[SETTINGS_THEME_KEY]) return;
      settingsTheme = normalizeSettingsTheme(changes[SETTINGS_THEME_KEY].newValue);
      scheduleUpdate();
    });
    window.setTimeout(scheduleUpdate, 250);
    window.setTimeout(scheduleUpdate, 1e3);
  }
  function normalizeSettingsTheme(value) {
    return value === "light" || value === "dark" || value === "system" ? value : "system";
  }
  function resolveEffectiveXTheme(settingsTheme, detectedTheme) {
    if (settingsTheme === "light" || settingsTheme === "dark") return settingsTheme;
    return detectedTheme;
  }
  function applyNativeThemeHints(settingsTheme) {
    const scheme = settingsTheme === "system" ? "" : settingsTheme;
    setStyleValue(document.documentElement, "color-scheme", scheme);
    if (document.body) setStyleValue(document.body, "color-scheme", scheme);
  }
  function setStyleValue(element, property, value) {
    const current = element.style.getPropertyValue(property);
    if (value) {
      if (current === value) {
        rootVisualDiagnostics.styleNoops += 1;
        scheduleRootVisualDiagnosticsWrite();
        return;
      }
      element.style.setProperty(property, value);
      rootVisualDiagnostics.styleWrites += 1;
      scheduleRootVisualDiagnosticsWrite();
      return;
    }
    if (!current) {
      rootVisualDiagnostics.styleNoops += 1;
      scheduleRootVisualDiagnosticsWrite();
      return;
    }
    element.style.removeProperty(property);
    rootVisualDiagnostics.styleWrites += 1;
    scheduleRootVisualDiagnosticsWrite();
  }
  function findXBackgroundColor() {
    const inlineCandidates = [
      document.documentElement.style.backgroundColor,
      document.body?.style.backgroundColor,
      document.documentElement.getAttribute("style")?.match(/background-color:\s*([^;]+)/i)?.[1],
      document.body?.getAttribute("style")?.match(/background-color:\s*([^;]+)/i)?.[1]
    ];
    for (const color of inlineCandidates) {
      if (isUsableThemeColor(color)) return color.trim();
    }
    const computedCandidates = [
      document.querySelector('[data-testid="primaryColumn"]'),
      document.querySelector('main[role="main"]'),
      document.body,
      document.documentElement
    ];
    for (const element of computedCandidates) {
      if (!element) continue;
      const color = getComputedStyle(element).backgroundColor;
      if (isUsableThemeColor(color)) return color.trim();
    }
    return null;
  }
  function detectXTheme() {
    const stored = detectStoredXTheme();
    if (stored) return stored;
    const backgroundColor = findXBackgroundColor();
    if (!backgroundColor) return "light";
    const match = backgroundColor.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/i);
    if (!match) return "light";
    const [, red, green, blue] = match.map(Number);
    const luminance = 0.2126 * red + 0.7152 * green + 0.0722 * blue;
    if (luminance <= 8) return "dark";
    if (luminance <= 48) return "dim";
    return "light";
  }
  function detectStoredXTheme() {
    for (const key of ["theme", "colorScheme", "backgroundColor"]) {
      const theme = normalizeStoredThemeValue(localStorage.getItem(key));
      if (theme) return theme;
    }
    const settings = parseJsonObject(localStorage.getItem("rweb.settings"));
    for (const key of ["theme", "colorScheme", "colorMode", "backgroundColor", "background_color"]) {
      const theme = normalizeStoredThemeValue(settings?.[key]);
      if (theme) return theme;
    }
    return null;
  }
  function normalizeStoredThemeValue(value) {
    if (typeof value !== "string") return null;
    const normalized = value.trim().toLowerCase();
    if (normalized === "light" || normalized === "lights out") return "light";
    if (normalized === "dim") return "dim";
    if (normalized === "dark" || normalized === "lights_out" || normalized === "black") return "dark";
    return null;
  }
  function isUsableThemeColor(color) {
    if (!color) return false;
    const normalized = color.trim().toLowerCase();
    return Boolean(normalized && normalized !== "transparent" && normalized !== "rgba(0, 0, 0, 0)");
  }
  function applySidebarThemeOverride(theme, force = false) {
    const header = document.querySelector('header[role="banner"]');
    if (!header) return;
    const dark = theme === "dark" || theme === "dim";
    const color = dark ? "#f4ffe8" : "";
    if (!force && header.dataset.milxdySidebarThemeOverride === theme) {
      applyComposeButtonIconOverride(header);
      return;
    }
    header.dataset.milxdySidebarThemeOverride = theme;
    const elements = header.querySelectorAll(
      'nav a, nav a *, [data-testid^="AppTabBar_"], [data-testid^="AppTabBar_"] *, svg, svg *'
    );
    for (const element of elements) {
      if (dark) {
        if (element.style.getPropertyValue("color") !== color) {
          element.style.setProperty("color", color, "important");
        }
        if (element instanceof SVGElement) {
          if (element.style.getPropertyValue("fill") !== "currentColor") {
            element.style.setProperty("fill", "currentColor", "important");
          }
          if (element.style.getPropertyValue("stroke") !== "currentColor") {
            element.style.setProperty("stroke", "currentColor", "important");
          }
        }
      } else {
        element.style.removeProperty("color");
        if (element instanceof SVGElement) {
          element.style.removeProperty("fill");
          element.style.removeProperty("stroke");
        }
      }
    }
    applyComposeButtonIconOverride(header);
  }
  function applyComposeButtonIconOverride(root = document) {
    const selector = [
      '[data-testid="SideNav_NewTweet_Button"] svg',
      '[data-testid="SideNav_NewTweet_Button"] svg *',
      'a[href="/compose/post"] svg',
      'a[href="/compose/post"] svg *',
      '[data-testid="tweetButtonInline"] svg',
      '[data-testid="tweetButtonInline"] svg *',
      '[data-testid="tweetButton"] svg',
      '[data-testid="tweetButton"] svg *'
    ].join(", ");
    for (const element of Array.from(root.querySelectorAll(selector))) {
      element.style.setProperty("color", "#ffffff", "important");
      if (element instanceof SVGElement) {
        element.style.setProperty("fill", "currentColor", "important");
        element.style.setProperty("stroke", "currentColor", "important");
      }
    }
  }
  function tweetFontStack(value) {
    switch (value) {
      case "hei":
        return '"Milxdy Remilia Hei", TwitterChirp, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
      case "mincho":
        return '"Milxdy Remilia Mincho", Georgia, "Times New Roman", serif';
      case "menlo":
        return '"Milxdy Remilia Menlo", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';
      case "twitter":
      default:
        return 'TwitterChirp, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    }
  }
  function uiFontStack(value) {
    switch (value) {
      case "menlo":
        return '"Milxdy Remilia Menlo", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';
      case "system":
        return '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
      case "hei":
      default:
        return '"Milxdy Remilia Hei", "Milxdy Remilia Menlo", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';
    }
  }

  // src/content.ts
  var contentRuntime = createContentRuntime(FIRST_PARTY_APPS);
  void bootFeatures();
  async function bootFeatures() {
    await setupRootVisualState();
    setupMaxProfileBenchmark();
    await contentRuntime.boot();
  }
})();
