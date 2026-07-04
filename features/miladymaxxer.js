// src/features/miladymaxxer/shared/constants.ts
var DEFAULT_SETTINGS = {
  mode: "milady",
  whitelistHandles: [],
  miladyListHandles: [],
  includeRemiStatsBeetles: true,
  hideNonMiladyOrBeetlePosts: false,
  soundEnabled: true,
  showLevelBadge: true,
  cardTheme: "full"
};
var DEFAULT_STATS = {
  tweetsScanned: 0,
  avatarsChecked: 0,
  cacheHits: 0,
  postsMatched: 0,
  modelMatches: 0,
  errors: 0,
  lastMatchAt: null
};
var DEFAULT_MATCHED_ACCOUNTS = {};
var DEFAULT_COLLECTED_AVATARS = {};
var DEFAULT_PLAYER_STATS = { totalLikesGiven: 0 };
var CLASSIFIER_MODEL_INPUT_SIZE = 128;
var CLASSIFIER_MODEL_CHANNELS = 3;
var CLASSIFIER_MODEL_MEAN = [0.485, 0.456, 0.406];
var CLASSIFIER_MODEL_STD = [0.229, 0.224, 0.225];
var CLASSIFIER_MODEL_METADATA_URL = "generated/milady-mobilenetv3-small.meta.json";
var CLASSIFIER_MODEL_URL = "models/milady-mobilenetv3-small.onnx";

// src/features/miladymaxxer/shared/levels.ts
function getLevel(postsLiked) {
  return Math.floor(Math.sqrt(postsLiked));
}
function getPlayerLevel(totalLikesGiven) {
  if (totalLikesGiven <= 0) return 0;
  if (totalLikesGiven >= 1 && totalLikesGiven < 3) return 1;
  return Math.floor(Math.sqrt(totalLikesGiven / 3)) + 1;
}
function getPlayerLevelProgress(totalLikesGiven) {
  const likes = Math.max(0, totalLikesGiven);
  const level = getPlayerLevel(likes);
  if (level === 0) return { level: 0, current: 0, needed: 1 };
  if (level === 1) {
    return { level: 1, current: likes, needed: 3 };
  }
  const adjustedLevel = level - 1;
  const currentThreshold = 3 * adjustedLevel * adjustedLevel;
  const nextThreshold = 3 * (adjustedLevel + 1) * (adjustedLevel + 1);
  const raw = likes - currentThreshold;
  const span = nextThreshold - currentThreshold;
  return {
    level,
    current: raw === 0 && likes > 0 ? 1 : raw,
    needed: span
  };
}
function getLevelProgress(postsLiked) {
  const level = getLevel(postsLiked);
  const currentThreshold = level * level;
  const nextThreshold = (level + 1) * (level + 1);
  const raw = postsLiked - currentThreshold;
  const span = nextThreshold - currentThreshold;
  return {
    level,
    current: raw === 0 && postsLiked > 0 ? 1 : raw,
    needed: span
  };
}

// src/features/miladymaxxer/shared/image-core.ts
function normalizeProfileImageUrl(source) {
  const url = new URL(source);
  url.search = "";
  url.pathname = url.pathname.replace(
    /_(normal|bigger|mini|reasonably_small|(?:\d+x\d+)|(?:x\d+))(\.[a-z0-9]+)$/i,
    "_400x400$2"
  );
  return url.toString();
}

// src/features/miladymaxxer/shared/storage.ts
var ACTIVE_ACCOUNT_SCOPE_KEY = "miladymaxxer.activeXAccount";
var LEGACY_STATS_KEY = "stats";
var LEGACY_MATCHED_ACCOUNTS_KEY = "matchedAccounts";
var LEGACY_COLLECTED_AVATARS_KEY = "collectedAvatars";
var LEGACY_PLAYER_STATS_KEY = "playerStats";
var SCOPED_KEY_PREFIX = "miladymaxxer.xAccount";
var LEGACY_MIGRATION_KEY = "miladymaxxer.legacyStorageMigratedTo";
async function loadSettings() {
  const stored = await chrome.storage.sync.get({
    mode: DEFAULT_SETTINGS.mode,
    whitelistHandles: DEFAULT_SETTINGS.whitelistHandles,
    miladyListHandles: DEFAULT_SETTINGS.miladyListHandles,
    includeRemiStatsBeetles: DEFAULT_SETTINGS.includeRemiStatsBeetles,
    hideNonMiladyOrBeetlePosts: DEFAULT_SETTINGS.hideNonMiladyOrBeetlePosts,
    soundEnabled: DEFAULT_SETTINGS.soundEnabled,
    showLevelBadge: DEFAULT_SETTINGS.showLevelBadge,
    cardTheme: DEFAULT_SETTINGS.cardTheme
  });
  return {
    mode: isMode(stored.mode) ? stored.mode : DEFAULT_SETTINGS.mode,
    whitelistHandles: normalizeWhitelistHandles(stored.whitelistHandles),
    miladyListHandles: normalizeWhitelistHandles(stored.miladyListHandles),
    includeRemiStatsBeetles: typeof stored.includeRemiStatsBeetles === "boolean" ? stored.includeRemiStatsBeetles : DEFAULT_SETTINGS.includeRemiStatsBeetles,
    hideNonMiladyOrBeetlePosts: typeof stored.hideNonMiladyOrBeetlePosts === "boolean" ? stored.hideNonMiladyOrBeetlePosts : DEFAULT_SETTINGS.hideNonMiladyOrBeetlePosts,
    soundEnabled: typeof stored.soundEnabled === "boolean" ? stored.soundEnabled : DEFAULT_SETTINGS.soundEnabled,
    showLevelBadge: typeof stored.showLevelBadge === "boolean" ? stored.showLevelBadge : DEFAULT_SETTINGS.showLevelBadge,
    cardTheme: isCardTheme(stored.cardTheme) ? stored.cardTheme : DEFAULT_SETTINGS.cardTheme
  };
}
async function loadStats(scope) {
  const key = storageKeyForScope(LEGACY_STATS_KEY, scope);
  const stored = await chrome.storage.local.get({ [key]: DEFAULT_STATS });
  if (stored[key] !== void 0) return normalizeStats(stored[key]);
  return DEFAULT_STATS;
}
async function saveStats(stats2, scope) {
  await chrome.storage.local.set({
    [storageKeyForScope(LEGACY_STATS_KEY, scope)]: stats2
  });
}
async function loadMatchedAccounts(scope) {
  const key = storageKeyForScope(LEGACY_MATCHED_ACCOUNTS_KEY, scope);
  const stored = await chrome.storage.local.get({ [key]: DEFAULT_MATCHED_ACCOUNTS });
  if (stored[key] !== void 0) return normalizeMatchedAccounts(stored[key]);
  return DEFAULT_MATCHED_ACCOUNTS;
}
async function saveMatchedAccounts(matchedAccounts2, scope) {
  await chrome.storage.local.set({
    [storageKeyForScope(LEGACY_MATCHED_ACCOUNTS_KEY, scope)]: matchedAccounts2
  });
}
async function loadCollectedAvatars(scope) {
  const key = storageKeyForScope(LEGACY_COLLECTED_AVATARS_KEY, scope);
  const stored = await chrome.storage.local.get({ [key]: DEFAULT_COLLECTED_AVATARS });
  if (stored[key] !== void 0) return normalizeCollectedAvatars(stored[key]);
  return DEFAULT_COLLECTED_AVATARS;
}
async function saveCollectedAvatars(collectedAvatars2, scope) {
  await chrome.storage.local.set({
    [storageKeyForScope(LEGACY_COLLECTED_AVATARS_KEY, scope)]: collectedAvatars2
  });
}
async function loadPlayerStats(scope) {
  const key = storageKeyForScope(LEGACY_PLAYER_STATS_KEY, scope);
  const stored = await chrome.storage.local.get({ [key]: DEFAULT_PLAYER_STATS });
  if (stored[key] !== void 0) return normalizePlayerStats(stored[key]);
  return DEFAULT_PLAYER_STATS;
}
async function savePlayerStats(playerStats2, scope) {
  await chrome.storage.local.set({ [storageKeyForScope(LEGACY_PLAYER_STATS_KEY, scope)]: playerStats2 });
}
function normalizePlayerStats(raw) {
  if (!raw || typeof raw !== "object") return { ...DEFAULT_PLAYER_STATS };
  const obj = raw;
  return {
    totalLikesGiven: readNumber(obj.totalLikesGiven)
  };
}
async function saveActiveAccountScope(scope) {
  const normalized = normalizeAccountScope(scope);
  if (normalized) {
    await chrome.storage.local.set({ [ACTIVE_ACCOUNT_SCOPE_KEY]: normalized });
  }
}
async function migrateLegacyStorageToScope(scope) {
  const normalized = normalizeAccountScope(scope);
  if (!normalized) return;
  const keys = [
    LEGACY_MIGRATION_KEY,
    LEGACY_STATS_KEY,
    LEGACY_MATCHED_ACCOUNTS_KEY,
    LEGACY_COLLECTED_AVATARS_KEY,
    LEGACY_PLAYER_STATS_KEY,
    storageKeyForScope(LEGACY_STATS_KEY, normalized),
    storageKeyForScope(LEGACY_MATCHED_ACCOUNTS_KEY, normalized),
    storageKeyForScope(LEGACY_COLLECTED_AVATARS_KEY, normalized),
    storageKeyForScope(LEGACY_PLAYER_STATS_KEY, normalized)
  ];
  const stored = await chrome.storage.local.get(keys);
  if (stored[LEGACY_MIGRATION_KEY]) return;
  const updates = { [LEGACY_MIGRATION_KEY]: normalized };
  copyLegacyValue(stored, updates, LEGACY_STATS_KEY, normalized);
  copyLegacyValue(stored, updates, LEGACY_MATCHED_ACCOUNTS_KEY, normalized);
  copyLegacyValue(stored, updates, LEGACY_COLLECTED_AVATARS_KEY, normalized);
  copyLegacyValue(stored, updates, LEGACY_PLAYER_STATS_KEY, normalized);
  await chrome.storage.local.set(updates);
}
function storageKeyForScope(baseKey, scope) {
  const normalized = normalizeAccountScope(scope);
  return normalized ? `${SCOPED_KEY_PREFIX}.${normalized}.${baseKey}` : baseKey;
}
function normalizeAccountScope(scope) {
  const normalized = typeof scope === "string" ? normalizeHandle(scope) : "";
  return normalized || null;
}
function copyLegacyValue(stored, updates, legacyKey, scope) {
  const scopedKey = storageKeyForScope(legacyKey, scope);
  if (stored[scopedKey] === void 0 && stored[legacyKey] !== void 0) {
    updates[scopedKey] = stored[legacyKey];
  }
}
function isMode(value) {
  return value === "off" || value === "milady" || value === "debug";
}
function isCardTheme(value) {
  return value === "full" || value === "no-premium" || value === "silver-only" || value === "off";
}
function normalizeWhitelistHandles(value) {
  if (!Array.isArray(value)) {
    return DEFAULT_SETTINGS.whitelistHandles;
  }
  return Array.from(
    new Set(
      value.filter((handle) => typeof handle === "string").map((handle) => normalizeHandle(handle)).filter((handle) => handle.length > 0)
    )
  ).sort((left, right) => left.localeCompare(right));
}
function normalizeStats(value) {
  if (!value || typeof value !== "object") {
    return DEFAULT_STATS;
  }
  const candidate = value;
  return {
    tweetsScanned: readNumber(candidate.tweetsScanned),
    avatarsChecked: readNumber(candidate.avatarsChecked),
    cacheHits: readNumber(candidate.cacheHits),
    postsMatched: readNumber(candidate.postsMatched),
    modelMatches: readNumber(candidate.modelMatches) || readNumber(candidate.onnxMatches),
    errors: readNumber(candidate.errors),
    lastMatchAt: typeof candidate.lastMatchAt === "string" ? candidate.lastMatchAt : null
  };
}
function readNumber(value) {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}
function normalizeMatchedAccounts(value) {
  if (!value || typeof value !== "object") {
    return DEFAULT_MATCHED_ACCOUNTS;
  }
  const normalized = {};
  for (const [key, entry] of Object.entries(value)) {
    if (!entry || typeof entry !== "object") {
      continue;
    }
    const candidate = entry;
    const handle = normalizeHandle(
      typeof candidate.handle === "string" && candidate.handle.length > 0 ? candidate.handle : key
    );
    if (!handle) {
      continue;
    }
    const verificationStatus = candidate.verificationStatus;
    normalized[handle] = {
      handle,
      displayName: typeof candidate.displayName === "string" ? candidate.displayName : null,
      postsMatched: readNumber(candidate.postsMatched),
      postsLiked: readNumber(candidate.postsLiked),
      lastMatchedAt: typeof candidate.lastMatchedAt === "string" ? candidate.lastMatchedAt : null,
      lastDetectionScore: typeof candidate.lastDetectionScore === "number" && Number.isFinite(candidate.lastDetectionScore) ? candidate.lastDetectionScore : null,
      caught: candidate.caught === true,
      caughtAt: typeof candidate.caughtAt === "string" ? candidate.caughtAt : null,
      verificationStatus: verificationStatus === "verified" || verificationStatus === "unknown" ? verificationStatus : "unverified"
    };
  }
  return normalized;
}
function normalizeCollectedAvatars(value) {
  if (!value || typeof value !== "object") {
    return DEFAULT_COLLECTED_AVATARS;
  }
  const normalized = {};
  for (const [key, entry] of Object.entries(value)) {
    if (!entry || typeof entry !== "object") {
      continue;
    }
    const candidate = entry;
    const normalizedUrl = typeof candidate.normalizedUrl === "string" && candidate.normalizedUrl.length > 0 ? candidate.normalizedUrl : key;
    if (!normalizedUrl) {
      continue;
    }
    normalized[normalizedUrl] = {
      normalizedUrl,
      originalUrl: typeof candidate.originalUrl === "string" && candidate.originalUrl.length > 0 ? candidate.originalUrl : normalizedUrl,
      handles: uniqueStrings(candidate.handles, normalizeHandle),
      displayNames: uniqueStrings(candidate.displayNames),
      sourceSurfaces: uniqueStrings(candidate.sourceSurfaces),
      seenCount: readNumber(candidate.seenCount),
      firstSeenAt: typeof candidate.firstSeenAt === "string" ? candidate.firstSeenAt : (/* @__PURE__ */ new Date(0)).toISOString(),
      lastSeenAt: typeof candidate.lastSeenAt === "string" ? candidate.lastSeenAt : (/* @__PURE__ */ new Date(0)).toISOString(),
      exampleProfileUrl: typeof candidate.exampleProfileUrl === "string" ? candidate.exampleProfileUrl : null,
      exampleNotificationUrl: typeof candidate.exampleNotificationUrl === "string" ? candidate.exampleNotificationUrl : null,
      exampleTweetUrl: typeof candidate.exampleTweetUrl === "string" ? candidate.exampleTweetUrl : null,
      heuristicMatch: typeof candidate.heuristicMatch === "boolean" ? candidate.heuristicMatch : null,
      heuristicSource: candidate.heuristicSource === "onnx" || candidate.heuristicSource === "remistats" ? candidate.heuristicSource : null,
      heuristicScore: typeof candidate.heuristicScore === "number" && Number.isFinite(candidate.heuristicScore) ? candidate.heuristicScore : null,
      heuristicTokenId: typeof candidate.heuristicTokenId === "number" && Number.isFinite(candidate.heuristicTokenId) ? candidate.heuristicTokenId : null,
      whitelisted: candidate.whitelisted === true
    };
  }
  return normalized;
}
function uniqueStrings(value, map = (entry) => entry.trim()) {
  if (!Array.isArray(value)) {
    return [];
  }
  return Array.from(
    new Set(
      value.filter((entry) => typeof entry === "string").map((entry) => map(entry)).filter((entry) => entry.length > 0)
    )
  ).sort((left, right) => left.localeCompare(right));
}
function normalizeHandle(value) {
  return (value ?? "").trim().replace(/^\/+/, "").replace(/^@+/, "").toLowerCase();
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

// src/features/miladymaxxer/shared/browser-image.ts
async function loadCorsImage(url) {
  const image = new Image();
  image.crossOrigin = "anonymous";
  image.decoding = "async";
  const loaded = new Promise((resolve, reject) => {
    image.addEventListener("load", () => resolve(), { once: true });
    image.addEventListener("error", () => reject(new Error(`Avatar image failed to load: ${url}`)), {
      once: true
    });
  });
  image.src = url;
  await loaded;
  return image;
}
async function computeBrowserImageFeatures(image, variant = "center") {
  const classifierCanvas = document.createElement("canvas");
  classifierCanvas.width = CLASSIFIER_MODEL_INPUT_SIZE;
  classifierCanvas.height = CLASSIFIER_MODEL_INPUT_SIZE;
  const classifierContext = classifierCanvas.getContext("2d", { willReadFrequently: true });
  if (!classifierContext) {
    throw new Error("Unable to create classifier context");
  }
  drawCoverImage(classifierContext, image, CLASSIFIER_MODEL_INPUT_SIZE, CLASSIFIER_MODEL_INPUT_SIZE, variant);
  const classifierPixels = classifierContext.getImageData(0, 0, CLASSIFIER_MODEL_INPUT_SIZE, CLASSIFIER_MODEL_INPUT_SIZE).data;
  return {
    modelTensor: computeClassifierTensor(classifierPixels),
    modelShape: [1, CLASSIFIER_MODEL_CHANNELS, CLASSIFIER_MODEL_INPUT_SIZE, CLASSIFIER_MODEL_INPUT_SIZE]
  };
}
function drawCoverImage(context, image, targetWidth, targetHeight, variant) {
  const imageWidth = "naturalWidth" in image ? image.naturalWidth : targetWidth;
  const imageHeight = "naturalHeight" in image ? image.naturalHeight : targetHeight;
  const scale = Math.max(targetWidth / imageWidth, targetHeight / imageHeight);
  const scaledWidth = imageWidth * scale;
  const scaledHeight = imageHeight * scale;
  const offsetX = (targetWidth - scaledWidth) / 2;
  const offsetY = variant === "top" ? 0 : (targetHeight - scaledHeight) / 2;
  context.clearRect(0, 0, targetWidth, targetHeight);
  context.drawImage(image, offsetX, offsetY, scaledWidth, scaledHeight);
}
function computeClassifierTensor(buffer) {
  const pixelCount = CLASSIFIER_MODEL_INPUT_SIZE * CLASSIFIER_MODEL_INPUT_SIZE;
  const tensor = new Array(CLASSIFIER_MODEL_CHANNELS * pixelCount);
  for (let pixelIndex = 0; pixelIndex < pixelCount; pixelIndex += 1) {
    const offset = pixelIndex * 4;
    tensor[pixelIndex] = buffer[offset] / 255;
    tensor[pixelCount + pixelIndex] = buffer[offset + 1] / 255;
    tensor[pixelCount * 2 + pixelIndex] = buffer[offset + 2] / 255;
  }
  for (let pixelIndex = 0; pixelIndex < pixelCount; pixelIndex += 1) {
    tensor[pixelIndex] = (tensor[pixelIndex] - CLASSIFIER_MODEL_MEAN[0]) / CLASSIFIER_MODEL_STD[0];
    tensor[pixelCount + pixelIndex] = (tensor[pixelCount + pixelIndex] - CLASSIFIER_MODEL_MEAN[1]) / CLASSIFIER_MODEL_STD[1];
    tensor[pixelCount * 2 + pixelIndex] = (tensor[pixelCount * 2 + pixelIndex] - CLASSIFIER_MODEL_MEAN[2]) / CLASSIFIER_MODEL_STD[2];
  }
  return tensor;
}

// src/features/miladymaxxer/shared/lru-cache.ts
var LRUCache = class {
  constructor(maxSize) {
    this.maxSize = maxSize;
  }
  maxSize;
  cache = /* @__PURE__ */ new Map();
  get(key) {
    const value = this.cache.get(key);
    if (value !== void 0) {
      this.cache.delete(key);
      this.cache.set(key, value);
    }
    return value;
  }
  set(key, value) {
    if (this.cache.has(key)) {
      this.cache.delete(key);
    } else if (this.cache.size >= this.maxSize) {
      const firstKey = this.cache.keys().next().value;
      if (firstKey !== void 0) this.cache.delete(firstKey);
    }
    this.cache.set(key, value);
  }
  has(key) {
    return this.cache.has(key);
  }
};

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
async function safeRuntimeMessage(message) {
  if (!hasExtensionRuntime()) return null;
  try {
    return await chrome.runtime.sendMessage(message);
  } catch (error) {
    if (!markExtensionInvalidated(error)) throw error;
    return null;
  }
}

// src/features/miladymaxxer/detection.ts
var CACHE_MAX_SIZE = 1e3;
var cache = new LRUCache(CACHE_MAX_SIZE);
var MAX_ACTIVE_DETECTIONS = 1;
var modelMetadataPromise = null;
var workerPromise = null;
var pendingWorker = /* @__PURE__ */ new Map();
var activeDetections = 0;
var detectionQueue = [];
var diagnosticsTimer = null;
async function detectAvatar(image, normalizedUrl, callbacks) {
  const cached = cache.get(normalizedUrl);
  if (cached) {
    callbacks.onCacheHit();
    return cached;
  }
  const task = enqueueDetection(() => detectAvatarUncached(image, normalizedUrl, callbacks));
  cache.set(normalizedUrl, task);
  return task;
}
function formatProbabilityDebugLabel(score, threshold) {
  return `p${score.toFixed(3)} t${threshold.toFixed(3)}`;
}
function getDetectionQueueStats() {
  return {
    active: activeDetections,
    queued: detectionQueue.length,
    cacheSizeLimit: CACHE_MAX_SIZE
  };
}
async function detectAvatarUncached(image, normalizedUrl, callbacks) {
  callbacks.onAvatarChecked();
  try {
    const runtimeImage = await loadCorsImage(normalizedUrl);
    const variants = await Promise.all([
      computeBrowserImageFeatures(runtimeImage, "center"),
      computeBrowserImageFeatures(runtimeImage, "top")
    ]);
    const resolvedModel = await loadModelMetadata();
    const score = await scoreWithOnnx(
      resolvedModel,
      variants.map((entry) => entry.modelTensor),
      normalizedUrl
    );
    return {
      matched: score >= resolvedModel.metadata.threshold,
      source: score >= resolvedModel.metadata.threshold ? "onnx" : null,
      score,
      tokenId: null,
      debugLabel: formatProbabilityDebugLabel(score, resolvedModel.metadata.threshold)
    };
  } catch (error) {
    console.error("Milady detection failed", error);
    callbacks.onError();
    return {
      matched: false,
      source: null,
      score: null,
      tokenId: null,
      debugLabel: "err"
    };
  }
}
function enqueueDetection(task) {
  return new Promise((resolve, reject) => {
    const run = () => {
      activeDetections += 1;
      scheduleDetectionDiagnosticsWrite();
      task().then(resolve, reject).finally(() => {
        activeDetections -= 1;
        scheduleDetectionDiagnosticsWrite();
        detectionQueue.shift()?.();
      });
    };
    if (activeDetections < MAX_ACTIVE_DETECTIONS) {
      run();
    } else {
      detectionQueue.push(run);
      scheduleDetectionDiagnosticsWrite();
    }
  });
}
function scheduleDetectionDiagnosticsWrite() {
  if (diagnosticsTimer !== null) return;
  diagnosticsTimer = window.setTimeout(async () => {
    diagnosticsTimer = null;
    const stored = await safeLocalGet({ "milxdy.diagnostics.enabled": false });
    if (stored?.["milxdy.diagnostics.enabled"] !== true) return;
    await safeLocalSet({ "milxdy.diagnostics.miladyDetection": getDetectionQueueStats() });
  }, 1e3);
}
async function loadModelMetadata() {
  if (!modelMetadataPromise) {
    modelMetadataPromise = resolveModel();
  }
  return modelMetadataPromise;
}
async function resolveModel() {
  const response = await fetch(chrome.runtime.getURL(CLASSIFIER_MODEL_METADATA_URL));
  if (!response.ok) {
    throw new Error(`Failed to load model metadata: ${response.status}`);
  }
  const metadata = await response.json();
  return {
    metadata,
    modelUrl: chrome.runtime.getURL(CLASSIFIER_MODEL_URL),
    positiveIndex: typeof metadata.positiveIndex === "number" ? metadata.positiveIndex : 1
  };
}
async function getWorker(resolvedModel) {
  if (workerPromise) {
    return workerPromise;
  }
  workerPromise = Promise.resolve().then(() => {
    const bootstrapUrl = URL.createObjectURL(
      new Blob([`importScripts(${JSON.stringify(chrome.runtime.getURL("worker.js"))});`], {
        type: "text/javascript"
      })
    );
    const worker = new Worker(bootstrapUrl);
    URL.revokeObjectURL(bootstrapUrl);
    worker.addEventListener("message", (event) => {
      const pending = pendingWorker.get(event.data.id);
      if (!pending) {
        return;
      }
      pendingWorker.delete(event.data.id);
      if (event.data.error) {
        pending.reject(new Error(event.data.error));
        return;
      }
      if (typeof event.data.score !== "number") {
        pending.reject(new Error("Worker returned no score"));
        return;
      }
      pending.resolve(event.data.score);
    });
    worker.postMessage({
      modelUrl: resolvedModel.modelUrl,
      wasmPath: chrome.runtime.getURL("ort/"),
      positiveIndex: resolvedModel.positiveIndex
    });
    return worker;
  });
  return workerPromise;
}
async function scoreWithOnnx(resolvedModel, tensors, seed) {
  const worker = await getWorker(resolvedModel);
  const scores = await Promise.all(
    tensors.map(
      (input, index) => new Promise((resolve, reject) => {
        const id = `${seed}:${index}:${crypto.randomUUID()}`;
        pendingWorker.set(id, { resolve, reject });
        const payload = {
          id,
          tensor: input,
          shape: [1, 3, 128, 128]
        };
        worker.postMessage(payload);
      })
    )
  );
  return Math.max(...scores);
}

// src/features/miladymaxxer/shared/parse-count.ts
function parseCount(text) {
  if (!text) return 0;
  const lower = text.toLowerCase();
  if (lower.includes("k")) {
    return (parseFloat(lower.replace("k", "")) || 0) * 1e3;
  }
  if (lower.includes("m")) {
    return (parseFloat(lower.replace("m", "")) || 0) * 1e6;
  }
  return parseInt(text, 10) || 0;
}

// src/features/miladymaxxer/selectors.ts
var TWEET = 'article[data-testid="tweet"]';
var USER_CELL = '[data-testid="UserCell"], [data-testid="user-cell"]';
var CELL_INNER_DIV = '[data-testid="cellInnerDiv"]';
var TWEET_USER_AVATAR = '[data-testid="Tweet-User-Avatar"]';
var TWEET_USER_AVATAR_LINK = '[data-testid="Tweet-User-Avatar"] a[href^="/"]';
var USER_NAME = '[data-testid="User-Name"]';
var PROFILE_IMAGE = 'img[src*="profile_images"]';
var QUOTE_TWEET = '[data-testid="quoteTweet"]';
var STATUS_LINK = 'a[href*="/status/"]';
var NOTIFICATION_AVATAR_CONTAINER = '[data-testid^="UserAvatar-Container-"]';
var LIKE_BUTTON = '[data-testid="like"]';
var UNLIKE_BUTTON = '[data-testid="unlike"]';
var LIKE_COUNT = 'span[data-testid="app-text-transition-container"]';
var MEDIA_ELEMENTS = '[data-testid="tweetPhoto"], [data-testid="videoPlayer"], [data-testid="card.wrapper"]';
var INTERACTIVE_ELEMENT = 'a, button, [role="button"], [data-testid]';
var POST_BUTTONS = '[data-testid="tweetButton"], [data-testid="tweetButtonInline"]';
var TWEET_COMPOSER = '[data-testid="tweetTextarea_0"]';
var DM_MESSAGE = '[data-testid^="message-"]:not([data-testid^="message-text-"])';
var DM_COMPOSER_FORM = '[data-testid="dm-composer-form"]';
var PRIMARY_COLUMN = '[data-testid="primaryColumn"]';
var PROFILE_USER_NAME = '[data-testid="primaryColumn"] [data-testid="UserName"]';
var PROFILE_AVATAR = '[data-testid="primaryColumn"] a[href*="/photo"] img[src*="profile_images"]';
var PROFILE_HEADER_ITEMS = '[data-testid="UserProfileHeader_Items"]';
var PROFILE_CONTAINER_FALLBACK = '[data-testid="primaryColumn"] > div > div';
var SELF_PROFILE_LINK = '[data-testid="AppTabBar_Profile_Link"]';
var THREAD_CONNECTOR = [
  // Light mode
  'div[style*="background-color: rgb(207, 217, 222)"]',
  'div[style*="background-color: rgb(239, 243, 244)"]',
  'div[style*="background-color: rgb(196, 207, 214)"]',
  // Dim mode
  'div[style*="background-color: rgb(56, 68, 77)"]',
  'div[style*="background-color: rgb(61, 73, 82)"]',
  // Dark mode
  'div[style*="background-color: rgb(51, 54, 57)"]',
  'div[style*="background-color: rgb(47, 51, 54)"]',
  'div[style*="background-color: rgb(66, 83, 100)"]'
].join(", ");

// src/features/miladymaxxer/effects.ts
var placeholders = /* @__PURE__ */ new WeakMap();
var levelBadges = /* @__PURE__ */ new WeakMap();
var miladyListButtons = /* @__PURE__ */ new WeakMap();
var revealed = /* @__PURE__ */ new WeakMap();
var miladyLikesThisSession = 0;
var countedLikes = /* @__PURE__ */ new WeakSet();
var xpCreditedKeys = /* @__PURE__ */ new Set();
var seenTweets = /* @__PURE__ */ new WeakSet();
function hasTweetAbove(tweet) {
  const container = tweet.closest(CELL_INNER_DIV) ?? tweet.parentElement;
  if (!container) return false;
  const prev = container.previousElementSibling;
  return !!prev?.querySelector(TWEET);
}
function hasTweetBelow(tweet) {
  const container = tweet.closest(CELL_INNER_DIV) ?? tweet.parentElement;
  if (!container) return false;
  const next = container.nextElementSibling;
  return !!next?.querySelector(TWEET);
}
function getEdgeFade(tweet) {
  if (!/\/status\//.test(window.location.href)) return "none";
  const above = hasTweetAbove(tweet);
  const below = hasTweetBelow(tweet);
  if (above && below) return "both";
  if (above) return "top";
  if (below) return "bottom";
  return "none";
}
function hasMiladyAbove(tweet) {
  const container = tweet.closest(CELL_INNER_DIV) ?? tweet.parentElement;
  if (!container) return false;
  const prev = container.previousElementSibling;
  const prevTweet = prev?.querySelector(TWEET);
  return prevTweet?.dataset.miladymaxxerState === "match";
}
function hasMiladyBelow(tweet) {
  const nextTweet = getNextTweet(tweet);
  return nextTweet?.dataset.miladymaxxerState === "match";
}
function getPreviousTweet(tweet) {
  const container = tweet.closest(CELL_INNER_DIV) ?? tweet.parentElement;
  if (!container) return null;
  const prev = container.previousElementSibling;
  return prev?.querySelector(TWEET) ?? null;
}
function getNextTweet(tweet) {
  const container = tweet.closest(CELL_INNER_DIV) ?? tweet.parentElement;
  if (!container) return null;
  const next = container.nextElementSibling;
  return next?.querySelector(TWEET) ?? null;
}
function isMiladyReplyContext(tweet) {
  return /\/status\//.test(window.location.pathname) && hasMiladyBelow(tweet);
}
function revealRepliedToContext(tweet) {
  if (!/\/status\//.test(window.location.pathname)) return;
  const previousTweet = getPreviousTweet(tweet);
  if (!previousTweet || previousTweet.dataset.miladymaxxerState === "match") return;
  clearPlaceholder(previousTweet);
  previousTweet.style.display = "";
}
function applyDebugState(tweet) {
  if (tweet.dataset.miladymaxxerState === "match") {
    tweet.dataset.miladymaxxerEffect = "debug-match";
    return;
  }
  tweet.dataset.miladymaxxerEffect = "debug-miss";
}
function fullAppearanceActive() {
  return document.documentElement.dataset.milxdyReskinProfile === "max";
}
function clearVisualState(tweet) {
  delete tweet.dataset.miladymaxxerEffect;
  delete tweet.dataset.miladymaxxerDiamond;
  delete tweet.dataset.miladymaxxerNoLikes;
  delete tweet.dataset.miladymaxxerUncaught;
  delete tweet.dataset.miladymaxxerMint;
  delete tweet.dataset.miladymaxxerLiked;
  delete tweet.dataset.miladymaxxerFade;
  delete tweet.dataset.miladymaxxerAdjacentAbove;
  delete tweet.dataset.miladymaxxerAdjacentBelow;
  delete tweet.dataset.miladymaxxerRetweeted;
}
function clearPlaceholder(tweet) {
  const placeholder = placeholders.get(tweet);
  if (placeholder) {
    placeholder.remove();
    placeholders.delete(tweet);
  }
}
function clearEffects(tweet) {
  clearVisualState(tweet);
  delete tweet.dataset.miladymaxxerDebug;
  clearPlaceholder(tweet);
  tweet.style.display = "";
}
function getLikeCount(tweet) {
  const button = tweet.querySelector(LIKE_BUTTON) || tweet.querySelector(UNLIKE_BUTTON);
  if (!button) return -1;
  const ariaLabel = button.getAttribute("aria-label") || "";
  const ariaMatch = ariaLabel.match(/^([\d,.]+)\s/);
  if (ariaMatch) {
    return parseCount(ariaMatch[1].replace(/,/g, ""));
  }
  if (/^(Like|Unlike|Likes)/.test(ariaLabel)) return 0;
  const countSpan = button.querySelector(LIKE_COUNT);
  if (!countSpan) return 0;
  const countText = countSpan.textContent?.trim();
  return countText ? parseCount(countText) : 0;
}
function hasLowLikes(tweet) {
  const count = getLikeCount(tweet);
  return count >= 0 && count < 75;
}
function hasHighLikes(tweet) {
  return getLikeCount(tweet) >= 250;
}
function hasUserLiked(tweet) {
  return !!tweet.querySelector(UNLIKE_BUTTON);
}
function hasUserRetweeted(tweet) {
  return !!tweet.querySelector('[data-testid="unretweet"]');
}
var XP_MAX_AGE_MS = 14 * 24 * 60 * 60 * 1e3;
function isTweetTooOldForXP(tweet) {
  const timeEl = tweet.querySelector("time");
  const datetime = timeEl?.getAttribute("datetime");
  if (!datetime) return false;
  const age = Date.now() - new Date(datetime).getTime();
  return age > XP_MAX_AGE_MS;
}
function updateMiladyListButton(ctx, tweet) {
  const handle = tweet.dataset.miladymaxxerHandle;
  if (!handle || ctx.settings.mode !== "milady") {
    removeMiladyListButton(tweet);
    return;
  }
  const isOnList = ctx.settings.miladyListHandles.includes(handle);
  const isMiss = tweet.dataset.miladymaxxerState === "miss";
  if (!isMiss && !isOnList) {
    removeMiladyListButton(tweet);
    return;
  }
  let btn = miladyListButtons.get(tweet);
  if (!btn) {
    btn = document.createElement("button");
    btn.className = "miladymaxxer-add-btn";
    btn.type = "button";
    miladyListButtons.set(tweet, btn);
  }
  btn.onclick = (e) => {
    e.stopPropagation();
    e.preventDefault();
    const h = tweet.dataset.miladymaxxerHandle;
    if (!h) return;
    if (btn.dataset.miladyListState === "remove") {
      ctx.onRemoveFromMiladyList(h);
    } else {
      ctx.onAddToMiladyList(h);
    }
  };
  if (isOnList) {
    btn.textContent = "\u2212";
    btn.title = `Remove @${handle} from milady list`;
    btn.dataset.miladyListState = "remove";
  } else {
    btn.textContent = "+";
    btn.title = `Add @${handle} to milady list`;
    btn.dataset.miladyListState = "add";
  }
  if (!btn.isConnected) {
    const existingBadge = levelBadges.get(tweet);
    if (existingBadge?.isConnected) {
      existingBadge.after(btn);
    } else {
      injectInlineElement(tweet, btn);
    }
  }
}
function removeMiladyListButton(tweet) {
  const btn = miladyListButtons.get(tweet);
  if (btn) {
    btn.remove();
    miladyListButtons.delete(tweet);
  }
}
function xpKeyForTweet(handle, tweet) {
  const statusLink = tweet.querySelector('a[href*="/status/"]');
  const href = statusLink?.getAttribute("href");
  return href ? `${handle}:${href}` : handle;
}
function asciiProgressBar(current, needed, width = 3) {
  const filled = needed > 0 ? Math.round(current / needed * width) : 0;
  return "\u2593".repeat(filled) + "\u2591".repeat(width - filled);
}
function findTopUserName(tweet) {
  const userNames = tweet.querySelectorAll(USER_NAME);
  for (const el of Array.from(userNames)) {
    if (!el.closest('[data-testid="quoteTweet"]')) {
      return el;
    }
  }
  return null;
}
function injectInlineElement(tweet, element) {
  const topUserName = findTopUserName(tweet);
  if (!topUserName) return;
  const timeEl = topUserName.querySelector("time");
  if (timeEl) {
    const anchor = timeEl.closest("a") ?? timeEl.parentElement;
    if (anchor?.parentElement) {
      anchor.parentElement.appendChild(element);
      return;
    }
  }
  const allSpans = topUserName.querySelectorAll("span");
  for (const span of Array.from(allSpans)) {
    if (span.textContent?.trim()?.startsWith("@") && span.children.length === 0) {
      span.after(element);
      return;
    }
  }
}
var badgePrevText = /* @__PURE__ */ new WeakMap();
function updateLevelBadge(ctx, tweet) {
  const handle = tweet.dataset.miladymaxxerHandle;
  if (!handle || !ctx.settings.showLevelBadge) {
    removeLevelBadge(tweet);
    return;
  }
  const postsLiked = ctx.getAccountPostsLiked(handle);
  const progress = getLevelProgress(postsLiked);
  const newText = ` \xB7 Lv.${progress.level} ${asciiProgressBar(progress.current, progress.needed)}`;
  let badge = levelBadges.get(tweet);
  if (!badge) {
    badge = document.createElement("span");
    badge.className = "miladymaxxer-level-inline";
    levelBadges.set(tweet, badge);
  }
  const prevText = badgePrevText.get(tweet);
  if (prevText && prevText !== newText) {
    badge.classList.remove("miladymaxxer-level-flash");
    void badge.offsetWidth;
    badge.classList.add("miladymaxxer-level-flash");
  }
  badgePrevText.set(tweet, newText);
  badge.textContent = newText;
  if (!badge.isConnected) {
    injectInlineElement(tweet, badge);
  }
}
function removeLevelBadge(tweet) {
  const badge = levelBadges.get(tweet);
  if (badge) {
    badge.remove();
    levelBadges.delete(tweet);
  }
}
function triggerCatchAnimation(tweet) {
  if (tweet.dataset.miladymaxxerCatchAnim) return;
  tweet.dataset.miladymaxxerCatchAnim = "catch";
  tweet.addEventListener("animationend", () => {
    delete tweet.dataset.miladymaxxerCatchAnim;
  }, { once: true });
}
function triggerLevelUpAnimation(tweet) {
  if (tweet.dataset.miladymaxxerCatchAnim) return;
  tweet.dataset.miladymaxxerCatchAnim = "levelup";
  tweet.addEventListener("animationend", () => {
    delete tweet.dataset.miladymaxxerCatchAnim;
  }, { once: true });
}
function applyMode(ctx, tweet, normalizedUrl) {
  if (document.documentElement.dataset.milxdyVisualDisableMaxxer === "true") {
    clearEffects(tweet);
    return;
  }
  ctx.onTweetVisible(tweet);
  clearVisualState(tweet);
  const isMatch = tweet.dataset.miladymaxxerState === "match";
  const miladyOnly = document.documentElement.dataset.milxdyVisualMiladyOnly === "true";
  const disableSelfTracking = document.documentElement.dataset.milxdyVisualDisableSelfTracking === "true";
  const isSelf = tweet.dataset.miladymaxxerSelf === "true";
  const allowPostHighlight = fullAppearanceActive();
  switch (ctx.settings.mode) {
    case "milady":
      clearPlaceholder(tweet);
      tweet.style.display = "";
      if (isMatch) {
        if (ctx.settings.cardTheme === "off" || !allowPostHighlight) {
          delete tweet.dataset.miladymaxxerEffect;
        } else {
          tweet.dataset.miladymaxxerEffect = "milady";
        }
        const canTighten = /\/status\//.test(window.location.href);
        if (canTighten && hasMiladyAbove(tweet)) {
          tweet.dataset.miladymaxxerAdjacentAbove = "true";
        } else {
          delete tweet.dataset.miladymaxxerAdjacentAbove;
        }
        if (canTighten && hasMiladyBelow(tweet)) {
          tweet.dataset.miladymaxxerAdjacentBelow = "true";
        } else {
          delete tweet.dataset.miladymaxxerAdjacentBelow;
        }
        const fade = getEdgeFade(tweet);
        if (fade !== "none") {
          tweet.dataset.miladymaxxerFade = fade;
        } else {
          delete tweet.dataset.miladymaxxerFade;
        }
        const handle_ = tweet.dataset.miladymaxxerHandle;
        const isCaught = handle_ ? ctx.isAccountCaught(handle_) : false;
        const postsLiked_ = handle_ ? ctx.getAccountPostsLiked(handle_) : 0;
        const theme = ctx.settings.cardTheme ?? "full";
        if (theme === "off" || theme === "silver-only") {
          tweet.dataset.miladymaxxerUncaught = "true";
          delete tweet.dataset.miladymaxxerMint;
        } else if (!isCaught || postsLiked_ === 0) {
          tweet.dataset.miladymaxxerUncaught = "true";
          delete tweet.dataset.miladymaxxerMint;
        } else if (hasLowLikes(tweet) || theme === "no-premium") {
          tweet.dataset.miladymaxxerMint = "true";
          delete tweet.dataset.miladymaxxerUncaught;
        } else {
          delete tweet.dataset.miladymaxxerUncaught;
          delete tweet.dataset.miladymaxxerMint;
        }
        if (theme === "full" && hasHighLikes(tweet)) {
          tweet.dataset.miladymaxxerDiamond = "true";
        } else {
          delete tweet.dataset.miladymaxxerDiamond;
        }
        if (hasUserLiked(tweet)) {
          tweet.dataset.miladymaxxerLiked = "true";
          if (!countedLikes.has(tweet)) {
            countedLikes.add(tweet);
            miladyLikesThisSession += 1;
            if (!seenTweets.has(tweet)) {
              seenTweets.add(tweet);
            } else {
              const handle = tweet.dataset.miladymaxxerHandle;
              const xpKey = handle ? xpKeyForTweet(handle, tweet) : null;
              if (handle && xpKey && !isSelf && !isTweetTooOldForXP(tweet) && !xpCreditedKeys.has(xpKey)) {
                xpCreditedKeys.add(xpKey);
                if (!ctx.isAccountCaught(handle)) {
                  ctx.onCatch(handle);
                  triggerCatchAnimation(tweet);
                } else {
                  ctx.onLevelUp(handle, 0);
                }
              }
            }
          }
        } else {
          seenTweets.add(tweet);
          delete tweet.dataset.miladymaxxerLiked;
          if (countedLikes.has(tweet)) {
            countedLikes.delete(tweet);
            miladyLikesThisSession = Math.max(0, miladyLikesThisSession - 1);
            const handle = tweet.dataset.miladymaxxerHandle;
            const xpKey = handle ? xpKeyForTweet(handle, tweet) : null;
            if (handle && xpKey && !isTweetTooOldForXP(tweet) && xpCreditedKeys.has(xpKey)) {
              xpCreditedKeys.delete(xpKey);
              ctx.onUnlike(handle);
            }
          }
        }
        if (hasUserRetweeted(tweet)) {
          tweet.dataset.miladymaxxerRetweeted = "true";
        } else {
          delete tweet.dataset.miladymaxxerRetweeted;
        }
        if (disableSelfTracking && isSelf) removeLevelBadge(tweet);
        else updateLevelBadge(ctx, tweet);
        updateMiladyListButton(ctx, tweet);
        revealRepliedToContext(tweet);
        return;
      }
      removeLevelBadge(tweet);
      updateMiladyListButton(ctx, tweet);
      if (ctx.settings.hideNonMiladyOrBeetlePosts && !isMiladyReplyContext(tweet)) {
        tweet.style.display = "none";
        return;
      }
      if (miladyOnly && !isAllowedMiladyOnlyContext(tweet)) {
        tweet.style.display = "none";
        return;
      }
      tweet.dataset.miladymaxxerEffect = "diminish";
      delete tweet.dataset.miladymaxxerThread;
      delete tweet.dataset.miladymaxxerNoLikes;
      delete tweet.dataset.miladymaxxerLiked;
      return;
    case "debug":
      removeLevelBadge(tweet);
      removeMiladyListButton(tweet);
      clearPlaceholder(tweet);
      applyDebugState(tweet);
      tweet.style.display = "";
      return;
    case "off":
    default:
      removeLevelBadge(tweet);
      removeMiladyListButton(tweet);
      clearPlaceholder(tweet);
      tweet.style.display = "";
  }
}
function isAllowedMiladyOnlyContext(tweet) {
  if (/\/status\//.test(window.location.pathname)) return true;
  if (tweet.querySelector('[data-testid="quoteTweet"]')) return true;
  if (tweet.querySelector('a[href*="/status/"]')) {
    const replyText = tweet.textContent || "";
    if (/replying to/i.test(replyText)) return true;
  }
  return false;
}

// src/features/miladymaxxer/sounds.ts
var settings = { mode: "off", whitelistHandles: [], miladyListHandles: [], includeRemiStatsBeetles: true, hideNonMiladyOrBeetlePosts: false, soundEnabled: false, showLevelBadge: true, cardTheme: "full" };
function setSoundSettings(next) {
  settings = next;
}
function isMaxxerDisabled() {
  return document.documentElement.dataset.milxdyVisualDisableMaxxer === "true";
}
function isMaxxerActive() {
  return settings.mode !== "off" && !isMaxxerDisabled();
}
var audioContext = null;
var soundsAttached = /* @__PURE__ */ new WeakSet();
var soundSurfaces = /* @__PURE__ */ new WeakSet();
var dmListenersAttached = false;
var gestureListenersAttached = false;
var surfaceSoundDelegatesAttached = false;
var postButtonSoundDelegateAttached = false;
var globalMediaHoverDelegateAttached = false;
var soundDocumentEvents = /* @__PURE__ */ new Map();
function addSoundDocumentListener(type, listener, options, addDisposable) {
  const capture = options.capture === true;
  const key = `${type}:${capture ? "capture" : "bubble"}`;
  let entry = soundDocumentEvents.get(key);
  if (!entry) {
    const listeners = /* @__PURE__ */ new Set();
    const dispatcher = (event) => {
      for (const current of Array.from(listeners)) current(event);
    };
    document.addEventListener(type, dispatcher, options);
    entry = { capture, dispatcher, listeners };
    soundDocumentEvents.set(key, entry);
  }
  const eventListener = listener;
  entry.listeners.add(eventListener);
  addDisposable(() => {
    const current = soundDocumentEvents.get(key);
    if (!current) return;
    current.listeners.delete(eventListener);
    if (current.listeners.size > 0) return;
    document.removeEventListener(type, current.dispatcher, current.capture);
    soundDocumentEvents.delete(key);
  });
}
function ensureAudioContext() {
  if (!isMaxxerActive() || !settings.soundEnabled) return;
  if (audioContext && audioContext.state === "running") return;
  if (!audioContext) {
    try {
      audioContext = new AudioContext();
    } catch {
      return;
    }
  }
  if (audioContext.state === "suspended") {
    void audioContext.resume();
  }
}
function initializeSoundRuntime(addDisposable = () => void 0) {
  if (gestureListenersAttached) return;
  gestureListenersAttached = true;
  addSoundDocumentListener("click", ensureAudioContext, { passive: true, capture: true }, addDisposable);
  addSoundDocumentListener("keydown", ensureAudioContext, { passive: true, capture: true }, addDisposable);
  addSoundDocumentListener("mousedown", ensureAudioContext, { passive: true, capture: true }, addDisposable);
  addDisposable(() => {
    gestureListenersAttached = false;
    audioContext?.close?.().catch(() => void 0);
    audioContext = null;
  });
}
function initializeSurfaceSoundRuntime(addDisposable = () => void 0) {
  if (surfaceSoundDelegatesAttached) return;
  surfaceSoundDelegatesAttached = true;
  const mouseoverListener = (event) => {
    if (!isMaxxerActive()) return;
    const target = event.target instanceof HTMLElement ? event.target : null;
    if (!target) return;
    const surface = closestSoundSurface(target);
    if (!surface) return;
    const media = target.closest(MEDIA_ELEMENTS);
    if (media && surface.contains(media)) {
      if (event.relatedTarget instanceof Node && media.contains(event.relatedTarget)) return;
      playMediaHoverSound(surface.dataset.miladymaxxerEffect === "milady");
      return;
    }
    if (event.relatedTarget instanceof Node && surface.contains(event.relatedTarget)) return;
    playHoverSound(surface.dataset.miladymaxxerEffect === "milady");
  };
  const clickListener = (event) => {
    if (!isMaxxerActive()) return;
    const target = event.target instanceof HTMLElement ? event.target : null;
    if (!target?.closest(INTERACTIVE_ELEMENT)) return;
    const surface = closestSoundSurface(target);
    if (!surface) return;
    playClickSound(surface.dataset.miladymaxxerEffect === "milady");
  };
  addSoundDocumentListener("mouseover", mouseoverListener, { passive: true }, addDisposable);
  addSoundDocumentListener("click", clickListener, { passive: true }, addDisposable);
  addDisposable(() => {
    surfaceSoundDelegatesAttached = false;
  });
}
function getAudioContext(hoverOnly = false) {
  if (!audioContext) {
    if (hoverOnly) return null;
    try {
      audioContext = new AudioContext();
    } catch {
      return null;
    }
  }
  if (audioContext.state === "suspended") {
    if (hoverOnly) return null;
    void audioContext.resume();
  }
  return audioContext;
}
function playTone(frequency, duration, type = "sine", volume = 0.08, attack = 0.01, decay = 0.1) {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, ctx.currentTime);
    gainNode.gain.setValueAtTime(0, ctx.currentTime);
    gainNode.gain.linearRampToValueAtTime(volume, ctx.currentTime + attack);
    gainNode.gain.linearRampToValueAtTime(volume * 0.7, ctx.currentTime + attack + decay);
    gainNode.gain.linearRampToValueAtTime(0, ctx.currentTime + duration);
    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);
    oscillator.start(ctx.currentTime);
    oscillator.stop(ctx.currentTime + duration);
  } catch {
  }
}
function playChord(frequencies, duration, volume = 0.05) {
  for (const freq of frequencies) {
    playTone(freq, duration, "sine", volume);
  }
}
function playHoverSound(isMilady) {
  if (!settings.soundEnabled) return;
  if (!audioContext || audioContext.state !== "running") return;
  if (isMilady) {
    playTone(1200, 0.12, "sine", 0.06);
    setTimeout(() => playTone(1500, 0.1, "sine", 0.04), 30);
  } else {
    playTone(400, 0.08, "sine", 0.03);
  }
}
function playClickSound(isMilady) {
  if (!settings.soundEnabled) return;
  if (isMilady) {
    playChord([523.25, 659.25, 783.99], 0.2, 0.05);
    setTimeout(() => playTone(1046.5, 0.15, "sine", 0.04), 50);
  } else {
    playTone(300, 0.06, "triangle", 0.04);
  }
}
function playSendSound() {
  if (!settings.soundEnabled) return;
  lastUserInteraction = Date.now();
  playTone(250, 0.025, "square", 0.06, 0, 5e-3);
}
function playMessageBlip() {
  if (!settings.soundEnabled) return;
  playTone(1200, 0.08, "sine", 0.06, 0, 0.02);
  setTimeout(() => playTone(1500, 0.06, "sine", 0.04, 0, 0.015), 30);
}
function playCatchSound() {
  if (!settings.soundEnabled) return;
  playTone(659.25, 0.15, "sine", 0.07);
  setTimeout(() => playTone(880, 0.2, "sine", 0.06), 60);
  setTimeout(() => playTone(1318.5, 0.25, "sine", 0.04), 140);
}
function playLevelUpSound() {
  if (!settings.soundEnabled) return;
  playTone(523.25, 0.12, "sine", 0.06);
  setTimeout(() => playTone(659.25, 0.12, "sine", 0.06), 80);
  setTimeout(() => playTone(783.99, 0.12, "sine", 0.06), 160);
  setTimeout(() => playChord([1046.5, 1318.5], 0.3, 0.04), 240);
}
function playMediaHoverSound(isMilady) {
  if (!settings.soundEnabled || !getAudioContext(true)) return;
  if (isMilady) {
    playTone(800, 0.1, "sine", 0.04);
    setTimeout(() => playTone(1e3, 0.08, "sine", 0.03), 40);
  } else {
    playTone(300, 0.06, "sine", 0.02);
  }
}
function attachSoundEvents(tweet) {
  soundSurfaces.add(tweet);
}
function attachGlobalMediaHoverSounds(addDisposable = () => void 0) {
  if (globalMediaHoverDelegateAttached) return;
  globalMediaHoverDelegateAttached = true;
  const mouseoverListener = (event) => {
    if (!isMaxxerActive() || !settings.soundEnabled || !getAudioContext(true)) return;
    const target = event.target instanceof HTMLElement ? event.target : null;
    const media = target?.closest(MEDIA_ELEMENTS);
    if (!media || closestSoundSurface(media)) return;
    if (event.relatedTarget instanceof Node && media.contains(event.relatedTarget)) return;
    playTone(500, 0.05, "sine", 0.02);
  };
  addSoundDocumentListener("mouseover", mouseoverListener, { passive: true }, addDisposable);
  addDisposable(() => {
    globalMediaHoverDelegateAttached = false;
  });
}
function attachPostButtonSound(addDisposable = () => void 0) {
  if (postButtonSoundDelegateAttached) return;
  postButtonSoundDelegateAttached = true;
  const clickListener = (event) => {
    if (!isMaxxerActive()) return;
    const target = event.target instanceof HTMLElement ? event.target : null;
    if (target?.closest(POST_BUTTONS)) playSendSound();
  };
  addSoundDocumentListener("click", clickListener, { passive: true }, addDisposable);
  addDisposable(() => {
    postButtonSoundDelegateAttached = false;
  });
  return;
}
function closestSoundSurface(target) {
  for (let node = target; node; node = node.parentElement) {
    if (soundSurfaces.has(node)) return node;
  }
  return null;
}
function attachDMSounds(addDisposable = () => void 0) {
  if (dmListenersAttached) return;
  dmListenersAttached = true;
  const clickListener = (e) => {
    if (!isMaxxerActive()) return;
    const target = e.target;
    const button = target.closest("button");
    if (button) {
      const testId = button.getAttribute("data-testid") || "";
      const ariaLabel = button.getAttribute("aria-label") || "";
      const inComposerForm = button.closest(DM_COMPOSER_FORM);
      if (inComposerForm && (testId.includes("send") || ariaLabel.includes("Send") || button.getAttribute("type") === "submit")) {
        playSendSound();
        return;
      }
      if (testId.includes("send") || testId.includes("Send") || ariaLabel.includes("Send") || ariaLabel === "Send") {
        playSendSound();
        return;
      }
    }
  };
  addSoundDocumentListener("click", clickListener, { passive: true, capture: true }, addDisposable);
  const keydownListener = (e) => {
    if (!isMaxxerActive()) return;
    if (e.key !== "Enter" || e.shiftKey) return;
    const target = e.target;
    const testId = target.getAttribute("data-testid") || "";
    if (testId === "dm-composer-textarea") {
      playSendSound();
      return;
    }
    const inDMPage = window.location.pathname.includes("/messages");
    const isTextbox = target.getAttribute("role") === "textbox" || target.isContentEditable;
    const notTweetComposer = !target.closest(TWEET_COMPOSER);
    if (inDMPage && isTextbox && notTweetComposer) {
      playSendSound();
    }
  };
  addSoundDocumentListener("keydown", keydownListener, { passive: true, capture: true }, addDisposable);
  const mouseoverListener = (e) => {
    if (!isMaxxerActive()) return;
    if (!getAudioContext(true)) return;
    const target = e.target;
    const inDMs = window.location.pathname.includes("/messages") || window.location.pathname.includes("/i/chat");
    if (!inDMs) return;
    const chatLink = target.closest('a[href*="/messages/"], a[href*="/i/chat/"]');
    if (chatLink && !soundsAttached.has(chatLink)) {
      soundsAttached.add(chatLink);
      playTone(600, 0.04, "sine", 0.03, 0, 0.01);
    }
  };
  addSoundDocumentListener("mouseover", mouseoverListener, { passive: true }, addDisposable);
  addDisposable(() => {
    dmListenersAttached = false;
  });
}
var seenMessageIds = /* @__PURE__ */ new Set();
var dmPollStarted = false;
var wasInDMs = false;
var lastUserInteraction = 0;
function observeIncomingMessages(addDisposable = () => void 0) {
  if (dmPollStarted) return;
  dmPollStarted = true;
  const markSend = () => {
    lastUserInteraction = Date.now();
  };
  const keydownListener = (e) => {
    if (e.key === "Enter" && !e.shiftKey) markSend();
  };
  addSoundDocumentListener("keydown", keydownListener, { passive: true, capture: true }, addDisposable);
  addDisposable(() => {
    dmPollStarted = false;
    wasInDMs = false;
    seenMessageIds.clear();
  });
}
function syncIncomingMessageRoute() {
  if (isDmRoute()) return;
  if (!wasInDMs) return;
  seenMessageIds.clear();
  wasInDMs = false;
}
function handleIncomingMessageSurface(element) {
  if (!isDmRoute()) {
    syncIncomingMessageRoute();
    return;
  }
  const id = element.matches(DM_MESSAGE) ? element.getAttribute("data-testid") : element.querySelector(DM_MESSAGE)?.getAttribute("data-testid");
  if (!id) return;
  if (!wasInDMs) {
    wasInDMs = true;
    lastUserInteraction = Date.now();
    seenMessageIds.add(id);
    return;
  }
  if (seenMessageIds.has(id)) return;
  seenMessageIds.add(id);
  if (!settings.soundEnabled || !isMaxxerActive() || document.hidden) return;
  if (Date.now() - lastUserInteraction < 2e3) return;
  playMessageBlip();
}
function isDmRoute() {
  return window.location.pathname.includes("/messages") || window.location.pathname.includes("/i/chat");
}

// src/features/miladymaxxer/styles.ts
var STYLE_ID = "miladymaxxer-style";
function injectStyles() {
  if (document.getElementById(STYLE_ID)) {
    return;
  }
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    .miladymaxxer-panel {
      --miladymaxxer-panel-face: #1f222a;
      --miladymaxxer-panel-surface: #101218;
      --miladymaxxer-panel-list: #08090d;
      --miladymaxxer-panel-input: #08090d;
      --miladymaxxer-panel-border-light: #454953;
      --miladymaxxer-panel-border-dark: #050608;
      --miladymaxxer-panel-outline: #8f7932;
      --miladymaxxer-panel-title: #081d68;
      --miladymaxxer-panel-title-text: #fff2b8;
      --miladymaxxer-panel-button: #20232b;
      --miladymaxxer-panel-row: #101218;
      --miladymaxxer-panel-row-hover: #1b1d1d;
      --miladymaxxer-panel-line: rgba(191, 151, 38, 0.48);
      --miladymaxxer-panel-text: #f2ecd5;
      --miladymaxxer-panel-muted: rgba(242, 236, 213, 0.62);
      --miladymaxxer-panel-soft: rgba(242, 236, 213, 0.76);
      --miladymaxxer-panel-accent: #f0b72d;
      --miladymaxxer-panel-button-border: rgba(191, 151, 38, 0.52);
      position: fixed;
      top: 16px;
      z-index: 2147483645;
      display: grid;
      grid-template-rows: auto 1fr;
      gap: 8px;
      width: 380px;
      height: 640px;
      max-height: calc(100vh - 32px);
      overflow: auto;
      box-sizing: border-box;
      padding: 10px;
      border: 2px solid var(--miladymaxxer-panel-outline);
      border-radius: 0;
      background: var(--miladymaxxer-panel-face);
      box-shadow:
        inset 2px 2px 0 var(--miladymaxxer-panel-border-light),
        inset -2px -2px 0 var(--miladymaxxer-panel-border-dark),
        8px 8px 0 rgba(0, 0, 0, 0.34);
      color: var(--miladymaxxer-panel-text);
      color-scheme: dark;
      font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      user-select: none;
      scrollbar-color: var(--miladymaxxer-panel-outline) var(--miladymaxxer-panel-surface);
    }

    .miladymaxxer-panel[data-side="left"] {
      left: 104px;
      right: auto;
    }

    .miladymaxxer-panel[data-side="right"] {
      right: 104px;
      left: auto;
    }

    html[data-milxdy-x-theme="light"] .miladymaxxer-panel,
    html[data-milxdy-settings-theme="light"] .miladymaxxer-panel,
    html:not([data-milxdy-x-theme="dark"]):not([data-milxdy-x-theme="dim"]) .miladymaxxer-panel {
      --miladymaxxer-panel-face: #d4d0c8;
      --miladymaxxer-panel-surface: #ece9df;
      --miladymaxxer-panel-list: #ffffff;
      --miladymaxxer-panel-input: #ffffff;
      --miladymaxxer-panel-border-light: #ffffff;
      --miladymaxxer-panel-border-dark: #404040;
      --miladymaxxer-panel-outline: #808080;
      --miladymaxxer-panel-title: #000080;
      --miladymaxxer-panel-title-text: #ffffff;
      --miladymaxxer-panel-button: #d4d0c8;
      --miladymaxxer-panel-row: #ece9df;
      --miladymaxxer-panel-row-hover: #fff6cb;
      --miladymaxxer-panel-line: rgba(64, 64, 64, 0.42);
      --miladymaxxer-panel-text: #101014;
      --miladymaxxer-panel-muted: rgba(16, 16, 20, 0.62);
      --miladymaxxer-panel-soft: rgba(16, 16, 20, 0.74);
      --miladymaxxer-panel-accent: #000080;
      --miladymaxxer-panel-button-border: #808080;
      color: var(--miladymaxxer-panel-text);
      color-scheme: light;
      box-shadow:
        inset 2px 2px 0 var(--miladymaxxer-panel-border-light),
        inset -2px -2px 0 var(--miladymaxxer-panel-border-dark),
        8px 8px 0 rgba(15, 23, 42, 0.18);
    }

    html[data-milxdy-x-theme="dark"] .miladymaxxer-panel,
    html[data-milxdy-x-theme="dim"] .miladymaxxer-panel,
    html[data-milxdy-settings-theme="dark"] .miladymaxxer-panel {
      --miladymaxxer-panel-face: #1f222a;
      --miladymaxxer-panel-surface: #101218;
      --miladymaxxer-panel-list: #08090d;
      --miladymaxxer-panel-input: #08090d;
      --miladymaxxer-panel-border-light: #454953;
      --miladymaxxer-panel-border-dark: #050608;
      --miladymaxxer-panel-outline: #8f7932;
      --miladymaxxer-panel-title: #081d68;
      --miladymaxxer-panel-title-text: #fff2b8;
      --miladymaxxer-panel-button: #20232b;
      --miladymaxxer-panel-row: #101218;
      --miladymaxxer-panel-row-hover: #1b1d1d;
      --miladymaxxer-panel-line: rgba(191, 151, 38, 0.48);
      --miladymaxxer-panel-text: #f2ecd5;
      --miladymaxxer-panel-muted: rgba(242, 236, 213, 0.62);
      --miladymaxxer-panel-soft: rgba(242, 236, 213, 0.76);
      --miladymaxxer-panel-accent: #f0b72d;
      --miladymaxxer-panel-button-border: rgba(191, 151, 38, 0.52);
      color: var(--miladymaxxer-panel-text);
      color-scheme: dark;
    }

    .miladymaxxer-panel-header {
      position: sticky;
      top: 0;
      z-index: 5;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      min-width: 0;
      min-height: 34px;
      margin: -4px -4px 4px;
      padding: 3px 4px 3px 9px;
      border: 2px solid var(--miladymaxxer-panel-outline);
      background: var(--miladymaxxer-panel-title);
      box-shadow:
        inset 2px 2px 0 var(--miladymaxxer-panel-border-light),
        inset -2px -2px 0 rgba(0, 0, 0, 0.76);
      cursor: grab;
    }

    .miladymaxxer-panel[data-dragging="true"] .miladymaxxer-panel-header {
      cursor: grabbing;
    }

    .miladymaxxer-panel-header div {
      display: grid;
      gap: 2px;
      min-width: 0;
    }

    .miladymaxxer-panel-header strong {
      color: var(--miladymaxxer-panel-title-text);
      font-size: 16px;
      line-height: 1.1;
    }

    .miladymaxxer-panel-header span,
    .miladymaxxer-panel-section-title span,
    .miladymaxxer-panel-hero span,
    .miladymaxxer-panel-stat span {
      color: var(--miladymaxxer-panel-muted);
      font-size: 11px;
      font-weight: 800;
      line-height: 1.2;
      text-transform: uppercase;
    }

    .miladymaxxer-panel-header button,
    .miladymaxxer-panel-tools button {
      min-height: 30px;
      border: 2px solid var(--miladymaxxer-panel-button-border);
      border-radius: 0;
      background: var(--miladymaxxer-panel-button);
      color: inherit;
      cursor: pointer;
      font: 900 12px/1 inherit;
      box-shadow:
        inset 2px 2px 0 var(--miladymaxxer-panel-border-light),
        inset -2px -2px 0 rgba(0, 0, 0, 0.58);
    }

    .miladymaxxer-panel-header button:active,
    .miladymaxxer-panel-tools button:active {
      box-shadow:
        inset 2px 2px 0 rgba(0, 0, 0, 0.58),
        inset -2px -2px 0 var(--miladymaxxer-panel-border-light);
      transform: translate(1px, 1px);
    }

    .miladymaxxer-panel-hero,
    .miladymaxxer-panel-section {
      display: grid;
      gap: 10px;
      padding: 10px;
      border: 2px solid var(--miladymaxxer-panel-outline);
      border-radius: 0;
      background: var(--miladymaxxer-panel-surface);
      box-shadow:
        inset 1px 1px 0 var(--miladymaxxer-panel-border-dark),
        inset -1px -1px 0 var(--miladymaxxer-panel-border-light);
    }

    html[data-milxdy-x-theme="light"] .miladymaxxer-panel-hero,
    html[data-milxdy-x-theme="light"] .miladymaxxer-panel-section,
    html[data-milxdy-settings-theme="light"] .miladymaxxer-panel-hero,
    html[data-milxdy-settings-theme="light"] .miladymaxxer-panel-section,
    html:not([data-milxdy-x-theme="dark"]):not([data-milxdy-x-theme="dim"]) .miladymaxxer-panel-hero,
    html:not([data-milxdy-x-theme="dark"]):not([data-milxdy-x-theme="dim"]) .miladymaxxer-panel-section {
      border-color: var(--miladymaxxer-panel-outline);
      background: var(--miladymaxxer-panel-surface);
    }

    .miladymaxxer-panel-hero > div:first-child {
      display: grid;
      gap: 3px;
    }

    .miladymaxxer-panel-hero strong {
      font-size: 28px;
      line-height: 1;
    }

    .miladymaxxer-panel-hero small,
    .miladymaxxer-panel-account small,
    .miladymaxxer-panel-level small {
      color: var(--miladymaxxer-panel-muted);
      font-size: 11px;
      line-height: 1.25;
    }

    .miladymaxxer-panel-meter {
      height: 8px;
      overflow: hidden;
      border: 1px solid var(--miladymaxxer-panel-border-dark);
      border-radius: 0;
      background: var(--miladymaxxer-panel-list);
      box-shadow:
        inset 1px 1px 0 var(--miladymaxxer-panel-border-dark),
        inset -1px -1px 0 var(--miladymaxxer-panel-border-light);
    }

    .miladymaxxer-panel-meter span {
      display: block;
      height: 100%;
      border-radius: 0;
      background: var(--miladymaxxer-panel-accent);
    }

    .miladymaxxer-panel-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 8px;
    }

    .miladymaxxer-panel-stat {
      display: grid;
      gap: 4px;
      min-width: 0;
      padding: 8px;
      border: 1px solid var(--miladymaxxer-panel-line);
      border-radius: 0;
      background: var(--miladymaxxer-panel-row);
    }

    html[data-milxdy-x-theme="light"] .miladymaxxer-panel-stat,
    html[data-milxdy-settings-theme="light"] .miladymaxxer-panel-stat,
    html:not([data-milxdy-x-theme="dark"]):not([data-milxdy-x-theme="dim"]) .miladymaxxer-panel-stat {
      background: var(--miladymaxxer-panel-row);
    }

    .miladymaxxer-panel-stat strong {
      overflow: hidden;
      font-size: 16px;
      line-height: 1.1;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .miladymaxxer-panel-section-title {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 10px;
    }

    .miladymaxxer-panel-section-title strong {
      font-size: 13px;
      line-height: 1.2;
    }

    .miladymaxxer-panel-tools {
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto auto;
      gap: 6px;
    }

    .miladymaxxer-panel-tools input {
      min-width: 0;
      min-height: 30px;
      border: 2px solid var(--miladymaxxer-panel-outline);
      border-radius: 0;
      background: var(--miladymaxxer-panel-input);
      color: inherit;
      font: 700 12px/1 inherit;
      padding: 0 9px;
    }

    html[data-milxdy-x-theme="light"] .miladymaxxer-panel-tools input,
    html[data-milxdy-settings-theme="light"] .miladymaxxer-panel-tools input,
    html:not([data-milxdy-x-theme="dark"]):not([data-milxdy-x-theme="dim"]) .miladymaxxer-panel-tools input {
      background: var(--miladymaxxer-panel-input);
      border-color: var(--miladymaxxer-panel-outline);
    }

    .miladymaxxer-panel-tools button[data-active="true"] {
      color: var(--miladymaxxer-panel-title-text);
      background: var(--miladymaxxer-panel-title);
      border-color: var(--miladymaxxer-panel-outline);
    }

    .miladymaxxer-panel-list {
      display: grid;
      gap: 0;
      overflow: visible;
      padding: 3px;
      border: 2px solid var(--miladymaxxer-panel-outline);
      background: var(--miladymaxxer-panel-list);
      box-shadow:
        inset 2px 2px 0 var(--miladymaxxer-panel-border-dark),
        inset -2px -2px 0 rgba(255, 244, 207, 0.12);
      scrollbar-color: var(--miladymaxxer-panel-outline) var(--miladymaxxer-panel-surface);
    }

    .miladymaxxer-panel-account {
      display: grid;
      grid-template-columns: 22px 38px minmax(0, 1fr) auto;
      align-items: center;
      gap: 8px;
      min-height: 48px;
      padding: 7px;
      border: 0;
      border-bottom: 1px solid var(--miladymaxxer-panel-line);
      border-radius: 0;
      background: var(--miladymaxxer-panel-row);
      color: inherit;
      text-decoration: none;
    }

    .miladymaxxer-panel-account:hover {
      background: var(--miladymaxxer-panel-row-hover);
    }

    html[data-milxdy-x-theme="light"] .miladymaxxer-panel-account,
    html[data-milxdy-settings-theme="light"] .miladymaxxer-panel-account,
    html:not([data-milxdy-x-theme="dark"]):not([data-milxdy-x-theme="dim"]) .miladymaxxer-panel-account {
      border-color: var(--miladymaxxer-panel-line);
      background: var(--miladymaxxer-panel-row);
    }

    .miladymaxxer-panel-rank {
      color: var(--miladymaxxer-panel-accent);
      font-size: 13px;
      font-weight: 900;
      text-align: center;
    }

    .miladymaxxer-panel-account img,
    .miladymaxxer-panel-avatar-fallback {
      display: grid;
      width: 38px;
      height: 38px;
      place-items: center;
      border: 1px solid var(--miladymaxxer-panel-button-border);
      border-radius: 0;
      background: color-mix(in srgb, var(--miladymaxxer-panel-accent) 16%, transparent);
      color: var(--miladymaxxer-panel-accent);
      font-weight: 900;
      object-fit: cover;
    }

    .miladymaxxer-panel-account-main {
      display: grid;
      gap: 2px;
      min-width: 0;
    }

    .miladymaxxer-panel-account-main strong,
    .miladymaxxer-panel-account-main small {
      overflow: hidden;
      text-overflow: ellipsis;
      overflow-wrap: anywhere;
    }

    .miladymaxxer-panel-account-main strong {
      white-space: normal;
    }

    .miladymaxxer-panel-account-main small {
      white-space: normal;
    }

    .miladymaxxer-panel-level {
      display: grid;
      gap: 2px;
      text-align: right;
      white-space: nowrap;
    }

    .miladymaxxer-panel-level strong {
      color: var(--miladymaxxer-panel-accent);
      font-size: 13px;
      line-height: 1.1;
    }

    .miladymaxxer-panel-empty {
      padding: 14px;
      border: 1px dashed var(--miladymaxxer-panel-line);
      border-radius: 0;
      color: var(--miladymaxxer-panel-muted);
      font-size: 12px;
      text-align: center;
    }

    .miladymaxxer-panel-resize-grip {
      position: absolute;
      z-index: 30 !important;
      bottom: 0;
      display: block;
      width: 24px;
      height: 24px;
      pointer-events: auto;
      touch-action: none;
    }

    .miladymaxxer-panel-resize-grip-left {
      left: 0;
      cursor: nesw-resize !important;
    }

    .miladymaxxer-panel-resize-grip-right {
      right: 0;
      cursor: nwse-resize !important;
    }

    .miladymaxxer-panel-resize-grip::before {
      content: "";
      position: absolute;
      bottom: 3px;
      width: 9px;
      height: 9px;
      opacity: 0.82;
    }

    .miladymaxxer-panel-resize-grip-right::before {
      right: 3px;
      border-right: 2px solid var(--miladymaxxer-panel-accent);
      border-bottom: 2px solid var(--miladymaxxer-panel-accent);
    }

    .miladymaxxer-panel-resize-grip-left::before {
      left: 3px;
      border-left: 2px solid var(--miladymaxxer-panel-accent);
      border-bottom: 2px solid var(--miladymaxxer-panel-accent);
    }

    .miladymaxxer-panel-resize-edge {
      position: absolute;
      z-index: 29 !important;
      display: block;
      border: 0;
      background: transparent;
      pointer-events: auto;
      touch-action: none;
    }

    .miladymaxxer-panel-resize-edge-side {
      top: 0;
      right: 0;
      bottom: 0;
      width: 14px;
      cursor: ew-resize !important;
    }

    .miladymaxxer-panel[data-side="right"] .miladymaxxer-panel-resize-edge-side {
      right: auto;
      left: 0;
    }

    .miladymaxxer-panel-resize-edge-bottom {
      right: 0;
      bottom: 0;
      left: 0;
      height: 14px;
      cursor: ns-resize !important;
    }

    @media (max-width: 720px) {
      .miladymaxxer-panel {
        top: 8px;
        right: 8px !important;
        left: 8px !important;
        width: auto;
        height: auto;
        max-width: none !important;
        max-height: calc(100vh - 96px);
      }
    }

    html[data-milxdy-visual-disable-maxxer="true"] [data-miladymaxxer-effect],
    html[data-milxdy-visual-disable-maxxer="true"] [data-miladymaxxer-profile] {
      background: unset !important;
      border-color: unset !important;
      box-shadow: none !important;
      filter: none !important;
      outline: none !important;
      transform: none !important;
      animation: none !important;
    }

    html[data-milxdy-visual-disable-maxxer="true"] [data-miladymaxxer-effect]::before,
    html[data-milxdy-visual-disable-maxxer="true"] [data-miladymaxxer-effect]::after,
    html[data-milxdy-visual-disable-maxxer="true"] [data-miladymaxxer-profile]::before,
    html[data-milxdy-visual-disable-maxxer="true"] [data-miladymaxxer-profile]::after {
      content: none !important;
      display: none !important;
      animation: none !important;
      box-shadow: none !important;
      background: transparent !important;
      border: 0 !important;
    }

    html[data-milxdy-visual-disable-maxxer="true"] [data-miladymaxxer-profile] [aria-label*="Follow"],
    html[data-milxdy-visual-disable-maxxer="true"] [data-miladymaxxer-profile] button[aria-label*="Follow"],
    html[data-milxdy-visual-disable-maxxer="true"] [data-miladymaxxer-effect] [data-testid$="-follow"],
    html[data-milxdy-visual-disable-maxxer="true"] [data-miladymaxxer-effect] button[aria-label*="Follow"] {
      background: unset !important;
      border-color: unset !important;
      box-shadow: none !important;
      color: inherit !important;
      text-shadow: none !important;
      transform: none !important;
      animation: none !important;
    }

    /* Diminish effect - subtle shrink, no margin changes to prevent layout shift */
    /* Milady posts - ensure full opacity on all content */
    [data-miladymaxxer-effect="milady"] [data-testid="tweetPhoto"],
    [data-miladymaxxer-effect="milady"] [data-testid="videoPlayer"],
    [data-miladymaxxer-effect="milady"] [data-testid="card.wrapper"],
    [data-miladymaxxer-effect="milady"] [data-testid="card.layoutLarge.media"] {
      opacity: 1 !important;
    }

    /* Restore full opacity on hover */
    /* Sparkle animation */
    @keyframes milady-sparkle {
      0%, 100% {
        opacity: 0;
        transform: scale(0) rotate(0deg);
      }
      50% {
        opacity: 1;
        transform: scale(1) rotate(180deg);
      }
    }

    @keyframes milady-shimmer {
      0% {
        background-position: -200% 0;
      }
      100% {
        background-position: 200% 0;
      }
    }

    @keyframes milady-catch-pulse {
      0% {
        box-shadow: 0 0 0 0 rgba(212, 175, 55, 0.6);
      }
      50% {
        box-shadow: 0 0 20px 4px rgba(212, 175, 55, 0.4);
      }
      100% {
        box-shadow: 0 0 0 0 rgba(212, 175, 55, 0);
      }
    }

    @keyframes milady-levelup-pulse {
      0% {
        box-shadow: 0 0 0 0 rgba(255, 215, 0, 0.7);
      }
      40% {
        box-shadow: 0 0 24px 6px rgba(255, 215, 0, 0.5);
      }
      100% {
        box-shadow: 0 0 0 0 rgba(255, 215, 0, 0);
      }
    }

    [data-miladymaxxer-catch-anim="catch"] {
      animation: milady-catch-pulse 0.5s ease-out !important;
    }

    [data-miladymaxxer-catch-anim="levelup"] {
      animation: milady-levelup-pulse 0.6s ease-out !important;
    }

    .miladymaxxer-add-btn {
      display: inline !important;
      padding: 0 !important;
      margin-left: 6px !important;
      border: none !important;
      background: transparent !important;
      color: rgb(113, 118, 123) !important;
      font: inherit !important;
      font-weight: 400 !important;
      cursor: pointer !important;
      opacity: 0.3 !important;
      transition: color 0.15s ease, opacity 0.15s ease !important;
      vertical-align: baseline !important;
    }

    article:hover .miladymaxxer-add-btn {
      opacity: 0.6 !important;
    }

    .miladymaxxer-add-btn:hover {
      opacity: 1 !important;
      color: #d4af37 !important;
    }

    .miladymaxxer-add-btn[data-milady-list-state="remove"] {
      opacity: 0 !important;
    }

    article:hover .miladymaxxer-add-btn[data-milady-list-state="remove"] {
      opacity: 0.5 !important;
    }

    .miladymaxxer-add-btn[data-milady-list-state="remove"]:hover {
      opacity: 1 !important;
      color: rgb(244, 33, 46) !important;
    }

    @keyframes milady-level-flash {
      0% { color: rgb(113, 118, 123); }
      15% { color: #2f4d0c; transform: scale(1.15); }
      40% { color: #3d6510; }
      100% { color: rgb(113, 118, 123); transform: scale(1); }
    }

    .miladymaxxer-level-flash {
      animation: milady-level-flash 1.2s ease-out !important;
    }

    .miladymaxxer-level-inline {
      color: rgb(113, 118, 123) !important;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif !important;
      font-size: 13px !important;
      font-weight: 400 !important;
      white-space: nowrap !important;
      margin-left: 4px !important;
      display: inline-flex !important;
      flex: 0 1 auto !important;
      max-width: 72px !important;
      min-width: 0 !important;
      overflow: hidden !important;
      text-overflow: ellipsis !important;
      position: relative !important;
      top: -1px !important;
    }

    /* Player level badge \u2014 right of logo */
    .miladymaxxer-player-level {
      display: none !important;
      color: #2f4d0c !important;
      font-size: 10px !important;
      font-weight: 600 !important;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace !important;
      white-space: nowrap !important;
      margin-top: 4px !important;
      text-align: center !important;
      opacity: 0.6 !important;
      transition: transform 0.3s ease, opacity 0.15s ease !important;
      overflow: visible !important;
    }

    /* Prevent sidebar from clipping logo area */
    h1:has(a[href="/home"]) {
      overflow: visible !important;
    }

    h1:has(a[href="/home"]) a {
      overflow: visible !important;
    }

    .miladymaxxer-player-level:hover {
      opacity: 1 !important;
    }

    html[style*="background-color: rgb(0, 0, 0)"] .miladymaxxer-player-level,
    html[style*="background-color: rgb(22, 24, 28)"] .miladymaxxer-player-level,
    body[style*="background-color: rgb(0, 0, 0)"] .miladymaxxer-player-level,
    body[style*="background-color: rgb(22, 24, 28)"] .miladymaxxer-player-level {
      color: rgba(140, 210, 170, 0.7) !important;
    }

    /* Player profile badge \u2014 same layout as milady profile badge */
    .miladymaxxer-player-profile-level {
      display: inline-flex !important;
      align-items: center !important;
      gap: 6px !important;
      margin-left: 8px !important;
      vertical-align: middle !important;
      white-space: nowrap !important;
    }

    /* MILADY effect - gold floating card with depth */
    [data-miladymaxxer-effect="milady"] {
      position: relative !important;
      z-index: 1 !important;
      border-radius: 12px !important;
      margin: 6px 6px 8px !important;
      border: none !important;
      outline: 1px solid rgba(212, 175, 55, 0.4) !important;
      outline-offset: -1px !important;
      overflow: hidden !important;
      box-shadow:
        0 4px 8px rgba(0, 0, 0, 0.1),
        0 8px 24px rgba(212, 175, 55, 0.2),
        inset 0 1px 0 rgba(255, 215, 0, 0.15) !important;
      transition: transform 0.3s ease, box-shadow 0.3s ease !important;
    }

    /* Subtle centered float on hover */
    [data-miladymaxxer-effect="milady"]:hover {
      transform: translateY(-1px) scale(1.003) !important;
      z-index: 10 !important;
      box-shadow:
        0 4px 8px rgba(0, 0, 0, 0.12),
        0 8px 24px rgba(212, 175, 55, 0.28),
        inset 0 1px 0 rgba(255, 215, 0, 0.15) !important;
    }





    /* Faded pink heart and count on milady posts to encourage liking */
    [data-miladymaxxer-effect="milady"] [data-testid="like"] svg {
      color: rgba(249, 24, 128, 0.4) !important;
      transition: color 0.2s ease, transform 0.2s ease !important;
    }

    [data-miladymaxxer-effect="milady"] [data-testid="like"] span {
      color: rgba(249, 24, 128, 0.5) !important;
    }

    [data-miladymaxxer-effect="milady"] [data-testid="like"]:hover svg {
      color: rgba(249, 24, 128, 0.7) !important;
      transform: scale(1.1) !important;
    }

    [data-miladymaxxer-effect="milady"] [data-testid="like"]:hover span {
      color: rgba(249, 24, 128, 0.7) !important;
    }

    /* Hide dislike/downvote button on milady posts */
    [data-miladymaxxer-effect="milady"] [data-testid="downvote"],
    [data-miladymaxxer-effect="milady"] [data-testid="dislike"],
    [data-miladymaxxer-effect="milady"] [aria-label*="Downvote"],
    [data-miladymaxxer-effect="milady"] [aria-label*="downvote"],
    [data-miladymaxxer-effect="milady"] [aria-label*="Dislike"],
    [data-miladymaxxer-effect="milady"] [aria-label*="dislike"] {
      display: none !important;
    }

    /* Silver metallic for milady posts with 0 likes */
    [data-miladymaxxer-effect="milady"][data-miladymaxxer-uncaught="true"] {
      background: linear-gradient(180deg, rgba(245, 245, 248, 1) 0%, rgba(255, 255, 255, 1) 100%) !important;
      outline-color: rgba(160, 160, 170, 0.4) !important;
      box-shadow:
        0 2px 4px rgba(0, 0, 0, 0.08),
        0 4px 12px rgba(140, 140, 150, 0.15),
        inset 0 1px 0 rgba(255, 255, 255, 0.8) !important;
    }

    [data-miladymaxxer-effect="milady"][data-miladymaxxer-uncaught="true"]::before {
      background:
        linear-gradient(
          135deg,
          rgba(200, 200, 210, 0.2) 0%,
          rgba(230, 230, 235, 0.25) 15%,
          rgba(255, 255, 255, 0) 40%,
          rgba(180, 180, 190, 0.1) 65%,
          rgba(220, 220, 230, 0.2) 85%,
          rgba(192, 192, 200, 0.15) 100%
        ) !important;
    }

    [data-miladymaxxer-effect="milady"][data-miladymaxxer-uncaught="true"]::after {
      background: linear-gradient(
        90deg,
        rgba(255, 255, 255, 0) 0%,
        rgba(220, 220, 230, 0.15) 25%,
        rgba(255, 255, 255, 0.25) 50%,
        rgba(220, 220, 230, 0.15) 75%,
        rgba(255, 255, 255, 0) 100%
      ) !important;
    }

    [data-miladymaxxer-effect="milady"][data-miladymaxxer-uncaught="true"] [data-testid="Tweet-User-Avatar"] {
      filter: drop-shadow(0 0 8px rgba(170, 175, 195, 0.5)) !important;
    }

    /* Light mode - explicit override for silver */
    html[style*="background-color: rgb(255, 255, 255)"] [data-miladymaxxer-effect="milady"][data-miladymaxxer-uncaught="true"],
    body[style*="background-color: rgb(255, 255, 255)"] [data-miladymaxxer-effect="milady"][data-miladymaxxer-uncaught="true"] {
      background: linear-gradient(180deg, rgba(242, 242, 247, 1) 0%, rgba(255, 255, 255, 1) 100%) !important;
      outline-color: rgba(160, 160, 170, 0.4) !important;
      box-shadow:
        0 2px 4px rgba(0, 0, 0, 0.06),
        0 4px 12px rgba(140, 140, 150, 0.12),
        inset 0 1px 0 rgba(255, 255, 255, 0.9) !important;
    }

    html[style*="background-color: rgb(255, 255, 255)"] [data-miladymaxxer-effect="milady"][data-miladymaxxer-uncaught="true"]::before,
    body[style*="background-color: rgb(255, 255, 255)"] [data-miladymaxxer-effect="milady"][data-miladymaxxer-uncaught="true"]::before {
      background:
        linear-gradient(
          135deg,
          rgba(180, 180, 195, 0.15) 0%,
          rgba(210, 210, 220, 0.2) 15%,
          rgba(255, 255, 255, 0) 40%,
          rgba(170, 170, 185, 0.08) 65%,
          rgba(200, 200, 215, 0.15) 85%,
          rgba(185, 185, 200, 0.1) 100%
        ) !important;
    }

    /* Dark mode - rich silver card */
    /* Dark mode silver (uncaught) */
    html[style*="background-color: rgb(0, 0, 0)"] [data-miladymaxxer-effect="milady"][data-miladymaxxer-uncaught="true"],
    body[style*="background-color: rgb(0, 0, 0)"] [data-miladymaxxer-effect="milady"][data-miladymaxxer-uncaught="true"] {
      background: linear-gradient(180deg, rgb(24, 25, 30) 0%, rgb(18, 19, 24) 100%) !important;
      outline-color: rgba(110, 115, 140, 0.4) !important;
      box-shadow:
        0 2px 8px rgba(0, 0, 0, 0.4),
        0 4px 14px rgba(100, 105, 130, 0.06),
        inset 0 1px 0 rgba(140, 145, 170, 0.08) !important;
    }

    html[style*="background-color: rgb(0, 0, 0)"] [data-miladymaxxer-effect="milady"][data-miladymaxxer-uncaught="true"]::before,
    body[style*="background-color: rgb(0, 0, 0)"] [data-miladymaxxer-effect="milady"][data-miladymaxxer-uncaught="true"]::before {
      background:
        linear-gradient(
          135deg,
          rgba(140, 145, 160, 0.03) 0%,
          rgba(120, 125, 140, 0.02) 25%,
          rgba(255, 255, 255, 0) 50%,
          rgba(120, 125, 140, 0.02) 75%,
          rgba(140, 145, 160, 0.03) 100%
        ) !important;
    }

    /* Mint green card \u2014 caught milady with <75 likes (base: subtle but visible) */
    [data-miladymaxxer-effect="milady"][data-miladymaxxer-mint="true"] {
      background: linear-gradient(180deg, rgba(250, 255, 248, 1) 0%, rgba(255, 255, 255, 1) 100%) !important;
      outline-color: rgba(47, 77, 12, 0.25) !important;
      box-shadow:
        0 2px 4px rgba(0, 0, 0, 0.06),
        0 4px 12px rgba(47, 77, 12, 0.08),
        inset 0 1px 0 rgba(200, 240, 180, 0.3) !important;
    }

    [data-miladymaxxer-effect="milady"][data-miladymaxxer-mint="true"]::before {
      background:
        linear-gradient(
          135deg,
          rgba(47, 77, 12, 0.03) 0%,
          rgba(100, 160, 60, 0.04) 15%,
          rgba(255, 255, 255, 0) 40%,
          rgba(47, 77, 12, 0.01) 65%,
          rgba(80, 140, 40, 0.03) 85%,
          rgba(47, 77, 12, 0.02) 100%
        ) !important;
    }

    [data-miladymaxxer-effect="milady"][data-miladymaxxer-mint="true"] [data-testid="Tweet-User-Avatar"] {
      filter: drop-shadow(0 0 8px rgba(47, 77, 12, 0.3)) !important;
    }

    /* Light mode mint (base: subtle but visible) */
    html[style*="background-color: rgb(255, 255, 255)"] [data-miladymaxxer-effect="milady"][data-miladymaxxer-mint="true"],
    body[style*="background-color: rgb(255, 255, 255)"] [data-miladymaxxer-effect="milady"][data-miladymaxxer-mint="true"] {
      background: linear-gradient(180deg, rgba(248, 255, 246, 1) 0%, rgba(255, 255, 254, 1) 100%) !important;
      outline-color: rgba(47, 77, 12, 0.25) !important;
      box-shadow:
        0 2px 4px rgba(0, 0, 0, 0.06),
        0 4px 12px rgba(47, 77, 12, 0.08),
        inset 0 1px 0 rgba(217, 240, 214, 0.35) !important;
    }

    html[style*="background-color: rgb(255, 255, 255)"] [data-miladymaxxer-effect="milady"][data-miladymaxxer-mint="true"]::before,
    body[style*="background-color: rgb(255, 255, 255)"] [data-miladymaxxer-effect="milady"][data-miladymaxxer-mint="true"]::before {
      background:
        linear-gradient(
          135deg,
          rgba(47, 77, 12, 0.06) 0%,
          rgba(100, 160, 60, 0.1) 15%,
          rgba(255, 255, 255, 0) 40%,
          rgba(47, 77, 12, 0.03) 65%,
          rgba(80, 140, 40, 0.08) 85%,
          rgba(47, 77, 12, 0.05) 100%
        ) !important;
    }

    html[style*="background-color: rgb(255, 255, 255)"] [data-miladymaxxer-effect="milady"][data-miladymaxxer-mint="true"]::after,
    body[style*="background-color: rgb(255, 255, 255)"] [data-miladymaxxer-effect="milady"][data-miladymaxxer-mint="true"]::after {
      background: linear-gradient(
        90deg,
        rgba(255, 255, 255, 0) 0%,
        rgba(47, 77, 12, 0.04) 25%,
        rgba(232, 245, 224, 0.1) 50%,
        rgba(47, 77, 12, 0.04) 75%,
        rgba(255, 255, 255, 0) 100%
      ) !important;
    }

    /* Dark mode mint */
    html[style*="background-color: rgb(0, 0, 0)"] [data-miladymaxxer-effect="milady"][data-miladymaxxer-mint="true"],
    body[style*="background-color: rgb(0, 0, 0)"] [data-miladymaxxer-effect="milady"][data-miladymaxxer-mint="true"] {
      background: linear-gradient(180deg, rgb(12, 30, 16) 0%, rgb(8, 24, 12) 100%) !important;
      outline-color: rgba(60, 140, 50, 0.45) !important;
      box-shadow:
        0 2px 8px rgba(0, 0, 0, 0.4),
        0 4px 14px rgba(40, 120, 30, 0.1),
        inset 0 1px 0 rgba(80, 160, 55, 0.1) !important;
    }

    html[style*="background-color: rgb(0, 0, 0)"] [data-miladymaxxer-effect="milady"][data-miladymaxxer-mint="true"]::before,
    body[style*="background-color: rgb(0, 0, 0)"] [data-miladymaxxer-effect="milady"][data-miladymaxxer-mint="true"]::before {
      background:
        linear-gradient(
          135deg,
          rgba(60, 120, 40, 0.04) 0%,
          rgba(50, 100, 35, 0.02) 25%,
          rgba(255, 255, 255, 0) 50%,
          rgba(50, 100, 35, 0.02) 75%,
          rgba(60, 120, 40, 0.03) 100%
        ) !important;
    }

    html[style*="background-color: rgb(0, 0, 0)"] [data-miladymaxxer-effect="milady"][data-miladymaxxer-mint="true"]::after,
    body[style*="background-color: rgb(0, 0, 0)"] [data-miladymaxxer-effect="milady"][data-miladymaxxer-mint="true"]::after {
      background: linear-gradient(
        90deg,
        rgba(255, 255, 255, 0) 0%,
        rgba(60, 120, 40, 0.03) 25%,
        rgba(100, 160, 70, 0.04) 50%,
        rgba(60, 120, 40, 0.03) 75%,
        rgba(255, 255, 255, 0) 100%
      ) !important;
    }

    /* Dark mode mint liked \u2014 noticeably richer */
    html[style*="background-color: rgb(0, 0, 0)"] [data-miladymaxxer-effect="milady"][data-miladymaxxer-mint="true"][data-miladymaxxer-liked="true"],
    body[style*="background-color: rgb(0, 0, 0)"] [data-miladymaxxer-effect="milady"][data-miladymaxxer-mint="true"][data-miladymaxxer-liked="true"] {
      background: linear-gradient(180deg, rgb(14, 36, 18) 0%, rgb(10, 30, 14) 100%) !important;
      outline-color: rgba(55, 150, 45, 0.55) !important;
      box-shadow:
        0 2px 8px rgba(0, 0, 0, 0.4),
        0 4px 16px rgba(40, 130, 30, 0.12),
        inset 0 1px 0 rgba(80, 170, 55, 0.12) !important;
    }

    /* Dark mode gold liked \u2014 clean step up, no gradient shine */
    html[style*="background-color: rgb(0, 0, 0)"] [data-miladymaxxer-effect="milady"][data-miladymaxxer-liked="true"]:not([data-miladymaxxer-mint="true"]):not([data-miladymaxxer-uncaught="true"]):not([data-miladymaxxer-diamond="true"]),
    body[style*="background-color: rgb(0, 0, 0)"] [data-miladymaxxer-effect="milady"][data-miladymaxxer-liked="true"]:not([data-miladymaxxer-mint="true"]):not([data-miladymaxxer-uncaught="true"]):not([data-miladymaxxer-diamond="true"]) {
      background: linear-gradient(180deg, rgb(36, 30, 16) 0%, rgb(28, 23, 12) 100%) !important;
      outline-color: rgba(160, 135, 50, 0.5) !important;
      box-shadow:
        0 2px 8px rgba(0, 0, 0, 0.4),
        0 4px 16px rgba(120, 100, 30, 0.08),
        inset 0 1px 0 rgba(160, 135, 50, 0.08) !important;
    }

    /* Mint avatar glow \u2014 green instead of gold */
    [data-miladymaxxer-effect="milady"][data-miladymaxxer-mint="true"] [data-testid="Tweet-User-Avatar"] {
      filter: drop-shadow(0 0 6px rgba(47, 77, 12, 0.3)) !important;
    }

    /* Mint shimmer override \u2014 green tint instead of gold */
    [data-miladymaxxer-effect="milady"][data-miladymaxxer-mint="true"]::after {
      background: linear-gradient(
        90deg,
        rgba(255, 255, 255, 0) 0%,
        rgba(47, 77, 12, 0.06) 25%,
        rgba(232, 245, 224, 0.12) 50%,
        rgba(47, 77, 12, 0.06) 75%,
        rgba(255, 255, 255, 0) 100%
      ) !important;
    }

    /* Mint liked \u2014 noticeably green */
    [data-miladymaxxer-effect="milady"][data-miladymaxxer-mint="true"][data-miladymaxxer-liked="true"] {
      background: linear-gradient(180deg, rgba(240, 252, 236, 1) 0%, rgba(250, 255, 248, 1) 100%) !important;
      outline-color: rgba(47, 77, 12, 0.22) !important;
      box-shadow:
        0 2px 4px rgba(0, 0, 0, 0.04),
        0 4px 12px rgba(47, 77, 12, 0.07),
        inset 0 1px 0 rgba(200, 240, 180, 0.35) !important;
    }

    /* Light mode mint liked \u2014 noticeably green */
    html[style*="background-color: rgb(255, 255, 255)"] [data-miladymaxxer-effect="milady"][data-miladymaxxer-mint="true"][data-miladymaxxer-liked="true"],
    body[style*="background-color: rgb(255, 255, 255)"] [data-miladymaxxer-effect="milady"][data-miladymaxxer-mint="true"][data-miladymaxxer-liked="true"] {
      background: linear-gradient(180deg, rgba(240, 252, 236, 1) 0%, rgba(250, 255, 248, 1) 100%) !important;
      outline-color: rgba(47, 77, 12, 0.22) !important;
      box-shadow:
        0 2px 4px rgba(0, 0, 0, 0.04),
        0 4px 12px rgba(47, 77, 12, 0.07),
        inset 0 1px 0 rgba(200, 240, 180, 0.35) !important;
    }

    /* Enhanced gold for posts user has liked - 20% more gold (only non-mint/non-uncaught) */
    [data-miladymaxxer-effect="milady"][data-miladymaxxer-liked="true"]:not([data-miladymaxxer-mint="true"]):not([data-miladymaxxer-uncaught="true"]):not([data-miladymaxxer-diamond="true"]) {
      box-shadow:
        0 2px 6px rgba(184, 134, 11, 0.12),
        0 4px 18px rgba(212, 175, 55, 0.2),
        inset 0 1px 0 rgba(255, 215, 0, 0.25) !important;
    }

    [data-miladymaxxer-effect="milady"][data-miladymaxxer-liked="true"]:not([data-miladymaxxer-mint="true"]):not([data-miladymaxxer-uncaught="true"]):not([data-miladymaxxer-diamond="true"])::before {
      background:
        linear-gradient(
          135deg,
          rgba(212, 175, 55, 0.1) 0%,
          rgba(255, 223, 100, 0.12) 15%,
          rgba(255, 255, 255, 0) 40%,
          rgba(212, 175, 55, 0.05) 65%,
          rgba(255, 215, 0, 0.1) 85%,
          rgba(184, 134, 11, 0.06) 100%
        ) !important;
    }

    /* Dark mode: kill the liked gold sheen entirely \u2014 let bg/outline carry it */
    html[style*="background-color: rgb(0, 0, 0)"] [data-miladymaxxer-effect="milady"][data-miladymaxxer-liked="true"]::before,
    body[style*="background-color: rgb(0, 0, 0)"] [data-miladymaxxer-effect="milady"][data-miladymaxxer-liked="true"]::before {
      background: none !important;
    }

    html[style*="background-color: rgb(0, 0, 0)"] [data-miladymaxxer-effect="milady"][data-miladymaxxer-liked="true"]::after,
    body[style*="background-color: rgb(0, 0, 0)"] [data-miladymaxxer-effect="milady"][data-miladymaxxer-liked="true"]::after {
      background: none !important;
      animation: none !important;
    }

    /* Light mode liked - richer gold (gold only) */
    html[style*="background-color: rgb(255, 255, 255)"] [data-miladymaxxer-effect="milady"][data-miladymaxxer-liked="true"]:not([data-miladymaxxer-mint="true"]):not([data-miladymaxxer-uncaught="true"]):not([data-miladymaxxer-diamond="true"]),
    body[style*="background-color: rgb(255, 255, 255)"] [data-miladymaxxer-effect="milady"][data-miladymaxxer-liked="true"]:not([data-miladymaxxer-mint="true"]):not([data-miladymaxxer-uncaught="true"]):not([data-miladymaxxer-diamond="true"]) {
      background: linear-gradient(180deg, rgba(255, 249, 228, 1) 0%, rgba(255, 254, 245, 1) 100%) !important;
      outline-color: rgba(212, 175, 55, 0.3) !important;
      box-shadow:
        0 2px 4px rgba(184, 134, 11, 0.08),
        0 4px 12px rgba(212, 175, 55, 0.12),
        inset 0 1px 0 rgba(255, 223, 100, 0.3) !important;
    }

    /* Diamond tier - 150+ likes */
    @keyframes milady-diamond-shimmer {
      0% { background-position: 0% 50%; }
      50% { background-position: 100% 50%; }
      100% { background-position: 0% 50%; }
    }

    @keyframes milady-diamond-streak {
      0% { transform: translateX(-100%) skewX(-15deg); opacity: 0; }
      3% { opacity: 1; }
      25% { opacity: 1; }
      30% { transform: translateX(300%) skewX(-15deg); opacity: 0; }
      100% { transform: translateX(300%) skewX(-15deg); opacity: 0; }
    }

    /* Diamond light mode */
    html[style*="background-color: rgb(255, 255, 255)"] [data-miladymaxxer-effect="milady"][data-miladymaxxer-diamond="true"],
    body[style*="background-color: rgb(255, 255, 255)"] [data-miladymaxxer-effect="milady"][data-miladymaxxer-diamond="true"] {
      background: linear-gradient(135deg, #f2f4ff 0%, #e8ecff 20%, #f6f7ff 40%, #e4e9ff 60%, #f2f4ff 80%, #e8ecff 100%) !important;
      background-size: 300% 300% !important;
      animation: milady-diamond-shimmer 4s ease infinite !important;
      outline-color: rgba(130, 160, 230, 0.35) !important;
      border: none !important;
      box-shadow:
        0 4px 12px rgba(80, 120, 200, 0.08),
        0 8px 24px rgba(100, 140, 220, 0.06),
        inset 0 1px 0 rgba(255, 255, 255, 0.9) !important;
    }

    html[style*="background-color: rgb(255, 255, 255)"] [data-miladymaxxer-effect="milady"][data-miladymaxxer-diamond="true"]::before,
    body[style*="background-color: rgb(255, 255, 255)"] [data-miladymaxxer-effect="milady"][data-miladymaxxer-diamond="true"]::before {
      background: linear-gradient(
        135deg,
        rgba(180, 200, 255, 0.4) 0%,
        rgba(220, 230, 255, 0.2) 30%,
        rgba(255, 255, 255, 0.6) 50%,
        rgba(200, 215, 255, 0.2) 70%,
        rgba(180, 200, 255, 0.35) 100%
      ) !important;
    }

    /* Diamond light streak (::after) */
    html[style*="background-color: rgb(255, 255, 255)"] [data-miladymaxxer-effect="milady"][data-miladymaxxer-diamond="true"]::after,
    body[style*="background-color: rgb(255, 255, 255)"] [data-miladymaxxer-effect="milady"][data-miladymaxxer-diamond="true"]::after {
      content: "" !important;
      position: absolute !important;
      top: 0 !important;
      left: 0 !important;
      right: 0 !important;
      bottom: 0 !important;
      border-radius: inherit !important;
      pointer-events: none !important;
      z-index: 1 !important;
      background: linear-gradient(
        105deg,
        rgba(255, 255, 255, 0) 0%,
        rgba(255, 255, 255, 0) 35%,
        rgba(200, 220, 255, 0.25) 45%,
        rgba(255, 255, 255, 0.4) 50%,
        rgba(200, 220, 255, 0.25) 55%,
        rgba(255, 255, 255, 0) 65%,
        rgba(255, 255, 255, 0) 100%
      ) !important;
      animation: milady-diamond-streak 8s ease-in-out infinite !important;
    }

    /* Diamond dark mode */
    html[style*="background-color: rgb(0, 0, 0)"] [data-miladymaxxer-effect="milady"][data-miladymaxxer-diamond="true"],
    body[style*="background-color: rgb(0, 0, 0)"] [data-miladymaxxer-effect="milady"][data-miladymaxxer-diamond="true"] {
      background: linear-gradient(135deg, rgb(14, 16, 32) 0%, rgb(18, 22, 42) 20%, rgb(14, 16, 32) 40%, rgb(20, 26, 48) 60%, rgb(14, 16, 32) 80%, rgb(18, 22, 42) 100%) !important;
      background-size: 300% 300% !important;
      animation: milady-diamond-shimmer 4s ease infinite !important;
      outline-color: rgba(90, 120, 200, 0.4) !important;
      border: none !important;
      box-shadow:
        0 4px 16px rgba(0, 0, 0, 0.5),
        0 8px 32px rgba(60, 90, 180, 0.1),
        inset 0 1px 0 rgba(100, 140, 220, 0.1) !important;
    }

    /* Diamond liked \u2014 light mode richer */
    html[style*="background-color: rgb(255, 255, 255)"] [data-miladymaxxer-effect="milady"][data-miladymaxxer-diamond="true"][data-miladymaxxer-liked="true"],
    body[style*="background-color: rgb(255, 255, 255)"] [data-miladymaxxer-effect="milady"][data-miladymaxxer-diamond="true"][data-miladymaxxer-liked="true"] {
      background: linear-gradient(135deg, #e4e9ff 0%, #d4dcff 20%, #eef1ff 40%, #d0d8ff 60%, #e4e9ff 80%, #d4dcff 100%) !important;
      outline-color: rgba(100, 140, 220, 0.45) !important;
      box-shadow:
        0 4px 12px rgba(80, 120, 200, 0.12),
        0 8px 24px rgba(100, 140, 220, 0.1),
        inset 0 1px 0 rgba(255, 255, 255, 0.9) !important;
    }

    /* Diamond liked \u2014 dark mode richer */
    html[style*="background-color: rgb(0, 0, 0)"] [data-miladymaxxer-effect="milady"][data-miladymaxxer-diamond="true"][data-miladymaxxer-liked="true"],
    body[style*="background-color: rgb(0, 0, 0)"] [data-miladymaxxer-effect="milady"][data-miladymaxxer-diamond="true"][data-miladymaxxer-liked="true"] {
      background: linear-gradient(135deg, rgb(16, 20, 42) 0%, rgb(22, 28, 55) 20%, rgb(16, 20, 42) 40%, rgb(26, 34, 60) 60%, rgb(16, 20, 42) 80%, rgb(22, 28, 55) 100%) !important;
      outline-color: rgba(90, 130, 220, 0.55) !important;
      box-shadow:
        0 4px 16px rgba(0, 0, 0, 0.5),
        0 8px 32px rgba(60, 100, 200, 0.14),
        inset 0 1px 0 rgba(120, 160, 240, 0.14) !important;
    }

    /* Diamond avatar glow */
    [data-miladymaxxer-effect="milady"][data-miladymaxxer-diamond="true"] [data-testid="Tweet-User-Avatar"] {
      filter: drop-shadow(0 0 10px rgba(100, 150, 255, 0.4)) drop-shadow(0 0 20px rgba(120, 160, 240, 0.15)) !important;
    }

    /* Diamond border shimmer on hover */
    [data-miladymaxxer-effect="milady"][data-miladymaxxer-diamond="true"]:hover {
      box-shadow:
        0 6px 20px rgba(80, 120, 200, 0.25),
        0 12px 40px rgba(100, 140, 220, 0.15),
        0 0 30px rgba(130, 170, 255, 0.12) !important;
    }

    /* Milady DMs / groupchat messages */
    [data-miladymaxxer-effect="milady-dm"] {
      position: relative !important;
    }

    /* Style the bubble itself, not the full-width DM row \u2014 green theme */
    [data-miladymaxxer-effect="milady-dm"] [data-testid^="message-text-"] {
      position: relative !important;
      border-radius: 18px !important;
      outline: 1px solid rgba(47, 77, 12, 0.2) !important;
      outline-offset: -1px !important;
      background: linear-gradient(180deg, rgba(248, 255, 246, 0.8) 0%, rgba(255, 255, 255, 0.85) 100%) !important;
      box-shadow:
        0 4px 14px rgba(47, 77, 12, 0.06),
        0 8px 24px rgba(47, 77, 12, 0.04) !important;
      overflow: hidden !important;
    }

    [data-miladymaxxer-effect="milady-dm"] [data-testid^="message-text-"] > * {
      position: relative !important;
      z-index: 1 !important;
    }

    [data-miladymaxxer-effect="milady-dm"] [data-testid^="message-text-"]::before {
      content: "" !important;
      position: absolute !important;
      inset: 0 !important;
      border-radius: inherit !important;
      background: linear-gradient(
        135deg,
        rgba(47, 77, 12, 0.06) 0%,
        rgba(100, 160, 60, 0.03) 30%,
        rgba(255, 255, 255, 0) 60%,
        rgba(47, 77, 12, 0.04) 100%
      ) !important;
      pointer-events: none !important;
      z-index: 0 !important;
    }

    /* Keep the sender avatar a little brighter to match highlighted bubbles. */
    [data-miladymaxxer-effect="milady-dm"] img[src*="profile_images"] {
      filter:
        contrast(1.08)
        saturate(1.2)
        brightness(1.04)
        drop-shadow(0 0 6px rgba(47, 77, 12, 0.2)) !important;
    }

    html[style*="background-color: rgb(0, 0, 0)"] [data-miladymaxxer-effect="milady-dm"] [data-testid^="message-text-"],
    body[style*="background-color: rgb(0, 0, 0)"] [data-miladymaxxer-effect="milady-dm"] [data-testid^="message-text-"] {
      background: linear-gradient(180deg, rgba(14, 26, 16, 0.9) 0%, rgba(10, 20, 12, 0.92) 100%) !important;
      outline-color: rgba(60, 120, 40, 0.3) !important;
      box-shadow:
        0 4px 16px rgba(0, 0, 0, 0.35),
        0 8px 28px rgba(40, 100, 25, 0.08) !important;
    }

    html[style*="background-color: rgb(0, 0, 0)"] [data-miladymaxxer-effect="milady-dm"] [data-testid^="message-text-"]::before,
    body[style*="background-color: rgb(0, 0, 0)"] [data-miladymaxxer-effect="milady-dm"] [data-testid^="message-text-"]::before {
      background: linear-gradient(
        135deg,
        rgba(47, 77, 12, 0.05) 0%,
        rgba(40, 65, 15, 0.02) 30%,
        rgba(255, 255, 255, 0) 60%,
        rgba(47, 77, 12, 0.03) 100%
      ) !important;
    }

    /* Milady user cells (follow recommendations) \u2014 green theme, override gold */
    [data-miladymaxxer-effect="milady"][data-testid="UserCell"],
    [data-miladymaxxer-effect="milady"][data-testid="user-cell"] {
      margin: 4px 4px 8px !important;
      padding: 10px 12px !important;
      border-radius: 12px !important;
      background: linear-gradient(180deg, rgba(244, 255, 238, 1) 0%, rgba(255, 255, 255, 1) 100%) !important;
      outline-color: rgba(47, 77, 12, 0.2) !important;
      box-shadow:
        0 2px 4px rgba(0, 0, 0, 0.04),
        0 4px 12px rgba(47, 77, 12, 0.06),
        inset 0 1px 0 rgba(200, 240, 180, 0.3) !important;
      overflow: visible !important;
    }

    /* Reset child negative margins for user cells */
    [data-miladymaxxer-effect="milady"][data-testid="UserCell"] > *,
    [data-miladymaxxer-effect="milady"][data-testid="user-cell"] > * {
      margin-left: 0 !important;
      margin-right: 0 !important;
    }

    /* Green overlays for user cells \u2014 override gold sheen/shimmer */
    [data-miladymaxxer-effect="milady"][data-testid="UserCell"]::before,
    [data-miladymaxxer-effect="milady"][data-testid="user-cell"]::before {
      background:
        linear-gradient(
          135deg,
          rgba(47, 77, 12, 0.03) 0%,
          rgba(100, 160, 60, 0.04) 15%,
          rgba(255, 255, 255, 0) 40%,
          rgba(47, 77, 12, 0.02) 65%,
          rgba(80, 140, 40, 0.03) 85%,
          rgba(47, 77, 12, 0.02) 100%
        ) !important;
      animation: none !important;
    }

    [data-miladymaxxer-effect="milady"][data-testid="UserCell"]::after,
    [data-miladymaxxer-effect="milady"][data-testid="user-cell"]::after {
      background: none !important;
      animation: none !important;
    }

    html[style*="background-color: rgb(0, 0, 0)"] [data-miladymaxxer-effect="milady"][data-testid="UserCell"],
    html[style*="background-color: rgb(0, 0, 0)"] [data-miladymaxxer-effect="milady"][data-testid="user-cell"],
    body[style*="background-color: rgb(0, 0, 0)"] [data-miladymaxxer-effect="milady"][data-testid="UserCell"],
    body[style*="background-color: rgb(0, 0, 0)"] [data-miladymaxxer-effect="milady"][data-testid="user-cell"] {
      background: linear-gradient(180deg, rgb(12, 22, 18) 0%, rgb(8, 16, 13) 100%) !important;
      outline-color: rgba(100, 180, 140, 0.3) !important;
      box-shadow:
        0 2px 8px rgba(0, 0, 0, 0.3),
        0 4px 14px rgba(80, 160, 120, 0.06),
        inset 0 1px 0 rgba(140, 210, 170, 0.08) !important;
    }

    /* Silver Follow button for miladys (they don't follow you, plain Follow) */
    /* Exclude: Following/unfollow buttons, Follow back buttons */
    [data-miladymaxxer-effect="milady"] [data-testid$="-follow"]:not([data-testid*="unfollow"]):not([aria-label*="back"]):not([aria-label*="Following"]),
    [data-miladymaxxer-effect="milady"] button[aria-label="Follow"]:not([aria-label*="back"]) {
      background: linear-gradient(135deg, #a8a8a8 0%, #d0d0d0 50%, #a8a8a8 100%) !important;
      background-size: 200% 200% !important;
      border: 1px solid rgba(128, 128, 128, 0.5) !important;
      color: #1a1a1a !important;
      font-weight: 700 !important;
      box-shadow:
        0 2px 6px rgba(100, 100, 100, 0.3),
        inset 0 1px 0 rgba(255, 255, 255, 0.5) !important;
      transition: transform 0.2s ease, background-color 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease, color 0.2s ease !important;
    }

    /* Gold Follow Back button for miladys (they follow you!) */
    [data-miladymaxxer-effect="milady"] [aria-label*="Follow back"],
    [data-miladymaxxer-effect="milady"] button[aria-label*="Follow back"] {
      background: linear-gradient(135deg, #d4af37 0%, #f0c850 50%, #d4af37 100%) !important;
      background-size: 200% 200% !important;
      animation: milady-shimmer 3s ease-in-out infinite !important;
      border: 1px solid rgba(184, 134, 11, 0.5) !important;
      color: #1a1a1a !important;
      font-weight: 700 !important;
      text-shadow: 0 1px 0 rgba(255, 255, 255, 0.3) !important;
      box-shadow:
        0 2px 8px rgba(212, 175, 55, 0.4),
        inset 0 1px 0 rgba(255, 255, 255, 0.4) !important;
      transition: transform 0.2s ease, background-color 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease, color 0.2s ease !important;
    }

    [data-miladymaxxer-effect="milady"] [aria-label*="Follow back"]:hover,
    [data-miladymaxxer-effect="milady"] button[aria-label*="Follow back"]:hover {
      transform: scale(1.05) !important;
      box-shadow:
        0 4px 16px rgba(212, 175, 55, 0.6),
        inset 0 1px 0 rgba(255, 255, 255, 0.5) !important;
    }

    /* Silver button text */
    [data-miladymaxxer-effect="milady"] [data-testid$="-follow"]:not([data-testid*="unfollow"]):not([aria-label*="back"]) span,
    [data-miladymaxxer-effect="milady"] button[aria-label="Follow"] span {
      color: #1a1a1a !important;
    }

    /* Gold button text */
    [data-miladymaxxer-effect="milady"] [aria-label*="Follow back"] span {
      color: #1a1a1a !important;
    }

    /* ===== PROFILE PAGE STYLING ===== */

    /* Gold rim and glow around milady profile avatar */
    [data-miladymaxxer-profile="milady"] a[href*="/photo"] img {
      border: 3px solid #d4af37 !important;
      box-shadow: 0 0 16px rgba(212, 175, 55, 0.4), 0 0 32px rgba(212, 175, 55, 0.15) !important;
    }

    /* Subtle gold border on the header photo */
    [data-miladymaxxer-profile="milady"] a[href$="/header_photo"] {
      outline: 1px solid rgba(212, 175, 55, 0.25) !important;
      outline-offset: -1px !important;
    }

    /* Profile level badge \u2014 inline after @handle */
    .miladymaxxer-profile-level {
      display: inline-flex !important;
      align-items: center !important;
      gap: 6px !important;
      margin-left: 8px !important;
      vertical-align: middle !important;
      white-space: nowrap !important;
      cursor: pointer !important;
      z-index: 100 !important;
    }

    .miladymaxxer-profile-level {
      pointer-events: auto !important;
      cursor: pointer !important;
    }

    .miladymaxxer-profile-level-typewriter {
      display: inline !important;
      color: #2f4d0c !important;
      font-size: 10px !important;
      font-weight: 600 !important;
      letter-spacing: 1px !important;
      white-space: nowrap !important;
      opacity: 0 !important;
      transition: opacity 0.3s ease !important;
      margin-left: 6px !important;
    }

    .miladymaxxer-profile-level-pill {
      display: inline-flex !important;
      align-items: center !important;
      justify-content: center !important;
      padding: 2px 10px !important;
      margin-right: 6px !important;
      border-radius: 10px !important;
      background: linear-gradient(135deg, #4a7a28 0%, #5d9432 50%, #4a7a28 100%) !important;
      color: #f4ffee !important;
      font-size: 12px !important;
      font-weight: 700 !important;
      text-shadow: 0 1px 0 rgba(0, 0, 0, 0.2) !important;
      white-space: nowrap !important;
      line-height: 1.4 !important;
    }

    .miladymaxxer-profile-level-pill-grey {
      background: linear-gradient(135deg, #888 0%, #aaa 50%, #888 100%) !important;
      color: #fff !important;
      text-shadow: none !important;
    }

    .miladymaxxer-profile-level-xp {
      display: inline-flex !important;
      align-items: center !important;
      gap: 4px !important;
      color: rgb(113, 118, 123) !important;
      font-size: 11px !important;
      white-space: nowrap !important;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace !important;
    }

    /* Gold accent on the "Follows you" badge and handle area */
    [data-miladymaxxer-profile="milady"] [data-testid="userFollowIndicator"] {
      border-color: rgba(212, 175, 55, 0.3) !important;
    }


    /* Gold Follow back button on profile pages */
    [data-miladymaxxer-profile="milady"] [aria-label*="Follow back"],
    [data-miladymaxxer-profile="milady"] button[aria-label*="Follow back"] {
      background: linear-gradient(135deg, #d4af37 0%, #f0c850 50%, #d4af37 100%) !important;
      background-size: 200% 200% !important;
      animation: milady-shimmer 3s ease-in-out infinite !important;
      border: 1px solid rgba(184, 134, 11, 0.5) !important;
      color: #1a1a1a !important;
      font-weight: 700 !important;
      text-shadow: 0 1px 0 rgba(255, 255, 255, 0.3) !important;
      box-shadow:
        0 2px 8px rgba(212, 175, 55, 0.4),
        inset 0 1px 0 rgba(255, 255, 255, 0.4) !important;
      transition: transform 0.2s ease, background-color 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease, color 0.2s ease !important;
    }

    [data-miladymaxxer-profile="milady"] [aria-label*="Follow back"]:hover,
    [data-miladymaxxer-profile="milady"] button[aria-label*="Follow back"]:hover {
      transform: scale(1.05) !important;
      box-shadow:
        0 4px 16px rgba(212, 175, 55, 0.6),
        inset 0 1px 0 rgba(255, 255, 255, 0.5) !important;
    }

    [data-miladymaxxer-profile="milady"] [aria-label*="Follow back"] span {
      color: #1a1a1a !important;
    }

    /* Silver Follow button on profile pages (they don't follow you) */
    [data-miladymaxxer-profile="milady"] [data-testid$="-follow"]:not([aria-label*="back"]):not([aria-label*="Following"]),
    [data-miladymaxxer-profile="milady"] button[aria-label="Follow"] {
      background: linear-gradient(135deg, #a8a8a8 0%, #d0d0d0 50%, #a8a8a8 100%) !important;
      background-size: 200% 200% !important;
      border: 1px solid rgba(128, 128, 128, 0.5) !important;
      color: #1a1a1a !important;
      font-weight: 700 !important;
      box-shadow:
        0 2px 6px rgba(100, 100, 100, 0.3),
        inset 0 1px 0 rgba(255, 255, 255, 0.5) !important;
      transition: transform 0.2s ease, background-color 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease, color 0.2s ease !important;
    }

    [data-miladymaxxer-profile="milady"] [data-testid$="-follow"]:not([aria-label*="back"]):not([aria-label*="Following"]):hover,
    [data-miladymaxxer-profile="milady"] button[aria-label="Follow"]:hover {
      transform: scale(1.05) !important;
      box-shadow:
        0 4px 12px rgba(100, 100, 100, 0.4),
        inset 0 1px 0 rgba(255, 255, 255, 0.6) !important;
    }

    /* "You might like" section - add spacing between user cells */
    [data-miladymaxxer-effect="milady"][data-testid="UserCell"],
    [data-miladymaxxer-effect="milady"][data-testid="user-cell"] {
      margin: 4px 4px 8px 4px !important;
      padding: 8px !important;
      border-radius: 12px !important;
    }

    /* ===== END PROFILE PAGE STYLING ===== */


    /* Adjacent milady cards \u2014 tighter spacing */
    [data-miladymaxxer-effect="milady"][data-miladymaxxer-adjacent-below="true"] {
      margin-bottom: 3px !important;
    }

    [data-miladymaxxer-effect="milady"][data-miladymaxxer-adjacent-above="true"] {
      margin-top: 0 !important;
    }

    /* ===== EDGE FADE ===== */
    /* Mask only the ::before and ::after overlays \u2014 tweet content and connector lines stay visible */

    /* Fade top edge \u2014 square top corners, fade side borders at top */
    [data-miladymaxxer-effect="milady"][data-miladymaxxer-fade="top"],
    [data-miladymaxxer-effect="milady"][data-miladymaxxer-fade="top"]::before,
    [data-miladymaxxer-effect="milady"][data-miladymaxxer-fade="top"]::after {
      border-top-left-radius: 0 !important;
      border-top-right-radius: 0 !important;
    }

    [data-miladymaxxer-effect="milady"][data-miladymaxxer-fade="top"] {
      margin-top: 3px !important;
    }

    [data-miladymaxxer-effect="milady"][data-miladymaxxer-fade="top"]::before,
    [data-miladymaxxer-effect="milady"][data-miladymaxxer-fade="top"]::after {
      -webkit-mask-image: linear-gradient(to bottom, transparent 0%, black 5%) !important;
      mask-image: linear-gradient(to bottom, transparent 0%, black 5%) !important;
    }

    /* Fade both edges \u2014 square all corners */
    [data-miladymaxxer-effect="milady"][data-miladymaxxer-fade="both"],
    [data-miladymaxxer-effect="milady"][data-miladymaxxer-fade="both"]::before,
    [data-miladymaxxer-effect="milady"][data-miladymaxxer-fade="both"]::after {
      border-radius: 0 !important;
    }

    [data-miladymaxxer-effect="milady"][data-miladymaxxer-fade="both"] {
      margin-top: 3px !important;
      margin-bottom: 3px !important;
    }

    [data-miladymaxxer-effect="milady"][data-miladymaxxer-fade="both"]::before,
    [data-miladymaxxer-effect="milady"][data-miladymaxxer-fade="both"]::after {
      -webkit-mask-image: linear-gradient(to bottom, transparent 0%, black 5%, black 95%, transparent 100%) !important;
      mask-image: linear-gradient(to bottom, transparent 0%, black 5%, black 95%, transparent 100%) !important;
    }

    /* Fade bottom edge \u2014 square bottom corners */
    [data-miladymaxxer-effect="milady"][data-miladymaxxer-fade="bottom"],
    [data-miladymaxxer-effect="milady"][data-miladymaxxer-fade="bottom"]::before,
    [data-miladymaxxer-effect="milady"][data-miladymaxxer-fade="bottom"]::after {
      border-bottom-left-radius: 0 !important;
      border-bottom-right-radius: 0 !important;
    }

    [data-miladymaxxer-effect="milady"][data-miladymaxxer-fade="bottom"] {
      margin-bottom: 3px !important;
    }

    [data-miladymaxxer-effect="milady"][data-miladymaxxer-fade="bottom"]::before,
    [data-miladymaxxer-effect="milady"][data-miladymaxxer-fade="bottom"]::after {
      -webkit-mask-image: linear-gradient(to bottom, black 95%, transparent 100%) !important;
      mask-image: linear-gradient(to bottom, black 95%, transparent 100%) !important;
    }


    /* Hover: remove fade, restore rounded corners */
    [data-miladymaxxer-effect="milady"][data-miladymaxxer-fade]:hover,
    [data-miladymaxxer-effect="milady"][data-miladymaxxer-fade]:hover::before,
    [data-miladymaxxer-effect="milady"][data-miladymaxxer-fade]:hover::after {
      border-radius: 12px !important;
      -webkit-mask-image: none !important;
      mask-image: none !important;
    }

    [data-miladymaxxer-effect="milady"][data-miladymaxxer-fade]:hover {
      outline-color: rgba(212, 175, 55, 0.4) !important;
    }

    /* Reset styling for quoted tweets inside milady posts - give them opaque background */
    [data-miladymaxxer-effect="milady"] [data-testid="quoteTweet"] {
      background: rgb(247, 249, 249) !important;
      border: 1px solid rgb(207, 217, 222) !important;
      border-radius: 16px !important;
      box-shadow: none !important;
      position: relative !important;
      z-index: 3 !important;
      isolation: isolate !important;
    }

    /* Dark mode quote tweets */
    html[style*="background-color: rgb(0, 0, 0)"] [data-miladymaxxer-effect="milady"] [data-testid="quoteTweet"],
    body[style*="background-color: rgb(0, 0, 0)"] [data-miladymaxxer-effect="milady"] [data-testid="quoteTweet"] {
      background: rgb(22, 24, 28) !important;
      border-color: rgb(51, 54, 57) !important;
    }

    /* ===== MILADY QUOTE TWEETS - Gold styling when a milady is quoted ===== */
    [data-miladymaxxer-quote="milady"] {
      background: linear-gradient(180deg, rgba(255, 240, 190, 0.95) 0%, rgba(255, 250, 235, 0.95) 100%) !important;
      border: 1.5px solid rgba(212, 175, 55, 0.5) !important;
      border-radius: 16px !important;
      box-shadow:
        0 2px 8px rgba(184, 134, 11, 0.15),
        inset 0 1px 0 rgba(255, 255, 255, 0.6) !important;
      position: relative !important;
      overflow: hidden !important;
    }

    /* Gold sheen on milady quote */
    [data-miladymaxxer-quote="milady"]::before {
      content: "" !important;
      position: absolute !important;
      inset: 0 !important;
      background: linear-gradient(
        135deg,
        rgba(255, 248, 220, 0.4) 0%,
        transparent 50%,
        rgba(255, 248, 220, 0.2) 100%
      ) !important;
      pointer-events: none !important;
      z-index: 1 !important;
    }

    /* Dark mode milady quote tweets */
    html[style*="background-color: rgb(0, 0, 0)"] [data-miladymaxxer-quote="milady"],
    body[style*="background-color: rgb(0, 0, 0)"] [data-miladymaxxer-quote="milady"] {
      background: rgb(24, 20, 9) !important;
      border-color: rgba(150, 120, 42, 0.3) !important;
      box-shadow:
        0 2px 8px rgba(130, 105, 35, 0.08),
        inset 0 1px 0 rgba(180, 145, 55, 0.08) !important;
    }

    /* ===== NON-MILADY QUOTE TWEETS - Neutral styling, no gold ===== */
    [data-miladymaxxer-quote="other"] {
      background: rgb(247, 249, 249) !important;
      border: 1px solid rgb(207, 217, 222) !important;
      border-radius: 16px !important;
      box-shadow: none !important;
      position: relative !important;
      z-index: 3 !important;
      isolation: isolate !important;
    }

    /* Dark mode non-milady quote tweets */
    html[style*="background-color: rgb(0, 0, 0)"] [data-miladymaxxer-quote="other"],
    body[style*="background-color: rgb(0, 0, 0)"] [data-miladymaxxer-quote="other"] {
      background: rgb(22, 24, 28) !important;
      border-color: rgb(51, 54, 57) !important;
    }

    /* Card wrappers inside milady posts */
    [data-miladymaxxer-effect="milady"] [data-testid="card.wrapper"] {
      position: relative !important;
      z-index: 3 !important;
    }

    /* Content sits above the overlays; pull inward to compensate for side margins */
    [data-miladymaxxer-effect="milady"] > * {
      position: relative !important;
      z-index: 5 !important;
      margin-left: -6px !important;
      margin-right: -6px !important;
    }

    /* Gold metallic sheen overlay - behind content */
    [data-miladymaxxer-effect="milady"]::before {
      content: "" !important;
      position: absolute !important;
      inset: 0 !important;
      border-radius: 12px !important;
      background:
        linear-gradient(
          135deg,
          rgba(255, 215, 0, 0.15) 0%,
          rgba(212, 175, 55, 0.05) 20%,
          rgba(255, 255, 255, 0) 45%,
          rgba(212, 175, 55, 0.03) 70%,
          rgba(255, 215, 0, 0.12) 100%
        ) !important;
      pointer-events: none !important;
      z-index: 1 !important;
    }

    /* Shimmer effect overlay - behind content */
    [data-miladymaxxer-effect="milady"]::after {
      content: "" !important;
      position: absolute !important;
      inset: 0 !important;
      border-radius: 12px !important;
      background: linear-gradient(
        90deg,
        rgba(255, 255, 255, 0) 0%,
        rgba(255, 215, 0, 0.08) 25%,
        rgba(255, 255, 255, 0.15) 50%,
        rgba(255, 215, 0, 0.08) 75%,
        rgba(255, 255, 255, 0) 100%
      ) !important;
      background-size: 200% 100% !important;
      animation: milady-shimmer 6s ease-in-out infinite !important;
      pointer-events: none !important;
      z-index: 1 !important;
    }

    /* Light mode - gold sheen */
    html[style*="background-color: rgb(255, 255, 255)"] [data-miladymaxxer-effect="milady"]::before,
    body[style*="background-color: rgb(255, 255, 255)"] [data-miladymaxxer-effect="milady"]::before {
      background:
        linear-gradient(
          135deg,
          rgba(212, 175, 55, 0.12) 0%,
          rgba(255, 223, 100, 0.2) 15%,
          rgba(255, 255, 255, 0) 40%,
          rgba(212, 175, 55, 0.05) 65%,
          rgba(255, 215, 0, 0.15) 85%,
          rgba(184, 134, 11, 0.08) 100%
        ) !important;
    }

    /* Light mode - very subtle gold tint */
    [data-miladymaxxer-effect="milady"] {
      background: linear-gradient(180deg, rgba(255, 254, 248, 1) 0%, rgba(255, 255, 255, 1) 100%) !important;
    }

    /* Dark mode fallback */
    @media (prefers-color-scheme: dark) {
      [data-miladymaxxer-effect="milady"] {
        background: linear-gradient(180deg, rgb(32, 26, 14) 0%, rgb(24, 20, 10) 100%) !important;
        outline-color: rgba(160, 135, 50, 0.4) !important;
        box-shadow:
          0 2px 8px rgba(0, 0, 0, 0.4),
          0 4px 16px rgba(120, 100, 30, 0.08),
          inset 0 1px 0 rgba(160, 135, 50, 0.08) !important;
      }

      [data-miladymaxxer-effect="milady"][data-miladymaxxer-uncaught="true"] {
        background: linear-gradient(180deg, rgb(24, 26, 36) 0%, rgb(17, 19, 27) 100%) !important;
        outline-color: rgba(110, 115, 140, 0.3) !important;
        box-shadow:
          0 4px 14px rgba(110, 115, 140, 0.06),
          inset 0 1px 0 rgba(150, 155, 175, 0.1) !important;
      }
    }

    /* Twitter Light mode - subtle gold (base unliked) */
    html[style*="background-color: rgb(255, 255, 255)"] [data-miladymaxxer-effect="milady"],
    body[style*="background-color: rgb(255, 255, 255)"] [data-miladymaxxer-effect="milady"] {
      background: linear-gradient(180deg, rgba(255, 253, 244, 1) 0%, rgba(255, 255, 252, 1) 100%) !important;
      outline-color: rgba(212, 175, 55, 0.2) !important;
      box-shadow:
        0 2px 4px rgba(184, 134, 11, 0.05),
        0 4px 12px rgba(212, 175, 55, 0.08),
        inset 0 1px 0 rgba(255, 223, 100, 0.2) !important;
    }

    [data-miladymaxxer-effect="milady"][data-post-reading-active="true"][data-post-reading-active-background="true"] {
      outline-color: rgba(199, 102, 147, 0.55) !important;
      background:
        linear-gradient(90deg, rgba(199, 102, 147, 0.11), rgba(199, 102, 147, 0) 38%),
        linear-gradient(180deg, rgba(255, 253, 244, 1) 0%, rgba(255, 255, 252, 1) 100%) !important;
      box-shadow:
        inset 4px 0 0 rgba(199, 102, 147, 0.85),
        0 2px 6px rgba(184, 134, 11, 0.12),
        0 6px 20px rgba(212, 175, 55, 0.18),
        0 0 0 1px rgba(199, 102, 147, 0.18),
        inset 0 1px 0 rgba(255, 223, 100, 0.2) !important;
    }


    /* Twitter Dark mode (black) - gold card (base: distinctly warm) */
    html[style*="background-color: rgb(0, 0, 0)"] [data-miladymaxxer-effect="milady"],
    body[style*="background-color: rgb(0, 0, 0)"] [data-miladymaxxer-effect="milady"] {
      background: linear-gradient(180deg, rgb(32, 26, 14) 0%, rgb(24, 20, 10) 100%) !important;
      outline-color: rgba(160, 135, 50, 0.4) !important;
      box-shadow:
        0 2px 8px rgba(0, 0, 0, 0.4),
        0 4px 16px rgba(120, 100, 30, 0.08),
        inset 0 1px 0 rgba(160, 135, 50, 0.08) !important;
    }

    html[style*="background-color: rgb(0, 0, 0)"] [data-miladymaxxer-effect="milady"][data-post-reading-active="true"][data-post-reading-active-background="true"],
    body[style*="background-color: rgb(0, 0, 0)"] [data-miladymaxxer-effect="milady"][data-post-reading-active="true"][data-post-reading-active-background="true"] {
      background:
        linear-gradient(90deg, rgba(220, 133, 174, 0.13), rgba(220, 133, 174, 0) 38%),
        linear-gradient(180deg, rgb(32, 26, 14) 0%, rgb(24, 20, 10) 100%) !important;
      box-shadow:
        inset 4px 0 0 rgba(220, 133, 174, 0.78),
        0 2px 8px rgba(0, 0, 0, 0.4),
        0 4px 16px rgba(120, 100, 30, 0.08),
        0 0 0 1px rgba(220, 133, 174, 0.16),
        inset 0 1px 0 rgba(160, 135, 50, 0.08) !important;
    }


    /* Dark mode gold sheen \u2014 barely there */
    html[style*="background-color: rgb(0, 0, 0)"] [data-miladymaxxer-effect="milady"]::before,
    body[style*="background-color: rgb(0, 0, 0)"] [data-miladymaxxer-effect="milady"]::before {
      background:
        linear-gradient(
          135deg,
          rgba(160, 140, 55, 0.03) 0%,
          rgba(140, 120, 45, 0.015) 25%,
          rgba(255, 255, 255, 0) 50%,
          rgba(140, 120, 45, 0.015) 75%,
          rgba(160, 140, 55, 0.02) 100%
        ) !important;
    }

    /* Dark mode shimmer \u2014 barely there */
    html[style*="background-color: rgb(0, 0, 0)"] [data-miladymaxxer-effect="milady"]::after,
    body[style*="background-color: rgb(0, 0, 0)"] [data-miladymaxxer-effect="milady"]::after {
      background: linear-gradient(
        90deg,
        rgba(255, 255, 255, 0) 0%,
        rgba(160, 140, 55, 0.02) 25%,
        rgba(180, 160, 100, 0.03) 50%,
        rgba(160, 140, 55, 0.02) 75%,
        rgba(255, 255, 255, 0) 100%
      ) !important;
    }

    /* HDR effect on Milady avatars */
    [data-miladymaxxer-effect="milady"] [data-testid="Tweet-User-Avatar"] img,
    [data-miladymaxxer-effect="milady"] img[src*="profile_images"] {
      filter:
        contrast(1.08)
        saturate(1.25)
        brightness(1.05) !important;
      image-rendering: high-quality !important;
    }

    /* Gold glow behind the avatar */
    [data-miladymaxxer-effect="milady"] [data-testid="Tweet-User-Avatar"] {
      filter: drop-shadow(0 0 6px rgba(212, 175, 55, 0.3)) !important;
    }

    /* Subtle gold glow in dark modes */
    @media (prefers-color-scheme: dark) {
      [data-miladymaxxer-effect="milady"] [data-testid="Tweet-User-Avatar"] {
        filter: drop-shadow(0 0 6px rgba(212, 175, 55, 0.2)) !important;
      }
    }

    html[style*="background-color: rgb(0, 0, 0)"] [data-miladymaxxer-effect="milady"] [data-testid="Tweet-User-Avatar"],
    body[style*="background-color: rgb(0, 0, 0)"] [data-miladymaxxer-effect="milady"] [data-testid="Tweet-User-Avatar"] {
      filter: drop-shadow(0 0 6px rgba(212, 175, 55, 0.2)) !important;
    }

    [data-miladymaxxer-effect="debug-match"] {
      position: relative !important;
    }

    [data-miladymaxxer-effect="debug-miss"] {
      position: relative !important;
    }

    [data-miladymaxxer-effect="debug-match"]::after,
    [data-miladymaxxer-effect="debug-miss"]::after {
      content: "";
      position: absolute;
      inset: 0;
      border: 2px solid transparent;
      border-radius: 0 !important;
      pointer-events: none;
      z-index: 2147483647;
    }

    [data-miladymaxxer-effect="debug-match"]::before,
    [data-miladymaxxer-effect="debug-miss"]::before {
      content: attr(data-miladymaxxer-debug);
      position: absolute;
      top: 6px;
      right: 6px;
      z-index: 2147483647;
      padding: 2px 6px;
      background: rgba(15, 20, 25, 0.92);
      color: rgb(255, 255, 255);
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace;
      font-size: 11px;
      font-weight: 600;
      line-height: 1.4;
      pointer-events: none;
      border-radius: 0;
    }

    [data-miladymaxxer-effect="debug-match"]::after {
      border-color: rgba(46, 204, 113, 0.85);
    }

    [data-miladymaxxer-effect="debug-miss"]::after {
      border-color: rgba(231, 76, 60, 0.75);
    }

    .miladymaxxer-placeholder {
      display: flex;
      align-items: center;
      gap: 12px;
      box-sizing: border-box;
      min-height: 52px;
      padding: 12px 16px;
      margin: 0;
      border-bottom: 1px solid rgb(239, 243, 244);
      background: rgb(255, 255, 255);
      color: rgb(83, 100, 113);
      font-family: TwitterChirp, -apple-system, system-ui, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      font-size: 15px;
      font-weight: 400;
      line-height: 20px;
    }

    .miladymaxxer-placeholder button {
      border: 0;
      padding: 0;
      background: transparent;
      color: rgb(29, 155, 240);
      font: inherit;
      cursor: pointer;
    }

    .miladymaxxer-placeholder button:hover {
      text-decoration: underline;
    }

    /* ===== RESKIN PROFILE OVERRIDES ===== */
    html[data-milxdy-reskin-profile="min"] [data-miladymaxxer-effect="milady"] {
      margin: 0 !important;
      border-radius: 0 !important;
      outline: 0 !important;
      border-left: 3px solid rgba(47, 77, 12, 0.72) !important;
      background: transparent !important;
      box-shadow: none !important;
      transform: none !important;
    }

    html[data-milxdy-reskin-profile="min"] [data-miladymaxxer-effect="milady"]:hover {
      transform: none !important;
      box-shadow: none !important;
    }

    html[data-milxdy-reskin-profile="min"] [data-miladymaxxer-effect="milady"]::before,
    html[data-milxdy-reskin-profile="min"] [data-miladymaxxer-effect="milady"]::after,
    html[data-milxdy-reskin-profile="min"] [data-miladymaxxer-quote="milady"]::before,
    html[data-milxdy-reskin-profile="min"] [data-miladymaxxer-effect="milady-dm"] [data-testid^="message-text-"]::before {
      display: none !important;
      animation: none !important;
    }

    html[data-milxdy-reskin-profile="min"] [data-miladymaxxer-effect="milady"] > * {
      margin-left: 0 !important;
      margin-right: 0 !important;
    }

    html[data-milxdy-reskin-profile="min"] [data-miladymaxxer-effect="milady"] [data-testid="Tweet-User-Avatar"],
    html[data-milxdy-reskin-profile="min"] [data-miladymaxxer-effect="milady"] [data-testid="Tweet-User-Avatar"] img,
    html[data-milxdy-reskin-profile="min"] [data-miladymaxxer-effect="milady"] img[src*="profile_images"] {
      filter: none !important;
    }

    html[data-milxdy-reskin-profile="min"] [data-miladymaxxer-effect="milady"][data-miladymaxxer-uncaught="true"],
    html[data-milxdy-reskin-profile="min"] [data-miladymaxxer-effect="milady"][data-miladymaxxer-mint="true"],
    html[data-milxdy-reskin-profile="min"] [data-miladymaxxer-effect="milady"][data-miladymaxxer-diamond="true"],
    html[data-milxdy-reskin-profile="min"] [data-miladymaxxer-effect="milady"][data-miladymaxxer-liked="true"] {
      background: transparent !important;
      box-shadow: none !important;
    }

    html[data-milxdy-reskin-profile="min"] [data-miladymaxxer-effect="milady"][data-miladymaxxer-uncaught="true"] {
      border-left-color: rgba(160, 160, 170, 0.82) !important;
    }

    html[data-milxdy-reskin-profile="min"] [data-miladymaxxer-effect="milady"][data-miladymaxxer-mint="true"] {
      border-left-color: rgba(47, 77, 12, 0.82) !important;
    }

    html[data-milxdy-reskin-profile="min"] [data-miladymaxxer-effect="milady"][data-miladymaxxer-diamond="true"] {
      border-left-color: rgba(112, 175, 189, 0.9) !important;
    }

    html[data-milxdy-reskin-profile="min"] [data-miladymaxxer-quote="milady"] {
      background: transparent !important;
      border-color: rgba(212, 175, 55, 0.42) !important;
      box-shadow: none !important;
    }

    html[data-milxdy-reskin-profile="moderate"] [data-miladymaxxer-effect="milady"]::after {
      animation: none !important;
      opacity: 0.72 !important;
    }

    html[data-milxdy-reskin-profile="moderate"] [data-miladymaxxer-effect="milady"] [data-testid="Tweet-User-Avatar"] img,
    html[data-milxdy-reskin-profile="moderate"] [data-miladymaxxer-effect="milady"] img[src*="profile_images"] {
      filter: saturate(1.12) contrast(1.04) !important;
    }

    html[data-milxdy-reskin-profile="max"] [data-miladymaxxer-effect="milady"] {
      border: 0 !important;
      border-left: 3px solid rgba(184, 134, 11, 0.42) !important;
      border-bottom: 1px solid rgba(212, 175, 55, 0.28) !important;
      border-radius: 0 !important;
      margin: 0 !important;
      background:
        linear-gradient(180deg, rgba(255, 255, 255, 0.72), rgba(255, 255, 255, 0) 38px),
        linear-gradient(180deg, rgba(255, 253, 244, 1), rgba(255, 255, 252, 1)) !important;
      box-shadow:
        inset 3px 0 0 rgba(242, 188, 33, 0.2),
        inset 0 1px 0 rgba(255, 255, 255, 0.5) !important;
      outline: 0 !important;
    }

    html[data-milxdy-reskin-profile="max"] [data-miladymaxxer-effect="milady"]::before {
      opacity: 1 !important;
    }

    html[data-milxdy-reskin-profile="max"] [data-miladymaxxer-effect="milady"]::after {
      animation-duration: 4.8s !important;
      opacity: 1 !important;
    }

    html[data-milxdy-reskin-profile="max"][data-milxdy-visual-maxxer-shimmer="false"] [data-miladymaxxer-effect="milady"]::after {
      animation: none !important;
      opacity: 0.28 !important;
    }

    html[data-milxdy-reskin-profile="max"][data-milxdy-x-theme="dark"] [data-miladymaxxer-effect="milady"],
    html[data-milxdy-reskin-profile="max"][data-milxdy-x-theme="dim"] [data-miladymaxxer-effect="milady"],
    html[data-milxdy-reskin-profile="max"][style*="background-color: rgb(0, 0, 0)"] [data-miladymaxxer-effect="milady"],
    html[data-milxdy-reskin-profile="max"][style*="background-color: rgb(22, 24, 28)"] [data-miladymaxxer-effect="milady"] {
      background:
        linear-gradient(180deg, rgba(255, 255, 255, 0.025), rgba(255, 255, 255, 0) 24px),
        linear-gradient(180deg, rgb(32, 26, 14), rgb(24, 20, 10)) !important;
      box-shadow:
        inset 3px 0 0 rgba(242, 188, 33, 0.18),
        inset 0 1px 0 rgba(255, 255, 255, 0.045) !important;
    }

    html[data-milxdy-reskin-profile="max"][data-milxdy-x-theme="dark"] [data-miladymaxxer-effect="milady"][data-miladymaxxer-uncaught="true"],
    html[data-milxdy-reskin-profile="max"][data-milxdy-x-theme="dim"] [data-miladymaxxer-effect="milady"][data-miladymaxxer-uncaught="true"],
    html[data-milxdy-reskin-profile="max"][style*="background-color: rgb(0, 0, 0)"] [data-miladymaxxer-effect="milady"][data-miladymaxxer-uncaught="true"],
    html[data-milxdy-reskin-profile="max"][style*="background-color: rgb(22, 24, 28)"] [data-miladymaxxer-effect="milady"][data-miladymaxxer-uncaught="true"] {
      background:
        linear-gradient(180deg, rgba(255, 255, 255, 0.022), rgba(255, 255, 255, 0) 24px),
        linear-gradient(180deg, rgb(24, 26, 36), rgb(17, 19, 27)) !important;
    }

    html[data-milxdy-reskin-profile="max"][data-milxdy-x-theme="dark"] [data-miladymaxxer-effect="milady"]::before,
    html[data-milxdy-reskin-profile="max"][data-milxdy-x-theme="dim"] [data-miladymaxxer-effect="milady"]::before,
    html[data-milxdy-reskin-profile="max"][style*="background-color: rgb(0, 0, 0)"] [data-miladymaxxer-effect="milady"]::before,
    html[data-milxdy-reskin-profile="max"][style*="background-color: rgb(22, 24, 28)"] [data-miladymaxxer-effect="milady"]::before {
      background:
        linear-gradient(
          135deg,
          rgba(160, 140, 55, 0.025) 0%,
          rgba(140, 120, 45, 0.012) 25%,
          rgba(255, 255, 255, 0) 50%,
          rgba(140, 120, 45, 0.012) 75%,
          rgba(160, 140, 55, 0.018) 100%
        ) !important;
    }

    html[data-milxdy-reskin-profile="max"][data-milxdy-x-theme="dark"] [data-miladymaxxer-effect="milady"]::after,
    html[data-milxdy-reskin-profile="max"][data-milxdy-x-theme="dim"] [data-miladymaxxer-effect="milady"]::after,
    html[data-milxdy-reskin-profile="max"][style*="background-color: rgb(0, 0, 0)"] [data-miladymaxxer-effect="milady"]::after,
    html[data-milxdy-reskin-profile="max"][style*="background-color: rgb(22, 24, 28)"] [data-miladymaxxer-effect="milady"]::after {
      background: linear-gradient(
        90deg,
        rgba(255, 255, 255, 0) 0%,
        rgba(160, 140, 55, 0.012) 25%,
        rgba(180, 160, 100, 0.018) 50%,
        rgba(160, 140, 55, 0.012) 75%,
        rgba(255, 255, 255, 0) 100%
      ) !important;
      animation: none !important;
      opacity: 0.14 !important;
    }

    html[data-milxdy-reskin-profile="max"][data-milxdy-visual-maxxer-intensity="subtle"] [data-miladymaxxer-effect="milady"] {
      background: transparent !important;
      box-shadow: none !important;
      border-left-width: 2px !important;
    }

    html[data-milxdy-reskin-profile="max"][data-milxdy-visual-maxxer-intensity="subtle"] [data-miladymaxxer-effect="milady"]::before,
    html[data-milxdy-reskin-profile="max"][data-milxdy-visual-maxxer-intensity="subtle"] [data-miladymaxxer-effect="milady"]::after {
      opacity: 0.16 !important;
      animation: none !important;
    }

    html[data-milxdy-reskin-profile="max"][data-milxdy-visual-maxxer-intensity="card"] [data-miladymaxxer-effect="milady"] {
      border: 1px solid rgba(212, 175, 55, 0.48) !important;
      border-right: 3px solid rgba(184, 134, 11, 0.55) !important;
      border-bottom: 4px solid rgba(184, 134, 11, 0.55) !important;
      margin: 7px 8px 10px !important;
      box-shadow:
        inset 2px 2px 1px rgba(255, 255, 255, 0.62),
        0 6px 2px rgba(47, 77, 12, 0.16),
        0 10px 26px rgba(212, 175, 55, 0.22) !important;
    }

    html[data-milxdy-performance-mode="fast"][data-milxdy-reskin-profile="max"] [data-miladymaxxer-effect="milady"],
    html[data-milxdy-performance-mode="balanced"][data-milxdy-reskin-profile="max"] [data-miladymaxxer-effect="milady"] {
      border: 0 !important;
      margin: 0 !important;
      outline: 0 !important;
      transform: none !important;
      box-shadow:
        inset 3px 0 0 rgba(242, 188, 33, 0.28),
        inset 0 -1px 0 rgba(212, 175, 55, 0.22) !important;
    }

    html[data-milxdy-performance-mode="fast"][data-milxdy-reskin-profile="max"] [data-miladymaxxer-effect="milady"]::before,
    html[data-milxdy-performance-mode="fast"][data-milxdy-reskin-profile="max"] [data-miladymaxxer-effect="milady"]::after,
    html[data-milxdy-performance-mode="balanced"][data-milxdy-reskin-profile="max"] [data-miladymaxxer-effect="milady"]::before,
    html[data-milxdy-performance-mode="balanced"][data-milxdy-reskin-profile="max"] [data-miladymaxxer-effect="milady"]::after {
      animation: none !important;
      pointer-events: none !important;
    }

    html[data-milxdy-reskin-profile="max"][data-milxdy-visual-maxxer-separators="none"] [data-miladymaxxer-effect="milady"] {
      border-bottom-color: transparent !important;
    }

    html[data-milxdy-reskin-profile="max"][data-milxdy-visual-maxxer-separators="beveled"] [data-miladymaxxer-effect="milady"] {
      border-right: 2px solid rgba(184, 134, 11, 0.35) !important;
      border-bottom: 2px solid rgba(184, 134, 11, 0.35) !important;
    }

    html[data-milxdy-performance-mode="fast"][data-milxdy-reskin-profile="max"] [data-miladymaxxer-effect="milady"],
    html[data-milxdy-performance-mode="balanced"][data-milxdy-reskin-profile="max"] [data-miladymaxxer-effect="milady"] {
      border: 0 !important;
      margin: 0 !important;
    }

    html[data-milxdy-reskin-profile="max"] [data-miladymaxxer-effect="milady"][data-miladymaxxer-uncaught="true"] {
      border-left-color: rgba(130, 130, 140, 0.6) !important;
      border-bottom-color: rgba(161, 161, 161, 0.26) !important;
    }

    html[data-milxdy-reskin-profile="max"] [data-miladymaxxer-effect="milady"][data-miladymaxxer-mint="true"] {
      border-left-color: rgba(47, 77, 12, 0.62) !important;
      border-bottom-color: rgba(47, 77, 12, 0.22) !important;
    }

    html[data-milxdy-reskin-profile="max"] [data-miladymaxxer-effect="milady"][data-miladymaxxer-diamond="true"] {
      border-left-color: rgba(112, 175, 189, 0.72) !important;
      border-bottom-color: rgba(112, 175, 189, 0.26) !important;
    }

    html[data-milxdy-reskin-profile="max"] [data-miladymaxxer-profile="milady"] a[href*="/photo"] img {
      border: 2px solid rgba(242, 188, 33, 0.82) !important;
      border-right-width: 4px !important;
      border-bottom-width: 4px !important;
      border-radius: 7px !important;
    }

    html[data-milxdy-reskin-profile="max"] .miladymaxxer-placeholder {
      border: 1px solid rgba(47, 77, 12, 0.32) !important;
      background: linear-gradient(180deg, #f4ffee, #ffffff) !important;
      color: #2f4d0c !important;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace !important;
    }

    html[data-milxdy-reskin-profile="max"] [data-miladymaxxer-effect="milady"]::before,
    html[data-milxdy-reskin-profile="max"] [data-miladymaxxer-effect="milady"]::after,
    html[data-milxdy-reskin-profile="max"] [data-miladymaxxer-quote="milady"],
    html[data-milxdy-reskin-profile="max"] [data-miladymaxxer-quote="milady"]::before,
    html[data-milxdy-reskin-profile="max"] [data-miladymaxxer-quote="other"],
    html[data-milxdy-reskin-profile="max"] [data-miladymaxxer-effect="milady"] [data-testid="quoteTweet"],
    html[data-milxdy-reskin-profile="max"] [data-miladymaxxer-effect="milady"] [data-testid="tweetPhoto"],
    html[data-milxdy-reskin-profile="max"] [data-miladymaxxer-effect="milady"] [data-testid="videoPlayer"],
    html[data-milxdy-reskin-profile="max"] [data-miladymaxxer-effect="milady"] [data-testid="card.wrapper"] {
      border-radius: 0 !important;
    }

    html[data-milxdy-reskin-profile="max"] [data-miladymaxxer-effect="milady"] [data-testid="tweetPhoto"] + [data-testid="quoteTweet"],
    html[data-milxdy-reskin-profile="max"] [data-miladymaxxer-effect="milady"] [data-testid="videoPlayer"] + [data-testid="quoteTweet"],
    html[data-milxdy-reskin-profile="max"] [data-miladymaxxer-effect="milady"] [data-testid="card.wrapper"] + [data-testid="quoteTweet"],
    html[data-milxdy-reskin-profile="max"] [data-miladymaxxer-effect="milady"] [data-testid="quoteTweet"] {
      margin-top: 0 !important;
    }

    html[data-milxdy-reskin-profile="max"] [data-miladymaxxer-effect="milady"] [data-testid="Tweet-User-Avatar"],
    html[data-milxdy-reskin-profile="max"] [data-miladymaxxer-effect="milady"] [data-testid="Tweet-User-Avatar"] *,
    html[data-milxdy-reskin-profile="max"] [data-miladymaxxer-effect="milady"] img[src*="profile_images"] {
      border-radius: 7px !important;
    }

    html:not([data-milxdy-reskin-profile="max"]) article[data-miladymaxxer-effect="milady"] {
      margin: 0 !important;
      border: 0 !important;
      border-radius: 0 !important;
      outline: 0 !important;
      outline-offset: 0 !important;
      background: transparent !important;
      box-shadow: none !important;
      filter: none !important;
      transform: none !important;
      overflow: visible !important;
    }

    html:not([data-milxdy-reskin-profile="max"]) article[data-miladymaxxer-effect="milady"]:hover {
      transform: none !important;
      box-shadow: none !important;
    }

    html:not([data-milxdy-reskin-profile="max"]) article[data-miladymaxxer-effect="milady"]::before,
    html:not([data-milxdy-reskin-profile="max"]) article[data-miladymaxxer-effect="milady"]::after,
    html:not([data-milxdy-reskin-profile="max"]) article [data-miladymaxxer-quote]::before,
    html:not([data-milxdy-reskin-profile="max"]) article [data-miladymaxxer-quote]::after {
      content: none !important;
      display: none !important;
      animation: none !important;
      background: transparent !important;
      border: 0 !important;
      box-shadow: none !important;
    }

    html:not([data-milxdy-reskin-profile="max"]) article [data-miladymaxxer-quote],
    html:not([data-milxdy-reskin-profile="max"]) article[data-miladymaxxer-effect="milady"] [data-testid="quoteTweet"],
    html:not([data-milxdy-reskin-profile="max"]) article[data-miladymaxxer-effect="milady"] [data-testid="tweetPhoto"],
    html:not([data-milxdy-reskin-profile="max"]) article[data-miladymaxxer-effect="milady"] [data-testid="videoPlayer"],
    html:not([data-milxdy-reskin-profile="max"]) article[data-miladymaxxer-effect="milady"] [data-testid="card.wrapper"] {
      border-color: inherit !important;
      border-radius: inherit !important;
      background: transparent !important;
      box-shadow: none !important;
      filter: none !important;
    }

    html:not([data-milxdy-reskin-profile="max"]) article[data-miladymaxxer-effect="milady"] [data-testid="Tweet-User-Avatar"],
    html:not([data-milxdy-reskin-profile="max"]) article[data-miladymaxxer-effect="milady"] [data-testid="Tweet-User-Avatar"] *,
    html:not([data-milxdy-reskin-profile="max"]) article[data-miladymaxxer-effect="milady"] img[src*="profile_images"] {
      filter: none !important;
    }

    html:not([data-milxdy-reskin-profile="max"]) article[data-miladymaxxer-effect="milady"] [data-testid="like"] svg,
    html:not([data-milxdy-reskin-profile="max"]) article[data-miladymaxxer-effect="milady"] [data-testid="like"] span {
      color: inherit !important;
      transform: none !important;
    }

    html:not([data-milxdy-reskin-profile="max"]) article[data-miladymaxxer-effect="milady"] [data-testid="downvote"],
    html:not([data-milxdy-reskin-profile="max"]) article[data-miladymaxxer-effect="milady"] [data-testid="dislike"],
    html:not([data-milxdy-reskin-profile="max"]) article[data-miladymaxxer-effect="milady"] [aria-label*="Downvote"],
    html:not([data-milxdy-reskin-profile="max"]) article[data-miladymaxxer-effect="milady"] [aria-label*="downvote"],
    html:not([data-milxdy-reskin-profile="max"]) article[data-miladymaxxer-effect="milady"] [aria-label*="Dislike"],
    html:not([data-milxdy-reskin-profile="max"]) article[data-miladymaxxer-effect="milady"] [aria-label*="dislike"] {
      display: revert !important;
    }

    @media (prefers-reduced-motion: reduce) {
      [data-miladymaxxer-effect="milady"]::after,
      [data-miladymaxxer-catch-anim],
      .miladymaxxer-level-flash {
        animation: none !important;
      }
    }
  `;
  document.head.append(style);
}

// src/shared/performanceDiagnostics.ts
var FLUSH_DELAY_MS = 1500;
var metrics = /* @__PURE__ */ new Map();
var flushTimer = null;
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
  scheduleFlush();
}
function scheduleFlush() {
  if (flushTimer !== null) return;
  flushTimer = window.setTimeout(async () => {
    flushTimer = null;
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
var STYLE_ID2 = "milxdy-overlay-dock-style";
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
    injectStyles2();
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
function injectStyles2() {
  if (document.getElementById(STYLE_ID2)) return;
  const style = document.createElement("style");
  style.id = STYLE_ID2;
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

// src/shared/overlayPanelBase.ts
var activePointerCleanup = null;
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

// src/features/miladymaxxer/content.ts
var VISIBILITY_ROOT_MARGIN = 900;
var IDLE_PROCESS_TIMEOUT_MS = 1500;
var MAX_SURFACES_PER_IDLE = 3;
var MAXXER_PANEL_ID = "milxdy-miladymaxxer-panel";
var RESKIN_PROFILE_KEY = "milxdy.settings.reskinProfile";
var VISUAL_THEME_KEY = "milxdy.settings.visualTheme";
var MAXXER_PANEL_MIN_WIDTH = 320;
var MAXXER_PANEL_MIN_HEIGHT = 260;
var processed = /* @__PURE__ */ new WeakMap();
var processedNotifications = /* @__PURE__ */ new WeakMap();
var remiStatsBeetleCache = /* @__PURE__ */ new Map();
var settings2 = DEFAULT_SETTINGS;
var scanScheduled = false;
var stats = null;
var matchedAccounts = null;
var collectedAvatars = null;
var playerStats = DEFAULT_PLAYER_STATS;
var accountScope = null;
var maxxerAppFrame = null;
var maxxerPanelRoot = null;
var maxxerPanelSide = "left";
var maxxerPanelX = 104;
var maxxerPanelTop = 16;
var maxxerPanelWidth = 380;
var maxxerPanelHeight = 640;
var maxxerPanelLayoutReady = false;
var maxxerPanelSort = "level";
var maxxerPanelSearch = "";
var localStateWriteScheduled = false;
var playerStatsWriteScheduled = false;
var selfHandle = null;
var maxxerMutatedElements = /* @__PURE__ */ new Set();
var maxxerElementsByHandle = /* @__PURE__ */ new Map();
var queuedElements = /* @__PURE__ */ new WeakSet();
var deferredVisibleWork = /* @__PURE__ */ new WeakMap();
var idleWorkQueue = [];
var idleDrainScheduled = false;
var idleDrainPausedForVisibility = false;
var cancelIdleDrain = null;
var visibilityObserver = null;
var booted = false;
var runtimeScheduleScan = () => void 0;
var recoveryTimers = /* @__PURE__ */ new Set();
var cancelScheduledScan = null;
var cancelVisualRefresh = null;
var visualRefreshScheduled = false;
var addRuntimeDisposable = () => void 0;
var lifecycleSignal = null;
var runtimeSendMessage = (message) => safeRuntimeMessage(message);
var runtimeScheduler = createFallbackRuntimeScheduler({
  idleTimeoutMs: IDLE_PROCESS_TIMEOUT_MS,
  timeoutFallbackMs: 120
});
function effectsCtx() {
  return {
    settings: settings2,
    processed,
    onTweetVisible: attachSoundEvents,
    onCatch: markAccountCaught,
    onLevelUp: handleLevelUp,
    onUnlike: handleUnlike,
    onAddToMiladyList: addToMiladyList,
    onRemoveFromMiladyList: removeFromMiladyList,
    isAccountCaught: (handle) => matchedAccounts?.[handle]?.caught === true,
    getAccountPostsLiked: (handle) => matchedAccounts?.[handle]?.postsLiked ?? 0
  };
}
async function boot(context) {
  if (booted) return;
  booted = true;
  runtimeScheduleScan = context?.scheduleScan || runtimeScheduleScan;
  runtimeScheduler = context?.scheduler || runtimeScheduler;
  addRuntimeDisposable = context?.addDisposable || (() => void 0);
  lifecycleSignal = context?.signal || null;
  runtimeSendMessage = context?.sendMessage || ((message) => safeRuntimeMessage(message));
  const bootSignal = lifecycleSignal;
  bootSignal?.addEventListener("abort", disableMaxxerRuntime, { once: true });
  addRuntimeDisposable(() => bootSignal?.removeEventListener("abort", disableMaxxerRuntime));
  injectStyles();
  ensureOverlayAppChromeStyles();
  accountScope = resolveSelfHandle();
  if (accountScope) {
    await migrateLegacyStorageToScope(accountScope);
    void saveActiveAccountScope(accountScope);
  }
  settings2 = await loadSettings();
  await loadAccountState(accountScope);
  if (!lifecycleActive()) return;
  setSoundSettings(settings2);
  prevPlayerLevel = getPlayerLevel(playerStats.totalLikesGiven);
  registerMaxxerDockApp();
  observeRemiNetPokeCredits();
  observeStorage();
  const resizeListener = () => {
    applyMaxxerPanelLayout();
    updatePlayerLevelBadge();
  };
  window.addEventListener("resize", resizeListener, { passive: true });
  addRuntimeDisposable(() => window.removeEventListener("resize", resizeListener));
  const visibilityListener = () => {
    if (!document.hidden && idleDrainPausedForVisibility) {
      idleDrainPausedForVisibility = false;
      scheduleIdleDrain();
    }
  };
  document.addEventListener("visibilitychange", visibilityListener, { passive: true });
  addRuntimeDisposable(() => document.removeEventListener("visibilitychange", visibilityListener));
  runtimeScheduleScan();
  initializeSurfaceSoundRuntime(addRuntimeDisposable);
  attachPostButtonSound(addRuntimeDisposable);
  initializeSoundRuntime(addRuntimeDisposable);
  attachDMSounds(addRuntimeDisposable);
  attachGlobalMediaHoverSounds(addRuntimeDisposable);
  updatePlayerLevelBadge();
  void processProfilePage();
  scheduleRouteRecoveryPasses();
  observeIncomingMessages(addRuntimeDisposable);
}
function scheduleRouteRecoveryPasses() {
  clearRecoveryTimers();
  for (const delayMs of routeRecoveryDelays()) {
    let cancelTimer = null;
    cancelTimer = runtimeScheduler.timeout(() => {
      if (cancelTimer) recoveryTimers.delete(cancelTimer);
      if (!maxxerSurfaceActive() || document.hidden) return;
      updatePlayerLevelBadge();
      void processProfilePage();
      runtimeScheduleScan();
    }, delayMs);
    recoveryTimers.add(cancelTimer);
  }
}
function performanceMode() {
  return document.documentElement.dataset.milxdyPerformanceMode || "balanced";
}
function routeRecoveryDelays() {
  const mode = performanceMode();
  if (mode === "fast") return [];
  if (mode === "balanced") return [700];
  if (mode === "full") return [300, 1200];
  return [250, 1e3, 2500];
}
function maxSurfacesPerIdle() {
  const mode = performanceMode();
  if (mode === "fast") return 1;
  if (mode === "balanced") return 2;
  if (mode === "full") return 4;
  return MAX_SURFACES_PER_IDLE;
}
function visibilityRootMargin() {
  const mode = performanceMode();
  if (mode === "fast") return 180;
  if (mode === "balanced") return 520;
  if (mode === "full") return 900;
  return VISIBILITY_ROOT_MARGIN;
}
function clearRecoveryTimers() {
  for (const cancelTimer of recoveryTimers) cancelTimer();
  recoveryTimers.clear();
}
function clearScheduledScan() {
  cancelScheduledScan?.();
  cancelScheduledScan = null;
  scanScheduled = false;
}
function clearScheduledVisualRefresh() {
  cancelVisualRefresh?.();
  cancelVisualRefresh = null;
  visualRefreshScheduled = false;
}
function scheduleVisualRefresh() {
  if (visualRefreshScheduled) return;
  visualRefreshScheduled = true;
  cancelVisualRefresh = runtimeScheduler.timeout(() => {
    cancelVisualRefresh = null;
    visualRefreshScheduled = false;
    if (!lifecycleActive()) return;
    if (!maxxerSurfaceActive()) {
      disableMaxxerRuntime();
      return;
    }
    scheduleProcessVisibleTweets();
    updatePlayerLevelBadge();
  }, 250);
}
function trackMaxxerElement(element) {
  if (element) maxxerMutatedElements.add(element);
}
function forgetMaxxerElement(element) {
  maxxerMutatedElements.delete(element);
}
function setMaxxerElementHandle(element, handle) {
  const previousHandle = element.dataset.miladymaxxerHandle;
  if (previousHandle && previousHandle !== handle) {
    const previousElements = maxxerElementsByHandle.get(previousHandle);
    previousElements?.delete(element);
    if (previousElements?.size === 0) maxxerElementsByHandle.delete(previousHandle);
  }
  if (!handle) {
    delete element.dataset.miladymaxxerHandle;
    return;
  }
  element.dataset.miladymaxxerHandle = handle;
  let elements = maxxerElementsByHandle.get(handle);
  if (!elements) {
    elements = /* @__PURE__ */ new Set();
    maxxerElementsByHandle.set(handle, elements);
  }
  elements.add(element);
}
function maxxerElementsForHandle(handle) {
  const elements = maxxerElementsByHandle.get(handle);
  if (!elements) return [];
  const connected = [];
  for (const element of Array.from(elements)) {
    if (!element.isConnected || element.dataset.miladymaxxerHandle !== handle) {
      elements.delete(element);
      continue;
    }
    connected.push(element);
  }
  if (elements.size === 0) maxxerElementsByHandle.delete(handle);
  return connected;
}
function onSurface(surface) {
  if (!lifecycleActive()) return;
  if (isMaxxerDisabled2()) {
    clearMaxxerSurface(surface.element);
    return;
  }
  if (surface.kind === "tweet") processWhenVisible(surface.element, () => processTweet(surface.element));
  if (surface.kind === "userCell") processWhenVisible(surface.element, () => processUserCell(surface.element));
  if (surface.kind === "notification") void processNotificationGroup(surface.element);
  if (surface.kind === "directMessage") {
    handleIncomingMessageSurface(surface.element);
    processWhenVisible(surface.element, () => processDirectMessage(surface.element));
  }
  if (surface.kind === "profile") scheduleIdleWork(surface.element, () => processProfilePage());
}
function onRouteChange(_route) {
  if (!lifecycleActive()) return;
  void syncAccountScope();
  syncIncomingMessageRoute();
  runtimeScheduleScan();
  updatePlayerLevelBadge();
  void processProfilePage();
  scheduleRouteRecoveryPasses();
}
function disable() {
  clearRecoveryTimers();
  clearScheduledScan();
  clearScheduledVisualRefresh();
  disableMaxxerRuntime();
  closeMaxxerPanel();
}
function open() {
  if (!lifecycleActive()) return;
  ensureMaxxerPanel();
  renderMaxxerPanel();
  applyMaxxerPanelLayout();
  updateMaxxerDockState();
}
function close() {
  closeMaxxerPanel();
}
function dispose() {
  disable();
  clearRecoveryTimers();
  clearScheduledScan();
  clearScheduledVisualRefresh();
  maxxerAppFrame?.remove();
  maxxerAppFrame = null;
  addRuntimeDisposable = () => void 0;
  lifecycleSignal = null;
  runtimeSendMessage = (message) => safeRuntimeMessage(message);
  booted = false;
}
function registerMaxxerDockApp() {
  maxxerAppFrame = createOverlayAppFrame({
    id: "miladymaxxer",
    label: "Milady Maxxer",
    icon: chrome.runtime.getURL("milady-logo.png"),
    title: "Milady Maxxer stats",
    isOpen: () => Boolean(maxxerPanelRoot?.isConnected),
    onOpen: () => {
      ensureMaxxerPanel();
      renderMaxxerPanel();
      applyMaxxerPanelLayout();
      updateMaxxerDockState();
    },
    onClose: () => closeMaxxerPanel(),
    onSideChange: (side) => {
      maxxerPanelSide = side;
      applyMaxxerPanelLayout();
    }
  });
  updateMaxxerDockState();
}
function ensureMaxxerPanel() {
  let root = maxxerPanelRoot;
  if (root?.isConnected) return root;
  root = document.getElementById(MAXXER_PANEL_ID);
  if (!root) {
    root = document.createElement("aside");
    root.id = MAXXER_PANEL_ID;
    root.className = "miladymaxxer-panel milxdy-overlay-app-shell milxdy-overlay-app-card";
    prepareOverlayAppRoot(root);
    root.setAttribute("role", "region");
    root.setAttribute("aria-label", "Milady Maxxer stats");
    root.addEventListener("click", handleMaxxerPanelClick);
    root.addEventListener("input", handleMaxxerPanelInput);
  } else {
    root.classList.add("milxdy-overlay-app-shell", "milxdy-overlay-app-card");
  }
  maxxerPanelRoot = root;
  document.documentElement.append(root);
  root.hidden = false;
  root.style.removeProperty("display");
  root.dataset.open = "true";
  void restoreMaxxerPanelLayout();
  applyMaxxerPanelLayout();
  return root;
}
function closeMaxxerPanel() {
  const root = maxxerPanelRoot;
  if (root) delete root.dataset.open;
  maxxerPanelRoot = null;
  updateMaxxerDockState();
  animateOverlayAppClose(root, () => root?.remove());
}
function applyMaxxerPanelLayout() {
  const root = maxxerPanelRoot;
  if (!root) return;
  registerOverlayAppRoot("miladymaxxer", root);
  root.dataset.side = maxxerPanelSide;
  root.style.maxWidth = `calc(100vw - ${OVERLAY_APP_RESERVED_WIDTH_PX}px)`;
  root.style.minWidth = `${MAXXER_PANEL_MIN_WIDTH}px`;
  const box = clampOverlayPanelBox(
    { x: maxxerPanelX, width: maxxerPanelWidth, height: maxxerPanelHeight, topOffset: maxxerPanelTop },
    { minWidth: MAXXER_PANEL_MIN_WIDTH, minHeight: MAXXER_PANEL_MIN_HEIGHT, dockSide: maxxerPanelSide }
  );
  maxxerPanelX = box.x ?? maxxerPanelX;
  maxxerPanelTop = box.topOffset;
  maxxerPanelWidth = box.width;
  maxxerPanelHeight = box.height;
  root.style.left = `${maxxerPanelX}px`;
  root.style.right = "auto";
  root.style.top = `${maxxerPanelTop}px`;
  root.style.width = `${maxxerPanelWidth}px`;
  root.style.height = `${maxxerPanelHeight}px`;
  root.style.maxHeight = `${maxxerPanelHeight}px`;
  markOverlayAppLayoutReady(root, maxxerPanelLayoutReady);
}
async function restoreMaxxerPanelLayout() {
  const layout = await restoreOverlayPanelBox("miladymaxxer", {
    side: maxxerPanelSide,
    minWidth: MAXXER_PANEL_MIN_WIDTH,
    minHeight: MAXXER_PANEL_MIN_HEIGHT,
    defaultWidth: maxxerPanelWidth,
    defaultHeight: maxxerPanelHeight
  });
  maxxerPanelX = layout.x ?? maxxerPanelX;
  maxxerPanelTop = layout.topOffset;
  maxxerPanelWidth = layout.width;
  maxxerPanelHeight = layout.height;
  maxxerPanelLayoutReady = true;
  applyMaxxerPanelLayout();
}
function updateMaxxerDockState() {
  if (!maxxerAppFrame) return;
  const progress = getPlayerLevelProgress(playerStats.totalLikesGiven);
  const caught = caughtAccounts().length;
  maxxerAppFrame.updateDock({
    active: Boolean(maxxerPanelRoot?.isConnected),
    badgeText: progress.level > 0 ? `Lv${progress.level}` : caught > 0 ? String(caught) : "",
    title: `Milady Maxxer: Lv.${progress.level} - ${formatNumber(caught)} caught`
  });
}
function renderMaxxerPanel() {
  const root = maxxerPanelRoot;
  if (!root?.isConnected) return;
  const player = getPlayerLevelProgress(playerStats.totalLikesGiven);
  const caught = caughtAccounts();
  const seen = Object.keys(matchedAccounts ?? {}).length;
  const avatars = Object.values(collectedAvatars ?? {});
  const totalSightings = avatars.reduce((total, avatar) => total + avatar.seenCount, 0);
  const topFive = [...caught].sort(compareMaxxerAccountsByLevel).slice(0, 5);
  const recentFive = [...caught].sort(compareMaxxerAccountsByRecent).slice(0, 5);
  const listed = filteredPanelAccounts(caught).slice(0, 50);
  const progressPct = player.needed > 0 ? Math.round(player.current / player.needed * 100) : 0;
  root.innerHTML = `
    <div class="miladymaxxer-panel-header milxdy-overlay-app-header">
      <div>
        <strong>Milady Maxxer</strong>
        <span>Collection stats</span>
      </div>
      <button type="button" data-maxxer-action="close" title="Minimize Milady Maxxer stats" aria-label="Minimize Milady Maxxer stats">_</button>
    </div>
    <section class="miladymaxxer-panel-hero">
      <div>
        <span>Player level</span>
        <strong>Lv.${player.level}</strong>
        <small>${formatNumber(player.current)} / ${formatNumber(player.needed)} XP to next</small>
      </div>
      <div class="miladymaxxer-panel-meter" aria-hidden="true"><span style="width: ${progressPct}%"></span></div>
    </section>
    <section class="miladymaxxer-panel-grid" aria-label="Milady Maxxer summary">
      ${statTile("Caught", formatNumber(caught.length))}
      ${statTile("Seen", formatNumber(seen))}
      ${statTile("Catch rate", catchRate(caught.length, seen))}
      ${statTile("Avatars", formatNumber(avatars.length))}
      ${statTile("Sightings", formatNumber(totalSightings))}
      ${statTile("Matches", formatNumber(stats?.postsMatched ?? 0))}
    </section>
    <section class="miladymaxxer-panel-section">
      <div class="miladymaxxer-panel-section-title">
        <strong>Top 5 leaderboard</strong>
        <span>Highest level profiles</span>
      </div>
      ${topFive.length ? topFive.map((account, index) => accountRow(account, index + 1)).join("") : emptyPanelState("No caught profiles yet.")}
    </section>
    <section class="miladymaxxer-panel-section">
      <div class="miladymaxxer-panel-section-title">
        <strong>Recent catches</strong>
        <span>Latest collected profiles</span>
      </div>
      ${recentFive.length ? recentFive.map((account, index) => accountRow(account, index + 1)).join("") : emptyPanelState("Catch a profile to populate this list.")}
    </section>
    <section class="miladymaxxer-panel-section">
      <div class="miladymaxxer-panel-section-title">
        <strong>Browse collection</strong>
        <span>${formatNumber(listed.length)} shown</span>
      </div>
      <div class="miladymaxxer-panel-tools">
        <input type="search" data-maxxer-search value="${escapeAttr(maxxerPanelSearch)}" placeholder="Search handle or display name">
        <button type="button" data-maxxer-sort="level" data-active="${String(maxxerPanelSort === "level")}">Level</button>
        <button type="button" data-maxxer-sort="recent" data-active="${String(maxxerPanelSort === "recent")}">Recent</button>
      </div>
      <div class="miladymaxxer-panel-list">
        ${listed.length ? listed.map((account, index) => accountRow(account, index + 1, true)).join("") : emptyPanelState("No matching profiles.")}
      </div>
    </section>
    <div class="miladymaxxer-panel-resize-grip miladymaxxer-panel-resize-grip-left" data-maxxer-resize="true" data-resize-axis="both" data-resize-side="left" title="Drag to resize"></div>
    <div class="miladymaxxer-panel-resize-grip miladymaxxer-panel-resize-grip-right" data-maxxer-resize="true" data-resize-axis="both" data-resize-side="right" title="Drag to resize"></div>
    <div class="miladymaxxer-panel-resize-edge miladymaxxer-panel-resize-edge-side" data-maxxer-resize="true" data-resize-axis="x" title="Drag to resize width"></div>
    <div class="miladymaxxer-panel-resize-edge miladymaxxer-panel-resize-edge-bottom" data-maxxer-resize="true" data-resize-axis="y" title="Drag to resize height"></div>
  `;
  root.querySelector(".miladymaxxer-panel-header")?.addEventListener("pointerdown", startMaxxerPanelDrag);
  for (const handle of Array.from(root.querySelectorAll("[data-maxxer-resize='true']"))) {
    handle.addEventListener("pointerdown", startMaxxerPanelResize);
  }
}
function startMaxxerPanelDrag(event) {
  const target = event.target instanceof Element ? event.target : null;
  if (target?.closest("button, input, textarea, select")) return;
  const root = maxxerPanelRoot;
  if (!root) return;
  root.dataset.dragging = "true";
  startOverlayPanelDrag(event, {
    appId: "miladymaxxer",
    root,
    minWidth: MAXXER_PANEL_MIN_WIDTH,
    minHeight: MAXXER_PANEL_MIN_HEIGHT,
    side: () => maxxerPanelSide,
    box: () => ({ x: maxxerPanelX, width: maxxerPanelWidth, height: maxxerPanelHeight, topOffset: maxxerPanelTop }),
    setBox: (box) => {
      if (typeof box.x === "number") maxxerPanelX = box.x;
      if (typeof box.width === "number") maxxerPanelWidth = box.width;
      if (typeof box.height === "number") maxxerPanelHeight = box.height;
      if (typeof box.topOffset === "number") maxxerPanelTop = box.topOffset;
    },
    apply: applyMaxxerPanelLayout,
    persist: () => {
      root.dataset.dragging = "false";
    }
  });
}
function startMaxxerPanelResize(event) {
  const root = maxxerPanelRoot;
  if (!root) return;
  startOverlayPanelResize(event, {
    appId: "miladymaxxer",
    root,
    minWidth: MAXXER_PANEL_MIN_WIDTH,
    minHeight: MAXXER_PANEL_MIN_HEIGHT,
    side: () => maxxerPanelSide,
    box: () => ({ x: maxxerPanelX, width: maxxerPanelWidth, height: maxxerPanelHeight, topOffset: maxxerPanelTop }),
    setBox: (box) => {
      if (typeof box.x === "number") maxxerPanelX = box.x;
      if (typeof box.width === "number") maxxerPanelWidth = box.width;
      if (typeof box.height === "number") maxxerPanelHeight = box.height;
      if (typeof box.topOffset === "number") maxxerPanelTop = box.topOffset;
    },
    apply: applyMaxxerPanelLayout,
    persist: () => void 0
  }, maxxerResizeAxis(event.currentTarget));
}
function maxxerResizeAxis(target) {
  if (!(target instanceof HTMLElement)) return "both";
  return target.dataset.resizeAxis === "x" || target.dataset.resizeAxis === "y" ? target.dataset.resizeAxis : "both";
}
function caughtAccounts() {
  return Object.values(matchedAccounts ?? {}).filter((account) => account.caught && !settings2.whitelistHandles.includes(account.handle));
}
function filteredPanelAccounts(accounts) {
  const query = maxxerPanelSearch.trim().toLowerCase();
  const filtered = query ? accounts.filter(
    (account) => account.handle.includes(query) || (account.displayName?.toLowerCase().includes(query) ?? false)
  ) : accounts;
  return [...filtered].sort(maxxerPanelSort === "recent" ? compareMaxxerAccountsByRecent : compareMaxxerAccountsByLevel);
}
function compareMaxxerAccountsByLevel(left, right) {
  return right.postsLiked - left.postsLiked || (right.caughtAt ?? "").localeCompare(left.caughtAt ?? "");
}
function compareMaxxerAccountsByRecent(left, right) {
  return (right.caughtAt ?? "").localeCompare(left.caughtAt ?? "") || right.postsLiked - left.postsLiked;
}
function statTile(label, value) {
  return `<div class="miladymaxxer-panel-stat"><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong></div>`;
}
function accountRow(account, rank, compact = false) {
  const progress = getLevelProgress(account.postsLiked);
  const avatar = avatarForHandle(account.handle);
  const caught = account.caughtAt ? formatShortDate(account.caughtAt) : "Unknown date";
  const profile = `https://x.com/${account.handle}`;
  return `
    <a class="miladymaxxer-panel-account" href="${escapeAttr(profile)}" target="_blank" rel="noreferrer" data-compact="${String(compact)}">
      <span class="miladymaxxer-panel-rank">${rank}</span>
      ${avatar ? `<img src="${escapeAttr(avatar)}" alt="">` : `<span class="miladymaxxer-panel-avatar-fallback">${escapeHtml(account.handle.slice(0, 1).toUpperCase() || "?")}</span>`}
      <span class="miladymaxxer-panel-account-main">
        <strong>${escapeHtml(account.displayName || `@${account.handle}`)}</strong>
        <small>@${escapeHtml(account.handle)} - ${escapeHtml(caught)}</small>
      </span>
      <span class="miladymaxxer-panel-level">
        <strong>Lv.${progress.level}</strong>
        <small>${formatNumber(account.postsLiked)} likes</small>
      </span>
    </a>
  `;
}
function avatarForHandle(handle) {
  const normalized = normalizeHandle(handle);
  for (const avatar of Object.values(collectedAvatars ?? {})) {
    if (avatar.handles.includes(normalized)) return avatar.originalUrl;
  }
  return null;
}
function emptyPanelState(text) {
  return `<div class="miladymaxxer-panel-empty">${escapeHtml(text)}</div>`;
}
function handleMaxxerPanelClick(event) {
  const target = event.target instanceof Element ? event.target : null;
  const close2 = target?.closest('[data-maxxer-action="close"]');
  if (close2) {
    event.preventDefault();
    closeMaxxerPanel();
    return;
  }
  const sort = target?.closest("[data-maxxer-sort]")?.dataset.maxxerSort;
  if (sort === "level" || sort === "recent") {
    event.preventDefault();
    maxxerPanelSort = sort;
    renderMaxxerPanel();
  }
}
function handleMaxxerPanelInput(event) {
  const target = event.target;
  if (!(target instanceof HTMLInputElement) || !target.matches("[data-maxxer-search]")) return;
  const selectionStart = target.selectionStart ?? target.value.length;
  const selectionEnd = target.selectionEnd ?? selectionStart;
  maxxerPanelSearch = target.value;
  renderMaxxerPanel();
  const input = maxxerPanelRoot?.querySelector("[data-maxxer-search]");
  if (input) {
    input.focus();
    input.setSelectionRange(selectionStart, selectionEnd);
  }
}
function refreshMaxxerPanel() {
  updateMaxxerDockState();
  if (maxxerPanelRoot?.isConnected) renderMaxxerPanel();
}
function formatNumber(value) {
  return Math.round(value).toLocaleString();
}
function catchRate(caught, seen) {
  if (seen <= 0) return "0%";
  const rate = caught / seen * 100;
  return `${rate.toFixed(rate >= 10 ? 0 : 1)}%`;
}
function formatShortDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Unknown date";
  return date.toLocaleDateString(void 0, { month: "short", day: "numeric" });
}
function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (char) => {
    switch (char) {
      case "&":
        return "&amp;";
      case "<":
        return "&lt;";
      case ">":
        return "&gt;";
      case '"':
        return "&quot;";
      case "'":
        return "&#39;";
      default:
        return char;
    }
  });
}
function escapeAttr(value) {
  return escapeHtml(value);
}
function scheduleProcessVisibleTweets() {
  if (!maxxerSurfaceActive()) {
    disableMaxxerRuntime();
    return;
  }
  if (scanScheduled) {
    return;
  }
  scanScheduled = true;
  cancelScheduledScan = runtimeScheduler.idle(() => {
    cancelScheduledScan = null;
    scanScheduled = false;
    if (!maxxerSurfaceActive()) return;
    runtimeScheduleScan();
    void processProfilePage();
  }, { timeout: IDLE_PROCESS_TIMEOUT_MS });
}
async function processTweet(tweet) {
  trackMaxxerElement(tweet);
  if (!maxxerSurfaceActive()) {
    clearTweetMaxxerState(tweet);
    return;
  }
  try {
    const avatar = findAvatar(tweet);
    const author = findAuthor(tweet);
    if (!avatar) {
      tweet.dataset.miladymaxxerState = "miss";
      delete tweet.dataset.miladymaxxerDebug;
      applyMode(effectsCtx(), tweet);
      return;
    }
    if (!avatar.currentSrc && !avatar.src) {
      tweet.dataset.miladymaxxerState = "miss";
      delete tweet.dataset.miladymaxxerDebug;
      applyMode(effectsCtx(), tweet);
      return;
    }
    const normalizedUrl = normalizeProfileImageUrl(avatar.currentSrc || avatar.src);
    if (revealed.get(tweet) && revealed.get(tweet) !== normalizedUrl) {
      revealed.delete(tweet);
    }
    if (processed.get(tweet) === normalizedUrl && tweet.dataset.miladymaxxerState) {
      if (author && settings2.miladyListHandles.includes(author.handle) && tweet.dataset.miladymaxxerState !== "match") {
        processed.delete(tweet);
      } else {
        applyMode(effectsCtx(), tweet, normalizedUrl);
        return;
      }
    }
    processed.set(tweet, normalizedUrl);
    if (author) {
      setMaxxerElementHandle(tweet, author.handle);
      tweet.dataset.miladymaxxerSelf = String(author.handle === resolveSelfHandle());
    } else {
      setMaxxerElementHandle(tweet, null);
    }
    if (author && settings2.whitelistHandles.includes(author.handle)) {
      recordCollectedAvatar({
        normalizedUrl,
        originalUrl: avatar.currentSrc || avatar.src,
        author,
        whitelisted: true,
        exampleTweetUrl: findTweetUrl(tweet),
        exampleNotificationUrl: null,
        sourceSurface: "tweet"
      });
      revealed.delete(tweet);
      clearEffects(tweet);
      delete tweet.dataset.miladymaxxer;
      delete tweet.dataset.miladymaxxerState;
      return;
    }
    if (author && settings2.miladyListHandles.includes(author.handle)) {
      tweet.dataset.miladymaxxer = "manual";
      tweet.dataset.miladymaxxerState = "match";
      delete tweet.dataset.miladymaxxerDebug;
      incrementStat("tweetsScanned");
      incrementMatchStats({ matched: true, source: null, score: null, tokenId: null });
      recordMatchedAccount(author.handle, author.displayName, null);
      applyMode(effectsCtx(), tweet, normalizedUrl);
      checkReplyXP(tweet, author);
      processQuoteTweet(tweet);
      return;
    }
    if (author && await hasRemiStatsBeetles(author.handle)) {
      if (!maxxerSurfaceActive() || !tweet.isConnected) return;
      tweet.dataset.miladymaxxer = "remistats";
      tweet.dataset.miladymaxxerState = "match";
      tweet.dataset.miladymaxxerDebug = "remistats";
      incrementStat("tweetsScanned");
      incrementMatchStats({ matched: true, source: "remistats", score: null, tokenId: null });
      recordMatchedAccount(author.handle, author.displayName, null);
      applyMode(effectsCtx(), tweet, normalizedUrl);
      checkReplyXP(tweet, author);
      processQuoteTweet(tweet);
      return;
    }
    tweet.dataset.miladymaxxerState = "miss";
    tweet.dataset.miladymaxxerDebug = "\u2026";
    applyMode(effectsCtx(), tweet, normalizedUrl);
    incrementStat("tweetsScanned");
    const result = await detectAvatar(avatar, normalizedUrl, {
      onCacheHit: () => incrementStat("cacheHits"),
      onAvatarChecked: () => incrementStat("avatarsChecked"),
      onError: () => incrementStat("errors")
    });
    if (!maxxerSurfaceActive() || !tweet.isConnected) return;
    if (result.debugLabel) {
      tweet.dataset.miladymaxxerDebug = result.debugLabel;
    } else {
      delete tweet.dataset.miladymaxxerDebug;
    }
    recordCollectedAvatar({
      normalizedUrl,
      originalUrl: avatar.currentSrc || avatar.src,
      author,
      whitelisted: false,
      exampleTweetUrl: findTweetUrl(tweet),
      exampleNotificationUrl: null,
      sourceSurface: "tweet",
      result
    });
    if (result.matched) {
      tweet.dataset.miladymaxxer = result.source ?? "match";
      tweet.dataset.miladymaxxerState = "match";
      incrementMatchStats(result);
      if (author) {
        recordMatchedAccount(author.handle, author.displayName, result.score);
      }
      applyMode(effectsCtx(), tweet, normalizedUrl);
      return;
    }
    revealed.delete(tweet);
    clearEffects(tweet);
    delete tweet.dataset.miladymaxxer;
    tweet.dataset.miladymaxxerState = "miss";
    if (result.debugLabel) {
      tweet.dataset.miladymaxxerDebug = result.debugLabel;
    }
    applyMode(effectsCtx(), tweet, normalizedUrl);
    checkReplyXP(tweet, author);
  } catch (error) {
    console.error("Milady post processing failed", error);
    clearEffects(tweet);
    delete tweet.dataset.miladymaxxer;
    tweet.dataset.miladymaxxerState = "miss";
    tweet.dataset.miladymaxxerDebug = "err";
    applyMode(effectsCtx(), tweet);
  }
  processQuoteTweet(tweet);
}
var processedQuoteTweets = /* @__PURE__ */ new WeakMap();
async function processQuoteTweet(tweet) {
  if (!maxxerSurfaceActive() || !fullAppearanceActive2()) {
    clearQuoteTweetState(tweet);
    return;
  }
  const quoteTweet = tweet.querySelector(QUOTE_TWEET);
  if (!quoteTweet) return;
  const quoteAvatar = quoteTweet.querySelector(PROFILE_IMAGE);
  if (!quoteAvatar?.src) {
    quoteTweet.dataset.miladymaxxerQuote = "other";
    return;
  }
  const normalizedUrl = normalizeProfileImageUrl(quoteAvatar.currentSrc || quoteAvatar.src);
  if (processedQuoteTweets.get(quoteTweet) === normalizedUrl) return;
  processedQuoteTweets.set(quoteTweet, normalizedUrl);
  try {
    const result = await detectAvatar(quoteAvatar, normalizedUrl, {
      onCacheHit: () => incrementStat("cacheHits"),
      onAvatarChecked: () => incrementStat("avatarsChecked"),
      onError: () => incrementStat("errors")
    });
    if (!maxxerSurfaceActive() || !quoteTweet.isConnected) return;
    quoteTweet.dataset.miladymaxxerQuote = result.matched ? "milady" : "other";
  } catch {
    quoteTweet.dataset.miladymaxxerQuote = "other";
  }
}
async function processProfilePage() {
  if (!maxxerSurfaceActive()) {
    clearProfileMaxxerState();
    return;
  }
  if (settings2.mode === "off") return;
  const profileHeader = document.querySelector(PROFILE_USER_NAME);
  if (!profileHeader) return;
  const avatar = document.querySelector(PROFILE_AVATAR);
  if (!avatar?.src) return;
  const normalizedUrl = normalizeProfileImageUrl(avatar.src);
  const userProfileContainer = profileHeader.closest(PROFILE_HEADER_ITEMS)?.parentElement?.parentElement || profileHeader.closest(PROFILE_CONTAINER_FALLBACK);
  if (!userProfileContainer) return;
  trackMaxxerElement(userProfileContainer);
  const profileHandle = normalizeHandle(window.location.pathname.split("/")[1] ?? "");
  const self = resolveSelfHandle();
  if (profileHandle && profileHandle === self && isSelfTrackingDisabled()) {
    removeProfileLevelBadges();
  }
  if (profileHandle && profileHandle !== self) {
    const primaryColumn = document.querySelector(PRIMARY_COLUMN);
    trackMaxxerElement(primaryColumn);
    if (primaryColumn?.dataset.miladymaxxerProfile === "milady") {
      injectProfileLevelBadge(profileHandle);
    }
  }
  if (processed.get(userProfileContainer) === normalizedUrl) return;
  processed.set(userProfileContainer, normalizedUrl);
  if (profileHandle && settings2.miladyListHandles.includes(profileHandle)) {
    const primaryColumn = document.querySelector(PRIMARY_COLUMN);
    trackMaxxerElement(primaryColumn);
    if (primaryColumn) {
      primaryColumn.dataset.miladymaxxerProfile = "milady";
    }
    if (profileHandle !== self) {
      injectProfileLevelBadge(profileHandle);
    }
    return;
  }
  if (profileHandle && await hasRemiStatsBeetles(profileHandle)) {
    if (!maxxerSurfaceActive()) return;
    const primaryColumn = document.querySelector(PRIMARY_COLUMN);
    trackMaxxerElement(primaryColumn);
    if (primaryColumn) {
      primaryColumn.dataset.miladymaxxerProfile = "milady";
    }
    if (profileHandle !== self) {
      injectProfileLevelBadge(profileHandle);
    }
    return;
  }
  try {
    const result = await detectAvatar(avatar, normalizedUrl, {
      onCacheHit: () => incrementStat("cacheHits"),
      onAvatarChecked: () => incrementStat("avatarsChecked"),
      onError: () => incrementStat("errors")
    });
    if (!maxxerSurfaceActive()) return;
    const primaryColumn = document.querySelector(PRIMARY_COLUMN);
    trackMaxxerElement(primaryColumn);
    if (primaryColumn) {
      if (result.matched) {
        primaryColumn.dataset.miladymaxxerProfile = "milady";
        if (profileHandle !== self) {
          injectProfileLevelBadge(profileHandle);
        }
      } else {
        delete primaryColumn.dataset.miladymaxxerProfile;
      }
    }
  } catch {
    const primaryColumn = document.querySelector(PRIMARY_COLUMN);
    trackMaxxerElement(primaryColumn);
    if (primaryColumn) {
      delete primaryColumn.dataset.miladymaxxerProfile;
    }
  }
}
async function processUserCell(cell) {
  trackMaxxerElement(cell);
  if (!maxxerSurfaceActive()) {
    clearUserCellMaxxerState(cell);
    return;
  }
  if (settings2.mode === "off") return;
  const avatar = cell.querySelector(PROFILE_IMAGE);
  if (!avatar?.src) return;
  const normalizedUrl = normalizeProfileImageUrl(avatar.src);
  if (processed.get(cell) === normalizedUrl) return;
  processed.set(cell, normalizedUrl);
  const cellLink = cell.querySelector('a[href^="/"]');
  const cellHandle = normalizeHandle(cellLink?.getAttribute("href"));
  if (cellHandle && settings2.miladyListHandles.includes(cellHandle)) {
    cell.dataset.miladymaxxerEffect = "milady";
    attachSoundEvents(cell);
    return;
  }
  if (cellHandle && await hasRemiStatsBeetles(cellHandle)) {
    if (!maxxerSurfaceActive() || !cell.isConnected) return;
    cell.dataset.miladymaxxerEffect = "milady";
    attachSoundEvents(cell);
    return;
  }
  try {
    const result = await detectAvatar(avatar, normalizedUrl, {
      onCacheHit: () => incrementStat("cacheHits"),
      onAvatarChecked: () => incrementStat("avatarsChecked"),
      onError: () => incrementStat("errors")
    });
    if (!maxxerSurfaceActive() || !cell.isConnected) return;
    if (result.matched) {
      cell.dataset.miladymaxxerEffect = "milady";
      attachSoundEvents(cell);
    } else {
      delete cell.dataset.miladymaxxerEffect;
    }
  } catch {
    delete cell.dataset.miladymaxxerEffect;
  }
}
async function processDirectMessage(message) {
  trackMaxxerElement(message);
  if (!maxxerSurfaceActive()) {
    clearDirectMessageHighlight(message);
    return;
  }
  if (settings2.mode === "off") {
    clearDirectMessageHighlight(message);
    return;
  }
  const avatar = findDirectMessageAvatar(message);
  if (!avatar) {
    processed.delete(message);
    clearDirectMessageHighlight(message);
    return;
  }
  const avatarSrc = avatar.currentSrc || avatar.src;
  if (!avatarSrc) {
    processed.delete(message);
    clearDirectMessageHighlight(message);
    return;
  }
  const normalizedUrl = normalizeProfileImageUrl(avatarSrc);
  const author = findDirectMessageAuthor(avatar);
  if (processed.get(message) === normalizedUrl && message.dataset.miladymaxxerState) {
    if (author && settings2.miladyListHandles.includes(author.handle) && message.dataset.miladymaxxerState !== "match") {
      processed.delete(message);
    } else {
      applyDirectMessageMode(message);
      return;
    }
  }
  processed.set(message, normalizedUrl);
  const handle = author?.handle;
  if (!handle) {
    setMaxxerElementHandle(message, null);
  } else {
    setMaxxerElementHandle(message, handle);
  }
  const isWhitelisted = handle ? settings2.whitelistHandles.includes(handle) : false;
  if (isWhitelisted) {
    recordDirectMessageAvatar(normalizedUrl, avatarSrc, author, true);
    clearDirectMessageHighlight(message);
    return;
  }
  const isOnMiladyList = handle ? settings2.miladyListHandles.includes(handle) : false;
  if (isOnMiladyList) {
    recordDirectMessageAvatar(normalizedUrl, avatarSrc, author, false);
    message.dataset.miladymaxxer = "manual";
    message.dataset.miladymaxxerState = "match";
    delete message.dataset.miladymaxxerDebug;
    applyDirectMessageMode(message);
    return;
  }
  if (handle && await hasRemiStatsBeetles(handle)) {
    if (!maxxerSurfaceActive() || !message.isConnected) return;
    recordDirectMessageAvatar(normalizedUrl, avatarSrc, author, false);
    message.dataset.miladymaxxer = "remistats";
    message.dataset.miladymaxxerState = "match";
    message.dataset.miladymaxxerDebug = "remistats";
    applyDirectMessageMode(message);
    return;
  }
  message.dataset.miladymaxxerState = "miss";
  delete message.dataset.miladymaxxer;
  delete message.dataset.miladymaxxerDebug;
  applyDirectMessageMode(message);
  try {
    const result = await detectAvatar(avatar, normalizedUrl, {
      onCacheHit: () => incrementStat("cacheHits"),
      onAvatarChecked: () => incrementStat("avatarsChecked"),
      onError: () => incrementStat("errors")
    });
    if (!maxxerSurfaceActive() || !message.isConnected) return;
    if (result.debugLabel) {
      message.dataset.miladymaxxerDebug = result.debugLabel;
    } else {
      delete message.dataset.miladymaxxerDebug;
    }
    recordDirectMessageAvatar(normalizedUrl, avatarSrc, author, false, result);
    if (result.matched) {
      message.dataset.miladymaxxer = result.source ?? "match";
      message.dataset.miladymaxxerState = "match";
      applyDirectMessageMode(message);
      return;
    }
    delete message.dataset.miladymaxxer;
    message.dataset.miladymaxxerState = "miss";
    applyDirectMessageMode(message);
  } catch (error) {
    console.error("Milady DM processing failed", error);
    delete message.dataset.miladymaxxer;
    message.dataset.miladymaxxerState = "miss";
    message.dataset.miladymaxxerDebug = "err";
    applyDirectMessageMode(message);
  }
}
function clearDirectMessageHighlight(message) {
  delete message.dataset.miladymaxxer;
  delete message.dataset.miladymaxxerState;
  delete message.dataset.miladymaxxerEffect;
  setMaxxerElementHandle(message, null);
  delete message.dataset.miladymaxxerDebug;
}
function isMaxxerDisabled2() {
  return document.documentElement.dataset.milxdyVisualDisableMaxxer === "true";
}
function fullAppearanceActive2() {
  return document.documentElement.dataset.milxdyReskinProfile === "max";
}
function lifecycleActive() {
  return booted && lifecycleSignal?.aborted !== true;
}
function maxxerSurfaceActive() {
  return lifecycleActive() && !isMaxxerDisabled2();
}
function clearTweetMaxxerState(tweet) {
  processed.delete(tweet);
  clearEffects(tweet);
  clearElementMaxxerState(tweet);
  clearQuoteTweetState(tweet);
}
function clearQuoteTweetState(tweet) {
  for (const quote of Array.from(tweet.querySelectorAll("[data-miladymaxxer-quote]"))) {
    delete quote.dataset.miladymaxxerQuote;
    processedQuoteTweets.delete(quote);
    forgetMaxxerElement(quote);
  }
}
function clearUserCellMaxxerState(cell) {
  processed.delete(cell);
  clearElementMaxxerState(cell);
}
function clearProfileMaxxerState() {
  for (const element of Array.from(maxxerMutatedElements)) {
    delete element.dataset.miladymaxxerProfile;
  }
  const playerBadge = document.querySelector(".miladymaxxer-player-level");
  removeProfileLevelBadges();
  playerBadge?.remove();
}
function clearMaxxerSurface(element) {
  if (element.matches(TWEET)) {
    clearTweetMaxxerState(element);
    return;
  }
  if (element.matches(USER_CELL)) {
    clearUserCellMaxxerState(element);
    return;
  }
  if (element.matches(DM_MESSAGE)) {
    clearDirectMessageHighlight(element);
    return;
  }
  if (element.matches(PRIMARY_COLUMN)) {
    clearProfileMaxxerState();
    return;
  }
  clearElementMaxxerState(element);
}
function disableMaxxerRuntime() {
  cancelIdleDrain?.();
  cancelIdleDrain = null;
  idleDrainScheduled = false;
  idleWorkQueue.length = 0;
  queuedElements = /* @__PURE__ */ new WeakSet();
  deferredVisibleWork = /* @__PURE__ */ new WeakMap();
  idleDrainPausedForVisibility = false;
  visibilityObserver?.disconnect();
  visibilityObserver = null;
  clearProfileMaxxerState();
  for (const element of Array.from(maxxerMutatedElements)) {
    clearElementMaxxerState(element);
    delete element.dataset.miladymaxxerProfile;
    delete element.dataset.miladymaxxerQuote;
  }
  maxxerMutatedElements.clear();
  maxxerElementsByHandle.clear();
}
function clearElementMaxxerState(element) {
  delete element.dataset.miladymaxxer;
  delete element.dataset.miladymaxxerState;
  delete element.dataset.miladymaxxerEffect;
  setMaxxerElementHandle(element, null);
  delete element.dataset.miladymaxxerSelf;
  delete element.dataset.miladymaxxerDebug;
  delete element.dataset.miladymaxxerUncaught;
  delete element.dataset.miladymaxxerMint;
  delete element.dataset.miladymaxxerDiamond;
  delete element.dataset.miladymaxxerLiked;
  delete element.dataset.miladymaxxerNoLikes;
  delete element.dataset.miladymaxxerFade;
  delete element.dataset.miladymaxxerAdjacentAbove;
  delete element.dataset.miladymaxxerAdjacentBelow;
  delete element.dataset.miladymaxxerRetweeted;
  delete element.dataset.miladymaxxerCatchAnim;
  forgetMaxxerElement(element);
}
function applyDirectMessageMode(message) {
  delete message.dataset.miladymaxxerEffect;
  if (!maxxerSurfaceActive()) return;
  const isMatch = message.dataset.miladymaxxerState === "match";
  if (settings2.mode === "debug") {
    message.dataset.miladymaxxerEffect = isMatch ? "debug-match" : "debug-miss";
    return;
  }
  if (settings2.mode === "milady" && isMatch) {
    message.dataset.miladymaxxerEffect = "milady-dm";
  }
}
function recordDirectMessageAvatar(normalizedUrl, originalUrl, author, whitelisted, result) {
  recordCollectedAvatar({
    normalizedUrl,
    originalUrl,
    author,
    whitelisted,
    exampleTweetUrl: null,
    exampleNotificationUrl: null,
    sourceSurface: "dm-message",
    result
  });
}
async function processNotificationGroup(notification) {
  if (!maxxerSurfaceActive()) return;
  const avatarEntries = collectNotificationAvatarEntries(notification);
  if (avatarEntries.length === 0) return;
  const signature = avatarEntries.map((entry) => `${entry.handle}:${entry.normalizedUrl}`).sort().join("|");
  if (processedNotifications.get(notification) === signature) return;
  processedNotifications.set(notification, signature);
  for (const entry of avatarEntries) {
    recordCollectedAvatar({
      normalizedUrl: entry.normalizedUrl,
      originalUrl: entry.originalUrl,
      author: { handle: entry.handle, displayName: null },
      whitelisted: settings2.whitelistHandles.includes(entry.handle),
      exampleTweetUrl: null,
      exampleNotificationUrl: window.location.href,
      sourceSurface: "notification-group"
    });
  }
}
function findAvatar(tweet) {
  const avatarContainer = tweet.querySelector(TWEET_USER_AVATAR);
  if (avatarContainer) {
    const images = Array.from(avatarContainer.querySelectorAll(PROFILE_IMAGE));
    if (images.length > 0) {
      const linked = images.filter((img) => img.closest("a"));
      const candidates = linked.length > 0 ? linked : images;
      return candidates.reduce((best, img) => {
        const bestSize = getImageSize(best);
        const imgSize = getImageSize(img);
        return imgSize > bestSize ? img : best;
      });
    }
  }
  return tweet.querySelector(PROFILE_IMAGE);
}
function findDirectMessageAvatar(message) {
  const linkedImages = Array.from(message.querySelectorAll('a[href^="/"] img[src*="profile_images"]'));
  for (const image of linkedImages) {
    const href = image.closest('a[href^="/"]')?.getAttribute("href");
    if (normalizeProfileHandleFromHref(href)) {
      return image;
    }
  }
  return message.querySelector(PROFILE_IMAGE);
}
function getImageSize(img) {
  const natural = (img.naturalWidth || 0) * (img.naturalHeight || 0);
  if (natural > 0) return natural;
  const urlMatch = img.src.match(/(\d+)x(\d+)/);
  if (urlMatch) return parseInt(urlMatch[1], 10) * parseInt(urlMatch[2], 10);
  return (img.width || 0) * (img.height || 0);
}
function findAuthor(tweet) {
  const avatarLink = tweet.querySelector(TWEET_USER_AVATAR_LINK);
  const handle = normalizeHandle(avatarLink?.getAttribute("href"));
  if (!handle) return null;
  const userName = tweet.querySelector(USER_NAME);
  return {
    handle,
    displayName: userName ? extractDisplayName(userName) : null
  };
}
function findDirectMessageAuthor(avatar) {
  const avatarLink = avatar.closest('a[href^="/"]');
  const handle = normalizeProfileHandleFromHref(avatarLink?.getAttribute("href"));
  if (!handle) return null;
  return {
    handle,
    // DM rows rarely expose a clean display-name node, so use link metadata when present.
    displayName: avatarLink?.getAttribute("aria-label")?.trim() || avatarLink?.getAttribute("title")?.trim() || null
  };
}
function normalizeProfileHandleFromHref(value) {
  const absoluteUrl = toAbsoluteUrl(value);
  if (!absoluteUrl) return null;
  try {
    const url = new URL(absoluteUrl);
    const segments = url.pathname.split("/").filter(Boolean);
    if (segments.length !== 1) {
      return null;
    }
    const handle = normalizeHandle(segments[0]);
    return /^[a-z0-9_]{1,15}$/i.test(handle) ? handle : null;
  } catch {
    return null;
  }
}
function injectProfileLevelBadge(handle) {
  if (!maxxerSurfaceActive()) return;
  if (!settings2.showLevelBadge) return;
  const account = matchedAccounts?.[handle];
  const postsLiked = account?.postsLiked ?? 0;
  const progress = getLevelProgress(postsLiked);
  const existingBadge = document.querySelector(".miladymaxxer-profile-level");
  const pct = progress.needed > 0 ? Math.round(progress.current / progress.needed * 100) : 0;
  const filled = progress.needed > 0 ? Math.round(progress.current / progress.needed * 5) : 0;
  const ascii = "\u2593".repeat(filled) + "\u2591".repeat(5 - filled);
  const tooltipLines = [`Level ${progress.level} \xB7 ${progress.current}/${progress.needed} to next level`];
  if (account?.postsMatched && account.postsMatched > 0) tooltipLines.push(`Posts seen: ${account.postsMatched}`);
  if (postsLiked > 0) tooltipLines.push(`Posts liked: ${postsLiked}`);
  if (account?.caughtAt) {
    const caughtDate = new Date(account.caughtAt);
    tooltipLines.push(`Caught: ${caughtDate.toLocaleDateString()}`);
  }
  if (account?.lastDetectionScore != null) {
    tooltipLines.push(`Detection score: ${(account.lastDetectionScore * 100).toFixed(0)}%`);
  }
  const profileUserNameEl = document.querySelector(PROFILE_USER_NAME);
  const profileHeaderArea = profileUserNameEl?.closest('[data-testid="primaryColumn"] > div > div') ?? document.querySelector(PRIMARY_COLUMN);
  if (!profileHeaderArea) return;
  const followBtn = profileHeaderArea.querySelector('[data-testid$="-follow"], [data-testid$="-unfollow"]');
  const isFollowing = followBtn ? !!followBtn.closest('[data-testid$="-unfollow"]') || !!followBtn.querySelector('[aria-label*="Following"]') : false;
  const pillClass = isFollowing ? "miladymaxxer-profile-level-pill" : "miladymaxxer-profile-level-pill miladymaxxer-profile-level-pill-grey";
  const badge = document.createElement("div");
  badge.className = "miladymaxxer-profile-level";
  badge.title = tooltipLines.join("\n");
  badge.innerHTML = `<span class="${pillClass}">Milady Lvl: ${progress.level}</span><span class="miladymaxxer-profile-level-xp">${ascii} ${pct}%</span>`;
  if (existingBadge?.isConnected) {
    if (existingBadge.textContent?.includes(`Lvl: ${progress.level}`)) return;
    existingBadge.remove();
  }
  const profileUserName = document.querySelector(PROFILE_USER_NAME);
  if (!profileUserName) return;
  const allSpans = profileUserName.querySelectorAll("span");
  for (const span of Array.from(allSpans)) {
    const text = span.textContent?.trim();
    if (text?.startsWith("@") && span.children.length === 0) {
      span.after(badge);
      return;
    }
  }
}
function processWhenVisible(element, work) {
  if (!maxxerSurfaceActive() || !element.isConnected) return;
  if (!("IntersectionObserver" in window)) {
    scheduleIdleWork(element, work);
    return;
  }
  if (shouldUseEagerViewportRead() && isElementNearViewport(element)) {
    scheduleIdleWork(element, work);
    return;
  }
  deferredVisibleWork.set(element, work);
  getVisibilityObserver().observe(element);
}
function shouldUseEagerViewportRead() {
  const mode = performanceMode();
  return mode === "full" || mode === "developer";
}
function getVisibilityObserver() {
  if (visibilityObserver) return visibilityObserver;
  visibilityObserver = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!maxxerSurfaceActive()) return;
      if (!entry.isIntersecting) continue;
      const element = entry.target;
      visibilityObserver?.unobserve(element);
      const work = deferredVisibleWork.get(element);
      if (!work) continue;
      deferredVisibleWork.delete(element);
      scheduleIdleWork(element, work);
    }
  }, {
    root: null,
    rootMargin: `${visibilityRootMargin()}px 0px`,
    threshold: 0
  });
  return visibilityObserver;
}
function scheduleIdleWork(element, work) {
  if (!maxxerSurfaceActive() || !element.isConnected || queuedElements.has(element)) return;
  queuedElements.add(element);
  idleWorkQueue.push({ element, work });
  scheduleIdleDrain();
}
function scheduleIdleDrain() {
  if (!maxxerSurfaceActive()) {
    idleWorkQueue.length = 0;
    queuedElements = /* @__PURE__ */ new WeakSet();
    idleDrainScheduled = false;
    idleDrainPausedForVisibility = false;
    return;
  }
  if (idleDrainScheduled) return;
  idleDrainScheduled = true;
  const drain = (deadline) => {
    cancelIdleDrain = null;
    idleDrainScheduled = false;
    if (!maxxerSurfaceActive()) {
      idleWorkQueue.length = 0;
      queuedElements = /* @__PURE__ */ new WeakSet();
      idleDrainPausedForVisibility = false;
      return;
    }
    let processedCount = 0;
    const maxThisDrain = maxSurfacesPerIdle();
    while (idleWorkQueue.length > 0 && processedCount < maxThisDrain) {
      if (deadline && processedCount > 0 && deadline.timeRemaining() < 5) break;
      const next = idleWorkQueue.shift();
      if (!next) break;
      queuedElements.delete(next.element);
      if (!maxxerSurfaceActive() || !next.element.isConnected) continue;
      if (document.hidden && next.element.getRootNode() === document) {
        idleWorkQueue.unshift(next);
        queuedElements.add(next.element);
        idleDrainPausedForVisibility = true;
        return;
      }
      const startedAt = performance.now();
      void Promise.resolve(next.work()).finally(() => {
        recordFeatureTiming("miladymaxxer", "idleSurface", startedAt);
      });
      processedCount += 1;
    }
    if (idleWorkQueue.length > 0) scheduleIdleDrain();
  };
  cancelIdleDrain = runtimeScheduler.idle(drain, { timeout: IDLE_PROCESS_TIMEOUT_MS });
}
function isElementNearViewport(element) {
  const rect = element.getBoundingClientRect();
  const height = window.innerHeight || document.documentElement.clientHeight || 0;
  const width = window.innerWidth || document.documentElement.clientWidth || 0;
  if (rect.width <= 0 || rect.height <= 0) return false;
  const margin = visibilityRootMargin();
  return rect.bottom >= -margin && rect.top <= height + margin && rect.right >= -margin && rect.left <= width + margin;
}
function removeProfileLevelBadges() {
  document.querySelector(".miladymaxxer-player-profile-level")?.remove();
  document.querySelector(".miladymaxxer-profile-level")?.remove();
}
function isSelfTrackingDisabled() {
  return document.documentElement.dataset.milxdyVisualDisableSelfTracking === "true";
}
function resolveSelfHandle() {
  const link = document.querySelector(SELF_PROFILE_LINK);
  const href = link?.getAttribute("href");
  const resolved = normalizeAccountScope(href);
  if (resolved && resolved !== selfHandle) {
    selfHandle = resolved;
  }
  if (selfHandle) return selfHandle;
  if (href) {
    selfHandle = normalizeHandle(href);
  }
  return selfHandle;
}
async function loadAccountState(scope) {
  [stats, matchedAccounts, collectedAvatars, playerStats] = await Promise.all([
    loadStats(scope),
    loadMatchedAccounts(scope),
    loadCollectedAvatars(scope),
    loadPlayerStats(scope)
  ]);
}
async function syncAccountScope() {
  const nextScope = resolveSelfHandle();
  if (nextScope === accountScope) return;
  accountScope = nextScope;
  if (accountScope) {
    await migrateLegacyStorageToScope(accountScope);
    await saveActiveAccountScope(accountScope);
  }
  await loadAccountState(accountScope);
  if (!lifecycleActive()) return;
  prevPlayerLevel = getPlayerLevel(playerStats.totalLikesGiven);
  updatePlayerLevelBadge();
  refreshMaxxerPanel();
  scheduleProcessVisibleTweets();
}
function checkReplyXP(_tweet, _author) {
}
function extractDisplayName(userName) {
  for (const span of Array.from(userName.querySelectorAll("span"))) {
    const text = span.textContent?.trim();
    if (!text || text.startsWith("@") || text === "\xB7") continue;
    return text;
  }
  return null;
}
function collectNotificationAvatarEntries(notification) {
  const results = /* @__PURE__ */ new Map();
  for (const container of Array.from(notification.querySelectorAll(NOTIFICATION_AVATAR_CONTAINER))) {
    const testId = container.dataset.testid ?? "";
    const handle = normalizeHandle(testId.replace(/^UserAvatar-Container-/, ""));
    const images = Array.from(container.querySelectorAll(PROFILE_IMAGE));
    const image = images.length > 0 ? images.reduce((largest, img) => {
      const largestSize = (largest.naturalWidth || largest.width || 0) * (largest.naturalHeight || largest.height || 0);
      const imgSize = (img.naturalWidth || img.width || 0) * (img.naturalHeight || img.height || 0);
      return imgSize > largestSize ? img : largest;
    }) : null;
    const source = image?.currentSrc || image?.src;
    if (!handle || !source) continue;
    const normalizedUrl = normalizeProfileImageUrl(source);
    results.set(`${handle}:${normalizedUrl}`, { handle, normalizedUrl, originalUrl: source });
  }
  return Array.from(results.values());
}
function findTweetUrl(tweet) {
  const link = tweet.querySelector(STATUS_LINK);
  return toAbsoluteUrl(link?.getAttribute("href"));
}
function toAbsoluteUrl(value) {
  if (!value) return null;
  try {
    return new URL(value, window.location.origin).toString();
  } catch {
    return null;
  }
}
function incrementMatchStats(result) {
  incrementStat("postsMatched");
  if (result.source === "onnx") {
    incrementStat("modelMatches");
  }
  if (!stats) return;
  stats.lastMatchAt = (/* @__PURE__ */ new Date()).toISOString();
  scheduleLocalStateWrite();
}
function incrementStat(key) {
  if (!stats) return;
  stats[key] += 1;
  scheduleLocalStateWrite();
}
function markAccountCaught(handle) {
  if (!lifecycleActive()) return;
  if (document.documentElement.dataset.milxdyVisualDisableSelfTracking === "true" && handle === resolveSelfHandle()) return;
  if (!matchedAccounts) return;
  const existing = matchedAccounts[handle];
  if (!existing || existing.caught) return;
  existing.caught = true;
  existing.caughtAt = (/* @__PURE__ */ new Date()).toISOString();
  existing.postsLiked += 1;
  const isOnList = settings2.miladyListHandles.includes(handle);
  playerStats.totalLikesGiven += isOnList ? 0.25 : 1;
  schedulePlayerStatsWrite();
  scheduleLocalStateWrite();
  updatePlayerLevelBadge();
  refreshMaxxerPanel();
  playCatchSound();
}
function handleLevelUp(handle, _newLevel) {
  if (!lifecycleActive()) return;
  if (document.documentElement.dataset.milxdyVisualDisableSelfTracking === "true" && handle === resolveSelfHandle()) return;
  if (!matchedAccounts) return;
  const existing = matchedAccounts[handle];
  if (!existing || !existing.caught) return;
  const prevLevel = getLevel(existing.postsLiked);
  existing.postsLiked += 1;
  const newLevel = getLevel(existing.postsLiked);
  const isOnList = settings2.miladyListHandles.includes(handle);
  playerStats.totalLikesGiven += isOnList ? 0.25 : 1;
  schedulePlayerStatsWrite();
  scheduleLocalStateWrite();
  updatePlayerLevelBadge();
  refreshMaxxerPanel();
  if (newLevel > prevLevel) {
    playLevelUpSound();
    const tweet = maxxerElementsForHandle(handle).find((element) => element.dataset.miladymaxxerState === "match");
    if (tweet) {
      triggerLevelUpAnimation(tweet);
    }
  }
}
function observeRemiNetPokeCredits() {
  const pokeCreditListener = (event) => {
    const detail = event.detail;
    const handle = normalizeHandle(typeof detail?.handle === "string" ? detail.handle : null);
    if (!handle) return;
    creditMiladyInteraction(handle);
  };
  window.addEventListener("milxdy:remistats-poke-credit", pokeCreditListener);
  addRuntimeDisposable(() => window.removeEventListener("milxdy:remistats-poke-credit", pokeCreditListener));
}
function creditMiladyInteraction(handle) {
  if (!lifecycleActive()) return;
  if (document.documentElement.dataset.milxdyVisualDisableSelfTracking === "true" && handle === resolveSelfHandle()) return;
  if (!matchedAccounts) return;
  let existing = matchedAccounts[handle];
  if (!existing && settings2.miladyListHandles.includes(handle)) {
    existing = {
      handle,
      displayName: null,
      postsMatched: 1,
      postsLiked: 0,
      lastMatchedAt: (/* @__PURE__ */ new Date()).toISOString(),
      lastDetectionScore: null,
      caught: false,
      caughtAt: null,
      verificationStatus: "unverified"
    };
    matchedAccounts[handle] = existing;
  }
  if (!existing) return;
  if (!existing.caught) {
    markAccountCaught(handle);
    return;
  }
  handleLevelUp(handle, 0);
}
function addToMiladyList(handle) {
  if (!lifecycleActive()) return;
  if (settings2.miladyListHandles.includes(handle)) return;
  settings2 = {
    ...settings2,
    miladyListHandles: [...settings2.miladyListHandles, handle]
  };
  chrome.storage.sync.set({ miladyListHandles: settings2.miladyListHandles });
  if (matchedAccounts && !matchedAccounts[handle]) {
    matchedAccounts[handle] = {
      handle,
      displayName: null,
      postsMatched: 0,
      postsLiked: 0,
      lastMatchedAt: (/* @__PURE__ */ new Date()).toISOString(),
      lastDetectionScore: null,
      caught: true,
      caughtAt: (/* @__PURE__ */ new Date()).toISOString(),
      verificationStatus: "unverified"
    };
    scheduleLocalStateWrite();
    refreshMaxxerPanel();
  } else if (matchedAccounts?.[handle] && !matchedAccounts[handle].caught) {
    matchedAccounts[handle].caught = true;
    matchedAccounts[handle].caughtAt = matchedAccounts[handle].caughtAt ?? (/* @__PURE__ */ new Date()).toISOString();
    scheduleLocalStateWrite();
    refreshMaxxerPanel();
  }
  for (const tweet of maxxerElementsForHandle(handle)) {
    processed.delete(tweet);
    delete tweet.dataset.miladymaxxerState;
    delete tweet.dataset.miladymaxxer;
    clearEffects(tweet);
  }
  scheduleProcessVisibleTweets();
}
function removeFromMiladyList(handle) {
  if (!lifecycleActive()) return;
  if (!settings2.miladyListHandles.includes(handle)) return;
  settings2 = {
    ...settings2,
    miladyListHandles: settings2.miladyListHandles.filter((h) => h !== handle)
  };
  chrome.storage.sync.set({ miladyListHandles: settings2.miladyListHandles });
  if (matchedAccounts?.[handle]) {
    matchedAccounts[handle].caught = false;
    scheduleLocalStateWrite();
    refreshMaxxerPanel();
  }
  for (const tweet of maxxerElementsForHandle(handle)) {
    processed.delete(tweet);
    delete tweet.dataset.miladymaxxerState;
    delete tweet.dataset.miladymaxxer;
    clearEffects(tweet);
  }
  scheduleProcessVisibleTweets();
}
function handleUnlike(handle) {
  if (!lifecycleActive()) return;
  if (!matchedAccounts) return;
  const existing = matchedAccounts[handle];
  if (!existing || !existing.caught || existing.postsLiked <= 0) return;
  existing.postsLiked = Math.max(0, existing.postsLiked - 1);
  const isOnList = settings2.miladyListHandles.includes(handle);
  playerStats.totalLikesGiven = Math.max(0, playerStats.totalLikesGiven - (isOnList ? 0.25 : 1));
  schedulePlayerStatsWrite();
  scheduleLocalStateWrite();
  updatePlayerLevelBadge();
  refreshMaxxerPanel();
}
function recordMatchedAccount(handle, displayName, score) {
  if (!matchedAccounts) return;
  const existing = matchedAccounts[handle];
  matchedAccounts[handle] = {
    handle,
    displayName: displayName ?? existing?.displayName ?? null,
    postsMatched: (existing?.postsMatched ?? 0) + 1,
    postsLiked: existing?.postsLiked ?? 0,
    lastMatchedAt: (/* @__PURE__ */ new Date()).toISOString(),
    lastDetectionScore: score ?? existing?.lastDetectionScore ?? null,
    caught: existing?.caught ?? false,
    caughtAt: existing?.caughtAt ?? null,
    verificationStatus: existing?.verificationStatus ?? "unverified"
  };
  scheduleLocalStateWrite();
  refreshMaxxerPanel();
}
function recordCollectedAvatar(input) {
  if (!collectedAvatars) return;
  const existing = collectedAvatars[input.normalizedUrl];
  const now = (/* @__PURE__ */ new Date()).toISOString();
  collectedAvatars[input.normalizedUrl] = {
    normalizedUrl: input.normalizedUrl,
    originalUrl: input.originalUrl || existing?.originalUrl || input.normalizedUrl,
    handles: mergeUniqueStrings(existing?.handles, input.author?.handle ?? null, true),
    displayNames: mergeUniqueStrings(existing?.displayNames, input.author?.displayName ?? null, false),
    sourceSurfaces: mergeUniqueStrings(existing?.sourceSurfaces, input.sourceSurface, false),
    seenCount: (existing?.seenCount ?? 0) + 1,
    firstSeenAt: existing?.firstSeenAt ?? now,
    lastSeenAt: now,
    exampleProfileUrl: existing?.exampleProfileUrl ?? (input.author ? toAbsoluteUrl(`/${input.author.handle}`) : null),
    exampleNotificationUrl: existing?.exampleNotificationUrl ?? input.exampleNotificationUrl,
    exampleTweetUrl: existing?.exampleTweetUrl ?? input.exampleTweetUrl,
    heuristicMatch: typeof input.result?.matched === "boolean" ? input.result.matched : existing?.heuristicMatch ?? null,
    heuristicSource: input.result?.source ?? existing?.heuristicSource ?? null,
    heuristicScore: typeof input.result?.score === "number" ? input.result.score : existing?.heuristicScore ?? null,
    heuristicTokenId: typeof input.result?.tokenId === "number" ? input.result.tokenId : existing?.heuristicTokenId ?? null,
    whitelisted: input.whitelisted || existing?.whitelisted === true
  };
  scheduleLocalStateWrite();
  refreshMaxxerPanel();
}
function scheduleLocalStateWrite() {
  if (localStateWriteScheduled || !stats || !matchedAccounts || !collectedAvatars) return;
  localStateWriteScheduled = true;
  runtimeScheduler.timeout(async () => {
    localStateWriteScheduled = false;
    if (!lifecycleActive()) return;
    if (!stats || !matchedAccounts || !collectedAvatars) return;
    await Promise.all([
      saveStats(stats, accountScope),
      saveMatchedAccounts(matchedAccounts, accountScope),
      saveCollectedAvatars(collectedAvatars, accountScope)
    ]);
  }, 250);
}
function schedulePlayerStatsWrite() {
  if (playerStatsWriteScheduled) return;
  playerStatsWriteScheduled = true;
  runtimeScheduler.timeout(async () => {
    playerStatsWriteScheduled = false;
    if (!lifecycleActive()) return;
    await savePlayerStats(playerStats, accountScope);
  }, 250);
}
var prevPlayerLevel = 0;
function updatePlayerLevelBadge() {
  for (const badge of Array.from(document.querySelectorAll(".miladymaxxer-player-level"))) {
    badge.remove();
  }
  if (!maxxerSurfaceActive()) {
    clearProfileMaxxerState();
    return;
  }
  const progress = getPlayerLevelProgress(playerStats.totalLikesGiven);
  const newLevel = progress.level;
  if (newLevel > prevPlayerLevel && prevPlayerLevel > 0) {
    playLevelUpSound();
    void sendMaxxerMessage({ type: "milady:levelup", level: newLevel }, "level up");
  }
  prevPlayerLevel = newLevel;
}
function mergeUniqueStrings(existing, incoming, normalizeHandles) {
  const values = new Set(existing ?? []);
  const normalized = incoming ? normalizeHandles ? normalizeHandle(incoming) : incoming.trim() : "";
  if (normalized) {
    values.add(normalized);
  }
  return Array.from(values).sort((left, right) => left.localeCompare(right));
}
function isFilterMode(value) {
  return value === "off" || value === "milady" || value === "debug";
}
async function hasRemiStatsBeetles(handle) {
  if (!settings2.includeRemiStatsBeetles && !settings2.hideNonMiladyOrBeetlePosts) return false;
  const normalized = normalizeHandle(handle);
  if (!normalized) return false;
  let cached = remiStatsBeetleCache.get(normalized);
  if (!cached) {
    cached = fetchRemiStatsBeetles(normalized);
    remiStatsBeetleCache.set(normalized, cached);
  }
  return cached;
}
async function fetchRemiStatsBeetles(handle) {
  if (!lifecycleActive()) return false;
  try {
    const response = await runtimeSendMessage({ type: "reminetIdentity:getProfile", xHandle: handle }, "miladymaxxer identity lookup");
    if (!lifecycleActive()) return false;
    if (!response?.ok) return false;
    const beetles = Number(response.profile?.beetleCount);
    return Number.isFinite(beetles) && beetles > 0;
  } catch {
    return false;
  }
}
function sendMaxxerMessage(message, label) {
  if (!lifecycleActive()) return;
  void runtimeSendMessage(message, `miladymaxxer ${label}`);
}
function observeStorage() {
  const storageListener = (changes, area) => {
    if (!lifecycleActive()) return;
    const statsKey = storageKeyForScope("stats", accountScope);
    const matchedAccountsKey = storageKeyForScope("matchedAccounts", accountScope);
    const collectedAvatarsKey = storageKeyForScope("collectedAvatars", accountScope);
    const playerStatsKey = storageKeyForScope("playerStats", accountScope);
    if (area === "sync" && (changes.mode || changes.whitelistHandles || changes.miladyListHandles || changes.includeRemiStatsBeetles || changes.hideNonMiladyOrBeetlePosts || changes.soundEnabled || changes.showLevelBadge || changes.cardTheme)) {
      const nextMode = changes.mode?.newValue;
      const nextIncludeRemiStatsBeetles = changes.includeRemiStatsBeetles?.newValue;
      const nextHideNonMiladyOrBeetlePosts = changes.hideNonMiladyOrBeetlePosts?.newValue;
      const nextSoundEnabled = changes.soundEnabled?.newValue;
      const nextShowLevelBadge = changes.showLevelBadge?.newValue;
      const nextCardTheme = changes.cardTheme?.newValue;
      const validThemes = ["full", "no-premium", "silver-only", "off"];
      settings2 = {
        mode: isFilterMode(nextMode) ? nextMode : settings2.mode,
        whitelistHandles: normalizeWhitelistHandles(
          changes.whitelistHandles?.newValue ?? settings2.whitelistHandles
        ),
        miladyListHandles: normalizeWhitelistHandles(
          changes.miladyListHandles?.newValue ?? settings2.miladyListHandles
        ),
        includeRemiStatsBeetles: typeof nextIncludeRemiStatsBeetles === "boolean" ? nextIncludeRemiStatsBeetles : settings2.includeRemiStatsBeetles,
        hideNonMiladyOrBeetlePosts: typeof nextHideNonMiladyOrBeetlePosts === "boolean" ? nextHideNonMiladyOrBeetlePosts : settings2.hideNonMiladyOrBeetlePosts,
        soundEnabled: typeof nextSoundEnabled === "boolean" ? nextSoundEnabled : settings2.soundEnabled,
        showLevelBadge: typeof nextShowLevelBadge === "boolean" ? nextShowLevelBadge : settings2.showLevelBadge,
        cardTheme: isCardTheme2(nextCardTheme, validThemes) ? nextCardTheme : settings2.cardTheme
      };
      setSoundSettings(settings2);
      scheduleProcessVisibleTweets();
    }
    if (area === "local" && (changes[RESKIN_PROFILE_KEY] || changes[VISUAL_THEME_KEY])) {
      scheduleVisualRefresh();
    }
    if (area === "local" && changes[statsKey]) {
      stats = normalizeStats(changes[statsKey].newValue);
      refreshMaxxerPanel();
    }
    if (area === "local" && changes[matchedAccountsKey]) {
      matchedAccounts = normalizeMatchedAccounts(changes[matchedAccountsKey].newValue);
      refreshMaxxerPanel();
    }
    if (area === "local" && changes[collectedAvatarsKey]) {
      collectedAvatars = normalizeCollectedAvatars(changes[collectedAvatarsKey].newValue);
      refreshMaxxerPanel();
    }
    if (area === "local" && changes[playerStatsKey]) {
      const raw = changes[playerStatsKey].newValue;
      const candidate = raw && typeof raw === "object" ? raw : null;
      playerStats = candidate ? { totalLikesGiven: typeof candidate.totalLikesGiven === "number" ? candidate.totalLikesGiven : 0 } : DEFAULT_PLAYER_STATS;
      updatePlayerLevelBadge();
      refreshMaxxerPanel();
    }
  };
  chrome.storage.onChanged.addListener(storageListener);
  addRuntimeDisposable(() => chrome.storage.onChanged.removeListener(storageListener));
}
function isCardTheme2(value, validThemes) {
  return typeof value === "string" && validThemes.includes(value);
}
export {
  boot,
  close,
  disable,
  dispose,
  onRouteChange,
  onSurface,
  open
};
