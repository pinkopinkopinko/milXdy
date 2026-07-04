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

// src/features/rootVisuals/content.ts
var postSoundContext = null;
var visualTheme = DEFAULT_VISUAL_THEME;
var xUnreadNotifications = /* @__PURE__ */ new WeakSet();
var clickedNotificationKeys = /* @__PURE__ */ new WeakMap();
var SHOW_NEW_POSTS_RE = /show\s+\d+\s+posts?/i;
var HOME_LOGO_REPLACEMENT_CLASS = "milady-logo-replacement";
var HOME_LOGO_BACKGROUND_CLASS = "milxdy-home-logo-background";
var booted = false;
var loadUserActionApp = async () => null;
var queueNotificationSurface = null;
var queueTweetSurface = null;
var refreshHomeLogo = null;
var rootVisualClickHandlers = /* @__PURE__ */ new Set();
var rootVisualClickListenerInstalled = false;
function addRootVisualClickHandler(context, handler) {
  rootVisualClickHandlers.add(handler);
  if (!rootVisualClickListenerInstalled) {
    document.addEventListener("click", dispatchRootVisualClick, true);
    rootVisualClickListenerInstalled = true;
  }
  context.addDisposable(() => {
    rootVisualClickHandlers.delete(handler);
    if (rootVisualClickHandlers.size === 0 && rootVisualClickListenerInstalled) {
      document.removeEventListener("click", dispatchRootVisualClick, true);
      rootVisualClickListenerInstalled = false;
    }
  });
}
function dispatchRootVisualClick(event) {
  for (const handler of Array.from(rootVisualClickHandlers)) handler(event);
}
async function boot(context) {
  if (booted) return;
  booted = true;
  loadUserActionApp = context.loadAppById;
  await loadVisualTheme();
  if (context.signal.aborted) return;
  const storageListener = (changes, area) => {
    if (area !== "local" || !changes[RESKIN_PROFILE_KEY] && !changes[VISUAL_THEME_KEY]) return;
    void loadVisualTheme().then(() => refreshHomeLogo?.());
  };
  chrome.storage.onChanged.addListener(storageListener);
  context.addDisposable(() => chrome.storage.onChanged.removeListener(storageListener));
  setupMaxPostSound(context);
  injectHomeLogoStyles();
  setupHomeLogoReplacement(context);
  setupShowNewPostsMarkers();
  setupTweetPngShareActions(context);
  setupNotificationUnreadMarkers(context);
  setupOrphanReplyMarkers(context);
}
function onSurface(surface) {
  if (surface.kind === "tweet") queueTweetSurface?.(surface.element);
  if (surface.kind === "notification") queueNotificationSurface?.(surface.element);
}
function onRouteChange() {
  refreshHomeLogo?.();
}
function disable() {
  document.querySelector("#milxdy-tweet-png-modal")?.remove();
}
function dispose() {
  disable();
  postSoundContext?.close?.().catch(() => void 0);
  postSoundContext = null;
  loadUserActionApp = async () => null;
  refreshHomeLogo = null;
  queueTweetSurface = null;
  rootVisualClickHandlers.clear();
  if (rootVisualClickListenerInstalled) {
    document.removeEventListener("click", dispatchRootVisualClick, true);
    rootVisualClickListenerInstalled = false;
  }
  booted = false;
}
async function loadVisualTheme() {
  const stored = await chrome.storage.local.get({
    [RESKIN_PROFILE_KEY]: DEFAULT_RESKIN_PROFILE,
    [VISUAL_THEME_KEY]: DEFAULT_VISUAL_THEME
  }).catch(() => ({}));
  const profile = normalizeReskinProfile(stored[RESKIN_PROFILE_KEY]);
  visualTheme = normalizeVisualTheme(stored[VISUAL_THEME_KEY], profile);
}
function setupMaxPostSound(context) {
  let lastPostSoundButton = null;
  let lastPostSoundAt = 0;
  const playPostButtonSound = (button) => {
    const now = performance.now();
    if (button === lastPostSoundButton && now - lastPostSoundAt < 250) return;
    lastPostSoundButton = button;
    lastPostSoundAt = now;
    playPostSendSound();
  };
  const postSoundsEnabled = () => document.documentElement.dataset.milxdyVisualPostSound !== "false";
  const clickListener = (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (target?.closest('header[role="banner"] nav a, [data-testid^="AppTabBar_"]')) {
      if (document.documentElement.dataset.milxdyVisualSidebarSound !== "false") playPostSendSound(0.45);
      return;
    }
    const newPostsButton = target?.closest('[role="button"], button');
    if (newPostsButton && SHOW_NEW_POSTS_RE.test(newPostsButton.textContent || "")) {
      if (document.documentElement.dataset.milxdyVisualNewPostsSound !== "false") playPostSendSound(0.55);
      return;
    }
    if (!postSoundsEnabled()) return;
    const button = target?.closest('[data-testid="tweetButton"], [data-testid="tweetButtonInline"]');
    if (!button || button.getAttribute("aria-disabled") === "true") return;
    playPostButtonSound(button);
  };
  addRootVisualClickHandler(context, clickListener);
  const keydownListener = (event) => {
    if (!postSoundsEnabled()) return;
    if (event.key !== "Enter" && event.key !== " ") return;
    const target = event.target instanceof Element ? event.target : document.activeElement;
    const button = target?.closest('[data-testid="tweetButton"], [data-testid="tweetButtonInline"]');
    if (!button || button.getAttribute("aria-disabled") === "true") return;
    playPostButtonSound(button);
  };
  document.addEventListener("keydown", keydownListener, true);
  context.addDisposable(() => document.removeEventListener("keydown", keydownListener, true));
}
function setupHomeLogoReplacement(context) {
  let frameId = null;
  const replace = () => replaceHomeLogo();
  const scheduleReplaceFrame = () => {
    if (frameId !== null) return;
    frameId = window.requestAnimationFrame(() => {
      frameId = null;
      if (!context.signal.aborted) replace();
    });
  };
  const retryCancels = /* @__PURE__ */ new Set();
  const scheduleReplace = (delayMs) => {
    let cancel = null;
    cancel = context.scheduler.timeout(() => {
      if (cancel) retryCancels.delete(cancel);
      if (!context.signal.aborted) replace();
    }, delayMs);
    retryCancels.add(cancel);
  };
  const scheduleBootRetries = () => {
    for (const delayMs of [120, 500, 1500, 3200]) scheduleReplace(delayMs);
  };
  replace();
  scheduleBootRetries();
  const refresh = () => {
    replace();
    scheduleBootRetries();
  };
  refreshHomeLogo = refresh;
  window.addEventListener("resize", scheduleReplaceFrame, { passive: true });
  const themeObserver = new MutationObserver(scheduleReplaceFrame);
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "style", "data-color-mode", "data-theme", "data-milxdy-x-theme"] });
  if (document.body) themeObserver.observe(document.body, { attributes: true, attributeFilter: ["class", "style", "data-color-mode", "data-theme"] });
  const observeHeaderResize = () => {
    const header = document.querySelector('header[role="banner"]');
    const homeLink = document.querySelector('h1 a[href="/home"], h1 a[aria-label="X"][role="link"]');
    if (header) resizeObserver?.observe(header);
    if (homeLink) resizeObserver?.observe(homeLink);
  };
  const navigationObserver = new MutationObserver((mutations) => {
    if (!mutations.some(mutationMayAffectHomeLogoLayout)) return;
    observeHeaderResize();
    scheduleReplaceFrame();
  });
  navigationObserver.observe(document.body || document.documentElement, {
    attributes: true,
    attributeFilter: ["aria-current", "aria-label", "class", "href", "role"],
    childList: true,
    subtree: true
  });
  const resizeObserver = typeof ResizeObserver === "function" ? new ResizeObserver(scheduleReplaceFrame) : null;
  observeHeaderResize();
  context.addDisposable(() => {
    for (const cancel of Array.from(retryCancels)) cancel();
    retryCancels.clear();
    if (frameId !== null) {
      window.cancelAnimationFrame(frameId);
      frameId = null;
    }
    window.removeEventListener("resize", scheduleReplaceFrame);
    themeObserver.disconnect();
    navigationObserver.disconnect();
    resizeObserver?.disconnect();
    if (refreshHomeLogo === refresh) refreshHomeLogo = null;
  });
}
function mutationMayAffectHomeLogoLayout(mutation) {
  const target = mutation.target instanceof Element ? mutation.target : null;
  if (target && elementMayAffectHomeLogoLayout(target)) return true;
  for (const node of Array.from(mutation.addedNodes)) {
    if (node instanceof Element && elementMayAffectHomeLogoLayout(node)) return true;
  }
  for (const node of Array.from(mutation.removedNodes)) {
    if (node instanceof Element && elementMayAffectHomeLogoLayout(node)) return true;
  }
  return false;
}
function elementMayAffectHomeLogoLayout(element) {
  if (element.matches('header[role="banner"], h1, h1 a[href="/home"], h1 a[aria-label="X"][role="link"], nav, nav a, [data-testid^="AppTabBar_"]')) return true;
  return Boolean(element.closest('header[role="banner"], h1'));
}
function replaceHomeLogo() {
  const homeLink = document.querySelector('h1 a[href="/home"], h1 a[aria-label="X"][role="link"]');
  if (!homeLink) return;
  removeLegacyMaxxerLogoArtifacts(homeLink);
  homeLink.style.overflow = "visible";
  let parent = homeLink.parentElement;
  for (let i = 0; i < 4 && parent; i += 1) {
    parent.style.overflow = "visible";
    parent = parent.parentElement;
  }
  let wrapper = homeLink.querySelector("[data-milxdy-home-logo-wrapper='true']");
  if (!wrapper) {
    wrapper = document.createElement("div");
    wrapper.dataset.milxdyHomeLogoWrapper = "true";
    wrapper.style.cssText = `
      position: relative;
      display: inline-block;
      z-index: 10000;
    `;
    homeLink.prepend(wrapper);
  }
  let background = wrapper.querySelector(`.${HOME_LOGO_BACKGROUND_CLASS}`);
  if (!background) {
    background = document.createElement("span");
    background.className = HOME_LOGO_BACKGROUND_CLASS;
    background.setAttribute("aria-hidden", "true");
    wrapper.prepend(background);
  }
  let foreground = wrapper.querySelector(`.${HOME_LOGO_REPLACEMENT_CLASS}`);
  if (!foreground) {
    foreground = document.createElement("img");
    foreground.className = HOME_LOGO_REPLACEMENT_CLASS;
    foreground.alt = "milXdy";
    wrapper.appendChild(foreground);
  }
  updateHomeLogoVariant(homeLink, wrapper, background, foreground);
  Array.from(homeLink.children).forEach((child) => {
    if (child !== wrapper) child.style.display = "none";
  });
}
function removeLegacyMaxxerLogoArtifacts(homeLink) {
  for (const child of Array.from(homeLink.children)) {
    const element = child;
    if (element.dataset.milxdyHomeLogoWrapper === "true") continue;
    if (element.querySelector(`img.${HOME_LOGO_REPLACEMENT_CLASS}:not([data-milxdy-home-logo-variant])`)) {
      element.remove();
    }
  }
}
function updateHomeLogoVariant(homeLink, wrapper, background, foreground) {
  const fullNavigation = homeLinkHasVisibleNavigationLabels(homeLink);
  const variant = fullNavigation ? "wide" : "square";
  const foregroundSrc = chrome.runtime.getURL(fullNavigation ? "brand/milxdy-home-logo-wide-fg.png" : "brand/milxdy-home-logo-fg.png");
  const backgroundMaskSrc = chrome.runtime.getURL(fullNavigation ? "brand/milxdy-home-logo-wide-bg-mask.png" : "brand/milxdy-home-logo-bg-mask.png");
  if (foreground.src !== foregroundSrc) foreground.src = foregroundSrc;
  foreground.dataset.milxdyHomeLogoVariant = variant;
  wrapper.dataset.milxdyHomeLogoVariant = variant;
  homeLink.style.display = "inline-flex";
  homeLink.style.alignItems = "center";
  homeLink.style.justifyContent = fullNavigation ? "flex-start" : "center";
  homeLink.style.minWidth = fullNavigation ? "230px" : "46px";
  homeLink.style.minHeight = fullNavigation ? "62px" : "46px";
  homeLink.style.backgroundColor = "transparent";
  wrapper.style.cssText = `
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex: 0 0 auto;
    z-index: 10000;
    border-radius: 0;
    transition: none;
    overflow: visible;
  `;
  wrapper.style.width = fullNavigation ? "220px" : "38px";
  wrapper.style.height = fullNavigation ? "54px" : "38px";
  wrapper.style.transform = fullNavigation ? "translate(0, 1px)" : "translate(1px, 1px)";
  background.style.cssText = `
    position: absolute;
    inset: 0;
    display: block;
    width: 100%;
    height: 100%;
    background: ${resolveHomeLogoAccentColor()};
    -webkit-mask-image: url("${backgroundMaskSrc}");
    mask-image: url("${backgroundMaskSrc}");
    -webkit-mask-repeat: no-repeat;
    mask-repeat: no-repeat;
    -webkit-mask-position: center;
    mask-position: center;
    -webkit-mask-size: 100% 100%;
    mask-size: 100% 100%;
    pointer-events: none;
  `;
  foreground.style.cssText = fullNavigation ? `
      position: relative;
      z-index: 1;
      width: 100%;
      height: 100%;
      display: block;
      object-fit: contain;
      image-rendering: auto;
      transition: none;
      cursor: pointer;
    ` : `
      position: relative;
      z-index: 1;
      width: 100%;
      height: 100%;
      display: block;
      object-fit: contain;
      image-rendering: auto;
      transition: none;
      cursor: pointer;
    `;
}
function homeLinkHasVisibleNavigationLabels(homeLink) {
  const header = homeLink.closest('header[role="banner"]');
  if (!header) return false;
  const navText = Array.from(header.querySelectorAll('nav a span, [data-testid^="AppTabBar_"] span')).some((span) => {
    const text = (span.textContent || "").trim();
    if (!/^(Home|Explore|Notifications|Messages|Grok|Premium|Profile|More)$/i.test(text)) return false;
    const rect = span.getBoundingClientRect();
    const style = window.getComputedStyle(span);
    return rect.width > 20 && rect.height > 8 && style.display !== "none" && style.visibility !== "hidden";
  });
  return navText;
}
function resolveHomeLogoAccentColor() {
  if (document.documentElement.dataset.milxdyReskinProfile !== "max") return "#1d9bf0";
  const storedColor = detectStoredXAccentColor();
  if (storedColor) return storedColor;
  const sampledColor = sampleXAccentColor();
  if (sampledColor) return sampledColor;
  switch (visualTheme.tweetPngBorderPalette) {
    case "green":
      return "#3f6f16";
    case "blue":
      return "#1d9bf0";
    case "purple":
      return "#7856ff";
    case "gray":
    default:
      return "#3f6f16";
  }
}
function detectStoredXAccentColor() {
  const directKeys = ["color", "accentColor", "accent_color", "themeColor", "twitterAccentColor"];
  for (const key of directKeys) {
    const color = normalizeXAccentColor(localStorage.getItem(key));
    if (color) return color;
  }
  const settings = parseJsonObject(localStorage.getItem("rweb.settings"));
  if (!settings) return null;
  for (const key of directKeys) {
    const color = normalizeXAccentColor(settings[key]);
    if (color) return color;
  }
  return null;
}
function normalizeXAccentColor(value) {
  if (typeof value !== "string") return null;
  const normalized = value.trim().toLowerCase();
  if (!normalized) return null;
  if (/^#[0-9a-f]{3,8}$/i.test(normalized) || /^rgba?\(/i.test(normalized)) return normalized;
  switch (normalized.replace(/[^a-z]/g, "")) {
    case "blue":
      return "#1d9bf0";
    case "yellow":
      return "#ffd400";
    case "pink":
      return "#f91880";
    case "purple":
      return "#7856ff";
    case "orange":
      return "#ff7a00";
    case "green":
      return "#00ba7c";
    default:
      return null;
  }
}
function sampleXAccentColor() {
  const selectors = [
    'header[role="banner"] nav a[aria-current="page"]',
    'header[role="banner"] [data-testid^="AppTabBar_"][aria-current="page"]',
    'header[role="banner"] [data-testid="SideNav_NewTweet_Button"]',
    '[data-testid="primaryColumn"] [role="tab"][aria-selected="true"]'
  ];
  for (const selector of selectors) {
    const element = document.querySelector(selector);
    const color = element ? firstUsableAccentColor(element) : null;
    if (color) return color;
  }
  const header = document.querySelector('header[role="banner"]');
  return header ? firstUsableAccentColor(header) : null;
}
function firstUsableAccentColor(root) {
  const candidates = [root, ...Array.from(root.querySelectorAll("svg, path, span, div"))].slice(0, 80);
  for (const candidate of candidates) {
    const style = getComputedStyle(candidate);
    for (const value of [style.color, style.fill, style.stroke, style.backgroundColor, style.borderColor]) {
      if (isUsableAccentColor(value)) return value;
    }
  }
  return null;
}
function isUsableAccentColor(value) {
  if (!value) return false;
  const normalized = value.trim().toLowerCase();
  if (!normalized || normalized === "transparent" || normalized === "currentcolor" || normalized === "none") return false;
  const match = normalized.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/i);
  if (!match) return /^#[0-9a-f]{3,8}$/i.test(normalized);
  const red = Number(match[1]);
  const green = Number(match[2]);
  const blue = Number(match[3]);
  const alpha = match[4] === void 0 ? 1 : Number(match[4]);
  if (alpha < 0.25) return false;
  const max = Math.max(red, green, blue);
  const min = Math.min(red, green, blue);
  if (max - min < 28) return false;
  if (red < 35 && green < 35 && blue < 35) return false;
  if (red > 220 && green > 220 && blue > 220) return false;
  return true;
}
function injectHomeLogoStyles() {
  if (document.getElementById("milxdy-home-logo-styles")) return;
  const style = document.createElement("style");
  style.id = "milxdy-home-logo-styles";
  style.textContent = `
    h1 a[href="/home"]:has(.${HOME_LOGO_REPLACEMENT_CLASS}),
    h1 a[aria-label="X"][role="link"]:has(.${HOME_LOGO_REPLACEMENT_CLASS}) {
      background-color: transparent !important;
      box-shadow: none !important;
      transition: none !important;
    }

    h1 a[href="/home"]:has(.${HOME_LOGO_REPLACEMENT_CLASS}):hover,
    h1 a[aria-label="X"][role="link"]:has(.${HOME_LOGO_REPLACEMENT_CLASS}):hover {
      background-color: transparent !important;
      box-shadow: none !important;
    }

    .${HOME_LOGO_REPLACEMENT_CLASS} {
      filter: none !important;
      transform: none !important;
    }

    .${HOME_LOGO_BACKGROUND_CLASS} {
      filter: saturate(0.85) brightness(1.08);
    }
  `;
  document.documentElement.appendChild(style);
}
function setupShowNewPostsMarkers() {
  for (const button of document.querySelectorAll('[role="button"], button')) {
    markShowNewPostsButton(button);
  }
}
function markShowNewPostsButton(button) {
  if (!button.isConnected) return;
  const isShowNewPosts = SHOW_NEW_POSTS_RE.test(button.textContent || "");
  if (isShowNewPosts) button.dataset.milxdyShowNewPosts = "true";
  else if (button.dataset.milxdyShowNewPosts === "true") delete button.dataset.milxdyShowNewPosts;
}
function setupTweetPngShareActions(context) {
  injectTweetPngStyles();
  let pendingShareTweet = null;
  let menuObserver = null;
  let cancelMenuObserverTimer = null;
  const cancelTimers = /* @__PURE__ */ new Set();
  const cancelPendingTimers = () => {
    for (const cancel of Array.from(cancelTimers)) cancel();
    cancelTimers.clear();
  };
  const scheduleTimeout = (callback, delayMs) => {
    let cancel = null;
    cancel = context.scheduler.timeout(() => {
      if (cancel) cancelTimers.delete(cancel);
      if (!context.signal.aborted) callback();
    }, delayMs);
    cancelTimers.add(cancel);
  };
  const stopMenuObserver = () => {
    menuObserver?.disconnect();
    menuObserver = null;
    cancelMenuObserverTimer?.();
    cancelMenuObserverTimer = null;
  };
  const observeShareMenuBriefly = () => {
    stopMenuObserver();
    menuObserver = new MutationObserver(() => {
      if (pendingShareTweet && injectTweetPngShareMenuItem(pendingShareTweet, context, scheduleTimeout)) stopMenuObserver();
    });
    menuObserver.observe(document.body || document.documentElement, { childList: true, subtree: true });
    cancelMenuObserverTimer = context.scheduler.timeout(stopMenuObserver, 1200);
  };
  const tweetPngClickListener = (event) => {
    const target = event.target instanceof Element ? event.target : null;
    const share = target?.closest('[data-testid="share"], [aria-label*="Share"], [aria-label*="share"]');
    if (!share || share.closest('[data-testid="quoteTweet"]')) return;
    const tweet = share.closest('article[data-testid="tweet"]');
    if (!tweet) return;
    pendingShareTweet = { tweet, statusUrl: findStatusUrl(tweet) };
    observeShareMenuBriefly();
    scheduleTimeout(() => {
      if (injectTweetPngShareMenuItem(pendingShareTweet, context, scheduleTimeout)) stopMenuObserver();
    }, 80);
  };
  addRootVisualClickHandler(context, tweetPngClickListener);
  context.addDisposable(cancelPendingTimers);
  context.addDisposable(stopMenuObserver);
}
function injectTweetPngShareMenuItem(shareContext, runtimeContext, scheduleTimeout) {
  if (runtimeContext.signal.aborted || !shareContext?.tweet.isConnected) return false;
  const menu = Array.from(document.querySelectorAll('[role="menu"]')).find((candidate) => candidate.offsetParent !== null && !candidate.querySelector('[data-milxdy-tweet-png-menu-item="true"]'));
  if (!menu) return false;
  const reference = menu.querySelector('[role="menuitem"]');
  if (!reference?.parentElement) return false;
  const item = reference.cloneNode(true);
  item.dataset.milxdyTweetPngMenuItem = "true";
  item.setAttribute("role", "menuitem");
  item.setAttribute("tabindex", "0");
  setTweetPngMenuItemState(item, "Copy tweet as PNG");
  item.addEventListener("click", async (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (item.dataset.milxdyTweetPngBusy === "true") return;
    item.dataset.milxdyTweetPngBusy = "true";
    setTweetPngMenuItemState(item, "Copying...");
    try {
      await copyTweetPngFromTweet(shareContext.tweet, shareContext.statusUrl);
      setTweetPngMenuItemState(item, "Copied PNG");
    } catch {
      setTweetPngMenuItemState(item, "Copy failed");
    } finally {
      const reset = () => {
        if (runtimeContext.signal.aborted) return;
        delete item.dataset.milxdyTweetPngBusy;
        if (item.isConnected) setTweetPngMenuItemState(item, "Copy tweet as PNG");
      };
      scheduleTimeout(reset, 1400);
    }
  });
  reference.parentElement.insertBefore(item, reference);
  return true;
}
function setTweetPngMenuItemState(item, label) {
  item.replaceChildren(tweetPngMenuIcon(), document.createTextNode(label));
}
function tweetPngMenuIcon() {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("class", "milxdy-tweet-png-menu-icon");
  svg.innerHTML = `
    <path d="M5 3.75h14A1.25 1.25 0 0 1 20.25 5v14A1.25 1.25 0 0 1 19 20.25H5A1.25 1.25 0 0 1 3.75 19V5A1.25 1.25 0 0 1 5 3.75Z" fill="none" stroke="currentColor" stroke-width="1.8"/>
    <path d="M6.75 16.75 10.2 13.3a1 1 0 0 1 1.42 0l1.13 1.13 2.23-2.23a1 1 0 0 1 1.42 0l.85.85" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"/>
    <circle cx="8.4" cy="8.4" r="1.35" fill="currentColor"/>
  `;
  return svg;
}
async function copyTweetPngFromTweet(tweet, statusUrl) {
  const module = await loadUserActionApp("tweetPng", "userAction:tweetPngShare");
  await module.copyTweetPngFromTweet(tweet, statusUrl);
}
function findStatusUrl(tweet) {
  const link = Array.from(tweet.querySelectorAll('a[href*="/status/"]')).find((anchor) => !anchor.closest('[data-testid="quoteTweet"]'));
  return link?.href || null;
}
function injectTweetPngStyles() {
  if (document.getElementById("milxdy-tweet-png-styles")) return;
  const style = document.createElement("style");
  style.id = "milxdy-tweet-png-styles";
  style.textContent = `
    [data-milxdy-tweet-png-menu-item="true"] {
      align-items: center !important;
      display: flex !important;
      gap: 12px !important;
      transition: background-color 120ms ease, color 120ms ease, transform 80ms ease !important;
    }
    [data-milxdy-tweet-png-menu-item="true"]:hover,
    [data-milxdy-tweet-png-menu-item="true"]:focus-visible {
      background: rgba(15, 20, 25, 0.1) !important;
      color: inherit !important;
    }
    [data-milxdy-tweet-png-menu-item="true"]:active,
    [data-milxdy-tweet-png-menu-item="true"][data-milxdy-tweet-png-busy="true"] {
      background: rgba(15, 20, 25, 0.16) !important;
      color: inherit !important;
      transform: translateY(1px) !important;
    }
    .milxdy-tweet-png-menu-icon {
      flex: 0 0 auto;
      height: 20px;
      width: 20px;
    }
  `;
  document.documentElement.appendChild(style);
}
function setupNotificationUnreadMarkers(context) {
  const pending = /* @__PURE__ */ new Set();
  let rafId = 0;
  const flush = () => {
    rafId = 0;
    if (context.signal.aborted) return;
    const notifications = Array.from(pending);
    pending.clear();
    for (const queued of notifications) markNotificationUnread(queued);
  };
  const queueNotification = (notification) => {
    pending.add(notification);
    if (rafId) return;
    rafId = window.requestAnimationFrame(flush);
  };
  const notificationClickListener = (event) => {
    const target = event.target instanceof Element ? event.target : null;
    const notification = target?.closest('article[data-testid="notification"]');
    if (!notification) return;
    xUnreadNotifications.delete(notification);
    clickedNotificationKeys.set(notification, notificationReadKey(notification));
    notification.dataset.milxdyNotificationUnread = "false";
    notification.dataset.milxdyNotificationUnreadSource = "clicked";
    const cell = notification.closest('[data-testid="cellInnerDiv"]');
    if (cell) cell.dataset.milxdyNotificationUnread = "false";
    if (cell) cell.dataset.milxdyNotificationUnreadSource = "clicked";
  };
  addRootVisualClickHandler(context, notificationClickListener);
  for (const notification of document.querySelectorAll('article[data-testid="notification"]')) {
    queueNotification(notification);
  }
  queueNotificationSurface = queueNotification;
  context.addDisposable(() => {
    if (rafId) window.cancelAnimationFrame(rafId);
    rafId = 0;
    pending.clear();
    if (queueNotificationSurface === queueNotification) queueNotificationSurface = null;
  });
}
function markNotificationUnread(notification) {
  if (!notification.isConnected) return;
  const cell = notification.closest('[data-testid="cellInnerDiv"]');
  const unreadSource = getUnreadNotificationSource(notification, cell);
  const unread = Boolean(unreadSource);
  if (unread && unreadSource !== "previous-x-unread") xUnreadNotifications.add(notification);
  if (unread) clickedNotificationKeys.delete(notification);
  notification.dataset.milxdyNotificationUnread = String(unread);
  notification.dataset.milxdyNotificationUnreadSource = unreadSource || "none";
  if (cell) cell.dataset.milxdyNotificationUnread = String(unread);
  if (cell) cell.dataset.milxdyNotificationUnreadSource = unreadSource || "none";
}
function getUnreadNotificationSource(notification, cell) {
  if (clickedNotificationKeys.get(notification) === notificationReadKey(notification)) return null;
  const labelText = [
    notification.getAttribute("aria-label"),
    cell?.getAttribute("aria-label"),
    notification.querySelector('[aria-label*="Unread"], [aria-label*="unread"], [aria-label*="New"], [aria-label*="new"]')?.getAttribute("aria-label")
  ].filter(Boolean).join(" ");
  if (/\b(unread|new notification|new notifications)\b/i.test(labelText)) return "aria";
  const markerSource = getUnreadMarkerSource(notification, cell);
  if (markerSource) return markerSource;
  const candidates = [
    cell,
    cell?.firstElementChild,
    notification,
    notification.parentElement,
    ...Array.from((cell || notification).querySelectorAll("div, article")).slice(0, 24)
  ].filter((element) => Boolean(element));
  for (const element of candidates) {
    if (element instanceof HTMLElement && isTwitterUnreadBackground(element.style.backgroundColor)) return "inline-style";
    const styleBackground = element.getAttribute("style")?.match(/background-color:\s*([^;]+)/i)?.[1];
    if (styleBackground && isTwitterUnreadBackground(styleBackground)) return "style-attribute";
    if (element instanceof HTMLElement && isTwitterUnreadBackground(window.getComputedStyle(element).backgroundColor)) return "computed-style";
  }
  if (xUnreadNotifications.has(notification)) return "previous-x-unread";
  return null;
}
function setupOrphanReplyMarkers(context) {
  injectOrphanReplyStyles();
  const pending = /* @__PURE__ */ new Set();
  let queued = false;
  const flush = () => {
    queued = false;
    const tweets = Array.from(pending);
    pending.clear();
    for (const tweet of tweets) markOrphanReply(tweet);
  };
  queueTweetSurface = (tweet) => {
    pending.add(tweet);
    if (queued) return;
    queued = true;
    window.requestAnimationFrame(flush);
  };
  for (const tweet of document.querySelectorAll('article[data-testid="tweet"]')) queueTweetSurface(tweet);
  context.addDisposable(() => {
    pending.clear();
    queueTweetSurface = null;
  });
}
function markOrphanReply(tweet) {
  if (!tweet.isConnected) return;
  const hasReplyContext = /\breplying to\b/i.test(tweet.textContent || "");
  const hasNativeConnector = Boolean(tweet.querySelector([
    'div[style*="background-color: rgb(207, 217, 222)"]',
    'div[style*="background-color: rgb(239, 243, 244)"]',
    'div[style*="background-color: rgb(196, 207, 214)"]',
    'div[style*="background-color: rgb(56, 68, 77)"]',
    'div[style*="background-color: rgb(61, 73, 82)"]',
    'div[style*="background-color: rgb(51, 54, 57)"]',
    'div[style*="background-color: rgb(47, 51, 54)"]',
    'div[style*="background-color: rgb(66, 83, 100)"]'
  ].join(", ")));
  tweet.dataset.milxdyOrphanReply = String(hasReplyContext && !hasNativeConnector);
}
function injectOrphanReplyStyles() {
  if (document.getElementById("milxdy-orphan-reply-styles")) return;
  const style = document.createElement("style");
  style.id = "milxdy-orphan-reply-styles";
  style.textContent = `
    article[data-testid="tweet"][data-milxdy-orphan-reply="true"] {
      position: relative;
    }
    article[data-testid="tweet"][data-milxdy-orphan-reply="true"]::before {
      content: "";
      position: absolute;
      left: 38px;
      top: 0;
      width: 2px;
      height: 18px;
      background: rgba(83, 100, 113, 0.58);
      pointer-events: none;
      z-index: 1;
    }
    html[data-milxdy-x-theme="dark"] article[data-testid="tweet"][data-milxdy-orphan-reply="true"]::before,
    html[data-milxdy-x-theme="dim"] article[data-testid="tweet"][data-milxdy-orphan-reply="true"]::before {
      background: rgba(139, 152, 165, 0.62);
    }
  `;
  document.head.append(style);
}
function notificationReadKey(notification) {
  const statusHref = Array.from(notification.querySelectorAll('a[href*="/status/"]')).map((anchor) => anchor.href).find(Boolean);
  if (statusHref) return statusHref;
  return (notification.textContent || "").replace(/\s+/g, " ").trim().slice(0, 240);
}
function getUnreadMarkerSource(notification, cell) {
  const root = cell || notification;
  const marker = Array.from(root.querySelectorAll('[data-testid], [aria-label], [role="status"]')).find((element) => {
    const label = `${element.getAttribute("data-testid") || ""} ${element.getAttribute("aria-label") || ""}`.toLowerCase();
    if (/\b(read|mark as read|settings|more)\b/.test(label)) return false;
    return /\b(unread|new notification|new notifications)\b/.test(label);
  });
  if (marker) return "marker-label";
  const statusText = Array.from(root.querySelectorAll('[role="status"], [aria-live]')).map((element) => element.textContent || "").join(" ");
  return /\b(unread|new notification|new notifications)\b/i.test(statusText) ? "status-text" : null;
}
function isTwitterUnreadBackground(value) {
  const match = value.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/i);
  if (!match) return false;
  const [, redText, greenText, blueText, alphaText] = match;
  const red = Number(redText);
  const green = Number(greenText);
  const blue = Number(blueText);
  const alpha = alphaText === void 0 ? 1 : Number(alphaText);
  if (alpha < 0.04) return false;
  if (red < 4 && green < 4 && blue < 4) return false;
  const lightBlueWash = blue >= green && green >= red && blue - red >= 8 && red > 210;
  const darkBlueWash = blue >= green && green >= red && blue - red >= 5 && blue < 96;
  const twitterBlueAlpha = blue > red + 24 && green > red + 16;
  return lightBlueWash || darkBlueWash || twitterBlueAlpha;
}
function playPostSendSound(volumeScale = 1) {
  const audioWindow = window;
  const AudioContextCtor = audioWindow.AudioContext || audioWindow.webkitAudioContext;
  if (!AudioContextCtor) return;
  const context = postSoundContext ?? new AudioContextCtor();
  postSoundContext = context;
  if (context.state === "suspended") void context.resume();
  const start = context.currentTime + 5e-3;
  const gain = context.createGain();
  gain.gain.setValueAtTime(1e-4, start);
  gain.gain.exponentialRampToValueAtTime(0.035 * volumeScale, start + 0.012);
  gain.gain.exponentialRampToValueAtTime(1e-4, start + 0.18);
  gain.connect(context.destination);
  const first = context.createOscillator();
  first.type = "square";
  first.frequency.setValueAtTime(660, start);
  first.frequency.exponentialRampToValueAtTime(880, start + 0.08);
  first.connect(gain);
  first.start(start);
  first.stop(start + 0.11);
  const second = context.createOscillator();
  second.type = "triangle";
  second.frequency.setValueAtTime(1320, start + 0.055);
  second.connect(gain);
  second.start(start + 0.055);
  second.stop(start + 0.18);
}
export {
  boot,
  disable,
  dispose,
  onRouteChange,
  onSurface
};
