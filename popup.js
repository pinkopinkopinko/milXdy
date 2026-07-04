"use strict";
(() => {
  // src/shared/reskinProfile.ts
  var RESKIN_PROFILE_KEY = "milxdy.settings.reskinProfile";
  var VISUAL_THEME_KEY = "milxdy.settings.visualTheme";
  var VISUAL_CUSTOM_THEMES_KEY = "milxdy.settings.visualCustomThemes";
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
  var PROFILE_AUDIO_PRESETS = {
    max: {
      miladySoundEnabled: true,
      remistatsSoundsEnabled: true,
      remistatsSoundVolume: 0.75,
      postReadingEndOfTweetDing: true
    },
    moderate: {
      miladySoundEnabled: true,
      remistatsSoundsEnabled: true,
      remistatsSoundVolume: 0.55,
      postReadingEndOfTweetDing: false
    },
    min: {
      miladySoundEnabled: false,
      remistatsSoundsEnabled: false,
      remistatsSoundVolume: 0.4,
      postReadingEndOfTweetDing: false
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
  var BENCHMARK_RESULT_PREFIX = "milxdy.diagnostics.benchmark.";
  var BENCHMARK_START_MESSAGE = "milxdy:benchmark:start";
  var DEFAULT_BENCHMARK_DURATION_MS = 3e4;
  var TRACKED_FEATURE_TIMINGS = [
    "miladymaxxer.idleSurface",
    "remistats.insertBadge",
    "wiki.processTweet",
    "post-reading.processTweet"
  ];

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
  function currentLocalePreference() {
    return activePreference;
  }
  async function setLocalePreference(preference) {
    activePreference = normalizeLocalePreference(preference);
    activeLocale = resolveLocale(activePreference);
    await chrome.storage.local.set({ [LOCALE_STORAGE_KEY]: activePreference });
    return activeLocale;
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
  function applyLocalizedDom(root = document) {
    const elements = root.querySelectorAll("[data-i18n]");
    for (const element of Array.from(elements)) {
      const key = element.dataset.i18n;
      if (!key) continue;
      const fallback = element.dataset.i18nFallback ?? element.textContent ?? key;
      element.textContent = t(key, fallback);
    }
    applyLocalizedAttribute(root, "data-i18n-title", "title");
    applyLocalizedAttribute(root, "data-i18n-aria-label", "aria-label");
    applyLocalizedAttribute(root, "data-i18n-placeholder", "placeholder");
    applyExactTextLocalization(root);
    applyExactAttributeLocalization(root, "title");
    applyExactAttributeLocalization(root, "aria-label");
    applyExactAttributeLocalization(root, "placeholder");
  }
  function normalizeLocalePreference(value) {
    return value === "ru" || value === "en" || value === "es" || value === "ja" || value === "auto" ? value : "auto";
  }
  function applyLocalizedAttribute(root, dataAttribute, targetAttribute) {
    const elements = root.querySelectorAll(`[${dataAttribute}]`);
    for (const element of Array.from(elements)) {
      const key = element.getAttribute(dataAttribute);
      if (!key) continue;
      const fallback = element.getAttribute(`${dataAttribute}-fallback`) ?? element.getAttribute(targetAttribute) ?? key;
      element.setAttribute(targetAttribute, t(key, fallback));
    }
  }
  function applyExactTextLocalization(root) {
    if (!EXACT_TEXT_BY_LOCALE[activeLocale]) return;
    const ownerDocument = root instanceof Document ? root : root instanceof Element ? root.ownerDocument : document;
    const walker = ownerDocument.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const textNode = node;
        const parent = textNode.parentElement;
        if (!parent || !textNode.textContent?.trim()) return NodeFilter.FILTER_REJECT;
        if (parent.closest("script, style, textarea, [data-i18n], [data-no-i18n]")) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    for (const node of nodes) {
      const value = node.textContent ?? "";
      const trimmed = value.trim();
      const translated = tx(trimmed);
      if (translated === trimmed) continue;
      const leading = value.match(/^\s*/)?.[0] ?? "";
      const trailing = value.match(/\s*$/)?.[0] ?? "";
      node.textContent = `${leading}${translated}${trailing}`;
    }
  }
  function applyExactAttributeLocalization(root, attribute) {
    if (!EXACT_TEXT_BY_LOCALE[activeLocale]) return;
    const elements = root.querySelectorAll(`[${attribute}]`);
    for (const element of Array.from(elements)) {
      const value = element.getAttribute(attribute);
      if (!value) continue;
      const translated = tx(value);
      if (translated !== value) element.setAttribute(attribute, translated);
    }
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

  // src/popup.ts
  var WIKI_SETTINGS_KEY = "remiliaWikiHyperlink.settings";
  var WIKI_LATER_KEY = "remiliaWikiHyperlink.laterItems";
  var WIKI_API = "https://wiki.remilia.org/api.php";
  var WIKI_PRELOAD_TEMPLATE = "Template:New page preload";
  var WIKI_AI_HELP_ZIP = "wiki-helper/remilia-wiki-article-writer.zip";
  var WIKITOOL_LATEST_RELEASE_API = "https://api.github.com/repos/remiliacorporation/remilia-wikitool/releases/latest";
  var WIKITOOL_RELEASES_URL = "https://github.com/remiliacorporation/remilia-wikitool/releases/latest";
  var UPDATE_STATUS_KEY = "milxdy.updateStatus";
  var UPDATE_LLM_PROVIDER_KEY = "milxdy.update.llmProvider";
  var UPDATE_LLM_CUSTOM_URL_KEY = "milxdy.update.llmCustomUrl";
  var LEGACY_BEETOL_PREFIX2 = "bextol";
  var GITHUB_ISSUES_NEW_URL = "https://github.com/bonklek/milXdy/issues/new";
  var X_FEEDBACK_REPLY_URL = "https://x.com/intent/tweet";
  var X_FEEDBACK_POST_ID = "2069113443664220227";
  var X_FEEDBACK_COLLECTOR_URL = `https://x.com/MiladyBonkle/status/${X_FEEDBACK_POST_ID}`;
  var REMILIA_NET_LOGIN_URL = "https://www.remilia.net/";
  var X_HOME_URL = "https://x.com/home";
  var LAST_POKE_DIAGNOSTIC_KEY = "milxdy.remistats.lastPokeDiagnostic";
  var SETTINGS_THEME_KEY = "milxdy.settings.theme";
  var FIRST_RUN_STATUS_KEY = "milxdy.apps.firstRun.status";
  var ONBOARDING_ACTIVE_KEY = "milxdy.onboarding.active";
  var ONBOARDING_TOOLBAR_PINNED_KEY = "milxdy.onboarding.toolbarPinned";
  var RAIL_PIN_KEY = "milxdy.apps.railPinned";
  var RAIL_UNPIN_KEY = "milxdy.apps.railUnpinned";
  var BUILD_PROFILE = normalizeBuildProfile("full");
  var BUILD_TARGET = normalizeBuildTarget("chromium");
  var activeWikiLaterSearchId = null;
  var visualDraft = DEFAULT_VISUAL_THEME;
  var visualMode = "moderate";
  var visualSelectedThemeId = "new";
  var fullAppearanceWarningAccepted = false;
  var bindings = {
    diagnosticsEnabled: { area: "local", key: "milxdy.diagnostics.enabled", kind: "boolean", fallback: false },
    performanceMode: { area: "local", key: PERFORMANCE_MODE_KEY, kind: "string", fallback: "balanced" },
    reskinProfile: { area: "local", key: RESKIN_PROFILE_KEY, kind: "string", fallback: DEFAULT_RESKIN_PROFILE },
    "wiki.enabled": { area: "local", key: WIKI_SETTINGS_KEY, property: "enabled", kind: "boolean", fallback: true },
    "wiki.previewsEnabled": { area: "local", key: WIKI_SETTINGS_KEY, property: "previewsEnabled", kind: "boolean", fallback: true },
    "wiki.sidebarFollowDarkMode": { area: "local", key: WIKI_SETTINGS_KEY, property: "sidebarFollowDarkMode", kind: "boolean", fallback: true },
    "wiki.debugMode": { area: "local", key: WIKI_SETTINGS_KEY, property: "debugMode", kind: "boolean", fallback: false },
    "wiki.grokWorkflowMode": { area: "local", key: WIKI_SETTINGS_KEY, property: "grokWorkflowMode", kind: "string", fallback: "one-shot" },
    "wiki.maxLinksPerPostEnabled": { area: "local", key: WIKI_SETTINGS_KEY, property: "maxLinksPerPostEnabled", kind: "boolean", fallback: false },
    "wiki.maxLinksPerPost": { area: "local", key: WIKI_SETTINGS_KEY, property: "maxLinksPerPost", kind: "number", fallback: 4 },
    "wiki.maxLowConfidenceLinksPerPost": { area: "local", key: WIKI_SETTINGS_KEY, property: "maxLowConfidenceLinksPerPost", kind: "number", fallback: 1 },
    "wiki.linkColor": { area: "local", key: WIKI_SETTINGS_KEY, property: "linkColor", kind: "string", fallback: "#ff4fbf" },
    "post-reading.enabled": { area: "sync", key: "enabled", kind: "boolean", fallback: true },
    "post-reading.speed": { area: "sync", key: "speed", kind: "number", fallback: 1 },
    "post-reading.volume": { area: "sync", key: "volume", kind: "number", fallback: 1 },
    "post-reading.voiceURI": { area: "sync", key: "voiceURI", kind: "nullableString", fallback: null },
    "post-reading.autoVoice": { area: "sync", key: "autoVoice", kind: "boolean", fallback: true },
    "post-reading.ttsEngine": { area: "sync", key: "ttsEngine", kind: "string", fallback: "web-speech" },
    "post-reading.customTtsEndpoint": { area: "sync", key: "customTtsEndpoint", kind: "nullableString", fallback: null },
    "post-reading.customTtsTimingMode": { area: "sync", key: "customTtsTimingMode", kind: "string", fallback: "engine" },
    "post-reading.autoplayNext": { area: "sync", key: "autoplayNext", kind: "boolean", fallback: true },
    "post-reading.autoplayMode": { area: "sync", key: "autoplayMode", kind: "string", fallback: "autoscroll" },
    "post-reading.skipPromotedPosts": { area: "sync", key: "skipPromotedPosts", kind: "boolean", fallback: true },
    "post-reading.endOfTweetDing": { area: "sync", key: "endOfTweetDing", kind: "boolean", fallback: true },
    "post-reading.includeQuotes": { area: "sync", key: "includeQuotes", kind: "boolean", fallback: true },
    "post-reading.fetchFullQuotes": { area: "sync", key: "fetchFullQuotes", kind: "boolean", fallback: true },
    "post-reading.fullQuoteDisplay": { area: "sync", key: "fullQuoteDisplay", kind: "string", fallback: "scroll" },
    "post-reading.includeHyperlinks": { area: "sync", key: "includeHyperlinks", kind: "boolean", fallback: false },
    "post-reading.includeImageAltText": { area: "sync", key: "includeImageAltText", kind: "boolean", fallback: true },
    "post-reading.includeImageOcr": { area: "sync", key: "includeImageOcr", kind: "boolean", fallback: true },
    "post-reading.includeLinkPreviews": { area: "sync", key: "includeLinkPreviews", kind: "boolean", fallback: true },
    "post-reading.expandShowMore": { area: "sync", key: "expandShowMore", kind: "boolean", fallback: true },
    "post-reading.activeTweetHighlight": { area: "sync", key: "activeTweetHighlight", kind: "boolean", fallback: true },
    "post-reading.bodyHighlightMode": { area: "sync", key: "bodyHighlightMode", kind: "string", fallback: "smooth" },
    "post-reading.playerPosition": { area: "sync", key: "playerPosition", kind: "string", fallback: "top-right" },
    "post-reading.buttonPlacement": { area: "sync", key: "buttonPlacement", kind: "string", fallback: "auto" },
    "post-reading.useHandles": { area: "sync", key: "useHandles", kind: "boolean", fallback: false },
    "post-reading.keyNextTweet": { area: "sync", key: "keyNextTweet", kind: "string", fallback: "Ctrl+Alt+ArrowDown" },
    "post-reading.keyPreviousTweet": { area: "sync", key: "keyPreviousTweet", kind: "string", fallback: "Ctrl+Alt+ArrowUp" },
    "post-reading.keyNextChunk": { area: "sync", key: "keyNextChunk", kind: "string", fallback: "Ctrl+Alt+ArrowRight" },
    "post-reading.keyPreviousChunk": { area: "sync", key: "keyPreviousChunk", kind: "string", fallback: "Ctrl+Alt+ArrowLeft" },
    "post-reading.keySkipOcr": { area: "sync", key: "keySkipOcr", kind: "string", fallback: "Ctrl+Alt+S" },
    "post-reading.keyPlayPause": { area: "sync", key: "keyPlayPause", kind: "string", fallback: "Ctrl+Alt+\\" },
    "remistats.enabled": { area: "sync", key: "milxdy.remistats.enabled", kind: "boolean", fallback: true },
    "remistats.showTooltips": { area: "sync", key: "showTooltips", kind: "boolean", fallback: true },
    "remistats.likeAutoPoke": { area: "sync", key: "milxdy.remistats.likeAutoPoke", kind: "boolean", fallback: false },
    "remistats.pokeAutoLike": { area: "sync", key: "milxdy.remistats.pokeAutoLike", kind: "boolean", fallback: false },
    "remistats.soundsEnabled": { area: "sync", key: "soundsEnabled", kind: "boolean", fallback: true },
    "remistats.soundVolume": { area: "sync", key: "soundVolume", kind: "number", fallback: 0.6 },
    "reminetChat.sounds.enabled": { area: "sync", key: "milxdy.reminetChat.sounds.enabled", kind: "boolean", fallback: true },
    "reminetChat.sounds.volume": { area: "sync", key: "milxdy.reminetChat.sounds.volume", kind: "number", fallback: 0.55 },
    "reminetChat.sounds.send": { area: "sync", key: "milxdy.reminetChat.sounds.send", kind: "boolean", fallback: true },
    "reminetChat.sounds.react": { area: "sync", key: "milxdy.reminetChat.sounds.react", kind: "boolean", fallback: true },
    "reminetChat.sounds.reactToMe": { area: "sync", key: "milxdy.reminetChat.sounds.reactToMe", kind: "boolean", fallback: true },
    "reminetChat.sounds.message": { area: "sync", key: "milxdy.reminetChat.sounds.message", kind: "boolean", fallback: true },
    "reminetChat.sounds.poke": { area: "sync", key: "milxdy.reminetChat.sounds.poke", kind: "boolean", fallback: true },
    "remistats.icons.enabled": { area: "sync", key: "milxdy.remistats.icons.enabled", kind: "boolean", fallback: true },
    "remistats.icons.score": { area: "sync", key: "milxdy.remistats.icons.score", kind: "boolean", fallback: true },
    "remistats.icons.beetle": { area: "sync", key: "milxdy.remistats.icons.beetle", kind: "boolean", fallback: true },
    "remistats.icons.poke": { area: "sync", key: "milxdy.remistats.icons.poke", kind: "boolean", fallback: true },
    "milady.mode": { area: "sync", key: "mode", kind: "string", fallback: "milady" },
    "milady.soundEnabled": { area: "sync", key: "soundEnabled", kind: "boolean", fallback: true },
    "milady.showLevelBadge": { area: "sync", key: "showLevelBadge", kind: "boolean", fallback: true },
    "milady.includeRemiStatsBeetles": { area: "sync", key: "includeRemiStatsBeetles", kind: "boolean", fallback: true },
    "milady.hideNonMiladyOrBeetlePosts": { area: "sync", key: "hideNonMiladyOrBeetlePosts", kind: "boolean", fallback: false },
    "milady.cardTheme": { area: "sync", key: "cardTheme", kind: "string", fallback: "full" },
    "milady.whitelistHandles": { area: "sync", key: "whitelistHandles", kind: "handleList", fallback: [] },
    "milady.miladyListHandles": { area: "sync", key: "miladyListHandles", kind: "handleList", fallback: [] },
    "remistats.beetol.enabled": { area: "local", key: "milxdy.remistats.beetol.enabled", kind: "boolean", fallback: true },
    "reminetChat.enabled": { area: "local", key: "milxdy.reminetChat.enabled", kind: "boolean", fallback: true }
  };
  void boot();
  async function boot() {
    await initializeLocalization();
    applyDocumentLocale(document);
    applyLocalizedDom(document);
    applyBuildProfileAvailability();
    setupTabs();
    setupLocaleControl();
    await setupThemeControls();
    setupUpdateStatus();
    await migrateBeetolSettings();
    await loadControls();
    setupPerformanceModeControl();
    await setupVisualSettings();
    await setupOnboarding();
    setupWikiMaxLinksControl();
    setupWikiPreloadTemplateAction();
    setupWikiAiHelp();
    setupRemiStatsIconControls();
    setupReportActions();
    setupBenchmarkControls();
    setupPostReadingVoiceSelect();
    await renderWikiLaterItems();
    observeWikiLaterItems();
    await setupBeetolPanel();
    await renderStatus();
  }
  function normalizeBuildProfile(value) {
    return value === "lite" || value === "balanced" || value === "full" ? value : "full";
  }
  function normalizeBuildTarget(value) {
    return value === "firefox" ? "firefox" : "chromium";
  }
  function setupLocaleControl() {
    const select = document.getElementById("localePreference");
    if (!select) return;
    select.value = currentLocalePreference();
    select.addEventListener("change", () => {
      const next = normalizeLocalePreference(select.value);
      void setLocalePreference(next).then(() => {
        window.location.reload();
      });
    });
  }
  function applyBuildProfileAvailability() {
    document.documentElement.dataset.milxdyBuildProfile = BUILD_PROFILE;
    document.documentElement.dataset.milxdyBuildTarget = BUILD_TARGET;
    hideEmptySettingGroups();
    ensureVisibleActivePanel();
  }
  function hideEmptySettingGroups() {
    for (const group of Array.from(document.querySelectorAll(".setting-group"))) {
      const controls = Array.from(group.querySelectorAll("[data-control], input[id], select[id], button[id]"));
      if (controls.length === 0) continue;
      const hasVisibleControl = controls.some((control) => !control.closest("[hidden]"));
      if (!hasVisibleControl) {
        group.hidden = true;
        group.dataset.profileUnavailable = "true";
      }
    }
  }
  function ensureVisibleActivePanel() {
    const activePanel = document.querySelector(".panel.is-active");
    if (activePanel && !activePanel.hidden) return;
    const fallbackPanel = document.querySelector('.panel[data-panel="suite"]');
    const fallbackTab = document.querySelector('.tab[data-panel="suite"]');
    for (const panel of Array.from(document.querySelectorAll(".panel"))) panel.classList.toggle("is-active", panel === fallbackPanel);
    for (const tab of Array.from(document.querySelectorAll(".tab"))) tab.classList.toggle("is-active", tab === fallbackTab);
  }
  async function setupThemeControls() {
    const buttons = Array.from(document.querySelectorAll("[data-theme-choice]"));
    if (buttons.length === 0) return;
    const stored = await chrome.storage.local.get(SETTINGS_THEME_KEY);
    const initial = normalizeThemeMode(stored[SETTINGS_THEME_KEY]);
    renderThemeChoice(buttons, initial);
    applySettingsTheme(initial);
    for (const button of buttons) {
      button.addEventListener("click", () => {
        const mode = normalizeThemeMode(button.dataset.themeChoice);
        applySettingsTheme(mode);
        renderThemeChoice(buttons, mode);
        void chrome.storage.local.set({ [SETTINGS_THEME_KEY]: mode });
      });
    }
  }
  function normalizeThemeMode(value) {
    return value === "light" || value === "dark" || value === "system" ? value : "system";
  }
  function applySettingsTheme(mode) {
    if (mode === "system") {
      document.documentElement.removeAttribute("data-theme");
      return;
    }
    document.documentElement.dataset.theme = mode;
  }
  function renderThemeChoice(buttons, active) {
    for (const button of buttons) {
      button.setAttribute("aria-pressed", String(button.dataset.themeChoice === active));
    }
  }
  function setupPerformanceModeControl() {
    const select = document.getElementById("performanceMode");
    const apply = document.getElementById("performanceModeApply");
    const detail = document.getElementById("performanceModeDetail");
    if (!select || !apply || !detail) return;
    let appliedMode = normalizePerformanceMode(bindings.performanceMode.fallback);
    const render = () => {
      const mode = normalizePerformanceMode(select.value);
      detail.textContent = performanceModeSummary(mode);
      apply.disabled = mode === appliedMode;
      apply.textContent = mode === appliedMode ? t("popupApplied", "Applied") : t("popupApply", "Apply");
    };
    void chrome.storage.local.get({ [PERFORMANCE_MODE_KEY]: bindings.performanceMode.fallback }).then((stored) => {
      appliedMode = normalizePerformanceMode(stored[PERFORMANCE_MODE_KEY]);
      select.value = appliedMode;
      render();
    });
    select.addEventListener("change", render);
    apply.addEventListener("click", () => {
      const mode = normalizePerformanceMode(select.value);
      apply.disabled = true;
      void chrome.storage.local.set({ [PERFORMANCE_MODE_KEY]: mode }).then(() => {
        appliedMode = mode;
        render();
      }).catch(() => {
        apply.disabled = false;
        apply.textContent = t("popupRetry", "Retry");
      });
    });
    render();
  }
  function performanceModeSummary(mode) {
    const budget = budgetForPerformanceMode(mode);
    const preload = budget.idlePreloadDelayMs === null ? t("performanceNoIdlePreload", "no idle preload") : t("performanceIdlePreload", "idle preload after $1s", [Math.round(budget.idlePreloadDelayMs / 1e3)]);
    const safety = budget.safetyScanIntervalMs === null ? t("performanceNoSafetyScans", "no safety scans") : t("performanceSafetyScan", "safety scan $1s", [Math.round(budget.safetyScanIntervalMs / 1e3)]);
    const diagnostics = budget.diagnostics ? t("performanceDiagnosticsOn", ", diagnostics on") : "";
    const key = mode === "fast" ? "performanceSummaryFast" : mode === "balanced" ? "performanceSummaryBalanced" : mode === "full" ? "performanceSummaryFull" : "performanceSummaryDeveloper";
    const fallback = mode === "fast" ? "Fast keeps X responsive: $1 idle tasks/frame, $2 network slots, $3, $4$5." : mode === "balanced" ? "Balanced is the default: $1 idle tasks/frame, $2 network slots, $3, $4$5." : mode === "full" ? "Full warms more apps: $1 idle tasks/frame, $2 network slots, $3, $4$5." : "Developer records extra diagnostics: $1 idle tasks/frame, $2 network slots, $3, $4$5.";
    return t(key, fallback, [budget.maxIdleTasksPerFrame, budget.networkConcurrency, preload, safety, diagnostics]);
  }
  async function setupOnboarding() {
    const root = document.getElementById("onboardingStart");
    if (!root) return;
    const active = await shouldShowOnboarding();
    root.hidden = !active;
    if (!active) return;
    const applyFull = document.getElementById("onboardingApplyFull");
    const openRemilia = document.getElementById("onboardingOpenRemilia");
    const retryRemilia = document.getElementById("onboardingRetryRemilia");
    const pinToolbar = document.getElementById("onboardingPinToolbar");
    const openX = document.getElementById("onboardingOpenX");
    const dismiss = document.getElementById("onboardingDismiss");
    const appearance = document.getElementById("onboardingAppearance");
    const audio = document.getElementById("onboardingAudio");
    applyFull?.addEventListener("click", () => {
      applyFull.disabled = true;
      void applyFullStartSetup().finally(() => {
        applyFull.disabled = false;
      });
    });
    openRemilia?.addEventListener("click", () => {
      void openExternalUrl(REMILIA_NET_LOGIN_URL);
      showOnboardingMessage(tx("Finish RemiliaNET sign-in, then retry the session."));
    });
    retryRemilia?.addEventListener("click", () => {
      retryRemilia.disabled = true;
      void renderOnboarding().finally(() => {
        retryRemilia.disabled = false;
      });
    });
    pinToolbar?.addEventListener("click", () => {
      void chrome.storage.local.set({ [ONBOARDING_TOOLBAR_PINNED_KEY]: true }).then(renderOnboarding);
    });
    openX?.addEventListener("click", () => {
      void openOrRefreshX();
    });
    appearance?.addEventListener("click", () => activatePanel("visual"));
    audio?.addEventListener("click", () => activatePanel("audio"));
    dismiss?.addEventListener("click", () => {
      void chrome.storage.local.set({
        [FIRST_RUN_STATUS_KEY]: "complete",
        [ONBOARDING_ACTIVE_KEY]: false
      }).then(() => {
        root.hidden = true;
      });
    });
    await chrome.storage.local.set({ [ONBOARDING_ACTIVE_KEY]: true });
    await renderOnboarding();
  }
  async function shouldShowOnboarding() {
    const stored = await chrome.storage.local.get({
      [FIRST_RUN_STATUS_KEY]: "complete",
      [ONBOARDING_ACTIVE_KEY]: false
    });
    return stored[FIRST_RUN_STATUS_KEY] === "pending" || stored[ONBOARDING_ACTIVE_KEY] === true;
  }
  async function renderOnboarding() {
    const tasksRoot = document.getElementById("onboardingTasks");
    const progress = document.getElementById("onboardingProgress");
    const retryRemilia = document.getElementById("onboardingRetryRemilia");
    if (!tasksRoot || !progress) return;
    const [local, remiliaAuth, hasXTab, toolbarPinnedByBrowser] = await Promise.all([
      chrome.storage.local.get([
        PERFORMANCE_MODE_KEY,
        RESKIN_PROFILE_KEY,
        RAIL_PIN_KEY,
        ONBOARDING_TOOLBAR_PINNED_KEY
      ]),
      chrome.runtime.sendMessage({ type: "beetol:authStatus" }).catch(() => null),
      hasOpenXTab(),
      isToolbarPinned()
    ]);
    const signedIn = Boolean(remiliaAuth?.signedIn);
    const fullSetup = await isFullStartSetup(local);
    const toolbarPinned = toolbarPinnedByBrowser || local[ONBOARDING_TOOLBAR_PINNED_KEY] === true;
    const tasks = [
      [
        t("onboardingTaskFullSetup", "Full suite enabled"),
        fullSetup,
        t("onboardingTaskFullSetupDetail", "Max appearance, app enablement, audio defaults, and rail pins.")
      ],
      [
        t("onboardingTaskRemiliaSignedIn", "RemiliaNET signed in"),
        signedIn,
        signedIn ? t("onboardingTaskRemiliaSignedInReady", "Browser session detected.") : t("onboardingTaskRemiliaSignedInNeeded", "Needed for Beetol, RemiStats pokes, and chat.")
      ],
      [
        t("onboardingTaskToolbarPinned", "Toolbar pinned"),
        toolbarPinned,
        t("onboardingTaskToolbarPinnedDetail", "Keep milXdy one click away after install.")
      ],
      [
        t("onboardingTaskXOpened", "X opened or refreshed"),
        hasXTab,
        t("onboardingTaskXOpenedDetail", "Open X so the side rail and enabled apps can mount.")
      ]
    ];
    const done = tasks.filter(([, complete]) => complete).length;
    progress.textContent = t("onboardingProgress", "$1/$2 ready", [done, tasks.length]);
    if (retryRemilia) retryRemilia.textContent = signedIn ? t("onboardingSessionReady", "Session ready") : t("popupOnboardingRetrySession", "Retry session");
    tasksRoot.textContent = "";
    for (const [label, complete, detail] of tasks) {
      const item = document.createElement("li");
      item.className = "onboarding-task";
      item.dataset.done = String(complete);
      item.innerHTML = `<span aria-hidden="true"></span><div><strong>${escapeHtml(label)}</strong><small>${escapeHtml(detail)}</small></div>`;
      tasksRoot.append(item);
    }
  }
  async function isFullStartSetup(local) {
    const performanceMode = normalizePerformanceMode(local[PERFORMANCE_MODE_KEY]);
    const pinned = Array.isArray(local[RAIL_PIN_KEY]) ? local[RAIL_PIN_KEY] : [];
    const expectedPinned = railAppIdsForPreset("full").filter((id) => {
      const app = FIRST_PARTY_APPS.find((candidate) => candidate.id === id);
      return app && !appEnableBlockedByPerformance(app, performanceMode);
    });
    const expectedApps = FIRST_PARTY_APPS.filter((app) => app.available !== false).filter((app) => !appEnableBlockedByPerformance(app, performanceMode));
    const appEnabledStates = await Promise.all(
      expectedApps.map((app) => app.isEnabled())
    );
    return normalizeReskinProfile(local[RESKIN_PROFILE_KEY]) === "max" && appEnabledStates.every(Boolean) && expectedPinned.every((id) => pinned.includes(id));
  }
  async function applyFullStartSetup() {
    if (!await confirmFullAppearanceWarning()) {
      showOnboardingMessage(tx("Full setup canceled."));
      return;
    }
    showOnboardingMessage(tx("Applying full setup..."));
    const performanceMode = await currentPerformanceMode();
    const appsToEnable = FIRST_PARTY_APPS.filter((app) => app.available !== false && app.setEnabled).filter((app) => !appEnableBlockedByPerformance(app, performanceMode));
    const blockedApps = FIRST_PARTY_APPS.filter((app) => app.available !== false && app.setEnabled).filter((app) => appEnableBlockedByPerformance(app, performanceMode));
    await Promise.all(
      appsToEnable.map((app) => app.setEnabled?.(true))
    );
    const fullTheme = { ...VISUAL_PRESETS.max };
    const railPinned = railAppIdsForPreset("full").filter((id) => {
      const app = FIRST_PARTY_APPS.find((candidate) => candidate.id === id);
      return app && !appEnableBlockedByPerformance(app, performanceMode);
    });
    await Promise.all([
      persistVisualTheme(fullTheme),
      applyProfileAudioPreset(PROFILE_AUDIO_PRESETS.max),
      chrome.storage.local.set({
        [RAIL_PIN_KEY]: railPinned,
        [RAIL_UNPIN_KEY]: [],
        [FIRST_RUN_STATUS_KEY]: "complete",
        [ONBOARDING_ACTIVE_KEY]: true,
        [SETTINGS_THEME_KEY]: "system",
        "milxdy.diagnostics.enabled": false,
        "milxdy.reminetChat.enabled": true,
        "milxdy.miladychan.enabled": true,
        "milxdy.music.enabled": true,
        "milxdy.remistats.beetol.enabled": true,
        [WIKI_SETTINGS_KEY]: {
          enabled: true,
          previewsEnabled: true,
          debugMode: false,
          grokWorkflowMode: "socratic",
          maxLinksPerPostEnabled: false,
          maxLinksPerPost: 4,
          maxLowConfidenceLinksPerPost: 1,
          linkColor: "#ff4fbf"
        }
      }),
      chrome.storage.sync.set({
        enabled: true,
        autoVoice: true,
        autoplayNext: true,
        includeQuotes: true,
        includeImageAltText: true,
        includeLinkPreviews: true,
        expandShowMore: true,
        activeTweetHighlight: true,
        "milxdy.remistats.enabled": true,
        showTooltips: true,
        soundsEnabled: true,
        soundVolume: 0.75,
        mode: "milady",
        soundEnabled: true,
        showLevelBadge: true,
        includeRemiStatsBeetles: true,
        "milxdy.reminetChat.sounds.enabled": true,
        "milxdy.reminetChat.sounds.send": true,
        "milxdy.reminetChat.sounds.react": true,
        "milxdy.reminetChat.sounds.reactToMe": true,
        "milxdy.reminetChat.sounds.message": true,
        "milxdy.reminetChat.sounds.poke": true
      })
    ]);
    setControlValue("diagnosticsEnabled", false);
    setControlValue("wiki.enabled", true);
    setControlValue("wiki.previewsEnabled", true);
    setControlValue("wiki.debugMode", false);
    setControlValue("wiki.grokWorkflowMode", "socratic");
    setControlValue("post-reading.enabled", true);
    setControlValue("remistats.enabled", true);
    setControlValue("remistats.showTooltips", true);
    setControlValue("remistats.soundsEnabled", true);
    setControlValue("remistats.soundVolume", 0.75);
    setControlValue("milady.mode", "milady");
    setControlValue("milady.soundEnabled", true);
    setControlValue("milady.showLevelBadge", true);
    setControlValue("milady.includeRemiStatsBeetles", true);
    setControlValue("remistats.beetol.enabled", true);
    setControlValue("reminetChat.enabled", true);
    writeVisualEditor(fullTheme);
    renderVisualPresetButtons();
    showOnboardingMessage(blockedApps.length ? t(
      "onboardingFullSuitePartial",
      "Full suite applied for $1. $2 heavy app$3 need a higher Performance setting.",
      [performanceMode, blockedApps.length, blockedApps.length === 1 ? "" : "s"]
    ) : tx("Full suite is on. Runtime performance stayed unchanged."));
    await refreshXTabs();
    await renderOnboarding();
    await renderStatus();
  }
  async function currentPerformanceMode() {
    const stored = await chrome.storage.local.get({ [PERFORMANCE_MODE_KEY]: bindings.performanceMode.fallback });
    return normalizePerformanceMode(stored[PERFORMANCE_MODE_KEY]);
  }
  function appEnableBlockedByPerformance(app, mode) {
    const budget = budgetForPerformanceMode(mode);
    if (app.id === "reminetChat" && mode !== "fast") return false;
    if (mode === "fast" && app.loadTriggers.includes("surface") && !isCheapSurfaceImport(app) && app.id !== "remistats") return true;
    if (app.cost.startup === "heavy" && app.loadTriggers.includes("startup") && !budget.allowHeavyStartup) return true;
    if (app.cost.perSurface === "heavy" && app.loadTriggers.includes("surface") && !budget.allowHeavySurfaceImports) return true;
    if (app.cost.worker === "heavy" && mode !== "full" && mode !== "developer") return true;
    if (app.cost.domWrite === "large" && app.loadTriggers.includes("surface") && !budget.allowHeavySurfaceImports) return true;
    return false;
  }
  function isCheapSurfaceImport(app) {
    return app.cost.perSurface === "cheap" && app.cost.network === "none" && app.cost.worker !== "heavy" && app.cost.domWrite === "small";
  }
  function railAppIdsForPreset(preset) {
    return FIRST_PARTY_APPS.filter((app) => app.available !== false && app.dock && app.hub?.rail.supported !== false && app.hub?.presets.includes(preset)).map((app) => app.id);
  }
  async function hasOpenXTab() {
    const tabs = await chrome.tabs.query({ url: ["https://x.com/*", "https://twitter.com/*"] }).catch(() => []);
    return tabs.length > 0;
  }
  async function isToolbarPinned() {
    if (!chrome.action?.getUserSettings) return false;
    const settings = await chrome.action.getUserSettings().catch(() => null);
    return settings?.isOnToolbar === true;
  }
  async function openOrRefreshX() {
    const tabs = await chrome.tabs.query({ url: ["https://x.com/*", "https://twitter.com/*"] }).catch(() => []);
    if (tabs.length === 0) {
      await openExternalUrl(X_HOME_URL);
    } else {
      await Promise.all(tabs.map((tab) => tab.id ? chrome.tabs.reload(tab.id).catch(() => void 0) : Promise.resolve()));
      const first = tabs.find((tab) => tab.id && tab.windowId);
      if (first?.id && first.windowId) {
        await chrome.tabs.update(first.id, { active: true }).catch(() => void 0);
        await chrome.windows.update(first.windowId, { focused: true }).catch(() => void 0);
      }
    }
    showOnboardingMessage(tx("X is ready. The enabled rail apps will mount on refresh."));
    await renderOnboarding();
  }
  function activatePanel(panelId) {
    const tab = document.querySelector(`.tab[data-panel="${cssEscape(panelId)}"]`);
    tab?.click();
  }
  function showOnboardingMessage(text) {
    const message = document.getElementById("onboardingMessage");
    if (message) message.textContent = text;
  }
  function setupRemiStatsIconControls() {
    const enabled = document.querySelector('[data-control="remistats.icons.enabled"]');
    const children = Array.from(document.querySelectorAll(
      '[data-control="remistats.icons.score"], [data-control="remistats.icons.beetle"], [data-control="remistats.icons.poke"]'
    ));
    if (!enabled || children.length === 0) return;
    const syncDisabled = () => {
      for (const child of children) {
        child.disabled = !enabled.checked;
        child.title = enabled.checked ? "" : tx("RemiStats icons are disabled");
      }
    };
    enabled.addEventListener("change", syncDisabled);
    syncDisabled();
  }
  function setupPostReadingVoiceSelect() {
    const select = document.querySelector('[data-control="post-reading.voiceURI"]');
    if (!select || !("speechSynthesis" in window)) return;
    const render = () => {
      const current = select.value;
      const voices = window.speechSynthesis.getVoices();
      select.textContent = "";
      select.append(new Option(tx("System default"), ""));
      for (const voice of voices) {
        select.append(new Option(`${voice.name} (${voice.lang})`, voice.voiceURI));
      }
      if (current && !voices.some((voice) => voice.voiceURI === current)) {
        select.append(new Option(`${tx("Unavailable")}: ${current}`, current));
      }
      select.value = current;
    };
    render();
    window.speechSynthesis.addEventListener("voiceschanged", render);
  }
  async function setupVisualSettings() {
    const presetButtons = Array.from(document.querySelectorAll("[data-visual-preset]"));
    const apply = document.getElementById("visualApply");
    const saveAs = document.getElementById("visualSaveAs");
    const deleteTheme = document.getElementById("visualDeleteTheme");
    const exportButton = document.getElementById("visualExport");
    const copyShareButton = document.getElementById("visualCopyShare");
    const importButton = document.getElementById("visualImport");
    const importShareButton = document.getElementById("visualImportShare");
    const importFile = document.getElementById("visualImportFile");
    const themeSelect = document.getElementById("visualThemeSelect");
    if (!presetButtons.length || !apply || !saveAs || !deleteTheme || !exportButton || !copyShareButton || !importButton || !importShareButton || !importFile || !themeSelect) return;
    const stored = await chrome.storage.local.get({
      [RESKIN_PROFILE_KEY]: DEFAULT_RESKIN_PROFILE,
      [VISUAL_THEME_KEY]: DEFAULT_VISUAL_THEME
    });
    visualDraft = normalizeVisualTheme(stored[VISUAL_THEME_KEY], normalizeReskinProfile(stored[RESKIN_PROFILE_KEY]));
    visualMode = visualDraft.profile;
    writeVisualEditor(visualDraft);
    await renderVisualThemeSelect();
    renderVisualPresetButtons();
    setupAppearanceSearch();
    for (const button of presetButtons) {
      button.addEventListener("click", () => {
        const choice = button.dataset.visualPreset;
        void selectVisualPreset(choice || "custom", themeSelect);
      });
    }
    async function selectVisualPreset(choice, themeSelect2) {
      if (choice === "custom") {
        visualMode = "custom";
      } else {
        const profile = normalizeReskinProfile(choice);
        if (profile === "max" && !await confirmFullAppearanceWarning()) {
          showVisualMessage(tx("Full appearance canceled."), "warn");
          return;
        }
        visualMode = profile;
        visualDraft = { ...VISUAL_PRESETS[profile] };
        visualSelectedThemeId = "new";
        themeSelect2.value = "new";
        writeVisualEditor(visualDraft);
      }
      renderVisualPresetButtons();
    }
    themeSelect.addEventListener("change", () => {
      void loadSelectedVisualTheme(themeSelect.value);
    });
    for (const element of visualEditorElements()) {
      element.addEventListener("change", () => {
        visualDraft = readVisualEditor();
        visualMode = "custom";
        renderVisualPresetButtons();
        if (element.id === "visualDisableMaxxer") {
          void persistVisualTheme(visualDraft).then(() => showVisualMessage(tx("Saved Maxxer setting.")));
        }
      });
    }
    apply.addEventListener("click", () => {
      const profile = visualMode === "custom" ? null : visualMode;
      void applyVisualTheme(
        readVisualEditor(),
        profile ? t("visualAppliedPreset", "Applied $1 preset.", [profileLabel(profile)]) : tx("Applied visual theme."),
        profile
      );
    });
    saveAs.addEventListener("click", () => {
      void saveVisualThemeAs();
    });
    deleteTheme.addEventListener("click", () => {
      void deleteSelectedVisualTheme();
    });
    exportButton.addEventListener("click", () => {
      exportVisualTheme(readVisualEditor());
    });
    copyShareButton.addEventListener("click", () => {
      void copyVisualThemeString(readVisualEditor());
    });
    importButton.addEventListener("click", () => importFile.click());
    importShareButton.addEventListener("click", () => {
      void importVisualThemeString(window.prompt(tx("Paste milXdy appearance string")) || "");
    });
    importFile.addEventListener("change", () => {
      const file = importFile.files?.[0];
      if (file) void importVisualTheme(file);
      importFile.value = "";
    });
  }
  async function renderVisualThemeSelect() {
    const select = document.getElementById("visualThemeSelect");
    const deleteButton = document.getElementById("visualDeleteTheme");
    if (!select) return;
    const themes = await loadSavedVisualThemes();
    select.textContent = "";
    const empty = document.createElement("option");
    empty.value = "new";
    empty.textContent = tx(themes.length ? "New" : "New");
    select.append(empty);
    for (const theme of themes) {
      const option = document.createElement("option");
      option.value = theme.id;
      option.textContent = theme.name;
      select.append(option);
    }
    select.value = themes.some((theme) => theme.id === visualSelectedThemeId) ? visualSelectedThemeId : "new";
    if (deleteButton) {
      deleteButton.disabled = select.value === "new";
      deleteButton.title = deleteButton.disabled ? tx("Select a saved custom theme to delete") : tx("Delete selected custom theme");
    }
  }
  async function loadSelectedVisualTheme(id) {
    visualSelectedThemeId = id;
    await renderVisualThemeSelect();
    if (id === "new") {
      visualMode = "custom";
      renderVisualPresetButtons();
      return;
    }
    const theme = (await loadSavedVisualThemes()).find((entry) => entry.id === id);
    if (!theme) return;
    visualDraft = normalizeVisualTheme(theme.settings);
    visualMode = "custom";
    setInputValue("visualThemeName", theme.name);
    writeVisualEditor(visualDraft, false);
    renderVisualPresetButtons();
  }
  async function deleteSelectedVisualTheme() {
    if (visualSelectedThemeId === "new") {
      showVisualMessage(tx("Select a saved custom theme to delete."), "warn");
      return;
    }
    const themes = await loadSavedVisualThemes();
    const selected = themes.find((theme) => theme.id === visualSelectedThemeId);
    if (!selected) {
      visualSelectedThemeId = "new";
      await renderVisualThemeSelect();
      showVisualMessage(tx("Theme was already removed."), "warn");
      return;
    }
    const next = themes.filter((theme) => theme.id !== visualSelectedThemeId);
    await chrome.storage.local.set({ [VISUAL_CUSTOM_THEMES_KEY]: next });
    visualSelectedThemeId = "new";
    await renderVisualThemeSelect();
    setInputValue("visualThemeName", "");
    showVisualMessage(t("visualDeletedTheme", 'Deleted "$1".', [selected.name]));
  }
  async function applyVisualTheme(settings, messageText, profileAudio) {
    if (normalizeVisualTheme(settings).profile === "max" && !await confirmFullAppearanceWarning()) {
      showVisualMessage(tx("Full appearance canceled."), "warn");
      return;
    }
    await persistVisualTheme(settings);
    if (profileAudio) {
      await applyProfileAudioPreset(PROFILE_AUDIO_PRESETS[profileAudio]);
    }
    showVisualMessage(messageText);
    await refreshXTabs();
  }
  function confirmFullAppearanceWarning() {
    if (fullAppearanceWarningAccepted) return Promise.resolve(true);
    const dialog = document.getElementById("fullAppearanceWarningDialog");
    const proceed = document.getElementById("fullAppearanceWarningProceed");
    const cancel = document.getElementById("fullAppearanceWarningCancel");
    const close = document.getElementById("fullAppearanceWarningClose");
    if (!dialog || !proceed || !cancel || !close) return Promise.resolve(false);
    return new Promise((resolve) => {
      let settled = false;
      const finish = (accepted) => {
        if (settled) return;
        settled = true;
        dialog.hidden = true;
        proceed.removeEventListener("click", accept);
        cancel.removeEventListener("click", decline);
        close.removeEventListener("click", decline);
        dialog.removeEventListener("click", backdrop);
        document.removeEventListener("keydown", keydown);
        if (accepted) fullAppearanceWarningAccepted = true;
        resolve(accepted);
      };
      const accept = () => finish(true);
      const decline = () => finish(false);
      const backdrop = (event) => {
        if (event.target === dialog) finish(false);
      };
      const keydown = (event) => {
        if (event.key === "Escape") finish(false);
      };
      proceed.addEventListener("click", accept);
      cancel.addEventListener("click", decline);
      close.addEventListener("click", decline);
      dialog.addEventListener("click", backdrop);
      document.addEventListener("keydown", keydown);
      dialog.hidden = false;
      proceed.focus();
    });
  }
  async function persistVisualTheme(settings) {
    const theme = normalizeVisualTheme(settings);
    visualDraft = theme;
    await chrome.storage.local.set({
      [RESKIN_PROFILE_KEY]: theme.profile,
      [VISUAL_THEME_KEY]: theme
    });
    return theme;
  }
  async function applyProfileAudioPreset(settings) {
    await chrome.storage.sync.set({
      soundEnabled: settings.miladySoundEnabled,
      soundsEnabled: settings.remistatsSoundsEnabled,
      soundVolume: settings.remistatsSoundVolume,
      endOfTweetDing: settings.postReadingEndOfTweetDing
    });
    setControlValue("milady.soundEnabled", settings.miladySoundEnabled);
    setControlValue("remistats.soundsEnabled", settings.remistatsSoundsEnabled);
    setControlValue("remistats.soundVolume", settings.remistatsSoundVolume);
    setControlValue("post-reading.endOfTweetDing", settings.postReadingEndOfTweetDing);
  }
  function setControlValue(id, value) {
    const element = document.querySelector(`[data-control="${cssEscape(id)}"]`) || document.getElementById(id);
    if (element) setElementValue(element, value);
  }
  function profileLabel(profile) {
    return profile === "max" ? "Max" : profile === "moderate" ? tx("Medium") : tx("Minimal");
  }
  async function saveVisualThemeAs() {
    const nameInput = document.getElementById("visualThemeName");
    const name = (nameInput?.value || "").trim() || tx("Custom visual theme");
    const now = Date.now();
    const themes = await loadSavedVisualThemes();
    const existingIndex = visualSelectedThemeId === "new" ? -1 : themes.findIndex((theme) => theme.id === visualSelectedThemeId);
    const settings = readVisualEditor();
    const saved = {
      id: existingIndex >= 0 ? themes[existingIndex].id : `visual-${now.toString(36)}`,
      name,
      createdAt: existingIndex >= 0 ? themes[existingIndex].createdAt : now,
      updatedAt: now,
      settings
    };
    if (existingIndex >= 0) themes[existingIndex] = saved;
    else themes.push(saved);
    await chrome.storage.local.set({ [VISUAL_CUSTOM_THEMES_KEY]: themes });
    visualSelectedThemeId = saved.id;
    await renderVisualThemeSelect();
    await applyVisualTheme(settings, t("visualSavedAndApplied", 'Saved and applied "$1".', [name]));
  }
  function exportVisualTheme(settings) {
    const name = document.getElementById("visualThemeName")?.value.trim() || "milxdy-visual-theme";
    const payload = {
      kind: "milxdy.visualTheme",
      version: 1,
      exportedAt: (/* @__PURE__ */ new Date()).toISOString(),
      name,
      settings: normalizeVisualTheme(settings)
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${slugify(name)}.milxdy-theme.json`;
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1e3);
    showVisualMessage(tx("Exported theme file."));
  }
  async function copyVisualThemeString(settings) {
    const name = document.getElementById("visualThemeName")?.value.trim() || "milxdy-visual-theme";
    const share = await encodeVisualThemeShareString(name, settings);
    await navigator.clipboard.writeText(share);
    showVisualMessage(tx("Copied share string."));
  }
  async function importVisualThemeString(value) {
    if (!value.trim()) return;
    try {
      const imported = await decodeVisualThemeShareString(value.trim());
      writeVisualEditor(imported.settings);
      setInputValue("visualThemeName", imported.name);
      visualDraft = imported.settings;
      visualMode = "custom";
      visualSelectedThemeId = "new";
      await renderVisualThemeSelect();
      renderVisualPresetButtons();
      showVisualMessage(tx("Imported share string. Apply or save it."));
    } catch {
      showVisualMessage(tx("Import failed. The share string is invalid."), "warn");
    }
  }
  async function importVisualTheme(file) {
    try {
      const root = JSON.parse(await file.text());
      const settings = normalizeVisualTheme(objectValue2(root.settings).profile ? root.settings : root);
      const name = typeof root.name === "string" && root.name.trim() ? root.name.trim() : file.name.replace(/\.json$/i, "");
      writeVisualEditor(settings);
      setInputValue("visualThemeName", name);
      visualDraft = settings;
      visualMode = "custom";
      visualSelectedThemeId = "new";
      await renderVisualThemeSelect();
      renderVisualPresetButtons();
      showVisualMessage(tx("Imported theme. Apply or save it."));
    } catch {
      showVisualMessage(tx("Import failed. Use a milXdy visual theme JSON file."), "warn");
    }
  }
  async function loadSavedVisualThemes() {
    const stored = await chrome.storage.local.get(VISUAL_CUSTOM_THEMES_KEY);
    const raw = stored[VISUAL_CUSTOM_THEMES_KEY];
    if (!Array.isArray(raw)) return [];
    return raw.flatMap((entry) => {
      const record = objectValue2(entry);
      if (typeof record.id !== "string" || typeof record.name !== "string") return [];
      return [{
        id: record.id,
        name: record.name,
        createdAt: typeof record.createdAt === "number" ? record.createdAt : Date.now(),
        updatedAt: typeof record.updatedAt === "number" ? record.updatedAt : Date.now(),
        settings: normalizeVisualTheme(record.settings)
      }];
    }).sort((left, right) => left.name.localeCompare(right.name));
  }
  function writeVisualEditor(settings, includeName = true) {
    const theme = normalizeVisualTheme(settings);
    setSelectValue("visualProfile", theme.profile);
    setSelectValue("visualTweetFont", theme.tweetFont);
    setSelectValue("visualUiFont", theme.uiFont);
    setSelectValue("visualPfpShape", theme.pfpShape);
    setSelectValue("visualMaxxerIntensity", theme.maxxerIntensity);
    setSelectValue("visualMaxxerSeparators", theme.maxxerSeparators);
    setSelectValue("visualPokePlacement", theme.pokePlacement);
    setSelectValue("visualAppWindowStyle", theme.appWindowStyle);
    setSelectValue("visualTweetPngBorderPalette", theme.tweetPngBorderPalette);
    setInputValue("visualMaxMediaHeight", String(theme.maxMediaHeight));
    setChecked("visualBackgroundFade", theme.backgroundFade);
    setChecked("visualSquareMedia", theme.squareMedia);
    setChecked("visualPfpFeed", theme.pfpFeed);
    setChecked("visualPfpNotifications", theme.pfpNotifications);
    setChecked("visualPfpChat", theme.pfpChat);
    setChecked("visualQuoteMediaGap", theme.quoteMediaGap);
    setChecked("visualAppShadows", theme.appShadows);
    setChecked("visualPostButtonClickly", theme.postButtonClickly);
    setChecked("visualPostSound", theme.postSound);
    setChecked("visualSidebarBevel", theme.sidebarBevel);
    setChecked("visualSidebarSound", theme.sidebarSound);
    setChecked("visualNewPostsPill", theme.newPostsPill);
    setChecked("visualNewPostsSound", theme.newPostsSound);
    setChecked("visualNotificationUnreadTint", theme.notificationUnreadTint);
    setChecked("visualRemistatsBox", theme.remistatsBox);
    setChecked("visualIncomingPokeGold", theme.incomingPokeGold);
    setChecked("visualReminetChatOverlay", theme.reminetChatOverlay);
    setChecked("visualDisableMaxxer", theme.disableMaxxer);
    setChecked("visualDisableSelfTracking", theme.disableSelfTracking);
    setChecked("visualMaxxerShimmer", theme.maxxerShimmer);
    setChecked("visualTweetPngIncludeImages", theme.tweetPngIncludeImages);
    setChecked("visualTweetPngIncludeQuoteText", theme.tweetPngIncludeQuoteText);
    setChecked("visualTweetPngIncludeQuoteImages", theme.tweetPngIncludeQuoteImages);
    setChecked("visualTweetPngShrinkTallImages", theme.tweetPngShrinkTallImages);
    setChecked("visualTweetPngIncludeDate", theme.tweetPngIncludeDate);
    setChecked("visualTweetPngIncludeStats", theme.tweetPngIncludeStats);
    setChecked("visualTweetPngBorder", theme.tweetPngBorder);
    if (includeName) setInputValue("visualThemeName", "");
  }
  function readVisualEditor() {
    return normalizeVisualTheme({
      profile: selectValue("visualProfile"),
      tweetFont: selectValue("visualTweetFont"),
      uiFont: selectValue("visualUiFont"),
      pfpShape: selectValue("visualPfpShape"),
      maxxerIntensity: selectValue("visualMaxxerIntensity"),
      maxxerSeparators: selectValue("visualMaxxerSeparators"),
      pokePlacement: selectValue("visualPokePlacement"),
      appWindowStyle: selectValue("visualAppWindowStyle"),
      tweetPngBorderPalette: selectValue("visualTweetPngBorderPalette"),
      maxMediaHeight: numberInputValue("visualMaxMediaHeight"),
      backgroundFade: checkedValue("visualBackgroundFade"),
      squareMedia: checkedValue("visualSquareMedia"),
      pfpFeed: checkedValue("visualPfpFeed"),
      pfpNotifications: checkedValue("visualPfpNotifications"),
      pfpChat: checkedValue("visualPfpChat"),
      quoteMediaGap: checkedValue("visualQuoteMediaGap"),
      appShadows: checkedValue("visualAppShadows"),
      postButtonClickly: checkedValue("visualPostButtonClickly"),
      postSound: checkedValue("visualPostSound"),
      sidebarBevel: checkedValue("visualSidebarBevel"),
      sidebarSound: checkedValue("visualSidebarSound"),
      newPostsPill: checkedValue("visualNewPostsPill"),
      newPostsSound: checkedValue("visualNewPostsSound"),
      notificationUnreadTint: checkedValue("visualNotificationUnreadTint"),
      remistatsBox: checkedValue("visualRemistatsBox"),
      incomingPokeGold: checkedValue("visualIncomingPokeGold"),
      reminetChatOverlay: checkedValue("visualReminetChatOverlay"),
      disableMaxxer: checkedValue("visualDisableMaxxer"),
      disableSelfTracking: checkedValue("visualDisableSelfTracking"),
      maxxerShimmer: checkedValue("visualMaxxerShimmer"),
      tweetPngIncludeImages: checkedValue("visualTweetPngIncludeImages"),
      tweetPngIncludeQuoteText: checkedValue("visualTweetPngIncludeQuoteText"),
      tweetPngIncludeQuoteImages: checkedValue("visualTweetPngIncludeQuoteImages"),
      tweetPngShrinkTallImages: checkedValue("visualTweetPngShrinkTallImages"),
      tweetPngIncludeDate: checkedValue("visualTweetPngIncludeDate"),
      tweetPngIncludeStats: checkedValue("visualTweetPngIncludeStats"),
      tweetPngBorder: checkedValue("visualTweetPngBorder")
    });
  }
  function visualEditorElements() {
    return [
      "visualThemeName",
      "visualProfile",
      "visualTweetFont",
      "visualUiFont",
      "visualPfpShape",
      "visualMaxxerIntensity",
      "visualMaxxerSeparators",
      "visualPokePlacement",
      "visualAppWindowStyle",
      "visualTweetPngBorderPalette",
      "visualMaxMediaHeight",
      "visualBackgroundFade",
      "visualSquareMedia",
      "visualPfpFeed",
      "visualPfpNotifications",
      "visualPfpChat",
      "visualQuoteMediaGap",
      "visualAppShadows",
      "visualPostButtonClickly",
      "visualPostSound",
      "visualSidebarBevel",
      "visualSidebarSound",
      "visualNewPostsPill",
      "visualNewPostsSound",
      "visualNotificationUnreadTint",
      "visualRemistatsBox",
      "visualIncomingPokeGold",
      "visualReminetChatOverlay",
      "visualDisableMaxxer",
      "visualDisableSelfTracking",
      "visualMaxxerShimmer",
      "visualTweetPngIncludeImages",
      "visualTweetPngIncludeQuoteText",
      "visualTweetPngIncludeQuoteImages",
      "visualTweetPngShrinkTallImages",
      "visualTweetPngIncludeDate",
      "visualTweetPngIncludeStats",
      "visualTweetPngBorder"
    ].flatMap((id) => {
      const element = document.getElementById(id);
      return element instanceof HTMLInputElement || element instanceof HTMLSelectElement ? [element] : [];
    });
  }
  function renderVisualPresetButtons() {
    for (const button of document.querySelectorAll("[data-visual-preset]")) {
      button.setAttribute("aria-pressed", String(button.dataset.visualPreset === visualMode));
    }
  }
  function setupAppearanceSearch() {
    const search = document.getElementById("appearanceSearch");
    const panel = document.querySelector('section.panel[data-panel="visual"]');
    if (!search || !panel) return;
    const filter = () => {
      const query = search.value.trim().toLowerCase();
      for (const group of Array.from(panel.querySelectorAll(".setting-group, .appearance-subgroup, .resource-links"))) {
        if (group.contains(search)) continue;
        const groupText = (group.textContent || "").toLowerCase();
        const groupMatches = !query || groupText.includes(query);
        group.hidden = !groupMatches;
        for (const item of Array.from(group.querySelectorAll(".setting, .field, .setting-group-nested, .inline-actions, .visual-preset-grid"))) {
          const itemText = (item.textContent || "").toLowerCase();
          item.classList.toggle("appearance-filter-hidden", Boolean(query) && !itemText.includes(query));
        }
      }
    };
    search.addEventListener("input", filter);
    filter();
  }
  async function refreshXTabs() {
    const tabs = await chrome.tabs.query({ url: ["https://x.com/*", "https://twitter.com/*"] }).catch(() => []);
    await Promise.all(tabs.flatMap((tab) => typeof tab.id === "number" ? [chrome.tabs.reload(tab.id)] : []));
  }
  function showVisualMessage(text, kind = "") {
    const message = document.getElementById("visualMessage");
    if (!message) return;
    message.textContent = text;
    if (kind) message.dataset.kind = kind;
    else delete message.dataset.kind;
  }
  function setSelectValue(id, value) {
    const element = document.getElementById(id);
    if (element) element.value = value;
  }
  function selectValue(id) {
    return document.getElementById(id)?.value || "";
  }
  function setInputValue(id, value) {
    const element = document.getElementById(id);
    if (element) element.value = value;
  }
  function setChecked(id, value) {
    const element = document.getElementById(id);
    if (element) element.checked = value;
  }
  function checkedValue(id) {
    return document.getElementById(id)?.checked ?? false;
  }
  function numberInputValue(id) {
    const value = Number(document.getElementById(id)?.value || 0);
    return Number.isFinite(value) ? value : 0;
  }
  function slugify(value) {
    return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "milxdy-visual-theme";
  }
  async function encodeVisualThemeShareString(name, settings) {
    const payload = {
      kind: "milxdy.visualTheme",
      version: 1,
      name,
      settings: normalizeVisualTheme(settings)
    };
    const body = base64UrlEncode(JSON.stringify(payload));
    const checksum = await sha256Base64Url(body);
    return `milxdy-theme-v1.${body}.${checksum}`;
  }
  async function decodeVisualThemeShareString(value) {
    const match = value.match(/^milxdy-theme-v1\.([A-Za-z0-9_-]+)\.([A-Za-z0-9_-]+)$/);
    if (!match) throw new Error("bad format");
    const [, body, checksum] = match;
    if (await sha256Base64Url(body) !== checksum) throw new Error("bad checksum");
    const payload = JSON.parse(base64UrlDecode(body));
    if (payload.kind !== "milxdy.visualTheme") throw new Error("bad kind");
    return {
      name: typeof payload.name === "string" && payload.name.trim() ? payload.name.trim() : "Imported visual theme",
      settings: normalizeVisualTheme(payload.settings)
    };
  }
  function base64UrlEncode(value) {
    const bytes = new TextEncoder().encode(value);
    let binary = "";
    for (const byte of bytes) binary += String.fromCharCode(byte);
    return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
  }
  function base64UrlDecode(value) {
    const base64 = value.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(value.length / 4) * 4, "=");
    const binary = atob(base64);
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  }
  async function sha256Base64Url(value) {
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
    let binary = "";
    for (const byte of new Uint8Array(digest)) binary += String.fromCharCode(byte);
    return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "").slice(0, 16);
  }
  async function migrateBeetolSettings() {
    const legacy = {
      enabled: `milxdy.${LEGACY_BEETOL_PREFIX2}.enabled`,
      color: `${LEGACY_BEETOL_PREFIX2}Color`,
      mode: `${LEGACY_BEETOL_PREFIX2}Mode`
    };
    const current = await chrome.storage.local.get([
      "milxdy.remistats.beetol.enabled",
      "beetolColor",
      "beetolMode",
      legacy.enabled,
      legacy.color,
      legacy.mode
    ]);
    const next = {};
    if (current["milxdy.remistats.beetol.enabled"] === void 0 && current[legacy.enabled] !== void 0) {
      next["milxdy.remistats.beetol.enabled"] = current[legacy.enabled];
    }
    if (current.beetolColor === void 0 && typeof current[legacy.color] === "string") {
      next.beetolColor = current[legacy.color];
    }
    if (current.beetolMode === void 0 && typeof current[legacy.mode] === "string") {
      next.beetolMode = current[legacy.mode];
    }
    if (Object.keys(next).length) await chrome.storage.local.set(next);
  }
  function setupTabs() {
    const tabs = Array.from(document.querySelectorAll(".tab"));
    const panels = Array.from(document.querySelectorAll(".panel"));
    for (const tab of tabs) {
      tab.addEventListener("click", () => {
        const target = tab.dataset.panel;
        for (const entry of tabs) entry.classList.toggle("is-active", entry === tab);
        for (const panel of panels) panel.classList.toggle("is-active", panel.dataset.panel === target);
      });
    }
  }
  async function loadControls() {
    await Promise.all(Object.keys(bindings).map(loadControl));
  }
  async function loadControl(id) {
    const element = document.querySelector(`[data-control="${cssEscape(id)}"]`);
    if (!element) return;
    const binding = bindings[id];
    const storage = binding.area === "sync" ? chrome.storage.sync : chrome.storage.local;
    const stored = await storage.get(binding.key);
    setElementValue(element, readBindingValue(binding, stored[binding.key]));
    const eventName = element instanceof HTMLInputElement && element.type === "checkbox" ? "change" : "change";
    element.addEventListener(eventName, () => {
      void saveControl(id, element);
    });
  }
  function readBindingValue(binding, stored) {
    const raw = binding.property ? objectValue2(stored)[binding.property] : stored;
    if (raw === void 0 || raw === null) return binding.fallback;
    return raw;
  }
  async function saveControl(id, element) {
    const binding = bindings[id];
    const storage = binding.area === "sync" ? chrome.storage.sync : chrome.storage.local;
    const value = readElementValue(element, binding);
    if (!binding.property) {
      await storage.set({ [binding.key]: value });
      return;
    }
    const stored = await storage.get(binding.key);
    await storage.set({
      [binding.key]: {
        ...objectValue2(stored[binding.key]),
        [binding.property]: value
      }
    });
  }
  function setElementValue(element, value) {
    if (element instanceof HTMLInputElement && element.type === "checkbox") {
      element.checked = Boolean(value);
      return;
    }
    if (element instanceof HTMLTextAreaElement && Array.isArray(value)) {
      element.value = value.join("\n");
      return;
    }
    element.value = value == null ? "" : String(value);
  }
  function readElementValue(element, binding) {
    if (binding.kind === "boolean" && element instanceof HTMLInputElement) return element.checked;
    if (binding.kind === "number") return Number(element.value);
    if (binding.kind === "nullableString") return element.value.trim() || null;
    if (binding.kind === "handleList") return normalizeHandleList(element.value);
    return element.value;
  }
  function normalizeHandleList(value) {
    return Array.from(new Set(
      value.split(/[\n,]+/).map((entry) => entry.trim().replace(/^@/, "").toLowerCase()).filter(Boolean)
    )).sort((left, right) => left.localeCompare(right));
  }
  function objectValue2(value) {
    return value && typeof value === "object" ? value : {};
  }
  function stringList(value) {
    return Array.isArray(value) && value.length ? value.filter((entry) => typeof entry === "string" && entry.trim().length > 0).join(", ") || "none" : "none";
  }
  function cssEscape(value) {
    return value.replace(/["\\]/g, "\\$&");
  }
  function setupWikiMaxLinksControl() {
    const enabled = document.querySelector('[data-control="wiki.maxLinksPerPostEnabled"]');
    const count = document.querySelector('[data-control="wiki.maxLinksPerPost"]');
    if (!enabled || !count) return;
    const syncDisabled = () => {
      count.disabled = !enabled.checked;
      count.title = enabled.checked ? "" : tx("No maximum");
    };
    enabled.addEventListener("change", syncDisabled);
    syncDisabled();
  }
  async function renderWikiLaterItems() {
    const root = document.getElementById("wikiLaterItems");
    if (!root) return;
    const stored = await chrome.storage.local.get(WIKI_LATER_KEY);
    const items = normalizeWikiLaterItems(stored[WIKI_LATER_KEY]);
    root.textContent = "";
    if (items.length === 0) {
      const empty = document.createElement("p");
      empty.className = "settings-list-empty";
      empty.textContent = tx("No saved entries.");
      root.append(empty);
      return;
    }
    for (const item of items) {
      root.append(createWikiLaterRow(item, items));
    }
  }
  function observeWikiLaterItems() {
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area === "local" && changes[WIKI_LATER_KEY]) {
        void renderWikiLaterItems();
      }
    });
  }
  function createWikiLaterRow(item, allItems) {
    const row = document.createElement("div");
    row.className = "settings-list-row";
    row.dataset.expanded = String(activeWikiLaterSearchId === item.id);
    const main = document.createElement("div");
    main.className = "settings-list-main";
    const text = document.createElement("div");
    text.className = "settings-list-text";
    text.textContent = item.text;
    text.title = item.text;
    const meta = document.createElement("div");
    meta.className = "settings-list-meta";
    const savedAt = document.createElement("span");
    savedAt.textContent = item.createdAt ? new Date(item.createdAt).toLocaleDateString() : tx("Saved");
    meta.append(savedAt);
    if (item.pageUrl) {
      const link = document.createElement("a");
      link.href = item.pageUrl;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = shortUrl(item.pageUrl);
      link.title = item.pageUrl;
      meta.append(link);
    }
    main.append(text, meta);
    const actions = document.createElement("div");
    actions.className = "settings-list-actions";
    const newPage = document.createElement("button");
    newPage.type = "button";
    newPage.className = "settings-list-action";
    newPage.textContent = tx("New page");
    newPage.addEventListener("click", () => openWikiNewPage(item));
    const addExisting = document.createElement("button");
    addExisting.type = "button";
    addExisting.className = "settings-list-action";
    addExisting.textContent = tx(activeWikiLaterSearchId === item.id ? "Hide search" : "Add to page");
    addExisting.addEventListener("click", () => {
      activeWikiLaterSearchId = activeWikiLaterSearchId === item.id ? null : item.id;
      void renderWikiLaterItems();
    });
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "settings-list-remove";
    remove.textContent = tx("Remove");
    remove.addEventListener("click", () => {
      void removeWikiLaterItem(item.id, allItems);
    });
    actions.append(newPage, addExisting, remove);
    row.append(main, actions);
    if (activeWikiLaterSearchId === item.id) {
      const search = createWikiLaterSearch(item);
      row.append(search);
      void runWikiLaterSearch(item, search);
    }
    return row;
  }
  function setupWikiPreloadTemplateAction() {
    const button = document.getElementById("wikiPreloadTemplate");
    button?.addEventListener("click", () => {
      openWikiEditorUrl(wikiEditUrl(WIKI_PRELOAD_TEMPLATE));
    });
  }
  function setupWikiAiHelp() {
    const open = document.getElementById("wikiAiHelp");
    const dialog = document.getElementById("wikiAiHelpDialog");
    const close = document.getElementById("wikiAiHelpClose");
    const download = document.getElementById("wikiAiHelpDownload");
    const wikitoolDownload = document.getElementById("wikiWikitoolDownload");
    const wikitoolRelease = document.getElementById("wikiWikitoolRelease");
    const copy = document.getElementById("wikiAiHelpCopy");
    const message = document.getElementById("wikiAiHelpMessage");
    if (!open || !dialog || !close || !download || !wikitoolDownload || !wikitoolRelease || !copy || !message) return;
    const showDialog = () => {
      dialog.hidden = false;
      message.textContent = tx("Downloaded remilia-wiki-article-writer.zip.");
    };
    open.addEventListener("click", () => {
      downloadWikiAiHelpZip();
      showDialog();
    });
    download.addEventListener("click", () => {
      downloadWikiAiHelpZip();
      message.textContent = tx("Downloaded again.");
    });
    wikitoolDownload.addEventListener("click", () => {
      wikitoolDownload.disabled = true;
      message.textContent = tx("Finding the latest Wikitool release...");
      void downloadLatestWikitool().then((downloaded) => {
        message.textContent = downloaded ? tx("Opened the matching Wikitool release asset.") : tx("Opened the Wikitool release page.");
      }).catch(() => {
        openExternalUrl(WIKITOOL_RELEASES_URL);
        message.textContent = tx("Opened the Wikitool release page.");
      }).finally(() => {
        wikitoolDownload.disabled = false;
      });
    });
    wikitoolRelease.addEventListener("click", () => {
      openExternalUrl(WIKITOOL_RELEASES_URL);
      message.textContent = tx("Opened the Wikitool release page.");
    });
    copy.addEventListener("click", () => {
      void navigator.clipboard.writeText(wikiAiHelpPrompt()).then(() => {
        message.textContent = tx("Prompt copied.");
      }).catch(() => {
        message.textContent = tx("Copy failed. You can still use the downloaded skill zip.");
      });
    });
    close.addEventListener("click", () => {
      dialog.hidden = true;
    });
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) dialog.hidden = true;
    });
  }
  function downloadWikiAiHelpZip() {
    const link = document.createElement("a");
    link.href = chrome.runtime.getURL(WIKI_AI_HELP_ZIP);
    link.download = "remilia-wiki-article-writer.zip";
    link.rel = "noopener noreferrer";
    link.click();
  }
  async function downloadLatestWikitool() {
    const response = await fetch(WIKITOOL_LATEST_RELEASE_API);
    if (!response.ok) {
      openExternalUrl(WIKITOOL_RELEASES_URL);
      return false;
    }
    const release = await response.json();
    const asset = chooseWikitoolAsset(release.assets ?? []);
    if (!asset?.browser_download_url) {
      openExternalUrl(release.html_url || WIKITOOL_RELEASES_URL);
      return false;
    }
    openExternalUrl(asset.browser_download_url);
    return true;
  }
  function chooseWikitoolAsset(assets) {
    const platform = navigator.platform.toLowerCase();
    const userAgent = navigator.userAgent.toLowerCase();
    const isArm = /arm|aarch64/.test(platform) || /arm|aarch64/.test(userAgent);
    const candidates = assets.filter((asset) => /\.zip$/i.test(asset.name || ""));
    const preferred = platform.includes("win") ? ["windows", "x86_64"] : platform.includes("mac") ? ["macos", isArm ? "arm64" : "x86_64"] : ["linux", "x86_64"];
    return candidates.find((asset) => {
      const name = (asset.name || "").toLowerCase();
      return preferred.every((part) => name.includes(part));
    }) || candidates[0] || null;
  }
  function openExternalUrl(url) {
    return chrome.tabs.create({ url });
  }
  function wikiAiHelpPrompt() {
    return [
      "Help me draft a Remilia Wiki article.",
      "If I provide the Remilia Wikitool release or AI pack, use its AGENTS.md, codex_skills, and writing_context guidance first.",
      'If Wikitool is available locally, start with `wikitool workflow session-refresh` and `wikitool knowledge article-start "<Topic>" --intent new --view brief --format json`, then interview me before drafting.',
      "If local tools are not available, use the attached remilia-wiki-article-writer skill as a chat-only fallback.",
      "Interview me for the necessary facts, dates, influences, related pages, and sources. Finish with ready-to-paste MediaWiki wikitext and a short list of unresolved citation gaps."
    ].join("\n");
  }
  function createWikiLaterSearch(item) {
    const root = document.createElement("div");
    root.className = "wiki-later-search";
    root.dataset.status = "loading";
    root.textContent = t("wikiSearchingFor", 'Searching for "$1"...', [item.text]);
    return root;
  }
  async function runWikiLaterSearch(item, root) {
    const results = await searchWikiPages(item.text).catch(() => []);
    if (!root.isConnected || activeWikiLaterSearchId !== item.id) return;
    root.textContent = "";
    delete root.dataset.status;
    if (results.length === 0) {
      root.dataset.status = "empty";
      root.textContent = tx("No matching pages found.");
      return;
    }
    for (const result of results) {
      const row = document.createElement("div");
      row.className = "wiki-later-search-row";
      const label = document.createElement("span");
      label.textContent = result.wordcount ? t("wikiSearchWords", "$1 ($2 words)", [result.title, result.wordcount]) : result.title;
      const button = document.createElement("button");
      button.type = "button";
      button.className = "settings-list-action";
      button.textContent = tx("Add section");
      button.addEventListener("click", () => openWikiSectionEditor(item, result.title));
      row.append(label, button);
      root.append(row);
    }
  }
  async function searchWikiPages(query) {
    const url = new URL(WIKI_API);
    url.searchParams.set("action", "query");
    url.searchParams.set("format", "json");
    url.searchParams.set("origin", "*");
    url.searchParams.set("list", "search");
    url.searchParams.set("srlimit", "5");
    url.searchParams.set("srsearch", query);
    const response = await fetch(url);
    if (!response.ok) return [];
    const data = await response.json();
    return data.query?.search ?? [];
  }
  function openWikiNewPage(item) {
    const url = wikiEditUrl(titleFromLaterText(item.text));
    url.searchParams.set("preload", WIKI_PRELOAD_TEMPLATE);
    openWikiEditorUrl(url);
  }
  function openWikiSectionEditor(item, pageTitle) {
    const url = wikiEditUrl(pageTitle);
    url.searchParams.set("section", "new");
    url.searchParams.set("preload", WIKI_PRELOAD_TEMPLATE);
    url.searchParams.set("preloadtitle", item.text);
    openWikiEditorUrl(url);
  }
  function wikiEditUrl(title) {
    const url = new URL("https://wiki.remilia.org/index.php");
    url.searchParams.set("title", title);
    url.searchParams.set("action", "edit");
    return url;
  }
  function titleFromLaterText(text) {
    const clean = text.replace(/\s+/g, " ").trim();
    return clean.split(" ").map((part) => part ? `${part[0].toUpperCase()}${part.slice(1)}` : "").join(" ");
  }
  function openWikiEditorUrl(url) {
    void chrome.tabs.create({ url: url.toString() });
  }
  async function removeWikiLaterItem(id, currentItems) {
    await chrome.storage.local.set({
      [WIKI_LATER_KEY]: currentItems.filter((item) => item.id !== id)
    });
  }
  function normalizeWikiLaterItems(value) {
    if (!Array.isArray(value)) return [];
    return value.filter((item) => Boolean(item) && typeof item === "object").map((item) => ({
      id: typeof item.id === "string" && item.id ? item.id : `${item.createdAt || Date.now()}-${item.text || ""}`,
      text: typeof item.text === "string" ? item.text : "",
      pageUrl: typeof item.pageUrl === "string" ? item.pageUrl : void 0,
      createdAt: typeof item.createdAt === "number" ? item.createdAt : 0
    })).filter((item) => item.text.trim().length > 0).sort((left, right) => right.createdAt - left.createdAt);
  }
  function shortUrl(value) {
    try {
      const url = new URL(value);
      return `${url.hostname}${url.pathname}`;
    } catch {
      return value;
    }
  }
  function setupUpdateStatus() {
    const refresh = document.getElementById("updateRefresh");
    const download = document.getElementById("updateDownload");
    const copySteps = document.getElementById("updateCopySteps");
    const llmProvider = document.getElementById("updateLlmProvider");
    const openLlm = document.getElementById("updateOpenLlm");
    const reload = document.getElementById("updateReload");
    const message = document.getElementById("updateMessage");
    void renderUpdateStatus();
    void chrome.storage.local.get({ [UPDATE_LLM_PROVIDER_KEY]: "none" }).then((stored) => {
      if (llmProvider) llmProvider.value = normalizeUpdateLlmProvider(stored[UPDATE_LLM_PROVIDER_KEY]);
    });
    llmProvider?.addEventListener("change", () => {
      void saveUpdateLlmProvider(llmProvider.value);
    });
    refresh?.addEventListener("click", () => {
      refresh.disabled = true;
      void chrome.runtime.sendMessage({ type: "milxdy:checkUpdate" }).then((status) => renderUpdateStatus(isUpdateStatus(status) ? status : void 0)).finally(() => {
        refresh.disabled = false;
      });
    });
    download?.addEventListener("click", () => {
      void currentUpdateStatus().then((status) => {
        const url = status?.latestAssetUrl || status?.latestUrl;
        if (!url) {
          if (message) message.textContent = tx("No release download is available yet. Try refresh first.");
          return;
        }
        openExternalUrl(url);
        if (message) {
          message.textContent = status?.matchedExpectedAsset ? t("updateOpenedAsset", "Opened $1.", [status.latestAssetName || ""]) : status?.latestAssetUrl ? t("updateOpenedAssetConfirm", "Opened $1. Confirm it matches this build before replacing files.", [status.latestAssetName || tx("a release zip")]) : tx("Opened the release page.");
        }
      });
    });
    copySteps?.addEventListener("click", () => {
      void currentUpdateStatus().then((status) => {
        const steps = updateStepsText(status);
        void navigator.clipboard.writeText(steps).then(() => {
          if (message) message.textContent = tx("Update steps copied. Replace files in the same folder before using Reload.");
        }).catch(() => {
          if (message) message.textContent = tx("Copy failed. Use the README update steps.");
        });
      });
    });
    openLlm?.addEventListener("click", () => {
      void currentUpdateStatus().then(async (status) => {
        const selectedProvider = llmProvider ? normalizeUpdateLlmProvider(llmProvider.value) : "none";
        if (selectedProvider === "none") {
          if (message) message.textContent = tx("Choose an LLM first.");
          llmProvider?.focus();
          return;
        }
        const provider = await saveUpdateLlmProvider(selectedProvider);
        if (provider === "none") {
          if (message) message.textContent = tx("Choose an LLM first.");
          llmProvider?.focus();
          return;
        }
        const prompt = updateStepsLlmPrompt(status);
        try {
          await navigator.clipboard.writeText(prompt);
        } catch {
          if (message) message.textContent = tx("Copy failed. Copy Steps first, then open your LLM manually.");
          return;
        }
        const url = await updateLlmUrl(provider);
        if (!url) {
          if (message) message.textContent = tx("Custom LLM URL was not set.");
          return;
        }
        openExternalUrl(url);
        if (message) message.textContent = tx("LLM prompt copied. Paste it into the opened chat if the site does not accept prefilled text.");
      });
    });
    reload?.addEventListener("click", () => {
      if (message) message.textContent = tx("Reloading extension. Refresh X/Twitter tabs after it comes back.");
      window.setTimeout(() => chrome.runtime.reload(), 250);
    });
  }
  async function renderUpdateStatus(status) {
    const root = document.getElementById("updateStatus");
    const title = document.getElementById("updateStatusTitle");
    const detail = document.getElementById("updateStatusDetail");
    const link = document.getElementById("updateLink");
    const download = document.getElementById("updateDownload");
    const copySteps = document.getElementById("updateCopySteps");
    const llmProvider = document.getElementById("updateLlmProvider");
    const openLlm = document.getElementById("updateOpenLlm");
    const reload = document.getElementById("updateReload");
    if (!root || !title || !detail || !link || !download || !copySteps || !llmProvider || !openLlm || !reload) return;
    const installedVersion = chrome.runtime.getManifest().version;
    const stored = status ? { [UPDATE_STATUS_KEY]: status } : await chrome.storage.local.get(UPDATE_STATUS_KEY);
    const updateStatus = isUpdateStatus(stored[UPDATE_STATUS_KEY]) ? stored[UPDATE_STATUS_KEY] : null;
    delete root.dataset.state;
    link.hidden = true;
    download.hidden = true;
    copySteps.hidden = true;
    llmProvider.hidden = true;
    openLlm.hidden = true;
    reload.hidden = true;
    link.removeAttribute("href");
    if (!updateStatus) {
      title.textContent = tx("Checking for updates...");
      detail.textContent = t("updateInstalledVersion", "Installed v$1.", [installedVersion]);
      return;
    }
    if (updateStatus.updateAvailable && updateStatus.latestVersion) {
      root.dataset.state = "available";
      title.textContent = t("updateAvailableVersion", "Update available: v$1", [updateStatus.latestVersion]);
      detail.textContent = updateStatus.matchedExpectedAsset ? t("updateAssetDetail", "Installed v$1. Download $2, replace files in the same folder, then reload to preserve settings and stats.", [updateStatus.currentVersion, updateStatus.latestAssetName || ""]) : t("updateExpectedDetail", "Installed v$1. Expected $2; open the release page if Download does not match.", [updateStatus.currentVersion, updateStatus.expectedAssetName || tx("this build's profile archive")]);
      download.hidden = false;
      copySteps.hidden = false;
      llmProvider.hidden = false;
      openLlm.hidden = false;
      reload.hidden = false;
      if (updateStatus.latestUrl) {
        link.href = updateStatus.latestUrl;
        link.hidden = false;
      }
      return;
    }
    if (updateStatus.error) {
      root.dataset.state = "error";
      title.textContent = tx("Update check failed");
      detail.textContent = t("updateErrorDetail", "$1. Installed v$2.", [updateStatus.error, installedVersion]);
      return;
    }
    title.textContent = tx("milXdy is up to date");
    detail.textContent = t("updateCurrentDetail", "Installed v$1. Last checked $2.", [updateStatus.currentVersion, formatCheckedAt(updateStatus.checkedAt)]);
    copySteps.hidden = false;
    llmProvider.hidden = false;
    openLlm.hidden = false;
    reload.hidden = false;
  }
  async function currentUpdateStatus() {
    const stored = await chrome.storage.local.get(UPDATE_STATUS_KEY);
    return isUpdateStatus(stored[UPDATE_STATUS_KEY]) ? stored[UPDATE_STATUS_KEY] : null;
  }
  function updateStepsText(status) {
    const installedVersion = chrome.runtime.getManifest().version;
    const latest = status?.latestVersion ? `v${status.latestVersion}` : "the latest release";
    const asset = status?.latestAssetName ? ` (${status.latestAssetName})` : "";
    const expected = status?.expectedAssetName ? `Expected archive: ${status.expectedAssetName}` : "";
    const releaseUrl = status?.latestUrl || "https://github.com/bonklek/milXdy/releases";
    const downloadUrl = status?.latestAssetUrl || releaseUrl;
    return [
      `milXdy in-place update steps`,
      "",
      `Installed: v${status?.currentVersion || installedVersion}`,
      `Target: ${latest}${asset}`,
      expected,
      "",
      "1. Download the latest milXdy release zip:",
      downloadUrl,
      "2. Unzip it over the same folder this unpacked extension already uses.",
      "3. Do not remove milXdy from chrome://extensions.",
      "4. Do not load a fresh folder as a second unpacked extension.",
      "5. Return to the milXdy popup and click Reload, or press reload on the existing chrome://extensions card.",
      "6. Refresh open X/Twitter tabs.",
      "",
      "Keeping the same loaded folder preserves Chrome extension storage, including Maxxer stats, settings, diagnostics, and RemiNet/Beetol login state."
    ].join("\n");
  }
  function updateStepsLlmPrompt(status) {
    return [
      "Help me update a Chrome unpacked extension named milXdy without losing local extension storage.",
      "",
      "Use these exact update steps as the source of truth. Turn them into a concise checklist, ask me before any destructive step, and remind me not to remove the existing extension or load a second folder.",
      "",
      updateStepsText(status)
    ].join("\n");
  }
  function normalizeUpdateLlmProvider(value) {
    return value === "chatgpt" || value === "claude" || value === "grok" || value === "custom" ? value : "none";
  }
  async function saveUpdateLlmProvider(value) {
    const provider = normalizeUpdateLlmProvider(value);
    const updates = { [UPDATE_LLM_PROVIDER_KEY]: provider };
    if (provider === "custom") {
      const stored = await chrome.storage.local.get(UPDATE_LLM_CUSTOM_URL_KEY);
      const current = typeof stored[UPDATE_LLM_CUSTOM_URL_KEY] === "string" ? stored[UPDATE_LLM_CUSTOM_URL_KEY] : "";
      if (!current) {
        const customUrl = window.prompt(tx("Custom LLM chat URL"), "https://chat.openai.com/")?.trim() || "";
        if (customUrl) updates[UPDATE_LLM_CUSTOM_URL_KEY] = customUrl;
      }
    }
    await chrome.storage.local.set(updates);
    return provider;
  }
  async function updateLlmUrl(provider) {
    if (provider === "none") return null;
    if (provider === "claude") return "https://claude.ai/new";
    if (provider === "grok") return "https://x.com/i/grok";
    if (provider === "custom") {
      const stored = await chrome.storage.local.get(UPDATE_LLM_CUSTOM_URL_KEY);
      return typeof stored[UPDATE_LLM_CUSTOM_URL_KEY] === "string" && stored[UPDATE_LLM_CUSTOM_URL_KEY].trim() ? stored[UPDATE_LLM_CUSTOM_URL_KEY].trim() : null;
    }
    return "https://chatgpt.com/";
  }
  function isUpdateStatus(value) {
    if (!value || typeof value !== "object") return false;
    const record = value;
    return typeof record.checkedAt === "number" && typeof record.currentVersion === "string" && (typeof record.latestAssetUrl === "string" || record.latestAssetUrl == null) && (typeof record.latestAssetName === "string" || record.latestAssetName == null) && (typeof record.expectedAssetName === "string" || record.expectedAssetName == null) && (typeof record.matchedExpectedAsset === "boolean" || record.matchedExpectedAsset == null) && typeof record.updateAvailable === "boolean";
  }
  function formatCheckedAt(value) {
    if (!Number.isFinite(value) || value <= 0) return tx("recently");
    return new Intl.DateTimeFormat(void 0, {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit"
    }).format(new Date(value));
  }
  async function renderStatus() {
    const statusGrid = document.getElementById("statusGrid");
    if (!statusGrid) return;
    const [local, sync] = await Promise.all([
      chrome.storage.local.get([
        "stats",
        "matchedAccounts",
        "playerStats",
        "milxdy.diagnostics.scanner",
        "milxdy.diagnostics.miladyDetection",
        "milxdy.diagnostics.runtime",
        "remiliaWikiHyperlink.performance",
        PERFORMANCE_MODE_KEY,
        RESKIN_PROFILE_KEY
      ]),
      chrome.storage.sync.get(["mode"])
    ]);
    const stats = objectValue2(local.stats);
    const matchedAccounts = objectValue2(local.matchedAccounts);
    const scanner = objectValue2(local["milxdy.diagnostics.scanner"]);
    const miladyDetection = objectValue2(local["milxdy.diagnostics.miladyDetection"]);
    const runtime = objectValue2(local["milxdy.diagnostics.runtime"]);
    const wikiPerformance = objectValue2(local["remiliaWikiHyperlink.performance"]);
    const performanceMode = normalizePerformanceMode(local[PERFORMANCE_MODE_KEY]);
    const profile = typeof local[RESKIN_PROFILE_KEY] === "string" ? local[RESKIN_PROFILE_KEY] : DEFAULT_RESKIN_PROFILE;
    statusGrid.innerHTML = "";
    for (const item of [
      [tx("Reskin"), profile],
      [tx("Performance"), performanceMode],
      [tx("Build"), `${BUILD_TARGET}/${BUILD_PROFILE}`],
      [tx("Loaded apps"), stringList(runtime.loadedApps)],
      [tx("Heavy apps"), stringList(runtime.loadedHeavyApps)],
      [tx("Worker-heavy"), stringList(runtime.loadedWorkerHeavyApps)],
      [tx("Network apps"), stringList(runtime.loadedNetworkApps)],
      [tx("Mode"), typeof sync.mode === "string" ? sync.mode : "milady"],
      [tx("Maxxer matches"), String(Object.keys(matchedAccounts).length)],
      [tx("Avatars checked"), String(stats.avatarsChecked ?? 0)],
      [tx("Cache hits"), String(stats.cacheHits ?? 0)],
      [tx("Scanner emitted"), String(scanner.surfacesEmitted ?? 0)],
      [tx("Scanner flush"), `${String(scanner.lastFlushMs ?? 0)} ms`],
      [tx("Detection queue"), t("statusActiveQueued", "$1 active / $2 queued", [String(miladyDetection.active ?? 0), String(miladyDetection.queued ?? 0)])],
      [tx("Wiki links"), String(wikiPerformance.linksCreated ?? 0)]
    ]) {
      const node = document.createElement("div");
      node.className = "status-item";
      node.innerHTML = `<strong>${escapeHtml(item[1])}</strong><span>${escapeHtml(item[0])}</span>`;
      statusGrid.appendChild(node);
    }
  }
  var BENCHMARK_PROFILE_ORDER = ["max", "moderate", "min"];
  var BENCHMARK_PROFILE_LABEL = {
    max: "Max",
    moderate: "Mod",
    min: "Min"
  };
  function setupBenchmarkControls() {
    const startButton = document.getElementById("benchmarkStart");
    const copyButton = document.getElementById("benchmarkCopy");
    const message = document.getElementById("benchmarkMessage");
    const report = document.getElementById("benchmarkReport");
    if (!startButton || !report) return;
    let copyText = "";
    const setMessage = (text, flag) => {
      if (!message) return;
      message.textContent = text;
      if (flag) message.dataset.flag = flag;
      else delete message.dataset.flag;
    };
    void renderBenchmarkReport(report).then((rendered) => {
      copyText = rendered.copyText;
      if (copyButton) copyButton.hidden = copyText.length === 0;
      if (rendered.verdict?.over2x) setMessage(t("benchmarkMaxVsModerate", "Max is $1 vs Moderate.", [rendered.verdict.text]), "over");
    });
    startButton.addEventListener("click", async () => {
      const [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true }).catch(() => []);
      const tabId = activeTab?.id;
      const url = activeTab?.url ?? "";
      if (typeof tabId !== "number" || !/^https:\/\/(x\.com|twitter\.com)\//.test(url)) {
        setMessage(tx("Switch to the X/Twitter tab you want to measure, then start the benchmark."));
        return;
      }
      const enabled = await chrome.storage.local.get({ "milxdy.diagnostics.enabled": false }).catch(() => ({ "milxdy.diagnostics.enabled": false }));
      if (enabled["milxdy.diagnostics.enabled"] !== true) {
        setMessage(tx('Enable "Collect performance counters" above so results are saved for comparison.'));
        return;
      }
      startButton.disabled = true;
      const seconds = Math.round(DEFAULT_BENCHMARK_DURATION_MS / 1e3);
      setMessage(t("benchmarkSampling", "Sampling for $1s - keep that X tab visible and scroll the feed until this finishes...", [seconds]));
      try {
        const response = await chrome.tabs.sendMessage(tabId, { type: BENCHMARK_START_MESSAGE });
        if (response?.busy) {
          setMessage(tx("A benchmark is already running on that tab - wait for it to finish."));
        } else if (!response?.ok || !response.result) {
          setMessage(tx("No frames were sampled. Keep the X tab focused and scroll during the run, then retry."));
        } else {
          const rendered = await renderBenchmarkReport(report);
          copyText = rendered.copyText;
          if (copyButton) copyButton.hidden = copyText.length === 0;
          showRunOutcome(response.result, rendered.verdict, setMessage);
        }
      } catch {
        setMessage(tx("Could not reach the X tab - reload it so the latest extension is loaded, then retry."));
      } finally {
        startButton.disabled = false;
      }
    });
    copyButton?.addEventListener("click", () => {
      if (!copyText) return;
      void navigator.clipboard.writeText(copyText).then(() => setMessage(tx("Report copied to clipboard."))).catch(() => setMessage(tx("Copy failed. Select the report manually.")));
    });
  }
  function showRunOutcome(result, verdict, setMessage) {
    if (verdict?.over2x) {
      setMessage(t("benchmarkRecordedVerdict", "Recorded $1. Max is $2 vs Moderate.", [result.profile, verdict.text]), "over");
      return;
    }
    setMessage(
      t("benchmarkRecorded", "Recorded $1: $2 fps avg, worst frame gap $3 ms, $4 long tasks.", [result.profile, result.averageFps, result.worstFrameGapMs, result.longTasks])
    );
  }
  async function renderBenchmarkReport(container) {
    const keys = BENCHMARK_PROFILE_ORDER.map((profile) => `${BENCHMARK_RESULT_PREFIX}${profile}`);
    const stored = await chrome.storage.local.get(keys).catch(() => ({}));
    const results = /* @__PURE__ */ new Map();
    for (const profile of BENCHMARK_PROFILE_ORDER) {
      const value = stored[`${BENCHMARK_RESULT_PREFIX}${profile}`];
      if (value && typeof value === "object") results.set(profile, value);
    }
    container.innerHTML = "";
    if (results.size === 0) return { copyText: "", verdict: null };
    const present = BENCHMARK_PROFILE_ORDER.filter((profile) => results.has(profile));
    const rows = [
      [tx("Avg FPS"), (r) => String(r.averageFps)],
      [tx("Worst frame gap"), (r) => `${r.worstFrameGapMs} ms`],
      [tx("Frames >50ms"), (r) => String(r.framesOver50ms)],
      [tx("Frames >100ms"), (r) => String(r.framesOver100ms)],
      [tx("Long tasks"), (r) => String(r.longTasks)],
      [tx("Worst long task"), (r) => `${r.worstLongTaskMs} ms`]
    ];
    const addItem = (label, value, danger = false) => {
      const node = document.createElement("div");
      node.className = danger ? "status-item is-danger" : "status-item";
      node.innerHTML = `<strong>${escapeHtml(value)}</strong><span>${escapeHtml(label)}</span>`;
      container.appendChild(node);
    };
    for (const [label, read] of rows) {
      const value = present.map((profile) => `${BENCHMARK_PROFILE_LABEL[profile]} ${read(results.get(profile))}`).join("  /  ");
      addItem(label, value);
    }
    for (const key of TRACKED_FEATURE_TIMINGS) {
      const cells = present.map((profile) => {
        const timing = results.get(profile).featureTimings?.[key];
        return timing ? `${BENCHMARK_PROFILE_LABEL[profile]} ${timing.averageMs}ms\xD7${timing.count}` : null;
      }).filter((cell) => cell !== null);
      if (cells.length > 0) addItem(key, cells.join("  /  "));
    }
    const verdict = benchmarkVerdict(results);
    if (verdict) addItem(tx("Max vs Moderate"), verdict.text, verdict.over2x);
    return { copyText: buildBenchmarkReportText(results, verdict), verdict };
  }
  function benchmarkVerdict(results) {
    const max = results.get("max");
    const moderate = results.get("moderate");
    if (!max || !moderate) return null;
    const ratios = [];
    const ratio = (a, b) => {
      if (b > 0) return a / b;
      return a > 0 ? Infinity : null;
    };
    const gap = ratio(max.worstFrameGapMs, moderate.worstFrameGapMs);
    const over50 = ratio(max.framesOver50ms, moderate.framesOver50ms);
    const tasks = ratio(max.longTasks, moderate.longTasks);
    if (gap !== null) ratios.push(["worst frame gap", gap]);
    if (over50 !== null) ratios.push(["frames >50ms", over50]);
    if (tasks !== null) ratios.push(["long tasks", tasks]);
    if (ratios.length === 0) return null;
    const worst = ratios.reduce((a, b) => b[1] > a[1] ? b : a);
    const over2x = worst[1] > 2;
    let text;
    if (!Number.isFinite(worst[1])) {
      text = t("benchmarkVerdictIntroduced", "introducing $1 Moderate never had - over 2x", [tx(worst[0])]);
    } else if (worst[1] <= 1) {
      text = tx("no worse than Moderate");
    } else if (over2x) {
      text = t("benchmarkVerdictOver2x", "$1x worse ($2) - over 2x", [worst[1].toFixed(1), tx(worst[0])]);
    } else {
      text = t("benchmarkVerdictWorse", "$1x worse ($2)", [worst[1].toFixed(1), tx(worst[0])]);
    }
    return { text, over2x };
  }
  function buildBenchmarkReportText(results, verdict) {
    const lines = ["milXdy Max profile benchmark", `Build: ${BUILD_TARGET}/${BUILD_PROFILE}`, ""];
    for (const profile of BENCHMARK_PROFILE_ORDER) {
      const r = results.get(profile);
      if (!r) continue;
      lines.push(
        `[${profile}] ${Math.round(r.durationMs / 1e3)}s sample`,
        `  avg FPS: ${r.averageFps}  worst frame gap: ${r.worstFrameGapMs}ms`,
        `  frames >50ms: ${r.framesOver50ms}  >100ms: ${r.framesOver100ms}`,
        `  long tasks: ${r.longTasks}  worst: ${r.worstLongTaskMs}ms  total: ${r.longTaskTotalMs}ms`
      );
      const timings = TRACKED_FEATURE_TIMINGS.map((key) => {
        const t2 = r.featureTimings?.[key];
        return t2 ? `${key}=${t2.averageMs}ms\xD7${t2.count}` : null;
      }).filter(Boolean);
      if (timings.length > 0) lines.push(`  feature timings: ${timings.join(", ")}`);
      lines.push("");
    }
    if (verdict) lines.push(`Verdict: Max is ${verdict.text} vs Moderate.`);
    return lines.join("\n").trimEnd();
  }
  function setupReportActions() {
    const message = document.getElementById("reportMessage");
    const llmAssist = document.getElementById("reportLlmAssist");
    const buttons = Array.from(document.querySelectorAll("[data-report-target]"));
    for (const button of buttons) {
      button.addEventListener("click", () => {
        const target = button.dataset.reportTarget === "github" ? "github" : "x";
        const template = bugReportTemplate();
        if (llmAssist?.checked) {
          void navigator.clipboard.writeText(llmBugReportPrompt(target, template)).then(() => {
            void openExternalUrl(target === "github" ? GITHUB_ISSUES_NEW_URL : xReplyUrl("")).then(() => showLlmPromptCopiedNotification(target)).catch(() => showLlmPromptCopiedNotification(target));
            if (message) {
              message.textContent = t("reportLlmPromptCopied", "LLM prompt copied. Paste it into a chat window, then use the opened $1 when your report is ready.", [target === "github" ? "GitHub issue" : "X reply"]);
            }
          }).catch(() => {
            if (message) message.textContent = tx("Copy failed. Disable LLM assisted to open a prefilled report instead.");
          });
          return;
        }
        if (target === "github") {
          openExternalUrl(githubIssueUrl(template));
          if (message) message.textContent = tx("Opened GitHub issue form.");
          return;
        }
        openExternalUrl(xReplyUrl(template.x));
        if (message) message.textContent = tx("Opened X reply composer.");
      });
    }
  }
  function bugReportTemplate() {
    const version = chrome.runtime.getManifest().version;
    return {
      title: "[Bug]: ",
      full: [
        "### Bug report",
        "",
        `milXdy version: ${version}`,
        `Build: ${BUILD_TARGET}/${BUILD_PROFILE}`,
        "Browser:",
        "Feature area:",
        "What happened:",
        "Expected:",
        "Steps to reproduce:",
        "Console errors/screenshots:"
      ].join("\n"),
      x: [
        "milXdy bug report",
        `v${version} ${BUILD_TARGET}/${BUILD_PROFILE}`,
        "Feature:",
        "Issue:",
        "Steps:",
        "Expected:"
      ].join("\n")
    };
  }
  function llmBugReportPrompt(target, template) {
    const version = chrome.runtime.getManifest().version;
    const targetInstructions = target === "github" ? [
      "Final destination: GitHub issue.",
      "Output a clear issue title and a Markdown body that follows the template below.",
      "Prefer concise sections, reproduction steps, expected behavior, actual behavior, environment, suspected area, screenshots/logs, and impact.",
      "If information is missing, ask targeted questions before drafting. Do not invent facts."
    ] : [
      "Final destination: X reply to the milXdy bug collector tweet.",
      `Collector tweet: ${X_FEEDBACK_COLLECTOR_URL}`,
      "Respect X character limits. First try to produce one reply under 240 characters that includes feature area, symptom, and reproduction cue.",
      "If the bug needs more detail, output a short reply plus a second expanded note. If you can generate images, offer to create a screenshot-style summary card so the report can fit despite character limits.",
      "Ask targeted questions before drafting. Do not invent facts."
    ];
    return [
      "Help me create a high-quality milXdy bug report through a short interview.",
      "",
      `milXdy version: ${version}`,
      `Build: ${BUILD_TARGET}/${BUILD_PROFILE}`,
      ...targetInstructions,
      "",
      "Interview flow:",
      "1. Ask only the most relevant questions needed to make the report actionable.",
      "2. Prioritize exact page or feature, what the user clicked or saw, expected vs actual behavior, repeatability, browser/extension version, console errors, screenshots, and whether reloading X or the extension changes anything.",
      "3. If the user is unsure, help them gather evidence with simple steps, such as checking the Diag tab values or copying visible error text.",
      "4. When enough detail is available, output only the final report text for the selected destination.",
      "",
      "Quality bar:",
      "- Make it reproducible.",
      "- Keep speculation separate from observed facts.",
      "- Include privacy reminders before asking for screenshots or logs.",
      "- Keep the user's tone intact while making the report concise.",
      "",
      "Template:",
      target === "github" ? template.full : template.x
    ].join("\n");
  }
  function showLlmPromptCopiedNotification(target) {
    chrome.notifications.create(`milxdy-llm-bug-report-${Date.now()}`, {
      type: "basic",
      iconUrl: chrome.runtime.getURL("icons/icon128.png"),
      title: tx("LLM prompt copied"),
      message: t("reportNotificationPromptCopied", "Paste it into your LLM chat, answer its questions, then use the opened $1 for the final bug report.", [target === "github" ? "GitHub issue" : "X reply"])
    });
  }
  function githubIssueUrl(template) {
    const url = new URL(GITHUB_ISSUES_NEW_URL);
    url.searchParams.set("title", template.title);
    url.searchParams.set("body", template.full);
    url.searchParams.set("labels", "bug");
    return url.toString();
  }
  function xReplyUrl(template) {
    const url = new URL(X_FEEDBACK_REPLY_URL);
    url.searchParams.set("in_reply_to", X_FEEDBACK_POST_ID);
    url.searchParams.set("text", template);
    return url.toString();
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
  async function setupBeetolPanel() {
    const session = document.getElementById("beetolSession");
    const status = document.getElementById("beetolStatus");
    const authDetail = document.getElementById("beetolAuthDetail");
    const logout = document.getElementById("beetolLogout");
    const openSso = document.getElementById("beetolOpenSso");
    const retrySession = document.getElementById("beetolRetrySession");
    const pokeDiagnostic = document.getElementById("beetolPokeDiagnostic");
    const color = document.getElementById("beetolColor");
    const mode = document.getElementById("beetolMode");
    const message = document.getElementById("beetolMessage");
    if (!session || !status || !authDetail || !logout || !openSso || !retrySession || !pokeDiagnostic || !color || !mode || !message) return;
    const settings = await chrome.storage.local.get(["beetolColor", "beetolMode"]);
    color.value = typeof settings.beetolColor === "string" ? settings.beetolColor : "red";
    mode.value = typeof settings.beetolMode === "string" ? settings.beetolMode : "settings";
    const setMessage = (text, kind = "") => {
      message.textContent = text;
      if (kind) message.dataset.kind = kind;
      else delete message.dataset.kind;
    };
    const renderAuth = (signedIn2, method = "") => {
      session.toggleAttribute("data-signed-in", signedIn2);
      status.parentElement?.toggleAttribute("data-signed-in", signedIn2);
      status.textContent = signedIn2 ? t("beetolLoginActive", "Login active$1", [method === "session" ? tx(" via browser session") : ""]) : tx("Not signed in");
      authDetail.textContent = signedIn2 ? "" : tx("Sign in on remilia.net, then retry the browser session to use Beetol hunts and RemiStats pokes.");
      logout.hidden = !signedIn2;
      openSso.hidden = signedIn2;
      retrySession.hidden = signedIn2;
      if (signedIn2) pokeDiagnostic.hidden = true;
    };
    const auth = await chrome.runtime.sendMessage({ type: "beetol:authStatus" }).catch(() => null);
    const signedIn = Boolean(auth?.signedIn);
    renderAuth(signedIn, typeof auth?.method === "string" ? auth.method : "");
    if (signedIn) pokeDiagnostic.hidden = true;
    else await renderPokeDiagnostic(pokeDiagnostic);
    openSso.addEventListener("click", () => {
      openExternalUrl(REMILIA_NET_LOGIN_URL);
      setMessage(tx("Click Log in on RemiliaNET, finish the site login flow, then click Retry session."));
    });
    retrySession.addEventListener("click", () => {
      retrySession.disabled = true;
      setMessage(tx("Checking browser session..."));
      void chrome.runtime.sendMessage({ type: "beetol:sessionStatus" }).then((response) => {
        const signedIn2 = Boolean(response?.signedIn);
        renderAuth(signedIn2, signedIn2 ? "session" : "");
        setMessage(
          signedIn2 ? tx("Browser session detected.") : tx("No browser session detected. Complete RemiliaNET SSO first."),
          signedIn2 ? "" : "warn"
        );
      }).finally(() => {
        retrySession.disabled = false;
      });
    });
    logout.addEventListener("click", () => {
      void chrome.runtime.sendMessage({ type: "beetol:logout" }).then(() => {
        setMessage(tx("Disconnected from milXdy. Your RemiliaNET website session may still be active."));
        renderAuth(false);
      });
    });
    color.addEventListener("change", () => {
      void chrome.storage.local.set({ beetolColor: color.value });
    });
    mode.addEventListener("change", () => {
      void chrome.storage.local.set({ beetolMode: mode.value });
    });
  }
  async function renderPokeDiagnostic(root) {
    const stored = await chrome.storage.local.get(LAST_POKE_DIAGNOSTIC_KEY);
    const diagnostic = objectValue2(stored[LAST_POKE_DIAGNOSTIC_KEY]);
    if (!Object.keys(diagnostic).length) {
      root.hidden = true;
      return;
    }
    const updatedAt = typeof diagnostic.updatedAt === "number" ? formatCheckedAt(diagnostic.updatedAt) : tx("unknown");
    root.hidden = false;
    root.textContent = [
      t("beetolLastPoke", "Last poke: $1 ($2)", [diagnostic.ok ? tx("ok") : tx("failed"), updatedAt]),
      t("beetolTarget", "Target: $1", [String(diagnostic.username || "")]),
      t("beetolError", "Error: $1", [String(diagnostic.error || "")])
    ].join("\n");
  }
})();
