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
async function safeRuntimeMessage(message) {
  if (!hasExtensionRuntime()) return null;
  try {
    return await chrome.runtime.sendMessage(message);
  } catch (error) {
    if (!markExtensionInvalidated(error)) throw error;
    return null;
  }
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

// src/shared/overlayAppLayout.ts
var OVERLAY_APP_LAYOUTS_KEY = "milxdy.overlayApps.layouts.v1";
var GUIDE_ROOT_ID = "milxdy-overlay-app-guides";
var GUIDE_STYLE_ID = "milxdy-overlay-app-guides-style";
var VIEWPORT_MARGIN_PX = 8;
var HEADER_RECOVERY_PX = 48;
var RAIL_GAP_PX = 8;
var FALLBACK_RAIL_WIDTH_PX = 64;
var FALLBACK_RAIL_HEIGHT_PX = 420;
var SNAP_SHOW_PX = 24;
var SNAP_COMMIT_PX = 12;
var RAIL_SNAP_PX = 32;
var DEFAULT_Z = 2147483e3;
var STACK_Z_BASE = 2147483e3;
var STACK_Z_STEP = 20;
var loadPromise = null;
var storeCache = null;
var zCounter = DEFAULT_Z;
var stackOrder = [];
var stackRoots = /* @__PURE__ */ new Map();
function getViewportRect() {
  const visual = window.visualViewport;
  if (visual) {
    return {
      x: Math.floor(visual.offsetLeft),
      y: Math.floor(visual.offsetTop),
      width: Math.floor(visual.width),
      height: Math.floor(visual.height),
      scale: visual.scale
    };
  }
  return {
    x: 0,
    y: 0,
    width: Math.floor(window.innerWidth || document.documentElement.clientWidth || 1024),
    height: Math.floor(window.innerHeight || document.documentElement.clientHeight || 768)
  };
}
async function restoreOverlayAppLayout(options) {
  const store = await loadOverlayAppLayoutStore();
  const saved = normalizeLayoutRecord(store.apps[options.appId], options.appId);
  const viewport = getViewportRect();
  const legacy = options.legacy || {};
  const legacyWidth = finiteNumber(legacy.width);
  const legacyHeight = finiteNumber(legacy.height);
  const legacyTop = finiteNumber(legacy.topOffset);
  const base = saved || {
    appId: options.appId,
    ...defaultRectForApp({
      side: options.side,
      width: legacyWidth ?? options.defaultWidth,
      height: legacyHeight ?? options.defaultHeight,
      y: legacyTop ?? VIEWPORT_MARGIN_PX * 2,
      minWidth: options.minWidth,
      minHeight: options.minHeight,
      existingCount: Object.keys(store.apps).length
    }),
    railSide: options.side,
    viewport: viewportMeta(viewport),
    updatedAt: Date.now()
  };
  const rect = clampOverlayRectToSafeArea(base, options.minWidth, options.minHeight, options.side);
  const record = {
    ...base,
    ...rect,
    railSide: options.side,
    viewport: viewportMeta(viewport)
  };
  if (!saved) {
    store.apps[options.appId] = record;
    void saveOverlayAppLayoutStore(store);
  }
  return record;
}
async function saveOverlayAppLayout(options) {
  const store = await loadOverlayAppLayoutStore();
  const viewport = getViewportRect();
  const record = {
    appId: options.appId,
    x: Math.round(options.rect.x),
    y: Math.round(options.rect.y),
    width: Math.round(options.rect.width),
    height: Math.round(options.rect.height),
    z: nextOverlayAppZ(),
    snap: options.snap || { kind: "free" },
    viewport: viewportMeta(viewport),
    railSide: options.side,
    updatedAt: Date.now()
  };
  store.apps[options.appId] = record;
  await saveOverlayAppLayoutStore(store);
  return record;
}
function setOverlayAppStackOrder(order) {
  stackOrder = order.filter((id) => typeof id === "string");
  applyOverlayAppStackOrder();
}
function registerOverlayAppRoot(appId, root) {
  stackRoots.set(appId, root);
  root.dataset.milxdyOverlayAppId = appId;
  const z = zForOverlayApp(appId);
  if (z !== null) root.style.zIndex = String(z);
}
function bringOverlayAppToFront(root, appId) {
  if (appId) registerOverlayAppRoot(appId, root);
  const z = appId ? zForOverlayApp(appId) ?? nextOverlayAppZ() : nextOverlayAppZ();
  root.style.zIndex = String(z);
  return z;
}
function clampOverlayRectToSafeArea(rect, minWidth, minHeight, side, protectedZones = snapshotOverlayProtectedZones(side)) {
  const viewport = getViewportRect();
  const availableWidth = maxAvailableWidth(viewport, protectedZones, minWidth);
  const width = clampNumber(Math.round(rect.width), minWidth, availableWidth);
  const maxHeight = Math.max(minHeight, viewport.height - VIEWPORT_MARGIN_PX * 2);
  let height = clampNumber(Math.round(rect.height), minHeight, maxHeight);
  let candidate = shrinkRectForVerticalOverflow({
    x: Math.round(rect.x),
    y: Math.round(rect.y),
    width,
    height
  }, minHeight, viewport);
  candidate = clampRectToViewport(candidate, viewport);
  candidate = resolveProtectedZoneOverlap(candidate, protectedZones);
  candidate = shrinkRectForVerticalOverflow(candidate, minHeight, viewport);
  return clampRectToViewport(candidate, viewport);
}
function clampRectToViewport(rect, viewport = getViewportRect()) {
  const maxX = viewport.x + viewport.width - Math.min(rect.width, viewport.width - VIEWPORT_MARGIN_PX * 2) - VIEWPORT_MARGIN_PX;
  const maxY = viewport.y + viewport.height - HEADER_RECOVERY_PX;
  return {
    ...rect,
    x: clampNumber(rect.x, viewport.x + VIEWPORT_MARGIN_PX, Math.max(viewport.x + VIEWPORT_MARGIN_PX, maxX)),
    y: clampNumber(rect.y, viewport.y + VIEWPORT_MARGIN_PX, Math.max(viewport.y + VIEWPORT_MARGIN_PX, maxY))
  };
}
function resolveProtectedZoneOverlap(rect, zones) {
  let next = { ...rect };
  for (const zone of zones) {
    if (!zone.hard || !rectsOverlap(next, zone.rect)) continue;
    if (zone.kind === "milxdyRail") {
      next = resolveHardZoneOverlap(next, zone.rect);
    }
  }
  return next;
}
function shrinkRectForVerticalOverflow(rect, minHeight, viewport) {
  const topLimit = viewport.y + VIEWPORT_MARGIN_PX;
  const bottomLimit = viewport.y + viewport.height - VIEWPORT_MARGIN_PX;
  let next = { ...rect };
  if (next.y < topLimit && next.height > minHeight) {
    const shrink = Math.min(topLimit - next.y, next.height - minHeight);
    next = {
      ...next,
      y: topLimit,
      height: next.height - shrink
    };
  }
  const bottomOverflow = next.y + next.height - bottomLimit;
  if (bottomOverflow > 0 && next.height > minHeight) {
    next = {
      ...next,
      height: next.height - Math.min(bottomOverflow, next.height - minHeight)
    };
  }
  return next;
}
function snapRectToGuides(rect, zones, options = {}) {
  if (options.disabled) return { rect, guides: [] };
  const commitThreshold = options.commitThreshold ?? SNAP_COMMIT_PX;
  const showThreshold = options.showThreshold ?? SNAP_SHOW_PX;
  const viewport = getViewportRect();
  const lines = guideLinesFromZones(zones, viewport);
  const result = { rect: { ...rect }, guides: [] };
  const edges = {
    left: rect.x,
    right: rect.x + rect.width,
    centerX: rect.x + rect.width / 2,
    top: rect.y,
    bottom: rect.y + rect.height,
    centerY: rect.y + rect.height / 2
  };
  let bestX = null;
  let bestY = null;
  for (const line of lines) {
    const candidates = line.axis === "x" ? ["left", "right", "centerX"] : ["top", "bottom", "centerY"];
    for (const edge of candidates) {
      const delta = line.value - edges[edge];
      const abs = Math.abs(delta);
      const strongThreshold = line.kind === "milxdyRail" ? Math.max(showThreshold, RAIL_SNAP_PX) : showThreshold;
      if (abs > strongThreshold) continue;
      result.guides.push({ ...line, active: abs <= (line.kind === "milxdyRail" ? strongThreshold : commitThreshold) });
      if (abs > commitThreshold) continue;
      if (line.axis === "x" && (!bestX || abs < Math.abs(bestX.delta))) bestX = { line, edge, delta };
      if (line.axis === "y" && (!bestY || abs < Math.abs(bestY.delta))) bestY = { line, edge, delta };
    }
  }
  if (bestX) {
    result.rect.x += bestX.delta;
    result.snap = { kind: snapKind(bestX.line.kind), edge: bestX.edge, targetId: bestX.line.id };
  }
  if (bestY) {
    result.rect.y += bestY.delta;
    result.snap = { kind: snapKind(bestY.line.kind), edge: bestY.edge, targetId: bestY.line.id };
  }
  return result;
}
function snapshotOverlayProtectedZones(side, excludeAppId) {
  const zones = [];
  const railRect = measureMilxdyDockRect(side);
  if (railRect) {
    zones.push({
      id: "milxdyRail",
      kind: "milxdyRail",
      rect: railRect,
      hard: true,
      guideEdges: ["left", "right"]
    });
  } else {
    const viewport = getViewportRect();
    const height = Math.min(FALLBACK_RAIL_HEIGHT_PX, Math.max(120, viewport.height - 32));
    zones.push({
      id: "milxdyRailFallback",
      kind: "milxdyRail",
      rect: side === "left" ? { x: 8, y: 16, width: FALLBACK_RAIL_WIDTH_PX, height } : { x: viewport.x + viewport.width - 8 - FALLBACK_RAIL_WIDTH_PX, y: 16, width: FALLBACK_RAIL_WIDTH_PX, height },
      hard: true,
      guideEdges: ["left", "right"]
    });
  }
  zones.push(...detectHostRailZones());
  zones.push(...snapshotOpenAppGuideZones(excludeAppId));
  return zones;
}
function renderOverlayGuideLines(guides, forbiddenZones = []) {
  injectGuideStyles();
  const root = ensureGuideRoot();
  root.textContent = "";
  for (const zone of forbiddenZones.filter((zone2) => zone2.hard)) {
    const shade = document.createElement("div");
    shade.className = "milxdy-overlay-app-guide-forbidden";
    shade.style.left = `${zone.rect.x}px`;
    shade.style.top = `${zone.rect.y}px`;
    shade.style.width = `${zone.rect.width}px`;
    shade.style.height = `${zone.rect.height}px`;
    root.append(shade);
  }
  const unique = /* @__PURE__ */ new Map();
  for (const guide of guides) unique.set(`${guide.axis}:${Math.round(guide.value)}:${guide.kind}:${guide.active}`, guide);
  for (const guide of unique.values()) {
    const line = document.createElement("div");
    line.className = `milxdy-overlay-app-guide-line ${guide.active ? "is-active" : "is-passive"}`;
    line.dataset.axis = guide.axis;
    if (guide.axis === "x") line.style.left = `${Math.round(guide.value)}px`;
    else line.style.top = `${Math.round(guide.value)}px`;
    root.append(line);
  }
}
function clearOverlayGuideLines() {
  document.getElementById(GUIDE_ROOT_ID)?.remove();
}
function defaultRectForApp(options) {
  const viewport = getViewportRect();
  const width = clampNumber(options.width, options.minWidth, Math.max(options.minWidth, viewport.width - VIEWPORT_MARGIN_PX * 2));
  const height = clampNumber(options.height, options.minHeight, Math.max(options.minHeight, viewport.height - 24));
  const stagger = Math.min(96, options.existingCount * 24);
  const zones = snapshotOverlayProtectedZones(options.side);
  const rail = zones.find((zone) => zone.kind === "milxdyRail" && zone.hard);
  const x = options.side === "left" && rail ? rail.rect.x + rail.rect.width + RAIL_GAP_PX + stagger : options.side === "right" && rail ? rail.rect.x - width - RAIL_GAP_PX - stagger : options.side === "left" ? VIEWPORT_MARGIN_PX + stagger : viewport.x + viewport.width - width - VIEWPORT_MARGIN_PX - stagger;
  return clampOverlayRectToSafeArea({ x, y: options.y + stagger, width, height }, options.minWidth, options.minHeight, options.side, zones);
}
async function loadOverlayAppLayoutStore() {
  if (storeCache) return storeCache;
  if (loadPromise) return loadPromise;
  loadPromise = chrome.storage.local.get({ [OVERLAY_APP_LAYOUTS_KEY]: { version: 1, apps: {} } }).then((stored) => {
    storeCache = normalizeStore(stored[OVERLAY_APP_LAYOUTS_KEY]);
    return storeCache;
  }).catch(() => {
    storeCache = { version: 1, apps: {} };
    return storeCache;
  });
  return loadPromise;
}
async function saveOverlayAppLayoutStore(store) {
  storeCache = store;
  loadPromise = Promise.resolve(store);
  await chrome.storage.local.set({ [OVERLAY_APP_LAYOUTS_KEY]: store });
}
function normalizeStore(value) {
  const input = value && typeof value === "object" ? value : {};
  const apps = {};
  if (input.apps && typeof input.apps === "object") {
    for (const [appId, record] of Object.entries(input.apps)) {
      const normalized = normalizeLayoutRecord(record, appId);
      if (normalized) apps[appId] = normalized;
    }
  }
  return { version: 1, apps };
}
function normalizeLayoutRecord(value, appId) {
  if (!value || typeof value !== "object") return null;
  const record = value;
  const x = finiteNumber(record.x);
  const y = finiteNumber(record.y);
  const width = finiteNumber(record.width);
  const height = finiteNumber(record.height);
  if (x === null || y === null || width === null || height === null || width < 80 || height < 80) return null;
  const viewport = record.viewport && typeof record.viewport === "object" ? record.viewport : {};
  const viewportWidth = finiteNumber(viewport.width) ?? getViewportRect().width;
  const viewportHeight = finiteNumber(viewport.height) ?? getViewportRect().height;
  return {
    appId,
    x,
    y,
    width,
    height,
    z: finiteNumber(record.z) ?? void 0,
    snap: normalizeSnap(record.snap),
    viewport: {
      width: viewportWidth,
      height: viewportHeight,
      scale: finiteNumber(viewport.scale) ?? void 0
    },
    railSide: record.railSide === "left" ? "left" : "right",
    updatedAt: finiteNumber(record.updatedAt) ?? Date.now()
  };
}
function normalizeSnap(value) {
  if (!value || typeof value !== "object") return void 0;
  const record = value;
  const kind = record.kind;
  if (kind !== "free" && kind !== "milxdyRail" && kind !== "hostRail" && kind !== "viewport" && kind !== "app") return void 0;
  return {
    kind,
    edge: typeof record.edge === "string" ? record.edge : void 0,
    targetId: typeof record.targetId === "string" ? record.targetId : void 0
  };
}
function viewportMeta(viewport) {
  return { width: viewport.width, height: viewport.height, scale: viewport.scale };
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
function maxAvailableWidth(viewport, zones, minWidth) {
  const rail = zones.find((zone) => zone.kind === "milxdyRail" && zone.hard);
  if (!rail) return Math.max(minWidth, viewport.width - VIEWPORT_MARGIN_PX * 2);
  const leftSpace = Math.max(0, rail.rect.x - viewport.x - RAIL_GAP_PX - VIEWPORT_MARGIN_PX);
  const rightSpace = Math.max(0, viewport.x + viewport.width - (rail.rect.x + rail.rect.width) - RAIL_GAP_PX - VIEWPORT_MARGIN_PX);
  return Math.max(minWidth, Math.floor(Math.max(leftSpace, rightSpace)));
}
function measureMilxdyDockRect(side) {
  const root = document.getElementById("milxdy-overlay-dock-root");
  if (!root) return null;
  const parts = Array.from(root.querySelectorAll(".milxdy-overlay-dock-rail, .milxdy-overlay-dock-settings")).map((element) => rectFromElement(element)).filter((rect) => Boolean(rect));
  if (!parts.length) return rectFromElement(root);
  return unionRects(parts, side);
}
function unionRects(rects, side) {
  const left = Math.min(...rects.map((rect2) => rect2.x));
  const top = Math.min(...rects.map((rect2) => rect2.y));
  const right = Math.max(...rects.map((rect2) => rect2.x + rect2.width));
  const bottom = Math.max(...rects.map((rect2) => rect2.y + rect2.height));
  const rect = {
    x: Math.round(left),
    y: Math.round(top),
    width: Math.round(right - left),
    height: Math.round(bottom - top)
  };
  if (rects.length > 1) return rect;
  const rail = rects[0];
  return side === "left" ? { ...rail, width: Math.max(rail.width, rect.width) } : { ...rail, x: Math.min(rail.x, rect.x), width: Math.max(rail.width, rect.width) };
}
function guideLinesFromZones(zones, viewport) {
  const lines = [
    { id: "viewportLeft", axis: "x", value: viewport.x + VIEWPORT_MARGIN_PX, kind: "viewport" },
    { id: "viewportRight", axis: "x", value: viewport.x + viewport.width - VIEWPORT_MARGIN_PX, kind: "viewport" },
    { id: "viewportTop", axis: "y", value: viewport.y + VIEWPORT_MARGIN_PX, kind: "viewport" },
    { id: "viewportBottom", axis: "y", value: viewport.y + viewport.height - VIEWPORT_MARGIN_PX, kind: "viewport" }
  ];
  for (const zone of zones) {
    if (zone.kind === "milxdyRail") {
      lines.push(
        { id: `${zone.id}:safeLeft`, axis: "x", value: zone.rect.x - RAIL_GAP_PX, kind: zone.kind },
        { id: `${zone.id}:safeRight`, axis: "x", value: zone.rect.x + zone.rect.width + RAIL_GAP_PX, kind: zone.kind }
      );
      continue;
    }
    for (const edge of zone.guideEdges) {
      const value = edge === "left" ? zone.rect.x : edge === "right" ? zone.rect.x + zone.rect.width : edge === "top" ? zone.rect.y : edge === "bottom" ? zone.rect.y + zone.rect.height : edge === "centerX" ? zone.rect.x + zone.rect.width / 2 : zone.rect.y + zone.rect.height / 2;
      lines.push({
        id: `${zone.id}:${edge}`,
        axis: edge === "top" || edge === "bottom" || edge === "centerY" ? "y" : "x",
        value,
        kind: zone.kind
      });
    }
  }
  return lines;
}
function detectHostRailZones() {
  const viewport = getViewportRect();
  const candidates = /* @__PURE__ */ new Set();
  for (const selector of [
    'header[role="banner"]',
    'aside[role="complementary"]',
    '[data-testid="sidebarColumn"]',
    '[data-testid="SideNav_AccountSwitcher_Button"]',
    '[data-testid="AppTabBar_Home_Link"]',
    '[data-testid="primaryColumn"]'
  ]) {
    for (const element of Array.from(document.querySelectorAll(selector))) {
      candidates.add(railCandidateRoot(element));
    }
  }
  let leftRail = null;
  let rightRail = null;
  for (const element of candidates) {
    const rect = clippedRectToViewport(rectFromElement(element), viewport);
    if (!rect || !looksLikeHostRail(rect, viewport)) continue;
    const centerX = rect.x + rect.width / 2;
    const nearLeft = rect.x <= viewport.x + 96 || centerX < viewport.x + viewport.width * 0.34;
    const nearRight = rect.x >= viewport.x + viewport.width * 0.56 || centerX > viewport.x + viewport.width * 0.66;
    if (nearLeft) leftRail = betterRailRect(leftRail, rect, "left", viewport);
    else if (nearRight) rightRail = betterRailRect(rightRail, rect, "right", viewport);
  }
  const zones = [];
  if (leftRail) zones.push({ id: "hostLeftRail", kind: "hostLeftRail", rect: leftRail, hard: false, guideEdges: ["left", "right", "centerX"] });
  if (rightRail) zones.push({ id: "hostRightRail", kind: "hostRightRail", rect: rightRail, hard: false, guideEdges: ["left", "right", "centerX"] });
  zones.push(...detectHostBackgroundRailZones(viewport, zones));
  return zones;
}
function snapshotOpenAppGuideZones(excludeAppId) {
  const viewport = getViewportRect();
  const zones = [];
  for (const [appId, root] of Array.from(stackRoots.entries())) {
    if (appId === excludeAppId || !root.isConnected) continue;
    const rect = clippedRectToViewport(rectFromElement(root), viewport);
    if (!rect || rect.width < 48 || rect.height < 48) continue;
    zones.push({
      id: `app:${appId}`,
      kind: "app",
      rect,
      hard: false,
      guideEdges: ["left", "right", "top", "bottom"]
    });
  }
  return zones;
}
function detectHostBackgroundRailZones(viewport, existing) {
  const primary = clippedRectToViewport(rectFromElement(document.querySelector('[data-testid="primaryColumn"]')), viewport);
  const sidebar = clippedRectToViewport(rectFromElement(document.querySelector('[data-testid="sidebarColumn"]')), viewport);
  if (!primary && !sidebar) return [];
  const zones = [];
  const greenLayer = findHostGreenBackgroundLayer(viewport, primary, sidebar);
  if (greenLayer && sidebar) {
    const left = Math.max(primary ? primary.x + primary.width : sidebar.x, greenLayer.x);
    const right = greenLayer.x + greenLayer.width;
    if (right - left >= 64 && !hasSimilarZone(existing, left, right)) {
      zones.push({
        id: "hostRightRailBackground",
        kind: "hostRightRail",
        rect: { x: left, y: greenLayer.y, width: right - left, height: greenLayer.height },
        hard: false,
        guideEdges: ["left", "right", "centerX"]
      });
    }
  }
  if (greenLayer && primary) {
    const left = greenLayer.x;
    const right = primary.x;
    if (right - left >= 64 && !hasSimilarZone(existing, left, right)) {
      zones.push({
        id: "hostLeftRailBackground",
        kind: "hostLeftRail",
        rect: { x: left, y: greenLayer.y, width: right - left, height: greenLayer.height },
        hard: false,
        guideEdges: ["left", "right", "centerX"]
      });
    }
  }
  return zones;
}
function findHostGreenBackgroundLayer(viewport, primary, sidebar) {
  const roots = Array.from(document.querySelectorAll('main, main *, [role="main"], [role="main"] *'));
  let best = null;
  let bestScore = -Infinity;
  for (const element of roots) {
    const style = getComputedStyle(element);
    if (!hasGreenishBackground(style)) continue;
    const rect = clippedRectToViewport(rectFromElement(element), viewport);
    if (!rect || rect.height < viewport.height * 0.36 || rect.width < 160) continue;
    if (rect.width > viewport.width * 0.82) continue;
    if (primary && !rectContainsHorizontal(rect, primary, 12)) continue;
    if (sidebar && !rectContainsHorizontal(rect, sidebar, 12)) continue;
    const rightEdgeBonus = sidebar ? Math.max(0, rect.x + rect.width - (sidebar.x + sidebar.width)) : 0;
    const score = rect.height * 2 + rightEdgeBonus - rect.width * 0.08;
    if (score > bestScore) {
      best = rect;
      bestScore = score;
    }
  }
  return best;
}
function hasGreenishBackground(style) {
  return isGreenishCssColor(style.backgroundColor) || isGreenishCssColor(style.backgroundImage);
}
function isGreenishCssColor(value) {
  const text = String(value);
  for (const match of text.matchAll(/rgba?\(\s*(\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\s*\)/g)) {
    const red = Number(match[1]);
    const green = Number(match[2]);
    const blue = Number(match[3]);
    const alpha = match[4] == null ? 1 : Number(match[4]);
    if (alpha > 0.08 && green >= red + 8 && green >= blue + 8 && green > 120) return true;
  }
  for (const match of text.matchAll(/color\(srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.]+))?\s*\)/g)) {
    const red = Number(match[1]);
    const green = Number(match[2]);
    const blue = Number(match[3]);
    const alpha = match[4] == null ? 1 : Number(match[4]);
    if (alpha > 0.08 && green >= red + 0.03 && green >= blue + 0.03 && green > 0.47) return true;
  }
  return false;
}
function rectContainsHorizontal(container, child, tolerance) {
  return container.x <= child.x + tolerance && container.x + container.width >= child.x + child.width - tolerance;
}
function hasSimilarZone(zones, left, right) {
  return zones.some((zone) => Math.abs(zone.rect.x - left) <= 12 && Math.abs(zone.rect.x + zone.rect.width - right) <= 12);
}
function railCandidateRoot(element) {
  const navRoot = element.closest('header[role="banner"], aside[role="complementary"], [data-testid="sidebarColumn"], [data-testid="primaryColumn"]');
  return navRoot || element;
}
function looksLikeHostRail(rect, viewport) {
  if (rect.height < viewport.height * 0.36) return false;
  if (rect.width < 64) return false;
  if (rect.width > Math.min(540, viewport.width * 0.48)) return false;
  return true;
}
function betterRailRect(current, next, side, viewport) {
  if (!current) return next;
  const currentScore = railRectScore(current, side, viewport);
  const nextScore = railRectScore(next, side, viewport);
  return nextScore > currentScore ? next : current;
}
function railRectScore(rect, side, viewport) {
  const edgeDistance = side === "left" ? Math.abs(rect.x - viewport.x) : Math.abs(viewport.x + viewport.width - (rect.x + rect.width));
  return rect.height * 3 + rect.width - edgeDistance * 2;
}
function clippedRectToViewport(rect, viewport) {
  if (!rect) return null;
  const left = Math.max(rect.x, viewport.x);
  const top = Math.max(rect.y, viewport.y);
  const right = Math.min(rect.x + rect.width, viewport.x + viewport.width);
  const bottom = Math.min(rect.y + rect.height, viewport.y + viewport.height);
  if (right <= left || bottom <= top) return null;
  return {
    x: Math.round(left),
    y: Math.round(top),
    width: Math.round(right - left),
    height: Math.round(bottom - top)
  };
}
function resolveHardZoneOverlap(rect, zone) {
  const candidates = [
    { ...rect, x: zone.x - rect.width - RAIL_GAP_PX },
    { ...rect, x: zone.x + zone.width + RAIL_GAP_PX },
    { ...rect, y: zone.y - rect.height - RAIL_GAP_PX },
    { ...rect, y: zone.y + zone.height + RAIL_GAP_PX }
  ];
  const viewport = getViewportRect();
  const viable = candidates.map((candidate) => clampRectToViewport(candidate, viewport)).filter((candidate) => !rectsOverlap(candidate, zone));
  const pool = viable.length ? viable : candidates.map((candidate) => clampRectToViewport(candidate, viewport));
  return pool.sort((a, b) => rectDistance(a, rect) - rectDistance(b, rect))[0] || rect;
}
function rectDistance(a, b) {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}
function ensureGuideRoot() {
  let root = document.getElementById(GUIDE_ROOT_ID);
  if (!root) {
    root = document.createElement("div");
    root.id = GUIDE_ROOT_ID;
    document.documentElement.append(root);
  }
  return root;
}
function injectGuideStyles() {
  if (document.getElementById(GUIDE_STYLE_ID)) return;
  const style = document.createElement("style");
  style.id = GUIDE_STYLE_ID;
  style.textContent = `
    #${GUIDE_ROOT_ID} {
      position: fixed;
      inset: 0;
      z-index: 2147483647;
      pointer-events: none;
      contain: strict;
    }
    .milxdy-overlay-app-guide-line {
      position: fixed;
      background: rgba(255, 255, 255, 0.62);
      pointer-events: none;
    }
    .milxdy-overlay-app-guide-line[data-axis="x"] {
      top: 0;
      bottom: 0;
      width: 1px;
    }
    .milxdy-overlay-app-guide-line[data-axis="y"] {
      left: 0;
      right: 0;
      height: 1px;
    }
    .milxdy-overlay-app-guide-line.is-active {
      background: #ff4b4b;
      box-shadow: 0 0 0 1px rgba(255, 75, 75, 0.28);
    }
    .milxdy-overlay-app-guide-forbidden {
      position: fixed;
      background: rgba(255, 75, 75, 0.16);
      outline: 1px solid rgba(255, 75, 75, 0.72);
    }
    html[data-milxdy-x-theme="light"] .milxdy-overlay-app-guide-line.is-passive,
    html[data-milxdy-settings-theme="light"] .milxdy-overlay-app-guide-line.is-passive {
      background: rgba(20, 24, 36, 0.45);
    }
  `;
  document.documentElement.append(style);
}
function rectFromElement(element) {
  if (!element?.isConnected) return null;
  const rect = element.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0 || rect.bottom < 0 || rect.right < 0 || rect.left > window.innerWidth || rect.top > window.innerHeight) return null;
  return {
    x: Math.round(rect.left),
    y: Math.round(rect.top),
    width: Math.round(rect.width),
    height: Math.round(rect.height)
  };
}
function rectsOverlap(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}
function snapKind(kind) {
  if (kind === "milxdyRail") return "milxdyRail";
  if (kind === "hostLeftRail" || kind === "hostRightRail") return "hostRail";
  if (kind === "viewport") return "viewport";
  return "app";
}
function finiteNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}
function clampNumber(value, min, max) {
  return Math.max(min, Math.min(max, Math.round(value)));
}
function nextOverlayAppZ() {
  zCounter += 1;
  return zCounter;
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
  const state2 = {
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
    state2.items.set(item.id, { ...item });
    if (!state2.order.includes(item.id)) state2.order.push(item.id);
    syncStackOrder();
    void ensureLoaded().then(() => {
      ensureRoot2();
      render2();
      item.onSideChange?.(state2.side);
    });
    return {
      update(update) {
        const current = state2.items.get(item.id);
        if (!current) return;
        if (!hasItemChanges(current, update)) return;
        state2.items.set(item.id, { ...current, ...update });
        render2();
      },
      remove() {
        state2.items.delete(item.id);
        syncStackOrder();
        render2();
      }
    };
  }
  function getSide() {
    return state2.side;
  }
  function setSide(side) {
    if (state2.side === side) return;
    state2.side = side;
    void chrome.storage.local.set({ [SIDE_KEY]: side });
    notifySide();
    render2();
  }
  function setHiddenItems(ids) {
    state2.hiddenItems = new Set(ids);
    render2();
  }
  function setSettingsAction(id, action) {
    if (action) state2.settingsActions.set(id, action);
    else state2.settingsActions.delete(id);
    render2();
  }
  function setTranslator(translator) {
    state2.translate = translator || ((text) => text);
    render2();
  }
  function subscribeSide(callback) {
    sideListeners.add(callback);
    callback(state2.side);
    return () => sideListeners.delete(callback);
  }
  function notifySide() {
    for (const listener of sideListeners) listener(state2.side);
    for (const item of state2.items.values()) item.onSideChange?.(state2.side);
  }
  async function ensureLoaded() {
    if (state2.loaded) return;
    if (state2.loadPromise) return state2.loadPromise;
    state2.loadPromise = chrome.storage.local.get({ [SIDE_KEY]: "right", [ORDER_KEY]: [] }).then((stored) => {
      state2.side = stored[SIDE_KEY] === "left" ? "left" : "right";
      state2.order = Array.isArray(stored[ORDER_KEY]) ? stored[ORDER_KEY].filter((id) => typeof id === "string") : [];
      state2.loaded = true;
      syncStackOrder();
      notifySide();
    }).catch(() => {
      state2.loaded = true;
    });
    return state2.loadPromise;
  }
  function ensureRoot2() {
    injectStyles();
    let root = document.getElementById(ROOT_ID);
    if (!root) {
      root = document.createElement("aside");
      root.id = ROOT_ID;
      root.setAttribute("aria-label", "milXdy overlay dock");
      document.documentElement.appendChild(root);
    }
    state2.root = root;
  }
  function orderedItems() {
    const ids = new Set(state2.order);
    const missing = Array.from(state2.items.keys()).filter((id) => !ids.has(id));
    if (missing.length) state2.order.push(...missing);
    const items = state2.order.map((id) => state2.items.get(id)).filter((item) => item != null && !state2.hiddenItems.has(item.id));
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
    const ordered = new Set(state2.order);
    const ids = [
      ...state2.order,
      ...Array.from(state2.items.keys()).filter((id) => !ordered.has(id))
    ];
    return ids.filter((id) => state2.items.get(id)?.stackable !== false);
  }
  function syncStackOrder() {
    setOverlayAppStackOrder(stackableOrder());
  }
  function getAppOrder() {
    return stackableOrder();
  }
  function setAppOrder(ids) {
    const requested = ids.filter((id) => typeof id === "string" && state2.items.get(id)?.stackable !== false);
    const requestedSet = new Set(requested);
    const currentStackable = stackableOrder();
    const mergedStackable = [
      ...requested.filter((id) => currentStackable.includes(id)),
      ...currentStackable.filter((id) => !requestedSet.has(id))
    ];
    const stackableSet = new Set(currentStackable);
    const next = [];
    let stackIndex = 0;
    for (const id of state2.order) {
      if (stackableSet.has(id)) {
        const replacement = mergedStackable[stackIndex++];
        if (replacement) next.push(replacement);
      } else {
        next.push(id);
      }
    }
    for (; stackIndex < mergedStackable.length; stackIndex += 1) next.push(mergedStackable[stackIndex]);
    for (const id of Array.from(state2.items.keys())) if (!next.includes(id)) next.push(id);
    state2.order = next;
    saveOrder();
    syncStackOrder();
    render2();
  }
  function hasItemChanges(current, update) {
    for (const key of Object.keys(update)) {
      if (current[key] !== update[key]) return true;
    }
    return false;
  }
  function render2() {
    const root = state2.root;
    if (!root) return;
    root.dataset.side = state2.side;
    root.dataset.reorder = String(state2.reorderMode);
    root.dataset.settingsOpen = String(state2.settingsOpen);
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
      if (state2.reorderMode || state2.suppressClick) {
        event.preventDefault();
        state2.suppressClick = false;
        return;
      }
      const itemId = button.dataset.itemId;
      const item = itemId ? state2.items.get(itemId) : null;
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
    if (state2.items.get(id)?.stackable === false) return;
    const button = event.currentTarget;
    state2.drag = {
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
    if (state2.longPressTimer !== null) window.clearTimeout(state2.longPressTimer);
    state2.longPressTimer = window.setTimeout(() => {
      state2.reorderMode = true;
      state2.longPressTimer = null;
      if (state2.root) state2.root.dataset.reorder = "true";
    }, LONG_PRESS_MS);
  }
  function moveItemPointer(event) {
    if (!state2.drag || state2.drag.pointerId !== event.pointerId) return;
    const delta = event.clientY - state2.drag.startY;
    if (Math.abs(delta) < 8) return;
    state2.drag.moved = true;
    if (state2.longPressTimer !== null) {
      window.clearTimeout(state2.longPressTimer);
      state2.longPressTimer = null;
    }
    if (!state2.reorderMode) return;
    const root = state2.root;
    const target = event.target instanceof Element ? event.target.closest("[data-item-id]") : null;
    const targetId = target?.dataset.itemId;
    if (!root || !targetId || targetId === state2.drag.id) return;
    const from = state2.order.indexOf(state2.drag.id);
    const to = state2.order.indexOf(targetId);
    if (from === -1 || to === -1) return;
    state2.order.splice(from, 1);
    state2.order.splice(to, 0, state2.drag.id);
    syncStackOrder();
    render2();
  }
  function endItemPointer(event) {
    if (!state2.drag || state2.drag.pointerId !== event.pointerId) return;
    if (state2.longPressTimer !== null) {
      window.clearTimeout(state2.longPressTimer);
      state2.longPressTimer = null;
    }
    state2.drag.element.releasePointerCapture?.(event.pointerId);
    state2.suppressClick = state2.drag.moved;
    if (state2.reorderMode && state2.drag.moved) saveOrder();
    state2.drag = null;
    window.removeEventListener("pointermove", moveItemPointer);
    window.removeEventListener("pointerup", endItemPointer);
    window.removeEventListener("pointercancel", cancelItemPointer);
  }
  function cancelItemPointer(event) {
    if (!state2.drag || state2.drag.pointerId !== event.pointerId) return;
    if (state2.longPressTimer !== null) {
      window.clearTimeout(state2.longPressTimer);
      state2.longPressTimer = null;
    }
    state2.drag = null;
    window.removeEventListener("pointermove", moveItemPointer);
    window.removeEventListener("pointerup", endItemPointer);
    window.removeEventListener("pointercancel", cancelItemPointer);
  }
  function saveOrder() {
    void chrome.storage.local.set({ [ORDER_KEY]: state2.order });
  }
  function createSettingsPanel(onUpdate) {
    const panel = document.createElement("div");
    panel.className = "milxdy-overlay-dock-settings";
    const title = document.createElement("strong");
    title.textContent = state2.translate("Dock");
    const sideGroup = document.createElement("div");
    sideGroup.className = "milxdy-overlay-dock-segment";
    sideGroup.append(
      sideButton(state2.translate("Left"), "left", onUpdate),
      sideButton(state2.translate("Right"), "right", onUpdate)
    );
    const reorder = document.createElement("button");
    reorder.type = "button";
    reorder.textContent = state2.translate(state2.reorderMode ? "Done" : "Reorder");
    reorder.addEventListener("click", () => {
      state2.reorderMode = !state2.reorderMode;
      if (!state2.reorderMode) saveOrder();
      render2();
      onUpdate?.();
    });
    const reset = document.createElement("button");
    reset.type = "button";
    reset.textContent = state2.translate("Reset order");
    reset.addEventListener("click", () => {
      state2.order = Array.from(state2.items.keys());
      saveOrder();
      syncStackOrder();
      render2();
      onUpdate?.();
    });
    const appSection = settingsSection(state2.translate("Apps"));
    for (const item of orderedItems().filter((item2) => item2.stackable !== false)) {
      appSection.append(settingsAppRow(item));
    }
    if (!appSection.querySelector(".milxdy-overlay-dock-settings-row")) {
      const empty = document.createElement("span");
      empty.className = "milxdy-overlay-dock-settings-empty";
      empty.textContent = state2.translate("No rail apps pinned.");
      appSection.append(empty);
    }
    const featureSection = settingsSection(state2.translate("Features"));
    const actions = Array.from(state2.settingsActions.entries()).sort(([left], [right]) => left.localeCompare(right)).map(([, action]) => settingsActionButton(action, onUpdate));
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
      state2.settingsOpen = false;
      action.onActivate();
      render2();
      onUpdate?.();
    });
    return button;
  }
  function sideButton(label, side, onUpdate) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    button.dataset.active = String(state2.side === side);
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

// src/shared/overlayAppFrame.ts
var OVERLAY_APP_RAIL_CLEARANCE_PX = 104;
var OVERLAY_APP_RESERVED_WIDTH_PX = 128;
function createOverlayAppFrame(options) {
  const dock = getOverlayDock();
  let side = options.initialSide || dock.getSide();
  let badgeText = options.badgeText;
  let title = options.title;
  const registration = dock.register({
    id: options.id,
    label: options.label,
    icon: resolveIcon(),
    stackable: true,
    badgeText,
    title,
    active: options.isOpen(),
    onActivate: () => {
      if (options.isOpen()) options.onClose();
      else options.onOpen();
      updateDock();
    },
    onDeactivate: () => {
      options.onClose();
      updateDock();
    },
    onSideChange: (nextSide) => {
      side = nextSide;
      options.onSideChange?.(nextSide);
      updateDock();
    }
  });
  function updateDock(update = {}) {
    if (update.badgeText !== void 0) badgeText = update.badgeText;
    if (update.title !== void 0) title = update.title;
    registration.update({
      active: update.active ?? options.isOpen(),
      badgeText,
      title,
      icon: resolveIcon()
    });
  }
  function resolveIcon() {
    return typeof options.icon === "function" ? options.icon() : options.icon;
  }
  return {
    getSide: () => side,
    setSide(nextSide) {
      side = nextSide;
      options.onSideChange?.(nextSide);
      updateDock();
    },
    updateDock,
    applySideOffset(root) {
      root.style.left = side === "left" ? `${OVERLAY_APP_RAIL_CLEARANCE_PX}px` : "auto";
      root.style.right = side === "right" ? `${OVERLAY_APP_RAIL_CLEARANCE_PX}px` : "auto";
    },
    remove() {
      registration.remove();
    }
  };
}

// src/shared/overlayPanelBase.ts
var activePointerCleanup = null;
function observeOverlayPanelTheme(callback) {
  const mediaQuery = window.matchMedia?.("(prefers-color-scheme: dark)");
  mediaQuery?.addEventListener("change", callback);
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-milxdy-x-theme", "style", "class"]
  });
  return () => {
    mediaQuery?.removeEventListener("change", callback);
    observer.disconnect();
  };
}
function resolveOverlayPanelTheme() {
  const xTheme = document.documentElement.dataset.milxdyXTheme;
  if (xTheme === "dark" || xTheme === "dim") return "dark";
  if (xTheme === "light") return "light";
  const scheme = [
    document.documentElement.style.colorScheme,
    document.body?.style.colorScheme,
    getComputedStyle(document.documentElement).colorScheme,
    document.querySelector('meta[name="color-scheme"]')?.getAttribute("content") || ""
  ].join(" ").toLowerCase();
  if (/\bdark\b/.test(scheme) && !/\blight\b/.test(scheme.replace(/\bdark\b/, ""))) return "dark";
  const background = firstUsableBackgroundColor();
  if (background && colorLuminance(background) < 96) return "dark";
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}
function clampOverlayPanelBox(box, options) {
  if (typeof box.x === "number") {
    const rect = clampOverlayRectToSafeArea(
      { x: box.x, y: box.topOffset, width: box.width, height: box.height },
      options.minWidth,
      options.minHeight,
      options.dockSide || "right"
    );
    return {
      x: rect.x,
      width: rect.width,
      height: rect.height,
      topOffset: rect.y
    };
  }
  const reservedWidth = options.reservedWidth ?? OVERLAY_APP_RESERVED_WIDTH_PX;
  const width = clampWidth(box.width, options.minWidth, reservedWidth);
  const topOffset = clampTopOffset(box.topOffset, box.height, options.minHeight);
  const height = clampHeight(box.height, topOffset, options.minHeight);
  return {
    width,
    height,
    topOffset: clampTopOffset(topOffset, height, options.minHeight)
  };
}
async function restoreOverlayPanelBox(appId, options) {
  const record = await restoreOverlayAppLayout({
    appId,
    side: options.side,
    minWidth: options.minWidth,
    minHeight: options.minHeight,
    defaultWidth: options.defaultWidth,
    defaultHeight: options.defaultHeight,
    legacy: options.legacy
  });
  return {
    x: record.x,
    width: record.width,
    height: record.height,
    topOffset: record.y
  };
}
function startOverlayPanelDrag(event, options) {
  if (event.button !== 0 || options.disabled?.()) return;
  if (options.appId && options.root) {
    startFreeformDrag(event, options);
    return;
  }
  const startY = event.clientY;
  const startBox = options.box();
  event.preventDefault();
  activePointerCleanup?.();
  const sessionTarget = pointerSessionTarget(event);
  const move = (moveEvent) => {
    if (moveEvent.pointerId !== event.pointerId) return;
    const next = clampOverlayPanelBox({
      ...startBox,
      topOffset: startBox.topOffset + moveEvent.clientY - startY
    }, options);
    options.setBox({ topOffset: next.topOffset });
    options.apply();
  };
  const up = (upEvent) => {
    if (eventHasPointerId(upEvent) && upEvent.pointerId !== event.pointerId) return;
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerup", up);
    window.removeEventListener("pointercancel", up);
    window.removeEventListener("mouseup", up);
    window.removeEventListener("blur", up);
    sessionTarget?.removeEventListener("lostpointercapture", up);
    releasePointerCapture(sessionTarget, event.pointerId);
    if (activePointerCleanup === up) activePointerCleanup = null;
    options.persist(clampOverlayPanelBox(options.box(), options));
  };
  activePointerCleanup = up;
  capturePointer(sessionTarget, event.pointerId);
  window.addEventListener("pointermove", move);
  window.addEventListener("pointerup", up);
  window.addEventListener("pointercancel", up);
  window.addEventListener("mouseup", up);
  window.addEventListener("blur", up);
  sessionTarget?.addEventListener("lostpointercapture", up);
}
function startOverlayPanelResize(event, options, axis = "both") {
  if (event.button !== 0 || options.disabled?.()) return;
  if (options.appId && options.root) {
    startFreeformResize(event, options, axis);
    return;
  }
  const startX = event.clientX;
  const startY = event.clientY;
  const startBox = options.box();
  const direction = options.side() === "right" ? -1 : 1;
  event.preventDefault();
  activePointerCleanup?.();
  const sessionTarget = pointerSessionTarget(event);
  capturePointer(sessionTarget, event.pointerId);
  let latestClientX = startX;
  let latestClientY = startY;
  let raf = 0;
  let pendingResize = false;
  const applyResize = () => {
    pendingResize = false;
    const next = clampOverlayPanelBox({
      ...startBox,
      width: axis === "y" ? startBox.width : startBox.width + (latestClientX - startX) * direction,
      height: axis === "x" ? startBox.height : startBox.height + latestClientY - startY
    }, options);
    options.setBox(next);
    options.apply();
  };
  const move = (moveEvent) => {
    if (moveEvent.pointerId !== event.pointerId) return;
    latestClientX = moveEvent.clientX;
    latestClientY = moveEvent.clientY;
    pendingResize = true;
    if (raf) return;
    raf = window.requestAnimationFrame(() => {
      raf = 0;
      applyResize();
    });
  };
  const up = (upEvent) => {
    if (eventHasPointerId(upEvent) && upEvent.pointerId !== event.pointerId) return;
    if (raf) {
      window.cancelAnimationFrame(raf);
      raf = 0;
    }
    if (pendingResize) applyResize();
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerup", up);
    window.removeEventListener("pointercancel", up);
    window.removeEventListener("mouseup", up);
    window.removeEventListener("blur", up);
    sessionTarget?.removeEventListener("lostpointercapture", up);
    releasePointerCapture(sessionTarget, event.pointerId);
    if (activePointerCleanup === up) activePointerCleanup = null;
    options.persist(clampOverlayPanelBox(options.box(), options));
  };
  activePointerCleanup = up;
  window.addEventListener("pointermove", move);
  window.addEventListener("pointerup", up);
  window.addEventListener("pointercancel", up);
  window.addEventListener("mouseup", up);
  window.addEventListener("blur", up);
  sessionTarget?.addEventListener("lostpointercapture", up);
}
function startFreeformDrag(event, options) {
  const root = options.root;
  if (!root || !options.appId) return;
  const startX = event.clientX;
  const startY = event.clientY;
  const startBox = freeformBox(options, root);
  const side = options.side();
  const zones = snapshotOverlayProtectedZones(side, options.appId);
  let current = boxToRect(startBox);
  let currentSnap;
  let raf = 0;
  event.preventDefault();
  activePointerCleanup?.();
  bringOverlayAppToFront(root, options.appId);
  const sessionTarget = pointerSessionTarget(event);
  capturePointer(sessionTarget, event.pointerId);
  const applyMove = (moveEvent) => {
    const candidate = clampOverlayRectToSafeArea({
      ...current,
      x: startBox.x + moveEvent.clientX - startX,
      y: startBox.topOffset + moveEvent.clientY - startY
    }, options.minWidth, options.minHeight, side, zones);
    const snapped = snapRectToGuides(candidate, zones, { disabled: moveEvent.altKey });
    current = clampOverlayRectToSafeArea(snapped.rect, options.minWidth, options.minHeight, side, zones);
    currentSnap = snapped.snap;
    const forbidden = zones.filter((zone) => zone.hard && rectsOverlap2(candidate, zone.rect));
    renderOverlayGuideLines(snapped.guides, forbidden);
    applyFreeformRect(current, options);
  };
  const move = (moveEvent) => {
    if (moveEvent.pointerId !== event.pointerId) return;
    if (raf) window.cancelAnimationFrame(raf);
    raf = window.requestAnimationFrame(() => {
      raf = 0;
      applyMove(moveEvent);
    });
  };
  const up = (upEvent) => {
    if (eventHasPointerId(upEvent) && upEvent.pointerId !== event.pointerId) return;
    if (raf) window.cancelAnimationFrame(raf);
    clearOverlayGuideLines();
    cleanupPointer(event, sessionTarget, move, up);
    if (activePointerCleanup === up) activePointerCleanup = null;
    const box = rectToBox(current);
    options.persist(box);
    void saveOverlayAppLayout({ appId: options.appId, side, rect: current, snap: currentSnap });
  };
  activePointerCleanup = up;
  window.addEventListener("pointermove", move);
  window.addEventListener("pointerup", up);
  window.addEventListener("pointercancel", up);
  window.addEventListener("mouseup", up);
  window.addEventListener("blur", up);
  sessionTarget?.addEventListener("lostpointercapture", up);
}
function startFreeformResize(event, options, axis) {
  const root = options.root;
  if (!root || !options.appId) return;
  const startX = event.clientX;
  const startY = event.clientY;
  const startBox = freeformBox(options, root);
  const side = options.side();
  const zones = snapshotOverlayProtectedZones(side, options.appId);
  const resizeFromLeft = resizeHandleIsLeft(event.currentTarget);
  let current = boxToRect(startBox);
  event.preventDefault();
  activePointerCleanup?.();
  bringOverlayAppToFront(root, options.appId);
  const sessionTarget = pointerSessionTarget(event);
  capturePointer(sessionTarget, event.pointerId);
  let latestClientX = startX;
  let latestClientY = startY;
  let latestAltKey = event.altKey;
  let raf = 0;
  let pendingResize = false;
  const applyResize = () => {
    pendingResize = false;
    const dx = latestClientX - startX;
    const dy = latestClientY - startY;
    const next = { ...current };
    if (axis !== "y") {
      if (resizeFromLeft) {
        next.x = startBox.x + dx;
        next.width = startBox.width - dx;
      } else {
        next.width = startBox.width + dx;
      }
    }
    if (axis !== "x") next.height = startBox.height + dy;
    current = clampOverlayRectToSafeArea(next, options.minWidth, options.minHeight, side, zones);
    if (resizeFromLeft && axis !== "y") {
      current = clampOverlayRectToSafeArea(
        { ...current, x: startBox.x + startBox.width - current.width },
        options.minWidth,
        options.minHeight,
        side,
        zones
      );
    }
    const snapped = snapRectToGuides(current, zones, { disabled: latestAltKey });
    renderOverlayGuideLines(snapped.guides);
    applyFreeformRect(snapped.rect, options);
    current = snapped.rect;
  };
  const move = (moveEvent) => {
    if (moveEvent.pointerId !== event.pointerId) return;
    latestClientX = moveEvent.clientX;
    latestClientY = moveEvent.clientY;
    latestAltKey = moveEvent.altKey;
    pendingResize = true;
    if (raf) return;
    raf = window.requestAnimationFrame(() => {
      raf = 0;
      applyResize();
    });
  };
  const up = (upEvent) => {
    if (eventHasPointerId(upEvent) && upEvent.pointerId !== event.pointerId) return;
    if (raf) {
      window.cancelAnimationFrame(raf);
      raf = 0;
    }
    if (pendingResize) applyResize();
    clearOverlayGuideLines();
    cleanupPointer(event, sessionTarget, move, up);
    if (activePointerCleanup === up) activePointerCleanup = null;
    const box = rectToBox(current);
    options.persist(box);
    void saveOverlayAppLayout({ appId: options.appId, side, rect: current });
  };
  activePointerCleanup = up;
  window.addEventListener("pointermove", move);
  window.addEventListener("pointerup", up);
  window.addEventListener("pointercancel", up);
  window.addEventListener("mouseup", up);
  window.addEventListener("blur", up);
  sessionTarget?.addEventListener("lostpointercapture", up);
}
function freeformBox(options, root) {
  const box = options.box();
  const rect = root.getBoundingClientRect();
  return {
    x: typeof box.x === "number" ? box.x : Math.round(rect.left),
    topOffset: box.topOffset,
    width: box.width,
    height: box.height
  };
}
function applyFreeformRect(rect, options) {
  if (options.appId && options.root) registerOverlayAppRoot(options.appId, options.root);
  options.setBox(rectToBox(rect));
  options.apply();
}
function boxToRect(box) {
  return { x: box.x, y: box.topOffset, width: box.width, height: box.height };
}
function rectToBox(rect) {
  return { x: rect.x, width: rect.width, height: rect.height, topOffset: rect.y };
}
function resizeHandleIsLeft(target) {
  if (!(target instanceof HTMLElement)) return false;
  const explicitSide = target.dataset.resizeSide || target.dataset.resizeOrigin;
  if (explicitSide === "left") return true;
  if (explicitSide === "right") return false;
  return target.getBoundingClientRect().left < window.innerWidth / 2;
}
function cleanupPointer(startEvent, sessionTarget, move, up) {
  window.removeEventListener("pointermove", move);
  window.removeEventListener("pointerup", up);
  window.removeEventListener("pointercancel", up);
  window.removeEventListener("mouseup", up);
  window.removeEventListener("blur", up);
  sessionTarget?.removeEventListener("lostpointercapture", up);
  releasePointerCapture(sessionTarget, startEvent.pointerId);
}
function rectsOverlap2(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}
function pointerSessionTarget(event) {
  return event.currentTarget instanceof HTMLElement ? event.currentTarget : null;
}
function eventHasPointerId(event) {
  return typeof event?.pointerId === "number";
}
function capturePointer(element, pointerId) {
  try {
    element?.setPointerCapture?.(pointerId);
  } catch {
  }
}
function releasePointerCapture(element, pointerId) {
  try {
    if (element?.hasPointerCapture?.(pointerId)) element.releasePointerCapture(pointerId);
  } catch {
  }
}
function clampWidth(value, minWidth, reservedWidth) {
  const max = Math.max(minWidth, window.innerWidth - reservedWidth);
  return Math.max(minWidth, Math.min(Math.floor(value), max));
}
function clampHeight(value, topOffset, minHeight) {
  const max = Math.max(minHeight, window.innerHeight - topOffset - 12);
  return Math.max(minHeight, Math.min(Math.floor(value), max));
}
function clampTopOffset(value, height, minHeight) {
  const max = Math.max(8, window.innerHeight - Math.min(Math.max(height, minHeight), window.innerHeight - 16) - 8);
  return Math.max(8, Math.min(Math.floor(value), max));
}
function firstUsableBackgroundColor() {
  const elements = [
    document.querySelector('[data-testid="primaryColumn"]'),
    document.querySelector('main[role="main"]'),
    document.body,
    document.documentElement
  ];
  for (const element of elements) {
    if (!element) continue;
    const color = getComputedStyle(element).backgroundColor;
    if (color && color !== "transparent" && color !== "rgba(0, 0, 0, 0)") return color;
  }
  return "";
}
function colorLuminance(color) {
  const match = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/i);
  if (!match) return 255;
  const [, red, green, blue] = match.map(Number);
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

// src/features/miladychanSpotlight/content.ts
var ROOT_ID2 = "milxdy-miladychan-root";
var API_ROOT = "https://boards.miladychan.org";
var DOCK_ICON_PATH = "miladychanSpotlight/notification-icon.png";
var STYLE_THEME_KEY = "milxdy.settings.theme";
var WIDTH_KEY = "milxdy.miladychan.width";
var HEIGHT_KEY = "milxdy.miladychan.height";
var TOP_KEY = "milxdy.miladychan.top";
var DEFAULT_BOARDS = ["milady", "remilio", "a", "ai", "kpop", "pol", "v", "all"];
var BOARD_THEME_BY_BOARD = {
  milady: "tea",
  all: "tea",
  remilio: "yotsuba",
  a: "yots_b",
  pol: "yots_b",
  v: "yots_b",
  ai: "console",
  kpop: "moon"
};
var FILE_TYPES = [
  "jpg",
  "png",
  "gif",
  "webm",
  "pdf",
  "svg",
  "mp4",
  "mp3",
  "ogg",
  "zip",
  "7z",
  "tar.gz",
  "tar.xz",
  "flac",
  "noFile",
  "txt",
  "webp",
  "rar",
  "cbz",
  "cbr"
];
var state = {
  root: null,
  appFrame: null,
  open: false,
  minimized: true,
  loadingBoards: false,
  loadingThreads: false,
  loadingThread: false,
  error: "",
  boards: DEFAULT_BOARDS.map((id) => emptyBoard(id, id)),
  selectedBoard: "milady",
  selectedThread: null,
  view: "boards",
  side: "right",
  x: 0,
  width: 390,
  height: 620,
  topOffset: 16,
  theme: "system",
  lastLoadedAt: 0,
  layoutReady: false
};
var booted = false;
var addRuntimeDisposable = () => void 0;
var lifecycleSignal = null;
function boot(context) {
  if (booted) return;
  booted = true;
  lifecycleSignal = context?.signal || null;
  addRuntimeDisposable = context?.addDisposable || (() => void 0);
  ensureOverlayAppChromeStyles();
  registerDockItem();
  void loadLayoutSettings();
  void loadTheme();
  observeSettings(addRuntimeDisposable);
}
function open() {
  state.open = true;
  state.minimized = false;
  ensureRoot();
  render();
  void loadBoards();
}
function close() {
  closePanel();
}
function disable() {
  closePanel();
}
function dispose() {
  disable();
  state.appFrame?.remove();
  state.appFrame = null;
  state.root?.remove();
  state.root = null;
  addRuntimeDisposable = () => void 0;
  lifecycleSignal = null;
  booted = false;
}
function lifecycleActive() {
  return booted && lifecycleSignal?.aborted !== true;
}
function registerDockItem() {
  state.appFrame = createOverlayAppFrame({
    id: "miladychanSpotlight",
    label: "Miladychan",
    icon: miladyChanDockIcon(),
    initialSide: state.side,
    isOpen: () => Boolean(state.root && state.open && !state.minimized),
    onOpen: () => {
      state.open = true;
      state.minimized = false;
      ensureRoot();
      render();
      void loadBoards();
    },
    onClose: () => {
      closePanel();
    },
    onSideChange: (side) => {
      state.side = side;
      applyLayout();
    }
  });
}
function miladyChanDockIcon() {
  return chrome.runtime.getURL(DOCK_ICON_PATH);
}
async function loadLayoutSettings() {
  const stored = await chrome.storage.local.get([WIDTH_KEY, HEIGHT_KEY, TOP_KEY]).catch(() => ({}));
  if (!lifecycleActive()) return;
  const width = Number(stored[WIDTH_KEY]);
  const height = Number(stored[HEIGHT_KEY]);
  const top = Number(stored[TOP_KEY]);
  const layout = await restoreOverlayPanelBox("miladychanSpotlight", {
    side: state.side,
    minWidth: 320,
    minHeight: 340,
    defaultWidth: state.width,
    defaultHeight: state.height,
    legacy: { width, height, topOffset: top }
  });
  state.x = layout.x ?? state.x;
  state.width = layout.width;
  state.height = layout.height;
  state.topOffset = layout.topOffset;
  state.layoutReady = true;
  applyLayout();
}
async function loadTheme() {
  const stored = await chrome.storage.local.get({ [STYLE_THEME_KEY]: "system" }).catch(() => ({}));
  if (!lifecycleActive()) return;
  state.theme = normalizeTheme(stored[STYLE_THEME_KEY]);
  applyTheme();
}
function observeSettings(addDisposable) {
  const storageListener = (changes, area) => {
    if (area !== "local") return;
    if (changes[STYLE_THEME_KEY]) {
      state.theme = normalizeTheme(changes[STYLE_THEME_KEY].newValue);
      applyTheme();
    }
  };
  chrome.storage.onChanged.addListener(storageListener);
  addDisposable(() => chrome.storage.onChanged.removeListener(storageListener));
  addDisposable(observeOverlayPanelTheme(applyTheme));
  const resizeListener = () => {
    state.width = clampWidth2(state.width);
    state.height = clampHeight2(state.height);
    state.topOffset = clampTopOffset2(state.topOffset);
    applyLayout();
  };
  window.addEventListener("resize", resizeListener, { passive: true });
  addDisposable(() => window.removeEventListener("resize", resizeListener));
}
function ensureRoot() {
  if (!state.open) return;
  const existing = document.getElementById(ROOT_ID2);
  if (existing) {
    existing.classList.add("milxdy-overlay-app-shell");
    existing.querySelector(".milxdy-chan-card")?.classList.add("milxdy-overlay-app-card");
    existing.querySelector(".milxdy-chan-header")?.classList.add("milxdy-overlay-app-header");
    state.root = existing;
    return;
  }
  const root = document.createElement("section");
  root.id = ROOT_ID2;
  root.className = "milxdy-overlay-app-shell";
  prepareOverlayAppRoot(root);
  root.setAttribute("aria-label", "Miladychan spotlight");
  root.innerHTML = `
    <div class="milxdy-chan-card milxdy-overlay-app-card">
      <header class="milxdy-chan-header milxdy-overlay-app-header">
        <div>
          <strong>Miladychan</strong>
          <span data-role="status">Boards</span>
        </div>
        <div class="milxdy-chan-header-actions">
          <button type="button" data-role="back" title="Back">\u2039</button>
          <button type="button" data-role="refresh" title="Refresh">\u21BB</button>
          <button type="button" data-role="minimize" title="Minimize">_</button>
        </div>
      </header>
      <div class="milxdy-chan-error" data-role="error" hidden></div>
      <main class="milxdy-chan-body" data-role="body"></main>
      <div class="milxdy-chan-resize-grip milxdy-chan-resize-grip-left" data-role="resize" data-resize-axis="both" data-resize-side="left" title="Drag to resize"></div>
      <div class="milxdy-chan-resize-grip milxdy-chan-resize-grip-right" data-role="resize" data-resize-axis="both" data-resize-side="right" title="Drag to resize"></div>
      <div class="milxdy-chan-resize-edge milxdy-chan-resize-edge-side" data-role="resize" data-resize-axis="x" title="Drag to resize width"></div>
      <div class="milxdy-chan-resize-edge milxdy-chan-resize-edge-bottom" data-role="resize" data-resize-axis="y" title="Drag to resize height"></div>
    </div>
  `;
  root.querySelector('[data-role="minimize"]')?.addEventListener("click", () => {
    closePanel();
  });
  root.querySelector('[data-role="refresh"]')?.addEventListener("click", () => {
    if (state.view === "thread" && state.selectedThread) void openThread(state.selectedThread.board, state.selectedThread.id, true);
    else if (state.view === "threads") void openBoard(state.selectedBoard, true);
    else void loadBoards(true);
  });
  root.querySelector('[data-role="back"]')?.addEventListener("click", () => {
    if (state.view === "thread") {
      state.view = "threads";
      state.selectedThread = null;
    } else {
      state.view = "boards";
    }
    render();
  });
  for (const handle of Array.from(root.querySelectorAll('[data-role="resize"]'))) {
    handle.addEventListener("pointerdown", startResize);
  }
  root.querySelector(".milxdy-chan-header")?.addEventListener("pointerdown", startDrag);
  document.documentElement.append(root);
  state.root = root;
  applyTheme();
  applyLayout();
}
async function loadBoards(force = false) {
  if (!lifecycleActive()) return;
  if (state.loadingBoards) return;
  const fresh = Date.now() - state.lastLoadedAt < 45e3;
  if (!force && fresh && state.boards.some((board) => board.threads.length)) return;
  state.loadingBoards = true;
  state.error = "";
  render();
  try {
    const boardList = await fetchJson(`${API_ROOT}/json/board-list`);
    if (!lifecycleActive()) return;
    const boardInfos = boardList.filter((board) => DEFAULT_BOARDS.includes(board.id)).sort((a, b) => DEFAULT_BOARDS.indexOf(a.id) - DEFAULT_BOARDS.indexOf(b.id));
    state.boards = boardInfos.map((board) => {
      const previous = state.boards.find((item) => item.id === board.id);
      return { ...previous || emptyBoard(board.id, board.title), title: board.title, loading: true, error: "" };
    });
    render();
    const summaries = await Promise.all(state.boards.map(async (board) => {
      try {
        const payload = await fetchJson(`${API_ROOT}/json/boards/${board.id}/catalog`);
        const threads = sortThreads(payload.threads || []);
        return summarizeBoard({ ...board, loading: false, error: "", threads });
      } catch (error) {
        return { ...board, loading: false, error: errorMessage(error), threads: [] };
      }
    }));
    if (!lifecycleActive()) return;
    state.boards = summaries.sort((a, b) => {
      if (a.id === "all") return 1;
      if (b.id === "all") return -1;
      return b.activeScore - a.activeScore || DEFAULT_BOARDS.indexOf(a.id) - DEFAULT_BOARDS.indexOf(b.id);
    });
    state.lastLoadedAt = Date.now();
  } catch (error) {
    if (lifecycleActive()) state.error = errorMessage(error);
  } finally {
    state.loadingBoards = false;
    if (lifecycleActive()) render();
  }
}
async function openBoard(boardId, force = false) {
  if (!lifecycleActive()) return;
  state.selectedBoard = boardId;
  state.view = "threads";
  state.selectedThread = null;
  const summary = state.boards.find((board) => board.id === boardId);
  if (!force && summary?.threads.length) {
    render();
    return;
  }
  state.loadingThreads = true;
  state.error = "";
  render();
  try {
    const payload = await fetchJson(`${API_ROOT}/json/boards/${boardId}/catalog`);
    if (!lifecycleActive()) return;
    const threads = sortThreads(payload.threads || []);
    state.boards = upsertBoard(state.boards, summarizeBoard({
      ...summary || emptyBoard(boardId, boardId),
      loading: false,
      error: "",
      threads
    }));
  } catch (error) {
    if (lifecycleActive()) state.error = errorMessage(error);
  } finally {
    state.loadingThreads = false;
    if (lifecycleActive()) render();
  }
}
async function openThread(boardId, threadId, force = false) {
  if (!lifecycleActive()) return;
  const existing = state.selectedThread?.id === threadId ? state.selectedThread : null;
  if (!force && existing?.posts !== null && existing?.posts !== void 0) {
    state.view = "thread";
    render();
    return;
  }
  state.view = "thread";
  state.loadingThread = true;
  state.error = "";
  const summary = state.boards.find((board) => board.id === boardId);
  state.selectedThread = summary?.threads.find((thread) => thread.id === threadId) || existing;
  render();
  try {
    const thread = await fetchJson(`${API_ROOT}/json/boards/${boardId}/${threadId}`);
    if (!lifecycleActive()) return;
    state.selectedThread = thread;
  } catch (error) {
    if (lifecycleActive()) state.error = errorMessage(error);
  } finally {
    state.loadingThread = false;
    if (lifecycleActive()) render();
  }
}
function render() {
  const root = state.root;
  if (!root) {
    updateDockState();
    return;
  }
  root.dataset.side = state.side;
  root.dataset.minimized = String(state.minimized);
  root.dataset.boardTheme = activeBoardTheme();
  updateDockState();
  const status = root.querySelector('[data-role="status"]');
  const back = root.querySelector('[data-role="back"]');
  const error = root.querySelector('[data-role="error"]');
  const body = root.querySelector('[data-role="body"]');
  const minimize = root.querySelector('[data-role="minimize"]');
  if (!body || !status || !back || !error || !minimize) return;
  minimize.textContent = state.minimized ? "\u25A1" : "_";
  back.disabled = state.view === "boards" || state.minimized;
  status.textContent = statusText();
  error.hidden = !state.error;
  error.textContent = state.error;
  body.textContent = "";
  if (state.minimized) return;
  if (state.view === "thread") renderThread(body);
  else if (state.view === "threads") renderThreads(body);
  else renderBoards(body);
}
function closePanel() {
  state.open = false;
  state.minimized = true;
  const root = state.root;
  state.root = null;
  updateDockState();
  animateOverlayAppClose(root, () => root?.remove());
}
function updateDockState() {
  state.appFrame?.updateDock();
}
function renderBoards(body) {
  const list = document.createElement("div");
  list.className = "milxdy-chan-board-list";
  if (state.loadingBoards) list.append(loadingState("Loading boards"));
  for (const board of state.boards) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "milxdy-chan-board";
    button.dataset.boardTheme = boardTheme(board.id);
    button.disabled = board.loading;
    button.addEventListener("click", () => void openBoard(board.id));
    const title = document.createElement("strong");
    title.textContent = `/${board.id}/`;
    const subtitle = document.createElement("span");
    subtitle.textContent = board.loading ? "Loading..." : board.error ? board.error : `${board.threads.length} threads \xB7 ${board.connected} connected \xB7 ${board.activeScore} active`;
    const label = document.createElement("em");
    label.textContent = board.title;
    button.append(title, label, subtitle);
    list.append(button);
  }
  body.append(list);
}
function renderThreads(body) {
  const board = state.boards.find((item) => item.id === state.selectedBoard);
  const header = document.createElement("div");
  header.className = "milxdy-chan-section-header";
  header.dataset.boardTheme = boardTheme(state.selectedBoard);
  header.textContent = `/${state.selectedBoard}/ ${board?.title || ""}`;
  body.append(header);
  if (state.loadingThreads) body.append(loadingState(`Loading /${state.selectedBoard}/ threads`));
  if (state.loadingThreads && !board?.threads.length) {
    return;
  }
  const list = document.createElement("div");
  list.className = "milxdy-chan-thread-list";
  for (const thread of board?.threads || []) {
    list.append(createThreadButton(thread));
  }
  body.append(list.children.length ? list : emptyState("No threads returned."));
}
function createThreadButton(thread) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "milxdy-chan-thread";
  button.dataset.boardTheme = boardTheme(thread.board);
  button.addEventListener("click", () => void openThread(thread.board, thread.id));
  const thumb = imageUrl(thread.image, "thumb");
  if (thumb) {
    const image = document.createElement("img");
    image.src = thumb;
    image.alt = "";
    image.loading = "lazy";
    button.append(image);
  }
  const copy = document.createElement("span");
  copy.className = "milxdy-chan-thread-copy";
  const title = document.createElement("strong");
  title.textContent = thread.subject || `No. ${thread.id}`;
  const body = document.createElement("span");
  body.textContent = compactText(thread.body);
  const meta = document.createElement("em");
  meta.textContent = `${thread.post_count}p \xB7 ${thread.image_count}i \xB7 ${thread.unique_posters || 0} users \xB7 ${relativeTime(thread.update_time)}`;
  copy.append(title, body, meta);
  button.append(copy);
  return button;
}
function renderThread(body) {
  const thread = state.selectedThread;
  if (state.loadingThread && !thread) {
    body.append(loadingState("Loading thread"));
    return;
  }
  if (!thread) {
    body.append(emptyState("No thread selected."));
    return;
  }
  const header = document.createElement("div");
  header.className = "milxdy-chan-thread-title";
  header.dataset.boardTheme = boardTheme(thread.board);
  const title = document.createElement("strong");
  title.textContent = thread.subject || `No. ${thread.id}`;
  const link = document.createElement("a");
  link.href = `${API_ROOT}/${thread.board}/${thread.id}`;
  link.target = "_blank";
  link.rel = "noreferrer";
  link.textContent = `/${thread.board}/${thread.id}`;
  header.append(title, link);
  body.append(header);
  if (state.loadingThread) body.append(loadingState("Loading posts"));
  const posts = [thread, ...thread.posts || []];
  const list = document.createElement("div");
  list.className = "milxdy-chan-post-list";
  for (const post of posts) list.append(createPost(post, thread.board));
  body.append(list);
}
function createPost(post, fallbackBoard) {
  const article = document.createElement("div");
  article.className = "milxdy-chan-post";
  article.dataset.boardTheme = boardTheme(post.board || fallbackBoard);
  const meta = document.createElement("header");
  const author = document.createElement("strong");
  author.textContent = post.user?.displayname || post.name || "milady";
  const id = document.createElement("span");
  id.textContent = `No. ${post.id} \xB7 ${relativeTime(post.time)}`;
  meta.append(author, id);
  article.append(meta);
  const media = createMedia(post.image, post.board || fallbackBoard, post.id);
  if (media) article.append(media);
  if (post.body) {
    const text = document.createElement("p");
    text.textContent = post.body;
    article.append(text);
  }
  return article;
}
function createMedia(image, board, postId) {
  const thumb = imageUrl(image, "thumb");
  const src = imageUrl(image, "src");
  if (!thumb && !src) return null;
  const link = document.createElement("a");
  link.className = "milxdy-chan-media";
  link.href = src || `${API_ROOT}/${board}/${postId}`;
  link.target = "_blank";
  link.rel = "noreferrer";
  const fileType = fileExtension(image?.file_type);
  if (thumb && fileType !== "mp3" && fileType !== "flac") {
    const img = document.createElement("img");
    img.src = thumb;
    img.alt = "";
    img.loading = "lazy";
    link.append(img);
  } else {
    const fallback = document.createElement("span");
    fallback.textContent = fileType ? fileType.toUpperCase() : "FILE";
    link.append(fallback);
  }
  return link;
}
function emptyState(text) {
  const node = document.createElement("div");
  node.className = "milxdy-chan-empty";
  node.textContent = text;
  return node;
}
function loadingState(text) {
  const node = document.createElement("div");
  node.className = "milxdy-chan-loading";
  const indicator = document.createElement("span");
  indicator.setAttribute("aria-hidden", "true");
  const label = document.createElement("strong");
  label.textContent = text;
  node.append(indicator, label);
  return node;
}
function summarizeBoard(board) {
  return {
    ...board,
    activeScore: board.threads.reduce((sum, thread) => sum + (thread.activity || 0), 0),
    connected: board.threads.reduce((sum, thread) => sum + (thread.connected || 0), 0),
    latestUpdate: Math.max(0, ...board.threads.map((thread) => thread.update_time || 0))
  };
}
function emptyBoard(id, title) {
  return { id, title, loading: false, error: "", threads: [], activeScore: 0, connected: 0, latestUpdate: 0 };
}
function upsertBoard(boards, next) {
  const found = boards.some((board) => board.id === next.id);
  return found ? boards.map((board) => board.id === next.id ? next : board) : [...boards, next];
}
function sortThreads(threads) {
  return [...threads].sort((a, b) => {
    const stickyDelta = Number(Boolean(b.sticky)) - Number(Boolean(a.sticky));
    if (stickyDelta) return stickyDelta;
    return (b.activity || 0) - (a.activity || 0) || (b.connected || 0) - (a.connected || 0) || (b.update_time || 0) - (a.update_time || 0);
  });
}
async function fetchJson(url) {
  const response = await safeRuntimeMessage({
    type: "miladychan:fetchJson",
    url
  });
  if (!response) throw new Error("Extension fetch unavailable.");
  if (!response.ok) throw new Error(response.error || `HTTP ${response.status || 0}`);
  return response.data;
}
function imageUrl(image, kind) {
  if (!image?.sha1) return "";
  const type = kind === "thumb" ? image.thumb_type : image.file_type;
  const extension = fileExtension(type);
  if (!extension || extension === "noFile") return "";
  return `${API_ROOT}/assets/images/${kind}/${image.sha1}.${extension}`;
}
function fileExtension(type) {
  if (type === void 0 || type < 0 || type >= FILE_TYPES.length) return "";
  return FILE_TYPES[type] || "";
}
function compactText(value) {
  return value.replace(/\s+/g, " ").trim().slice(0, 160) || "No body";
}
function relativeTime(seconds) {
  if (!seconds) return "unknown";
  const delta = Math.max(0, Math.floor(Date.now() / 1e3) - seconds);
  if (delta < 60) return "now";
  const minute = Math.floor(delta / 60);
  if (minute < 60) return `${minute}m`;
  const hour = Math.floor(minute / 60);
  if (hour < 24) return `${hour}h`;
  return `${Math.floor(hour / 24)}d`;
}
function statusText() {
  if (state.loadingBoards) return "Loading boards";
  if (state.loadingThreads) return `Loading /${state.selectedBoard}/`;
  if (state.loadingThread) return "Loading thread";
  if (state.view === "thread" && state.selectedThread) return `/${state.selectedThread.board}/ No. ${state.selectedThread.id}`;
  if (state.view === "threads") return `/${state.selectedBoard}/`;
  return "Active boards";
}
function activeBoardTheme() {
  if (state.view === "thread" && state.selectedThread) return boardTheme(state.selectedThread.board);
  if (state.view === "threads") return boardTheme(state.selectedBoard);
  return "tea";
}
function boardTheme(boardId) {
  return BOARD_THEME_BY_BOARD[boardId] || "tea";
}
function errorMessage(error) {
  if (error instanceof DOMException && error.name === "AbortError") return "Request timed out.";
  return error instanceof Error ? error.message : "Request failed.";
}
function normalizeTheme(value) {
  return value === "light" || value === "dark" || value === "system" ? value : "system";
}
function applyTheme() {
  const root = state.root;
  if (!root) return;
  root.dataset.theme = appThemeMode();
}
function appThemeMode() {
  return resolveOverlayPanelTheme();
}
function applyLayout() {
  const root = state.root;
  if (!root) return;
  registerOverlayAppRoot("miladychanSpotlight", root);
  const box = clampOverlayPanelBox(panelBox(), { minWidth: 320, minHeight: 340, dockSide: state.side });
  state.x = box.x ?? state.x;
  state.width = box.width;
  state.height = box.height;
  state.topOffset = box.topOffset;
  root.style.left = `${state.x}px`;
  root.style.right = "auto";
  root.style.setProperty("--mc-width", `${state.width}px`);
  root.style.setProperty("--mc-height", `${state.height}px`);
  root.style.setProperty("--mc-top", `${state.topOffset}px`);
  markOverlayAppLayoutReady(root, state.layoutReady);
}
function startDrag(event) {
  const target = event.target instanceof Element ? event.target : null;
  if (target?.closest("button, a, input, textarea, select, [data-role='resize']")) return;
  const root = state.root;
  if (!root) return;
  root.dataset.dragging = "true";
  startOverlayPanelDrag(event, {
    ...panelPointerOptions(),
    appId: "miladychanSpotlight",
    root,
    disabled: () => state.minimized,
    persist: (box) => {
      root.dataset.dragging = "false";
      void chrome.storage.local.set({ [TOP_KEY]: box.topOffset });
    }
  });
}
function startResize(event) {
  const root = state.root;
  if (!root) return;
  const axis = resizeAxis(event.currentTarget);
  startOverlayPanelResize(event, {
    ...panelPointerOptions(),
    appId: "miladychanSpotlight",
    root,
    disabled: () => state.minimized,
    persist: (box) => {
      void chrome.storage.local.set({ [WIDTH_KEY]: box.width, [HEIGHT_KEY]: box.height });
    }
  }, axis);
}
function resizeAxis(target) {
  if (!(target instanceof HTMLElement)) return "both";
  return target.dataset.resizeAxis === "x" || target.dataset.resizeAxis === "y" ? target.dataset.resizeAxis : "both";
}
function panelPointerOptions() {
  return {
    minWidth: 320,
    minHeight: 340,
    side: () => state.side,
    box: panelBox,
    setBox: (box) => {
      if (box.x !== void 0) state.x = box.x;
      if (box.width !== void 0) state.width = box.width;
      if (box.height !== void 0) state.height = box.height;
      if (box.topOffset !== void 0) state.topOffset = box.topOffset;
    },
    apply: applyLayout,
    persist: () => void 0
  };
}
function clampTopOffset2(value) {
  return clampOverlayPanelBox({ ...panelBox(), topOffset: value }, { minWidth: 320, minHeight: 340, dockSide: state.side }).topOffset;
}
function clampWidth2(value) {
  return clampOverlayPanelBox({ ...panelBox(), width: value }, { minWidth: 320, minHeight: 340, dockSide: state.side }).width;
}
function clampHeight2(value) {
  return clampOverlayPanelBox({ ...panelBox(), height: value }, { minWidth: 320, minHeight: 340, dockSide: state.side }).height;
}
function panelBox() {
  return { x: state.x, width: state.width, height: state.height, topOffset: state.topOffset };
}
export {
  boot,
  close,
  disable,
  dispose,
  open
};
