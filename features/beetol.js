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

// src/features/beetol/content.js
function mountBeetolGame(context = {}) {
  const ROOT_VERSION = "2026-06-28-settings-dark-signin";
  const existingRoot = document.getElementById("beetol-hunter-root");
  if (existingRoot) {
    if (existingRoot.dataset.version === ROOT_VERSION) return;
    existingRoot.remove();
  }
  function hasExtensionRuntime() {
    return typeof globalThis.chrome?.runtime?.id === "string" && chrome.runtime.id.length > 0;
  }
  const ACTIONS = [
    ["catchBeetle", "Claim Beetle", "claim-beetle.png"],
    ["beetleHunt", "Hunt Beetle", "hunt-beetle.png"],
    ["claimUBC", "Claim Cheese", "claim-cheese.png"],
    ["junkFaucet", "Junk Faucet", "junk-faucet.png"]
  ];
  const TAB_COOLDOWN_KEYS = ["catchBeetle", "beetleHunt"];
  const TAB_ICON_URL = chrome.runtime.getURL("beetol/icons/hunt-beetle.png");
  const ACTION_ICON_URLS = Object.fromEntries(ACTIONS.map(([key, _label, icon]) => [
    key,
    chrome.runtime.getURL(`beetol/icons/${icon}`)
  ]));
  const POSITION_KEY = "beetol.hunterPosition";
  const COOLDOWN_STATE_KEY = "beetol.cooldownState";
  const COOLDOWN_STATE_VERSION = 3;
  const ENABLED_KEY = "milxdy.remistats.beetol.enabled";
  const SETTINGS_THEME_KEY = "milxdy.settings.theme";
  const LEGACY_PREFIX = "bextol";
  const LEGACY_ENABLED_KEY = `milxdy.${LEGACY_PREFIX}.enabled`;
  const SNAP_MARGIN = 10;
  const runtimeScheduler = context.scheduler || createFallbackRuntimeScheduler();
  const lifecycleSignal = context.signal || null;
  const runtimeSendMessage = context.sendMessage || ((message) => chrome.runtime.sendMessage(message));
  const lifecycleActive = () => state.enabled && lifecycleSignal?.aborted !== true;
  const state = {
    enabled: true,
    signedIn: false,
    loading: false,
    settings: {
      color: "red",
      mode: "settings",
      settingsTheme: "system"
    },
    user: null,
    fetchedAt: 0,
    cooldowns: {
      catchBeetle: null,
      beetleHunt: null,
      claimUBC: null,
      junkFaucet: null
    },
    cooldownExpiresAt: {
      catchBeetle: null,
      beetleHunt: null,
      claimUBC: null,
      junkFaucet: null
    },
    huntCharges: 3,
    message: "",
    messageKind: "",
    menuSoundArmed: false,
    position: null,
    layout: { x: 10, width: 156, height: 320, topOffset: 10 },
    dragging: null,
    photoViewerOpen: false,
    dockOpen: false,
    dockSide: "left",
    appFrame: null
  };
  const disposables = [];
  function addDisposable(disposable) {
    disposables.push(disposable);
  }
  function addRepeatingTask(callback, delayMs) {
    let disposed = false;
    let cancelTimer = null;
    const run = () => {
      cancelTimer = null;
      if (disposed || !lifecycleActive()) return;
      callback();
      if (!disposed && lifecycleActive()) cancelTimer = runtimeScheduler.timeout(run, delayMs);
    };
    cancelTimer = runtimeScheduler.timeout(run, delayMs);
    addDisposable(() => {
      disposed = true;
      cancelTimer?.();
      cancelTimer = null;
    });
  }
  function disposeAll() {
    while (disposables.length) {
      const disposable = disposables.pop();
      try {
        disposable?.();
      } catch {
      }
    }
  }
  const root = document.createElement("div");
  root.id = "beetol-hunter-root";
  root.dataset.version = ROOT_VERSION;
  root.innerHTML = `
    <div class="beetol-shell" aria-live="polite">
      <button class="beetol-tab" type="button" title="Beetol Game">
        <span class="beetol-icon">\u{1FAB2}</span>
        <span id="beetol-next">--</span>
      </button>
      <section class="beetol-panel">
        <div class="beetol-head">
          <div>
            <div class="beetol-title">Beetol Game</div>
            <div id="beetol-user" class="beetol-subtitle">Checking session...</div>
          </div>
          <button id="beetol-minimize" class="beetol-icon-btn" type="button" title="Minimize" aria-label="Minimize">_</button>
          <button id="beetol-refresh" class="beetol-icon-btn" type="button" title="Refresh">&#8635;</button>
        </div>
        <div id="beetol-signed-out" class="beetol-signed-out-msg">
          <a href="https://www.remilia.net/" target="_blank" rel="noopener noreferrer">Sign in</a>
          <span>to RemiliaNET, then retry Beetol.</span>
          <button id="beetol-retry-session" type="button">Retry session</button>
        </div>
        <div id="beetol-actions" class="beetol-actions"></div>
        <button id="beetol-crunch-junk" class="beetol-crunch-junk" type="button">Crunch All Junk</button>
        <div class="beetol-footer">
          <span id="beetol-message"></span>
        </div>
      </section>
    </div>
  `;
  document.documentElement.appendChild(root);
  root.dataset.docked = "true";
  root.querySelector(".beetol-icon").innerHTML = `<img src="${TAB_ICON_URL}" alt="">`;
  root.querySelector("#beetol-refresh").textContent = String.fromCharCode(8635);
  const els = {
    shell: root.querySelector(".beetol-shell"),
    panel: root.querySelector(".beetol-panel"),
    head: root.querySelector(".beetol-head"),
    next: root.querySelector("#beetol-next"),
    user: root.querySelector("#beetol-user"),
    signedOut: root.querySelector("#beetol-signed-out"),
    retrySession: root.querySelector("#beetol-retry-session"),
    actions: root.querySelector("#beetol-actions"),
    crunchJunk: root.querySelector("#beetol-crunch-junk"),
    message: root.querySelector("#beetol-message"),
    refresh: root.querySelector("#beetol-refresh"),
    minimize: root.querySelector("#beetol-minimize")
  };
  function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
  }
  function snapPosition(x, y) {
    const width = els.shell.offsetWidth || root.offsetWidth || 156;
    const height = els.shell.offsetHeight || root.offsetHeight || 42;
    const maxX = Math.max(SNAP_MARGIN, window.innerWidth - width - SNAP_MARGIN);
    const maxY = Math.max(SNAP_MARGIN, window.innerHeight - height - SNAP_MARGIN);
    const clampedX = clamp(x, SNAP_MARGIN, maxX);
    const clampedY = clamp(y, SNAP_MARGIN, maxY);
    const distances = [
      { edge: "left", distance: clampedX - SNAP_MARGIN, x: SNAP_MARGIN, y: clampedY },
      { edge: "right", distance: maxX - clampedX, x: maxX, y: clampedY },
      { edge: "top", distance: clampedY - SNAP_MARGIN, x: clampedX, y: SNAP_MARGIN },
      { edge: "bottom", distance: maxY - clampedY, x: clampedX, y: maxY }
    ];
    return distances.sort((a, b) => a.distance - b.distance)[0];
  }
  function applyPosition(position = state.position) {
    if (root.dataset.docked === "true") {
      applyDockPosition();
      return;
    }
    const next = position || { edge: "left", x: state.layout.x, y: state.layout.topOffset };
    const snapped = snapPosition(next.x, next.y);
    state.position = { edge: next.edge || snapped.edge, x: snapped.x, y: snapped.y };
    state.layout.x = state.position.x;
    state.layout.topOffset = state.position.y;
    root.style.left = `${state.position.x}px`;
    root.style.top = `${state.position.y}px`;
    root.dataset.snap = state.position.edge;
    root.dataset.snapX = state.position.x > window.innerWidth / 2 ? "right" : "left";
    root.dataset.snapY = state.position.y > window.innerHeight / 2 ? "bottom" : "top";
  }
  function applyDockPosition() {
    registerOverlayAppRoot("beetol", root);
    state.position = { edge: state.dockSide, x: state.layout.x, y: state.layout.topOffset };
    root.style.left = `${state.layout.x}px`;
    root.style.right = "auto";
    root.style.top = `${state.layout.topOffset}px`;
    root.dataset.snap = state.dockSide;
    root.dataset.snapX = state.dockSide;
    root.dataset.snapY = state.layout.topOffset > window.innerHeight / 2 ? "bottom" : "top";
  }
  async function restoreDockLayout(legacyPosition = state.position) {
    const layout = await restoreOverlayPanelBox("beetol", {
      side: state.dockSide,
      minWidth: 120,
      minHeight: 160,
      defaultWidth: els.shell.offsetWidth || root.offsetWidth || 156,
      defaultHeight: els.shell.offsetHeight || root.offsetHeight || 320,
      legacy: {
        width: els.shell.offsetWidth || root.offsetWidth || 156,
        height: els.shell.offsetHeight || root.offsetHeight || 320,
        topOffset: legacyPosition?.y
      }
    });
    state.layout = {
      x: layout.x ?? legacyPosition?.x ?? state.layout.x,
      width: layout.width,
      height: layout.height,
      topOffset: layout.topOffset
    };
    state.position = { edge: state.dockSide, x: state.layout.x, y: state.layout.topOffset };
    applyDockPosition();
  }
  function savePosition() {
    if (root.dataset.docked === "true") return;
    if (!hasExtensionRuntime() || !state.position) return;
    chrome.storage.local.set({ [POSITION_KEY]: state.position });
  }
  function saveCooldownState() {
    if (!hasExtensionRuntime()) return;
    chrome.storage.local.set({
      [COOLDOWN_STATE_KEY]: {
        version: COOLDOWN_STATE_VERSION,
        savedAt: Date.now(),
        expiresAt: state.cooldownExpiresAt,
        huntCharges: state.huntCharges
      }
    });
  }
  function send(message) {
    if (!lifecycleActive()) return Promise.resolve(null);
    return runtimeSendMessage(message, message?.type || "beetol:message");
  }
  function preloadIcon(url) {
    try {
      const image = new Image();
      image.decoding = "async";
      image.src = url;
      image.decode?.().catch(() => {
      });
    } catch {
    }
  }
  [TAB_ICON_URL, ...Object.values(ACTION_ICON_URLS)].forEach(preloadIcon);
  let audioContext = null;
  function playTone(frequency, duration = 0.08, gain = 0.035) {
    try {
      const AudioContext = globalThis.AudioContext || globalThis.webkitAudioContext;
      if (!AudioContext) return;
      audioContext ||= new AudioContext();
      const oscillator = audioContext.createOscillator();
      const volume = audioContext.createGain();
      oscillator.type = "triangle";
      oscillator.frequency.value = frequency;
      volume.gain.setValueAtTime(1e-4, audioContext.currentTime);
      volume.gain.exponentialRampToValueAtTime(gain, audioContext.currentTime + 0.01);
      volume.gain.exponentialRampToValueAtTime(1e-4, audioContext.currentTime + duration);
      oscillator.connect(volume);
      volume.connect(audioContext.destination);
      oscillator.start();
      oscillator.stop(audioContext.currentTime + duration + 0.02);
    } catch {
    }
  }
  function playMenuSound() {
    playTone(660, 0.07, 0.025);
    setTimeout(() => playTone(880, 0.06, 0.018), 42);
  }
  function playDefaultActionSound() {
    playTone(440, 0.05, 0.03);
    setTimeout(() => playTone(740, 0.08, 0.022), 38);
  }
  function playClaimSound() {
    playTone(520, 0.045, 0.024);
    setTimeout(() => playTone(660, 0.055, 0.018), 34);
    setTimeout(() => playTone(880, 0.05, 0.014), 74);
  }
  function playHuntSound() {
    playTone(330, 0.045, 0.022);
    setTimeout(() => playTone(494, 0.07, 0.018), 38);
    setTimeout(() => playTone(392, 0.045, 0.012), 88);
  }
  function playActionSound(action = "") {
    if (action === "catchBeetle" || action === "claimUBC") {
      playClaimSound();
      return;
    }
    if (action === "beetleHunt") {
      playHuntSound();
      return;
    }
    playDefaultActionSound();
  }
  function playCrunchSound() {
    try {
      const AudioContext = globalThis.AudioContext || globalThis.webkitAudioContext;
      if (!AudioContext) return;
      audioContext ||= new AudioContext();
      audioContext.resume?.();
      const start = audioContext.currentTime;
      for (let i = 0; i < 7; i += 1) {
        const duration = 0.035 + i * 6e-3;
        const buffer = audioContext.createBuffer(1, audioContext.sampleRate * duration, audioContext.sampleRate);
        const data = buffer.getChannelData(0);
        for (let j = 0; j < data.length; j += 1) {
          data[j] = (Math.random() * 2 - 1) * (1 - j / data.length);
        }
        const source = audioContext.createBufferSource();
        const filter = audioContext.createBiquadFilter();
        const gain = audioContext.createGain();
        filter.type = "bandpass";
        filter.frequency.value = 480 + Math.random() * 780;
        filter.Q.value = 2.8;
        gain.gain.setValueAtTime(1e-4, start + i * 0.055);
        gain.gain.exponentialRampToValueAtTime(0.075, start + i * 0.055 + 6e-3);
        gain.gain.exponentialRampToValueAtTime(1e-4, start + i * 0.055 + duration);
        source.buffer = buffer;
        source.connect(filter);
        filter.connect(gain);
        gain.connect(audioContext.destination);
        source.start(start + i * 0.055);
      }
      [120, 95, 72].forEach((frequency, index) => {
        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();
        oscillator.type = "square";
        oscillator.frequency.setValueAtTime(frequency, start + index * 0.11);
        oscillator.frequency.exponentialRampToValueAtTime(frequency * 0.62, start + index * 0.11 + 0.09);
        gain.gain.setValueAtTime(1e-4, start + index * 0.11);
        gain.gain.exponentialRampToValueAtTime(0.035, start + index * 0.11 + 0.01);
        gain.gain.exponentialRampToValueAtTime(1e-4, start + index * 0.11 + 0.1);
        oscillator.connect(gain);
        gain.connect(audioContext.destination);
        oscillator.start(start + index * 0.11);
        oscillator.stop(start + index * 0.11 + 0.11);
      });
    } catch {
    }
  }
  function fmtMs(ms) {
    if (ms === null || Number.isNaN(ms)) return "--";
    if (ms <= 0) return "Ready";
    const seconds = Math.ceil(ms / 1e3);
    const h = Math.floor(seconds / 3600);
    const m = Math.floor(seconds % 3600 / 60);
    const s = seconds % 60;
    if (h) return `${h}h ${String(m).padStart(2, "0")}m`;
    if (m) return `${m}m ${String(s).padStart(2, "0")}s`;
    return `${s}s`;
  }
  function fmtBadgeMs(ms) {
    if (ms === null || Number.isNaN(ms)) return "";
    if (ms <= 0) return "";
    const seconds = Math.ceil(ms / 1e3);
    const h = Math.floor(seconds / 3600);
    const m = Math.floor(seconds % 3600 / 60);
    const s = seconds % 60;
    if (h) return m ? `${h}h${m}m` : `${h}h`;
    if (m) return `${m}m`;
    return `${s}s`;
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
      const timestamp = Date.parse(trimmed);
      if (Number.isFinite(timestamp) && timestamp > Date.now()) return timestamp - Date.now();
    }
    return 0;
  }
  function currentCooldowns() {
    const now = Date.now();
    return Object.fromEntries(Object.entries(state.cooldownExpiresAt).map(([key, value]) => [
      key,
      value === null ? 0 : Math.max(0, value - now)
    ]));
  }
  function itemName(key) {
    return key.replace(/_/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());
  }
  function setMessage(text, kind = "") {
    state.message = text;
    state.messageKind = kind;
    render();
  }
  function applySettings(settings = {}) {
    state.settings = {
      color: settings.beetolColor || state.settings.color || "red",
      mode: settings.beetolMode || state.settings.mode || "settings",
      settingsTheme: settings[SETTINGS_THEME_KEY] || state.settings.settingsTheme || "system"
    };
    root.dataset.color = state.settings.color;
    root.dataset.mode = resolvedPanelMode();
  }
  function resolvedPanelMode() {
    if (state.settings.mode === "light" || state.settings.mode === "dark") return state.settings.mode;
    if (state.settings.settingsTheme === "light" || state.settings.settingsTheme === "dark") {
      return state.settings.settingsTheme;
    }
    return resolveOverlayPanelTheme();
  }
  function firstFiniteNumber(values) {
    for (const value of values) {
      const number = Number(value);
      if (Number.isFinite(number)) return number;
    }
    return null;
  }
  function firstBoolean(values) {
    for (const value of values) {
      if (typeof value === "boolean") return value;
      if (typeof value === "number" && Number.isFinite(value) && (value === 0 || value === 1)) return Boolean(value);
      if (typeof value === "string") {
        const normalized = value.trim().toLowerCase();
        if (["true", "yes", "ready", "available", "enabled", "1"].includes(normalized)) return true;
        if (["false", "no", "not_ready", "not ready", "unavailable", "disabled", "0"].includes(normalized)) return false;
      }
    }
    return null;
  }
  function huntStateFromUser(user) {
    const actionData = user?.beetleHunt || user?.actions?.beetleHunt || {};
    const cooldown = cooldownFromUser(user, "beetleHunt");
    const cooldownMs = normalizeCooldownMs(cooldown);
    const message = [
      actionData?.message,
      actionData?.error,
      user?.beetleHuntMessage,
      user?.huntMessage
    ].find((value) => typeof value === "string" && value.trim());
    const charges = firstFiniteNumber([
      user?.beetleHuntCharges,
      user?.huntCharges,
      user?.huntsRemaining,
      user?.beetleHuntsRemaining,
      user?.charges?.beetleHunt,
      actionData?.charges,
      actionData?.remainingCharges,
      actionData?.huntsRemaining,
      actionData?.remaining
    ]);
    const available = firstBoolean([
      user?.canBeetleHunt,
      user?.canHunt,
      user?.beetleHuntAvailable,
      user?.huntAvailable,
      actionData?.canUse,
      actionData?.canRun,
      actionData?.canHunt,
      actionData?.available,
      actionData?.availableNow,
      actionData?.ready,
      actionData?.enabled
    ]);
    const cooldownActive = firstBoolean([
      user?.beetleHuntOnCooldown,
      user?.huntOnCooldown,
      actionData?.onCooldown,
      actionData?.isCooldown,
      actionData?.cooldownActive,
      actionData?.cooldown,
      actionData?.disabled
    ]);
    const cooldownMessage = isCooldownMessage(message);
    const hasSignal = charges !== null || available !== null || cooldownActive !== null || cooldownMs > 0 || cooldown === 0 || cooldownMessage;
    return {
      hasSignal,
      charges: charges === null ? null : clamp(Math.floor(charges), 0, 3),
      cooldownMs,
      explicitlyReady: available === true || cooldown === 0,
      explicitlyUnavailable: available === false || cooldownActive === true || charges === 0 || cooldownMs > 0 || cooldownMessage
    };
  }
  function mergeCooldowns(user) {
    const now = Date.now();
    state.fetchedAt = now;
    const huntState = huntStateFromUser(user);
    const serverSaysHuntReady = huntState.hasSignal && !huntState.explicitlyUnavailable && (huntState.explicitlyReady || huntState.charges !== null && huntState.charges > 0);
    for (const key of Object.keys(state.cooldowns)) {
      const cooldown = cooldownFromUser(user, key);
      const cooldownMs = normalizeCooldownMs(cooldown);
      if (cooldownMs > 0 || cooldown === 0) {
        setActionCooldown(key, cooldownMs);
      } else if (state.cooldownExpiresAt[key] !== null && state.cooldownExpiresAt[key] <= now) {
        clearActionCooldown(key);
      }
    }
    if (serverSaysHuntReady) {
      clearActionCooldown("beetleHunt");
    }
    if (huntState.charges !== null) {
      state.huntCharges = huntState.charges;
    }
    if (huntState.explicitlyUnavailable) {
      if (huntState.cooldownMs > 0) {
        setActionCooldown("beetleHunt", huntState.cooldownMs);
      } else if ((state.cooldownExpiresAt.beetleHunt ?? 0) <= now) {
        state.huntCharges = 0;
      }
    }
    if ((state.cooldownExpiresAt.beetleHunt ?? 0) > now) {
      state.huntCharges = 0;
    } else if ((state.cooldownExpiresAt.beetleHunt ?? 0) <= now && state.huntCharges <= 0 && serverSaysHuntReady) {
      state.huntCharges = 3;
    }
    saveCooldownState();
  }
  function cooldownFromUser(user, action) {
    const actionData = user?.[action] || user?.actions?.[action] || {};
    const values = [
      user?.cooldowns?.[action],
      user?.cooldownExpiresAt?.[action],
      user?.cooldownUntil?.[action],
      actionData?.cooldownMs,
      actionData?.cooldown,
      actionData?.cooldownRemaining,
      actionData?.cooldownRemainingMs,
      actionData?.remainingMs,
      actionData?.remaining,
      actionData?.retryAfterMs,
      actionData?.retryAfter,
      actionData?.cooldownUntil,
      actionData?.availableAt,
      actionData?.nextAt
    ];
    return values.find((value) => normalizeCooldownMs(value) > 0 || value === 0);
  }
  function setActionCooldown(action, cooldownMs) {
    const ms = normalizeCooldownMs(cooldownMs);
    if (ms > 0) {
      state.cooldowns[action] = ms;
      state.cooldownExpiresAt[action] = Date.now() + ms;
      if (action === "beetleHunt") state.huntCharges = 0;
    } else {
      clearActionCooldown(action);
    }
  }
  function clearActionCooldown(action) {
    state.cooldowns[action] = 0;
    state.cooldownExpiresAt[action] = null;
    if (action === "beetleHunt" && state.huntCharges <= 0) state.huntCharges = 3;
  }
  function applyStoredCooldownState(value) {
    if (!value || typeof value !== "object") return;
    const now = Date.now();
    const expiresAt = value.expiresAt || value.cooldownExpiresAt || {};
    const cooldowns = value.cooldowns || {};
    const savedAt = Number(value.savedAt || value.updatedAt || value.fetchedAt || 0);
    for (const key of Object.keys(state.cooldownExpiresAt)) {
      let expiry = Number(expiresAt[key]);
      if (!Number.isFinite(expiry)) {
        const cooldownMs = normalizeCooldownMs(cooldowns[key]);
        if (cooldownMs > 0) {
          expiry = Number.isFinite(savedAt) && savedAt > 0 ? savedAt + cooldownMs : now + cooldownMs;
        }
      }
      state.cooldownExpiresAt[key] = Number.isFinite(expiry) && expiry > now ? expiry : null;
    }
    const charges = value.version === COOLDOWN_STATE_VERSION ? Number(value.huntCharges) : Number.NaN;
    if (Number.isFinite(charges)) {
      state.huntCharges = clamp(Math.floor(charges), 0, 3);
    } else if ((state.cooldownExpiresAt.beetleHunt ?? 0) <= now) {
      state.huntCharges = 3;
    }
    if ((state.cooldownExpiresAt.beetleHunt ?? 0) > now) state.huntCharges = 0;
    else if (state.huntCharges <= 0) state.huntCharges = 3;
  }
  function render() {
    if (lifecycleSignal?.aborted) return;
    if (!hasExtensionRuntime()) {
      root.hidden = true;
      state.enabled = false;
      return;
    }
    root.hidden = !state.enabled;
    if (!state.enabled) return;
    root.dataset.dockOpen = String(state.dockOpen);
    root.classList.toggle("beetol-signed-out", !state.signedIn);
    root.classList.toggle("beetol-loading", state.loading);
    els.head.hidden = !state.signedIn;
    els.signedOut.hidden = state.signedIn;
    els.actions.hidden = !state.signedIn;
    els.crunchJunk.hidden = !state.signedIn;
    els.crunchJunk.disabled = state.loading;
    if (!state.signedIn) {
      els.user.textContent = "Not signed in";
      els.next.textContent = "Sign in";
    } else {
      const name = state.user?.username || state.user?.name || state.user?.displayName || "Signed in";
      els.user.textContent = name;
      const cds = currentCooldowns();
      const tabCooldowns = TAB_COOLDOWN_KEYS.map((key) => key === "beetleHunt" && state.huntCharges <= 0 && cds[key] <= 0 ? null : cds[key]);
      const ready = tabCooldowns.filter((value) => value === 0);
      if (ready.length) els.next.textContent = ready.length === 2 ? "Both ready" : "Ready";
      else {
        const next = tabCooldowns.filter((value) => value !== null && value > 0).sort((a, b) => a - b)[0];
        els.next.textContent = next ? fmtMs(next) : "--";
      }
      els.actions.innerHTML = ACTIONS.map(([key, label, icon]) => {
        const cd = cds[key];
        const readyClass = cd === 0 ? " is-ready" : "";
        const cooldownClass = cd > 0 ? " is-cooldown" : "";
        const exhaustedClass = key === "beetleHunt" && cd <= 0 && state.huntCharges <= 0 ? " is-exhausted" : "";
        const huntClass = key === "beetleHunt" ? " is-hunt" : "";
        const disabled = state.loading || cd > 0 ? " disabled" : "";
        const iconUrl = ACTION_ICON_URLS[key];
        const cooldownLabel = fmtMs(cd);
        const huntStatus = cd > 0 ? cooldownLabel : `${state.huntCharges}/3`;
        const huntChargeAttr = key === "beetleHunt" ? ` data-hunt-charges="${state.huntCharges}"` : "";
        const huntFill = key === "beetleHunt" ? ` style="--beetol-hunt-fill: ${Math.max(0, state.huntCharges) / 3 * 100}%; --beetol-hunt-icon: url('${iconUrl}')"` : "";
        return `
          <button class="beetol-action${readyClass}${cooldownClass}${exhaustedClass}${huntClass}" data-action="${key}" type="button" title="${label}" aria-label="${label}"${disabled}${huntChargeAttr}${huntFill}>
            <span class="beetol-action-icon">
              <img src="${iconUrl}" alt="">
              ${key === "beetleHunt" ? '<span class="beetol-hunt-fill-icon" aria-hidden="true"></span>' : ""}
            </span>
            <span class="beetol-action-label">${label}</span>
            <strong>${key === "beetleHunt" ? huntStatus : cooldownLabel}</strong>
          </button>
        `;
      }).join("");
    }
    els.message.textContent = state.message;
    els.message.className = state.messageKind ? `beetol-${state.messageKind}` : "";
    state.appFrame?.updateDock({
      badgeText: dockBadgeText(),
      title: state.signedIn ? `Beetol Game: ${els.next.textContent || ""}` : "Beetol Game: sign in"
    });
  }
  function dockBadgeText() {
    if (!state.signedIn) return "";
    const cds = currentCooldowns();
    const tabCooldowns = TAB_COOLDOWN_KEYS.map((key) => key === "beetleHunt" && state.huntCharges <= 0 && cds[key] <= 0 ? null : cds[key]);
    const next = tabCooldowns.filter((value) => value !== null && value > 0).sort((a, b) => a - b)[0];
    return next ? fmtBadgeMs(next) : "";
  }
  async function checkAuthStatus(silent = false) {
    if (!lifecycleActive()) return false;
    state.loading = true;
    if (!silent) setMessage("Checking session...");
    render();
    const response = await send({ type: "beetol:authStatus" });
    if (!lifecycleActive()) return false;
    state.loading = false;
    state.signedIn = Boolean(response?.signedIn);
    if (!state.signedIn) {
      setMessage(response?.error || "No RemiliaNET browser session detected.", "warn");
      render();
      return false;
    }
    setMessage("Session detected.");
    render();
    await refreshState(true);
    return true;
  }
  async function refreshState(silent = false) {
    if (!lifecycleActive() || document.hidden) return;
    if (!state.signedIn) return;
    state.loading = true;
    if (!silent) setMessage("Refreshing...");
    render();
    const response = await send({ type: "beetol:getState" });
    if (!lifecycleActive()) return;
    state.loading = false;
    if (response?.authRequired) {
      state.signedIn = false;
      setMessage("Session expired.", "warn");
      render();
      return;
    }
    if (!response?.ok) {
      setMessage(response?.data?.message || response?.error || "Refresh failed.", "warn");
      render();
      return;
    }
    state.user = response.user;
    mergeCooldowns(response.user);
    if (!silent) setMessage("Updated.");
    render();
  }
  function displayedHuntCharges(button) {
    const value = Number(button?.dataset?.huntCharges);
    return Number.isFinite(value) ? clamp(Math.floor(value), 0, 3) : state.huntCharges;
  }
  function isCooldownMessage(message) {
    return /cool\s*down|try again|not ready|wait/i.test(String(message || ""));
  }
  async function runAction(action, button = null) {
    if (!lifecycleActive()) return;
    const label = ACTIONS.find(([key]) => key === action)?.[1] || action;
    const chargesBeforeAction = action === "beetleHunt" ? displayedHuntCharges(button) : state.huntCharges;
    if (action === "beetleHunt") state.huntCharges = chargesBeforeAction;
    state.loading = true;
    setMessage(`${label}...`);
    render();
    const response = await send({ type: "beetol:action", action });
    if (!lifecycleActive()) return;
    state.loading = false;
    const responseMessage = response?.data?.message || response?.actionResult?.message || response?.error || "";
    if (response?.authRequired) {
      state.signedIn = false;
      setMessage("Session expired.", "warn");
      render();
      return;
    }
    if (!response?.ok) {
      const cooldownMs = response?.cooldownMs || normalizeCooldownMs(responseMessage);
      if (action === "beetleHunt" && (chargesBeforeAction <= 1 || isCooldownMessage(responseMessage))) {
        if (cooldownMs > 0) {
          setActionCooldown(action, cooldownMs);
        } else {
          state.huntCharges = 0;
        }
        state.fetchedAt = Date.now();
        saveCooldownState();
        setMessage(cooldownMs > 0 ? `${label} ready in ${fmtMs(cooldownMs)}.` : responseMessage || `${label}: try again after cooldown.`, "warn");
      } else {
        setMessage(responseMessage || `${label} failed.`, "warn");
      }
      render();
      return;
    }
    if (response.actionResult?.success === false) {
      if (response.user) {
        state.user = response.user;
        mergeCooldowns(response.user);
      }
      const cooldownMs = response.cooldownMs || response.actionResult.cooldownMs || currentCooldowns()[action] || 0;
      const message = response.actionResult.message || `${label} failed.`;
      if (cooldownMs > 0) {
        setActionCooldown(action, cooldownMs);
        state.fetchedAt = Date.now();
        saveCooldownState();
        setMessage(`${label} ready in ${fmtMs(cooldownMs)}.`, "warn");
      } else if (action === "beetleHunt" && (chargesBeforeAction <= 1 || isCooldownMessage(message))) {
        state.huntCharges = 0;
        state.fetchedAt = Date.now();
        saveCooldownState();
        setMessage(message, "warn");
      } else {
        setMessage(message, "warn");
      }
      render();
      return;
    }
    if (response.user) {
      state.user = response.user;
      mergeCooldowns(response.user);
    }
    const hasAuthoritativeHuntState = action === "beetleHunt" && response.user && huntStateFromUser(response.user).hasSignal;
    if (response.cooldownMs > 0) {
      setActionCooldown(action, response.cooldownMs);
    } else if (action === "beetleHunt" && !hasAuthoritativeHuntState) {
      const nextCharges = clamp(chargesBeforeAction - 1, 0, 3);
      state.huntCharges = nextCharges;
    } else if (action === "beetleHunt" && chargesBeforeAction <= 1 && currentCooldowns().beetleHunt <= 0) {
      state.huntCharges = 0;
    }
    saveCooldownState();
    const gained = (response.gained || []).map(({ key, diff }) => diff > 1 ? `${itemName(key)} x${diff}` : itemName(key));
    setMessage(gained.length ? `${label}: ${gained.join(", ")}` : `${label}: done.`);
    render();
  }
  async function crunchJunk() {
    if (!lifecycleActive()) return;
    state.loading = true;
    setMessage("Crunching all junk...");
    render();
    const response = await send({ type: "beetol:crunchJunk" });
    if (!lifecycleActive()) return;
    state.loading = false;
    if (response?.authRequired) {
      state.signedIn = false;
      setMessage("Session expired.", "warn");
      render();
      return;
    }
    if (!response?.ok) {
      setMessage(response?.data?.message || response?.error || "Crunch All Junk failed.", "warn");
      render();
      return;
    }
    if (response.user) {
      state.user = response.user;
      mergeCooldowns(response.user);
    }
    if (response.made > 0) playCrunchSound();
    const skipped = response.skipped ? ` (${response.skipped} skipped)` : "";
    setMessage(`Crunch All Junk: made ${response.made}/${response.pairs} Junk Cube(s)${skipped}.`);
    render();
  }
  els.actions.addEventListener("click", (event) => {
    const button = event.target.closest("[data-action]");
    if (!button || state.loading || button.disabled) return;
    playActionSound(button.dataset.action);
    runAction(button.dataset.action, button);
  });
  els.refresh.addEventListener("click", () => {
    playActionSound();
    if (state.signedIn) refreshState();
    else checkAuthStatus();
  });
  els.retrySession?.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    playActionSound();
    checkAuthStatus();
  });
  els.minimize?.addEventListener("click", () => {
    state.dockOpen = false;
    applyDockPosition();
    render();
  });
  els.crunchJunk.addEventListener("click", () => {
    if (state.loading) return;
    playActionSound();
    crunchJunk();
  });
  function startDrag(event) {
    const button = event.target.closest("button");
    if (event.button !== 0 || button && !button.classList.contains("beetol-tab")) return;
    root.classList.add("beetol-dragging");
    startOverlayPanelDrag(event, {
      appId: "beetol",
      root,
      minWidth: 120,
      minHeight: 160,
      side: () => state.dockSide,
      box: () => ({
        x: state.layout.x,
        width: els.shell.offsetWidth || root.offsetWidth || state.layout.width,
        height: els.shell.offsetHeight || root.offsetHeight || state.layout.height,
        topOffset: state.layout.topOffset
      }),
      setBox: (box) => {
        if (typeof box.x === "number") state.layout.x = box.x;
        if (typeof box.width === "number") state.layout.width = box.width;
        if (typeof box.height === "number") state.layout.height = box.height;
        if (typeof box.topOffset === "number") state.layout.topOffset = box.topOffset;
        state.position = { edge: state.dockSide, x: state.layout.x, y: state.layout.topOffset };
      },
      apply: applyDockPosition,
      persist: () => {
        root.classList.remove("beetol-dragging");
        savePosition();
      },
      disabled: () => state.dockOpen !== true
    });
  }
  root.addEventListener("pointerdown", (event) => {
    if (event.target.closest("a")) return;
    if (!event.target.closest(".beetol-tab, .beetol-head, .beetol-signed-out-msg")) return;
    startDrag(event);
  });
  const resizeListener = () => {
    applyPosition();
    savePosition();
  };
  window.addEventListener("resize", resizeListener);
  addDisposable(() => window.removeEventListener("resize", resizeListener));
  function isPhotoViewerOpen() {
    if (location.pathname.includes("/photo/")) return true;
    return Boolean(document.querySelector(
      '[aria-modal="true"] [data-testid="tweetPhoto"], [aria-modal="true"] img[src*="twimg.com/media"]'
    ));
  }
  function syncPhotoViewerOffset() {
    const open2 = isPhotoViewerOpen();
    if (state.photoViewerOpen === open2) return;
    state.photoViewerOpen = open2;
    root.dataset.photoViewer = String(open2);
  }
  let cancelPhotoViewerSync = null;
  const schedulePhotoViewerSync = () => {
    if (!lifecycleActive() || cancelPhotoViewerSync) return;
    cancelPhotoViewerSync = runtimeScheduler.timeout(() => {
      cancelPhotoViewerSync = null;
      if (!lifecycleActive()) return;
      syncPhotoViewerOffset();
    }, 80);
  };
  addDisposable(() => {
    cancelPhotoViewerSync?.();
    cancelPhotoViewerSync = null;
  });
  let cancelPhotoViewerFollowUp = null;
  const schedulePhotoViewerFollowUp = (delayMs) => {
    if (!lifecycleActive()) return;
    cancelPhotoViewerFollowUp?.();
    cancelPhotoViewerFollowUp = runtimeScheduler.timeout(() => {
      cancelPhotoViewerFollowUp = null;
      if (!lifecycleActive()) return;
      schedulePhotoViewerSync();
    }, delayMs);
  };
  addDisposable(() => {
    cancelPhotoViewerFollowUp?.();
    cancelPhotoViewerFollowUp = null;
  });
  const photoViewerClickListener = () => {
    schedulePhotoViewerSync();
    schedulePhotoViewerFollowUp(350);
  };
  document.addEventListener("click", photoViewerClickListener, true);
  addDisposable(() => document.removeEventListener("click", photoViewerClickListener, true));
  const photoViewerKeyListener = (event) => {
    if (event.key === "Escape") schedulePhotoViewerFollowUp(120);
  };
  document.addEventListener("keydown", photoViewerKeyListener, true);
  addDisposable(() => document.removeEventListener("keydown", photoViewerKeyListener, true));
  syncPhotoViewerOffset();
  els.shell.addEventListener("pointerenter", () => {
    if (state.menuSoundArmed) return;
    state.menuSoundArmed = true;
    playMenuSound();
  });
  els.shell.addEventListener("pointerleave", () => {
    state.menuSoundArmed = false;
  });
  const storageListener = (changes, area) => {
    if (!lifecycleActive()) return;
    if (area !== "local") return;
    if (changes[ENABLED_KEY]) {
      state.enabled = changes[ENABLED_KEY].newValue !== false;
      render();
      if (state.enabled && state.signedIn) refreshState(true);
      return;
    }
    applySettings({
      beetolColor: changes.beetolColor?.newValue,
      beetolMode: changes.beetolMode?.newValue,
      [SETTINGS_THEME_KEY]: changes[SETTINGS_THEME_KEY]?.newValue
    });
    if (changes["beetol.accessToken"]) {
      state.signedIn = Boolean(changes["beetol.accessToken"].newValue);
      if (state.signedIn) refreshState(true);
      else {
        state.user = null;
        render();
      }
    } else {
      render();
    }
  };
  chrome.storage.onChanged.addListener(storageListener);
  addDisposable(() => chrome.storage.onChanged.removeListener(storageListener));
  const panelThemeListener = () => {
    if (!lifecycleActive()) return;
    if (state.settings.mode !== "settings" || state.settings.settingsTheme !== "system") return;
    root.dataset.mode = resolvedPanelMode();
  };
  addDisposable(observeOverlayPanelTheme(panelThemeListener));
  addRepeatingTask(() => {
    if (lifecycleActive() && !document.hidden) render();
  }, 1e3);
  addRepeatingTask(() => {
    if (lifecycleActive() && !document.hidden) refreshState(true);
  }, 6e4);
  state.appFrame = createOverlayAppFrame({
    id: "beetol",
    label: "Beetol Game",
    icon: TAB_ICON_URL,
    badgeText: "",
    isOpen: () => state.dockOpen,
    onOpen: () => {
      if (!lifecycleActive()) return;
      state.dockOpen = true;
      applyDockPosition();
      render();
    },
    onClose: () => {
      if (!lifecycleActive()) return;
      state.dockOpen = false;
      applyDockPosition();
      render();
    },
    onSideChange: (side) => {
      if (!lifecycleActive()) return;
      state.dockSide = side;
      applyDockPosition();
    }
  });
  window.__milxdyBeetolLifecycle = {
    open() {
      if (!lifecycleActive()) return;
      state.dockOpen = true;
      applyDockPosition();
      render();
    },
    close() {
      if (!lifecycleActive()) return;
      state.dockOpen = false;
      applyDockPosition();
      render();
    },
    dispose() {
      state.dockOpen = false;
      state.enabled = false;
      disposeAll();
      state.appFrame?.remove?.();
      root.remove();
      if (window.__milxdyBeetolLifecycle?.dispose === this.dispose) delete window.__milxdyBeetolLifecycle;
    },
    route() {
      if (!lifecycleActive()) return;
      syncPhotoViewerOffset();
    }
  };
  chrome.storage.local.get({
    beetolColor: "red",
    beetolMode: "settings",
    [SETTINGS_THEME_KEY]: "system",
    [ENABLED_KEY]: void 0,
    [LEGACY_ENABLED_KEY]: true,
    [POSITION_KEY]: null,
    [COOLDOWN_STATE_KEY]: null
  }).then((settings) => {
    if (lifecycleSignal?.aborted) return;
    state.enabled = (settings[ENABLED_KEY] ?? settings[LEGACY_ENABLED_KEY]) !== false;
    state.position = settings[POSITION_KEY];
    void restoreDockLayout(state.position);
    applyStoredCooldownState(settings[COOLDOWN_STATE_KEY]);
    applySettings(settings);
    render();
    if (!state.enabled) return;
    checkAuthStatus(true);
  });
  render();
}
function boot(context = {}) {
  mountBeetolGame(context);
}
function open() {
  window.__milxdyBeetolLifecycle?.open?.();
}
function close() {
  window.__milxdyBeetolLifecycle?.close?.();
}
function onRouteChange() {
  window.__milxdyBeetolLifecycle?.route?.();
}
function disable() {
  window.__milxdyBeetolLifecycle?.dispose?.();
}
function dispose() {
  window.__milxdyBeetolLifecycle?.dispose?.();
}
export {
  boot,
  close,
  disable,
  dispose,
  onRouteChange,
  open
};
