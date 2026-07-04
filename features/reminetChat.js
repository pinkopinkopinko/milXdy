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

// src/shared/runtimeScheduler.ts
var DEFAULT_IDLE_TIMEOUT_MS = 1500;
var DEFAULT_TIMEOUT_FALLBACK_MS = 16;
function createFallbackRuntimeScheduler(options = {}) {
  const idleTimeoutMs = normalizedDelay(options.idleTimeoutMs, DEFAULT_IDLE_TIMEOUT_MS);
  const timeoutFallbackMs = normalizedDelay(options.timeoutFallbackMs, DEFAULT_TIMEOUT_FALLBACK_MS);
  return {
    idle(callback, idleOptions) {
      const timeout = normalizedDelay(idleOptions?.timeout, idleTimeoutMs);
      if (typeof window.requestIdleCallback === "function") {
        const id2 = window.requestIdleCallback(callback, { timeout });
        return () => window.cancelIdleCallback?.(id2);
      }
      const id = window.setTimeout(callback, Math.min(timeout, timeoutFallbackMs));
      return () => window.clearTimeout(id);
    },
    timeout(callback, delayMs) {
      const id = window.setTimeout(callback, delayMs);
      return () => window.clearTimeout(id);
    }
  };
}
function normalizedDelay(value, fallback) {
  return typeof value === "number" && Number.isFinite(value) && value >= 0 ? Math.floor(value) : fallback;
}

// src/features/reminetChat/content.ts
var ROOT_ID2 = "milxdy-reminet-chat-root";
var PSEUDO_ROW_ID = "milxdy-reminet-chat-pseudo-row";
var NATIVE_DM_HIDDEN_ATTR = "data-milxdy-native-dm-hidden";
var CHAT_ID = 1;
var SOCKET_PORT_NAME = "reminetChat:socket";
var SETTINGS_THEME_KEY = "milxdy.settings.theme";
var SOUND_ENABLED_KEY = "milxdy.reminetChat.sounds.enabled";
var SOUND_VOLUME_KEY = "milxdy.reminetChat.sounds.volume";
var SOUND_SEND_KEY = "milxdy.reminetChat.sounds.send";
var SOUND_REACT_KEY = "milxdy.reminetChat.sounds.react";
var SOUND_REACT_TO_ME_KEY = "milxdy.reminetChat.sounds.reactToMe";
var SOUND_MESSAGE_KEY = "milxdy.reminetChat.sounds.message";
var SOUND_POKE_KEY = "milxdy.reminetChat.sounds.poke";
var WIDTH_KEY = "milxdy.reminetChat.width";
var HEIGHT_KEY = "milxdy.reminetChat.height";
var TOP_KEY = "milxdy.reminetChat.top";
var PROFILE_CACHE_KEY = "milxdy.reminetChat.profileCache.v3";
var MAX_MESSAGES = 300;
var HISTORY_PAGE_SIZE = 30;
var PROFILE_CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1e3;
var PROFILE_CACHE_MAX_ENTRIES = 250;
var SOCKET_STALE_TIMEOUT_MS = 7e4;
var SOCKET_RECOVERY_MIN_GAP_MS = 5e3;
var RECENT_REFRESH_LIMIT = 20;
var SHOCKED_REACTION = "\u{1F62E}";
var REACTIONS = [SHOCKED_REACTION, "\u{1F525}", "\u{1F639}", "\u{1F90D}", "\u{1F44D}"];
var REACTION_ALIASES = /* @__PURE__ */ new Map([
  ["\u{1F62E}", SHOCKED_REACTION],
  ["\u{1F632}", SHOCKED_REACTION],
  ["\u{1F631}", SHOCKED_REACTION],
  ["\u{1F633}", SHOCKED_REACTION]
]);
var IMAGE_TYPES = /* @__PURE__ */ new Set(["image/jpeg", "image/png", "image/gif", "image/webp"]);
var VIDEO_TYPES = /* @__PURE__ */ new Set(["video/mp4", "video/webm", "video/quicktime"]);
var POKE_ICON = "\u{1FAF5}";
var DEFAULT_POKE_COOLDOWN_MS = 24 * 60 * 60 * 1e3;
var REMINET_CHAT_ICON = chrome.runtime.getURL("remistats/star.svg");
var mediaDataUrlCache = /* @__PURE__ */ new Map();
var mediaDataUrlPending = /* @__PURE__ */ new Set();
var xHandleByRemiliaHandle = /* @__PURE__ */ new Map();
var profileLookupPending = /* @__PURE__ */ new Set();
var profileLookupDone = /* @__PURE__ */ new Set();
var pokeCooldowns = /* @__PURE__ */ new Map();
var pokeCountdownTimers = /* @__PURE__ */ new Map();
var pokeButtonsByUsername = /* @__PURE__ */ new Map();
var hiddenNativeDmElements = /* @__PURE__ */ new Set();
var ROUTE_MOUNT_RETRY_DELAYS_MS = [120, 300, 700, 1500, 3e3];
var audioContext = null;
var booted = false;
var addRuntimeDisposable = () => void 0;
var cancelReconnectTimer = null;
var cancelStaleTimer = null;
var cancelSendResetTimer = null;
var cancelMountRetryTimer = null;
var runtimeSendMessage = safeRuntimeMessage;
var recordDiagnostic = () => void 0;
var lifecycleSignal = null;
var runtimeScheduler = createFallbackRuntimeScheduler({ idleTimeoutMs: 16 });
var state = {
  root: null,
  mountMode: null,
  messagesSelected: false,
  messages: [],
  users: /* @__PURE__ */ new Map(),
  socketPort: null,
  socketState: "closed",
  reconnectTimer: null,
  staleTimer: null,
  recoveryInFlight: false,
  lastSocketActivityAt: 0,
  lastRecoveryAt: 0,
  reconnectAttempts: 0,
  recoveryVisibleState: "none",
  recoveryMessage: "",
  loading: false,
  loadingOlder: false,
  hasMoreOlder: true,
  showOlderButton: false,
  sending: false,
  signedIn: false,
  enabled: true,
  currentUser: null,
  pendingAttachments: [],
  composerError: "",
  replyTo: null,
  minimized: true,
  theme: "system",
  side: "right",
  x: 0,
  frameWidth: 350,
  frameHeight: 560,
  topOffset: 8,
  soundEnabled: true,
  soundVolume: 0.55,
  soundSend: true,
  soundReact: true,
  soundReactToMe: true,
  soundMessage: true,
  soundPoke: true,
  appFrame: null,
  layoutReady: false,
  hostImageViewerOpen: false
};
function boot(context) {
  if (booted) return;
  booted = true;
  state.enabled = true;
  addRuntimeDisposable = context?.addDisposable || (() => void 0);
  lifecycleSignal = context?.signal || null;
  runtimeScheduler = context?.scheduler || runtimeScheduler;
  runtimeSendMessage = context?.sendMessage || runtimeSendMessage;
  recordDiagnostic = context?.recordDiagnostic || recordDiagnostic;
  ensureOverlayAppChromeStyles();
  registerDockItem();
  ensureRoot();
  scheduleMountRetry();
  void loadLayoutSettings();
  void loadTheme();
  void loadSoundSettings();
  addRuntimeDisposable(observeOverlayPanelTheme(applyTheme));
  observeLayoutSignals();
  observeHostImageViewer();
  observeEnablement();
  observeMessagesSelection();
  observeMessagesList();
  void refreshAuthAndHistory();
}
function onRouteChange(_route) {
  if (!lifecycleActive()) return;
  if (isMessagesRoute() && state.messagesSelected && isConversationHref(location.pathname)) clearMessagesSelection();
  ensureRoot();
  scheduleMountRetry();
  void refreshAuthAndHistory();
}
function open() {
  if (!lifecycleActive()) return;
  if (isMessagesRoute() && !state.messagesSelected) state.messagesSelected = true;
  state.minimized = false;
  ensureRoot();
  scheduleMountRetry();
  render();
  void refreshAuthAndHistory();
}
function close() {
  closeChatPanel();
}
function disable() {
  state.enabled = false;
  destroy();
}
function dispose() {
  disable();
  state.appFrame?.remove();
  state.appFrame = null;
  addRuntimeDisposable = () => void 0;
  lifecycleSignal = null;
  booted = false;
}
function lifecycleActive() {
  return booted && state.enabled && lifecycleSignal?.aborted !== true;
}
function registerDockItem() {
  state.appFrame = createOverlayAppFrame({
    id: "reminetChat",
    label: "RemiNet Chat",
    icon: REMINET_CHAT_ICON,
    initialSide: state.side,
    isOpen: () => Boolean(state.root && !state.minimized),
    onOpen: () => {
      if (isMessagesRoute() && !state.messagesSelected) {
        state.messagesSelected = true;
        state.minimized = false;
        ensureRoot();
        void refreshAuthAndHistory();
        return;
      }
      if (!state.root) {
        state.minimized = false;
        ensureRoot();
        void refreshAuthAndHistory();
      }
      render();
    },
    onClose: () => {
      closeChatPanel();
    },
    onSideChange: (side) => {
      state.side = side;
      ensureRoot();
      render();
    }
  });
}
function observeLayoutSignals() {
  let cancelLayoutTimer = null;
  addRuntimeDisposable(() => {
    cancelLayoutTimer?.();
    cancelLayoutTimer = null;
    cancelMountRetryTimer?.();
    cancelMountRetryTimer = null;
  });
  const scheduleLayout = () => {
    if (!lifecycleActive() || cancelLayoutTimer) return;
    cancelLayoutTimer = runtimeScheduler.timeout(() => {
      cancelLayoutTimer = null;
      if (!lifecycleActive()) return;
      applyLayout();
    }, 300);
  };
  window.addEventListener("resize", scheduleLayout, { passive: true });
  addRuntimeDisposable(() => window.removeEventListener("resize", scheduleLayout));
  const visibilityListener = () => {
    if (document.hidden) closeSocket();
    else if (lifecycleActive()) {
      ensureRoot();
      scheduleMountRetry();
      if (state.signedIn && isChatRoute()) void recoverChatConnection("visibility-resume", { visible: false, force: true });
    }
  };
  document.addEventListener("visibilitychange", visibilityListener);
  addRuntimeDisposable(() => document.removeEventListener("visibilitychange", visibilityListener));
}
function scheduleMountRetry(attempt = 0) {
  cancelMountRetryTimer?.();
  cancelMountRetryTimer = null;
  if (!lifecycleActive() || state.minimized || state.root || !isChatRoute()) return;
  const delayMs = ROUTE_MOUNT_RETRY_DELAYS_MS[Math.min(attempt, ROUTE_MOUNT_RETRY_DELAYS_MS.length - 1)];
  cancelMountRetryTimer = runtimeScheduler.timeout(() => {
    cancelMountRetryTimer = null;
    if (!lifecycleActive() || state.minimized || state.root || !isChatRoute()) return;
    ensureRoot();
    if (!state.root && attempt < ROUTE_MOUNT_RETRY_DELAYS_MS.length - 1) scheduleMountRetry(attempt + 1);
  }, delayMs);
}
function observeEnablement() {
  const storageListener = (changes, area) => {
    if (area === "sync") {
      applySoundSettingChanges(changes);
      return;
    }
    if (area !== "local") return;
    if (changes[SETTINGS_THEME_KEY]) {
      state.theme = normalizeThemeMode(changes[SETTINGS_THEME_KEY].newValue);
      applyTheme();
    }
    if (changes["milxdy.reminetChat.enabled"]) {
      state.enabled = changes["milxdy.reminetChat.enabled"].newValue === true;
      if (!state.enabled) {
        destroy();
        return;
      }
      ensureRoot();
      void refreshAuthAndHistory(true);
    }
  };
  chrome.storage.onChanged.addListener(storageListener);
  addRuntimeDisposable(() => chrome.storage.onChanged.removeListener(storageListener));
}
function destroy() {
  cancelMountRetryTimer?.();
  cancelMountRetryTimer = null;
  clearSocketStaleTimer();
  closeSocket();
  cancelSendResetTimer?.();
  cancelSendResetTimer = null;
  for (const cancelTimer of pokeCountdownTimers.values()) cancelTimer();
  pokeCountdownTimers.clear();
  pokeButtonsByUsername.clear();
  removePseudoChatRow();
  restoreNativeDmPane();
  state.messages = [];
  state.users.clear();
  state.pendingAttachments = [];
  state.composerError = "";
  state.replyTo = null;
  state.signedIn = false;
  state.loading = false;
  state.loadingOlder = false;
  state.hasMoreOlder = true;
  state.showOlderButton = false;
  state.sending = false;
  state.recoveryInFlight = false;
  state.recoveryVisibleState = "none";
  state.recoveryMessage = "";
  state.hostImageViewerOpen = false;
  state.root?.remove();
  state.root = null;
  state.mountMode = null;
  state.messagesSelected = false;
}
function isSupportedRoute() {
  return location.pathname === "/" || location.pathname === "/home" || location.pathname === "/notifications" || isMessagesRoute() || /^\/[^/]+\/status\/\d+/.test(location.pathname) || isProfileRoute();
}
function isChatRoute() {
  if (isMessagesRoute()) return state.messagesSelected;
  return isSupportedRoute();
}
function isMessagesRoute() {
  return location.pathname === "/messages" || location.pathname.startsWith("/messages/") || location.pathname.startsWith("/i/chat");
}
function isProfileRoute() {
  const match = location.pathname.match(/^\/([^/?#]+)\/?$/);
  if (!match) return false;
  return !(/* @__PURE__ */ new Set([
    "compose",
    "explore",
    "home",
    "i",
    "jobs",
    "messages",
    "notifications",
    "search",
    "settings"
  ])).has(match[1].toLowerCase());
}
function ensureRoot() {
  if (!state.enabled) return;
  if (!isSupportedRoute()) {
    removePseudoChatRow();
    restoreNativeDmPane();
    if (state.root) {
      closeSocket();
      state.root.remove();
      state.root = null;
      state.mountMode = null;
    }
    return;
  }
  const existing = document.getElementById(ROOT_ID2);
  const mountTarget = findMountTarget();
  if (isMessagesRoute()) {
    ensurePseudoChatRow();
  } else {
    removePseudoChatRow();
    state.messagesSelected = false;
    restoreNativeDmPane();
  }
  if (state.minimized) {
    if (existing) {
      closeSocket();
      existing.remove();
    }
    state.root = null;
    state.mountMode = null;
    restoreNativeDmPane();
    updatePseudoChatRowState();
    updateDockState();
    return;
  }
  if (!isChatRoute()) {
    if (existing) {
      closeSocket();
      existing.remove();
    }
    state.root = null;
    state.mountMode = null;
    restoreNativeDmPane();
    updatePseudoChatRowState();
    return;
  }
  if (!mountTarget) {
    if (existing) {
      closeSocket();
      existing.remove();
    }
    state.root = null;
    state.mountMode = null;
    if (isMessagesRoute()) restoreNativeDmPane();
    return;
  }
  const root = existing || createRoot();
  root.classList.add("milxdy-overlay-app-shell");
  root.querySelector(".milxdy-chat-card")?.classList.add("milxdy-overlay-app-card");
  root.querySelector(".milxdy-chat-header")?.classList.add("milxdy-overlay-app-header");
  const mount = isMessagesRoute() ? "messages" : "rail";
  const changed = !existing || root.parentElement !== mountTarget || root.dataset.mount !== mount;
  if (root.parentElement !== mountTarget) {
    mountTarget.appendChild(root);
  }
  root.dataset.mount = mount;
  state.root = root;
  state.mountMode = mount;
  applyHostImageViewerState();
  if (mount === "messages") hideNativeDmPaneContent(mountTarget, root);
  else restoreNativeDmPane();
  updatePseudoChatRowState();
  applyTheme();
  applyLayout();
  if (changed) render();
}
function findMountTarget() {
  if (isMessagesRoute()) return findDmConversationPane();
  return document.body;
}
function findDmContainer() {
  return document.querySelector('[data-testid="dm-container"]') || document.querySelector('[aria-label="Timeline: Messages"]') || document.querySelector('main[role="main"]');
}
function findDmListMount() {
  const container = findDmContainer();
  if (!container) return null;
  const conversationRow = findFirstDmConversationRow();
  if (conversationRow?.parentElement && container.contains(conversationRow.parentElement)) return conversationRow.parentElement;
  const existing = document.getElementById(PSEUDO_ROW_ID);
  if (existing?.parentElement && container.contains(existing.parentElement)) return existing.parentElement;
  const timeline = findMessagesTimeline();
  const firstCell = firstMessagesTimelineCell(timeline);
  if (firstCell?.parentElement && container.contains(firstCell.parentElement)) return firstCell.parentElement;
  return timeline?.querySelector(":scope > div") || timeline;
}
function findFirstDmConversationRow() {
  const container = findDmContainer();
  const timeline = findMessagesTimeline();
  const root = timeline || container || document;
  const timelineCell = firstMessagesTimelineCell(root);
  if (timelineCell) return timelineCell;
  const link = Array.from(root.querySelectorAll('a[href^="/messages/"], a[href^="/i/chat/"]')).find((candidate) => isConversationHref(candidate.getAttribute("href")) && candidate.offsetWidth > 0 && candidate.offsetHeight > 0) || null;
  if (!link) return null;
  return link.closest('[data-testid="cellInnerDiv"], [role="link"], [role="button"], [data-testid="conversation"]') || link.closest("a") || link;
}
function isConversationHref(value) {
  if (!value) return false;
  if (value === "/messages" || value === "/messages/compose") return false;
  return /^\/messages\/[^/?#]+/.test(value) || /^\/i\/chat\/[^/?#]+/.test(value);
}
function findMessagesTimeline() {
  const container = findDmContainer();
  if (!container) return null;
  return Array.from(document.querySelectorAll('[aria-label="Timeline: Messages"]')).find((element) => (container.contains(element) || element.contains(container)) && element.offsetWidth >= 240 && element.offsetHeight >= 80) || null;
}
function firstMessagesTimelineCell(root) {
  if (!root) return null;
  return Array.from(root.querySelectorAll('[data-testid="cellInnerDiv"]')).find((candidate) => isLikelyDmConversationRow(candidate) || isUsableMessagesTimelineCell(candidate)) || null;
}
function isLikelyDmConversationRow(element) {
  if (element.id === PSEUDO_ROW_ID || element.querySelector(`#${PSEUDO_ROW_ID}`)) return false;
  const rect = element.getBoundingClientRect();
  if (rect.width < 240 || rect.height < 56) return false;
  if (element.querySelector('input, textarea, [role="searchbox"]')) return false;
  const link = element.querySelector('a[href^="/messages/"], a[href^="/i/chat/"]');
  if (isConversationHref(link?.getAttribute("href") || null)) return true;
  const text = (element.textContent || "").trim();
  const hasAvatar = Boolean(element.querySelector('img, [data-testid*="UserAvatar"], [aria-label*="profile" i]'));
  return hasAvatar && text.length > 0;
}
function isUsableMessagesTimelineCell(element) {
  if (element.id === PSEUDO_ROW_ID || element.querySelector(`#${PSEUDO_ROW_ID}`)) return false;
  if (element.querySelector('input, textarea, [role="searchbox"]')) return false;
  const rect = element.getBoundingClientRect();
  if (rect.width < 240 || rect.height < 40) return false;
  return Boolean((element.textContent || "").trim());
}
function findDmConversationPane() {
  const container = findDmContainer();
  if (!container) return null;
  const panel = container.querySelector('[data-testid="dm-conversation-panel"]');
  if (panel && panel.offsetWidth >= 320) return panel;
  const candidates = Array.from(container.querySelectorAll('[role="region"], main, section, div')).filter((element) => element.id !== ROOT_ID2 && element.offsetWidth >= 320 && element.offsetHeight >= 260);
  const listMount = findDmListMount();
  return candidates.filter((element) => element !== listMount && !element.contains(listMount)).sort((left, right) => right.offsetWidth * right.offsetHeight - left.offsetWidth * left.offsetHeight)[0] || null;
}
function ensurePseudoChatRow() {
  const mount = findDmListMount();
  if (!mount) {
    removePseudoChatRow();
    return;
  }
  const before = findFirstDmConversationRow();
  const row = document.getElementById(PSEUDO_ROW_ID) || createPseudoChatRow();
  if (before?.parentElement === mount) {
    const nativeRowIsBeforePseudoRow = (before.compareDocumentPosition(row) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0;
    if (row.parentElement !== mount || nativeRowIsBeforePseudoRow) {
      mount.insertBefore(row, before);
    }
  } else if (row.parentElement !== mount || row !== mount.firstElementChild) {
    mount.insertBefore(row, mount.firstElementChild);
  }
  updatePseudoChatRowState();
}
function createPseudoChatRow() {
  const row = document.createElement("button");
  const logoUrl = REMINET_CHAT_ICON;
  row.id = PSEUDO_ROW_ID;
  row.type = "button";
  row.setAttribute("role", "link");
  row.dataset.milxdyReminetChatRow = "true";
  row.setAttribute("aria-label", "Open RemiliaNET Chat in milXdy");
  row.innerHTML = `
    <span class="milxdy-chat-pseudo-avatar" aria-hidden="true"><img src="${escapeHtml(logoUrl)}" alt=""></span>
    <span class="milxdy-chat-pseudo-copy">
      <strong>RemiliaNET Chat</strong>
      <span>RemiNet Global Chat</span>
    </span>
  `;
  row.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    state.messagesSelected = true;
    state.minimized = false;
    ensureRoot();
    void refreshAuthAndHistory();
  });
  return row;
}
function updatePseudoChatRowState() {
  const row = document.getElementById(PSEUDO_ROW_ID);
  if (!row) return;
  row.dataset.selected = String(state.messagesSelected);
  row.setAttribute("aria-pressed", String(state.messagesSelected));
}
function removePseudoChatRow() {
  document.getElementById(PSEUDO_ROW_ID)?.remove();
}
function hideNativeDmPaneContent(pane, root) {
  for (const child of Array.from(pane.children)) {
    if (child === root || !(child instanceof HTMLElement)) continue;
    child.setAttribute(NATIVE_DM_HIDDEN_ATTR, "true");
    hiddenNativeDmElements.add(child);
  }
}
function restoreNativeDmPane() {
  for (const element of Array.from(hiddenNativeDmElements)) {
    element.removeAttribute(NATIVE_DM_HIDDEN_ATTR);
    hiddenNativeDmElements.delete(element);
  }
}
function observeMessagesSelection() {
  const selectionListener = (event) => {
    if (!state.messagesSelected || !isMessagesRoute()) return;
    const target = event.target instanceof Element ? event.target : null;
    if (!target || target.closest(`#${PSEUDO_ROW_ID}`) || target.closest(`#${ROOT_ID2}`)) return;
    if (!findNativeDmSelectionTarget(target)) return;
    clearMessagesSelection();
  };
  document.addEventListener("click", selectionListener, true);
  addRuntimeDisposable(() => document.removeEventListener("click", selectionListener, true));
}
function observeMessagesList() {
  let cancelCheckTimer = null;
  const scheduleCheck = () => {
    if (!lifecycleActive() || cancelCheckTimer) return;
    cancelCheckTimer = runtimeScheduler.timeout(() => {
      cancelCheckTimer = null;
      if (!lifecycleActive()) return;
      if (!isMessagesRoute()) {
        removePseudoChatRow();
        return;
      }
      ensurePseudoChatRow();
    }, 150);
  };
  const observer = new MutationObserver(scheduleCheck);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class", "data-testid", "href", "style"],
    childList: true,
    subtree: true
  });
  window.addEventListener("scroll", scheduleCheck, true);
  addRuntimeDisposable(() => {
    cancelCheckTimer?.();
    cancelCheckTimer = null;
    observer.disconnect();
    window.removeEventListener("scroll", scheduleCheck, true);
  });
}
function findNativeDmSelectionTarget(target) {
  const link = target.closest('a[href^="/messages/"], a[href^="/i/chat/"]');
  if (isConversationHref(link?.getAttribute("href") || null)) return link;
  const row = target.closest('[data-testid="cellInnerDiv"], [role="link"], [role="button"], [data-testid="conversation"]');
  if (!row || row.id === PSEUDO_ROW_ID || row.querySelector(`#${PSEUDO_ROW_ID}`)) return null;
  return isLikelyDmConversationRow(row) ? row : null;
}
function clearMessagesSelection() {
  state.messagesSelected = false;
  state.minimized = true;
  closeSocket();
  state.root?.remove();
  state.root = null;
  state.mountMode = null;
  restoreNativeDmPane();
  updatePseudoChatRowState();
  updateDockState();
}
function observeHostImageViewer() {
  let cancelCheckTimer = null;
  const scheduleCheck = () => {
    if (!lifecycleActive() || cancelCheckTimer) return;
    cancelCheckTimer = runtimeScheduler.timeout(() => {
      cancelCheckTimer = null;
      updateHostImageViewerState();
    }, 50);
  };
  const observer = new MutationObserver(scheduleCheck);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["aria-label", "aria-modal", "data-testid", "role"],
    childList: true,
    subtree: true
  });
  window.addEventListener("popstate", scheduleCheck);
  window.addEventListener("hashchange", scheduleCheck);
  addRuntimeDisposable(() => {
    cancelCheckTimer?.();
    cancelCheckTimer = null;
    observer.disconnect();
    window.removeEventListener("popstate", scheduleCheck);
    window.removeEventListener("hashchange", scheduleCheck);
  });
  updateHostImageViewerState();
}
function updateHostImageViewerState() {
  const open2 = isHostImageViewerOpen();
  if (state.hostImageViewerOpen === open2) {
    applyHostImageViewerState();
    return;
  }
  state.hostImageViewerOpen = open2;
  applyHostImageViewerState();
}
function applyHostImageViewerState() {
  if (!state.root) return;
  state.root.dataset.hostImageViewerOpen = String(state.hostImageViewerOpen);
}
function isHostImageViewerOpen() {
  return Array.from(document.querySelectorAll('[role="dialog"], [aria-modal="true"]')).some(isLikelyHostImageViewerDialog);
}
function isLikelyHostImageViewerDialog(dialog) {
  if (dialog.closest(`#${ROOT_ID2}`) || !isVisibleElement(dialog)) return false;
  const hasCloseControl = Boolean(dialog.querySelector('[aria-label="Close"], [data-testid="app-bar-close"], [data-testid="close"]'));
  if (!hasCloseControl) return false;
  return isXPhotoRoute() || hasXPhotoLink(dialog) || hasXMediaViewerSignature(dialog);
}
function isXPhotoRoute() {
  return /\/photo\/\d+(?:$|[/?#])/.test(location.pathname);
}
function hasXPhotoLink(dialog) {
  return Boolean(dialog.querySelector('a[href*="/photo/"]'));
}
function hasXMediaViewerSignature(dialog) {
  const swipeContainer = dialog.querySelector('[data-testid="swipe-to-dismiss"]');
  if (!swipeContainer) return false;
  return Boolean(swipeContainer.querySelector(
    [
      'img[src*="pbs.twimg.com/media"]',
      'img[src*="twimg.com/media"]',
      "video"
    ].join(", ")
  ));
}
function isVisibleElement(element) {
  const rect = element.getBoundingClientRect();
  return rect.width > 0 && rect.height > 0 && getComputedStyle(element).visibility !== "hidden";
}
function createRoot() {
  const root = document.createElement("section");
  root.id = ROOT_ID2;
  root.className = "milxdy-overlay-app-shell";
  prepareOverlayAppRoot(root);
  root.innerHTML = `
    <div class="milxdy-chat-card milxdy-overlay-app-card">
      <header class="milxdy-chat-header milxdy-overlay-app-header">
        <div>
          <strong>RemiliaNET Chat</strong>
          <span data-role="status">Connecting...</span>
        </div>
        <div class="milxdy-chat-header-actions">
          <button type="button" data-role="refresh" title="Refresh chat">Refresh</button>
          <button type="button" data-role="minimize" title="Minimize chat" aria-label="Minimize chat">-</button>
        </div>
      </header>
      <div class="milxdy-chat-surface-notice">RemiNet Global Chat</div>
      <div class="milxdy-chat-load-older" data-role="load-older" hidden></div>
      <div class="milxdy-chat-messages" data-role="messages"></div>
      <div class="milxdy-chat-attachment-preview" data-role="attachments" hidden></div>
      <div class="milxdy-chat-error" data-role="error" hidden></div>
      <div class="milxdy-chat-reply-preview" data-role="reply" hidden></div>
      <form class="milxdy-chat-composer" data-role="form">
        <input data-role="file" type="file" accept="image/*,video/mp4,video/webm,video/quicktime" hidden>
        <button data-role="attach" data-chat-action="attach" type="button" title="Attach media">+</button>
        <input data-role="input" type="text" maxlength="500" autocomplete="off" placeholder="Say something">
        <button data-role="send" type="submit">Send</button>
      </form>
      <div class="milxdy-chat-resize-grip" data-role="resize" data-resize-axis="y" title="Drag to resize chat height"></div>
      <div class="milxdy-chat-resize-corner milxdy-chat-resize-corner-left" data-role="resize" data-resize-axis="both" data-resize-side="left" title="Drag to resize chat"></div>
      <div class="milxdy-chat-resize-corner milxdy-chat-resize-corner-right" data-role="resize" data-resize-axis="both" data-resize-side="right" title="Drag to resize chat"></div>
      <div class="milxdy-chat-resize-edge milxdy-chat-resize-edge-side" data-role="resize" data-resize-axis="x" title="Drag to resize chat width"></div>
    </div>
  `;
  root.querySelector('[data-role="refresh"]')?.addEventListener("click", () => {
    void refreshAuthAndHistory(true);
  });
  root.querySelector('[data-role="minimize"]')?.addEventListener("click", () => {
    closeChatPanel();
  });
  for (const handle of Array.from(root.querySelectorAll('[data-role="resize"]'))) {
    handle.addEventListener("pointerdown", startResize);
  }
  root.querySelector(".milxdy-chat-header")?.addEventListener("pointerdown", startDrag);
  root.querySelector('[data-role="form"]')?.addEventListener("submit", (event) => {
    event.preventDefault();
    void submitMessage();
  });
  root.querySelector('[data-role="file"]')?.addEventListener("change", (event) => {
    const input = event.currentTarget;
    if (!input) return;
    void addPendingFiles(input.files);
    input.value = "";
  });
  root.addEventListener("paste", (event) => {
    const files = Array.from(event.clipboardData?.files || []).filter((file) => file.type.startsWith("image/"));
    if (!files.length) return;
    event.preventDefault();
    void addPendingFiles(files);
  });
  root.addEventListener("click", (event) => {
    const target = event.target instanceof Element ? event.target : null;
    const action = target?.closest("[data-chat-action]");
    if (!action) return;
    event.preventDefault();
    const kind = action.dataset.chatAction;
    if (kind === "attach") root.querySelector('[data-role="file"]')?.click();
    if (kind === "remove-attachment") removePendingAttachment(action.dataset.attachmentId || "");
    if (kind === "react") reactToMessage(Number(action.dataset.messageId), action.dataset.emoji || "");
    if (kind === "reply") setReplyTo(Number(action.dataset.messageId));
    if (kind === "cancel-reply") clearReplyTo();
    if (kind === "poke") void pokeUser(action.dataset.username || "");
    if (kind === "load-older") void loadOlderMessages();
    if (kind === "retry-session") void recoverChatConnection("manual-retry", { visible: true, force: true });
  });
  return root;
}
async function refreshAuthAndHistory(force = false) {
  if (!lifecycleActive()) return;
  if (state.minimized) return;
  if (!state.enabled || !isChatRoute() || state.loading && !force) return;
  state.loading = true;
  state.recoveryVisibleState = "none";
  state.recoveryMessage = "";
  if (force) {
    state.hasMoreOlder = true;
    state.showOlderButton = false;
  }
  renderStatus("Checking RemiNet session...");
  const auth = await runtimeSendMessage({ type: "reminetChat:authStatus" }, "reminetChat:authStatus").then(asRecord).catch(() => null);
  if (!lifecycleActive()) return;
  state.signedIn = Boolean(auth?.signedIn);
  state.currentUser = state.signedIn ? normalizeCurrentUser(auth?.user) : null;
  if (!state.signedIn) {
    state.loading = false;
    closeSocket();
    setRecoveryVisibleState("auth-required", "Reconnect / Retry session");
    render();
    return;
  }
  const history = await runtimeSendMessage({ type: "reminetChat:getHistory", limit: HISTORY_PAGE_SIZE }, "reminetChat:getHistory").then(asRecord).catch((error) => asRecord({ ok: false, error: String(error) }));
  if (!lifecycleActive()) return;
  if (history.ok) {
    ingestApiPayload(history.data);
    sortAndTrimMessages();
    state.hasMoreOlder = state.messages.some((message) => message.id > 0);
    renderStatus("Live");
    connectSocket();
  } else {
    if (history.authRequired) setRecoveryVisibleState("auth-required", "Reconnect / Retry session");
    else renderStatus("Could not load chat.");
  }
  state.loading = false;
  render();
}
async function loadOlderMessages() {
  if (!lifecycleActive()) return;
  if (!state.signedIn || state.loadingOlder || state.messages.length === 0) return;
  const before = oldestMessageId();
  if (!before) return;
  const scroller = state.root?.querySelector('[data-role="messages"]') || null;
  const previousHeight = scroller?.scrollHeight || 0;
  const previousTop = scroller?.scrollTop || 0;
  const previousIds = new Set(state.messages.map((message) => message.id));
  state.loadingOlder = true;
  render();
  const history = await runtimeSendMessage({ type: "reminetChat:getHistory", limit: HISTORY_PAGE_SIZE, before }, "reminetChat:getHistoryOlder").then(asRecord).catch((error) => asRecord({ ok: false, error: String(error) }));
  if (!lifecycleActive()) return;
  if (history.ok) {
    const historyCount = countPayloadMessages(history.data);
    ingestApiPayload(history.data);
    sortAndTrimMessages("oldest");
    const addedMessages = state.messages.some((message) => !previousIds.has(message.id));
    state.hasMoreOlder = addedMessages;
    state.showOlderButton = state.hasMoreOlder;
  } else {
    state.hasMoreOlder = false;
    state.showOlderButton = false;
    renderStatus(history.authRequired ? "Sign in to RemiliaNET." : "Could not load older chat.");
  }
  state.loadingOlder = false;
  render();
  window.requestAnimationFrame(() => {
    if (!lifecycleActive()) return;
    const nextScroller = state.root?.querySelector('[data-role="messages"]') || null;
    if (!nextScroller) return;
    const delta = nextScroller.scrollHeight - previousHeight;
    nextScroller.scrollTop = Math.max(0, previousTop + delta);
  });
}
function ingestApiPayload(payload) {
  if (!payload || typeof payload !== "object") return;
  const record = payload;
  if (record.global && typeof record.global === "object") ingestApiPayload(record.global);
  if (record.data && typeof record.data === "object") ingestApiPayload(record.data);
  ingestUsers(record.users);
  ingestMessages(record.messages);
}
function ingestUsers(value) {
  if (!value || typeof value !== "object") return;
  const entries = Array.isArray(value) ? value.map((user) => {
    const record = objectValue(user);
    return [String(record.id ?? record.userId ?? record.user_id), user];
  }) : Object.entries(value);
  for (const [id, user] of entries) {
    const numeric = Number(id);
    if (!Number.isFinite(numeric) || !user || typeof user !== "object") continue;
    const next = user;
    state.users.set(numeric, { ...state.users.get(numeric), ...next });
    queueProfileLookup(numeric, next);
  }
}
function ingestMessages(value) {
  if (!value || typeof value !== "object") return;
  const entries = Array.isArray(value) ? value.map((message) => [String(objectValue(message).id), message]) : Object.entries(value);
  for (const [id, message] of entries) {
    if (!message || typeof message !== "object") continue;
    ingestMessageUser(message);
    const next = normalizeMessage(Number(id), message);
    if (next) upsertMessage(next);
  }
}
function ingestMessageUser(message) {
  const author = message.author ?? message.user ?? message.sender;
  if (!author || typeof author !== "object") return;
  const record = author;
  const authorId = numberOrUndefined(message.authorId ?? message.author_id ?? record.id ?? record.userId ?? record.user_id);
  if (!authorId) return;
  state.users.set(authorId, { ...state.users.get(authorId), ...record });
  queueProfileLookup(authorId, record);
}
function normalizeMessage(id, value) {
  const messageId = Number(value.id ?? id);
  if (!Number.isFinite(messageId)) return null;
  return {
    id: messageId,
    chatId: numberOrUndefined(value.chatId ?? value.chat_id),
    chat_id: numberOrUndefined(value.chat_id ?? value.chatId),
    authorId: numberOrUndefined(value.authorId ?? value.author_id ?? value.userId ?? value.user_id),
    author_id: numberOrUndefined(value.author_id ?? value.authorId ?? value.user_id ?? value.userId),
    userId: numberOrUndefined(value.userId ?? value.user_id ?? value.authorId ?? value.author_id),
    user_id: numberOrUndefined(value.user_id ?? value.userId ?? value.author_id ?? value.authorId),
    body: typeof value.body === "string" ? value.body : "",
    createdAt: numberOrUndefined(value.createdAt ?? value.created_at),
    created_at: numberOrUndefined(value.created_at ?? value.createdAt),
    isDeleted: Boolean(value.isDeleted ?? value.is_deleted),
    is_deleted: Boolean(value.is_deleted ?? value.isDeleted),
    images: normalizeImages(value.images),
    video: normalizeMedia(value.video),
    reactions: normalizeReactions(value.reactions),
    replyToMessageId: numberOrNull(value.replyToMessageId ?? value.reply_to_message_id ?? value.inReplyToId ?? value.in_reply_to_id),
    reply_to_message_id: numberOrNull(value.reply_to_message_id ?? value.replyToMessageId ?? value.in_reply_to_id ?? value.inReplyToId),
    inReplyToId: numberOrUndefined(value.inReplyToId ?? value.in_reply_to_id ?? value.replyToMessageId ?? value.reply_to_message_id),
    in_reply_to_id: numberOrUndefined(value.in_reply_to_id ?? value.inReplyToId ?? value.reply_to_message_id ?? value.replyToMessageId),
    replyTo: normalizeReplyReference(value.replyTo ?? value.replyToMessage ?? value.parentMessage),
    reply_to: normalizeReplyReference(value.reply_to ?? value.reply_to_message ?? value.parent_message),
    inReplyTo: normalizeReplyReference(value.inReplyTo ?? value.inReplyToMessage),
    in_reply_to: normalizeReplyReference(value.in_reply_to ?? value.in_reply_to_message)
  };
}
function normalizeImages(value) {
  if (!Array.isArray(value)) return null;
  return value.map(normalizeMedia).filter((item) => Boolean(item));
}
function normalizeMedia(value) {
  if (!value || typeof value !== "object") return null;
  const record = value;
  return {
    mediaId: numberOrNull(record.mediaId ?? record.media_id),
    media_id: numberOrNull(record.media_id ?? record.mediaId),
    url: stringOrNull(record.url ?? record.src ?? record.mediaUrl ?? record.media_url ?? record.videoUrl ?? record.video_url ?? record.sourceUrl ?? record.source_url),
    width: numberOrNull(record.width),
    height: numberOrNull(record.height),
    mimeType: stringOrNull(record.mimeType ?? record.mime_type),
    mime_type: stringOrNull(record.mime_type ?? record.mimeType),
    thumbnailUrl: stringOrNull(record.thumbnailUrl ?? record.thumbnail_url ?? record.thumbUrl ?? record.thumb_url ?? record.posterUrl ?? record.poster_url),
    thumbnail_url: stringOrNull(record.thumbnail_url ?? record.thumbnailUrl ?? record.thumb_url ?? record.thumbUrl ?? record.poster_url ?? record.posterUrl)
  };
}
function normalizeReactions(value) {
  if (!Array.isArray(value)) return null;
  return value.map((item) => {
    const record = objectValue(item);
    const user = normalizeReactionUser(record.user ?? record.author ?? record.profile);
    return {
      userId: numberOrUndefined(record.userId ?? record.user_id),
      user_id: numberOrUndefined(record.user_id ?? record.userId),
      user,
      username: stringOrUndefined(record.username ?? record.userName ?? record.user_name ?? record.handle),
      handle: stringOrUndefined(record.handle ?? record.userHandle ?? record.user_handle),
      name: stringOrUndefined(record.name ?? record.displayName ?? record.display_name),
      emoji: normalizeReactionEmoji(stringOrUndefined(record.emoji ?? record.reaction))
    };
  }).filter((item) => item.emoji);
}
function normalizeReactionEmoji(value) {
  if (typeof value !== "string") return "";
  const normalized = value.trim().replace(/\ufe0f/g, "");
  return REACTION_ALIASES.get(normalized) || normalized;
}
function normalizeReactionUser(value) {
  return value && typeof value === "object" ? value : null;
}
function normalizeReplyReference(value) {
  if (!value || typeof value !== "object") return null;
  const record = value;
  const id = numberOrUndefined(record.id ?? record.messageId ?? record.message_id);
  const authorId = numberOrUndefined(record.authorId ?? record.author_id ?? record.userId ?? record.user_id);
  const body = stringOrUndefined(record.body ?? record.text ?? record.message);
  if (!id) return null;
  return {
    id,
    authorId,
    author_id: authorId,
    body: body || ""
  };
}
function upsertMessage(message) {
  if ((message.chatId ?? message.chat_id) !== CHAT_ID) return;
  const index = state.messages.findIndex((item) => item.id === message.id);
  if (index >= 0) state.messages[index] = { ...state.messages[index], ...message };
  else state.messages.push(message);
}
function connectSocket() {
  if (!lifecycleActive() || document.hidden || state.socketState === "open" || state.socketState === "connecting") return;
  state.reconnectAttempts += 1;
  recordChatDiagnostic("socket.connect", { attempt: state.reconnectAttempts, route: location.pathname });
  if (!state.socketPort) {
    try {
      state.socketPort = chrome.runtime.connect({ name: SOCKET_PORT_NAME });
    } catch {
      void recoverChatConnection("port-connect-failed", { visible: true });
      return;
    }
    state.socketPort.onMessage.addListener(handleSocketPortMessage);
    state.socketPort.onDisconnect.addListener(() => {
      state.socketPort = null;
      state.socketState = "closed";
      clearSocketStaleTimer();
      void recoverChatConnection("port-disconnect", { visible: false });
    });
  }
  state.socketState = "connecting";
  state.socketPort.postMessage({ type: "connect" });
  markSocketActivity("connect-request");
}
function closeSocket() {
  cancelReconnectTimer?.();
  cancelReconnectTimer = null;
  state.reconnectTimer = null;
  clearSocketStaleTimer();
  if (state.socketPort) {
    try {
      state.socketPort.postMessage({ type: "close" });
      state.socketPort.disconnect();
    } catch {
    }
  }
  state.socketPort = null;
  state.socketState = "closed";
}
function markSocketActivity(reason) {
  state.lastSocketActivityAt = Date.now();
  recordChatDiagnostic("socket.activity", { reason, socketState: state.socketState, at: state.lastSocketActivityAt });
  scheduleSocketStaleTimer();
}
function scheduleSocketStaleTimer() {
  clearSocketStaleTimer();
  if (!lifecycleActive() || document.hidden || state.socketState !== "open") return;
  const dueIn = Math.max(1e3, state.lastSocketActivityAt + SOCKET_STALE_TIMEOUT_MS - Date.now());
  cancelStaleTimer = runtimeScheduler.timeout(() => {
    cancelStaleTimer = null;
    state.staleTimer = null;
    if (!lifecycleActive() || document.hidden || state.socketState !== "open") return;
    const idleMs = Date.now() - state.lastSocketActivityAt;
    if (idleMs >= SOCKET_STALE_TIMEOUT_MS) {
      void recoverChatConnection("socket-stale-timeout", { visible: false });
    } else {
      scheduleSocketStaleTimer();
    }
  }, dueIn);
  state.staleTimer = -1;
}
function clearSocketStaleTimer() {
  cancelStaleTimer?.();
  cancelStaleTimer = null;
  if (state.staleTimer !== null) {
    state.staleTimer = null;
  }
}
async function recoverChatConnection(reason, options = {}) {
  if (!lifecycleActive() || !isChatRoute()) return;
  if (document.hidden && !options.force) return;
  if (!options.force && state.recoveryInFlight) return;
  const now = Date.now();
  if (!options.force && now - state.lastRecoveryAt < SOCKET_RECOVERY_MIN_GAP_MS) return;
  state.lastRecoveryAt = now;
  state.recoveryInFlight = true;
  if (options.visible) setRecoveryVisibleState("recovering", "Checking RemiNet session...");
  else renderStatus("Reconnecting...");
  recordChatDiagnostic("recovery.start", { reason, visible: Boolean(options.visible), socketState: state.socketState });
  closeSocket();
  const auth = await runtimeSendMessage({ type: "reminetChat:authStatus" }, "reminetChat:recoveryAuthStatus").then(asRecord).catch((error) => asRecord({ ok: false, error: String(error) }));
  if (!lifecycleActive()) return;
  const signedIn = Boolean(auth?.signedIn);
  recordChatDiagnostic("recovery.auth", { reason, signedIn, ok: auth?.ok !== false, error: auth?.error });
  state.signedIn = signedIn;
  state.currentUser = signedIn ? normalizeCurrentUser(auth?.user) : null;
  if (!signedIn) {
    state.recoveryInFlight = false;
    setRecoveryVisibleState("auth-required", "Reconnect / Retry session");
    recordChatDiagnostic("recovery.finalState", { reason, state: "auth-required" });
    render();
    return;
  }
  const history = await runtimeSendMessage({ type: "reminetChat:getHistory", limit: RECENT_REFRESH_LIMIT }, "reminetChat:recoveryHistory").then(asRecord).catch((error) => asRecord({ ok: false, error: String(error) }));
  if (!lifecycleActive()) return;
  if (history.ok) {
    ingestApiPayload(history.data);
    sortAndTrimMessages();
    state.recoveryVisibleState = "none";
    state.recoveryMessage = "";
    connectSocket();
    renderStatus("Live");
    recordChatDiagnostic("recovery.finalState", { reason, state: "reconnected", messages: state.messages.length });
  } else if (history.authRequired) {
    state.signedIn = false;
    setRecoveryVisibleState("auth-required", "Reconnect / Retry session");
    recordChatDiagnostic("recovery.finalState", { reason, state: "auth-required-history" });
  } else {
    setRecoveryVisibleState("failed", "Reconnect / Retry session");
    recordChatDiagnostic("recovery.finalState", { reason, state: "failed", error: history.error, status: history.status });
  }
  state.recoveryInFlight = false;
  render();
}
function handleSocketFrame(data) {
  if (typeof data !== "string") return;
  let frame;
  try {
    frame = JSON.parse(data);
  } catch {
    return;
  }
  const payload = frame.payload;
  if (frame.type === "deliver" || frame.type === "message_edit" || frame.type === "reaction") {
    const previousMessages = new Map(state.messages.map((message) => [message.id, message]));
    ingestApiPayload(payload);
    const messageId = payload && typeof payload === "object" ? Number(payload.message_id) : NaN;
    if (Number.isFinite(messageId)) removeOptimisticForServerEcho(messageId);
    playSocketFrameSound(frame.type, payload, previousMessages);
    sortAndTrimMessages();
    render();
  }
  if (frame.type === "message_delete" && payload && typeof payload === "object") {
    const id = Number(payload.message_id);
    const message = state.messages.find((item) => item.id === id);
    if (message) message.isDeleted = true;
    render();
  }
  if (frame.type === "error") {
    const message = payload && typeof payload === "object" ? String(payload.message || "") : "";
    renderStatus(message || "Chat error.");
  }
}
async function submitMessage() {
  if (!lifecycleActive()) return;
  const root = state.root;
  const input = root?.querySelector('[data-role="input"]');
  if (!input || state.sending) return;
  const text = input.value.trim();
  if (!text && state.pendingAttachments.length === 0) return;
  if (state.socketState !== "open") connectSocket();
  if (state.socketState !== "open") {
    renderStatus("Chat is reconnecting.");
    return;
  }
  state.sending = true;
  state.composerError = "";
  render();
  const uploaded = await uploadPendingAttachments();
  if (!lifecycleActive()) return;
  if (!uploaded.ok) {
    state.sending = false;
    state.composerError = uploaded.error;
    render();
    return;
  }
  const optimisticId = -Date.now();
  upsertMessage({
    id: optimisticId,
    chatId: CHAT_ID,
    authorId: currentUserId(),
    body: text,
    createdAt: Date.now(),
    images: uploaded.images,
    video: uploaded.video,
    inReplyToId: state.replyTo?.id,
    in_reply_to_id: state.replyTo?.id,
    replyTo: state.replyTo
  });
  sortAndTrimMessages();
  render();
  const mediaIds = [...uploaded.images.map(mediaId), mediaId(uploaded.video)].filter((id) => typeof id === "number");
  const inReplyToId = state.replyTo?.id;
  const sent = sendSocketPayload({
    type: "submit",
    payload: {
      chat_id: CHAT_ID,
      text,
      in_reply_to_id: Number.isFinite(inReplyToId) ? inReplyToId : void 0,
      media_ids: mediaIds.length ? mediaIds : void 0
    }
  });
  if (!sent) {
    state.sending = false;
    renderStatus("Chat is reconnecting.");
    render();
    return;
  }
  playChatSound("send");
  input.value = "";
  clearPendingAttachments();
  state.replyTo = null;
  cancelSendResetTimer?.();
  cancelSendResetTimer = runtimeScheduler.timeout(() => {
    cancelSendResetTimer = null;
    if (!lifecycleActive()) return;
    state.sending = false;
    render();
  }, 350);
}
function handleSocketPortMessage(message) {
  const record = asRecord(message);
  if (record.type === "socket:connecting") {
    state.socketState = "connecting";
    renderStatus("Connecting...");
    markSocketActivity("connecting");
    return;
  }
  if (record.type === "socket:open") {
    state.socketState = "open";
    state.reconnectAttempts = 0;
    state.recoveryVisibleState = "none";
    state.recoveryMessage = "";
    markSocketActivity("open");
    renderStatus("Live");
    render();
    return;
  }
  if (record.type === "socket:heartbeat") {
    if (record.ok === false) {
      void recoverChatConnection(String(record.reason || "heartbeat-not-open"), { visible: false });
      return;
    }
    markSocketActivity("heartbeat");
    return;
  }
  if (record.type === "socket:frame") {
    markSocketActivity("frame");
    handleSocketFrame(record.data);
    return;
  }
  if (record.type === "socket:close") {
    state.socketState = "closed";
    clearSocketStaleTimer();
    recordChatDiagnostic("socket.close", {
      code: record.code,
      reason: record.reason,
      wasClean: record.wasClean
    });
    void recoverChatConnection("socket-close", { visible: false });
    return;
  }
  if (record.type === "socket:error") {
    clearSocketStaleTimer();
    recordChatDiagnostic("socket.error", {
      error: record.error,
      reason: record.reason,
      authRequired: record.authRequired
    });
    if (record.authRequired) {
      state.signedIn = false;
      setRecoveryVisibleState("auth-required", "Reconnect / Retry session");
      render();
      return;
    }
    void recoverChatConnection(String(record.reason || "socket-error"), { visible: true });
  }
}
function sendSocketPayload(payload) {
  if (!state.socketPort || state.socketState !== "open") return false;
  try {
    state.socketPort.postMessage({ type: "send", payload });
    return true;
  } catch {
    state.socketState = "closed";
    void recoverChatConnection("send-port-failed", { visible: true });
    return false;
  }
}
function render() {
  const root = state.root;
  if (!root) {
    updateDockState();
    return;
  }
  const loadOlder = root.querySelector('[data-role="load-older"]');
  const messages = root.querySelector('[data-role="messages"]');
  const send = root.querySelector('[data-role="send"]');
  const input = root.querySelector('[data-role="input"]');
  const attachments = root.querySelector('[data-role="attachments"]');
  const error = root.querySelector('[data-role="error"]');
  const reply = root.querySelector('[data-role="reply"]');
  if (!loadOlder || !messages || !send || !input || !attachments || !error || !reply) return;
  root.dataset.minimized = String(state.minimized);
  root.dataset.side = state.side;
  updateDockState();
  const minimize = root.querySelector('[data-role="minimize"]');
  if (minimize) {
    minimize.textContent = state.minimized ? "+" : "-";
    minimize.title = state.minimized ? "Expand chat" : "Minimize chat";
    minimize.setAttribute("aria-label", minimize.title);
  }
  input.disabled = !state.signedIn;
  send.disabled = !state.signedIn || state.sending;
  if (!state.signedIn) {
    messages.innerHTML = renderReconnectState();
    attachments.hidden = true;
    error.hidden = true;
    reply.hidden = true;
    loadOlder.hidden = true;
    return;
  }
  if (state.loading && state.messages.length === 0) {
    loadOlder.hidden = true;
    messages.innerHTML = `<div class="milxdy-chat-empty">Loading chat...</div>`;
    return;
  }
  const atBottom = messages.scrollHeight - messages.scrollTop <= messages.clientHeight + 48;
  const canRequestOlder = state.loadingOlder || state.hasMoreOlder && state.messages.some((message) => message.id > 0);
  loadOlder.hidden = true;
  loadOlder.innerHTML = "";
  const messageHtml = groupMessages(state.messages.filter((message) => !message.isDeleted && !message.is_deleted)).map(renderMessageGroup).join("");
  const recoveryHtml = state.recoveryVisibleState !== "none" ? renderReconnectState() : "";
  messages.innerHTML = `${recoveryHtml}${canRequestOlder ? renderLoadOlderButton() : ""}${messageHtml || `<div class="milxdy-chat-empty">No messages yet.</div>`}`;
  attachments.hidden = state.pendingAttachments.length === 0;
  attachments.innerHTML = state.pendingAttachments.map(renderPendingAttachment).join("");
  error.hidden = !state.composerError;
  error.textContent = state.composerError;
  renderReplyPreview(reply);
  if (atBottom) messages.scrollTop = messages.scrollHeight;
  hydrateInlineMedia(messages);
  syncPokeCooldownButtons(root);
}
function renderStatus(text) {
  const status = state.root?.querySelector('[data-role="status"]');
  if (status) status.textContent = text;
}
function setRecoveryVisibleState(next, message) {
  state.recoveryVisibleState = next;
  state.recoveryMessage = message;
  renderStatus(message);
  recordChatDiagnostic("visibleState", { state: next, message });
}
function renderReconnectState() {
  const label = state.recoveryMessage || "Reconnect / Retry session";
  const copy = state.recoveryVisibleState === "recovering" ? "Checking your existing RemiliaNET browser session..." : state.recoveryVisibleState === "failed" ? "Chat connection stalled. Retry your current browser session." : "RemiliaNET needs your browser session again. Sign in if prompted, then retry.";
  const disabled = state.recoveryVisibleState === "recovering" ? " disabled" : "";
  return `
    <div class="milxdy-chat-empty milxdy-chat-reconnect">
      <span>${escapeHtml(copy)}</span>
      <button type="button" data-chat-action="retry-session"${disabled}>${escapeHtml(label)}</button>
      <a href="https://www.remilia.net/" target="_blank" rel="noopener noreferrer">Open RemiliaNET</a>
    </div>
  `;
}
function recordChatDiagnostic(key, value) {
  recordDiagnostic(key, {
    ...value,
    socketState: state.socketState,
    signedIn: state.signedIn,
    visibleState: state.recoveryVisibleState,
    updatedAt: Date.now()
  });
}
function renderLoadOlderButton() {
  const disabled = state.loadingOlder ? " disabled" : "";
  const label = state.loadingOlder ? "Loading..." : "Show more";
  return `
    <div class="milxdy-chat-load-older">
      <button type="button" data-chat-action="load-older"${disabled}>${label}</button>
    </div>
  `;
}
async function loadTheme() {
  const stored = await chrome.storage.local.get(SETTINGS_THEME_KEY).catch(() => ({}));
  if (!lifecycleActive()) return;
  state.theme = normalizeThemeMode(stored[SETTINGS_THEME_KEY]);
  applyTheme();
}
function closeChatPanel() {
  state.minimized = true;
  closeSocket();
  const root = state.root;
  state.root = null;
  state.mountMode = null;
  if (isMessagesRoute()) state.messagesSelected = false;
  restoreNativeDmPane();
  updatePseudoChatRowState();
  updateDockState();
  animateOverlayAppClose(root, () => root?.remove());
}
function updateDockState() {
  state.appFrame?.updateDock({
    badgeText: state.signedIn ? "" : "!",
    title: state.signedIn ? "RemiNet Chat" : "RemiNet Chat: sign in"
  });
}
async function loadSoundSettings() {
  const stored = await chrome.storage.sync.get({
    [SOUND_ENABLED_KEY]: true,
    [SOUND_VOLUME_KEY]: 0.55,
    [SOUND_SEND_KEY]: true,
    [SOUND_REACT_KEY]: true,
    [SOUND_REACT_TO_ME_KEY]: true,
    [SOUND_MESSAGE_KEY]: true,
    [SOUND_POKE_KEY]: true
  }).catch(() => ({}));
  if (!lifecycleActive()) return;
  state.soundEnabled = stored[SOUND_ENABLED_KEY] !== false;
  state.soundVolume = clampVolume(stored[SOUND_VOLUME_KEY]);
  state.soundSend = stored[SOUND_SEND_KEY] !== false;
  state.soundReact = stored[SOUND_REACT_KEY] !== false;
  state.soundReactToMe = stored[SOUND_REACT_TO_ME_KEY] !== false;
  state.soundMessage = stored[SOUND_MESSAGE_KEY] !== false;
  state.soundPoke = stored[SOUND_POKE_KEY] !== false;
}
function applySoundSettingChanges(changes) {
  if (changes[SOUND_ENABLED_KEY]) state.soundEnabled = changes[SOUND_ENABLED_KEY].newValue !== false;
  if (changes[SOUND_VOLUME_KEY]) state.soundVolume = clampVolume(changes[SOUND_VOLUME_KEY].newValue);
  if (changes[SOUND_SEND_KEY]) state.soundSend = changes[SOUND_SEND_KEY].newValue !== false;
  if (changes[SOUND_REACT_KEY]) state.soundReact = changes[SOUND_REACT_KEY].newValue !== false;
  if (changes[SOUND_REACT_TO_ME_KEY]) state.soundReactToMe = changes[SOUND_REACT_TO_ME_KEY].newValue !== false;
  if (changes[SOUND_MESSAGE_KEY]) state.soundMessage = changes[SOUND_MESSAGE_KEY].newValue !== false;
  if (changes[SOUND_POKE_KEY]) state.soundPoke = changes[SOUND_POKE_KEY].newValue !== false;
}
function playSocketFrameSound(type, payload, previousMessages) {
  if (type === "deliver") {
    const message2 = messageFromSocketPayload(payload) || messageFromPayloadId(payload);
    if (!message2 || messageAuthorId(message2) === currentUserId()) return;
    if (!previousMessages.has(message2.id)) playChatSound("message");
    return;
  }
  if (type !== "reaction") return;
  const message = messageFromSocketPayload(payload) || messageFromPayloadId(payload);
  if (!message || messageAuthorId(message) !== currentUserId()) return;
  const previous = previousMessages.get(message.id);
  if (reactionSignature(previous) !== reactionSignature(message)) playChatSound("reactToMe");
}
function messageFromPayloadId(payload) {
  if (!payload || typeof payload !== "object") return null;
  const id = Number(payload.message_id ?? payload.messageId ?? payload.id);
  return Number.isFinite(id) ? state.messages.find((message) => message.id === id) || null : null;
}
function messageFromSocketPayload(payload) {
  if (!payload || typeof payload !== "object") return null;
  const record = payload;
  const candidates = [
    record.message,
    record.chatMessage,
    record.chat_message,
    record.data,
    payload
  ];
  for (const candidate of candidates) {
    if (!candidate || typeof candidate !== "object") continue;
    const message = normalizeMessage(Number(objectValue(candidate).id ?? objectValue(candidate).message_id), candidate);
    if (message) return message;
  }
  return null;
}
function reactionSignature(message) {
  return (message?.reactions || []).map((reaction) => `${normalizeReactionEmoji(reaction.emoji) || ""}:${reaction.userId ?? reaction.user_id ?? reaction.username ?? reaction.handle ?? reaction.name ?? ""}`).sort().join("|");
}
function playChatSound(kind) {
  if (!state.soundEnabled || state.soundVolume <= 0) return;
  if (kind === "send" && !state.soundSend) return;
  if (kind === "react" && !state.soundReact) return;
  if (kind === "reactToMe" && !state.soundReactToMe) return;
  if (kind === "message" && !state.soundMessage) return;
  if (kind === "poke" && !state.soundPoke) return;
  const context = getAudioContext();
  if (!context) return;
  if (context.state === "suspended") void context.resume().catch(() => void 0);
  const now = context.currentTime + 0.01;
  if (kind === "send") playTone(context, now, [520, 700], 0.055, "triangle", 0.8);
  if (kind === "react") playTone(context, now, [860, 620], 0.045, "square", 0.45);
  if (kind === "reactToMe") playTone(context, now, [480, 720, 960], 0.05, "sine", 0.75);
  if (kind === "message") playTone(context, now, [660, 880], 0.065, "sine", 0.65);
  if (kind === "poke") playPokeTone(context, now);
}
function playTone(context, start, frequencies, step, type, gainScale) {
  frequencies.forEach((frequency, index) => {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const when = start + index * step;
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, when);
    gain.gain.setValueAtTime(1e-4, when);
    gain.gain.exponentialRampToValueAtTime(Math.max(1e-4, state.soundVolume * 0.08 * gainScale), when + 0.01);
    gain.gain.exponentialRampToValueAtTime(1e-4, when + step);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(when);
    oscillator.stop(when + step + 0.02);
  });
}
function playPokeTone(context, start) {
  const tap = context.createOscillator();
  const tapGain = context.createGain();
  tap.type = "square";
  tap.frequency.setValueAtTime(220, start);
  tapGain.gain.setValueAtTime(1e-4, start);
  tapGain.gain.exponentialRampToValueAtTime(Math.max(1e-4, state.soundVolume * 0.035), start + 6e-3);
  tapGain.gain.exponentialRampToValueAtTime(1e-4, start + 0.055);
  tap.connect(tapGain);
  tapGain.connect(context.destination);
  tap.start(start);
  tap.stop(start + 0.06);
  const chirp = context.createOscillator();
  const chirpGain = context.createGain();
  const chirpStart = start + 0.035;
  chirp.type = "triangle";
  chirp.frequency.setValueAtTime(740, chirpStart);
  chirp.frequency.exponentialRampToValueAtTime(1180, start + 0.18);
  chirpGain.gain.setValueAtTime(1e-4, chirpStart);
  chirpGain.gain.exponentialRampToValueAtTime(Math.max(1e-4, state.soundVolume * 0.025), chirpStart + 0.02);
  chirpGain.gain.exponentialRampToValueAtTime(1e-4, start + 0.22);
  chirp.connect(chirpGain);
  chirpGain.connect(context.destination);
  chirp.start(chirpStart);
  chirp.stop(start + 0.24);
}
function getAudioContext() {
  if (audioContext) return audioContext;
  const AudioContextCtor = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextCtor) return null;
  audioContext = new AudioContextCtor();
  return audioContext;
}
function clampVolume(value) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return 0.55;
  return Math.max(0, Math.min(1, numeric));
}
async function loadLayoutSettings() {
  const stored = await chrome.storage.local.get([WIDTH_KEY, HEIGHT_KEY, TOP_KEY]).catch(() => ({}));
  if (!lifecycleActive()) return;
  const layout = await restoreOverlayPanelBox("reminetChat", {
    side: state.side,
    minWidth: 320,
    minHeight: 260,
    defaultWidth: state.frameWidth,
    defaultHeight: state.frameHeight,
    legacy: {
      width: stored[WIDTH_KEY],
      height: stored[HEIGHT_KEY],
      topOffset: stored[TOP_KEY]
    }
  });
  state.x = layout.x ?? state.x;
  state.frameWidth = layout.width;
  state.frameHeight = layout.height;
  state.topOffset = layout.topOffset;
  state.layoutReady = true;
  applyLayout();
  ensureRoot();
}
function normalizeThemeMode(value) {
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
  registerOverlayAppRoot("reminetChat", root);
  if (state.mountMode === "messages") {
    root.style.removeProperty("--rn-left-top");
    root.style.removeProperty("--rn-rail-top");
    root.style.removeProperty("--rn-frame-height");
    markOverlayAppLayoutReady(root, true);
    return;
  }
  const box = clampOverlayPanelBox(
    { x: state.x, width: state.frameWidth, height: state.frameHeight, topOffset: state.topOffset },
    { minWidth: 320, minHeight: 260, dockSide: state.side }
  );
  state.x = box.x ?? state.x;
  state.frameWidth = box.width;
  state.frameHeight = box.height;
  state.topOffset = box.topOffset;
  root.style.setProperty("--rn-rail-top", `${state.topOffset}px`);
  root.style.setProperty("--rn-rail-left", `${state.x}px`);
  root.style.setProperty("--rn-rail-width", `${state.frameWidth}px`);
  root.style.removeProperty("--rn-left-top");
  root.style.setProperty("--rn-frame-height", `${state.frameHeight}px`);
  markOverlayAppLayoutReady(root, state.layoutReady);
}
function leftDockTop() {
  const beetol = document.getElementById("beetol-hunter-root");
  if (!beetol) return 8;
  const rect = beetol.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return 8;
  return Math.max(8, Math.min(layoutViewportHeight() - 120, rect.bottom + 8));
}
function leftRailTop() {
  return leftDockTop();
}
function layoutViewportHeight() {
  const heights = [
    window.innerHeight,
    document.documentElement.clientHeight
  ].filter((height) => typeof height === "number" && Number.isFinite(height) && height > 0);
  return Math.floor(Math.max(...heights));
}
function defaultTopOffset() {
  if (state.side !== "left") return rightDockMinTop();
  return leftRailTop();
}
function startDrag(event) {
  if (state.mountMode === "messages") return;
  if (event.button !== 0) return;
  const target = event.target instanceof Element ? event.target : null;
  if (target?.closest("button, a, input, textarea, select, [data-role='resize']")) return;
  const root = state.root;
  if (!root) return;
  root.dataset.dragging = "true";
  startOverlayPanelDrag(event, {
    appId: "reminetChat",
    root,
    side: () => state.side,
    box: () => ({ x: state.x, width: state.frameWidth, height: state.frameHeight, topOffset: state.topOffset }),
    setBox: (box) => {
      if (typeof box.x === "number") state.x = box.x;
      if (typeof box.width === "number") state.frameWidth = box.width;
      if (typeof box.height === "number") state.frameHeight = box.height;
      if (typeof box.topOffset === "number") state.topOffset = box.topOffset;
    },
    apply: applyLayout,
    persist: () => {
      root.dataset.dragging = "false";
      void chrome.storage.local.set({ [TOP_KEY]: state.topOffset });
    },
    disabled: () => state.mountMode === "messages",
    minWidth: 320,
    minHeight: 260
  });
}
function startResize(event) {
  if (state.mountMode === "messages") return;
  if (event.button !== 0 || state.minimized) return;
  const root = state.root;
  if (!root) return;
  const axis = resizeAxis(event.currentTarget);
  startOverlayPanelResize(event, {
    appId: "reminetChat",
    root,
    side: () => state.side,
    box: () => ({ x: state.x, width: state.frameWidth, height: state.frameHeight, topOffset: state.topOffset || defaultTopOffset() }),
    setBox: (box) => {
      if (typeof box.x === "number") state.x = box.x;
      if (typeof box.width === "number") state.frameWidth = box.width;
      if (typeof box.height === "number") state.frameHeight = box.height;
      if (typeof box.topOffset === "number") state.topOffset = box.topOffset;
    },
    apply: applyLayout,
    persist: () => {
      void chrome.storage.local.set({ [WIDTH_KEY]: state.frameWidth, [HEIGHT_KEY]: state.frameHeight, [TOP_KEY]: state.topOffset });
    },
    disabled: () => state.mountMode === "messages" || state.minimized,
    minWidth: 320,
    minHeight: 260
  }, axis);
}
function resizeAxis(target) {
  if (!(target instanceof HTMLElement)) return "both";
  return target.dataset.resizeAxis === "x" || target.dataset.resizeAxis === "y" ? target.dataset.resizeAxis : "both";
}
function rightDockMinTop() {
  const search = document.querySelector('[data-testid="SearchBox_Search_Input"]');
  const container = search?.closest('[role="search"], form, div');
  const rect = (container || search)?.getBoundingClientRect();
  if (!rect || rect.width === 0 || rect.height === 0) return 8;
  return Math.max(8, Math.ceil(rect.bottom + 8));
}
function groupMessages(messages) {
  const groups = [];
  for (const message of messages) {
    const authorId = messageAuthorId(message);
    const last = groups[groups.length - 1];
    if (last && last.authorId === authorId && messageTime(message) - messageTime(last.messages[last.messages.length - 1]) < 10 * 60 * 1e3) {
      last.messages.push(message);
    } else {
      groups.push({ authorId, messages: [message] });
    }
  }
  return groups;
}
function renderMessageGroup(group) {
  const first = group.messages[0];
  const user = userForAuthor(group.authorId, first);
  const handleValue = remiliaHandle(user);
  const name = displayName(user, group.authorId, first);
  const avatar = avatarUrl(user);
  const color = remiliaUserColor(user);
  const profileUrl = handleValue ? `https://www.remilia.net/~${encodeURIComponent(handleValue)}` : "https://www.remilia.net";
  const xHandle = connectedXHandle(user) || cachedXHandleForRemiliaHandle(handleValue);
  return `
    <article class="milxdy-chat-message-group" data-remilia-handle="${escapeHtml(handleValue)}" data-x-handle="${escapeHtml(xHandle)}"${color ? ` style="--rn-user-color:${escapeHtml(color)}"` : ""}>
      <div class="milxdy-chat-user-column">
        <a class="milxdy-chat-avatar" href="${profileUrl}" target="_blank" rel="noopener noreferrer" title="Open RemiliaNET profile">${avatar ? `<img src="${escapeHtml(absoluteRemiliaUrl(avatar))}" alt="">` : ""}</a>
      </div>
      <div class="milxdy-chat-body">
        <div class="milxdy-chat-meta">
          <a class="milxdy-chat-author" href="${profileUrl}" target="_blank" rel="noopener noreferrer">${escapeHtml(name)}</a>
          ${handleValue ? `<span>~${escapeHtml(handleValue)}</span>` : ""}
          <time>${escapeHtml(formatTime(messageTime(first)))}</time>
          <span class="milxdy-chat-inline-actions">
            ${xHandle ? `<a class="milxdy-chat-x-link" href="https://x.com/${encodeURIComponent(xHandle)}" target="_blank" rel="noopener noreferrer" title="Open X profile" aria-label="Open X profile">${xLogoSvg()}</a>` : ""}
            ${handleValue ? renderPokeButton(handleValue) : ""}
          </span>
        </div>
        <div class="milxdy-chat-stack">${group.messages.map(renderStackedMessage).join("")}</div>
      </div>
    </article>
  `;
}
function renderStackedMessage(message) {
  return `
    <div class="milxdy-chat-message" data-message-id="${message.id}">
      ${renderReplyContext(message)}
      ${message.body ? `<div class="milxdy-chat-text">${formatBody(message.body)}</div>` : ""}
      ${renderAttachments(message)}
      ${renderReactionCounts(message)}
      ${renderMessageActions(message)}
    </div>
  `;
}
function messageAuthorId(message) {
  return message.authorId ?? message.author_id ?? message.userId ?? message.user_id ?? 0;
}
function xLogoSvg() {
  return `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24h-6.657l-5.214-6.817-5.966 6.817H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.45-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77Z"></path></svg>`;
}
function cachedXHandleForRemiliaHandle(handle) {
  return handle ? xHandleByRemiliaHandle.get(handle.toLowerCase()) || "" : "";
}
function renderReplyContext(message) {
  const reply = replyReferenceForMessage(message);
  if (!reply) return "";
  return `
    <div class="milxdy-chat-reply-context" title="${escapeHtml(reply.body || "Replied message")}">
      <span aria-hidden="true">&#8625;</span>
      <strong>${escapeHtml(replyAuthorName(reply))}</strong>
      ${reply.body ? `<em>${escapeHtml(compactText(reply.body, 500))}</em>` : ""}
    </div>
  `;
}
function renderAttachments(message) {
  const images = message.images || [];
  const video = message.video;
  if (!images.length && !video) return "";
  return `
    <div class="milxdy-chat-media">
      ${images.map(renderImageAttachment).join("")}
      ${video ? renderVideoAttachment(video) : ""}
    </div>
  `;
}
function renderImageAttachment(media) {
  if (!media.url) return "";
  const url = absoluteRemiliaUrl(media.url);
  if (!url) return "";
  const cached = mediaDataUrlCache.get(url);
  const src = cached || (isRemiliaMediaUrl(url) ? "" : url);
  const bridgeAttribute = isRemiliaMediaUrl(url) ? ` data-media-url="${escapeHtml(url)}"` : "";
  return `<a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer"><img ${src ? `src="${escapeHtml(src)}"` : ""}${bridgeAttribute} alt="" loading="lazy"></a>`;
}
function renderVideoAttachment(media) {
  const videoUrl = media.url ? absoluteRemiliaUrl(media.url) : "";
  const posterUrl = media.thumbnailUrl || media.thumbnail_url ? absoluteRemiliaUrl(media.thumbnailUrl || media.thumbnail_url || "") : "";
  if (!videoUrl && posterUrl) {
    return `<a href="${escapeHtml(posterUrl)}" target="_blank" rel="noopener noreferrer"><img src="${escapeHtml(posterUrl)}" alt="" loading="lazy"></a>`;
  }
  if (!videoUrl) return "";
  return `<video src="${escapeHtml(videoUrl)}"${posterUrl ? ` poster="${escapeHtml(posterUrl)}"` : ""} controls playsinline preload="metadata"></video>`;
}
function hydrateInlineMedia(container) {
  if (!lifecycleActive()) return;
  const media = Array.from(container.querySelectorAll("img[data-media-url]"));
  for (const element of media) {
    const url = element.dataset.mediaUrl || "";
    if (!url || !isRemiliaMediaUrl(url) || element.currentSrc.startsWith("data:") || element.getAttribute("src")?.startsWith("data:")) continue;
    const cached = mediaDataUrlCache.get(url);
    if (cached) {
      setMediaSource(element, cached);
      continue;
    }
    if (mediaDataUrlPending.has(url)) continue;
    mediaDataUrlPending.add(url);
    void runtimeSendMessage({ type: "reminetChat:fetchMedia", url }, "reminetChat:fetchMedia").then(asRecord).then((response) => {
      if (!lifecycleActive()) return;
      const dataUrl = stringOrUndefined(response.dataUrl);
      if (!response.ok || !dataUrl) return;
      mediaDataUrlCache.set(url, dataUrl);
      for (const next of container.querySelectorAll(`img[data-media-url="${cssEscape(url)}"]`)) {
        setMediaSource(next, dataUrl);
      }
    }).finally(() => {
      mediaDataUrlPending.delete(url);
    });
  }
}
function setMediaSource(element, dataUrl) {
  element.src = dataUrl;
}
function cssEscape(value) {
  return typeof CSS !== "undefined" && typeof CSS.escape === "function" ? CSS.escape(value) : value.replace(/["\\]/g, "\\$&");
}
function renderMessageActions(message) {
  return `
    <div class="milxdy-chat-message-actions">
      ${renderReactions(message)}
      <button class="milxdy-chat-reply-action" type="button" data-chat-action="reply" data-message-id="${message.id}" title="Reply" aria-label="Reply">${replyIconSvg()}</button>
    </div>
  `;
}
function replyIconSvg() {
  return `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5.5 5.5h13v9h-7l-5 4v-4h-1z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>`;
}
function renderReactions(message) {
  const counts = reactionCounts(message);
  return `
    <div class="milxdy-chat-reactions">
      ${REACTIONS.map((emoji) => {
    const count = counts.get(emoji) || 0;
    const reacted = currentUserReacted(message, emoji);
    return `<button type="button" data-active="${String(reacted)}" data-chat-action="react" data-message-id="${message.id}" data-emoji="${emoji}" title="${escapeHtml(reactionTooltip(message, emoji, count))}" aria-pressed="${String(reacted)}">${emoji}</button>`;
  }).join("")}
    </div>
  `;
}
function renderReactionCounts(message) {
  const counts = reactionCounts(message);
  const items = REACTIONS.map((emoji) => {
    const count = counts.get(emoji) || 0;
    if (count < 1) return "";
    const reacted = currentUserReacted(message, emoji);
    return `<button type="button" data-active="${String(reacted)}" data-chat-action="react" data-message-id="${message.id}" data-emoji="${emoji}" title="${escapeHtml(reactionTooltip(message, emoji, count))}" aria-pressed="${String(reacted)}">${emoji} ${count}</button>`;
  }).filter(Boolean);
  return items.length ? `<div class="milxdy-chat-reaction-counts">${items.join("")}</div>` : "";
}
function reactionCounts(message) {
  const counts = /* @__PURE__ */ new Map();
  for (const reaction of message.reactions || []) {
    const emoji = normalizeReactionEmoji(reaction.emoji);
    if (!emoji) continue;
    counts.set(emoji, (counts.get(emoji) || 0) + 1);
  }
  return counts;
}
function currentUserReacted(message, emoji) {
  const normalized = normalizeReactionEmoji(emoji);
  return (message.reactions || []).some((reaction) => normalizeReactionEmoji(reaction.emoji) === normalized && reactionBelongsToCurrentUser(reaction));
}
function reactionBelongsToCurrentUser(reaction) {
  const user = reaction.user || null;
  const userId = reaction.userId ?? reaction.user_id ?? user?.id ?? user?.userId ?? user?.user_id ?? 0;
  const currentId = currentUserId();
  if (userId && currentId && userId === currentId) return true;
  const current = state.currentUser;
  const currentHandles = [
    remiliaHandle(current),
    current?.username,
    current?.handle,
    current?.userHandle,
    current?.user_handle
  ].map((value) => (value || "").toLowerCase()).filter(Boolean);
  const reactionHandles = [
    reaction.handle,
    reaction.username,
    reaction.name,
    remiliaHandle(user),
    user?.username,
    user?.handle,
    user?.userHandle,
    user?.user_handle
  ].map((value) => (value || "").toLowerCase()).filter(Boolean);
  return reactionHandles.some((value) => currentHandles.includes(value));
}
function renderPendingAttachment(attachment) {
  const isImage = attachment.mimeType.startsWith("image/");
  return `
    <div class="milxdy-chat-pending-attachment" data-status="${attachment.status}">
      ${isImage ? `<img src="${escapeHtml(attachment.dataUrl)}" alt="">` : `<span>Video</span>`}
      <strong>${escapeHtml(attachment.status === "uploading" ? "Uploading" : attachment.name)}</strong>
      <button type="button" data-chat-action="remove-attachment" data-attachment-id="${escapeHtml(attachment.id)}">Remove</button>
    </div>
  `;
}
function renderReplyPreview(container) {
  const reply = state.replyTo;
  container.hidden = !reply;
  if (!reply) {
    container.innerHTML = "";
    return;
  }
  container.innerHTML = `
    <div>
      <span aria-hidden="true">&#8625;</span>
      <strong>${escapeHtml(replyAuthorName(reply))}</strong>
      ${reply.body ? `<em>${escapeHtml(compactText(reply.body, 88))}</em>` : ""}
    </div>
    <button type="button" data-chat-action="cancel-reply" title="Cancel reply" aria-label="Cancel reply">&times;</button>
  `;
}
function setReplyTo(messageId) {
  if (!Number.isFinite(messageId)) return;
  const message = state.messages.find((item) => item.id === messageId);
  if (!message) return;
  state.replyTo = {
    id: message.id,
    authorId: messageAuthorId(message),
    author_id: messageAuthorId(message),
    body: message.body || ""
  };
  render();
  state.root?.querySelector('[data-role="input"]')?.focus();
}
function clearReplyTo() {
  state.replyTo = null;
  render();
}
function replyReferenceForMessage(message) {
  const nested = message.replyTo || message.reply_to || message.inReplyTo || message.in_reply_to;
  if (nested) return nested;
  const id = message.replyToMessageId ?? message.reply_to_message_id ?? message.inReplyToId ?? message.in_reply_to_id;
  if (!id) return null;
  const referenced = state.messages.find((item) => item.id === id);
  if (!referenced) return { id, body: "Original message unavailable" };
  return {
    id,
    authorId: messageAuthorId(referenced),
    author_id: messageAuthorId(referenced),
    body: referenced.body || ""
  };
}
function replyAuthorName(reply) {
  const authorId = reply.authorId ?? reply.author_id ?? 0;
  const user = state.users.get(authorId) || (authorId && authorId === currentUserId() ? state.currentUser : null);
  return displayName(user, authorId, { id: reply.id, authorId, body: reply.body || "" });
}
function reactionTooltip(message, emoji, count) {
  if (!count) return `React ${emoji}`;
  const names = (message.reactions || []).filter((reaction) => normalizeReactionEmoji(reaction.emoji) === normalizeReactionEmoji(emoji)).map(reactionAuthorName).filter(Boolean);
  if (!names.length) return `${count} reacted ${emoji}`;
  return `${names.join(", ")} reacted ${emoji}`;
}
function reactionAuthorName(reaction) {
  if (reactionBelongsToCurrentUser(reaction)) return "you";
  const userId = reaction.userId ?? reaction.user_id ?? reaction.user?.id ?? reaction.user?.userId ?? reaction.user?.user_id ?? 0;
  const user = reaction.user || state.users.get(userId) || (userId && userId === currentUserId() ? state.currentUser : null);
  return user?.displayName || user?.display_name || user?.name || remiliaHandle(user) || reaction.name || reaction.handle || reaction.username || (userId ? `User ${userId}` : "");
}
function compactText(value, maxLength) {
  const compact = value.replace(/\s+/g, " ").trim();
  return compact.length > maxLength ? `${compact.slice(0, Math.max(0, maxLength - 1))}...` : compact;
}
function reactToMessage(messageId, emoji) {
  const normalizedEmoji = normalizeReactionEmoji(emoji);
  if (!Number.isFinite(messageId) || !normalizedEmoji || state.socketState !== "open") return;
  const message = state.messages.find((item) => item.id === messageId);
  const type = message && currentUserReacted(message, normalizedEmoji) ? "unreact" : "react";
  if (!sendSocketPayload({ type, payload: { chat_id: CHAT_ID, message_id: messageId, emoji: normalizedEmoji } })) return;
  if (type === "react") playChatSound("react");
}
function renderPokeButton(username) {
  const clean = cleanUsername(username);
  if (!clean) return "";
  const cooldownUntil = pokeCooldowns.get(clean.toLowerCase()) || 0;
  if (cooldownUntil > Date.now()) {
    return `<button class="milxdy-chat-poke" type="button" data-chat-action="poke" data-poke-state="cooldown" data-username="${escapeHtml(clean)}" title="Poke ${escapeHtml(clean)} again in ${escapeHtml(formatPokeCooldown(cooldownUntil - Date.now()))}" aria-label="Poke ${escapeHtml(clean)} again later">${escapeHtml(formatPokeCooldown(cooldownUntil - Date.now()))}</button>`;
  }
  return `<button class="milxdy-chat-poke" type="button" data-chat-action="poke" data-poke-state="idle" data-username="${escapeHtml(clean)}" title="Poke ${escapeHtml(clean)} on RemiliaNET" aria-label="Poke ${escapeHtml(clean)} on RemiliaNET">${POKE_ICON}</button>`;
}
async function pokeUser(username) {
  if (!lifecycleActive()) return;
  const clean = cleanUsername(username);
  if (!clean) return;
  const key = clean.toLowerCase();
  const cooldownUntil = pokeCooldowns.get(key) || 0;
  const button = pokeButtonsForUsername(clean)[0] || null;
  if (cooldownUntil > Date.now()) {
    if (button) startPokeCooldown(button, clean, cooldownUntil - Date.now());
    return;
  }
  playChatSound("poke");
  if (button) setPokeButtonState(button, "loading", `Poking ${clean}...`);
  renderStatus(`Poking ${clean}...`);
  const response = await runtimeSendMessage({ type: "beetol:poke", username: clean }, "beetol:poke").then(asRecord).catch((error) => asRecord({ ok: false, error: String(error) }));
  if (!lifecycleActive()) return;
  const cooldownMs = extractPokeCooldownMs(response);
  if (response.ok || cooldownMs > 0) {
    startPokeCooldownForUser(clean, cooldownMs || DEFAULT_POKE_COOLDOWN_MS);
    renderStatus("Poke sent.");
    return;
  }
  if (isExplicitPokeCooldownResponse(response)) {
    const message = stringOrUndefined(response.error) || stringOrUndefined(asRecord(response.data).error) || stringOrUndefined(asRecord(response.data).message) || "Already poked.";
    if (button) setPokeButtonState(button, "error", message);
    renderStatus(message);
    return;
  }
  if (button) setPokeButtonState(button, "error", String(response.error || "Poke failed."));
  renderStatus("Poke failed.");
}
function startPokeCooldownForUser(username, cooldownMs) {
  const clean = cleanUsername(username);
  if (!clean) return;
  const until = Date.now() + Math.max(1e3, Number(cooldownMs) || 0);
  pokeCooldowns.set(clean.toLowerCase(), until);
  const buttons = pokeButtonsForUsername(clean);
  if (!buttons.length) {
    render();
    return;
  }
  for (const button of buttons) {
    startPokeCooldown(button, clean, until - Date.now(), until);
  }
}
function syncPokeCooldownButtons(root) {
  for (const button of Array.from(root.querySelectorAll(".milxdy-chat-poke"))) {
    const username = cleanUsername(button.dataset.username || "");
    if (!username) continue;
    registerPokeButton(button, username);
    const cooldownUntil = pokeCooldowns.get(username.toLowerCase()) || 0;
    if (cooldownUntil > Date.now()) startPokeCooldown(button, username, cooldownUntil - Date.now(), cooldownUntil);
  }
}
function registerPokeButton(button, username) {
  const clean = cleanUsername(username);
  if (!clean) return;
  const key = clean.toLowerCase();
  let buttons = pokeButtonsByUsername.get(key);
  if (!buttons) {
    buttons = /* @__PURE__ */ new Set();
    pokeButtonsByUsername.set(key, buttons);
  }
  buttons.add(button);
}
function pokeButtonsForUsername(username) {
  const clean = cleanUsername(username);
  if (!clean) return [];
  const key = clean.toLowerCase();
  const buttons = pokeButtonsByUsername.get(key);
  if (!buttons) return [];
  const connected = [];
  for (const button of Array.from(buttons)) {
    if (!button.isConnected || cleanUsername(button.dataset.username || "").toLowerCase() !== key) {
      buttons.delete(button);
      continue;
    }
    connected.push(button);
  }
  if (buttons.size === 0) pokeButtonsByUsername.delete(key);
  return connected;
}
function startPokeCooldown(button, username, cooldownMs, knownUntil) {
  if (!lifecycleActive()) return;
  const clean = cleanUsername(username);
  if (!clean) return;
  const until = knownUntil || Date.now() + Math.max(1e3, Number(cooldownMs) || 0);
  if (button.dataset.pokeCooldownUntil === String(until) && pokeCountdownTimers.has(button)) return;
  pokeCooldowns.set(clean.toLowerCase(), until);
  clearPokeCountdown(button);
  setPokeButtonState(button, "cooldown", `Already poked ${clean}`);
  button.dataset.pokeCooldownUntil = String(until);
  let cancelNextTick = null;
  const update = () => {
    cancelNextTick = null;
    if (!lifecycleActive() || !button.isConnected) {
      clearPokeCountdown(button);
      return;
    }
    const remaining = until - Date.now();
    if (remaining <= 0) {
      clearPokeCountdown(button);
      pokeCooldowns.delete(clean.toLowerCase());
      delete button.dataset.pokeCooldownUntil;
      setPokeButtonState(button, "idle", `Poke ${clean} on RemiliaNET`);
      button.textContent = POKE_ICON;
      return;
    }
    const label = formatPokeCooldown(remaining);
    button.textContent = label;
    button.title = `Poke ${clean} again in ${label}`;
    button.setAttribute("aria-label", button.title);
    cancelNextTick = runtimeScheduler.timeout(update, 1e3);
    pokeCountdownTimers.set(button, cancelNextTick);
  };
  update();
  if (cancelNextTick) pokeCountdownTimers.set(button, cancelNextTick);
}
function clearPokeCountdown(button) {
  const cancelTimer = pokeCountdownTimers.get(button);
  if (cancelTimer) cancelTimer();
  pokeCountdownTimers.delete(button);
}
function setPokeButtonState(button, stateValue, label) {
  button.dataset.pokeState = stateValue;
  button.title = label;
  button.setAttribute("aria-label", label);
  button.toggleAttribute("disabled", stateValue === "loading" || stateValue === "cooldown");
  if (stateValue !== "cooldown") {
    clearPokeCountdown(button);
    button.textContent = POKE_ICON;
  }
}
function extractPokeCooldownMs(response) {
  const data = objectValue(response.data);
  const nested = objectValue(data.data);
  const values = [
    response.cooldownMs,
    data.cooldownMs,
    data.cooldown,
    data.cooldownRemaining,
    data.cooldownRemainingMs,
    data.remainingMs,
    data.remaining,
    data.retryAfterMs,
    data.retryAfter,
    data.nextPokeInMs,
    data.nextPokeIn,
    data.pokeCooldownMs,
    data.pokeCooldown,
    data.pokeCooldownSeconds,
    nested.cooldownMs,
    nested.cooldown,
    nested.cooldownRemaining,
    nested.cooldownRemainingMs,
    nested.remainingMs,
    nested.remaining,
    nested.retryAfterMs,
    nested.retryAfter,
    nested.nextPokeInMs,
    nested.nextPokeIn,
    nested.pokeCooldownMs,
    nested.pokeCooldown,
    nested.pokeCooldownSeconds
  ];
  for (const value of values) {
    const ms = normalizeCooldownMs(value);
    if (ms > 0) return ms;
  }
  const untilValues = [
    response.cooldownUntil,
    data.cooldownUntil,
    data.nextPokeAt,
    data.pokeAvailableAt,
    data.availableAt,
    nested.cooldownUntil,
    nested.nextPokeAt,
    nested.pokeAvailableAt,
    nested.availableAt
  ];
  for (const value of untilValues) {
    const timestamp = typeof value === "string" ? Date.parse(value) : NaN;
    if (Number.isFinite(timestamp) && timestamp > Date.now()) return timestamp - Date.now();
  }
  return 0;
}
function isExplicitPokeCooldownResponse(response) {
  if (!response || response.authRequired) return false;
  const data = asRecord(response.data);
  const nested = asRecord(data.data);
  return [
    response.error,
    data.error,
    data.message,
    data.reason,
    data.code,
    nested.error,
    nested.message,
    nested.reason,
    nested.code
  ].some((value) => {
    const text = String(value || "");
    return /already\s+poked|poke(?:\s+is)?\s+on\s+cool\s*down|poke\s+cool\s*down|cool\s*down/i.test(text) || /try again(?:\s+\w+){0,4}\s+to\s+poke/i.test(text) || /try again(?:\s+\w+){0,4}\s+(?:after|when|once)(?:\s+\w+){0,4}\s+cool\s*down/i.test(text);
  });
}
function normalizeCooldownMs(value) {
  if (value == null || value === false) return 0;
  if (typeof value === "number") {
    if (!Number.isFinite(value) || value <= 0) return 0;
    return value < 1e3 ? value * 1e3 : value;
  }
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) return 0;
    const numeric = Number(trimmed);
    if (Number.isFinite(numeric)) return normalizeCooldownMs(numeric);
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
function formatPokeCooldown(ms) {
  const totalSeconds = Math.max(0, Math.ceil(ms / 1e3));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor(totalSeconds % 3600 / 60);
  const seconds = totalSeconds % 60;
  if (hours > 0) return `${hours}h`;
  if (minutes > 0) return `${minutes}m`;
  return `${seconds}s`;
}
async function addPendingFiles(files) {
  if (!files?.length) return;
  state.composerError = "";
  for (const file of Array.from(files)) {
    const error = validateAttachment(file);
    if (error) {
      state.composerError = error;
      continue;
    }
    if (state.pendingAttachments.length >= 4) {
      state.composerError = "Maximum 4 attachments.";
      break;
    }
    state.pendingAttachments.push({
      id: crypto.randomUUID(),
      name: file.name,
      mimeType: file.type,
      dataUrl: await fileToDataUrl(file),
      status: "ready"
    });
  }
  render();
}
function validateAttachment(file) {
  if (!IMAGE_TYPES.has(file.type) && !VIDEO_TYPES.has(file.type)) return "Unsupported attachment type.";
  if (IMAGE_TYPES.has(file.type) && file.size > 10 * 1024 * 1024) return "Images must be 10 MB or smaller.";
  if (VIDEO_TYPES.has(file.type) && file.size > 100 * 1024 * 1024) return "Videos must be 100 MB or smaller.";
  if (VIDEO_TYPES.has(file.type) && state.pendingAttachments.length > 0) return "Send videos by themselves.";
  if (state.pendingAttachments.some((item) => VIDEO_TYPES.has(item.mimeType))) return "Send videos by themselves.";
  return "";
}
function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(reader.error || new Error("File read failed"));
    reader.readAsDataURL(file);
  });
}
async function uploadPendingAttachments() {
  const images = [];
  let video = null;
  for (const attachment of state.pendingAttachments) {
    if (!lifecycleActive()) return { ok: false, error: "Chat closed." };
    attachment.status = "uploading";
    render();
    const response = await runtimeSendMessage({
      type: "reminetChat:uploadAttachment",
      name: attachment.name,
      mimeType: attachment.mimeType,
      dataUrl: attachment.dataUrl
    }, "reminetChat:uploadAttachment").then(asRecord).catch((error) => asRecord({ ok: false, error: String(error) }));
    if (!lifecycleActive()) return { ok: false, error: "Chat closed." };
    if (!response.ok) {
      attachment.status = "error";
      return { ok: false, error: String(response.error || "Upload failed.") };
    }
    const media = normalizeMedia(response.media) || {};
    if (attachment.mimeType.startsWith("video/")) video = media;
    else images.push(media);
  }
  return { ok: true, images, video };
}
function clearPendingAttachments() {
  state.pendingAttachments = [];
  state.composerError = "";
}
function removePendingAttachment(id) {
  state.pendingAttachments = state.pendingAttachments.filter((item) => item.id !== id);
  render();
}
function userForAuthor(authorId, message) {
  return state.users.get(authorId) || (authorId && authorId === currentUserId() ? state.currentUser : null) || (message.id < 0 ? state.currentUser : null);
}
function queueProfileLookup(authorId, user) {
  if (!lifecycleActive()) return;
  const handleValue = remiliaHandle(user);
  const directXHandle = connectedXHandle(user);
  if (directXHandle) {
    if (handleValue) {
      const cacheKey2 = handleValue.toLowerCase();
      xHandleByRemiliaHandle.set(cacheKey2, directXHandle);
      profileLookupDone.add(cacheKey2);
    }
    return;
  }
  if (!authorId || !handleValue || profileLookupPending.has(handleValue) || profileLookupDone.has(handleValue)) return;
  const cacheKey = handleValue.toLowerCase();
  if (profileLookupPending.has(cacheKey) || profileLookupDone.has(cacheKey)) return;
  profileLookupPending.add(cacheKey);
  void (async () => {
    try {
      const cached = await getCachedProfile(cacheKey);
      if (!lifecycleActive()) return;
      if (cached) {
        const cachedXHandle = connectedXHandle(cached);
        if (cachedXHandle) xHandleByRemiliaHandle.set(cacheKey, cachedXHandle);
        profileLookupDone.add(cacheKey);
        state.users.set(authorId, { ...state.users.get(authorId), ...cached });
        render();
        return;
      }
      const profileResponse = await runtimeSendMessage({ type: "reminetChat:getProfile", username: handleValue }, "reminetChat:getProfile").then(asRecord);
      if (!lifecycleActive()) return;
      const enriched = profileUserFromResponse(profileResponse);
      const enrichedXHandle = enriched ? connectedXHandle(enriched) : "";
      if (profileResponse.ok && enriched && enrichedXHandle) {
        xHandleByRemiliaHandle.set(cacheKey, enrichedXHandle);
        profileLookupDone.add(cacheKey);
        void storeCachedProfile(cacheKey, enriched);
        state.users.set(authorId, { ...state.users.get(authorId), ...enriched });
        render();
        return;
      }
      if (profileResponse.ok && enriched) {
        state.users.set(authorId, { ...state.users.get(authorId), ...enriched });
        render();
      }
      const remiStatsUser = await getRemiStatsCachedUser(cacheKey);
      if (!lifecycleActive()) return;
      const remiStatsXHandle = remiStatsUser ? connectedXHandle(remiStatsUser) : "";
      if (remiStatsUser && remiStatsXHandle) {
        xHandleByRemiliaHandle.set(cacheKey, remiStatsXHandle);
        profileLookupDone.add(cacheKey);
        void storeCachedProfile(cacheKey, remiStatsUser);
        state.users.set(authorId, { ...state.users.get(authorId), ...remiStatsUser });
        render();
      }
    } finally {
      profileLookupPending.delete(cacheKey);
    }
  })();
}
async function getRemiStatsCachedUser(handleKey) {
  const response = await runtimeSendMessage({ type: "remistats:getUser", handle: handleKey }, "remistats:getUser").then(asRecord).catch(() => asRecord({}));
  if (!response.ok) return null;
  const data = objectValue(response.data);
  const user = objectValue(data.user);
  const twitterHandle = stringOrUndefined(user.twitterHandle ?? user.twitter_handle);
  if (!twitterHandle) return null;
  return {
    handle: stringOrUndefined(user.username ?? user.userHandle ?? user.user_handle ?? user.handle ?? handleKey),
    userHandle: stringOrUndefined(user.userHandle ?? user.user_handle ?? user.username ?? user.handle ?? handleKey),
    username: stringOrUndefined(user.username ?? user.userHandle ?? user.user_handle ?? user.handle ?? handleKey),
    displayName: stringOrUndefined(user.displayName ?? user.display_name),
    twitterHandle,
    xHandle: twitterHandle
  };
}
async function getCachedProfile(handleKey) {
  const stored = await chrome.storage.local.get(PROFILE_CACHE_KEY).catch(() => ({}));
  const cache = normalizeProfileCache(stored[PROFILE_CACHE_KEY]);
  const entry = cache[handleKey];
  if (!entry?.cachedAt) return null;
  const age = Date.now() - entry.cachedAt;
  return entry.user && age < PROFILE_CACHE_TTL_MS ? entry.user : null;
}
async function storeCachedProfile(handleKey, user) {
  const stored = await chrome.storage.local.get(PROFILE_CACHE_KEY).catch(() => ({}));
  const cache = pruneProfileCache(normalizeProfileCache(stored[PROFILE_CACHE_KEY]));
  cache[handleKey] = { cachedAt: Date.now(), user: compactCachedProfile(user) };
  await chrome.storage.local.set({ [PROFILE_CACHE_KEY]: cache }).catch(() => void 0);
}
function normalizeProfileCache(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  return value;
}
function pruneProfileCache(cache) {
  const entries = Object.entries(cache).filter(([, entry]) => entry && typeof entry === "object" && typeof entry.cachedAt === "number").sort((a, b) => (b[1].cachedAt || 0) - (a[1].cachedAt || 0)).slice(0, PROFILE_CACHE_MAX_ENTRIES - 1);
  return Object.fromEntries(entries);
}
function compactCachedProfile(user) {
  return {
    id: user.id,
    userId: user.userId,
    user_id: user.user_id,
    handle: user.handle,
    userHandle: user.userHandle,
    user_handle: user.user_handle,
    username: user.username,
    twitterHandle: user.twitterHandle,
    twitter_handle: user.twitter_handle,
    twitterUsername: user.twitterUsername,
    twitter_username: user.twitter_username,
    twitterUrl: user.twitterUrl,
    twitter_url: user.twitter_url,
    xHandle: user.xHandle,
    x_handle: user.x_handle,
    xUsername: user.xUsername,
    x_username: user.x_username,
    xUrl: user.xUrl,
    x_url: user.x_url,
    displayName: user.displayName,
    display_name: user.display_name,
    name: user.name,
    profilePicUrl: user.profilePicUrl,
    profile_pic_url: user.profile_pic_url,
    pfpUrl: user.pfpUrl,
    pfp_url: user.pfp_url,
    color: user.color,
    theme: user.theme,
    connections: user.connections
  };
}
function profileUserFromResponse(response) {
  const data = objectValue(response.data);
  const candidates = [
    data.user,
    data.profile,
    data.account,
    data.member,
    objectValue(data.data).user,
    objectValue(data.data).profile,
    data
  ];
  const user = candidates.find((candidate) => candidate && typeof candidate === "object");
  if (!user) return null;
  const xHandle = connectedXHandle(user) || findDeepXHandle(data);
  return xHandle ? { ...user, xHandle } : user;
}
function displayName(user, authorId, message) {
  const handleValue = remiliaHandle(user);
  return user?.displayName || user?.display_name || user?.name || handleValue || (message.id < 0 ? "You" : `User ${authorId || "?"}`);
}
function remiliaUserColor(user) {
  const hue = remiliaUserHue(user);
  return hue === null ? "" : `hsl(${hue}, 60%, 45%)`;
}
function remiliaUserHue(user) {
  const raw = user?.color;
  if (typeof raw === "number" && Number.isFinite(raw)) return normalizeHue(raw);
  if (typeof raw === "string" && /^\d+(\.\d+)?$/.test(raw.trim())) return normalizeHue(Number(raw));
  return null;
}
function normalizeHue(value) {
  return (Math.round(value) % 360 + 360) % 360;
}
function remiliaHandle(user) {
  return user?.handle || user?.userHandle || user?.user_handle || user?.username || "";
}
function avatarUrl(user) {
  return user?.profilePicUrl || user?.profile_pic_url || user?.pfpUrl || user?.pfp_url || "";
}
function connectedXHandle(user) {
  const direct = user?.twitterHandle || user?.twitter_handle || user?.twitterUsername || user?.twitter_username || user?.xHandle || user?.x_handle || user?.xUsername || user?.x_username || handleFromUrl(user?.twitterUrl || user?.twitter_url || user?.xUrl || user?.x_url);
  if (direct) return cleanXHandle(direct);
  const record = objectValue(user);
  const nestedHandle = findNestedXHandle(record);
  if (nestedHandle) return nestedHandle;
  const deepHandle = findDeepXHandle(record);
  if (deepHandle) return deepHandle;
  for (const item of user?.connections || []) {
    const record2 = objectValue(item);
    const provider = String(record2.provider || record2.type || record2.platform || record2.service || record2.kind || "").toLowerCase();
    if (!/twitter|x/.test(provider)) continue;
    const handle = stringOrUndefined(record2.handle ?? record2.username ?? record2.userName ?? record2.user_name ?? record2.screenName ?? record2.screen_name ?? record2.nickname ?? record2.name ?? handleFromUrl(stringOrUndefined(record2.url ?? record2.href ?? record2.profileUrl ?? record2.profile_url)));
    if (handle) return cleanXHandle(handle);
  }
  return "";
}
function findDeepXHandle(value, depth = 0) {
  if (!value || typeof value !== "object" || depth > 4) return "";
  const record = value;
  const direct = stringOrUndefined(record.twitterHandle ?? record.twitter_handle ?? record.twitterUsername ?? record.twitter_username ?? record.xHandle ?? record.x_handle ?? record.xUsername ?? record.x_username ?? record.screenName ?? record.screen_name ?? handleFromUrl(stringOrUndefined(record.twitterUrl ?? record.twitter_url ?? record.xUrl ?? record.x_url ?? record.url ?? record.href)));
  if (direct) return cleanXHandle(direct);
  const provider = String(record.provider || record.type || record.platform || record.service || record.kind || record.network || "").toLowerCase();
  if (/twitter|^x$/.test(provider)) {
    const handle = stringOrUndefined(record.handle ?? record.username ?? record.userName ?? record.user_name ?? record.name ?? record.nickname ?? handleFromUrl(stringOrUndefined(record.url ?? record.href ?? record.profileUrl ?? record.profile_url)));
    if (handle) return cleanXHandle(handle);
  }
  for (const [key, nested] of Object.entries(record)) {
    if (!/(twitter|x|social|connection|account|profile|links?)/i.test(key) && depth > 0) continue;
    if (Array.isArray(nested)) {
      for (const item of nested) {
        const handle2 = findDeepXHandle(item, depth + 1);
        if (handle2) return handle2;
      }
      continue;
    }
    const handle = findDeepXHandle(nested, depth + 1);
    if (handle) return handle;
  }
  return "";
}
function findNestedXHandle(record) {
  for (const key of ["twitter", "x", "twitterAccount", "twitter_account", "xAccount", "x_account", "socials", "social"]) {
    const value = record[key];
    if (!value || typeof value !== "object") continue;
    if (Array.isArray(value)) {
      for (const item of value) {
        const itemRecord = objectValue(item);
        const provider = String(itemRecord.provider || itemRecord.type || itemRecord.platform || itemRecord.service || itemRecord.kind || "").toLowerCase();
        if (!/twitter|x/.test(provider)) continue;
        const handle2 = handleFromSocialRecord(itemRecord);
        if (handle2) return handle2;
      }
      continue;
    }
    const handle = handleFromSocialRecord(value);
    if (handle) return handle;
  }
  return "";
}
function handleFromSocialRecord(record) {
  const handle = stringOrUndefined(record.handle ?? record.username ?? record.userName ?? record.user_name ?? record.screenName ?? record.screen_name ?? record.nickname ?? record.name ?? handleFromUrl(stringOrUndefined(record.url ?? record.href ?? record.profileUrl ?? record.profile_url)));
  return handle ? cleanXHandle(handle) : "";
}
function handleFromUrl(value) {
  if (!value) return "";
  const match = value.match(/(?:twitter\.com|x\.com)\/@?([^/?#]+)/i);
  return match ? match[1] : "";
}
function cleanXHandle(value) {
  return value.replace(/^@/, "").replace(/^https?:\/\/(?:www\.)?(?:twitter\.com|x\.com)\//i, "").split(/[/?#]/)[0];
}
function cleanUsername(value) {
  return value.trim().replace(/^[@~]/, "").replace(/[^a-zA-Z0-9_-]/g, "");
}
function normalizeCurrentUser(value) {
  if (!value || typeof value !== "object") return null;
  const record = value;
  const nested = record.user && typeof record.user === "object" ? record.user : record;
  return {
    id: numberOrUndefined(nested.id ?? nested.userId ?? nested.user_id),
    userId: numberOrUndefined(nested.userId ?? nested.user_id ?? nested.id),
    handle: stringOrUndefined(nested.handle ?? nested.userHandle ?? nested.user_handle ?? nested.username),
    userHandle: stringOrUndefined(nested.userHandle ?? nested.user_handle ?? nested.handle ?? nested.username),
    username: stringOrUndefined(nested.username ?? nested.handle ?? nested.userHandle),
    displayName: stringOrUndefined(nested.displayName ?? nested.display_name ?? nested.name),
    name: stringOrUndefined(nested.name ?? nested.displayName ?? nested.display_name),
    profilePicUrl: stringOrUndefined(nested.profilePicUrl ?? nested.profile_pic_url ?? nested.pfpUrl ?? nested.pfp_url),
    pfpUrl: stringOrUndefined(nested.pfpUrl ?? nested.pfp_url ?? nested.profilePicUrl ?? nested.profile_pic_url),
    color: stringOrUndefined(nested.color),
    theme: stringOrUndefined(nested.theme),
    connections: Array.isArray(nested.connections) ? nested.connections : void 0
  };
}
function currentUserId() {
  return state.currentUser?.userId || state.currentUser?.user_id || state.currentUser?.id || 0;
}
function removeOptimisticForServerEcho(serverMessageId) {
  const serverMessage = state.messages.find((message) => message.id === serverMessageId);
  if (!serverMessage) return;
  const serverBody = serverMessage.body || "";
  const serverAuthor = messageAuthorId(serverMessage);
  const currentAuthor = currentUserId();
  state.messages = state.messages.filter((message) => {
    if (message.id >= 0) return true;
    if ((message.body || "") !== serverBody) return true;
    if (currentAuthor && serverAuthor && currentAuthor !== serverAuthor) return true;
    return Math.abs(messageTime(serverMessage) - messageTime(message)) > 6e4;
  });
}
function sortAndTrimMessages(anchor = "newest") {
  state.messages.sort((left, right) => messageTime(left) - messageTime(right));
  state.messages = anchor === "oldest" ? state.messages.slice(0, MAX_MESSAGES) : state.messages.slice(-MAX_MESSAGES);
}
function oldestMessageId() {
  let oldest = null;
  for (const message of state.messages) {
    if (!Number.isFinite(message.id) || message.id <= 0) continue;
    if (!oldest || messageTime(message) < messageTime(oldest)) oldest = message;
  }
  return oldest?.id ?? null;
}
function countPayloadMessages(payload) {
  if (Array.isArray(payload)) return payload.length;
  if (!payload || typeof payload !== "object") return 0;
  const record = payload;
  let count = 0;
  if (record.global && typeof record.global === "object") count = Math.max(count, countPayloadMessages(record.global));
  if (record.data && typeof record.data === "object") count = Math.max(count, countPayloadMessages(record.data));
  if (record.results && typeof record.results === "object") count = Math.max(count, countPayloadMessages(record.results));
  if (record.items && typeof record.items === "object") count = Math.max(count, countPayloadMessages(record.items));
  if (Array.isArray(record.messages)) return Math.max(count, record.messages.length);
  if (record.messages && typeof record.messages === "object") return Math.max(count, Object.keys(record.messages).length);
  return count;
}
function messageTime(message) {
  const raw = message.createdAt ?? message.created_at ?? 0;
  return raw > 1e10 ? raw : raw * 1e3;
}
function formatTime(value) {
  return new Date(value).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}
function mediaId(media) {
  return media?.mediaId || media?.media_id || null;
}
function absoluteRemiliaUrl(url) {
  try {
    const parsed = new URL(url, "https://www.remilia.net");
    return parsed.protocol === "https:" || parsed.protocol === "http:" ? parsed.href : "";
  } catch {
    return "";
  }
}
function isRemiliaMediaUrl(url) {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" && parsed.hostname === "www.remilia.net";
  } catch {
    return false;
  }
}
function formatBody(value) {
  return escapeHtml(value).replace(/\bhttps?:\/\/[^\s<]+/g, (url) => `<a href="${url}" target="_blank" rel="noopener noreferrer">${url}</a>`).replace(/\n/g, "<br>");
}
function numberOrUndefined(value) {
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : void 0;
}
function numberOrNull(value) {
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : null;
}
function stringOrUndefined(value) {
  return typeof value === "string" && value ? value : void 0;
}
function stringOrNull(value) {
  return typeof value === "string" && value ? value : null;
}
function objectValue(value) {
  return value && typeof value === "object" ? value : {};
}
function asRecord(value) {
  return objectValue(value);
}
function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char] ?? char);
}
export {
  boot,
  close,
  disable,
  dispose,
  onRouteChange,
  open
};
