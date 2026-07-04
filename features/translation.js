// src/shared/translationLanguages.ts
var TRANSLATION_TWITTER_LANGUAGE = "twitter";
var DEFAULT_TRANSLATION_TARGET_LANGUAGE = TRANSLATION_TWITTER_LANGUAGE;
var DEFAULT_RESOLVED_TRANSLATION_TARGET_LANGUAGE = "en";
var TRANSLATION_TARGET_LANGUAGES = [
  { value: TRANSLATION_TWITTER_LANGUAGE, label: "X language", compactLabel: "X", title: "X/Twitter display language" },
  { value: "ja", label: "Japanese", compactLabel: "JA", title: "Japanese" },
  { value: "zh-CN", label: "Chinese", compactLabel: "CN", title: "Chinese" },
  { value: "ko", label: "Korean", compactLabel: "KR", title: "Korean" },
  { value: "es", label: "Spanish", compactLabel: "ES", title: "Spanish" },
  { value: "ru", label: "Russian", compactLabel: "RU", title: "Russian" },
  { value: "en", label: "English", compactLabel: "EN", title: "English" }
];
var EXPLICIT_TARGET_LANGUAGE_VALUES = new Set(
  TRANSLATION_TARGET_LANGUAGES.filter((language) => language.value !== TRANSLATION_TWITTER_LANGUAGE).map((language) => language.value.toLowerCase())
);
function normalizeTranslationTargetLanguage(value, fallback = DEFAULT_TRANSLATION_TARGET_LANGUAGE) {
  if (typeof value !== "string") return fallback;
  const clean = canonicalTranslationLanguage(value);
  if (clean === TRANSLATION_TWITTER_LANGUAGE) return TRANSLATION_TWITTER_LANGUAGE;
  return EXPLICIT_TARGET_LANGUAGE_VALUES.has(clean.toLowerCase()) ? clean : fallback;
}
function canonicalTranslationLanguage(value) {
  const clean = value.trim().toLowerCase();
  if (clean === "x" || clean === "twitter" || clean === "x-language" || clean === "twitter-language") {
    return TRANSLATION_TWITTER_LANGUAGE;
  }
  if (clean === "zh" || clean === "zh-cn" || clean === "zh-hans") return "zh-CN";
  if (clean === "zh-tw" || clean === "zh-hant") return "zh-TW";
  return clean;
}
function normalizeTwitterDisplayLanguage(value) {
  if (typeof value !== "string") return null;
  const clean = canonicalTranslationLanguage(value);
  if (clean === TRANSLATION_TWITTER_LANGUAGE || clean.length === 0) return null;
  if (clean === "zh-TW") return "zh-TW";
  if (clean === "zh-CN") return "zh-CN";
  const primary = clean.split("-")[0] || clean;
  if (/^[a-z]{2,3}$/i.test(primary)) return primary;
  return null;
}

// src/features/translation/settings.ts
var TRANSLATION_ENABLED_KEY = "milxdy.translation.enabled";
var TRANSLATION_PROVIDER_KEY = "milxdy.translation.provider";
var TRANSLATION_SOURCE_LANGUAGE_KEY = "milxdy.translation.sourceLanguage";
var TRANSLATION_TARGET_LANGUAGE_KEY = "milxdy.translation.targetLanguage";
var TRANSLATION_CUSTOM_ENDPOINT_KEY = "milxdy.translation.customEndpoint";
var DEFAULT_TRANSLATION_SETTINGS = {
  enabled: true,
  provider: "mymemory",
  sourceLanguage: "en",
  targetLanguage: DEFAULT_TRANSLATION_TARGET_LANGUAGE,
  customEndpoint: null
};
function normalizeTranslationProvider(value) {
  return value === "custom" || value === "mymemory" ? value : DEFAULT_TRANSLATION_SETTINGS.provider;
}
function normalizeTranslationLanguage(value, fallback) {
  if (typeof value !== "string") return fallback;
  const clean = canonicalTranslationLanguage(value);
  if (clean === "auto") return "auto";
  if (/^[a-z]{2,3}(?:-[a-z0-9]{2,8})?$/i.test(clean)) return clean;
  return fallback;
}
function normalizeCustomEndpoint(value) {
  if (typeof value !== "string") return null;
  const clean = value.trim();
  return clean ? clean : null;
}
async function loadTranslationSettings() {
  const stored = await chrome.storage.local.get({
    [TRANSLATION_ENABLED_KEY]: DEFAULT_TRANSLATION_SETTINGS.enabled,
    [TRANSLATION_PROVIDER_KEY]: DEFAULT_TRANSLATION_SETTINGS.provider,
    [TRANSLATION_SOURCE_LANGUAGE_KEY]: DEFAULT_TRANSLATION_SETTINGS.sourceLanguage,
    [TRANSLATION_TARGET_LANGUAGE_KEY]: DEFAULT_TRANSLATION_SETTINGS.targetLanguage,
    [TRANSLATION_CUSTOM_ENDPOINT_KEY]: DEFAULT_TRANSLATION_SETTINGS.customEndpoint
  }).catch(() => ({}));
  return {
    enabled: stored[TRANSLATION_ENABLED_KEY] !== false,
    provider: normalizeTranslationProvider(stored[TRANSLATION_PROVIDER_KEY]),
    sourceLanguage: normalizeTranslationLanguage(
      stored[TRANSLATION_SOURCE_LANGUAGE_KEY],
      DEFAULT_TRANSLATION_SETTINGS.sourceLanguage
    ),
    targetLanguage: normalizeTranslationTargetLanguage(
      stored[TRANSLATION_TARGET_LANGUAGE_KEY],
      DEFAULT_TRANSLATION_SETTINGS.targetLanguage
    ),
    customEndpoint: normalizeCustomEndpoint(stored[TRANSLATION_CUSTOM_ENDPOINT_KEY])
  };
}
function observeTranslationSettings(callback) {
  const listener = (changes, area) => {
    if (area !== "local") return;
    if (!changes[TRANSLATION_ENABLED_KEY] && !changes[TRANSLATION_PROVIDER_KEY] && !changes[TRANSLATION_SOURCE_LANGUAGE_KEY] && !changes[TRANSLATION_TARGET_LANGUAGE_KEY] && !changes[TRANSLATION_CUSTOM_ENDPOINT_KEY]) return;
    void loadTranslationSettings().then(callback);
  };
  chrome.storage.onChanged.addListener(listener);
  return () => chrome.storage.onChanged.removeListener(listener);
}

// src/features/translation/content.ts
var TWEET_TEXT = '[data-testid="tweetText"]';
var QUOTE_TWEET = '[data-testid="quoteTweet"]';
var TRANSLATE_BUTTON = '[data-milxdy-translation-button="true"]';
var TRANSLATION_PANEL = '[data-milxdy-translation-panel="true"]';
var STYLE_ID = "milxdy-translation-styles";
var MAX_TEXT_CHARS = 3800;
var TARGET_LANGUAGE_OPTIONS = TRANSLATION_TARGET_LANGUAGES;
var booted = false;
var settings;
var sendMessage = async () => null;
var scheduler = null;
var cancelPendingScan = null;
var pendingTweets = /* @__PURE__ */ new Map();
var processed = /* @__PURE__ */ new WeakMap();
var cachedTranslations = /* @__PURE__ */ new Map();
var htmlLanguageObserver = null;
var lastResolvedTwitterTargetLanguage = DEFAULT_RESOLVED_TRANSLATION_TARGET_LANGUAGE;
async function boot(context) {
  if (booted) return;
  booted = true;
  sendMessage = context.sendMessage;
  scheduler = context.scheduler;
  settings = await loadTranslationSettings();
  lastResolvedTwitterTargetLanguage = twitterDisplayTargetLanguage();
  injectStyles();
  observeTwitterDisplayLanguage(context);
  context.addDisposable(observeTranslationSettings((next) => {
    settings = next;
    processed = /* @__PURE__ */ new WeakMap();
    cachedTranslations.clear();
    refreshTranslationControls();
    if (!settings.enabled) {
      removeTranslationUi();
      pendingTweets.clear();
      return;
    }
    context.scheduleScan();
  }));
  context.addDisposable(() => {
    pendingTweets.clear();
    cachedTranslations.clear();
  });
  context.scheduleScan();
}
function onSurface(surface) {
  if (!booted || !settings?.enabled || surface.kind !== "tweet") return;
  const signature = extractSurfaceText(surface).trim();
  if (!signature) return;
  pendingTweets.set(surface.element, { surface, signature });
  scheduleProcess();
}
function disable() {
  pendingTweets.clear();
  removeTranslationUi();
}
function dispose() {
  disable();
  cancelPendingScan?.();
  cancelPendingScan = null;
  cachedTranslations.clear();
  sendMessage = async () => null;
  scheduler = null;
  htmlLanguageObserver?.disconnect();
  htmlLanguageObserver = null;
  booted = false;
}
function scheduleProcess() {
  if (cancelPendingScan) return;
  cancelPendingScan = scheduler?.idle(() => {
    cancelPendingScan = null;
    processQueuedTweets();
  }, { timeout: 500 }) || null;
  if (!cancelPendingScan) {
    window.setTimeout(processQueuedTweets, 0);
  }
}
function processQueuedTweets() {
  if (!booted || !settings.enabled) return;
  const entries = Array.from(pendingTweets.entries()).slice(0, 8);
  for (const [tweet] of entries) pendingTweets.delete(tweet);
  for (const [tweet, queued] of entries) {
    if (!tweet.isConnected) continue;
    const previous = processed.get(tweet);
    const existing = tweet.querySelector(TRANSLATE_BUTTON);
    if (previous === queued.signature && existing) continue;
    processed.set(tweet, queued.signature);
    placeTranslateButton(tweet, queued.surface, queued.signature, existing);
  }
  if (pendingTweets.size > 0) scheduleProcess();
}
function placeTranslateButton(tweet, surface, signature, existing) {
  const actionRow = surface.actionRow || findLikelyActionRow(tweet);
  if (!actionRow) return;
  const host = existing?.parentElement?.dataset.milxdyTranslationSlot === "true" ? existing.parentElement : document.createElement("span");
  host.dataset.milxdyTranslationSlot = "true";
  host.className = "milxdy-translation-slot";
  const button = existing || createTranslateButton(tweet, surface);
  const select = ensureTargetLanguageSelect(host);
  button.dataset.milxdyTranslationSignature = signature;
  updateTranslateButtonLabel(button);
  if (select.parentElement !== host || button.parentElement !== host) host.replaceChildren(select, button);
  if (!host.parentElement) {
    const share = actionRow.querySelector('[data-testid="share"], [aria-label*="Share" i]');
    if (share?.parentElement === actionRow) actionRow.insertBefore(host, share.nextSibling);
    else actionRow.append(host);
  }
}
function createTranslateButton(tweet, surface) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "milxdy-translation-button";
  button.dataset.milxdyTranslationButton = "true";
  button.setAttribute("aria-label", "Translate post");
  button.title = "Translate post";
  updateTranslateButtonLabel(button);
  button.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    void translateTweet(tweet, surface, button);
  });
  return button;
}
function ensureTargetLanguageSelect(host) {
  const existing = host.querySelector('[data-milxdy-translation-target="true"]');
  const select = existing || document.createElement("select");
  select.dataset.milxdyTranslationTarget = "true";
  select.className = "milxdy-translation-target";
  select.title = "Translate to";
  select.setAttribute("aria-label", "Translate to");
  if (!existing) {
    for (const option of TARGET_LANGUAGE_OPTIONS) {
      const item = new Option(option.compactLabel, option.value);
      item.title = option.title;
      select.append(item);
    }
    select.addEventListener("click", (event) => {
      event.stopPropagation();
    });
    select.addEventListener("change", () => {
      settings = { ...settings, targetLanguage: select.value };
      cachedTranslations.clear();
      void chrome.storage.local.set({ [TRANSLATION_TARGET_LANGUAGE_KEY]: select.value });
      const button = host.querySelector(TRANSLATE_BUTTON);
      if (button) updateTranslateButtonLabel(button);
    });
  }
  const twitterOption = Array.from(select.options).find((option) => option.value === TRANSLATION_TWITTER_LANGUAGE);
  if (twitterOption) {
    twitterOption.title = `X/Twitter display language (${twitterDisplayTargetLanguage().toUpperCase()})`;
  }
  select.value = languageOptionValue(settings.targetLanguage);
  return select;
}
function updateTranslateButtonLabel(button) {
  const selectedTarget = languageOptionValue(settings?.targetLanguage);
  const target = TARGET_LANGUAGE_OPTIONS.find((option) => option.value === selectedTarget);
  if (selectedTarget === TRANSLATION_TWITTER_LANGUAGE) {
    const resolved = resolveTranslationTargetLanguage(selectedTarget);
    button.textContent = `Translate ${compactLanguageLabel(resolved)}`;
    button.title = `Translate post to X/Twitter display language (${resolved.toUpperCase()})`;
    return;
  }
  button.textContent = target ? `Translate ${target.compactLabel}` : "Translate";
  button.title = target ? `Translate post to ${target.title}` : "Translate post";
}
function languageOptionValue(value) {
  return normalizeTranslationTargetLanguage(value, DEFAULT_TRANSLATION_TARGET_LANGUAGE);
}
function resolveTranslationTargetLanguage(value) {
  const selectedTarget = languageOptionValue(value);
  return selectedTarget === TRANSLATION_TWITTER_LANGUAGE ? twitterDisplayTargetLanguage() : selectedTarget;
}
function twitterDisplayTargetLanguage() {
  const candidates = [
    document.documentElement.lang,
    document.documentElement.getAttribute("lang"),
    ...Array.from(navigator.languages || []),
    navigator.language
  ];
  for (const candidate of candidates) {
    const normalized = normalizeTwitterDisplayLanguage(candidate);
    if (normalized) return normalized;
  }
  return DEFAULT_RESOLVED_TRANSLATION_TARGET_LANGUAGE;
}
function compactLanguageLabel(language) {
  const lower = language.toLowerCase();
  const exact = TARGET_LANGUAGE_OPTIONS.find((option) => option.value.toLowerCase() === lower);
  if (exact && exact.value !== TRANSLATION_TWITTER_LANGUAGE) return exact.compactLabel;
  const primary = lower.split("-")[0];
  const primaryMatch = TARGET_LANGUAGE_OPTIONS.find((option) => option.value === primary);
  if (primaryMatch && primaryMatch.value !== TRANSLATION_TWITTER_LANGUAGE) return primaryMatch.compactLabel;
  return language.toUpperCase();
}
function observeTwitterDisplayLanguage(context) {
  htmlLanguageObserver?.disconnect();
  htmlLanguageObserver = new MutationObserver(() => {
    const nextLanguage = twitterDisplayTargetLanguage();
    if (nextLanguage === lastResolvedTwitterTargetLanguage) return;
    lastResolvedTwitterTargetLanguage = nextLanguage;
    if (languageOptionValue(settings?.targetLanguage) !== TRANSLATION_TWITTER_LANGUAGE) return;
    cachedTranslations.clear();
    refreshTranslationControls();
  });
  htmlLanguageObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  context.addDisposable(() => {
    htmlLanguageObserver?.disconnect();
    htmlLanguageObserver = null;
  });
}
function refreshTranslationControls() {
  for (const slot of Array.from(document.querySelectorAll('[data-milxdy-translation-slot="true"]'))) {
    const select = slot.querySelector('[data-milxdy-translation-target="true"]');
    if (select) select.value = languageOptionValue(settings?.targetLanguage);
    const button = slot.querySelector(TRANSLATE_BUTTON);
    if (button) updateTranslateButtonLabel(button);
  }
}
async function translateTweet(tweet, surface, button) {
  const text = extractSurfaceText(surface).trim();
  if (!text) return;
  const sourceLanguage = settings.sourceLanguage;
  const targetLanguage = resolveTranslationTargetLanguage(settings.targetLanguage);
  const cacheKey = `${surface.cacheKey}:${settings.provider}:${sourceLanguage}:${targetLanguage}:${text}`;
  const cached = cachedTranslations.get(cacheKey);
  if (cached?.ok) {
    renderPanel(tweet, cached);
    return;
  }
  renderPanel(tweet, {
    ok: true,
    text: "Translating...",
    provider: settings.provider,
    sourceLanguage,
    targetLanguage
  });
  button.disabled = true;
  button.dataset.state = "loading";
  try {
    const response = await sendMessage({
      type: "translation:translate",
      text: text.slice(0, MAX_TEXT_CHARS),
      sourceLanguage,
      targetLanguage
    }, "translation:translate");
    const result = normalizeTranslationResponse(response);
    if (result.ok) cachedTranslations.set(cacheKey, result);
    renderPanel(tweet, result);
  } catch (error) {
    renderPanel(tweet, {
      ok: false,
      error: error instanceof Error ? error.message : String(error),
      provider: settings.provider
    });
  } finally {
    button.disabled = false;
    delete button.dataset.state;
  }
}
function normalizeTranslationResponse(response) {
  if (!response) return { ok: false, error: "Translation service did not respond.", provider: settings.provider };
  const translated = typeof response.translatedText === "string" ? response.translatedText : typeof response.text === "string" ? response.text : "";
  return {
    ...response,
    ok: response.ok === true && translated.trim().length > 0,
    text: translated.trim(),
    error: typeof response.error === "string" ? response.error : translated.trim() ? void 0 : "No translation returned."
  };
}
function renderPanel(tweet, response) {
  const anchor = findTranslationAnchor(tweet);
  if (!anchor) return;
  let panel = tweet.querySelector(TRANSLATION_PANEL);
  if (!panel) {
    panel = document.createElement("div");
    panel.dataset.milxdyTranslationPanel = "true";
    panel.className = "milxdy-translation-panel";
    anchor.insertAdjacentElement("afterend", panel);
  }
  panel.dataset.state = response.ok === false ? "error" : "ready";
  const title = response.ok === false ? "Translation unavailable" : languageTitle(response);
  const body = response.ok === false ? response.error || "Translation failed." : response.text || "";
  panel.innerHTML = "";
  const header = document.createElement("div");
  header.className = "milxdy-translation-header";
  const label = document.createElement("strong");
  label.textContent = title;
  const actions = document.createElement("span");
  actions.className = "milxdy-translation-actions";
  if (body && response.ok !== false && body !== "Translating...") {
    const copy = document.createElement("button");
    copy.type = "button";
    copy.textContent = "Copy";
    copy.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      void navigator.clipboard.writeText(body);
    });
    actions.append(copy);
  }
  const close = document.createElement("button");
  close.type = "button";
  close.textContent = "Close";
  close.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    panel?.remove();
  });
  actions.append(close);
  header.append(label, actions);
  const text = document.createElement("div");
  text.className = "milxdy-translation-text";
  text.textContent = body;
  panel.append(header, text);
}
function languageTitle(response) {
  const provider = response.provider ? ` via ${response.provider}` : "";
  const target = response.targetLanguage || resolveTranslationTargetLanguage(settings.targetLanguage);
  return `Translation to ${target.toUpperCase()}${provider}`;
}
function extractSurfaceText(surface) {
  const containers = surface.textContainers.length ? surface.textContainers : Array.from(surface.element.querySelectorAll(TWEET_TEXT)).filter((node) => !node.closest(QUOTE_TWEET));
  return containers.map((container) => textWithImageAlts(container)).join("\n").replace(/\n{3,}/g, "\n\n").trim();
}
function textWithImageAlts(element) {
  const clone = element.cloneNode(true);
  for (const image of Array.from(clone.querySelectorAll("img[alt]"))) {
    const alt = image.getAttribute("alt") || "";
    image.replaceWith(document.createTextNode(alt));
  }
  return (clone.innerText || clone.textContent || "").trim();
}
function findTranslationAnchor(tweet) {
  const texts = Array.from(tweet.querySelectorAll(TWEET_TEXT)).filter((node) => !node.closest(QUOTE_TWEET));
  return texts.at(-1) || null;
}
function findLikelyActionRow(tweet) {
  return tweet.querySelector('[role="group"][aria-label], [data-testid="reply"], [data-testid="like"]')?.closest('[role="group"], div') || null;
}
function removeTranslationUi() {
  for (const element of Array.from(document.querySelectorAll(`${TRANSLATE_BUTTON}, ${TRANSLATION_PANEL}, [data-milxdy-translation-slot="true"]`))) {
    element.remove();
  }
}
function injectStyles() {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    .milxdy-translation-slot {
      display: inline-flex;
      align-items: center;
      margin-left: 8px;
      gap: 4px;
    }

    .milxdy-translation-target {
      border: 1px solid rgba(83, 100, 113, 0.28);
      background: rgba(255, 255, 255, 0.72);
      color: rgb(83, 100, 113);
      border-radius: 999px;
      padding: 3px 6px;
      font: 700 11px/1.35 TwitterChirp, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      cursor: pointer;
    }

    .milxdy-translation-button {
      border: 1px solid rgba(83, 100, 113, 0.32);
      background: rgba(255, 255, 255, 0.72);
      color: rgb(15, 20, 25);
      border-radius: 999px;
      padding: 3px 9px;
      font: 600 12px/1.35 TwitterChirp, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      cursor: pointer;
    }

    .milxdy-translation-button:hover {
      background: rgba(29, 155, 240, 0.12);
      border-color: rgba(29, 155, 240, 0.4);
      color: rgb(29, 155, 240);
    }

    .milxdy-translation-button:disabled {
      cursor: wait;
      opacity: 0.64;
    }

    .milxdy-translation-panel {
      margin: 10px 0 2px;
      padding: 10px 12px;
      border: 1px solid rgba(83, 100, 113, 0.24);
      border-radius: 8px;
      background: rgba(247, 249, 249, 0.88);
      color: rgb(15, 20, 25);
      font: 14px/1.45 TwitterChirp, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      white-space: pre-wrap;
    }

    .milxdy-translation-panel[data-state="error"] {
      border-color: rgba(244, 33, 46, 0.32);
      background: rgba(244, 33, 46, 0.08);
    }

    .milxdy-translation-header {
      display: flex;
      justify-content: space-between;
      gap: 12px;
      align-items: center;
      margin-bottom: 6px;
      font-size: 12px;
      color: rgb(83, 100, 113);
    }

    .milxdy-translation-header strong {
      font-size: 12px;
      color: inherit;
    }

    .milxdy-translation-actions {
      display: inline-flex;
      gap: 6px;
      flex: 0 0 auto;
    }

    .milxdy-translation-actions button {
      border: 0;
      background: transparent;
      color: rgb(29, 155, 240);
      font: inherit;
      font-weight: 700;
      cursor: pointer;
      padding: 0;
    }

    html[data-milxdy-x-theme="dark"] .milxdy-translation-target,
    html[data-milxdy-x-theme="dim"] .milxdy-translation-target,
    html[data-milxdy-x-theme="dark"] .milxdy-translation-button,
    html[data-milxdy-x-theme="dim"] .milxdy-translation-button {
      background: rgba(22, 24, 28, 0.72);
      color: rgb(231, 233, 234);
      border-color: rgba(139, 152, 165, 0.34);
    }

    html[data-milxdy-x-theme="dark"] .milxdy-translation-panel,
    html[data-milxdy-x-theme="dim"] .milxdy-translation-panel {
      background: rgba(22, 24, 28, 0.86);
      color: rgb(231, 233, 234);
      border-color: rgba(139, 152, 165, 0.28);
    }
  `;
  document.head.append(style);
}
export {
  boot,
  disable,
  dispose,
  onSurface
};
