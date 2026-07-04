// src/features/post-reading/selectors.ts
var TWEET = 'article[data-testid="tweet"]';
var TWEET_TEXT = '[data-testid="tweetText"]';
var X_ARTICLE_BODY = [
  '[data-testid*="article" i] [dir="auto"]',
  '[data-testid*="Article" i] [dir="auto"]',
  '[data-testid*="article" i] p',
  '[data-testid*="Article" i] p',
  '[role="article"] [dir="auto"]',
  'main [dir="auto"]'
].join(", ");
var QUOTE_TWEET = '[data-testid="quoteTweet"]';
var USER_NAME = '[data-testid="User-Name"]';
var TWEET_PHOTO = '[data-testid="tweetPhoto"]';
var CARD_WRAPPER = '[data-testid="card.wrapper"]';
var ACTION_BUTTONS = [
  '[data-testid="reply"]',
  '[data-testid="retweet"]',
  '[data-testid="like"]',
  '[data-testid="unlike"]',
  '[data-testid="share"]',
  '[aria-label*="Grok"]'
].join(", ");
var POST_READING_BUTTON = '[data-post-reading-button="true"]';

// src/features/post-reading/extractText.ts
function extractReadablePost(tweet, settings2) {
  if (isXArticleContainer(tweet)) return extractReadableArticle(tweet, settings2);
  const mainTweet = tweet;
  const textElements = Array.from(mainTweet.querySelectorAll(TWEET_TEXT));
  const quoteElement = settings2.includeQuotes ? findQuoteElement(mainTweet, textElements) : null;
  const authorDisplayName = extractAuthorDisplayName(mainTweet, quoteElement) || "Someone";
  const text = cleanText(extractOwnTweetText(mainTweet, quoteElement, settings2.includeHyperlinks, textElements));
  const quote = quoteElement ? {
    authorDisplayName: extractAuthorDisplayName(quoteElement, null) || extractFallbackQuoteAuthor(mainTweet, authorDisplayName) || "Someone",
    text: cleanText(extractOwnTweetText(quoteElement, null, settings2.includeHyperlinks)),
    url: extractQuoteUrl(quoteElement, mainTweet)
  } : null;
  const imageDescriptions = settings2.includeImageAltText ? extractImageDescriptions(mainTweet) : [];
  const hasOcrCandidateImages = settings2.includeImageOcr && Boolean(mainTweet.querySelector(TWEET_PHOTO));
  const linkPreviews = settings2.includeLinkPreviews ? extractLinkPreviews(mainTweet) : [];
  const pollOptions = extractPollOptions(mainTweet);
  if (!text && !quote?.text && imageDescriptions.length === 0 && !hasOcrCandidateImages && linkPreviews.length === 0 && pollOptions.length === 0) {
    return null;
  }
  return {
    authorDisplayName,
    text,
    url: extractMainTweetUrl(mainTweet, quoteElement),
    quote: quote?.text || quote?.url ? quote : null,
    imageDescriptions,
    imageTexts: [],
    linkPreviews,
    pollOptions
  };
}
function formatReadablePost(post, settings2) {
  const segments = [];
  if (settings2.includeQuotes && post.quote) {
    segments.push(sentenceClause(`${post.quote.authorDisplayName} said "${post.quote.text}"`));
  }
  for (const description of post.imageDescriptions) {
    segments.push(`Image description: "${description}"`);
  }
  for (const [index, text] of post.imageTexts.entries()) {
    segments.push(`${imageTextPrefix(index, post.imageTexts.length)} "${text}"`);
  }
  if (settings2.includeQuotes && post.quote) {
    const sameAuthor = sameDisplayName(post.authorDisplayName, post.quote.authorDisplayName);
    if (post.text) {
      segments.push(sentenceClause(sameAuthor ? `Then "${post.text}"` : `${post.authorDisplayName} quoted ${post.quote.authorDisplayName} with "${post.text}"`));
    } else {
      segments.push(sentenceClause(sameAuthor ? "Then quoted their own post" : `${post.authorDisplayName} quoted ${post.quote.authorDisplayName}`));
    }
  } else if (post.text) {
    segments.push(sentenceClause(`${post.authorDisplayName} said "${post.text}"`));
  }
  for (const preview of post.linkPreviews) {
    segments.push(`Link preview: "${preview}"`);
  }
  if (post.pollOptions.length > 0) {
    segments.push(`Poll options: ${post.pollOptions.map((option) => `"${option}"`).join(", ")}`);
  }
  return segments.join(" ");
}
function sameDisplayName(left, right) {
  return normalizeDisplayName(left) === normalizeDisplayName(right);
}
function isXArticleContainer(element) {
  return /^\/i\/article\/\d+/.test(window.location.pathname) && Boolean(element.matches('[data-testid="primaryColumn"], main, article') || element.querySelector(X_ARTICLE_BODY));
}
function getArticleBodyElements(container) {
  const candidates = Array.from(container.querySelectorAll(`${X_ARTICLE_BODY}, h1, h2, p`)).filter(isReadableArticleTextElement);
  return Array.from(new Set(candidates));
}
function isReadableArticleTextElement(element) {
  if (element.closest('[role="navigation"], nav, header[role="banner"], [data-testid="sidebarColumn"], [data-testid="User-Name"], [data-testid="placementTracking"]')) return false;
  const text = cleanText(element.innerText || element.textContent || "");
  if (text.length < 2) return false;
  if (/^(post|reply|repost|like|share|follow|subscribe)$/i.test(text)) return false;
  return true;
}
function extractArticleAuthorName(container) {
  const link = Array.from(container.querySelectorAll('a[href^="/"], a[href^="https://x.com/"], a[href^="https://twitter.com/"]')).find((anchor) => {
    const href = anchor.getAttribute("href") || "";
    return !href.includes("/status/") && !href.includes("/i/article/") && /\/[A-Za-z0-9_]{1,15}/.test(href);
  });
  return cleanText(link?.textContent || "") || null;
}
function normalizeDisplayName(value) {
  return value.toLowerCase().replace(/\s+/g, " ").trim();
}
function imageTextPrefix(index, count) {
  if (count <= 1) return "The image says";
  return `The ${ordinal(index + 1)} image says`;
}
function ordinal(value) {
  if (value === 1) return "first";
  if (value === 2) return "second";
  if (value === 3) return "third";
  return `${value}th`;
}
function extractMainTweetUrl(mainTweet, quoteElement) {
  const links = Array.from(mainTweet.querySelectorAll('a[href*="/status/"]'));
  const ownLink = links.find((link) => !(quoteElement && quoteElement.contains(link)) && getStatusId(link));
  return normalizeStatusUrl(ownLink?.href || window.location.href);
}
function extractQuoteUrl(quoteElement, mainTweet) {
  const mainTweetId = extractMainTweetId(mainTweet, quoteElement);
  const href = findQuoteStatusHref(quoteElement, mainTweet);
  if (!href) return null;
  try {
    const url = new URL(href, window.location.origin);
    const quoteTweetId = getStatusId(url);
    if (!quoteTweetId || quoteTweetId === mainTweetId) return null;
    if (url.hostname === "twitter.com") url.hostname = "x.com";
    url.search = "";
    url.hash = "";
    return url.toString();
  } catch {
    return null;
  }
}
function normalizeStatusUrl(value) {
  try {
    const url = new URL(value, window.location.origin);
    if (!getStatusId(url)) return null;
    if (url.hostname === "twitter.com") url.hostname = "x.com";
    url.search = "";
    url.hash = "";
    return url.toString();
  } catch {
    return null;
  }
}
function findQuoteStatusHref(quoteElement, mainTweet) {
  if (quoteElement.matches('a[href*="/status/"]')) return quoteElement.href;
  const mainTweetId = extractMainTweetId(mainTweet, quoteElement);
  const scopedLinks = Array.from(quoteElement.querySelectorAll('a[href*="/status/"]'));
  const scopedStatusLink = scopedLinks.find((link) => /\/status\/\d+/.test(link.pathname));
  if (scopedStatusLink) return scopedStatusLink.href;
  const closestStatusLink = quoteElement.closest('a[href*="/status/"]');
  if (closestStatusLink && /\/status\/\d+/.test(closestStatusLink.pathname)) return closestStatusLink.href;
  const roleLink = quoteElement.closest('div[role="link"], [data-testid="quoteTweet"]');
  const roleStatusLink = roleLink?.querySelector('a[href*="/status/"]');
  if (roleStatusLink && /\/status\/\d+/.test(roleStatusLink.pathname)) return roleStatusLink.href;
  const dataHref = quoteElement.closest("[data-href]")?.getAttribute("data-href") || roleLink?.getAttribute("data-href");
  if (dataHref && /\/status\/\d+/.test(dataHref)) return dataHref;
  const attributeStatusHref = findStatusHrefInAttributes(quoteElement) || (roleLink ? findStatusHrefInAttributes(roleLink) : null);
  if (attributeStatusHref) return attributeStatusHref;
  const textStatusHref = findStatusHrefInText(quoteElement.textContent || "") || (roleLink ? findStatusHrefInText(roleLink.textContent || "") : null);
  if (textStatusHref) return textStatusHref;
  const quoteHandle = extractQuoteHandle(quoteElement, roleLink);
  const handleStatusLink = quoteHandle ? findQuoteStatusLinkByHandle(mainTweet, quoteHandle, mainTweetId) : null;
  if (handleStatusLink) return handleStatusLink.href;
  const nonMainStatusLinks = uniqueStatusLinks(Array.from(mainTweet.querySelectorAll('a[href*="/status/"]'))).filter((link) => getStatusId(link) !== mainTweetId && !link.closest(USER_NAME));
  if (nonMainStatusLinks.length === 1) return nonMainStatusLinks[0].href;
  return findQuoteStatusLink(mainTweet, quoteElement, mainTweetId)?.href || null;
}
function extractQuoteHandle(quoteElement, roleLink) {
  const roots = [quoteElement, roleLink].filter((element) => Boolean(element));
  for (const root of roots) {
    const profileLink = Array.from(root.querySelectorAll('a[href^="/"], a[href^="https://x.com/"], a[href^="https://twitter.com/"]')).find((link) => {
      const pathname = new URL(link.href, window.location.origin).pathname;
      return /^\/[^/]+\/?$/.test(pathname) && !pathname.includes("/status/");
    });
    const linkHandle = profileLink ? new URL(profileLink.href, window.location.origin).pathname.match(/^\/([^/]+)\/?$/)?.[1] : null;
    if (linkHandle && !isReservedXPath(linkHandle)) return linkHandle.toLowerCase();
    const textHandle = (root.textContent || "").match(/@([A-Za-z0-9_]{1,15})/i)?.[1];
    if (textHandle) return textHandle.toLowerCase();
  }
  return null;
}
function findQuoteStatusLinkByHandle(mainTweet, handle, mainTweetId) {
  return uniqueStatusLinks(Array.from(mainTweet.querySelectorAll('a[href*="/status/"]'))).find((link) => {
    const url = new URL(link.href, window.location.origin);
    const parts = url.pathname.split("/").filter(Boolean);
    return parts[0]?.toLowerCase() === handle && getStatusId(url) !== mainTweetId && !link.closest(USER_NAME);
  }) || null;
}
function findStatusHrefInAttributes(root) {
  const attributes = ["href", "data-href", "data-url", "data-expanded-url", "aria-label", "title"];
  const elements = [root, ...Array.from(root.querySelectorAll("a[href], [data-href], [data-url], [data-expanded-url], [aria-label], [title]"))];
  for (const element of elements) {
    for (const attribute of attributes) {
      const value = element.getAttribute(attribute);
      const href = value ? findStatusHrefInText(value) : null;
      if (href) return href;
    }
  }
  return null;
}
function findStatusHrefInText(value) {
  const absolute = value.match(/https?:\/\/(?:x|twitter)\.com\/[^/\s"'<>]+\/status\/\d+/i)?.[0];
  if (absolute) return absolute;
  const relative = value.match(/\/[^/\s"'<>]+\/status\/\d+/)?.[0];
  if (relative) return relative;
  return null;
}
function extractMainTweetId(mainTweet, quoteElement) {
  const routeId = window.location.pathname.match(/\/status\/(\d+)/)?.[1];
  if (routeId) return routeId;
  const links = Array.from(mainTweet.querySelectorAll('a[href*="/status/"]'));
  const ownLink = links.find((link) => !quoteElement.contains(link) && getStatusId(link));
  return ownLink ? getStatusId(ownLink) : null;
}
function getStatusId(value) {
  return value.pathname.match(/\/status\/(\d+)/)?.[1] || null;
}
function findQuoteStatusLink(mainTweet, quoteElement, mainTweetId) {
  const links = uniqueStatusLinks(Array.from(mainTweet.querySelectorAll('a[href*="/status/"]')));
  const overlapping = links.find((link) => {
    if (getStatusId(link) === mainTweetId || link.closest(USER_NAME)) return false;
    if (link.contains(quoteElement) || quoteElement.contains(link)) return true;
    const rect = link.getBoundingClientRect();
    const quoteRect = quoteElement.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0 && quoteRect.width > 0 && quoteRect.height > 0 && rect.top >= quoteRect.top - 36 && rect.bottom <= quoteRect.bottom + 36;
  });
  if (overlapping) return overlapping;
  return null;
}
function uniqueStatusLinks(links) {
  const seen = /* @__PURE__ */ new Set();
  return links.filter((link) => {
    if (!/\/status\/\d+/.test(link.pathname)) return false;
    const key = normalizeStatusLinkKey(link);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
function normalizeStatusLinkKey(link) {
  return `${link.hostname}${link.pathname}`;
}
function isReservedXPath(value) {
  return /^(home|explore|notifications|messages|i|settings|compose|search|hashtag)$/i.test(value);
}
function sentenceClause(value) {
  return /[.!?]["']?$/.test(value) ? value : `${value}.`;
}
function cleanText(value) {
  return value.replace(/\r\n?/g, "\n").split(/\n+/).map((part) => part.replace(/[^\S\n]+/g, " ").replace(/\s+([.,!?;:])/g, "$1").trim()).filter(Boolean).join("\n\n");
}
function extractReadableArticle(container, settings2) {
  const bodyElements = getArticleBodyElements(container);
  const text = cleanText(bodyElements.map((element) => element.innerText || element.textContent || "").join("\n\n"));
  const authorDisplayName = extractAuthorDisplayName(container, null) || extractArticleAuthorName(container) || "Someone";
  const imageDescriptions = settings2.includeImageAltText ? extractImageDescriptions(container) : [];
  const hasOcrCandidateImages = settings2.includeImageOcr && Boolean(container.querySelector(TWEET_PHOTO));
  const linkPreviews = settings2.includeLinkPreviews ? extractLinkPreviews(container) : [];
  if (!text && imageDescriptions.length === 0 && !hasOcrCandidateImages && linkPreviews.length === 0) return null;
  return {
    authorDisplayName,
    text,
    url: window.location.href,
    quote: null,
    imageDescriptions,
    imageTexts: [],
    linkPreviews,
    pollOptions: []
  };
}
function findQuoteElement(mainTweet, textElements) {
  const explicitQuote = mainTweet.querySelector(QUOTE_TWEET);
  if (explicitQuote) return explicitQuote;
  const fallbackQuoteText = textElements.find((node, index) => {
    if (index === 0) return false;
    const nestedArticle = node.closest("article");
    return !nestedArticle || nestedArticle === mainTweet;
  });
  if (!fallbackQuoteText) return findUnavailableQuoteCard(mainTweet);
  const linkCard = fallbackQuoteText.closest('a[href*="/status/"], div[role="link"]');
  return linkCard || fallbackQuoteText;
}
function findUnavailableQuoteCard(mainTweet) {
  const currentId = extractMainTweetIdFromLinks(mainTweet);
  const cards = Array.from(mainTweet.querySelectorAll('a[href*="/status/"], div[role="link"]'));
  return cards.find((card) => {
    if (card.closest(USER_NAME)) return false;
    const link = card.matches('a[href*="/status/"]') ? card : card.querySelector('a[href*="/status/"]');
    const id = link ? getStatusId(link) : null;
    if (!id || id === currentId) return false;
    return /post is unavailable|x\.com\/[^/]+\/stat/i.test(card.textContent || "");
  }) || null;
}
function extractMainTweetIdFromLinks(mainTweet) {
  const statusLinks = uniqueStatusLinks(Array.from(mainTweet.querySelectorAll('a[href*="/status/"]')));
  return statusLinks[0] ? getStatusId(statusLinks[0]) : null;
}
function extractOwnTweetText(container, quoteElement, includeHyperlinks, scopedTextElements) {
  const texts = [];
  const textElements = scopedTextElements || (container.matches(TWEET_TEXT) ? [container] : Array.from(container.querySelectorAll(TWEET_TEXT)));
  for (const [index, node] of textElements.entries()) {
    if (quoteElement && quoteElement.contains(node)) continue;
    if (quoteElement && node === quoteElement) continue;
    if (quoteElement && container.contains(quoteElement) && index > 0 && !quoteElement.contains(node)) continue;
    const nestedQuote = node.closest(QUOTE_TWEET);
    if (nestedQuote && nestedQuote !== container) continue;
    const text = extractTweetTextNodeText(node, includeHyperlinks);
    if (text.trim()) texts.push(text);
  }
  return texts.join(" ");
}
function extractTweetTextNodeText(node, includeHyperlinks) {
  if (includeHyperlinks) return node.innerText || node.textContent || "";
  const clone = node.cloneNode(true);
  for (const link of Array.from(clone.querySelectorAll("a[href]"))) {
    if (isReadableHyperlink(link)) link.remove();
  }
  return clone.innerText || clone.textContent || "";
}
function isReadableHyperlink(link) {
  const text = cleanText(link.innerText || link.textContent || "");
  const href = link.getAttribute("href") || "";
  if (/^(https?:\/\/|www\.|t\.co\/)/i.test(text)) return true;
  if (/^x\.com\/[^/]+\/stat/i.test(text)) return true;
  if (/^https?:\/\/t\.co\//i.test(href)) return true;
  if (/^https?:\/\/x\.com\/[^/]+\/status\//i.test(href)) return true;
  return Boolean(link.querySelector('[data-testid="card.wrapper"]'));
}
function extractAuthorDisplayName(container, quoteElement) {
  const userNames = container.matches(USER_NAME) ? [container] : Array.from(container.querySelectorAll(USER_NAME));
  const userName = userNames.find((element) => !(quoteElement && quoteElement.contains(element)));
  if (!userName) return null;
  return extractDisplayNameFromUserName(userName);
}
function extractDisplayNameFromUserName(userName) {
  const spans = Array.from(userName.querySelectorAll("span"));
  for (const span of spans) {
    const text = cleanText(span.textContent || "");
    if (!text || text === "\xB7" || text.startsWith("@")) continue;
    if (/^\d+[smhd]$/.test(text)) continue;
    return text;
  }
  return cleanText(userName.textContent || "") || null;
}
function extractFallbackQuoteAuthor(container, mainAuthorDisplayName) {
  const userNames = Array.from(container.querySelectorAll(USER_NAME));
  for (const userName of userNames.slice(1)) {
    const author = extractDisplayNameFromUserName(userName);
    if (author && author !== mainAuthorDisplayName) return author;
  }
  return null;
}
function extractImageDescriptions(container) {
  const values = /* @__PURE__ */ new Set();
  const media = Array.from(container.querySelectorAll(TWEET_PHOTO));
  for (const element of media) {
    for (const image of Array.from(element.querySelectorAll("img[alt]"))) {
      const alt = cleanText(image.alt);
      if (alt && !looksDecorativeAlt(alt)) values.add(alt);
    }
    const aria = cleanText(element.getAttribute("aria-label") || "");
    if (aria && !looksDecorativeAlt(aria)) values.add(aria);
  }
  return Array.from(values);
}
function extractLinkPreviews(container) {
  const previews = /* @__PURE__ */ new Set();
  for (const card of Array.from(container.querySelectorAll(CARD_WRAPPER))) {
    const text = cleanText(card.innerText || card.textContent || "");
    if (text && text.length > 3) previews.add(text);
  }
  return Array.from(previews);
}
function extractPollOptions(container) {
  const options = /* @__PURE__ */ new Set();
  for (const element of Array.from(container.querySelectorAll('[role="radio"], [role="progressbar"]'))) {
    const text = cleanText(element.innerText || element.textContent || element.getAttribute("aria-label") || "");
    if (text && text.length > 1) options.add(text);
  }
  return Array.from(options);
}
function looksDecorativeAlt(value) {
  return /^(image|photo|avatar|profile picture)$/i.test(value);
}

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

// src/features/post-reading/fullQuote.ts
var cache = /* @__PURE__ */ new Map();
var embeddedQuoteCache = /* @__PURE__ */ new Map();
var graphQlConfigCache = null;
var lastEmbeddedQuoteDiagnostic = null;
var lastGraphQlDiscoveryDiagnostic = "not-run";
function getLastEmbeddedQuoteDiagnostic() {
  return lastEmbeddedQuoteDiagnostic;
}
async function fetchFullQuote(url, signal) {
  const normalizedUrl = normalizeQuoteUrl(url);
  if (!normalizedUrl) return { text: null, status: "bad-url" };
  if (cache.has(normalizedUrl)) return { text: cache.get(normalizedUrl) ?? null, status: cache.get(normalizedUrl) ? "ok" : "cached-miss" };
  const attempts = [];
  const graphQlResult = await fetchGraphQlTweetText(normalizedUrl, signal).catch((error) => {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    return attemptResult("graphql", null, "error", safeErrorMessage(error));
  });
  attempts.push(graphQlResult.attempt);
  if (graphQlResult.text) {
    cache.set(normalizedUrl, graphQlResult.text);
    return { text: graphQlResult.text, status: "ok", source: "graphql", attempts };
  }
  const syndicationText = await fetchSyndicationText(normalizedUrl, signal).catch((error) => {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    attempts.push({ source: "syndication", status: "error", reason: safeErrorMessage(error) });
    return null;
  });
  if (syndicationText) {
    attempts.push({ source: "syndication", status: "ok", textLength: syndicationText.length });
    cache.set(normalizedUrl, syndicationText);
    return { text: syndicationText, status: "ok", source: "syndication", attempts };
  }
  if (!attempts.some((attempt) => attempt.source === "syndication")) attempts.push({ source: "syndication", status: "no-text" });
  const htmlText = await fetchHtmlText(normalizedUrl, signal).catch((error) => {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    attempts.push({ source: "html", status: "error", reason: safeErrorMessage(error) });
    return null;
  });
  if (htmlText) {
    attempts.push({ source: "html", status: "ok", textLength: htmlText.length });
    cache.set(normalizedUrl, htmlText);
    return { text: htmlText, status: "ok", source: "html", attempts };
  }
  if (!attempts.some((attempt) => attempt.source === "html")) attempts.push({ source: "html", status: "no-text" });
  const embedText = await fetchOembedText(normalizedUrl, signal).catch((error) => {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    attempts.push({ source: "oembed", status: "error", reason: safeErrorMessage(error) });
    return null;
  });
  if (embedText) {
    attempts.push({ source: "oembed", status: "ok", textLength: embedText.length });
    cache.set(normalizedUrl, embedText);
    return { text: embedText, status: "ok", source: "oembed", attempts };
  }
  if (!attempts.some((attempt) => attempt.source === "oembed")) attempts.push({ source: "oembed", status: "no-text" });
  const renderedText = await fetchRenderedTweetText(normalizedUrl, signal).catch((error) => {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    attempts.push({ source: "rendered", status: "error", reason: safeErrorMessage(error) });
    return null;
  });
  if (renderedText) {
    attempts.push({ source: "rendered", status: "ok", textLength: renderedText.length });
    cache.set(normalizedUrl, renderedText);
    return { text: renderedText, status: "ok", source: "rendered", attempts };
  }
  if (!attempts.some((attempt) => attempt.source === "rendered")) attempts.push({ source: "rendered", status: "no-text" });
  const text = await fetchHtmlText(normalizedUrl, signal);
  cache.set(normalizedUrl, text);
  return { text, status: text ? "ok" : "no-text", source: text ? "html" : void 0, attempts };
}
async function fetchHtmlText(url, signal) {
  const html = await fetchText(url, signal);
  const text = extractTextFromHtml(html);
  return text;
}
async function fetchText(url, signal) {
  if (hasExtensionRuntime()) {
    const response2 = await sendRuntimeMessage({ type: "post-reading:fetchText", url }, signal);
    if (!response2.ok) throw new Error(`Text fetch failed: ${response2.error || response2.status}`);
    return response2.text;
  }
  const response = await fetch(url, {
    credentials: "include",
    signal
  });
  if (!response.ok) throw new Error(`Text fetch failed: ${response.status}`);
  return await response.text();
}
async function fetchEmbeddedQuote(url, signal) {
  const normalizedUrl = normalizeQuoteUrl(url);
  if (!normalizedUrl) return null;
  lastEmbeddedQuoteDiagnostic = null;
  const cachedQuote = embeddedQuoteCache.get(normalizedUrl);
  if (cachedQuote) return cachedQuote;
  const graphQlQuote = await fetchGraphQlEmbeddedQuote(normalizedUrl, signal).catch((error) => {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    return null;
  });
  if (graphQlQuote?.text && graphQlQuote.url) {
    embeddedQuoteCache.set(normalizedUrl, graphQlQuote);
    return graphQlQuote;
  }
  const data = await fetchSyndicationTweet(normalizedUrl, signal).catch((error) => {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    return null;
  });
  const quoted = data?.quoted_tweet;
  const text = cleanSyndicationTweetText(quoted);
  const screenName = quoted?.user?.screen_name;
  const id = quoted?.id_str;
  const quoteUrl = screenName && id ? `https://x.com/${screenName}/status/${id}` : null;
  const htmlText = quoteUrl ? await fetchHtmlText(quoteUrl, signal).catch((error) => {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    return null;
  }) : null;
  const graphQlText = quoteUrl ? (await fetchGraphQlTweetText(quoteUrl, signal).catch((error) => {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    return attemptResult("graphql", null, "error", safeErrorMessage(error));
  })).text : null;
  const best = chooseBestTextCandidate([
    { source: "html", text: htmlText },
    { source: "graphql", text: graphQlText },
    { source: "syndication", text }
  ]);
  const result = screenName && id ? {
    authorDisplayName: cleanText(quoted.user?.name || "") || screenName,
    text: best?.text || "",
    url: `https://x.com/${screenName}/status/${id}`,
    truncated: Boolean(quoted.note_tweet && best?.source === "syndication")
  } : null;
  if (result) embeddedQuoteCache.set(normalizedUrl, result);
  return result;
}
function chooseBestTextCandidate(candidates) {
  const present = candidates.filter((candidate) => Boolean(candidate.text));
  present.sort((a, b) => scoreTweetText(b.text) - scoreTweetText(a.text));
  return present[0] || null;
}
async function fetchRenderedTweetText(url, signal) {
  if (signal.aborted) throw new DOMException("Aborted", "AbortError");
  const frame = document.createElement("iframe");
  frame.tabIndex = -1;
  frame.setAttribute("aria-hidden", "true");
  frame.style.cssText = [
    "position:fixed",
    "width:1px",
    "height:1px",
    "left:-10000px",
    "top:-10000px",
    "opacity:0",
    "pointer-events:none",
    "border:0"
  ].join(";");
  const cleanup = () => {
    frame.remove();
  };
  const abortPromise = new Promise((_, reject) => {
    signal.addEventListener("abort", () => {
      cleanup();
      reject(new DOMException("Aborted", "AbortError"));
    }, { once: true });
  });
  document.documentElement.appendChild(frame);
  frame.src = url;
  return await Promise.race([
    pollRenderedTweetText(frame).finally(cleanup),
    abortPromise
  ]);
}
async function pollRenderedTweetText(frame) {
  const startedAt = Date.now();
  while (Date.now() - startedAt < 15e3) {
    await delay(250);
    let doc = null;
    try {
      doc = frame.contentDocument;
    } catch {
      return null;
    }
    const body = doc?.querySelector('[data-testid="tweetText"]');
    const text = cleanText(body?.innerText || body?.textContent || "");
    if (text.length > 0 && !/Something went wrong|Retry/i.test(text)) return text;
  }
  return null;
}
function delay(ms) {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}
async function fetchGraphQlTweetText(url, signal) {
  const result = await fetchGraphQlTweetResult(url, signal);
  if (!result.data) return { text: null, attempt: result.attempt };
  const text = cleanSyndicationText(findLongFormText(result.data) || findTweetLegacyText(result.data) || "");
  return attemptResult("graphql", text, text ? "ok" : "no-text");
}
async function fetchGraphQlEmbeddedQuote(url, signal) {
  const result = await fetchGraphQlTweetResult(url, signal);
  if (!result.data) {
    lastEmbeddedQuoteDiagnostic = `graphql ${result.attempt.reason || result.attempt.status}`;
    return null;
  }
  const quoted = findQuotedTweetObject(result.data);
  if (!quoted) {
    lastEmbeddedQuoteDiagnostic = "graphql no quoted tweet";
    return null;
  }
  const text = cleanSyndicationText(findLongFormText(quoted) || findTweetLegacyText(quoted) || "");
  const id = findTweetIdInObject(quoted);
  const screenName = findScreenNameInObject(quoted);
  if (!text || !id || !screenName) {
    lastEmbeddedQuoteDiagnostic = `graphql quoted tweet missing ${!text ? "text" : !id ? "id" : "handle"}`;
    return null;
  }
  return {
    authorDisplayName: findDisplayNameInObject(quoted) || screenName,
    text,
    url: `https://x.com/${screenName}/status/${id}`,
    truncated: false
  };
}
async function fetchGraphQlTweetResult(url, signal) {
  const id = extractTweetId(url);
  if (!id) return { data: null, attempt: attemptResult("graphql", null, "unavailable", "missing-id").attempt };
  const config = await discoverGraphQlConfig(signal);
  if (!config) return { data: null, attempt: attemptResult("graphql", null, "unavailable", lastGraphQlDiscoveryDiagnostic).attempt };
  const csrfToken = getCsrfToken();
  if (!csrfToken) return { data: null, attempt: attemptResult("graphql", null, "unavailable", "missing-csrf").attempt };
  const endpoint = new URL(`https://x.com/i/api/graphql/${config.queryId}/TweetResultByRestId`);
  endpoint.searchParams.set("variables", JSON.stringify({
    tweetId: id,
    withCommunity: false,
    includePromotedContent: false,
    withVoice: false
  }));
  endpoint.searchParams.set("features", JSON.stringify(graphQlFeatures()));
  endpoint.searchParams.set("fieldToggles", JSON.stringify(graphQlFieldToggles()));
  const response = await fetch(endpoint.toString(), {
    credentials: "include",
    signal,
    headers: {
      authorization: `Bearer ${config.bearer}`,
      "x-csrf-token": csrfToken,
      "x-twitter-active-user": "yes",
      "x-twitter-auth-type": "OAuth2Session"
    }
  });
  if (!response.ok) return { data: null, attempt: attemptResult("graphql", null, "http-error", `http-${response.status}`).attempt };
  return { data: await response.json(), attempt: attemptResult("graphql", "", "ok").attempt };
}
function attemptResult(source, text, status, reason) {
  return {
    text,
    attempt: {
      source,
      status,
      textLength: text?.length,
      reason
    }
  };
}
function safeErrorMessage(error) {
  const message = error instanceof Error ? error.message : String(error);
  return message.replace(/Bearer\s+[A-Za-z0-9%._-]+/gi, "Bearer [redacted]").slice(0, 120);
}
async function discoverGraphQlConfig(signal) {
  graphQlConfigCache ??= discoverGraphQlConfigUncached(signal);
  return await graphQlConfigCache;
}
async function discoverGraphQlConfigUncached(signal) {
  let scanned = 0;
  let fetched = 0;
  let bearerFound = false;
  let queryFound = false;
  let lastFetchError = "";
  const inlineConfig = extractGraphQlConfigFromText(document.documentElement.outerHTML);
  bearerFound ||= Boolean(extractBearerToken(document.documentElement.outerHTML));
  queryFound ||= Boolean(extractTweetResultQueryId(document.documentElement.outerHTML));
  if (inlineConfig) {
    lastGraphQlDiscoveryDiagnostic = "discovery inline";
    return inlineConfig;
  }
  for (const scriptUrl of getLikelyXScriptUrls()) {
    scanned += 1;
    const scriptText = await fetchSameOriginText(scriptUrl, signal).catch((error) => {
      if (error instanceof DOMException && error.name === "AbortError") throw error;
      lastFetchError = safeErrorMessage(error);
      return "";
    });
    if (scriptText) fetched += 1;
    bearerFound ||= Boolean(extractBearerToken(scriptText));
    queryFound ||= Boolean(extractTweetResultQueryId(scriptText));
    const config = extractGraphQlConfigFromText(scriptText);
    if (config) {
      lastGraphQlDiscoveryDiagnostic = `discovery scripts scanned=${scanned} fetched=${fetched}`;
      return config;
    }
  }
  const shellText = await fetchSameOriginText("https://x.com/home", signal).catch((error) => {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    lastFetchError = safeErrorMessage(error);
    return "";
  });
  if (shellText) fetched += 1;
  bearerFound ||= Boolean(extractBearerToken(shellText));
  queryFound ||= Boolean(extractTweetResultQueryId(shellText));
  const shellConfig = extractGraphQlConfigFromText(shellText);
  if (shellConfig) {
    lastGraphQlDiscoveryDiagnostic = `discovery shell fetched=${fetched}`;
    return shellConfig;
  }
  for (const scriptUrl of getLikelyXScriptUrls(shellText)) {
    scanned += 1;
    const scriptText = await fetchSameOriginText(scriptUrl, signal).catch((error) => {
      if (error instanceof DOMException && error.name === "AbortError") throw error;
      lastFetchError = safeErrorMessage(error);
      return "";
    });
    if (scriptText) fetched += 1;
    bearerFound ||= Boolean(extractBearerToken(scriptText));
    queryFound ||= Boolean(extractTweetResultQueryId(scriptText));
    const config = extractGraphQlConfigFromText(scriptText);
    if (config) {
      lastGraphQlDiscoveryDiagnostic = `discovery shell-scripts scanned=${scanned} fetched=${fetched}`;
      return config;
    }
  }
  graphQlConfigCache = null;
  lastGraphQlDiscoveryDiagnostic = [
    "discovery-failed",
    `scanned=${scanned}`,
    `fetched=${fetched}`,
    `bearer=${bearerFound ? "yes" : "no"}`,
    `query=${queryFound ? "yes" : "no"}`,
    lastFetchError ? `last=${lastFetchError}` : ""
  ].filter(Boolean).join(" ");
  return null;
}
function getLikelyXScriptUrls(html = "") {
  const urls = /* @__PURE__ */ new Set();
  for (const script of Array.from(document.scripts)) {
    if (script.src && isLikelyXScriptUrl(script.src)) urls.add(new URL(script.src, window.location.href).toString());
  }
  for (const link of Array.from(document.querySelectorAll('link[href][as="script"], link[rel~="preload"][href], link[rel~="prefetch"][href]'))) {
    if (link.href && isLikelyXScriptUrl(link.href)) urls.add(new URL(link.href, window.location.href).toString());
  }
  const scriptMatches = html.matchAll(/<script[^>]+src=["']([^"']+)["']/gi);
  for (const match of scriptMatches) {
    const src = match[1];
    if (src && isLikelyXScriptUrl(src)) urls.add(new URL(src, "https://x.com").toString());
  }
  const linkMatches = html.matchAll(/<link[^>]+href=["']([^"']+\.js[^"']*)["'][^>]*(?:as=["']script["']|rel=["'][^"']*(?:preload|prefetch)[^"']*["'])|<link[^>]+(?:as=["']script["']|rel=["'][^"']*(?:preload|prefetch)[^"']*["'])[^>]+href=["']([^"']+\.js[^"']*)["']/gi);
  for (const match of linkMatches) {
    const href = match[1] || match[2];
    if (href && isLikelyXScriptUrl(href)) urls.add(new URL(href, "https://x.com").toString());
  }
  return Array.from(urls).sort(rankXScriptUrl).slice(0, 64);
}
function rankXScriptUrl(left, right) {
  return scriptPriority(left) - scriptPriority(right);
}
function scriptPriority(value) {
  if (/Tweet|Conversation|LoggedInApiFilters/i.test(value)) return 0;
  if (/main\./i.test(value)) return 1;
  if (/vendor\./i.test(value)) return 2;
  return 3;
}
function isLikelyXScriptUrl(value) {
  try {
    const url = new URL(value, window.location.href);
    return (url.hostname === "x.com" || url.hostname === "abs.twimg.com" || url.hostname.endsWith(".twimg.com")) && /\.js(?:$|\?)/i.test(url.pathname + url.search);
  } catch {
    return false;
  }
}
async function fetchSameOriginText(url, signal) {
  if (hasExtensionRuntime()) {
    const response2 = await sendRuntimeMessage({ type: "post-reading:fetchText", url }, signal);
    if (response2.ok) return response2.text;
    if (response2.error !== "UNSUPPORTED_URL") throw new Error(`Text fetch failed: ${response2.error || response2.status}`);
  }
  const response = await fetch(url, { credentials: "include", signal });
  if (!response.ok) return "";
  return await response.text();
}
function extractGraphQlConfigFromText(text) {
  const bearer = extractBearerToken(text);
  const queryId = extractTweetResultQueryId(text);
  return bearer && queryId ? { bearer, queryId } : null;
}
function extractBearerToken(text) {
  const bearerMatch = text.match(/Bearer\s+([A-Za-z0-9%._-]{40,})/);
  if (bearerMatch?.[1]) return decodeURIComponent(bearerMatch[1]);
  const assignmentMatch = text.match(/authorization["']?\s*[:=]\s*["']Bearer\s+([^"']+)["']/i);
  return assignmentMatch?.[1] ? decodeURIComponent(assignmentMatch[1]) : null;
}
function extractTweetResultQueryId(text) {
  const pathMatch = text.match(/\/i\/api\/graphql\/([A-Za-z0-9_-]+)\/TweetResultByRestId/);
  if (pathMatch?.[1]) return pathMatch[1];
  const objectMatch = text.match(/queryId\s*:\s*["']([A-Za-z0-9_-]{12,})["']\s*,\s*operationName\s*:\s*["']TweetResultByRestId["']/);
  if (objectMatch?.[1]) return objectMatch[1];
  const reverseObjectMatch = text.match(/operationName\s*:\s*["']TweetResultByRestId["'][\s\S]{0,180}?queryId\s*:\s*["']([A-Za-z0-9_-]{12,})["']/);
  if (reverseObjectMatch?.[1]) return reverseObjectMatch[1];
  const adjacentMatch = text.match(/["']([A-Za-z0-9_-]{12,})["']\s*,\s*["']TweetResultByRestId["']/);
  return adjacentMatch?.[1] || null;
}
function findLongFormText(value) {
  return findStringByPath(value, "note_tweet_results", "result", "text");
}
function findTweetLegacyText(value) {
  return findStringByPath(value, "legacy", "full_text") || findStringByPath(value, "legacy", "text");
}
function findQuotedTweetObject(value) {
  return findObjectByKeyPath(value, ["quoted_status_result", "result"]) || findObjectByKeyPath(value, ["quoted_tweet_result", "result"]) || findObjectByKeyPath(value, ["quotedRefResult", "result"]) || findObjectByKeyPath(value, ["quoted_tweet"]) || findObjectByKeyPath(value, ["quotedTweet"]);
}
function findTweetIdInObject(value) {
  return findStringByPath(value, "rest_id") || findStringByPath(value, "id_str") || findStringByPath(value, "legacy", "id_str") || findStringByPath(value, "tweet", "rest_id") || findStringByPath(value, "tweet", "legacy", "id_str");
}
function findScreenNameInObject(value) {
  return findStringByPath(value, "core", "user_results", "result", "legacy", "screen_name") || findStringByPath(value, "core", "user_results", "result", "core", "screen_name") || findStringByPath(value, "core", "user_results", "result", "screen_name") || findStringByPath(value, "core", "user_results", "result", "screenName") || findStringByPath(value, "user", "screen_name") || findStringByPath(value, "user", "screenName") || findStringByPath(value, "user", "username") || findStringByPath(value, "legacy", "user", "screen_name") || findStringByPath(value, "tweet", "core", "user_results", "result", "legacy", "screen_name") || findStringByPath(value, "tweet", "core", "user_results", "result", "core", "screen_name") || findDeepStringByKey(value, ["screen_name", "screenName", "username"]);
}
function findDisplayNameInObject(value) {
  return findStringByPath(value, "core", "user_results", "result", "legacy", "name") || findStringByPath(value, "core", "user_results", "result", "core", "name") || findStringByPath(value, "core", "user_results", "result", "name") || findStringByPath(value, "user", "name") || findStringByPath(value, "legacy", "user", "name") || findStringByPath(value, "tweet", "core", "user_results", "result", "legacy", "name") || findStringByPath(value, "tweet", "core", "user_results", "result", "core", "name") || findDeepStringByKey(value, ["name"]);
}
function findStringByPath(value, ...path) {
  const found = findObjectWithPath(value, path);
  return typeof found === "string" ? found : null;
}
function findObjectByKeyPath(value, path) {
  const found = findValueWithPath(value, path);
  return found && typeof found === "object" ? found : null;
}
function findDeepStringByKey(value, keys, seen = /* @__PURE__ */ new WeakSet()) {
  if (!value || typeof value !== "object") return null;
  if (seen.has(value)) return null;
  seen.add(value);
  const record = value;
  for (const key of keys) {
    const candidate = record[key];
    if (typeof candidate === "string" && candidate.trim()) return candidate;
  }
  for (const child of Object.values(record)) {
    if (Array.isArray(child)) {
      for (const entry of child) {
        const found = findDeepStringByKey(entry, keys, seen);
        if (found) return found;
      }
    } else {
      const found = findDeepStringByKey(child, keys, seen);
      if (found) return found;
    }
  }
  return null;
}
function findObjectWithPath(value, path) {
  return findValueWithPath(value, path);
}
function findValueWithPath(value, path) {
  if (!value || typeof value !== "object") return null;
  const record = value;
  let cursor = record;
  for (const key of path) {
    if (!cursor || typeof cursor !== "object" || !(key in cursor)) {
      cursor = null;
      break;
    }
    cursor = cursor[key];
  }
  if (cursor !== null && cursor !== void 0) return cursor;
  for (const child of Object.values(record)) {
    const found = Array.isArray(child) ? child.map((entry) => findValueWithPath(entry, path)).find((entry) => entry !== null && entry !== void 0) : findValueWithPath(child, path);
    if (found !== null && found !== void 0) return found;
  }
  return null;
}
function getCsrfToken() {
  return decodeURIComponent(document.cookie.match(/(?:^|; )ct0=([^;]+)/)?.[1] || "");
}
function graphQlFeatures() {
  return {
    articles_preview_enabled: true,
    c9s_tweet_anatomy_moderator_badge_enabled: true,
    communities_web_enable_tweet_community_results_fetch: true,
    creator_subscriptions_tweet_preview_api_enabled: true,
    freedom_of_speech_not_reach_fetch_enabled: true,
    graphql_is_translatable_rweb_tweet_is_translatable_enabled: true,
    longform_notetweets_consumption_enabled: true,
    longform_notetweets_inline_media_enabled: true,
    longform_notetweets_rich_text_read_enabled: true,
    post_ctas_fetch_enabled: true,
    premium_content_api_read_enabled: false,
    profile_label_improvements_pcf_label_in_post_enabled: true,
    responsive_web_edit_tweet_api_enabled: true,
    responsive_web_enhance_cards_enabled: false,
    responsive_web_grok_analyze_button_fetch_trends_enabled: false,
    responsive_web_grok_analyze_post_followups_enabled: true,
    responsive_web_grok_annotations_enabled: true,
    responsive_web_grok_community_note_auto_translation_is_enabled: false,
    responsive_web_grok_image_annotation_enabled: true,
    responsive_web_grok_imagine_annotation_enabled: true,
    responsive_web_grok_share_attachment_enabled: true,
    responsive_web_graphql_skip_user_profile_image_extensions_enabled: false,
    responsive_web_graphql_timeline_navigation_enabled: true,
    responsive_web_jetfuel_frame: false,
    responsive_web_profile_redirect_enabled: false,
    responsive_web_twitter_article_tweet_consumption_enabled: true,
    rweb_cashtags_composer_attachment_enabled: false,
    rweb_cashtags_enabled: false,
    rweb_tipjar_consumption_enabled: true,
    rweb_video_screen_enabled: false,
    standardized_nudges_misinfo: true,
    tweet_with_visibility_results_prefer_gql_limited_actions_policy_enabled: true,
    verified_phone_label_enabled: false,
    view_counts_everywhere_api_enabled: true
  };
}
function graphQlFieldToggles() {
  return {
    withArticlePlainText: false,
    withArticleRichContentState: true,
    withArticleSummaryText: false,
    withArticleVoiceOver: false,
    withAuxiliaryUserLabels: false,
    withDisallowedReplyControls: false,
    withGrokAnalyze: false,
    withPayments: false
  };
}
async function fetchOembedText(url, signal) {
  const endpoint = new URL("https://publish.twitter.com/oembed");
  endpoint.searchParams.set("url", url);
  endpoint.searchParams.set("omit_script", "1");
  const response = await fetch(endpoint.toString(), {
    credentials: "omit",
    signal
  });
  if (!response.ok) return null;
  const data = await response.json();
  return data.html ? extractTextFromOembedHtml(data.html) : null;
}
async function fetchSyndicationText(url, signal) {
  const data = await fetchSyndicationTweet(url, signal);
  return cleanSyndicationTweetText(data);
}
async function fetchSyndicationTweet(url, signal) {
  const id = extractTweetId(url);
  if (!id) throw new Error("Missing tweet id");
  const endpoint = new URL("https://cdn.syndication.twimg.com/tweet-result");
  endpoint.searchParams.set("id", id);
  endpoint.searchParams.set("token", getSyndicationToken(id));
  endpoint.searchParams.set("lang", "en");
  return await fetchSyndicationJson(endpoint.toString(), signal);
}
async function fetchSyndicationJson(url, signal) {
  if (hasExtensionRuntime()) {
    const response = await sendRuntimeMessage({ type: "post-reading:fetchJson", url }, signal);
    if (!response.ok) throw new Error(`Syndication fetch failed: ${response.error || response.status}`);
    return response.data;
  }
  throw new Error("Extension runtime unavailable for syndication fetch");
}
function sendRuntimeMessage(message, signal) {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(new DOMException("Aborted", "AbortError"));
      return;
    }
    const abort = () => reject(new DOMException("Aborted", "AbortError"));
    signal.addEventListener("abort", abort, { once: true });
    void safeRuntimeMessage(message).then((response) => {
      signal.removeEventListener("abort", abort);
      if (!response) {
        reject(new Error("Empty syndication response"));
        return;
      }
      resolve(response);
    }).catch((error) => {
      signal.removeEventListener("abort", abort);
      reject(error instanceof Error ? error : new Error(String(error)));
    });
  });
}
function extractTweetId(url) {
  return new URL(url).pathname.match(/\/status\/(\d+)/)?.[1] || null;
}
function getSyndicationToken(id) {
  return (Number(id) / 1e15 * Math.PI).toString(36).replace(/(0+|\.)/g, "");
}
function cleanSyndicationText(value, displayRange) {
  const ranged = displayRange ? value.slice(displayRange[0], displayRange[1]) : value;
  const withoutUrls = ranged.replace(/https:\/\/t\.co\/\S+/g, "").replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n");
  const text = cleanText(withoutUrls);
  return text.length > 0 ? text : null;
}
function cleanSyndicationTweetText(tweet) {
  if (!tweet) return null;
  const noteText = findNoteTweetText(tweet.note_tweet) || findNoteTweetText(tweet.note_tweet_results);
  const candidates = [
    cleanSyndicationText(noteText || "", void 0),
    cleanSyndicationText(tweet.full_text || "", tweet.display_text_range),
    cleanSyndicationText(tweet.tweet_text || "", tweet.display_text_range),
    cleanSyndicationText(tweet.text || "", tweet.display_text_range)
  ].filter((text) => Boolean(text));
  return chooseBestTweetText(candidates);
}
function findNoteTweetText(value) {
  return findBestNoteTweetText(value, /* @__PURE__ */ new WeakSet());
}
function findBestNoteTweetText(value, seen) {
  if (!value || typeof value !== "object") return null;
  if (seen.has(value)) return null;
  seen.add(value);
  const record = value;
  const candidates = [
    firstString(record.text, record.full_text, record.tweet_text),
    findBestNoteTweetText(record.result, seen),
    findBestNoteTweetText(record.note_tweet, seen),
    findBestNoteTweetText(record.note_tweet_results, seen),
    findBestNoteTweetText(record.noteTweetResults, seen),
    findBestNoteTweetText(record.data, seen)
  ].filter((text) => Boolean(text));
  for (const nested of Object.values(record)) {
    if (nested && typeof nested === "object") {
      const nestedText = findBestNoteTweetText(nested, seen);
      if (nestedText) candidates.push(nestedText);
    }
  }
  candidates.sort((a, b) => scoreTweetText(b) - scoreTweetText(a));
  return candidates[0] || null;
}
function firstString(...values) {
  for (const value of values) {
    if (typeof value === "string" && value.trim()) return value;
  }
  return null;
}
function normalizeQuoteUrl(value) {
  try {
    const url = new URL(value, window.location.origin);
    if (!/\/status\/\d+/.test(url.pathname)) return null;
    if (url.hostname === "twitter.com") url.hostname = "x.com";
    url.search = "";
    url.hash = "";
    return url.toString();
  } catch {
    return null;
  }
}
function extractTextFromHtml(html) {
  const doc = new DOMParser().parseFromString(html, "text/html");
  const tweetTexts = Array.from(doc.querySelectorAll('[data-testid="tweetText"]')).map((element) => cleanFormattedTweetText(element.innerText || element.textContent || "")).filter(Boolean);
  const serverRenderedText = extractServerRenderedTweetText(doc);
  const metaDescription = doc.querySelector('meta[property="og:description"], meta[name="description"]')?.content || "";
  const candidates = [
    ...tweetTexts,
    serverRenderedText,
    cleanMetaDescription(metaDescription)
  ].filter((text) => typeof text === "string" && text.length > 0 && !isPrivacyExtensionWarning(text));
  return chooseBestTweetText(candidates);
}
function chooseBestTweetText(candidates) {
  const unique = Array.from(new Set(candidates));
  unique.sort((a, b) => scoreTweetText(b) - scoreTweetText(a));
  return unique[0] || null;
}
function scoreTweetText(text) {
  let score = text.length;
  if (looksTruncated(text)) score -= 1e3;
  return score;
}
function looksTruncated(text) {
  return /(\.\.\.|…)$/.test(text.trim()) || /\shttps?:\/\/t\.co\/\S*$/i.test(text.trim());
}
function isPrivacyExtensionWarning(text) {
  return /some privacy related extensions may cause issues on x\.com/i.test(text);
}
function extractServerRenderedTweetText(doc) {
  const candidates = Array.from(doc.body.querySelectorAll("span")).filter((element) => !element.closest("[data-href], a[href], nav, header, footer")).map((element) => cleanFormattedTweetText(element.innerText || element.textContent || "")).filter((text) => text.length > 80 && !/^https?:\/\//i.test(text));
  candidates.sort((a, b) => b.length - a.length);
  return candidates[0] || null;
}
function cleanFormattedTweetText(value) {
  return value.replace(/\r\n?/g, "\n").replace(/\u00a0/g, " ").split("\n").map((line) => line.replace(/[ \t]+/g, " ").replace(/\s+([.,!?;:])/g, "$1").trim()).join("\n").replace(/\n{3,}/g, "\n\n").trim();
}
function extractTextFromOembedHtml(html) {
  const doc = new DOMParser().parseFromString(html, "text/html");
  const paragraph = doc.querySelector("blockquote p");
  if (!paragraph) return null;
  for (const link of Array.from(paragraph.querySelectorAll("a"))) {
    link.remove();
  }
  const text = cleanText(paragraph.textContent || "");
  return text.length > 0 ? text : null;
}
function cleanMetaDescription(value) {
  const text = cleanText(value);
  if (!text) return null;
  if (isPrivacyExtensionWarning(text)) return null;
  const quoted = text.match(/“([^”]+)”|"([^"]+)"/);
  if (quoted?.[1] || quoted?.[2]) return cleanText(quoted[1] || quoted[2]);
  return text.length > 12 ? text : null;
}

// src/features/post-reading/highlightEngine.ts
var CALIBRATION_SAMPLE_LIMIT = 5;
var originalHtmlByElement = /* @__PURE__ */ new WeakMap();
var TextHighlightEngine = class {
  smoothVisualIndex = 0;
  smoothAnimationFrame = null;
  smoothAnimationTimer = null;
  activeSmoothToken = null;
  pendingSmoothAnimation = null;
  lastBoundaryAt = null;
  lastBoundaryIntervalMs = null;
  lastBoundaryElapsedTime = null;
  lastRelativeIndex = null;
  calibratedCharsPerSecond = 13;
  baselineCharsPerSecond = 13;
  calibrationSamples = 0;
  calibrationLocked = false;
  catchUpUntil = 0;
  onSmoothAnimation;
  constructor(options = {}) {
    this.onSmoothAnimation = options.onSmoothAnimation;
  }
  captureOriginalElement(element) {
    if (originalHtmlByElement.has(element)) return;
    originalHtmlByElement.set(element, element.innerHTML);
    element.dataset.postReadingOriginalHtml = "true";
  }
  prepareTokens(element, mode, options = {}) {
    const selector = tokenSelector(mode);
    const existing = Array.from(element.querySelectorAll(selector));
    if (existing.length > 0) return existing;
    this.resetTokenizationForMode(element, mode);
    this.captureOriginalElement(element);
    element.dataset.postReadingHighlightMode = mode;
    if (typeof options.textOverride === "string") {
      return this.prepareTextOverrideTokens(element, mode, options.textOverride, options.smoothReadableLength === true);
    }
    const tokens = [];
    const textNodes = collectTextNodes(element);
    let tokenIndex = 0;
    let textCursor = 0;
    let skippedText = false;
    let countedTextEndsWithWhitespace = false;
    for (const node of textNodes) {
      if (options.includeTextNode && !options.includeTextNode(node)) {
        skippedText = true;
        continue;
      }
      const originalText = node.textContent || "";
      const uncountedPrefix = skippedText && countedTextEndsWithWhitespace ? originalText.match(/^\s+/)?.[0] || "" : "";
      const text = uncountedPrefix ? originalText.slice(uncountedPrefix.length) : originalText;
      skippedText = false;
      if (!text.trim()) {
        textCursor += text.length;
        if (text) countedTextEndsWithWhitespace = /\s$/.test(text);
        continue;
      }
      const fragment = document.createDocumentFragment();
      if (uncountedPrefix) fragment.appendChild(document.createTextNode(uncountedPrefix));
      for (const part of splitHighlightParts(text, mode)) {
        if (/^\s+$/.test(part) && mode === "word") {
          fragment.appendChild(document.createTextNode(part));
          textCursor += part.length;
          countedTextEndsWithWhitespace = true;
          continue;
        }
        const span = createHighlightToken(part, mode, tokenIndex++, textCursor, options.smoothReadableLength === true);
        tokens.push(span);
        fragment.appendChild(span);
        textCursor += part.length;
        countedTextEndsWithWhitespace = /\s$/.test(part);
      }
      node.parentNode?.replaceChild(fragment, node);
    }
    return tokens;
  }
  clearElement(element) {
    this.clearSmoothAnimation();
    for (const word of Array.from(element.querySelectorAll('[data-post-reading-word="true"]'))) {
      delete word.dataset.postReadingCurrentWord;
    }
    for (const word of Array.from(element.querySelectorAll('[data-post-reading-smooth-word="true"]'))) {
      delete word.dataset.postReadingSmoothFilled;
      setSmoothFillImmediate(word, null);
    }
  }
  restoreOriginalElement(element) {
    const originalHtml = originalHtmlByElement.get(element);
    if (originalHtml !== void 0) {
      element.innerHTML = originalHtml;
      originalHtmlByElement.delete(element);
    } else {
      this.clearElement(element);
    }
    delete element.dataset.postReadingOriginalHtml;
    delete element.dataset.postReadingHighlightMode;
  }
  findCurrentToken(tokens, relativeIndex, charLength) {
    if (tokens.length === 0) return null;
    const sorted = [...tokens].sort((left, right) => tokenStart(left) - tokenStart(right));
    if (charLength !== null && charLength > 0) {
      const midpoint = relativeIndex + Math.max(0, Math.floor((charLength - 1) / 2));
      const tokenAtMidpoint = findTokenContaining(sorted, midpoint);
      if (tokenAtMidpoint) return tokenAtMidpoint;
    }
    const tokenAtBoundary = findTokenContaining(sorted, relativeIndex);
    if (tokenAtBoundary) return tokenAtBoundary;
    return findNearestToken(sorted, relativeIndex);
  }
  paintWord(tokens, relativeIndex, charLength) {
    const current = this.findCurrentToken(tokens, relativeIndex, charLength);
    for (const token of tokens) {
      if (token === current) token.dataset.postReadingCurrentWord = "true";
      else delete token.dataset.postReadingCurrentWord;
    }
    return current;
  }
  paintSmooth(tokens, relativeIndex, options = {}) {
    if (tokens.length === 0) return null;
    this.updateBoundaryCalibration(relativeIndex, options.boundaryElapsedTime);
    const textLength = options.textLength ?? inferTextLength(tokens);
    const currentToken = options.anchor === "midpoint" ? this.findCurrentToken(tokens, relativeIndex, options.charLength ?? null) : this.findCurrentToken(tokens, relativeIndex, null);
    if (!currentToken) {
      this.snapSmoothAt(tokens, Math.min(textLength, Math.max(this.smoothVisualIndex, relativeIndex)));
      return null;
    }
    const currentTokenStart = tokenStart(currentToken);
    const currentTokenEnd = Math.min(textLength, currentTokenStart + tokenReadableLength(currentToken));
    if (currentTokenEnd <= currentTokenStart) return currentToken;
    const animationEnd = options.leadToNextToken ? Math.min(
      textLength,
      Math.max(
        currentTokenEnd,
        this.findNextBoundaryIndex(tokens, relativeIndex),
        relativeIndex + Math.round(this.calibratedCharsPerSecond * 0.18)
      )
    ) : currentTokenEnd;
    const interrupted = this.recordBoundaryInterruption(relativeIndex);
    if (interrupted) {
      this.clearSmoothAnimation({ completePending: true });
      this.activeSmoothToken = null;
    }
    if (this.pendingSmoothAnimation?.token === currentToken && this.activeSmoothToken === currentToken && (!options.leadToNextToken || this.pendingSmoothAnimation.toIndex >= animationEnd)) {
      return currentToken;
    }
    if (this.activeSmoothToken === currentToken) {
      if (options.snapToCurrent && relativeIndex > this.smoothVisualIndex) {
        this.snapSmoothAt(tokens, relativeIndex);
      }
      if (options.leadToNextToken && animationEnd > this.smoothVisualIndex) {
        this.clearSmoothAnimation({ completePending: true });
      } else {
        return currentToken;
      }
    }
    const tokenChanged = this.activeSmoothToken !== null && this.activeSmoothToken !== currentToken;
    this.clearSmoothAnimation({ completePending: tokenChanged });
    if (options.snapToCurrent) {
      this.smoothVisualIndex = Math.max(this.smoothVisualIndex, relativeIndex);
      this.snapSmoothAt(tokens, this.smoothVisualIndex);
    }
    const visualStart = Math.max(
      this.smoothVisualIndex,
      currentTokenStart,
      Math.min(relativeIndex, currentTokenEnd - 1)
    );
    if (visualStart >= animationEnd) {
      this.snapSmoothAt(tokens, animationEnd);
      return currentToken;
    }
    const duration = this.estimateSmoothFillDurationMs(animationEnd - visualStart);
    this.snapSmoothAt(tokens, visualStart);
    this.activeSmoothToken = currentToken;
    this.animateSmoothRange(tokens, currentToken, visualStart, animationEnd, duration, interrupted, relativeIndex);
    return currentToken;
  }
  resetSmoothTokenFill(tokens) {
    this.activeSmoothToken = null;
    for (const token of tokens) {
      delete token.dataset.postReadingSmoothFilled;
      setSmoothFillImmediate(token, null);
    }
  }
  clearSmoothAnimation(options = {}) {
    const pending = this.pendingSmoothAnimation;
    this.pendingSmoothAnimation = null;
    if (this.smoothAnimationFrame !== null) {
      window.cancelAnimationFrame(this.smoothAnimationFrame);
      this.smoothAnimationFrame = null;
    }
    if (this.smoothAnimationTimer !== null) {
      window.clearTimeout(this.smoothAnimationTimer);
      this.smoothAnimationTimer = null;
    }
    if (options.completePending && pending && pending.tokens.some((token) => token.isConnected)) {
      this.snapSmoothAt(pending.tokens, pending.toIndex);
    }
  }
  resetSmoothTracking(rangeElement) {
    this.clearSmoothAnimation();
    this.smoothVisualIndex = 0;
    this.activeSmoothToken = null;
    this.lastBoundaryAt = null;
    this.lastBoundaryIntervalMs = null;
    this.lastBoundaryElapsedTime = null;
    this.lastRelativeIndex = null;
    this.calibratedCharsPerSecond = this.baselineCharsPerSecond;
    this.calibrationSamples = 0;
    this.calibrationLocked = false;
    this.catchUpUntil = 0;
    void rangeElement;
  }
  suspendSmoothTracking(relativeIndex) {
    this.clearSmoothAnimation();
    this.lastBoundaryAt = null;
    this.lastBoundaryIntervalMs = null;
    this.lastRelativeIndex = relativeIndex;
    this.lastBoundaryElapsedTime = null;
  }
  updateBaselineReadingSpeed(speed) {
    const numeric = typeof speed === "number" && Number.isFinite(speed) ? speed : 1;
    this.baselineCharsPerSecond = 13 * Math.max(0.5, numeric);
    if (this.lastBoundaryAt === null) this.calibratedCharsPerSecond = this.baselineCharsPerSecond;
  }
  findNextBoundaryIndex(tokens, relativeIndex) {
    const sorted = [...tokens].sort((left, right) => tokenStart(left) - tokenStart(right));
    const current = findNearestToken(sorted, relativeIndex);
    if (!current) return relativeIndex;
    const currentIndex = sorted.indexOf(current);
    for (const token of sorted.slice(currentIndex + 1)) {
      if (token.dataset.postReadingTokenKind !== "space") return tokenStart(token);
    }
    return tokenStart(current) + tokenReadableLength(current);
  }
  prepareTextOverrideTokens(element, mode, text, useReadableLength) {
    element.textContent = "";
    const tokens = [];
    let cursor = 0;
    let index = 0;
    for (const part of splitHighlightParts(text, mode)) {
      if (/^\s+$/.test(part) && mode === "word") {
        element.append(document.createTextNode(part));
        cursor += part.length;
        continue;
      }
      const span = createHighlightToken(part, mode, index++, cursor, useReadableLength);
      tokens.push(span);
      element.append(span);
      cursor += part.length;
    }
    return tokens;
  }
  resetTokenizationForMode(element, mode) {
    if (!element.dataset.postReadingHighlightMode || element.dataset.postReadingHighlightMode === mode) return;
    this.restoreOriginalElement(element);
  }
  updateBoundaryCalibration(relativeIndex, boundaryElapsedTime) {
    const now = performance.now();
    if (!this.calibrationLocked && this.lastRelativeIndex !== null && relativeIndex > this.lastRelativeIndex) {
      const elapsedMs = this.boundaryElapsedMs(boundaryElapsedTime, now);
      const charDelta = relativeIndex - this.lastRelativeIndex;
      const observed = elapsedMs !== null && elapsedMs > 0 ? charDelta / (elapsedMs / 1e3) : null;
      if (elapsedMs !== null && elapsedMs > 0) this.lastBoundaryIntervalMs = elapsedMs;
      if (elapsedMs !== null && observed !== null && this.isUsefulSpeedSample(observed, charDelta, elapsedMs)) {
        this.calibratedCharsPerSecond = this.calibrationSamples === 0 ? observed : this.calibratedCharsPerSecond * 0.68 + observed * 0.32;
        this.calibrationSamples += 1;
        if (this.calibrationSamples >= CALIBRATION_SAMPLE_LIMIT) this.calibrationLocked = true;
      }
    }
    this.lastBoundaryAt = now;
    this.lastRelativeIndex = relativeIndex;
    this.lastBoundaryElapsedTime = typeof boundaryElapsedTime === "number" && Number.isFinite(boundaryElapsedTime) ? boundaryElapsedTime : null;
  }
  recordBoundaryInterruption(relativeIndex) {
    const pending = this.pendingSmoothAnimation;
    if (!pending) return null;
    if (relativeIndex < pending.toIndex) return null;
    this.catchUpUntil = performance.now() + 1600;
    return { pendingToIndex: pending.toIndex, boundaryIndex: relativeIndex };
  }
  isUsefulSpeedSample(observed, charDelta, elapsedMs) {
    if (!Number.isFinite(observed) || observed <= 0) return false;
    if (charDelta < 3 || elapsedMs <= 0) return false;
    const lower = this.baselineCharsPerSecond * 0.45;
    const upper = this.baselineCharsPerSecond * 2.4;
    return observed >= lower && observed <= upper;
  }
  boundaryElapsedMs(boundaryElapsedTime, now) {
    if (typeof boundaryElapsedTime === "number" && Number.isFinite(boundaryElapsedTime) && this.lastBoundaryElapsedTime !== null) {
      const elapsed = (boundaryElapsedTime - this.lastBoundaryElapsedTime) * 1e3;
      if (elapsed > 0) return elapsed;
    }
    if (this.lastBoundaryAt !== null) return now - this.lastBoundaryAt;
    return null;
  }
  snapSmoothAt(tokens, cursorIndex) {
    const previousCursor = this.smoothVisualIndex;
    const cursor = Math.max(this.smoothVisualIndex, cursorIndex);
    this.smoothVisualIndex = cursor;
    for (const token of tokens) {
      const start = tokenStart(token);
      const length = Math.max(1, tokenLength(token));
      const readableLength = Math.max(1, tokenReadableLength(token));
      const readableEnd = start + readableLength;
      const end = start + length;
      if (end <= previousCursor && end <= cursor) continue;
      if (start >= cursor && start >= previousCursor) continue;
      if (end <= cursor) {
        token.dataset.postReadingSmoothFilled = "true";
        setSmoothFillImmediate(token, 100);
      } else if (cursor >= start && cursor < readableEnd) {
        delete token.dataset.postReadingSmoothFilled;
        setSmoothFillImmediate(token, rangeFillPercentForToken(token, cursor));
      } else if (tokenStart(token) >= cursor) {
        delete token.dataset.postReadingSmoothFilled;
        setSmoothFillImmediate(token, null);
      }
    }
  }
  animateSmoothRange(tokens, token, fromIndex, toIndex, durationMs, interrupted = null, boundaryIndex = null) {
    this.clearSmoothAnimation({ completePending: false });
    if (durationMs <= 0 || toIndex <= fromIndex) {
      this.snapSmoothAt(tokens, toIndex);
      return;
    }
    this.pendingSmoothAnimation = { tokens, token, toIndex };
    const animatedTokens = tokens.filter((item) => {
      const start = tokenStart(item);
      const end = start + tokenLength(item);
      return end > fromIndex && start < toIndex;
    });
    this.onSmoothAnimation?.({
      tokenCount: tokens.length,
      animatedTokenCount: animatedTokens.length,
      durationMs,
      interrupted: Boolean(interrupted),
      pendingToIndex: interrupted?.pendingToIndex,
      boundaryIndex: interrupted?.boundaryIndex ?? boundaryIndex ?? void 0,
      catchUpActive: this.catchUpActive()
    });
    this.smoothAnimationFrame = window.requestAnimationFrame(() => {
      this.smoothAnimationFrame = null;
      if (!tokens.some((item) => item.isConnected)) return;
      this.smoothVisualIndex = Math.max(this.smoothVisualIndex, toIndex);
      for (const item of animatedTokens) {
        item.style.setProperty("--post-reading-fill-duration", `${durationMs}ms`);
        item.style.setProperty("--post-reading-fill", `${rangeFillPercentForToken(item, toIndex)}%`);
        if (tokenStart(item) + tokenReadableLength(item) <= toIndex) item.dataset.postReadingSmoothFilled = "true";
        else delete item.dataset.postReadingSmoothFilled;
      }
    });
    this.smoothAnimationTimer = window.setTimeout(() => {
      this.smoothAnimationTimer = null;
      this.pendingSmoothAnimation = null;
      if (!tokens.some((item) => item.isConnected)) return;
      this.snapSmoothAt(tokens, toIndex);
    }, durationMs + 24);
  }
  estimateTokenDurationMs(length) {
    const cps = Math.max(1e-3, this.calibratedCharsPerSecond);
    return Math.round(Math.max(0, length) / cps * 1e3);
  }
  estimateSmoothFillDurationMs(length) {
    const tokenDuration = Math.max(35, Math.min(1200, this.estimateTokenDurationMs(length)));
    if (this.lastBoundaryIntervalMs === null) return tokenDuration;
    const cadenceRatio = this.catchUpActive() ? 0.52 : 0.72;
    const cadenceDuration = Math.round(Math.max(24, Math.min(650, this.lastBoundaryIntervalMs * cadenceRatio)));
    return Math.max(35, Math.min(tokenDuration, cadenceDuration));
  }
  catchUpActive() {
    return this.catchUpUntil > performance.now();
  }
};
function estimateHighlightTokenCount(text) {
  return splitSmoothParts(text).length;
}
function tokenStart(token) {
  return Number(token?.dataset.postReadingStart || 0);
}
function tokenLength(token) {
  return Number(token?.dataset.postReadingLength || token?.textContent?.length || 0);
}
function tokenReadableLength(token) {
  return Number(token?.dataset.postReadingReadableLength || tokenLength(token));
}
function tokenSelector(mode) {
  return mode === "word" ? '[data-post-reading-word="true"]' : '[data-post-reading-smooth-word="true"]';
}
function collectTextNodes(element) {
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  const textNodes = [];
  while (walker.nextNode()) {
    const node = walker.currentNode;
    if (node.nodeType === Node.TEXT_NODE && node.textContent) textNodes.push(node);
  }
  return textNodes;
}
function createHighlightToken(text, mode, index, start, useReadableLength) {
  const span = document.createElement("span");
  if (mode === "word") {
    span.dataset.postReadingWord = "true";
  } else {
    span.dataset.postReadingSmoothWord = "true";
    span.dataset.postReadingTokenKind = /^\s+$/.test(text) ? "space" : "word";
    if (useReadableLength) span.dataset.postReadingReadableLength = String(readableTokenLength(text));
  }
  span.dataset.postReadingWordIndex = String(index);
  span.dataset.postReadingStart = String(start);
  span.dataset.postReadingLength = String(text.length);
  span.textContent = text;
  return span;
}
function splitHighlightParts(text, mode) {
  return mode === "smooth" ? splitSmoothParts(text) : text.match(/\S+|\s+/g) || [];
}
function splitSmoothParts(text) {
  const raw = text.match(/[\p{L}\p{N}_'-]+[^\s\p{L}\p{N}_'-]*(?:[\s\u00a0]+)?|[^\s\p{L}\p{N}_'-]+(?:[\s\u00a0]+)?|[\s\u00a0]+/gu) || [];
  const parts = [];
  for (const part of raw) {
    if (!part) continue;
    const last = parts[parts.length - 1];
    if (/^\s+$/.test(part) && last && !/\s$/.test(last)) parts[parts.length - 1] += part;
    else parts.push(part);
  }
  return parts;
}
function readableTokenLength(value) {
  const match = value.match(/[\s\u00a0]+$/);
  return Math.max(1, value.length - (match?.[0].length || 0));
}
function findTokenContaining(tokens, index) {
  return tokens.find((token) => {
    if (token.dataset.postReadingTokenKind === "space") return false;
    const start = tokenStart(token);
    const end = start + tokenReadableLength(token);
    return index >= start && index < end;
  }) || null;
}
function findNearestToken(tokens, relativeIndex) {
  let nearest = null;
  let nearestDistance = Number.POSITIVE_INFINITY;
  for (const token of tokens) {
    if (token.dataset.postReadingTokenKind === "space") continue;
    const start = tokenStart(token);
    const end = start + tokenReadableLength(token);
    if (relativeIndex >= start && relativeIndex <= end) return token;
    const distance = relativeIndex < start ? start - relativeIndex : relativeIndex - end;
    if (distance < nearestDistance) {
      nearestDistance = distance;
      nearest = token;
    }
  }
  return nearest || tokens[0] || null;
}
function inferTextLength(tokens) {
  const last = tokens[tokens.length - 1] || null;
  return tokenStart(last) + tokenLength(last);
}
function rangeFillPercentForToken(token, cursorIndex) {
  const start = tokenStart(token);
  const length = Math.max(1, tokenReadableLength(token));
  return Math.max(0, Math.min(100, (cursorIndex - start) / length * 100));
}
function setSmoothFillImmediate(token, percent) {
  token.style.setProperty("transition", "none");
  token.style.setProperty("--post-reading-fill-duration", "0ms");
  if (percent === null || !Number.isFinite(percent)) token.style.removeProperty("--post-reading-fill");
  else token.style.setProperty("--post-reading-fill", `${Math.max(0, Math.min(100, percent))}%`);
  token.style.removeProperty("transition");
  if (percent === null || !Number.isFinite(percent)) token.style.removeProperty("--post-reading-fill-duration");
}

// src/features/post-reading/icons.ts
function icon(name) {
  const paths = {
    speaker: '<path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18 6a8 8 0 0 1 0 12"/>',
    play: '<path d="M8 5v14l11-7L8 5Z"/>',
    pause: '<path d="M7 5h4v14H7z"/><path d="M13 5h4v14h-4z"/>',
    minimize: '<path d="M6 18h12"/>',
    quit: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    next: '<path d="m6 5 8 7-8 7V5Z"/><path d="M16 5h2v14h-2z"/>',
    prev: '<path d="M6 5h2v14H6z"/><path d="m18 5-8 7 8 7V5Z"/>',
    nextChunk: '<path d="m7 6 6 6-6 6V6Z"/><path d="m13 6 6 6-6 6V6Z"/>',
    prevChunk: '<path d="m17 6-6 6 6 6V6Z"/><path d="m11 6-6 6 6 6V6Z"/>',
    settings: '<path d="M12 15.5A3.5 3.5 0 1 0 12 8a3.5 3.5 0 0 0 0 7.5Z"/><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.88l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06A1.7 1.7 0 0 0 15 19.4a1.7 1.7 0 0 0-1 .6 1.7 1.7 0 0 0-.4 1.1V21a2 2 0 1 1-4 0v-.09A1.7 1.7 0 0 0 8.6 19.4a1.7 1.7 0 0 0-1.88.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.7 1.7 0 0 0 4.6 15a1.7 1.7 0 0 0-.6-1 1.7 1.7 0 0 0-1.1-.4H3a2 2 0 1 1 0-4h.09A1.7 1.7 0 0 0 4.6 8.6a1.7 1.7 0 0 0-.34-1.88l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.7 1.7 0 0 0 9 4.6a1.7 1.7 0 0 0 1-.6 1.7 1.7 0 0 0 .4-1.1V3a2 2 0 1 1 4 0v.09A1.7 1.7 0 0 0 15.4 4.6a1.7 1.7 0 0 0 1.88-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.7 1.7 0 0 0 19.4 9c.3.4.7.7 1.1.7H21a2 2 0 1 1 0 4h-.09a1.7 1.7 0 0 0-1.51 1.3Z"/>'
  };
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`;
}

// src/features/post-reading/ocr.ts
var hostFrame = null;
var hostReadyPromise = null;
var requestCounter = 0;
var cache2 = /* @__PURE__ */ new Map();
async function recognizeImageText(image, imageIndex, imageCount, signal, onProgress) {
  const cached = cache2.get(image.src);
  if (cached !== void 0) return cached;
  throwIfAborted(signal);
  onProgress({ imageIndex, imageCount, status: "Loading OCR host", progress: 0.05 });
  const frame = await withAbort(withTimeout(ensureHostFrameReady(), 15e3, "OCR host did not load"), signal);
  throwIfAborted(signal);
  const id = `ocr-${Date.now()}-${++requestCounter}`;
  let lastProgress = 0.05;
  const text = await withTimeout(new Promise((resolve, reject) => {
    const cleanup = () => {
      window.removeEventListener("message", onMessage);
      signal.removeEventListener("abort", onAbort);
    };
    const onAbort = () => {
      cleanup();
      postToHost(frame, { type: "post-reading-ocr-cancel", id });
      reject(new DOMException("OCR skipped", "AbortError"));
    };
    const onMessage = (event) => {
      if (event.source !== frame.contentWindow || !event.data || event.data.type === "post-reading-ocr-ready" || event.data.id !== id) return;
      if (event.data.type === "post-reading-ocr-progress") {
        const value = event.data.progress === null ? null : Math.max(lastProgress, event.data.progress);
        if (value !== null) lastProgress = value;
        onProgress({ imageIndex, imageCount, status: event.data.status, progress: value });
        return;
      }
      cleanup();
      if (event.data.type === "post-reading-ocr-result") {
        resolve(cleanOcrText(event.data.text));
      } else {
        reject(new Error(event.data.error || "OCR failed"));
      }
    };
    window.addEventListener("message", onMessage);
    signal.addEventListener("abort", onAbort);
    throwIfAborted(signal);
    postToHost(frame, { type: "post-reading-ocr-request", id, src: image.src });
  }), 45e3, "OCR timed out");
  cache2.set(image.src, text);
  return text;
}
function ensureHostFrame() {
  if (hostFrame?.isConnected) return hostFrame;
  const frame = document.createElement("iframe");
  frame.src = chrome.runtime.getURL("ocr.html");
  frame.title = "Post-reading OCR host";
  frame.hidden = true;
  frame.style.display = "none";
  frame.setAttribute("aria-hidden", "true");
  document.documentElement.appendChild(frame);
  hostFrame = frame;
  return frame;
}
function ensureHostFrameReady() {
  if (hostFrame?.isConnected && hostFrame.dataset.postReadingOcrReady === "true") {
    return Promise.resolve(hostFrame);
  }
  if (hostReadyPromise) return hostReadyPromise;
  const frame = ensureHostFrame();
  hostReadyPromise = new Promise((resolve, reject) => {
    const cleanup = () => {
      window.removeEventListener("message", onMessage);
      frame.removeEventListener("error", onError);
    };
    const onError = () => {
      cleanup();
      hostReadyPromise = null;
      reject(new Error("OCR host failed to load"));
    };
    const onMessage = (event) => {
      if (event.source !== frame.contentWindow || !event.data || event.data.type !== "post-reading-ocr-ready") return;
      frame.dataset.postReadingOcrReady = "true";
      cleanup();
      resolve(frame);
    };
    window.addEventListener("message", onMessage);
    frame.addEventListener("error", onError, { once: true });
  });
  return hostReadyPromise;
}
function postToHost(frame, request) {
  frame.contentWindow?.postMessage(request, extensionOrigin());
}
function extensionOrigin() {
  return new URL(chrome.runtime.getURL("")).origin;
}
async function withTimeout(promise, timeoutMs, message) {
  let timeout = null;
  try {
    return await Promise.race([
      promise,
      new Promise((_, reject) => {
        timeout = window.setTimeout(() => reject(new Error(message)), timeoutMs);
      })
    ]);
  } finally {
    if (timeout !== null) window.clearTimeout(timeout);
  }
}
async function withAbort(promise, signal) {
  throwIfAborted(signal);
  return new Promise((resolve, reject) => {
    const cleanup = () => signal.removeEventListener("abort", onAbort);
    const onAbort = () => {
      cleanup();
      reject(new DOMException("OCR skipped", "AbortError"));
    };
    signal.addEventListener("abort", onAbort, { once: true });
    promise.then(
      (value) => {
        cleanup();
        resolve(value);
      },
      (error) => {
        cleanup();
        reject(error);
      }
    );
  });
}
function cleanOcrText(value) {
  return value.replace(/\s+/g, " ").trim();
}
function throwIfAborted(signal) {
  if (signal.aborted) throw new DOMException("OCR skipped", "AbortError");
}

// src/features/post-reading/voiceSupport.ts
var KNOWN_BOUNDARY_SUPPORTED_VOICES = [
  /Microsoft (David|Mark|Zira)(?: Desktop)?/i,
  /Microsoft (Aria|Jenny|Guy|Ava|Andrew|Emma|Brian|Ana|Christopher|Eric|Michelle|Roger|Steffan)/i,
  /Google (US English|UK English)/i,
  /^Samantha$/i,
  /^Alex$/i
];
function knownVoiceBoundarySupport(voice) {
  if (!voice) return "unknown";
  const signature = `${voice.name} ${voice.voiceURI}`;
  return KNOWN_BOUNDARY_SUPPORTED_VOICES.some((pattern) => pattern.test(signature)) ? "supported" : "unknown";
}
function hasKnownSyncedBoundaries(voice) {
  return knownVoiceBoundarySupport(voice) === "supported";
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
function animateOverlayAppOpen(root) {
  if (!root?.isConnected) return;
  cancelOverlayAppClose(root);
  triggerOverlayAppOpening(root);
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
    let icon2 = button.querySelector(":scope > .milxdy-overlay-dock-icon");
    if (!icon2) {
      icon2 = document.createElement("span");
      icon2.className = "milxdy-overlay-dock-icon";
      button.prepend(icon2);
    }
    updateIcon(icon2, item.icon);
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
  function updateIcon(icon2, value) {
    if (icon2.dataset.icon === value) return;
    icon2.dataset.icon = value;
    icon2.textContent = "";
    if (/^(https?:|chrome-extension:|moz-extension:|data:|\/)/.test(value)) {
      const image = document.createElement("img");
      image.src = value;
      image.alt = "";
      icon2.append(image);
    } else {
      icon2.textContent = value;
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
    const icon2 = document.createElement("span");
    icon2.className = "milxdy-overlay-dock-settings-icon";
    updateIcon(icon2, item.icon);
    const label = document.createElement("span");
    label.className = "milxdy-overlay-dock-settings-label";
    label.textContent = item.label;
    row.append(handle, icon2, label);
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

// src/features/post-reading/player.ts
var MiniPlayer = class {
  root;
  originalParent = null;
  title;
  playButton;
  skipOcrButton;
  header;
  controls;
  headerActions;
  ocrStatus;
  ocrText;
  ocrBar;
  settingsPanel;
  settingsBody = null;
  activePage = "playback";
  lastSpeechStatus = "idle";
  settings;
  actions;
  appFrame = null;
  x = 0;
  y = 16;
  width = 360;
  height = 220;
  layoutReady = false;
  closing = false;
  minimized = false;
  suppressNextSettingsRender = false;
  boundarySupport = /* @__PURE__ */ new Map();
  probingVoices = false;
  probeAbort = null;
  constructor(settings2, actions) {
    this.settings = settings2;
    this.actions = actions;
    ensureOverlayAppChromeStyles();
    this.root = document.createElement("div");
    this.root.className = "post-reading-player";
    prepareOverlayAppRoot(this.root);
    this.root.dataset.visible = "false";
    this.root.dataset.position = settings2.playerPosition;
    this.root.dataset.settingsOpen = "false";
    this.root.setAttribute("role", "region");
    this.root.setAttribute("aria-label", "Post-reading controls");
    for (const type of ["click", "mousedown", "mouseup", "pointerdown", "pointerup"]) {
      this.root.addEventListener(type, (event) => event.stopPropagation());
    }
    const card = document.createElement("div");
    card.className = "post-reading-box";
    const resizeSide = resizeHandle("post-reading-resize-edge post-reading-resize-edge-side", "Drag to resize width", "x", (event) => this.startResize(event, "x"));
    const resizeBottom = resizeHandle("post-reading-resize-edge post-reading-resize-edge-bottom", "Drag to resize height", "y", (event) => this.startResize(event, "y"));
    const resizeGripLeft = resizeHandle("post-reading-resize-grip post-reading-resize-grip-left", "Drag to resize", "both", (event) => this.startResize(event, "both"), "left");
    const resizeGripRight = resizeHandle("post-reading-resize-grip post-reading-resize-grip-right", "Drag to resize", "both", (event) => this.startResize(event, "both"), "right");
    const shell = document.createElement("div");
    shell.className = "post-reading-shell";
    const header = document.createElement("div");
    header.className = "post-reading-panel-header";
    this.header = header;
    header.addEventListener("pointerdown", (event) => this.startDrag(event));
    const heading = document.createElement("div");
    heading.className = "post-reading-panel-heading";
    const logo = document.createElement("img");
    logo.className = "post-reading-panel-logo";
    logo.src = chrome.runtime.getURL("post-reading/post-reading-logo.png");
    logo.alt = "";
    const headingText = document.createElement("div");
    headingText.className = "post-reading-panel-heading-text";
    const headingTitle = document.createElement("strong");
    headingTitle.textContent = "Post-reading";
    this.title = document.createElement("span");
    this.title.className = "post-reading-title";
    this.title.textContent = "Ready";
    headingText.append(headingTitle, this.title);
    heading.append(logo, headingText);
    const controls = document.createElement("div");
    controls.className = "post-reading-controls";
    this.controls = controls;
    const prev = controlButton("Previous post", "prev", actions.onPrevious);
    const prevChunk = controlButton("Previous paragraph", "prevChunk", actions.onPreviousChunk);
    this.playButton = controlButton("Play or pause", "play", () => {
      const nextIsSpeaking = this.lastSpeechStatus !== "speaking";
      this.setPlayButtonIcon(nextIsSpeaking);
      actions.onPauseResume();
    });
    const nextChunk = controlButton("Next paragraph", "nextChunk", actions.onNextChunk);
    const next = controlButton("Next post", "next", actions.onNext);
    this.skipOcrButton = document.createElement("button");
    this.skipOcrButton.type = "button";
    this.skipOcrButton.className = "post-reading-control post-reading-ocr-control";
    this.skipOcrButton.textContent = "OCR";
    this.skipOcrButton.title = "Skip OCR";
    this.skipOcrButton.setAttribute("aria-label", "Skip OCR");
    this.skipOcrButton.disabled = true;
    this.skipOcrButton.addEventListener("click", actions.onSkipOcr);
    const settingsButton = controlButton("Settings", "settings", () => {
      this.settingsPanel.hidden = !this.settingsPanel.hidden;
      this.root.dataset.settingsOpen = String(!this.settingsPanel.hidden);
      this.applyFrameLayout();
      if (!this.settingsPanel.hidden) this.renderSettings();
    });
    const minimize = controlButton("Minimize player", "minimize", () => this.close());
    minimize.classList.add("post-reading-close", "post-reading-minimize");
    minimize.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      event.stopPropagation();
      this.close();
    }, { capture: true });
    const quit = controlButton("Quit reading", "quit", () => {
      actions.onStop();
      this.close();
    });
    quit.classList.add("post-reading-close", "post-reading-quit");
    quit.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      event.stopPropagation();
      actions.onStop();
      this.close();
    }, { capture: true });
    this.ocrStatus = document.createElement("div");
    this.ocrStatus.className = "post-reading-ocr";
    this.ocrStatus.hidden = true;
    const ocrDetails = document.createElement("div");
    ocrDetails.className = "post-reading-ocr-details";
    this.ocrText = document.createElement("span");
    this.ocrBar = document.createElement("div");
    this.ocrBar.className = "post-reading-ocr-bar";
    this.ocrBar.setAttribute("role", "progressbar");
    this.ocrBar.setAttribute("aria-valuemin", "0");
    this.ocrBar.setAttribute("aria-valuemax", "100");
    this.ocrBar.innerHTML = "<span></span>";
    ocrDetails.append(this.ocrText, this.ocrBar);
    this.ocrStatus.append(ocrDetails);
    this.settingsPanel = document.createElement("div");
    this.settingsPanel.className = "post-reading-settings";
    this.settingsPanel.hidden = true;
    const headerActions = document.createElement("div");
    headerActions.className = "post-reading-panel-actions";
    this.headerActions = headerActions;
    headerActions.append(settingsButton, minimize, quit);
    header.append(heading, headerActions);
    controls.append(prev, prevChunk, this.playButton, nextChunk, next, this.skipOcrButton);
    shell.append(header, controls, this.ocrStatus);
    card.append(shell, this.settingsPanel, resizeSide, resizeBottom, resizeGripLeft, resizeGripRight);
    this.root.append(card);
    document.body.appendChild(this.root);
    this.originalParent = document.body;
    this.renderSettings();
  }
  setAppFrame(frame) {
    this.appFrame = frame;
    void this.restoreFrameLayout();
    this.applyFrameLayout();
  }
  setBoundarySupport(results) {
    this.boundarySupport = new Map(Object.entries(results));
    this.renderSettings();
  }
  updateState(state) {
    if (!this.minimized && !(this.closing && state.status === "idle" && !state.title)) {
      this.setVisible(!(state.status === "idle" && !state.title));
    }
    const progress = state.chunkCount > 1 ? ` ${state.chunkIndex}/${state.chunkCount}` : "";
    this.title.textContent = state.error || `${state.title || "Post-reading"}${progress}`;
    this.lastSpeechStatus = state.status;
    this.setPlayButtonIcon(state.status === "speaking");
  }
  updateSettings(settings2) {
    this.settings = settings2;
    this.root.dataset.position = settings2.playerPosition;
    this.applyFrameLayout();
    if (this.suppressNextSettingsRender) {
      this.suppressNextSettingsRender = false;
      return;
    }
    this.renderSettings();
  }
  refreshVoices() {
    this.renderSettings();
  }
  setOcrSkipAvailable(available) {
    this.skipOcrButton.disabled = !available;
    this.skipOcrButton.dataset.active = String(available);
    this.skipOcrButton.textContent = available ? "Skip OCR" : "OCR";
    this.skipOcrButton.title = available ? "Skip OCR" : "OCR unavailable";
    this.skipOcrButton.setAttribute("aria-label", available ? "Skip OCR" : "OCR unavailable");
  }
  updateOcrStatus(progress) {
    this.ocrStatus.hidden = !progress;
    const skippableOcrProgress = Boolean(progress && /\b(ocr|image)\b/i.test(progress.status) && !/\b(quoted|found no|failed|skipped)\b/i.test(progress.status));
    this.setOcrSkipAvailable(skippableOcrProgress);
    if (!progress) {
      this.ocrText.textContent = "";
      this.ocrBar.style.setProperty("--post-reading-ocr-progress", "0%");
      this.ocrBar.removeAttribute("aria-valuenow");
      if (this.title.textContent?.startsWith("OCR")) this.title.textContent = "Post-reading";
      return;
    }
    const imageLabel = progress.imageCount > 1 ? ` image ${progress.imageIndex + 1}/${progress.imageCount}` : "";
    const progressValue = typeof progress.progress === "number" ? Math.max(0, Math.min(1, progress.progress)) : null;
    const stage = progressValue === null ? "" : `Stage ${Math.round(progressValue * 100)}%: `;
    const message = `${stage}${progress.status}${imageLabel}`;
    this.ocrText.textContent = message;
    this.ocrBar.style.setProperty("--post-reading-ocr-progress", `${Math.round((progressValue ?? 0) * 100)}%`);
    if (progressValue === null) {
      this.ocrBar.removeAttribute("aria-valuenow");
    } else {
      this.ocrBar.setAttribute("aria-valuenow", String(Math.round(progressValue * 100)));
    }
    this.title.textContent = `OCR: ${message}`;
    this.setVisible(true);
  }
  show() {
    this.closing = false;
    this.minimized = false;
    this.setVisible(true);
    this.applyFrameLayout();
  }
  attachTo(container) {
    if (!container.isConnected) return;
    this.root.dataset.attached = "wikiSidebarBottom";
    this.controls.append(this.headerActions);
    container.replaceChildren(this.root);
    this.closing = false;
    this.minimized = false;
    this.setVisible(true);
  }
  detach() {
    if (!this.root.dataset.attached) return;
    delete this.root.dataset.attached;
    this.header.append(this.headerActions);
    (this.originalParent || document.body).appendChild(this.root);
    this.applyFrameLayout();
  }
  close() {
    this.stopProbe();
    this.settingsPanel.hidden = true;
    this.root.dataset.settingsOpen = "false";
    this.applyFrameLayout();
    this.minimized = true;
    this.closing = true;
    animateOverlayAppClose(this.root, () => {
      this.closing = false;
      this.root.dataset.visible = "false";
    });
  }
  isVisible() {
    return this.root.dataset.visible === "true" && !this.closing;
  }
  setVisible(visible) {
    const wasVisible = this.root.dataset.visible === "true";
    this.root.dataset.visible = String(visible);
    if (visible && !wasVisible) {
      this.applyFrameLayout();
      animateOverlayAppOpen(this.root);
    }
  }
  setPlayButtonIcon(isSpeaking) {
    this.playButton.innerHTML = isSpeaking ? icon("pause") : icon("play");
    const label = isSpeaking ? "Pause" : "Resume";
    this.playButton.setAttribute("aria-label", label);
    this.playButton.title = label;
  }
  applyFrameLayout() {
    if (this.root.dataset.attached === "wikiSidebarBottom") {
      this.root.style.left = "";
      this.root.style.right = "";
      this.root.style.top = "";
      this.root.style.width = "";
      this.root.style.height = "";
      this.root.dataset.panelSide = "attached";
      markOverlayAppLayoutReady(this.root, true);
      return;
    }
    const side = this.appFrame?.getSide() || "right";
    registerOverlayAppRoot("post-reading", this.root);
    const box = clampOverlayPanelBox(
      { x: this.x, width: this.width, height: this.height, topOffset: this.y },
      { minWidth: 280, minHeight: 120, dockSide: side }
    );
    this.x = box.x ?? this.x;
    this.y = box.topOffset;
    this.width = box.width;
    this.height = box.height;
    this.root.style.left = `${this.x}px`;
    this.root.style.right = "auto";
    this.root.style.top = `${this.y}px`;
    this.root.style.width = `${this.width}px`;
    this.root.style.height = this.settingsPanel.hidden ? "auto" : `${this.height}px`;
    this.root.style.setProperty("--post-reading-settings-max-height", `${this.height}px`);
    this.root.dataset.panelSide = side;
    markOverlayAppLayoutReady(this.root, this.layoutReady);
  }
  async restoreFrameLayout() {
    const side = this.appFrame?.getSide() || "right";
    const layout = await restoreOverlayPanelBox("post-reading", {
      side,
      minWidth: 280,
      minHeight: 120,
      defaultWidth: this.width,
      defaultHeight: this.height
    });
    this.x = layout.x ?? this.x;
    this.y = layout.topOffset;
    this.width = layout.width;
    this.height = layout.height;
    this.layoutReady = true;
    this.applyFrameLayout();
  }
  startDrag(event) {
    const target = event.target instanceof Element ? event.target : null;
    if (target?.closest("button, input, textarea, select, [data-post-reading-resize='true']")) return;
    this.root.dataset.dragging = "true";
    startOverlayPanelDrag(event, {
      appId: "post-reading",
      root: this.root,
      minWidth: 280,
      minHeight: 120,
      side: () => this.appFrame?.getSide() || "right",
      box: () => ({ x: this.x, width: this.width, height: this.height, topOffset: this.y }),
      setBox: (box) => {
        if (typeof box.x === "number") this.x = box.x;
        if (typeof box.width === "number") this.width = box.width;
        if (typeof box.height === "number") this.height = box.height;
        if (typeof box.topOffset === "number") this.y = box.topOffset;
      },
      apply: () => this.applyFrameLayout(),
      persist: () => {
        this.root.dataset.dragging = "false";
      }
    });
  }
  startResize(event, axis) {
    if (this.root.dataset.attached === "wikiSidebarBottom") return;
    this.root.dataset.resizing = "true";
    startOverlayPanelResize(event, {
      appId: "post-reading",
      root: this.root,
      minWidth: 280,
      minHeight: 120,
      side: () => this.appFrame?.getSide() || "right",
      box: () => ({ x: this.x, width: this.width, height: this.height, topOffset: this.y }),
      setBox: (box) => {
        if (typeof box.x === "number") this.x = box.x;
        if (typeof box.width === "number") this.width = box.width;
        if (typeof box.height === "number") this.height = box.height;
        if (typeof box.topOffset === "number") this.y = box.topOffset;
      },
      apply: () => this.applyFrameLayout(),
      persist: () => {
        this.root.dataset.resizing = "false";
      }
    }, axis);
  }
  renderSettings() {
    const voices = this.actions.getVoices();
    const isWikiAttached = this.root.dataset.attached === "wikiSidebarBottom";
    const pages = isWikiAttached ? ["playback", "navigation", "highlighting"] : ["playback", "navigation", "reading", "highlighting"];
    if (!pages.some((page) => page === this.activePage)) {
      this.activePage = pages[0];
    }
    this.settingsPanel.textContent = "";
    this.settingsBody = document.createElement("div");
    this.settingsBody.className = "post-reading-settings-body";
    const tabs = document.createElement("div");
    tabs.className = "post-reading-tabs";
    for (const page of pages) {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = isWikiAttached && page === "navigation" ? "Article" : titleCase(page);
      button.dataset.active = String(this.activePage === page);
      button.addEventListener("click", () => {
        this.activePage = page;
        this.renderSettings();
      });
      tabs.append(button);
    }
    this.settingsPanel.append(tabs, this.settingsBody);
    const voiceLanguageOptions = languageFilterOptions(voices);
    const voiceLanguageFilter = voiceLanguageOptions.some((option) => option.value === this.settings.voiceLanguageFilter) ? this.settings.voiceLanguageFilter : "all";
    const voiceGenderFilter = normalizeVoiceGenderFilter(this.settings.voiceGenderFilter);
    const filteredVoices = filterVoices(voices, voiceLanguageFilter, voiceGenderFilter);
    const sortedVoices = sortVoicesByBoundarySupport(filteredVoices, this.boundarySupport);
    const currentVoice = voices.find((voice) => voice.voiceURI === this.settings.voiceURI) || null;
    const preferredVoice = this.actions.getPreferredVoice();
    const probeVoices = voicesForProbe(currentVoice || preferredVoice, sortedVoices);
    const voiceFilterRow = document.createElement("div");
    voiceFilterRow.className = "post-reading-voice-row";
    const languageLabel = document.createElement("label");
    languageLabel.className = "post-reading-language-filter";
    languageLabel.textContent = "Lang";
    const languageSelect = document.createElement("select");
    languageSelect.title = "Voice language filter";
    for (const option of voiceLanguageOptions) languageSelect.append(new Option(option.label, option.value));
    languageSelect.value = voiceLanguageFilter;
    languageSelect.addEventListener("change", () => {
      this.update({ voiceLanguageFilter: languageSelect.value });
    });
    languageLabel.append(languageSelect);
    const genderLabel = document.createElement("label");
    genderLabel.className = "post-reading-gender-filter";
    genderLabel.textContent = "Gender";
    const genderSelect = document.createElement("select");
    genderSelect.title = "Voice gender filter";
    genderSelect.append(
      new Option("Any", "all"),
      new Option("Female", "female"),
      new Option("Male", "male")
    );
    genderSelect.value = voiceGenderFilter;
    genderSelect.addEventListener("change", () => {
      this.update({ voiceGenderFilter: normalizeVoiceGenderFilter(genderSelect.value) });
    });
    genderLabel.append(genderSelect);
    const voiceLabel = document.createElement("label");
    voiceLabel.className = "post-reading-voice-select";
    voiceLabel.textContent = "Voice";
    const voiceSelect = document.createElement("select");
    voiceSelect.append(new Option("System default", ""));
    if (currentVoice && !sortedVoices.some((voice) => voice.voiceURI === currentVoice.voiceURI)) {
      voiceSelect.append(new Option(`${currentVoice.name} (${currentVoice.lang})`, currentVoice.voiceURI));
    }
    for (const voice of sortedVoices) {
      const support = this.boundarySupport.get(voice.voiceURI) ?? knownVoiceBoundarySupport(voice);
      const suffix = support === "supported" ? " - highlights" : support === "unsupported" ? " - no word sync" : "";
      voiceSelect.append(new Option(`${voice.name} (${voice.lang})${suffix}`, voice.voiceURI));
    }
    voiceSelect.value = this.settings.voiceURI || "";
    voiceSelect.addEventListener("change", () => this.update({ voiceURI: voiceSelect.value || null }));
    voiceLabel.append(voiceSelect);
    voiceFilterRow.append(languageLabel, genderLabel, voiceLabel);
    const voiceHint = document.createElement("div");
    voiceHint.className = "post-reading-hint";
    voiceHint.textContent = preferredVoice ? `Default: ${preferredVoice.name}` : "Default: system voice";
    const engine = selectInput("Engine", this.settings.ttsEngine, [
      ["web-speech", "Browser Web Speech"],
      ["custom-http", "Custom HTTP endpoint"]
    ], (value) => this.update({ ttsEngine: value }));
    const customEndpoint = document.createElement("label");
    customEndpoint.textContent = "Custom endpoint";
    const customEndpointInput = document.createElement("input");
    customEndpointInput.type = "url";
    customEndpointInput.placeholder = "http://localhost:8787/speak";
    customEndpointInput.value = this.settings.customTtsEndpoint || "";
    customEndpointInput.addEventListener("change", () => this.update({ customTtsEndpoint: customEndpointInput.value.trim() || null }));
    customEndpoint.append(customEndpointInput);
    const customTiming = selectInput("Custom timing", this.settings.customTtsTimingMode, [
      ["engine", "Use endpoint boundaries"],
      ["off", "Audio only"]
    ], (value) => this.update({ customTtsTimingMode: value }));
    const customHint = document.createElement("div");
    customHint.className = "post-reading-hint";
    customHint.textContent = "Endpoint response: audioUrl or audioBase64, optional boundaries with charIndex and elapsedTime.";
    const probeButton = document.createElement("button");
    probeButton.type = "button";
    probeButton.className = "post-reading-secondary";
    probeButton.textContent = this.probingVoices ? "Stop testing voices" : "Test voice highlighting";
    probeButton.disabled = !this.probingVoices && probeVoices.length === 0;
    probeButton.addEventListener("click", () => {
      if (this.probingVoices) this.stopProbe();
      else void this.probeVoices(probeVoices);
    });
    const speedLabel = document.createElement("label");
    speedLabel.textContent = "Speed";
    const speed = document.createElement("input");
    speed.type = "number";
    speed.className = "post-reading-speed-input";
    speed.min = "0.5";
    speed.max = "10";
    speed.step = "1";
    speed.value = String(this.settings.speed);
    speed.inputMode = "decimal";
    speed.addEventListener("input", () => {
      this.update({ speed: normalizeSpeedValue(speed.value) }, { render: false });
    });
    speed.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
      event.preventDefault();
      event.stopPropagation();
      adjustSpeedInput(speed, event.key === "ArrowUp" ? 1 : -1);
      this.update({ speed: normalizeSpeedValue(speed.value) }, { render: false });
    });
    speed.addEventListener("wheel", (event) => {
      event.preventDefault();
      event.stopPropagation();
    }, { passive: false });
    speed.addEventListener("change", () => {
      const next = normalizeSpeedValue(speed.value);
      speed.value = next.toFixed(2).replace(/\.00$/, "");
      this.update({ speed: next }, { render: false });
    });
    speedLabel.append(speed);
    const volumeLabel = document.createElement("label");
    volumeLabel.textContent = `Volume: ${Math.round(this.settings.volume * 100)}%`;
    const volume = document.createElement("input");
    volume.type = "range";
    volume.min = "0";
    volume.max = "1";
    volume.step = "0.01";
    volume.value = String(this.settings.volume);
    volume.addEventListener("input", () => {
      const next = Math.min(1, Math.max(0, Number(volume.value) || 0));
      volumeLabel.firstChild.textContent = `Volume: ${Math.round(next * 100)}%`;
      this.update({ volume: next });
    });
    volumeLabel.append(volume);
    const autoplay = checkbox("Autoplay next post", this.settings.autoplayNext, (checked) => this.update({ autoplayNext: checked }));
    const endDing = checkbox("Ding at end of post", this.settings.endOfTweetDing, (checked) => this.update({ endOfTweetDing: checked }));
    const autoscroll = checkbox("Autoscroll in autoplay", this.settings.autoplayMode === "autoscroll", (checked) => {
      this.update({ autoplayMode: checked ? "autoscroll" : "visible" });
    });
    const wikiAutoScroll = checkbox("Follow current line", this.settings.wikiAutoScroll, (checked) => this.update({ wikiAutoScroll: checked }));
    const skipPromoted = checkbox("Skip promoted posts", this.settings.skipPromotedPosts, (checked) => this.update({ skipPromotedPosts: checked }));
    const quotes = checkbox("Include quoted posts", this.settings.includeQuotes, (checked) => this.update({ includeQuotes: checked }));
    const fullQuotes = checkbox("Fetch full quoted posts", this.settings.fetchFullQuotes, (checked) => this.update({ fetchFullQuotes: checked }));
    const fullQuoteDisplay = selectInput("Full quote display", this.settings.fullQuoteDisplay, [
      ["hidden", "Hidden"],
      ["expand", "Expand"],
      ["scroll", "Scroll in preview"]
    ], (value) => this.update({ fullQuoteDisplay: value }));
    const hyperlinks = checkbox("Read hyperlinks", this.settings.includeHyperlinks, (checked) => this.update({ includeHyperlinks: checked }));
    const images = checkbox("Include image descriptions", this.settings.includeImageAltText, (checked) => this.update({ includeImageAltText: checked }));
    const imageOcr = checkbox("Read image text with OCR", this.settings.includeImageOcr, (checked) => this.update({ includeImageOcr: checked }));
    const links = checkbox("Include link previews", this.settings.includeLinkPreviews, (checked) => this.update({ includeLinkPreviews: checked }));
    const expand = checkbox('Expand "Show more"', this.settings.expandShowMore, (checked) => this.update({ expandShowMore: checked }));
    const keyNextTweet = keybindInput("Next post", this.settings.keyNextTweet, (value) => this.update({ keyNextTweet: value }));
    const keyPreviousTweet = keybindInput("Previous post", this.settings.keyPreviousTweet, (value) => this.update({ keyPreviousTweet: value }));
    const keyNextChunk = keybindInput("Next paragraph", this.settings.keyNextChunk, (value) => this.update({ keyNextChunk: value }));
    const keyPreviousChunk = keybindInput("Previous paragraph", this.settings.keyPreviousChunk, (value) => this.update({ keyPreviousChunk: value }));
    const keySkipOcr = keybindInput("Skip OCR", this.settings.keySkipOcr, (value) => this.update({ keySkipOcr: value }));
    const keyPlayPause = keybindInput("Play / pause", this.settings.keyPlayPause, (value) => this.update({ keyPlayPause: value }));
    const body = this.settingsBody;
    if (!body) return;
    if (this.activePage === "playback") {
      body.append(engine);
      if (this.settings.ttsEngine === "custom-http") {
        body.append(customEndpoint, customTiming, customHint);
      } else {
        body.append(voiceFilterRow, voiceHint, probeButton);
      }
      body.append(speedLabel, volumeLabel, keyPlayPause, keyNextChunk, keyPreviousChunk);
      if (!isWikiAttached) body.append(keySkipOcr);
    } else if (this.activePage === "navigation") {
      if (isWikiAttached) {
        body.append(wikiAutoScroll, keyNextChunk, keyPreviousChunk);
      } else {
        body.append(autoplay, autoscroll, endDing, skipPromoted, keyNextTweet, keyPreviousTweet);
      }
    } else if (this.activePage === "reading") {
      body.append(quotes, fullQuotes, fullQuoteDisplay, hyperlinks, images, imageOcr, links, expand);
    } else if (this.activePage === "highlighting") {
      const activeTweet = checkbox("Highlight active tweet", this.settings.activeTweetHighlight, (checked) => this.update({ activeTweetHighlight: checked }));
      const bodyMode = selectInput("Body text", this.settings.bodyHighlightMode, [
        ["off", "Off"],
        ["word", "Current word"],
        ["smooth", "Smooth character fill"]
      ], (value) => this.update({ bodyHighlightMode: value }));
      if (!isWikiAttached) body.append(activeTweet);
      body.append(bodyMode);
    }
  }
  update(partial, options = {}) {
    this.settings = { ...this.settings, ...partial };
    this.suppressNextSettingsRender = options.render === false;
    this.actions.onSettingsChange(this.settings);
  }
  async probeVoices(voices) {
    if (this.probingVoices) return;
    this.probingVoices = true;
    this.probeAbort = new AbortController();
    const signal = this.probeAbort.signal;
    this.renderSettings();
    try {
      for (const voice of voices) {
        if (signal.aborted) break;
        if (this.boundarySupport.get(voice.voiceURI) === "supported") continue;
        if (knownVoiceBoundarySupport(voice) === "supported") {
          this.boundarySupport.set(voice.voiceURI, "supported");
          this.actions.onBoundarySupportChange(Object.fromEntries(this.boundarySupport));
          this.renderSettings();
          continue;
        }
        const supported = await this.actions.probeBoundarySupport(voice, signal);
        if (signal.aborted) break;
        this.boundarySupport.set(voice.voiceURI, supported ? "supported" : "unsupported");
        this.actions.onBoundarySupportChange(Object.fromEntries(this.boundarySupport));
        this.renderSettings();
      }
    } finally {
      this.probingVoices = false;
      this.probeAbort = null;
      this.renderSettings();
    }
  }
  stopProbe() {
    this.probeAbort?.abort();
  }
};
function sortVoicesByBoundarySupport(voices, boundarySupport) {
  return [...voices].sort((left, right) => {
    const leftRank = supportRank(boundarySupport.get(left.voiceURI) ?? knownVoiceBoundarySupport(left));
    const rightRank = supportRank(boundarySupport.get(right.voiceURI) ?? knownVoiceBoundarySupport(right));
    if (leftRank !== rightRank) return leftRank - rightRank;
    const leftEnglish = /^en[-_]?/i.test(left.lang) ? 0 : 1;
    const rightEnglish = /^en[-_]?/i.test(right.lang) ? 0 : 1;
    if (leftEnglish !== rightEnglish) return leftEnglish - rightEnglish;
    return left.name.localeCompare(right.name);
  });
}
function supportRank(value) {
  if (value === "supported") return 0;
  if (value === "unknown") return 1;
  return 2;
}
function languageFilterOptions(voices) {
  const languages = Array.from(new Set(voices.map((voice) => languageFilterValue(voice.lang)).filter(Boolean))).sort();
  return [
    { value: "all", label: "ALL" },
    ...languages.map((language) => ({ value: language, label: language.toUpperCase() }))
  ];
}
function filterVoicesByLanguage(voices, language) {
  if (!language || language === "all") return voices;
  return voices.filter((voice) => languageFilterValue(voice.lang) === language);
}
function filterVoices(voices, language, gender) {
  return filterVoicesByGender(filterVoicesByLanguage(voices, language), gender);
}
function filterVoicesByGender(voices, gender) {
  if (gender === "all") return voices;
  return voices.filter((voice) => inferVoiceGender(voice) === gender);
}
function normalizeVoiceGenderFilter(value) {
  return value === "female" || value === "male" ? value : "all";
}
function inferVoiceGender(voice) {
  const name = voice.name.toLowerCase();
  if (/\b(female|woman|girl|zira|susan|samantha|victoria|karen|moira|tessa|veena|fiona|serena|amelie|anna|paulina|luciana|joana|monica|mei-jia|ting-ting|yuna|kyoko|o-ren|sabina|helena|laura|alice|audrey)\b/i.test(name)) {
    return "female";
  }
  if (/\b(male|man|boy|david|mark|daniel|alex|fred|tom|thomas|jorge|juan|diego|lekha|rishi|damayanti|nicolas|xander|oliver|arthur|albert)\b/i.test(name)) {
    return "male";
  }
  return "unknown";
}
function voicesForProbe(primary, voices) {
  const ordered = primary ? [primary, ...voices] : voices;
  const seen = /* @__PURE__ */ new Set();
  return ordered.filter((voice) => {
    if (seen.has(voice.voiceURI)) return false;
    seen.add(voice.voiceURI);
    return true;
  });
}
function languageFilterValue(language) {
  return (language || "").split(/[-_]/)[0]?.trim().toLowerCase().slice(0, 3) || "";
}
function selectInput(labelText, value, options, onChange) {
  const label = document.createElement("label");
  label.textContent = labelText;
  const select = document.createElement("select");
  for (const [optionValue, optionLabel] of options) select.append(new Option(optionLabel, optionValue));
  select.value = value;
  select.addEventListener("change", () => onChange(select.value));
  label.append(select);
  return label;
}
function titleCase(value) {
  return value[0].toUpperCase() + value.slice(1);
}
function keybindInput(label, value, onChange) {
  const wrapper = document.createElement("label");
  wrapper.textContent = label;
  const input = document.createElement("input");
  input.type = "text";
  input.value = value;
  input.placeholder = "Ctrl+Alt+ArrowDown";
  input.addEventListener("keydown", (event) => {
    event.preventDefault();
    event.stopPropagation();
    const next = eventToKeybind(event);
    if (!next) return;
    input.value = next;
    onChange(next);
  });
  input.addEventListener("change", () => {
    if (input.value.trim()) onChange(input.value.trim());
  });
  wrapper.append(input);
  return wrapper;
}
function eventToKeybind(event) {
  const key = normalizeKey(event.key);
  if (!key) return null;
  const parts = [];
  if (event.ctrlKey) parts.push("Ctrl");
  if (event.altKey) parts.push("Alt");
  if (event.shiftKey) parts.push("Shift");
  if (event.metaKey) parts.push("Meta");
  parts.push(key);
  return parts.join("+");
}
function normalizeKey(key) {
  if (["Control", "Alt", "Shift", "Meta"].includes(key)) return null;
  if (key === " ") return "Space";
  if (key.length === 1) return key.toUpperCase();
  return key;
}
function controlButton(label, iconName, onClick) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "post-reading-control";
  button.setAttribute("aria-label", label);
  button.title = label;
  button.innerHTML = icon(iconName);
  button.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    onClick();
  });
  return button;
}
function normalizeSpeedValue(value) {
  return Math.min(10, Math.max(0.5, Number(value) || 1));
}
function adjustSpeedInput(input, direction) {
  const current = normalizeSpeedValue(input.value);
  const next = normalizeSpeedValue(String(current + direction));
  input.value = next.toFixed(2).replace(/\.00$/, "");
}
function resizeHandle(className, title, axis, onPointerDown, side) {
  const handle = document.createElement("div");
  handle.className = className;
  handle.dataset.postReadingResize = "true";
  handle.dataset.resizeAxis = axis;
  if (side) handle.dataset.resizeSide = side;
  handle.title = title;
  handle.addEventListener("pointerdown", onPointerDown);
  return handle;
}
function checkbox(label, checked, onChange) {
  const wrapper = document.createElement("label");
  wrapper.className = "post-reading-checkbox";
  const input = document.createElement("input");
  input.type = "checkbox";
  input.checked = checked;
  input.addEventListener("change", () => onChange(input.checked));
  const text = document.createElement("span");
  text.textContent = label;
  wrapper.append(input, text);
  return wrapper;
}

// src/features/post-reading/sounds.ts
var audioContext = null;
var master = null;
async function playEndDing(volume) {
  try {
    const ctx = await ensureAudioContext();
    if (!ctx || !master) return;
    if (ctx.state === "suspended") await ctx.resume().catch(() => {
    });
    const now = ctx.currentTime;
    const gain = ctx.createGain();
    const first = ctx.createOscillator();
    const second = ctx.createOscillator();
    first.type = "triangle";
    second.type = "sine";
    first.frequency.setValueAtTime(659.25, now);
    second.frequency.setValueAtTime(987.77, now + 0.055);
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.12 * Math.max(0, Math.min(1, volume)), now + 0.012);
    gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.38);
    first.connect(gain);
    second.connect(gain);
    gain.connect(master);
    first.start(now);
    first.stop(now + 0.16);
    second.start(now + 0.055);
    second.stop(now + 0.32);
  } catch {
  }
}
async function ensureAudioContext() {
  if (audioContext) return audioContext;
  const AudioCtor = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtor) return null;
  audioContext = new AudioCtor();
  master = audioContext.createGain();
  master.gain.value = 0.8;
  master.connect(audioContext.destination);
  return audioContext;
}

// src/features/post-reading/ttsEngines.ts
var WebSpeechEngine = class {
  constructor(chooseVoice) {
    this.chooseVoice = chooseVoice;
  }
  chooseVoice;
  id = "web-speech";
  label = "Browser Web Speech";
  capabilities = {
    voices: true,
    boundaryEvents: true,
    seek: false
  };
  async speak(request) {
    if (!("speechSynthesis" in window) || !("SpeechSynthesisUtterance" in window)) {
      throw new Error("Speech synthesis is not available in this browser.");
    }
    const utterance = new SpeechSynthesisUtterance(request.text);
    utterance.rate = request.settings.speed;
    utterance.volume = request.settings.volume;
    const voice = this.chooseVoice(this.getVoices(), request.settings.voiceURI, request.settings.autoVoice);
    if (voice) utterance.voice = voice;
    const startsWithKnownSyncedBoundaries = hasKnownSyncedBoundaries(voice);
    let stopped = false;
    utterance.onboundary = (event) => {
      if (stopped) return;
      if (!Number.isFinite(event.charIndex) || event.charIndex < 0) return;
      request.onBoundary({
        charIndex: event.charIndex,
        charLength: typeof event.charLength === "number" && event.charLength > 0 ? event.charLength : null,
        elapsedTime: event.elapsedTime
      });
    };
    utterance.onend = () => {
      if (!stopped) request.onEnd();
    };
    utterance.onerror = () => {
      if (!stopped) request.onError("Speech playback failed.");
    };
    window.speechSynthesis.speak(utterance);
    return {
      hasSyncedBoundaries: startsWithKnownSyncedBoundaries,
      pause: () => window.speechSynthesis.pause(),
      resume: () => window.speechSynthesis.resume(),
      stop: () => {
        stopped = true;
        window.speechSynthesis.cancel();
      }
    };
  }
  getVoices() {
    if (!("speechSynthesis" in window)) return [];
    return window.speechSynthesis.getVoices();
  }
};
var CustomHttpTtsEngine = class {
  id = "custom-http";
  label = "Custom HTTP endpoint";
  capabilities = {
    voices: false,
    boundaryEvents: false,
    seek: true
  };
  async speak(request) {
    const endpoint = request.settings.customTtsEndpoint?.trim();
    if (!endpoint) throw new Error("Custom TTS endpoint is not configured.");
    const abort = new AbortController();
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text: request.text,
        rate: request.settings.speed,
        volume: request.settings.volume,
        voiceURI: request.settings.voiceURI
      }),
      signal: abort.signal
    });
    if (!response.ok) throw new Error(`Custom TTS endpoint returned HTTP ${response.status}.`);
    const payload = normalizeCustomResponse(await response.json());
    const audio = new Audio(payload.audioUrl);
    audio.volume = request.settings.volume;
    const timers = /* @__PURE__ */ new Set();
    let stopped = false;
    let startedAt = 0;
    let pausedAt = 0;
    const clearTimers = () => {
      for (const timer of timers) window.clearTimeout(timer);
      timers.clear();
    };
    const scheduleBoundaries = (fromElapsed = 0) => {
      clearTimers();
      startedAt = performance.now() - fromElapsed * 1e3;
      for (const boundary of payload.boundaries) {
        if (boundary.elapsedTime < fromElapsed) continue;
        const delay2 = Math.max(0, (boundary.elapsedTime - fromElapsed) * 1e3);
        const timer = window.setTimeout(() => {
          timers.delete(timer);
          if (!stopped) request.onBoundary(boundary);
        }, delay2);
        timers.add(timer);
      }
    };
    const currentElapsed = () => Math.max(0, (performance.now() - startedAt) / 1e3);
    audio.addEventListener("ended", () => {
      if (stopped) return;
      clearTimers();
      request.onEnd();
    });
    audio.addEventListener("error", () => {
      if (stopped) return;
      clearTimers();
      request.onError("Custom TTS audio playback failed.");
    });
    await audio.play();
    scheduleBoundaries(0);
    return {
      hasSyncedBoundaries: request.settings.customTtsTimingMode === "engine" && payload.boundaries.length > 0,
      pause: () => {
        if (stopped) return;
        pausedAt = currentElapsed();
        audio.pause();
        clearTimers();
      },
      resume: () => {
        if (stopped) return;
        void audio.play();
        scheduleBoundaries(pausedAt);
      },
      stop: () => {
        stopped = true;
        abort.abort();
        clearTimers();
        audio.pause();
        audio.removeAttribute("src");
        audio.load();
        if (payload.revokeUrl) URL.revokeObjectURL(payload.audioUrl);
      },
      seekToCharIndex: (charIndex) => {
        const boundary = payload.boundaries.find((entry) => entry.charIndex >= charIndex);
        if (!boundary || !Number.isFinite(audio.duration)) return;
        audio.currentTime = Math.min(audio.duration, Math.max(0, boundary.elapsedTime));
        scheduleBoundaries(audio.currentTime);
        request.onBoundary(boundary);
      }
    };
  }
};
function createTtsEngine(settings2) {
  if (settings2.ttsEngine === "custom-http") return new CustomHttpTtsEngine();
  const engine = new WebSpeechEngine(choosePreferredVoice);
  engine.getPreferredVoice = () => choosePreferredVoice(engine.getVoices?.() ?? [], settings2.voiceURI, settings2.autoVoice);
  engine.probeBoundarySupport = probeVoiceBoundarySupport;
  return engine;
}
async function probeVoiceBoundarySupport(voice, signal) {
  if (!("speechSynthesis" in window) || !("SpeechSynthesisUtterance" in window)) return false;
  if (signal?.aborted) return false;
  return new Promise((resolve) => {
    const utterance = new SpeechSynthesisUtterance("Post-reading checks whether this voice reports steady word timing for smooth highlighting.");
    utterance.voice = voice;
    utterance.rate = 1.15;
    utterance.volume = 0.05;
    let wordLikeBoundaries = 0;
    let lastCharIndex = -1;
    let settled = false;
    const hasEnoughBoundaries = () => wordLikeBoundaries >= 3;
    const finish = (result) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timeout);
      signal?.removeEventListener("abort", onAbort);
      try {
        window.speechSynthesis.cancel();
      } catch {
      }
      resolve(result);
    };
    const onAbort = () => finish(false);
    signal?.addEventListener("abort", onAbort);
    const timeout = window.setTimeout(() => finish(hasEnoughBoundaries()), 5e3);
    utterance.onboundary = (event) => {
      if (typeof event.charIndex !== "number" || event.charIndex <= lastCharIndex) return;
      lastCharIndex = event.charIndex;
      const name = typeof event.name === "string" ? event.name.toLowerCase() : "";
      if (!name || name === "word" || name === "sentence") {
        wordLikeBoundaries += 1;
      }
    };
    utterance.onend = () => finish(hasEnoughBoundaries());
    utterance.onerror = () => finish(false);
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  });
}
function choosePreferredVoice(voices, selectedVoiceURI, autoVoice = true) {
  if (selectedVoiceURI) {
    const selected = voices.find((voice) => voice.voiceURI === selectedVoiceURI);
    if (selected) return selected;
  }
  if (!autoVoice) return null;
  const english = voices.filter((voice) => /^en[-_]/i.test(voice.lang) || /^en$/i.test(voice.lang));
  const candidates = english.length > 0 ? english : voices;
  const ranked = [
    /Google US English/i,
    /Google UK English Female/i,
    /Google UK English/i,
    /Microsoft Aria/i,
    /Microsoft Jenny/i,
    /Samantha/i,
    /Alex/i
  ];
  for (const pattern of ranked) {
    const match = candidates.find((voice) => pattern.test(voice.name) || pattern.test(voice.voiceURI));
    if (match) return match;
  }
  return candidates.find((voice) => voice.default) || candidates[0] || null;
}
function normalizeCustomResponse(value) {
  const raw = value && typeof value === "object" ? value : {};
  const audioUrl = typeof raw.audioUrl === "string" ? raw.audioUrl : null;
  const audioBase64 = typeof raw.audioBase64 === "string" ? raw.audioBase64 : null;
  if (!audioUrl && !audioBase64) throw new Error("Custom TTS response must include audioUrl or audioBase64.");
  const boundaries = Array.isArray(raw.boundaries) ? raw.boundaries.map(normalizeCustomBoundary).filter((entry) => Boolean(entry)) : [];
  boundaries.sort((left, right) => left.elapsedTime - right.elapsedTime);
  if (audioUrl) return { audioUrl, boundaries, revokeUrl: false };
  const contentType = typeof raw.audioContentType === "string" ? raw.audioContentType : "audio/mpeg";
  const bytes = Uint8Array.from(atob(audioBase64), (char) => char.charCodeAt(0));
  const blobUrl = URL.createObjectURL(new Blob([bytes], { type: contentType }));
  return { audioUrl: blobUrl, boundaries, revokeUrl: true };
}
function normalizeCustomBoundary(value) {
  if (!value || typeof value !== "object") return null;
  const raw = value;
  const charIndex = typeof raw.charIndex === "number" ? raw.charIndex : null;
  const elapsedTime = typeof raw.elapsedTime === "number" ? raw.elapsedTime : typeof raw.time === "number" ? raw.time : null;
  if (charIndex === null || elapsedTime === null || charIndex < 0 || elapsedTime < 0) return null;
  const charLength = typeof raw.charLength === "number" && raw.charLength > 0 ? raw.charLength : null;
  return { charIndex, charLength, elapsedTime };
}

// src/features/post-reading/speech.ts
var SpeechController = class {
  settings;
  listeners = /* @__PURE__ */ new Set();
  engine;
  session = null;
  chunks = [];
  index = 0;
  generation = 0;
  activeHasSyncedBoundaries = true;
  state = {
    status: "idle",
    title: "",
    text: "",
    error: null,
    chunkIndex: 0,
    chunkCount: 0,
    chunkStart: null,
    charIndex: null,
    charLength: null,
    boundaryElapsedTime: null,
    hasSyncedBoundaries: true
  };
  onEnded = null;
  constructor(settings2) {
    this.settings = settings2;
    this.engine = createTtsEngine(settings2);
  }
  setSettings(settings2) {
    this.settings = settings2;
    this.engine = createTtsEngine(settings2);
  }
  applySettings(settings2) {
    const previous = this.settings;
    const shouldRestart = (previous.speed !== settings2.speed || previous.volume !== settings2.volume || previous.voiceURI !== settings2.voiceURI || previous.autoVoice !== settings2.autoVoice || previous.ttsEngine !== settings2.ttsEngine || previous.customTtsEndpoint !== settings2.customTtsEndpoint || previous.customTtsTimingMode !== settings2.customTtsTimingMode) && (this.state.status === "speaking" || this.state.status === "paused") && this.state.text;
    const wasPaused = this.state.status === "paused";
    const restartAt = this.state.charIndex ?? this.chunks[this.index]?.offset ?? 0;
    const title = this.state.title;
    const text = this.state.text;
    this.settings = settings2;
    this.engine = createTtsEngine(settings2);
    if (!shouldRestart) return;
    this.restartFrom(text, title, restartAt, wasPaused);
  }
  subscribe(listener) {
    this.listeners.add(listener);
    listener(this.state);
    return () => this.listeners.delete(listener);
  }
  getState() {
    return this.state;
  }
  getVoices() {
    return this.engine.getVoices?.() ?? [];
  }
  getPreferredVoice() {
    return this.engine.getPreferredVoice?.() ?? null;
  }
  async probeBoundarySupport(voice, signal) {
    return this.engine.probeBoundarySupport?.(voice, signal) ?? false;
  }
  onComplete(callback) {
    this.onEnded = callback;
  }
  speak(text, title) {
    this.stopActiveSession();
    this.index = 0;
    this.chunks = splitText(text);
    this.activeHasSyncedBoundaries = this.engine.capabilities.boundaryEvents;
    if (this.chunks.length === 0) {
      this.setState("idle", title, text, null);
      return;
    }
    this.setState("speaking", title, text, null);
    this.startCurrentChunk(title, text);
  }
  restartFrom(text, title, charIndex, pauseAfterStart, exact = false) {
    const startAt = Math.max(0, Math.min(text.length, exact ? charIndex : findRestartBoundary(text, charIndex)));
    const remaining = text.slice(startAt).trimStart();
    if (!remaining) {
      this.stop();
      this.onEnded?.();
      return;
    }
    const trimOffset = text.slice(startAt).length - remaining.length;
    this.stopActiveSession();
    this.index = 0;
    this.chunks = splitText(remaining, startAt + trimOffset);
    this.activeHasSyncedBoundaries = this.engine.capabilities.boundaryEvents;
    this.setState(pauseAfterStart ? "paused" : "speaking", title, text, null, startAt + trimOffset, null);
    this.startCurrentChunk(title, text, pauseAfterStart);
  }
  nextChunk() {
    this.jumpChunk(1);
  }
  jumpToCharIndex(charIndex) {
    if (!this.state.text) return;
    this.restartFrom(this.state.text, this.state.title || "Post-reading", charIndex, false, true);
  }
  previousChunk() {
    this.jumpChunk(-1);
  }
  pauseOrResume() {
    if (this.state.status === "paused") {
      const restartAt = this.state.charIndex ?? this.state.chunkStart ?? 0;
      this.restartFrom(this.state.text, this.state.title || "Post-reading", restartAt, false, true);
    } else if (this.state.status === "speaking") {
      const pauseAt = this.state.charIndex ?? this.state.chunkStart ?? null;
      const charLength = this.state.charLength;
      const boundaryElapsedTime = this.state.boundaryElapsedTime;
      const title = this.state.title;
      const text = this.state.text;
      this.stopActiveSession();
      this.setState("paused", title, text, null, pauseAt, charLength, boundaryElapsedTime);
    } else if (this.state.text) {
      this.speak(this.state.text, this.state.title || "Post-reading");
    }
  }
  stop() {
    this.stopActiveSession();
    this.chunks = [];
    this.index = 0;
    this.setState("idle", "", "", null);
  }
  jumpChunk(direction) {
    if (this.chunks.length === 0) return;
    const nextIndex = Math.min(this.chunks.length - 1, Math.max(0, this.index + direction));
    if (nextIndex === this.index && direction > 0) {
      this.onEnded?.();
      return;
    }
    this.stopActiveSession();
    this.index = nextIndex;
    this.setState("speaking", this.state.title, this.state.text, null, this.chunks[this.index]?.offset ?? null, null);
    this.startCurrentChunk(this.state.title, this.state.text);
  }
  startCurrentChunk(title, fullText, pauseAfterStart = false) {
    const chunk = this.chunks[this.index];
    if (!chunk) return;
    const generation = ++this.generation;
    this.engine.speak({
      text: chunk.text,
      settings: this.settings,
      onBoundary: (event) => {
        if (generation !== this.generation) return;
        const charIndex = chunk.offset + event.charIndex;
        this.setState(this.state.status === "paused" ? "paused" : "speaking", title, fullText, null, charIndex, event.charLength, event.elapsedTime ?? null);
      },
      onEnd: () => {
        if (generation !== this.generation) return;
        this.index += 1;
        if (this.index < this.chunks.length) {
          this.setState("speaking", title, fullText, null);
          this.startCurrentChunk(title, fullText);
          return;
        }
        this.setState("idle", title, fullText, null);
        this.onEnded?.();
      },
      onError: (message) => {
        if (generation !== this.generation) return;
        this.setState("error", title, fullText, message);
      }
    }).then((session) => {
      if (generation !== this.generation) {
        session.stop();
        return;
      }
      this.session = session;
      this.activeHasSyncedBoundaries = session.hasSyncedBoundaries;
      this.setState(this.state.status, title, fullText, null, this.state.charIndex, this.state.charLength, this.state.boundaryElapsedTime);
      if (pauseAfterStart || this.state.status === "paused") {
        session.pause();
      }
    }).catch((error) => {
      if (generation !== this.generation) return;
      const message = error instanceof Error ? error.message : "Speech playback failed.";
      this.setState("error", title, fullText, message);
    });
  }
  stopActiveSession() {
    this.generation += 1;
    this.session?.stop();
    this.session = null;
    this.activeHasSyncedBoundaries = this.engine.capabilities.boundaryEvents;
  }
  hasSyncedBoundaries() {
    return this.activeHasSyncedBoundaries;
  }
  setState(status, title, text, error, charIndex = null, charLength = null, boundaryElapsedTime = null) {
    this.state = {
      status,
      title,
      text,
      error,
      chunkIndex: this.chunks.length > 0 ? this.index + 1 : 0,
      chunkCount: this.chunks.length,
      chunkStart: this.chunks[this.index]?.offset ?? null,
      charIndex: typeof charIndex === "number" && Number.isFinite(charIndex) && charIndex >= 0 ? charIndex : null,
      charLength,
      boundaryElapsedTime,
      hasSyncedBoundaries: this.hasSyncedBoundaries()
    };
    for (const listener of this.listeners) listener(this.state);
  }
};
function splitText(text, absoluteOffset = 0) {
  const normalized = text.trim();
  if (!normalized) return [];
  const leadingTrim = text.search(/\S/);
  const baseOffset = absoluteOffset + (leadingTrim >= 0 ? leadingTrim : 0);
  const maxChunkLength = 1200;
  const minBoundaryLength = 650;
  if (normalized.length <= maxChunkLength) return [{ text: normalized, offset: baseOffset }];
  const chunks = [];
  let remaining = normalized;
  let offset = baseOffset;
  while (remaining.length > 0) {
    if (remaining.length <= maxChunkLength) {
      const finalText = remaining.trim();
      const localTrim2 = remaining.search(/\S/);
      if (finalText) chunks.push({ text: finalText, offset: offset + Math.max(0, localTrim2) });
      break;
    }
    const slice = remaining.slice(0, maxChunkLength);
    const paragraphBoundary = slice.lastIndexOf("\n\n");
    const sentenceBoundary = Math.max(slice.lastIndexOf(". "), slice.lastIndexOf("! "), slice.lastIndexOf("? "));
    const softBoundary = Math.max(paragraphBoundary, sentenceBoundary);
    const fallbackBoundary = slice.lastIndexOf(", ");
    const boundary = softBoundary > minBoundaryLength ? softBoundary : fallbackBoundary > minBoundaryLength ? fallbackBoundary : maxChunkLength;
    const end = boundary < maxChunkLength ? boundary + 1 : Math.min(maxChunkLength, remaining.length);
    const rawChunk = remaining.slice(0, end);
    const chunkText = rawChunk.trim();
    const localTrim = rawChunk.search(/\S/);
    if (chunkText) chunks.push({ text: chunkText, offset: offset + Math.max(0, localTrim) });
    const nextRemaining = remaining.slice(end);
    offset += end + (nextRemaining.match(/^\s+/)?.[0].length ?? 0);
    remaining = nextRemaining.trimStart();
  }
  return chunks;
}
function findRestartBoundary(text, charIndex) {
  const left = text.slice(0, charIndex);
  const sentence = Math.max(left.lastIndexOf(". "), left.lastIndexOf("! "), left.lastIndexOf("? "));
  if (sentence >= 0 && charIndex - sentence < 160) return sentence + 2;
  const word = left.search(/\S+\s*$/);
  return word >= 0 ? word : charIndex;
}

// src/features/post-reading/styles.ts
function injectStyles2() {
  if (document.getElementById("post-reading-style")) return;
  const style = document.createElement("style");
  style.id = "post-reading-style";
  style.textContent = `
    .post-reading-button {
      width: 34px;
      height: 34px;
      border: 0;
      border-radius: 999px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      color: rgb(83, 100, 113);
      background: transparent;
      cursor: pointer;
      padding: 0;
      flex: 0 0 auto;
      position: relative;
      z-index: 2;
    }
    .post-reading-button-slot {
      position: relative;
      display: inline-block;
      width: 0;
      height: 0;
      flex: 0 0 0;
      overflow: visible;
      vertical-align: top;
    }
    .post-reading-button-slot--header {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 22px;
      height: 20px;
      min-height: 20px;
      flex: 0 0 22px;
      overflow: visible;
      vertical-align: middle;
    }
    .post-reading-button-slot .post-reading-button {
      position: absolute;
      left: 4px;
      top: 0;
      transform: translateY(-50%);
    }
    .post-reading-button-slot--header .post-reading-button {
      position: static;
      transform: none;
      width: 22px;
      height: 20px;
      min-height: 20px;
    }
    .post-reading-button:hover,
    .post-reading-button[aria-pressed="true"] {
      color: rgb(199, 102, 147);
      background: rgba(199, 102, 147, 0.12);
    }
    .post-reading-button svg {
      width: 18px;
      height: 18px;
      pointer-events: none;
    }
    .post-reading-player {
      --post-reading-accent: #626bb2;
      --post-reading-link: #171f82;
      --post-reading-surface-1: #fbfbfb;
      --post-reading-surface-2: #e5e5e5;
      --post-reading-surface-3: #d4d4d4;
      --post-reading-border: #b4b4b4;
      --post-reading-border-dark: #464a6c;
      --post-reading-text: #19191d;
      --post-reading-muted: rgba(0, 0, 0, 0.58);
      --post-reading-highlight: #ffffff;
      position: fixed;
      top: 84px;
      right: 104px;
      z-index: 2147483646;
      display: grid;
      width: min(360px, calc(100vw - 128px));
      min-width: 280px;
      min-height: 120px;
      max-height: calc(100vh - 104px);
      color: var(--post-reading-text);
      font: 13px/1.2 var(--milxdy-font-ui, TwitterChirp, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif);
      letter-spacing: 0;
      filter: none !important;
      box-shadow: none !important;
    }
    .post-reading-player *,
    .post-reading-player *::before,
    .post-reading-player *::after {
      box-sizing: border-box;
    }
    .post-reading-box {
      position: relative;
      display: grid;
      grid-template-rows: auto auto;
      height: 100%;
      min-height: 0;
      overflow: hidden;
      border: 1px solid var(--post-reading-border);
      border-right: 3px solid #a3a3a3;
      border-bottom: 1px solid var(--post-reading-border);
      border-radius: 6px;
      background:
        linear-gradient(180deg, rgba(255, 255, 255, 0.72), rgba(255, 255, 255, 0) 42px),
        var(--post-reading-surface-1);
      box-shadow:
        inset 2px 2px 1px var(--post-reading-highlight),
        4px 4px 0 rgba(0, 0, 0, 0.22);
    }
    .post-reading-box.milxdy-overlay-app-card {
      border-radius: 0 !important;
      box-shadow:
        inset 2px 2px 1px var(--post-reading-highlight),
        4px 4px 0 rgba(0, 0, 0, 0.22) !important;
    }
    .post-reading-box::before {
      content: "";
      pointer-events: none;
      position: absolute;
      inset: 0;
      background:
        repeating-linear-gradient(0deg, rgba(98, 107, 178, 0.035), rgba(98, 107, 178, 0.035) 1px, transparent 1px, transparent 8px),
        repeating-linear-gradient(90deg, rgba(98, 107, 178, 0.025), rgba(98, 107, 178, 0.025) 1px, transparent 1px, transparent 8px);
      opacity: 0.68;
    }
    .post-reading-box > * {
      position: relative;
      z-index: 1;
    }
    .post-reading-shell {
      display: grid;
      gap: 10px;
      padding: 9px 10px 10px;
      border-bottom: 1px solid var(--post-reading-border);
      background: var(--post-reading-surface-3);
      box-shadow: inset 2px 2px 1px rgba(255, 255, 255, 0.52);
    }
    .post-reading-panel-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      min-width: 0;
      cursor: grab;
    }
    .post-reading-player[data-dragging="true"] .post-reading-panel-header {
      cursor: grabbing;
    }
    .post-reading-panel-heading {
      display: flex;
      align-items: center;
      gap: 9px;
      min-width: 0;
    }
    .post-reading-panel-logo {
      width: 30px;
      height: 30px;
      border: 1px solid var(--post-reading-border);
      border-right: 3px solid #adadad;
      border-bottom: 3px solid #adadad;
      border-radius: 5px;
      background: var(--post-reading-surface-2);
      flex: 0 0 auto;
    }
    .post-reading-panel-heading-text {
      display: grid;
      gap: 2px;
      min-width: 0;
    }
    .post-reading-panel-heading-text strong {
      color: var(--post-reading-link);
      font-size: 18px;
      font-weight: 400;
      line-height: 1;
      text-transform: uppercase;
      text-shadow: 1px 1px 0 #ffffff;
    }
    .post-reading-panel-actions {
      position: relative;
      z-index: 6;
      display: flex;
      align-items: center;
      gap: 4px;
      flex: 0 0 auto;
    }
    .post-reading-controls {
      position: relative;
      z-index: 6;
      display: flex;
      align-items: center;
      justify-content: flex-start;
      gap: 3px;
      min-width: 0;
      padding: 0;
      border: 0;
      background: transparent;
    }
    .post-reading-player[data-visible="false"] {
      display: none;
    }
    .post-reading-player[data-settings-open="false"] {
      min-height: 0;
    }
    .post-reading-player[data-attached="wikiSidebarBottom"] {
      position: static;
      z-index: auto;
      width: 100%;
      max-height: none;
    }
    .post-reading-player[data-attached="wikiSidebarBottom"] .post-reading-shell {
      gap: 6px;
      padding: 7px 8px;
    }
    .post-reading-player[data-attached="wikiSidebarBottom"] .post-reading-panel-header {
      display: none;
    }
    .post-reading-player[data-attached="wikiSidebarBottom"] .post-reading-box {
      border-radius: 7px;
      box-shadow: none !important;
    }
    .post-reading-player[data-attached="wikiSidebarBottom"] .post-reading-controls {
      justify-content: flex-start;
      gap: 5px;
    }
    .post-reading-player[data-attached="wikiSidebarBottom"] .post-reading-panel-actions {
      display: flex;
      align-items: center;
      gap: 5px;
      margin-left: auto;
    }
    .post-reading-player[data-attached="wikiSidebarBottom"] .post-reading-resize-grip,
    .post-reading-player[data-attached="wikiSidebarBottom"] .post-reading-resize-edge {
      display: none;
    }
    .post-reading-player[data-attached="wikiSidebarBottom"] .post-reading-ocr-control {
      display: none;
    }
    .post-reading-player[data-attached="wikiSidebarBottom"] .post-reading-settings {
      max-height: min(221px, 32vh);
    }
    .post-reading-control {
      min-width: 31px;
      height: 31px;
      border: 1px solid var(--post-reading-border);
      border-right: 3px solid #adadad;
      border-bottom: 3px solid #adadad;
      border-radius: 5px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      color: var(--post-reading-border-dark);
      background: var(--post-reading-surface-3);
      cursor: pointer;
      padding: 0;
      box-shadow: inset 2px 2px 1px rgba(255, 255, 255, 0.5);
    }
    .post-reading-control:hover {
      filter: brightness(0.98);
      transform: translate(1px, 1px);
      border-right-width: 2px;
      border-bottom-width: 2px;
    }
    .post-reading-control svg {
      width: 16px;
      height: 16px;
      pointer-events: none;
    }
    .post-reading-control:disabled {
      cursor: default;
      opacity: 0.48;
      filter: grayscale(0.25);
      transform: none;
    }
    .post-reading-control:disabled:hover {
      filter: grayscale(0.25);
      transform: none;
      border-right-width: 3px;
      border-bottom-width: 3px;
    }
    .post-reading-ocr-control {
      min-width: 52px;
      margin-left: auto;
      padding: 0 8px;
      font-family: var(--milxdy-font-mono, "SFMono-Regular", Consolas, "Liberation Mono", monospace);
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 0;
    }
    .post-reading-ocr-control[data-active="true"] {
      color: var(--post-reading-link);
    }
    .post-reading-close {
      margin-left: 2px;
      color: var(--post-reading-border-dark);
    }
    .post-reading-close:hover {
      color: var(--post-reading-border-dark);
    }
    .post-reading-quit:hover {
      color: #b4233b;
    }
    .post-reading-title {
      max-width: 220px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      color: var(--post-reading-muted);
      font-family: var(--milxdy-font-tweet, TwitterChirp, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif);
      font-size: 11px;
      line-height: 1.3;
    }
    .post-reading-ocr {
      display: block;
      min-width: 220px;
      padding: 1px 0 0;
      color: var(--post-reading-muted);
      font-size: 12px;
    }
    .post-reading-ocr-details {
      display: grid;
      gap: 4px;
      min-width: 0;
      flex: 1 1 auto;
    }
    .post-reading-ocr-bar {
      --post-reading-ocr-progress: 0%;
      height: 4px;
      overflow: hidden;
      border-radius: 999px;
      background: rgba(98, 107, 178, 0.16);
    }
    .post-reading-ocr-bar span {
      display: block;
      width: var(--post-reading-ocr-progress);
      height: 100%;
      border-radius: inherit;
      background: var(--post-reading-accent);
      transition: width 160ms linear;
    }
    .post-reading-ocr[hidden] {
      display: none;
    }
    .post-reading-resize-grip,
    .post-reading-resize-edge {
      position: absolute;
      z-index: 4;
      opacity: 0;
      background: transparent;
      transition: none;
    }
    .post-reading-player:hover .post-reading-resize-grip,
    .post-reading-player:hover .post-reading-resize-edge,
    .post-reading-player[data-resizing="true"] .post-reading-resize-grip,
    .post-reading-player[data-resizing="true"] .post-reading-resize-edge {
      opacity: 0;
    }
    .post-reading-resize-edge-side {
      top: 0;
      right: -5px;
      bottom: 0;
      width: 10px;
      cursor: ew-resize;
    }
    .post-reading-resize-edge-bottom {
      left: 0;
      right: 0;
      bottom: -5px;
      height: 10px;
      cursor: ns-resize;
    }
    .post-reading-resize-grip {
      bottom: -5px;
      width: 18px;
      height: 18px;
    }
    .post-reading-resize-grip-left {
      left: -5px;
      cursor: nesw-resize;
    }
    .post-reading-resize-grip-right {
      right: -5px;
      cursor: nwse-resize;
    }
    .post-reading-settings {
      display: grid;
      grid-template-rows: auto minmax(0, 1fr);
      max-height: min(var(--post-reading-settings-max-height, 520px), calc(100vh - 260px));
      overflow: hidden;
      padding: 0;
      background: var(--post-reading-surface-1);
    }
    .post-reading-settings[hidden] {
      display: none;
    }
    .post-reading-settings-body {
      display: grid;
      gap: 10px;
      min-height: 0;
      overflow: auto;
      padding: 12px;
      scrollbar-width: thin;
    }
    .post-reading-settings label {
      display: grid;
      gap: 4px;
      color: var(--post-reading-muted);
      font-size: 12px;
    }
    .post-reading-voice-row {
      display: grid;
      grid-template-columns: minmax(48px, 0.22fr) minmax(74px, 0.32fr) minmax(150px, 1fr);
      gap: 6px;
      align-items: end;
      min-width: 0;
    }
    .post-reading-voice-row label {
      min-width: 0;
    }
    .post-reading-settings .post-reading-language-filter {
      min-width: 0;
    }
    .post-reading-settings .post-reading-language-filter select,
    .post-reading-settings .post-reading-gender-filter select {
      padding-inline: 4px;
    }
    .post-reading-settings .post-reading-language-filter select {
      text-transform: uppercase;
    }
    .post-reading-tabs {
      display: flex;
      gap: 4px;
      overflow-x: auto;
      padding: 10px 12px 6px;
      background: var(--post-reading-surface-1);
      border-bottom: 1px solid rgba(180, 180, 180, 0.55);
    }
    .post-reading-player[data-attached="wikiSidebarBottom"] .post-reading-settings-body {
      gap: 8px;
      padding: 8px 10px;
    }
    .post-reading-player[data-attached="wikiSidebarBottom"] .post-reading-tabs {
      display: grid;
      grid-auto-columns: minmax(0, 1fr);
      grid-auto-flow: column;
      gap: 3px;
      overflow: visible;
      padding: 6px;
    }
    .post-reading-tabs button {
      border: 1px solid var(--post-reading-border);
      border-right: 3px solid #adadad;
      border-bottom: 3px solid #adadad;
      border-radius: 5px;
      background: var(--post-reading-surface-3);
      color: var(--post-reading-border-dark);
      cursor: pointer;
      font: inherit;
      font-size: 11px;
      padding: 5px 8px;
      white-space: nowrap;
    }
    .post-reading-player[data-attached="wikiSidebarBottom"] .post-reading-tabs button {
      min-width: 0;
      overflow: hidden;
      padding: 4px 3px;
      text-overflow: ellipsis;
      font-size: 10px;
    }
    .post-reading-tabs button[data-active="true"] {
      background: var(--post-reading-surface-2);
      color: var(--post-reading-link);
      border-color: var(--post-reading-border-dark);
    }
    .post-reading-hint {
      color: var(--post-reading-muted);
      font-size: 12px;
    }
    .post-reading-settings select,
    .post-reading-settings input[type="number"],
    .post-reading-settings input[type="text"],
    .post-reading-settings input[type="url"],
    .post-reading-settings input[type="range"] {
      width: 100%;
      box-sizing: border-box;
    }
    .post-reading-settings input.post-reading-speed-input {
      width: 9ch;
      justify-self: start;
    }
    .post-reading-settings select,
    .post-reading-settings input[type="number"],
    .post-reading-settings input[type="text"],
    .post-reading-settings input[type="url"] {
      border: 1px solid var(--post-reading-border);
      border-radius: 5px;
      padding: 6px 8px;
      background: #ffffff;
      color: inherit;
    }
    .post-reading-secondary {
      border: 1px solid var(--post-reading-border);
      border-right: 3px solid #adadad;
      border-bottom: 3px solid #adadad;
      border-radius: 5px;
      padding: 7px 9px;
      background: var(--post-reading-surface-3);
      color: var(--post-reading-border-dark);
      cursor: pointer;
      font: inherit;
      font-size: 12px;
      box-shadow: inset 2px 2px 1px rgba(255, 255, 255, 0.5);
    }
    .post-reading-secondary:disabled {
      cursor: default;
      opacity: 0.65;
    }
    .post-reading-checkbox {
      grid-template-columns: 18px 1fr;
      align-items: center;
    }
    .post-reading-checkbox input {
      margin: 0;
    }
    @property --post-reading-fill {
      syntax: "<percentage>";
      inherits: false;
      initial-value: 0%;
    }
    article[data-post-reading-active="true"][data-post-reading-active-background="true"] {
      box-shadow: inset 3px 0 0 rgba(199, 102, 147, 0.9);
      background: linear-gradient(90deg, rgba(199, 102, 147, 0.08), transparent 42%);
    }
    article[data-post-reading-active="true"][data-post-reading-active-background="true"][data-miladymaxxer-effect="milady"] {
      outline-color: rgba(199, 102, 147, 0.55) !important;
      box-shadow:
        inset 4px 0 0 rgba(199, 102, 147, 0.85),
        0 2px 6px rgba(184, 134, 11, 0.12),
        0 6px 20px rgba(212, 175, 55, 0.18),
        0 0 0 1px rgba(199, 102, 147, 0.18),
        inset 0 1px 0 rgba(255, 223, 100, 0.2) !important;
      background:
        linear-gradient(90deg, rgba(199, 102, 147, 0.11), rgba(199, 102, 147, 0) 38%),
        linear-gradient(180deg, rgba(255, 253, 244, 1) 0%, rgba(255, 255, 252, 1) 100%) !important;
    }
    [data-post-reading-preview-hidden="true"] {
      display: none;
    }
    .post-reading-full-quote {
      margin-top: 0;
      padding: 11px 12px;
      border: 1px solid rgb(207, 217, 222);
      border-radius: 12px;
      background: transparent;
      color: rgb(15, 20, 25);
      font: inherit;
      font-family: inherit;
      font-size: 15px;
      letter-spacing: inherit;
      line-height: 20px;
      cursor: text;
    }
    .post-reading-full-quote-label {
      margin-bottom: 2px;
      color: rgb(83, 100, 113);
      font: inherit;
      font-size: 13px;
      line-height: 16px;
      font-weight: 400;
    }
    .post-reading-full-quote-body {
      white-space: pre-wrap;
      overflow-wrap: anywhere;
      color: rgb(15, 20, 25);
      font: inherit;
      font-size: 15px;
      line-height: 20px;
    }
    .post-reading-full-quote-paragraph {
      margin: 0 0 12px;
      white-space: pre-wrap;
    }
    .post-reading-full-quote-paragraph[data-tight="true"] {
      margin-bottom: 4px;
    }
    .post-reading-full-quote-paragraph:last-child {
      margin-bottom: 0;
    }
    .post-reading-full-quote-list {
      margin: 0 0 12px;
      padding-left: 0;
      list-style: none;
    }
    .post-reading-full-quote-list:last-child {
      margin-bottom: 0;
    }
    .post-reading-full-quote-list li {
      margin: 0 0 4px;
      padding-left: 0;
    }
    .post-reading-full-quote-list li:last-child {
      margin-bottom: 0;
    }
    .post-reading-full-quote[data-mode="scroll"] .post-reading-full-quote-body {
      max-height: 112px;
      min-height: 68px;
      overflow-y: auto;
      padding-right: 6px;
      scrollbar-width: thin;
    }
    [data-post-reading-word="true"][data-post-reading-current-word="true"] {
      background: rgba(199, 102, 147, 0.18);
      border-radius: 4px;
      box-decoration-break: clone;
      -webkit-box-decoration-break: clone;
      transition: background 80ms linear;
    }
    [data-post-reading-segment-source-hidden="true"] {
      display: none !important;
    }
    .post-reading-segment-surface {
      display: block;
      white-space: pre-wrap;
      overflow-wrap: anywhere;
      color: inherit;
      font: inherit;
    }
    [data-post-reading-smooth-word="true"] {
      --post-reading-fill-color: rgba(199, 102, 147, 0.24);
      --post-reading-fill: 0%;
      --post-reading-fill-duration: 160ms;
      display: inline;
      white-space: pre-wrap;
      background: linear-gradient(90deg, var(--post-reading-fill-color) var(--post-reading-fill), transparent var(--post-reading-fill));
      border-radius: 0;
      box-decoration-break: slice;
      -webkit-box-decoration-break: slice;
      margin: -0.1em 0 -0.16em;
      padding: 0.1em 0 0.16em;
      transition: --post-reading-fill var(--post-reading-fill-duration) linear;
    }
    [data-post-reading-smooth-word="true"][data-post-reading-smooth-filled="true"] {
      --post-reading-fill: 100%;
    }
    [data-post-reading-smooth-word="true"][data-post-reading-token-kind="space"] {
      border-radius: 0;
      margin-left: -0.02em;
      margin-right: -0.02em;
    }
    @media (prefers-color-scheme: dark) {
      .post-reading-button {
        color: rgb(231, 233, 234);
      }
      .post-reading-button:hover,
      .post-reading-button[aria-pressed="true"] {
        color: rgb(255, 194, 210);
        background: rgba(255, 194, 210, 0.14);
      }
      .post-reading-player {
        --post-reading-surface-1: #242634;
        --post-reading-surface-2: #303345;
        --post-reading-surface-3: #2b2e3d;
        --post-reading-border: #575d82;
        --post-reading-border-dark: #c6ccff;
        --post-reading-text: #f0f1f8;
        --post-reading-muted: rgba(240, 241, 248, 0.68);
        --post-reading-highlight: rgba(255, 255, 255, 0.12);
        --post-reading-link: #c6ccff;
      }
      .post-reading-panel-heading-text strong {
        color: var(--post-reading-link);
        text-shadow: none;
      }
      .post-reading-box {
        border-color: var(--post-reading-border);
        border-right-color: #3a3f59;
        border-bottom-color: #363b54;
        background:
          linear-gradient(180deg, rgba(255, 255, 255, 0.045), rgba(255, 255, 255, 0) 42px),
          var(--post-reading-surface-1);
        box-shadow:
          inset 1px 1px 0 rgba(255, 255, 255, 0.12),
          inset -1px -1px 0 rgba(0, 0, 0, 0.2),
          4px 4px 0 rgba(0, 0, 0, 0.36);
      }
      .post-reading-shell {
        background: #2b2e3d;
        border-bottom-color: #4f5577;
        box-shadow:
          inset 1px 1px 0 rgba(255, 255, 255, 0.1),
          inset 0 -1px 0 rgba(0, 0, 0, 0.22);
      }
      .post-reading-panel-logo {
        border-color: rgba(198, 204, 255, 0.78);
        border-right-color: rgba(128, 136, 191, 0.9);
        border-bottom-color: rgba(95, 102, 148, 0.95);
        background: var(--post-reading-link);
        box-shadow:
          inset 1px 1px 0 rgba(255, 255, 255, 0.45),
          inset -1px -1px 0 rgba(32, 36, 70, 0.32),
          0 1px 2px rgba(0, 0, 0, 0.24);
      }
      .post-reading-control,
      .post-reading-secondary,
      .post-reading-tabs button {
        border-color: #687096;
        border-right-color: #454b68;
        border-bottom-color: #3d435e;
        background: linear-gradient(180deg, #33374a, #282b3a);
        color: var(--post-reading-border-dark);
        box-shadow:
          inset 1px 1px 0 rgba(255, 255, 255, 0.16),
          inset -1px -1px 0 rgba(0, 0, 0, 0.22),
          0 1px 2px rgba(0, 0, 0, 0.24);
      }
      .post-reading-control:hover,
      .post-reading-secondary:hover,
      .post-reading-tabs button:hover {
        background: linear-gradient(180deg, #3a3f55, #2e3245);
        filter: none;
      }
      .post-reading-settings select,
      .post-reading-settings input[type="number"],
      .post-reading-settings input[type="text"],
      .post-reading-settings input[type="url"] {
        border-color: var(--post-reading-border);
        background: var(--post-reading-surface-2);
        color: var(--post-reading-text);
      }
      .post-reading-full-quote {
        border-color: rgb(47, 51, 54);
        color: rgb(231, 233, 234);
      }
      .post-reading-full-quote-label {
        color: rgb(113, 118, 123);
      }
      .post-reading-full-quote-body {
        color: rgb(231, 233, 234);
      }
      article[data-post-reading-active="true"][data-post-reading-active-background="true"][data-miladymaxxer-effect="milady"] {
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
    }
  `;
  document.head.appendChild(style);
}

// src/features/post-reading/shared/defaults.ts
var DEFAULT_SETTINGS = {
  enabled: true,
  speed: 1,
  volume: 1,
  voiceURI: null,
  voiceLanguageFilter: "all",
  voiceGenderFilter: "all",
  autoVoice: true,
  ttsEngine: "web-speech",
  customTtsEndpoint: null,
  customTtsTimingMode: "engine",
  autoplayNext: true,
  autoplayMode: "autoscroll",
  skipPromotedPosts: true,
  endOfTweetDing: true,
  includeQuotes: true,
  fetchFullQuotes: true,
  fullQuoteDisplay: "scroll",
  includeHyperlinks: false,
  includeImageAltText: true,
  includeImageOcr: true,
  includeLinkPreviews: true,
  expandShowMore: true,
  wikiAutoScroll: true,
  activeTweetHighlight: true,
  bodyHighlightMode: "smooth",
  playerPosition: "top-right",
  buttonPlacement: "auto",
  useHandles: false,
  keyNextTweet: "Ctrl+Alt+ArrowDown",
  keyPreviousTweet: "Ctrl+Alt+ArrowUp",
  keyNextChunk: "Ctrl+Alt+ArrowRight",
  keyPreviousChunk: "Ctrl+Alt+ArrowLeft",
  keySkipOcr: "Ctrl+Alt+S",
  keyPlayPause: "Ctrl+Alt+\\"
};

// src/features/post-reading/storage.ts
var SETTINGS_KEYS = Object.keys(DEFAULT_SETTINGS);
var VOICE_BOUNDARY_SUPPORT_KEY = "voiceBoundarySupportV2";
async function loadSettings() {
  const fallback = { ...DEFAULT_SETTINGS };
  if (!globalThis.chrome?.storage?.sync) {
    return fallback;
  }
  const stored = await chrome.storage.sync.get(fallback);
  return normalizeSettings(stored);
}
async function saveSettings(settings2) {
  if (!globalThis.chrome?.storage?.sync) return;
  await chrome.storage.sync.set(normalizeSettings(settings2));
}
function observeSettings(callback) {
  if (!globalThis.chrome?.storage?.onChanged) return () => void 0;
  const listener = (changes, area) => {
    if (area !== "sync") return;
    if (!SETTINGS_KEYS.some((key) => changes[key])) return;
    void loadSettings().then(callback);
  };
  chrome.storage.onChanged.addListener(listener);
  return () => chrome.storage.onChanged.removeListener(listener);
}
async function loadVoiceBoundarySupport() {
  if (!globalThis.chrome?.storage?.local) return {};
  const stored = await chrome.storage.local.get({ [VOICE_BOUNDARY_SUPPORT_KEY]: {} });
  return normalizeVoiceBoundarySupport(stored[VOICE_BOUNDARY_SUPPORT_KEY]);
}
async function saveVoiceBoundarySupport(results) {
  if (!globalThis.chrome?.storage?.local) return;
  await chrome.storage.local.set({ [VOICE_BOUNDARY_SUPPORT_KEY]: normalizeVoiceBoundarySupport(results) });
}
function normalizeSettings(value) {
  const raw = value && typeof value === "object" ? value : {};
  return {
    enabled: typeof raw.enabled === "boolean" ? raw.enabled : DEFAULT_SETTINGS.enabled,
    speed: clampNumber2(raw.speed, 0.5, 10, DEFAULT_SETTINGS.speed),
    volume: clampNumber2(raw.volume, 0, 1, DEFAULT_SETTINGS.volume),
    voiceURI: typeof raw.voiceURI === "string" && raw.voiceURI.length > 0 ? raw.voiceURI : null,
    voiceLanguageFilter: normalizeVoiceLanguageFilter(raw.voiceLanguageFilter),
    voiceGenderFilter: normalizeVoiceGenderFilter2(raw.voiceGenderFilter),
    autoVoice: typeof raw.autoVoice === "boolean" ? raw.autoVoice : DEFAULT_SETTINGS.autoVoice,
    ttsEngine: isTtsEngineChoice(raw.ttsEngine) ? raw.ttsEngine : DEFAULT_SETTINGS.ttsEngine,
    customTtsEndpoint: typeof raw.customTtsEndpoint === "string" && raw.customTtsEndpoint.trim().length > 0 ? raw.customTtsEndpoint.trim() : null,
    customTtsTimingMode: isCustomTtsTimingMode(raw.customTtsTimingMode) ? raw.customTtsTimingMode : DEFAULT_SETTINGS.customTtsTimingMode,
    autoplayNext: typeof raw.autoplayNext === "boolean" ? raw.autoplayNext : DEFAULT_SETTINGS.autoplayNext,
    autoplayMode: isAutoplayMode(raw.autoplayMode) ? raw.autoplayMode : DEFAULT_SETTINGS.autoplayMode,
    skipPromotedPosts: typeof raw.skipPromotedPosts === "boolean" ? raw.skipPromotedPosts : DEFAULT_SETTINGS.skipPromotedPosts,
    endOfTweetDing: typeof raw.endOfTweetDing === "boolean" ? raw.endOfTweetDing : DEFAULT_SETTINGS.endOfTweetDing,
    includeQuotes: typeof raw.includeQuotes === "boolean" ? raw.includeQuotes : DEFAULT_SETTINGS.includeQuotes,
    fetchFullQuotes: typeof raw.fetchFullQuotes === "boolean" ? raw.fetchFullQuotes : DEFAULT_SETTINGS.fetchFullQuotes,
    fullQuoteDisplay: isFullQuoteDisplay(raw.fullQuoteDisplay) ? raw.fullQuoteDisplay : DEFAULT_SETTINGS.fullQuoteDisplay,
    includeHyperlinks: typeof raw.includeHyperlinks === "boolean" ? raw.includeHyperlinks : DEFAULT_SETTINGS.includeHyperlinks,
    includeImageAltText: typeof raw.includeImageAltText === "boolean" ? raw.includeImageAltText : DEFAULT_SETTINGS.includeImageAltText,
    includeImageOcr: typeof raw.includeImageOcr === "boolean" ? raw.includeImageOcr : DEFAULT_SETTINGS.includeImageOcr,
    includeLinkPreviews: typeof raw.includeLinkPreviews === "boolean" ? raw.includeLinkPreviews : DEFAULT_SETTINGS.includeLinkPreviews,
    expandShowMore: typeof raw.expandShowMore === "boolean" ? raw.expandShowMore : DEFAULT_SETTINGS.expandShowMore,
    wikiAutoScroll: typeof raw.wikiAutoScroll === "boolean" ? raw.wikiAutoScroll : DEFAULT_SETTINGS.wikiAutoScroll,
    activeTweetHighlight: typeof raw.activeTweetHighlight === "boolean" ? raw.activeTweetHighlight : DEFAULT_SETTINGS.activeTweetHighlight,
    bodyHighlightMode: normalizeBodyHighlightMode(raw.bodyHighlightMode, raw.highlightMode),
    playerPosition: isPlayerPosition(raw.playerPosition) ? raw.playerPosition : DEFAULT_SETTINGS.playerPosition,
    buttonPlacement: isButtonPlacement(raw.buttonPlacement) ? raw.buttonPlacement : DEFAULT_SETTINGS.buttonPlacement,
    useHandles: typeof raw.useHandles === "boolean" ? raw.useHandles : DEFAULT_SETTINGS.useHandles,
    keyNextTweet: normalizeKeybind(raw.keyNextTweet, DEFAULT_SETTINGS.keyNextTweet, "Ctrl+Alt+D"),
    keyPreviousTweet: normalizeKeybind(raw.keyPreviousTweet, DEFAULT_SETTINGS.keyPreviousTweet, "Ctrl+Alt+A"),
    keyNextChunk: normalizeKeybind(raw.keyNextChunk, DEFAULT_SETTINGS.keyNextChunk),
    keyPreviousChunk: normalizeKeybind(raw.keyPreviousChunk, DEFAULT_SETTINGS.keyPreviousChunk),
    keySkipOcr: normalizeKeybind(raw.keySkipOcr, DEFAULT_SETTINGS.keySkipOcr),
    keyPlayPause: normalizeKeybind(raw.keyPlayPause, DEFAULT_SETTINGS.keyPlayPause, "Ctrl+Alt+Space")
  };
}
function clampNumber2(value, min, max, fallback) {
  if (typeof value !== "number" || !Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, value));
}
function isAutoplayMode(value) {
  return value === "visible" || value === "autoscroll";
}
function isTtsEngineChoice(value) {
  return value === "web-speech" || value === "custom-http";
}
function normalizeVoiceLanguageFilter(value) {
  if (typeof value !== "string") return DEFAULT_SETTINGS.voiceLanguageFilter;
  const normalized = value.trim().toLowerCase();
  if (!normalized || normalized === "all") return "all";
  return /^[a-z]{2,3}$/.test(normalized) ? normalized : DEFAULT_SETTINGS.voiceLanguageFilter;
}
function normalizeVoiceGenderFilter2(value) {
  return value === "female" || value === "male" ? value : DEFAULT_SETTINGS.voiceGenderFilter;
}
function isCustomTtsTimingMode(value) {
  return value === "off" || value === "engine";
}
function normalizeBodyHighlightMode(value, legacyValue) {
  if (value === "off" || value === "word" || value === "smooth") return value;
  if (legacyValue === "off") return "off";
  if (legacyValue === "jump") return "word";
  if (legacyValue === "smooth") return "smooth";
  return DEFAULT_SETTINGS.bodyHighlightMode;
}
function isPlayerPosition(value) {
  return value === "top-right" || value === "bottom-right" || value === "top-left" || value === "bottom-left";
}
function isButtonPlacement(value) {
  return value === "auto" || value === "top" || value === "actions";
}
function isFullQuoteDisplay(value) {
  return value === "hidden" || value === "expand" || value === "scroll";
}
function normalizeKeybind(value, fallback, legacyDefault) {
  if (typeof value !== "string") return fallback;
  const trimmed = value.trim();
  if (legacyDefault && normalizeKeybindText(trimmed) === normalizeKeybindText(legacyDefault)) return fallback;
  return trimmed.length > 0 ? trimmed : fallback;
}
function normalizeKeybindText(value) {
  return value.toLowerCase().replace(/\s+/g, "");
}
function normalizeVoiceBoundarySupport(value) {
  if (!value || typeof value !== "object") return {};
  const normalized = {};
  for (const [key, result] of Object.entries(value)) {
    if (result === "supported" || result === "unsupported" || result === "unknown") {
      normalized[key] = result;
    }
  }
  return normalized;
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

// src/features/post-reading/content.ts
var processed = /* @__PURE__ */ new WeakMap();
var settings;
var speech;
var player;
var wikiSpeech;
var wikiPlayer;
var appFrame = null;
var currentTweet = null;
var pendingTweets = /* @__PURE__ */ new Map();
var POST_READING_BUTTON_SLOT = '[data-post-reading-button-slot="true"]';
var RUNTIME_POST_READING_SLOT = '[data-milxdy-tweet-slot="post-reading-action"]';
var RUNTIME_POST_READING_HEADER_SLOT = '[data-milxdy-tweet-slot="post-reading-header-action"]';
var scanScheduled = false;
var userScrolledAt = 0;
var highlightedBodies = /* @__PURE__ */ new Set();
var activeTweets = /* @__PURE__ */ new Set();
var activeReadButtons = /* @__PURE__ */ new Set();
var currentHighlightTargets = [];
var currentOcrSpeechRanges = [];
var activeHighlightTarget = null;
var activeHighlightSegment = null;
var lastBoundaryAt = null;
var lastRelativeIndex = null;
var lastChunkIndex = null;
var calibratedCharsPerSecond = 13;
var activeWordToken = null;
var estimatedHighlightTimer = null;
var estimatedHighlightKey = "";
var estimatedHighlightStartedAt = 0;
var estimatedHighlightPausedAt = null;
var pendingTweetHighlightState = null;
var tweetHighlightFrame = null;
var highlightWorkGeneration = 0;
var resyncHighlightTimer = null;
var deferNextIdleHighlightCleanup = false;
var lastHighlightDiagnosticSignature = "";
var lastHighlightPaintDiagnosticSignature = "";
var lastSmoothAnimationDiagnosticSignature = "";
var lastSmoothSegmentDiagnosticSignature = "";
var lastHighlightTimingDiagnosticSignature = "";
var currentOcrRunAbort = null;
var currentOcrImageAbort = null;
var currentQuoteFetchAbort = null;
var currentFullQuoteBody = null;
var fullQuotePreviews = /* @__PURE__ */ new Set();
var fullQuoteHiddenBodies = /* @__PURE__ */ new Set();
var activeReadRunId = 0;
var wikiCompletionPending = false;
var ocrReadingStatusActive = false;
var booted = false;
var runtimeScheduleScan = () => void 0;
var cancelPendingScan = null;
var recordRuntimeDiagnostic = () => void 0;
var lifecycleSignal = null;
var runtimeScheduler = createFallbackRuntimeScheduler({ idleTimeoutMs: 16 });
var highlightEngine = new TextHighlightEngine({
  onSmoothAnimation: (diagnostic) => {
    recordSmoothAnimationDiagnostic(diagnostic);
  }
});
var highlightTokenEstimateCache = /* @__PURE__ */ new WeakMap();
var SMOOTH_SEGMENT_TEXT_THRESHOLD = 1400;
var SMOOTH_SEGMENT_MAX_CHARS = 720;
var SMOOTH_SEGMENT_MIN_BREAK_CHARS = 280;
var activeWikiDocument = null;
var wikiPlayerSlot = null;
async function boot(context) {
  if (booted) return;
  booted = true;
  lifecycleSignal = context?.signal || null;
  runtimeScheduleScan = context?.scheduleScan || runtimeScheduleScan;
  runtimeScheduler = context?.scheduler || runtimeScheduler;
  recordRuntimeDiagnostic = context?.recordDiagnostic || recordRuntimeDiagnostic;
  const addDisposable = context?.addDisposable || (() => void 0);
  injectStyles2();
  settings = await loadSettings();
  document.documentElement.dataset.milxdyPostReadingButtonPlacement = settings.buttonPlacement;
  speech = new SpeechController(settings);
  player = new MiniPlayer(settings, {
    onPauseResume: () => {
      pauseWikiReader();
      speech.pauseOrResume();
    },
    onStop: () => {
      stopTweetReaderFromUi();
    },
    onNext: () => nextTweetOrQuotingText(),
    onPrevious: () => playAdjacent(-1),
    onNextChunk: () => nextChunkAndResyncHighlight(),
    onPreviousChunk: () => previousChunkAndResyncHighlight(),
    onSkipOcr: () => skipOcrLoadingOrActiveSpeech(),
    onSettingsChange: (next) => {
      settings = next;
      speech.applySettings(next);
      wikiSpeech.applySettings(next);
      player.updateSettings(next);
      wikiPlayer.updateSettings(next);
      void saveSettings(next);
    },
    onBoundarySupportChange: (results) => {
      void saveVoiceBoundarySupport(results);
    },
    getVoices: () => speech.getVoices(),
    getPreferredVoice: () => speech.getPreferredVoice(),
    probeBoundarySupport: (voice, signal) => speech.probeBoundarySupport(voice, signal)
  });
  wikiSpeech = new SpeechController(settings);
  wikiPlayer = new MiniPlayer(settings, {
    onPauseResume: () => {
      pauseTweetReader();
      wikiSpeech.pauseOrResume();
    },
    onStop: () => {
      wikiSpeech.stop();
      clearWikiDocumentSession();
    },
    onNext: () => {
      void jumpWikiParagraph(1, wikiSpeech);
    },
    onPrevious: () => {
      void jumpWikiParagraph(-1, wikiSpeech);
    },
    onNextChunk: () => nextChunkAndResyncHighlight(wikiSpeech),
    onPreviousChunk: () => previousChunkAndResyncHighlight(wikiSpeech),
    onSkipOcr: () => void 0,
    onSettingsChange: (next) => {
      settings = next;
      speech.applySettings(next);
      wikiSpeech.applySettings(next);
      player.updateSettings(next);
      wikiPlayer.updateSettings(next);
      void saveSettings(next);
    },
    onBoundarySupportChange: (results) => {
      void saveVoiceBoundarySupport(results);
    },
    getVoices: () => wikiSpeech.getVoices(),
    getPreferredVoice: () => wikiSpeech.getPreferredVoice(),
    probeBoundarySupport: (voice, signal) => wikiSpeech.probeBoundarySupport(voice, signal)
  });
  appFrame = createOverlayAppFrame({
    id: "post-reading",
    label: "Post-reading",
    icon: postReadingDockIcon,
    title: "Post-reading controls",
    isOpen: () => player.isVisible(),
    onOpen: () => {
      player.show();
      updateDockState();
    },
    onClose: () => {
      player.close();
      updateDockState();
    },
    onSideChange: () => player.applyFrameLayout()
  });
  player.setAppFrame(appFrame);
  void loadVoiceBoundarySupport().then((results) => {
    if (lifecycleActive()) {
      player.setBoundarySupport(results);
      wikiPlayer.setBoundarySupport(results);
    }
  });
  addDisposable(speech.subscribe((state) => {
    player.updateState(state);
    scheduleTweetHighlight(state);
    updateDockState();
  }));
  addDisposable(wikiSpeech.subscribe((state) => {
    wikiPlayer.updateState(state);
    updateWikiDocumentHighlight(state);
  }));
  speech.onComplete(() => {
    if (!lifecycleActive()) return;
    if (settings.endOfTweetDing) void playEndDing(settings.volume);
    if (settings.autoplayNext) {
      runtimeScheduler.timeout(() => {
        if (lifecycleActive()) playAdjacent(1);
      }, 150);
    }
  });
  wikiSpeech.onComplete(() => {
    if (!lifecycleActive()) return;
    if (settings.endOfTweetDing) void playEndDing(settings.volume);
    if (wikiCompletionPending) {
      wikiCompletionPending = false;
    }
  });
  addDisposable(() => speech.onComplete(null));
  addDisposable(() => wikiSpeech.onComplete(null));
  if ("speechSynthesis" in window) {
    window.speechSynthesis.onvoiceschanged = () => {
      player.refreshVoices();
      wikiPlayer.refreshVoices();
    };
    addDisposable(() => {
      window.speechSynthesis.onvoiceschanged = null;
    });
  }
  addDisposable(observeSettings((next) => {
    const placementChanged = settings.buttonPlacement !== next.buttonPlacement;
    clearBodyHighlight();
    settings = next;
    document.documentElement.dataset.milxdyPostReadingButtonPlacement = settings.buttonPlacement;
    speech.applySettings(next);
    wikiSpeech.applySettings(next);
    player.updateSettings(next);
    wikiPlayer.updateSettings(next);
    if (placementChanged) removeReadButtons();
    runtimeScheduleScan();
  }));
  const scrollListener = () => {
    userScrolledAt = Date.now();
  };
  window.addEventListener("scroll", scrollListener, { passive: true });
  addDisposable(() => window.removeEventListener("scroll", scrollListener));
  window.addEventListener("keydown", handleKeydown, true);
  addDisposable(() => window.removeEventListener("keydown", handleKeydown, true));
  const readDocumentListener = (event) => {
    const detail = event.detail;
    if (isWikiReadableDocument(detail)) playReadableDocument(detail);
  };
  const stopWikiDocumentListener = () => {
    if (!activeWikiDocument) return;
    wikiSpeech.stop();
    clearWikiDocumentSession();
  };
  document.addEventListener("post-reading:read-document", readDocumentListener);
  document.addEventListener("post-reading:stop-wiki-document", stopWikiDocumentListener);
  addDisposable(() => {
    document.removeEventListener("post-reading:read-document", readDocumentListener);
    document.removeEventListener("post-reading:stop-wiki-document", stopWikiDocumentListener);
  });
  runtimeScheduleScan();
}
function onSurface(surface) {
  if (!lifecycleActive() || surface.kind !== "tweet" && surface.kind !== "xArticle") return;
  const policy = postReadingPerformancePolicy();
  if (pendingTweets.size >= policy.maxPendingTweets && !pendingTweets.has(surface.element)) return;
  pendingTweets.set(surface.element, { kind: surface.kind, actionRow: surface.actionRow, textContainers: surface.textContainers });
  scheduleScan();
}
function disable() {
  if (settings) settings = { ...settings, enabled: false };
  cancelOcr();
  clearWikiDocumentSession();
  clearFullQuotePreview();
  clearBodyHighlight();
  clearActiveTweets();
  speech?.stop();
  wikiSpeech?.stop();
  player?.close();
  wikiPlayer?.close();
  removeReadButtons();
}
function open() {
  player?.show();
  updateDockState();
}
function close() {
  player?.close();
  updateDockState();
}
function dispose() {
  disable();
  cancelPendingScan?.();
  cancelPendingScan = null;
  pendingTweets.clear();
  appFrame?.remove();
  appFrame = null;
  recordRuntimeDiagnostic = () => void 0;
  lifecycleSignal = null;
  booted = false;
}
function lifecycleActive() {
  return booted && settings?.enabled !== false && lifecycleSignal?.aborted !== true;
}
function postReadingDockIcon() {
  const root = document.documentElement;
  const dark = root.dataset.milxdyXTheme === "dark" || root.dataset.milxdyXTheme === "dim" || root.dataset.milxdySettingsTheme === "dark" || root.dataset.milxdyXTheme !== "light" && root.dataset.milxdySettingsTheme !== "light" && (root.style.colorScheme === "dark" || window.matchMedia?.("(prefers-color-scheme: dark)").matches === true);
  return chrome.runtime.getURL(dark ? "post-reading/post-reading-logo-outline.png" : "post-reading/post-reading-logo.png");
}
function updateDockState() {
  if (!appFrame || !player || !speech) return;
  const state = speech.getState();
  const status = state.status === "speaking" ? "Speaking" : state.status === "paused" ? "Paused" : state.status === "error" ? "Error" : "Ready";
  appFrame.updateDock({
    active: player.isVisible(),
    badgeText: state.status === "speaking" ? "ON" : state.status === "paused" ? "II" : state.status === "error" ? "!" : "",
    title: state.title ? `Post-reading: ${status} - ${state.title}` : `Post-reading: ${status}`
  });
}
function scheduleScan() {
  if (!lifecycleActive() || scanScheduled || cancelPendingScan) return;
  scanScheduled = true;
  cancelPendingScan = runtimeScheduler.idle(() => {
    cancelPendingScan = null;
    scanScheduled = false;
    if (!lifecycleActive()) return;
    processTweets();
  }, { timeout: 700 });
}
function processTweets() {
  if (!lifecycleActive()) return;
  const policy = postReadingPerformancePolicy();
  const tweets = Array.from(pendingTweets.entries()).slice(0, policy.batchSize);
  for (const [tweet] of tweets) pendingTweets.delete(tweet);
  for (const [tweet, surface] of tweets) {
    if (!lifecycleActive() || !tweet.isConnected) continue;
    const startedAt = performance.now();
    processTweet(tweet, surface.kind, surface.actionRow, policy, surface.textContainers);
    recordFeatureTiming("post-reading", "processTweet", startedAt);
  }
  if (pendingTweets.size > 0) scheduleScan();
}
function removeReadButtons() {
  for (const button of Array.from(document.querySelectorAll(POST_READING_BUTTON))) {
    button.remove();
  }
  for (const slot of Array.from(document.querySelectorAll(POST_READING_BUTTON_SLOT))) {
    if (slot.dataset.milxdyTweetSlot) continue;
    slot.remove();
  }
  activeReadButtons.clear();
}
function processTweet(tweet, kind = "tweet", surfaceActionRow = null, policy = postReadingPerformancePolicy(), surfaceTextContainers = []) {
  const textContainers = surfaceTextContainers.length > 0 && surfaceTextContainers.every((container) => container.isConnected) ? surfaceTextContainers : kind === "xArticle" ? getArticleBodies(tweet) : Array.from(tweet.querySelectorAll(TWEET_TEXT)).filter((container) => !container.closest(QUOTE_TWEET));
  const signature = textContainers.map((container) => container.textContent || "").join("\n").trim();
  if (!signature) return;
  const existingButton = tweet.querySelector(POST_READING_BUTTON);
  const footer = kind === "tweet" ? surfaceActionRow || findLikelyActionRow(tweet) : null;
  const anchor = findButtonAnchor(tweet, footer);
  if (processed.get(tweet) === signature && existingButton) {
    placeReadButton(tweet, existingButton, anchor, footer, kind);
    return;
  }
  if (!existingButton && signature.length > policy.maxTextCharsForButton) {
    processed.set(tweet, signature);
    recordRuntimeDiagnostic("buttonSkipped", {
      reason: "performanceTextCap",
      mode: currentPerformanceMode(),
      textLength: signature.length,
      updatedAt: Date.now()
    });
    return;
  }
  processed.set(tweet, signature);
  const button = existingButton || createReadButton(tweet);
  placeReadButton(tweet, button, anchor, footer, kind);
}
function placeReadButton(tweet, button, anchor, footer, kind = "tweet") {
  if (kind === "xArticle") {
    placeArticleReadButton(tweet, button);
    return;
  }
  if (settings.buttonPlacement === "actions") {
    insertActionOverlayButton(button, anchor, footer);
    return;
  }
  if (insertHeaderSlotButton(tweet, button)) return;
  if (anchor?.parentElement && button.parentElement !== anchor.parentElement) {
    const previousSlot = button.closest(POST_READING_BUTTON_SLOT);
    anchor.parentElement.insertBefore(button, anchor.nextSibling);
    removeEmptyAdHocButtonSlot(previousSlot);
  } else if (anchor?.parentElement && button.previousSibling !== anchor) {
    const previousSlot = button.closest(POST_READING_BUTTON_SLOT);
    anchor.parentElement.insertBefore(button, anchor.nextSibling);
    removeEmptyAdHocButtonSlot(previousSlot);
  }
}
function removeEmptyAdHocButtonSlot(slot) {
  if (!slot || slot.dataset.milxdyTweetSlot || slot.childElementCount > 0) return;
  slot.remove();
}
function currentPerformanceMode() {
  return document.documentElement.dataset.milxdyPerformanceMode || "balanced";
}
function postReadingPerformancePolicy() {
  const mode = currentPerformanceMode();
  if (mode === "fast") {
    return { batchSize: 2, maxPendingTweets: 16, maxTextCharsForButton: 900, maxHighlightChars: 700, maxHighlightTokens: 96 };
  }
  if (mode === "balanced") {
    return { batchSize: 4, maxPendingTweets: 36, maxTextCharsForButton: 1800, maxHighlightChars: 6e3, maxHighlightTokens: 800 };
  }
  if (mode === "developer") {
    return { batchSize: 16, maxPendingTweets: 160, maxTextCharsForButton: Number.POSITIVE_INFINITY, maxHighlightChars: Number.POSITIVE_INFINITY, maxHighlightTokens: Number.POSITIVE_INFINITY };
  }
  return { batchSize: 8, maxPendingTweets: 96, maxTextCharsForButton: Number.POSITIVE_INFINITY, maxHighlightChars: 9e3, maxHighlightTokens: 1200 };
}
function placeArticleReadButton(article, button) {
  const existingSlot = article.querySelector(POST_READING_BUTTON_SLOT);
  const slot = existingSlot || document.createElement("span");
  slot.dataset.postReadingButtonSlot = "true";
  slot.className = "post-reading-button-slot post-reading-button-slot--header";
  slot.removeAttribute("aria-hidden");
  if (button.parentElement !== slot) slot.append(button);
  if (!existingSlot) {
    const anchor = article.querySelector('h1, [role="heading"], [data-testid*="article" i], [data-testid*="Article" i]') || article.firstElementChild;
    if (anchor?.parentElement) anchor.parentElement.insertBefore(slot, anchor.nextSibling);
    else article.prepend(slot);
  }
}
function createReadButton(tweet) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "post-reading-button";
  button.dataset.postReadingButton = "true";
  button.setAttribute("aria-label", "Read aloud");
  button.title = "Read aloud";
  button.innerHTML = icon("speaker");
  button.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    player?.show();
    playTweet(tweet);
  });
  return button;
}
function insertActionOverlayButton(button, anchor, footer) {
  const runtimeSlot = footer?.querySelector(RUNTIME_POST_READING_SLOT) || anchor?.parentElement?.querySelector(RUNTIME_POST_READING_SLOT) || null;
  if (runtimeSlot) {
    const previousSlot = button.closest(POST_READING_BUTTON_SLOT);
    if (button.parentElement !== runtimeSlot || runtimeSlot.childElementCount !== 1) {
      runtimeSlot.replaceChildren(button);
    }
    removeEmptyAdHocButtonSlot(previousSlot);
    runtimeSlot.removeAttribute("aria-hidden");
    return;
  }
  const existingSlot = button.closest(POST_READING_BUTTON_SLOT);
  if (existingSlot && !existingSlot.dataset.milxdyTweetSlot) {
    if (anchor?.parentElement && (existingSlot.parentElement !== anchor.parentElement || existingSlot.previousSibling !== anchor)) {
      anchor.parentElement.insertBefore(existingSlot, anchor.nextSibling);
    } else if (!existingSlot.parentElement) {
      footer?.append(existingSlot);
    }
    return;
  }
  const slot = document.createElement("span");
  slot.dataset.postReadingButtonSlot = "true";
  slot.className = "post-reading-button-slot";
  if (button.parentElement !== slot) slot.append(button);
  if (anchor?.parentElement) {
    anchor.parentElement.insertBefore(slot, anchor.nextSibling);
    return;
  }
  footer?.append(slot);
}
function insertHeaderSlotButton(tweet, button) {
  const runtimeSlot = tweet.querySelector(RUNTIME_POST_READING_HEADER_SLOT);
  if (!runtimeSlot) return false;
  const previousSlot = button.closest(POST_READING_BUTTON_SLOT);
  if (button.parentElement !== runtimeSlot || runtimeSlot.childElementCount !== 1) {
    runtimeSlot.replaceChildren(button);
  }
  removeEmptyAdHocButtonSlot(previousSlot);
  runtimeSlot.removeAttribute("aria-hidden");
  markHeaderControlHost(runtimeSlot);
  return true;
}
function markHeaderControlHost(slot) {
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
async function playTweet(tweet) {
  if (!lifecycleActive()) return;
  pauseWikiReader();
  clearBodyHighlight();
  clearFullQuotePreview();
  resetBoundaryCalibration();
  cancelOcr();
  const readRunId = ++activeReadRunId;
  if (settings.expandShowMore) await expandTweetText(tweet);
  if (!lifecycleActive() || readRunId !== activeReadRunId) return;
  const readable = extractReadablePost(tweet, settings);
  if (!readable) return;
  currentTweet = tweet;
  markActiveButton(tweet);
  await enrichFullQuote(readable);
  if (!lifecycleActive() || readRunId !== activeReadRunId) return;
  readable.imageTexts = await extractOcrTexts(tweet);
  if (!lifecycleActive() || readRunId !== activeReadRunId) return;
  const text = formatReadablePost(readable, settings);
  currentHighlightTargets = findHighlightTargets(tweet, text, readable);
  currentOcrSpeechRanges = findOcrSpeechRanges(text, readable.imageTexts);
  speech.speak(text, readable.authorDisplayName);
  scheduleInitialTweetHighlight(text, readRunId);
  tweet.scrollIntoView({ block: "nearest", inline: "nearest" });
}
function scheduleInitialTweetHighlight(text, readRunId) {
  window.requestAnimationFrame(() => {
    if (!lifecycleActive() || readRunId !== activeReadRunId) return;
    try {
      prepareInitialTweetHighlight(text, readRunId);
    } catch (error) {
      console.warn("Post-reading initial highlight failed", error);
      recordRuntimeDiagnostic("highlightPaint", {
        reason: "initial-highlight-error",
        error: error instanceof Error ? error.message : String(error),
        updatedAt: Date.now()
      });
    }
  });
}
function prepareInitialTweetHighlight(text, readRunId) {
  if (!currentTweet || settings.bodyHighlightMode === "off" || currentHighlightTargets.length === 0) return;
  if (!lifecycleActive() || readRunId !== activeReadRunId) return;
  const firstTarget = currentHighlightTargets[0];
  updateTweetHighlight({
    status: "paused",
    text,
    chunkIndex: 0,
    chunkCount: 1,
    chunkStart: firstTarget.start,
    charIndex: firstTarget.start,
    charLength: null,
    boundaryElapsedTime: null,
    hasSyncedBoundaries: true
  });
}
function playReadableDocument(target) {
  if (!lifecycleActive() || target.source !== "wiki") return;
  const text = target.text.trim();
  if (!text) return;
  activeReadRunId += 1;
  cancelOcr();
  pauseTweetReader();
  activeWikiDocument = { ...target, text };
  attachPlayerToWikiSlot();
  wikiSpeech.speak(text, target.title || "Remilia Wiki");
  wikiPlayer.show();
  dispatchWikiReaderState(true);
}
function skipOcrLoadingOrActiveSpeech() {
  if (currentOcrImageAbort) {
    currentOcrImageAbort.abort();
    return;
  }
  if (currentOcrRunAbort) {
    currentOcrRunAbort.abort();
    return;
  }
  if (skipActiveOcrSpeechRange()) return;
}
function stopTweetReaderFromUi() {
  cancelPendingHighlightWork();
  deferNextIdleHighlightCleanup = true;
  cancelOcr();
  clearFullQuotePreview();
  speech.stop();
}
function pauseTweetReader() {
  if (speech?.getState().status === "speaking") speech.pauseOrResume();
}
function pauseWikiReader() {
  if (wikiSpeech?.getState().status === "speaking") wikiSpeech.pauseOrResume();
}
function nextChunkAndResyncHighlight(controller = speech) {
  if (!lifecycleActive()) return;
  controller.nextChunk();
  resyncHighlightAfterSpeechJump(controller);
}
function previousChunkAndResyncHighlight(controller = speech) {
  if (!lifecycleActive()) return;
  controller.previousChunk();
  resyncHighlightAfterSpeechJump(controller);
}
function jumpWikiParagraph(direction, controller = wikiSpeech) {
  if (!activeWikiDocument) return false;
  const state = controller.getState();
  if (state.status !== "speaking" && state.status !== "paused") return false;
  const currentIndex = state.charIndex ?? state.chunkStart ?? 0;
  const target = direction === 1 ? nextParagraphStart(activeWikiDocument.text, currentIndex) : previousParagraphStart(activeWikiDocument.text, currentIndex);
  if (target === null || target === currentIndex) return false;
  controller.jumpToCharIndex(target);
  resyncHighlightAfterSpeechJump(controller);
  return true;
}
function nextParagraphStart(text, currentIndex) {
  const from = Math.min(text.length, Math.max(0, currentIndex + 1));
  const match = /\n{2,}\s*/g;
  match.lastIndex = from;
  const next = match.exec(text);
  return next ? Math.min(text.length, next.index + next[0].length) : null;
}
function previousParagraphStart(text, currentIndex) {
  const before = text.slice(0, Math.max(0, currentIndex - 1));
  let previous = null;
  const matcher = /\n{2,}\s*/g;
  let match;
  while (match = matcher.exec(before)) previous = match;
  return previous ? previous.index + previous[0].length : 0;
}
function resyncHighlightAfterSpeechJump(controller = speech) {
  cancelPendingHighlightWork();
  activeHighlightTarget = null;
  lastChunkIndex = null;
  lastBoundaryAt = null;
  lastRelativeIndex = null;
  const generation = highlightWorkGeneration;
  resyncHighlightTimer = window.setTimeout(() => {
    resyncHighlightTimer = null;
    if (!lifecycleActive()) return;
    if (generation !== highlightWorkGeneration) return;
    const state = controller.getState();
    if (state.status === "idle" || state.status === "error") return;
    if (controller === wikiSpeech) updateWikiDocumentHighlight(state);
    else updateTweetHighlight(state);
  }, 32);
}
function skipActiveOcrSpeechRange() {
  const state = speech.getState();
  const currentIndex = state.charIndex ?? state.chunkStart;
  if (currentIndex === null || currentOcrSpeechRanges.length === 0) return false;
  const activeIndex = currentOcrSpeechRanges.findIndex((range) => currentIndex >= range.start && currentIndex < range.end);
  if (activeIndex < 0) return false;
  const activeRange = currentOcrSpeechRanges[activeIndex];
  const main = currentHighlightTargets.find((target2) => target2.kind === "main" && target2.start >= activeRange.end);
  const target = main?.start ?? activeRange.end + 1;
  speech.jumpToCharIndex(target);
  resyncHighlightAfterSpeechJump();
  currentTweet?.scrollIntoView({ block: "nearest", inline: "nearest" });
  return true;
}
function updateOcrSkipAvailability(currentIndex) {
  if (currentOcrRunAbort || currentOcrImageAbort) {
    player?.setOcrSkipAvailable(true);
    return;
  }
  const activeRange = currentIndex === null ? null : currentOcrSpeechRanges.find((range) => currentIndex >= range.start && currentIndex < range.end) || null;
  if (activeRange) {
    ocrReadingStatusActive = true;
    player?.updateOcrStatus({
      imageIndex: activeRange.imageIndex,
      imageCount: activeRange.imageCount,
      status: "Reading image OCR text",
      progress: null
    });
    player?.setOcrSkipAvailable(true);
  } else if (ocrReadingStatusActive && !currentOcrRunAbort && !currentOcrImageAbort) {
    ocrReadingStatusActive = false;
    player?.updateOcrStatus(null);
  } else {
    player?.setOcrSkipAvailable(false);
  }
}
function cancelOcr() {
  activeReadRunId += 1;
  currentQuoteFetchAbort?.abort();
  currentOcrImageAbort?.abort();
  currentOcrRunAbort?.abort();
  currentQuoteFetchAbort = null;
  currentOcrImageAbort = null;
  currentOcrRunAbort = null;
  player?.updateOcrStatus(null);
  player?.setOcrSkipAvailable(false);
  ocrReadingStatusActive = false;
}
async function enrichFullQuote(readable) {
  const shouldFetchFullQuote = settings.fetchFullQuotes || settings.fullQuoteDisplay !== "hidden";
  if (!shouldFetchFullQuote) return;
  let previewText = readable.quote?.text || "";
  if (readable.quote?.text) {
    renderFullQuotePreview(readable.quote.text, "Quoted post preview - preparing full fetch");
    recordFullQuoteDiagnostic("preview", {
      status: "fallback",
      textLength: readable.quote.text.length,
      reason: "initial-preview"
    });
  }
  if (!readable.quote) return;
  if (!readable.quote.url && !readable.url) {
    showTransientOcrStatus("No quoted post link found");
    recordFullQuoteDiagnostic("missing-url", { status: "fallback" });
    return;
  }
  const abort = new AbortController();
  currentQuoteFetchAbort = abort;
  const removeLifecycleAbort = abortOnLifecycleSignal(abort);
  let keepTransientStatus = false;
  player.updateOcrStatus({ imageIndex: 0, imageCount: 1, status: quoteFetchStatus(readable.quote.url || readable.url || ""), progress: 0.2 });
  try {
    const embeddedQuote = readable.url ? await fetchEmbeddedQuote(readable.url, abort.signal) : null;
    if (!lifecycleActive() || abort.signal.aborted) return;
    if (embeddedQuote?.text && !looksLikeCurrentPostText(embeddedQuote.text, readable.text)) {
      readable.quote.authorDisplayName = embeddedQuote.authorDisplayName;
      readable.quote.text = embeddedQuote.text;
      readable.quote.url = embeddedQuote.url;
      previewText = embeddedQuote.text;
      renderFullQuotePreview(embeddedQuote.text, embeddedQuote.truncated ? "Quoted post preview" : "Full quoted post");
      keepTransientStatus = true;
      showTransientOcrStatus(embeddedQuote.truncated ? "Fetched quoted post preview" : "Fetched full quoted post");
      recordFullQuoteDiagnostic("embedded", {
        status: embeddedQuote.truncated ? "preview" : "ok",
        textLength: embeddedQuote.text.length,
        url: embeddedQuote.url,
        truncated: embeddedQuote.truncated
      });
    }
    const directQuoteUrl = readable.quote.url;
    if (!directQuoteUrl) {
      keepTransientStatus = true;
      const urlSummary = getLastEmbeddedQuoteDiagnostic() || (readable.url ? "quote url missing" : "tweet url missing");
      showTransientOcrStatus("Using quoted post preview");
      if (previewText || readable.quote.text) renderFullQuotePreview(previewText || readable.quote.text, "Quoted post preview");
      console.info("Post-reading full quote fallback", { reason: urlSummary });
      recordFullQuoteDiagnostic("direct", {
        status: "fallback",
        used: false,
        reason: urlSummary.replace(/\s+/g, "-"),
        mainUrl: readable.url,
        quoteTextLength: readable.quote.text.length
      });
    }
    const shouldFetchDirectQuote = Boolean(
      directQuoteUrl && (settings.fetchFullQuotes || settings.fullQuoteDisplay !== "hidden" || !embeddedQuote?.text || embeddedQuote.truncated)
    );
    if (shouldFetchDirectQuote && directQuoteUrl) {
      const result = await fetchFullQuote(directQuoteUrl, abort.signal);
      if (!lifecycleActive() || abort.signal.aborted) return;
      const directText = result.text;
      if (directText && isBetterQuoteText(directText, previewText || readable.quote.text) && !looksLikeCurrentPostText(directText, readable.text)) {
        readable.quote.text = directText;
        renderFullQuotePreview(directText, "Full quoted post");
        keepTransientStatus = true;
        showTransientOcrStatus("Fetched full quoted post");
        recordFullQuoteDiagnostic("direct", {
          status: result.status,
          used: true,
          textLength: directText.length,
          previousLength: previewText.length,
          url: directQuoteUrl
        });
      } else if (directText && looksLikeCurrentPostText(directText, readable.text)) {
        keepTransientStatus = true;
        showTransientOcrStatus("Quoted post link matched current post");
        recordFullQuoteDiagnostic("direct", {
          status: "fallback",
          used: false,
          reason: "matched-current-post",
          textLength: directText.length,
          url: directQuoteUrl
        });
      } else if (directText) {
        keepTransientStatus = true;
        const summary = summarizeFullQuoteFetch(result);
        showTransientOcrStatus(embeddedQuote?.truncated || !embeddedQuote?.text ? "Using quoted post preview" : "Using fetched quoted post text");
        renderFullQuotePreview(previewText || readable.quote.text, "Quoted post preview");
        console.info("Post-reading full quote fallback", { reason: summary || "not-better-than-preview", attempts: result.attempts || [] });
        recordFullQuoteDiagnostic("direct", {
          status: "fallback",
          used: false,
          reason: "not-better-than-preview",
          textLength: directText.length,
          previousLength: previewText.length,
          url: directQuoteUrl
        });
      } else {
        keepTransientStatus = true;
        const summary = summarizeFullQuoteFetch(result);
        showTransientOcrStatus(previewText ? "Using quoted post preview" : fullQuoteStatusText(result.status));
        if (previewText || readable.quote.text) renderFullQuotePreview(previewText || readable.quote.text, "Quoted post preview");
        console.info("Post-reading full quote fallback", { reason: summary || result.status, attempts: result.attempts || [] });
        recordFullQuoteDiagnostic("direct", {
          status: result.status,
          used: false,
          reason: "no-direct-text",
          previousLength: previewText.length,
          url: directQuoteUrl
        });
      }
    } else if (directQuoteUrl) {
      keepTransientStatus = true;
      const reason = settings.fullQuoteDisplay === "hidden" && !settings.fetchFullQuotes ? "disabled" : "skipped";
      showTransientOcrStatus(reason === "disabled" ? "Full quote fetch disabled" : "Using quoted post preview");
      if (previewText || readable.quote.text) renderFullQuotePreview(previewText || readable.quote.text, "Quoted post preview");
      console.info("Post-reading full quote fallback", { reason: `direct-fetch-${reason}` });
      recordFullQuoteDiagnostic("direct", {
        status: "fallback",
        used: false,
        reason: `direct-fetch-${reason}`,
        url: directQuoteUrl,
        displayMode: settings.fullQuoteDisplay,
        fetchFullQuotes: settings.fetchFullQuotes
      });
    } else if (readable.url && !embeddedQuote?.text) {
      keepTransientStatus = true;
      showTransientOcrStatus("Quoted post text unavailable");
      recordFullQuoteDiagnostic("embedded", {
        status: "fallback",
        reason: "no-embedded-text",
        url: readable.url
      });
    }
  } catch (error) {
    if (!(error instanceof DOMException && error.name === "AbortError")) {
      console.warn("Post-reading quoted post fetch failed", error);
      keepTransientStatus = true;
      showTransientOcrStatus("Quoted post fetch failed");
      recordFullQuoteDiagnostic("error", {
        status: "error",
        reason: error instanceof Error ? error.message : String(error)
      });
    }
  } finally {
    removeLifecycleAbort();
    if (currentQuoteFetchAbort === abort) {
      currentQuoteFetchAbort = null;
      if (!keepTransientStatus && lifecycleActive()) player.updateOcrStatus(null);
    }
  }
}
function isBetterQuoteText(candidate, previous) {
  const next = candidate.trim();
  const current = previous.trim();
  if (!next) return false;
  if (!current) return true;
  if (next === current) return false;
  const normalizedNext = comparableText(next);
  const normalizedCurrent = comparableText(current);
  if (normalizedNext === normalizedCurrent) return false;
  if (normalizedNext.length > normalizedCurrent.length + 24) return true;
  if (looksTruncatedPreview(current) && normalizedNext.length > normalizedCurrent.length) return true;
  return false;
}
function summarizeFullQuoteFetch(result) {
  const attempts = result.attempts || [];
  const graphQl = attempts.find((attempt) => attempt.source === "graphql");
  if (graphQl && graphQl.status !== "ok") {
    return `graphql ${graphQl.reason || graphQl.status}`;
  }
  const ok = attempts.find((attempt) => attempt.status === "ok");
  if (ok) return `${ok.source} ${ok.textLength || 0} chars`;
  const failed = attempts.find((attempt) => attempt.status === "error" || attempt.status === "http-error" || attempt.status === "unavailable");
  if (failed) return `${failed.source} ${failed.reason || failed.status}`;
  return result.status === "no-text" ? "no full text found" : result.status;
}
function looksTruncatedPreview(value) {
  return /(\.\.\.|\u2026)$/.test(value.trim()) || /\shttps?:\/\/t\.co\/\S*$/i.test(value.trim());
}
function recordFullQuoteDiagnostic(stage, details) {
  recordRuntimeDiagnostic("fullQuote", {
    stage,
    ...details,
    displayMode: settings.fullQuoteDisplay,
    fetchFullQuotes: settings.fetchFullQuotes,
    updatedAt: Date.now()
  });
}
function abortOnLifecycleSignal(controller) {
  const signal = lifecycleSignal;
  if (!signal) return () => void 0;
  const abort = () => controller.abort();
  if (signal.aborted) {
    abort();
    return () => void 0;
  }
  signal.addEventListener("abort", abort, { once: true });
  return () => signal.removeEventListener("abort", abort);
}
function fullQuoteStatusText(status) {
  if (status === "http-error") return "Quoted post fetch failed";
  if (status === "no-text") return "Quoted post text unavailable";
  if (status === "bad-url") return "Quoted post link unavailable";
  return "Full quoted post unavailable";
}
function quoteFetchStatus(url) {
  const id = url.match(/\/status\/(\d+)/)?.[1];
  return id ? `Fetching quoted post ${id}` : "Fetching quoted post";
}
function looksLikeCurrentPostText(fetchedText, currentText) {
  const fetched = comparableText(fetchedText);
  const current = comparableText(currentText);
  if (!fetched || !current) return false;
  if (fetched === current) return true;
  if (current.length >= 32 && fetched.includes(current)) return true;
  if (fetched.length >= 32 && current.includes(fetched)) return true;
  return false;
}
function comparableText(value) {
  return value.toLowerCase().replace(/https?:\/\/\S+/g, "").replace(/\s+/g, " ").trim();
}
function renderFullQuotePreview(fullText, labelText) {
  if (!currentTweet || settings.fullQuoteDisplay === "hidden") return;
  clearFullQuotePreview();
  const quoteBody = getVisibleQuoteTweetBody(currentTweet);
  const quoteCard = findQuoteCard(currentTweet, quoteBody);
  if (!quoteCard) return;
  const preview = document.createElement("div");
  preview.className = "post-reading-full-quote";
  preview.dataset.postReadingFullQuote = "true";
  preview.dataset.mode = settings.fullQuoteDisplay;
  const label = document.createElement("div");
  label.className = "post-reading-full-quote-label";
  label.textContent = labelText;
  const body = document.createElement("div");
  body.className = "post-reading-full-quote-body";
  body.dataset.postReadingFullQuoteBody = "true";
  renderFormattedFullQuoteText(body, fullText);
  requestWikiHyperlinks(body);
  preview.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
  });
  preview.append(label, body);
  if (settings.fullQuoteDisplay === "scroll") {
    if (quoteBody) {
      quoteBody.setAttribute("data-post-reading-preview-hidden", "true");
      fullQuoteHiddenBodies.add(quoteBody);
    }
  }
  quoteCard.append(preview);
  fullQuotePreviews.add(preview);
  currentFullQuoteBody = body;
}
function requestWikiHyperlinks(container) {
  document.dispatchEvent(new CustomEvent("remilia-wiki-hyperlink:process-container", {
    detail: { container }
  }));
}
function renderFormattedFullQuoteText(container, text) {
  container.replaceChildren();
  const blocks = text.split(/\n{2,}/).map((block) => block.trim()).filter(Boolean);
  if (blocks.length === 0) {
    container.textContent = text;
    return;
  }
  for (const [blockIndex, block] of blocks.entries()) {
    const lines = block.split("\n").map((line) => line.trim()).filter(Boolean);
    if (lines.length > 1 && lines.every((line) => isBulletLine(line))) {
      const list = document.createElement("ul");
      list.className = "post-reading-full-quote-list";
      for (const [lineIndex, line] of lines.entries()) {
        const item = document.createElement("li");
        item.textContent = line;
        list.append(item);
        if (lineIndex < lines.length - 1) list.append(document.createTextNode("\n"));
      }
      container.append(list);
      if (blockIndex < blocks.length - 1) container.append(document.createTextNode("\n\n"));
      continue;
    }
    for (const [index, line] of lines.entries()) {
      const paragraph = document.createElement("p");
      paragraph.className = "post-reading-full-quote-paragraph";
      paragraph.textContent = line;
      container.append(paragraph);
      if (index < lines.length - 1) container.append(document.createTextNode("\n"));
      if (index < lines.length - 1) paragraph.dataset.tight = "true";
    }
    if (blockIndex < blocks.length - 1) container.append(document.createTextNode("\n\n"));
  }
}
function isBulletLine(line) {
  return /^[\-*•]\s+/.test(line);
}
function findQuoteCard(tweet, quoteBody) {
  return quoteBody?.closest(QUOTE_TWEET) || quoteBody?.closest('a[href*="/status/"], div[role="link"]') || Array.from(tweet.querySelectorAll('a[href*="/status/"], div[role="link"]')).find((element) => {
    if (element.closest('[data-testid="User-Name"]')) return false;
    return Boolean(element.querySelector(TWEET_TEXT));
  }) || quoteBody?.parentElement || null;
}
function clearFullQuotePreview() {
  for (const element of Array.from(fullQuotePreviews)) {
    element.remove();
    fullQuotePreviews.delete(element);
  }
  for (const element of Array.from(fullQuoteHiddenBodies)) {
    element.removeAttribute("data-post-reading-preview-hidden");
    fullQuoteHiddenBodies.delete(element);
  }
  currentFullQuoteBody = null;
}
async function extractOcrTexts(tweet) {
  if (!lifecycleActive()) return [];
  if (!settings.includeImageOcr) return [];
  const runAbort = new AbortController();
  currentOcrRunAbort = runAbort;
  const removeLifecycleAbort = abortOnLifecycleSignal(runAbort);
  player.updateOcrStatus({ imageIndex: 0, imageCount: 1, status: "Checking images for OCR", progress: 0.02 });
  const images = findOcrImages(tweet);
  if (images.length === 0) {
    removeLifecycleAbort();
    if (currentOcrRunAbort === runAbort) currentOcrRunAbort = null;
    showTransientOcrStatus("No attached image found for OCR");
    return [];
  }
  const texts = [];
  let failureStatus = null;
  player.updateOcrStatus({ imageIndex: 0, imageCount: images.length, status: "Found image for OCR", progress: 0.04 });
  try {
    for (const [index, image] of images.entries()) {
      if (!lifecycleActive() || runAbort.signal.aborted) break;
      const imageAbort = new AbortController();
      currentOcrImageAbort = imageAbort;
      const combinedSignal = combineAbortSignals(runAbort.signal, imageAbort.signal);
      const text = await recognizeImageText(image, index, images.length, combinedSignal, (progress) => {
        if (lifecycleActive() && !combinedSignal.aborted) player.updateOcrStatus(normalizeOcrProgress(progress));
      }).catch((error) => {
        if (error instanceof DOMException && error.name === "AbortError" && imageAbort.signal.aborted && !runAbort.signal.aborted && lifecycleActive()) {
          player.updateOcrStatus({ imageIndex: index, imageCount: images.length, status: "Skipped image OCR", progress: 1 });
          return "";
        }
        throw error;
      }).finally(() => {
        if (currentOcrImageAbort === imageAbort) currentOcrImageAbort = null;
      });
      if (text) {
        texts.push(text);
        if (lifecycleActive()) player.updateOcrStatus({
          imageIndex: index,
          imageCount: images.length,
          status: `OCR found ${text.length} characters`,
          progress: 1
        });
      }
    }
  } catch (error) {
    if (!(error instanceof DOMException && error.name === "AbortError")) {
      console.warn("Post-reading OCR failed", error);
      failureStatus = ocrErrorMessage(error);
    }
  } finally {
    removeLifecycleAbort();
    if (currentOcrRunAbort === runAbort) {
      currentOcrRunAbort = null;
      currentOcrImageAbort = null;
      if (!lifecycleActive()) {
        return [];
      }
      if (failureStatus) {
        showTransientOcrStatus(failureStatus);
      } else if (!runAbort.signal.aborted && texts.length === 0) {
        showTransientOcrStatus("OCR found no readable image text");
      } else {
        player.updateOcrStatus(null);
      }
    }
  }
  return runAbort.signal.aborted ? [] : texts;
}
function combineAbortSignals(runSignal, imageSignal) {
  const controller = new AbortController();
  const abort = () => controller.abort();
  if (runSignal.aborted || imageSignal.aborted) {
    abort();
  } else {
    runSignal.addEventListener("abort", abort, { once: true });
    imageSignal.addEventListener("abort", abort, { once: true });
  }
  return controller.signal;
}
function normalizeOcrProgress(progress) {
  if (progress.progress === null) return progress;
  return { ...progress, progress: Math.max(0, Math.min(1, progress.progress)) };
}
function ocrErrorMessage(error) {
  if (error instanceof DOMException) return `OCR failed: ${error.name}${error.message ? ` - ${error.message}` : ""}`;
  if (error instanceof Error && error.message) return `OCR failed: ${error.message.slice(0, 80)}`;
  return "OCR failed";
}
function findOcrImages(tweet) {
  const values = /* @__PURE__ */ new Map();
  for (const media of Array.from(tweet.querySelectorAll(TWEET_PHOTO))) {
    for (const image of Array.from(media.querySelectorAll("img[src]"))) {
      addOcrImage(values, image);
    }
  }
  if (values.size === 0) {
    for (const image of Array.from(tweet.querySelectorAll("img[src]"))) {
      addOcrImage(values, image);
    }
  }
  return Array.from(values.values());
}
function addOcrImage(values, image) {
  const src = image.currentSrc || image.src;
  if (!isLikelyTweetAttachment(image, src)) return;
  values.set(normalizeImageSrc(src), { src: normalizeImageSrc(src), alt: image.alt || "" });
}
function isLikelyTweetAttachment(image, src) {
  if (!/^https:\/\/pbs\.twimg\.com\//i.test(src)) return false;
  if (/\/profile_images\//i.test(src)) return false;
  if (/\/emoji\//i.test(src)) return false;
  if (isVideoThumbnail(image)) return false;
  if (image.closest('[data-testid="User-Name"], [data-testid="card.wrapper"]')) return false;
  const rect = image.getBoundingClientRect();
  const width = Math.max(rect.width, image.naturalWidth || 0, image.width || 0);
  const height = Math.max(rect.height, image.naturalHeight || 0, image.height || 0);
  return width >= 80 && height >= 80;
}
function isVideoThumbnail(image) {
  const container = image.closest('[data-testid*="video" i], [aria-label*="video" i], [aria-label*="play" i], [role="button"]');
  if (!container) return false;
  const text = `${container.getAttribute("aria-label") || ""} ${container.textContent || ""}`.toLowerCase();
  return /\b(video|play|watch)\b|(\d{1,2}:)?\d{1,2}:\d{2}/.test(text);
}
function normalizeImageSrc(src) {
  try {
    const url = new URL(src);
    if (url.hostname === "pbs.twimg.com" && url.pathname.startsWith("/media/")) {
      url.searchParams.set("name", "orig");
    }
    return url.toString();
  } catch {
    return src;
  }
}
function showTransientOcrStatus(status) {
  if (!lifecycleActive()) return;
  player.updateOcrStatus({ imageIndex: 0, imageCount: 1, status, progress: null });
  runtimeScheduler.timeout(() => {
    if (lifecycleActive() && !currentOcrRunAbort) player.updateOcrStatus(null);
  }, 1400);
}
function playAdjacent(direction) {
  if (!lifecycleActive()) return;
  const tweets = visibleTweets();
  if (tweets.length === 0) return;
  const currentIndex = currentTweet ? tweets.indexOf(currentTweet) : -1;
  const candidates = direction === 1 ? tweets.slice(currentIndex + 1) : tweets.slice(0, Math.max(0, currentIndex)).reverse();
  const next = candidates.find((tweet) => !settings.skipPromotedPosts || !isPromotedTweet(tweet));
  if (next) {
    playTweet(next);
    next.scrollIntoView({ block: "center", behavior: "smooth" });
    return;
  }
  if (direction === 1 && settings.autoplayMode === "autoscroll" && Date.now() - userScrolledAt > 750) {
    window.scrollBy({ top: Math.round(window.innerHeight * 0.8), behavior: "smooth" });
    runtimeScheduler.timeout(() => {
      if (!lifecycleActive()) return;
      scheduleScan();
      const refreshed = visibleTweets();
      const candidate = refreshed.find((tweet) => tweet !== currentTweet && tweet.getBoundingClientRect().top > 0 && (!settings.skipPromotedPosts || !isPromotedTweet(tweet)));
      if (candidate) playTweet(candidate);
    }, 900);
  }
}
function nextTweetOrQuotingText() {
  if (skipActiveOcrSpeechRange()) return;
  if (jumpFromQuoteToMainText()) return;
  playAdjacent(1);
}
function jumpFromQuoteToMainText() {
  const state = speech.getState();
  if (state.status !== "speaking" && state.status !== "paused") return false;
  const currentIndex = currentSpeechAbsoluteIndex(state);
  if (currentIndex === null) return false;
  const active = currentHighlightTargets.find((target) => currentIndex >= target.start && currentIndex <= target.end);
  if (active?.kind !== "quote") return false;
  const main = currentHighlightTargets.find((target) => target.kind === "main");
  if (!main) return false;
  speech.jumpToCharIndex(main.start);
  resyncHighlightAfterSpeechJump();
  currentTweet?.scrollIntoView({ block: "nearest", inline: "nearest" });
  return true;
}
function handleKeydown(event) {
  const target = event.target;
  if (event.key === "Escape") {
    stopTweetReaderFromUi();
    event.preventDefault();
    event.stopPropagation();
    return;
  }
  if (target?.closest('input, textarea, select, [contenteditable="true"]')) return;
  const keybind = eventToKeybind2(event);
  if (!keybind) return;
  const normalized = normalizeKeybind2(keybind);
  const actions = [
    [settings.keyNextTweet, () => nextTweetOrQuotingText()],
    [settings.keyPreviousTweet, () => playAdjacent(-1)],
    [settings.keyNextChunk, () => nextChunkAndResyncHighlight()],
    [settings.keyPreviousChunk, () => previousChunkAndResyncHighlight()],
    [settings.keySkipOcr, () => skipOcrLoadingOrActiveSpeech()],
    [settings.keyPlayPause, () => speech.pauseOrResume()]
  ];
  const action = actions.find(([candidate]) => normalizeKeybind2(candidate) === normalized)?.[1];
  if (!action) return;
  event.preventDefault();
  event.stopPropagation();
  action();
}
function eventToKeybind2(event) {
  const key = normalizeKey2(event.key);
  if (!key) return null;
  const parts = [];
  if (event.ctrlKey) parts.push("Ctrl");
  if (event.altKey) parts.push("Alt");
  if (event.shiftKey) parts.push("Shift");
  if (event.metaKey) parts.push("Meta");
  parts.push(key);
  return parts.join("+");
}
function normalizeKey2(key) {
  if (["Control", "Alt", "Shift", "Meta"].includes(key)) return null;
  if (key === " ") return "Space";
  if (key.length === 1) return key.toUpperCase();
  return key;
}
function normalizeKeybind2(value) {
  return value.split("+").map((part) => normalizeKeybindPart(part.trim())).filter(Boolean).join("+");
}
function normalizeKeybindPart(value) {
  const lower = value.toLowerCase();
  if (lower === "control" || lower === "ctrl") return "Ctrl";
  if (lower === "option" || lower === "alt") return "Alt";
  if (lower === "shift") return "Shift";
  if (lower === "cmd" || lower === "command" || lower === "meta") return "Meta";
  if (lower === "space" || value === " ") return "Space";
  return value.length === 1 ? value.toUpperCase() : value;
}
function visibleTweets() {
  const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
  return Array.from(document.querySelectorAll(TWEET)).filter((tweet) => {
    const rect = tweet.getBoundingClientRect();
    return rect.bottom > 0 && rect.top < viewportHeight;
  });
}
function isPromotedTweet(tweet) {
  const text = (tweet.innerText || tweet.textContent || "").toLowerCase();
  return /\bpromoted\b/.test(text) || /\bad\b/.test(text);
}
function findButtonAnchor(tweet, footer = findLikelyActionRow(tweet)) {
  if (settings.buttonPlacement === "actions") {
    return findLastActionButton(tweet, footer);
  }
  return findGrokButton(tweet, footer) || findTopControlButton(tweet, footer);
}
function findGrokButton(tweet, footer = null) {
  return Array.from(tweet.querySelectorAll('button, [role="button"], a, [aria-label], [data-testid]')).find((button) => {
    if (button.closest('[data-testid="quoteTweet"]')) return false;
    if (footer?.contains(button)) return false;
    const text = [
      button.getAttribute("aria-label") || "",
      button.getAttribute("data-testid") || "",
      button.textContent || "",
      button instanceof HTMLAnchorElement ? button.href : ""
    ].join(" ").toLowerCase();
    return text.includes("grok");
  }) || null;
}
function findTopControlButton(tweet, footer = null) {
  const candidates = Array.from(tweet.querySelectorAll(
    '[data-testid="caret"], [aria-label*="More"], [aria-label*="more"], button, [role="button"], a'
  ));
  return candidates.find((button) => {
    if (button.closest('[data-testid="quoteTweet"]')) return false;
    if (footer?.contains(button)) return false;
    if (button.closest(POST_READING_BUTTON)) return false;
    const label = `${button.getAttribute("aria-label") || ""} ${button.getAttribute("data-testid") || ""}`.toLowerCase();
    return label.includes("caret") || label.includes("more") || label.includes("grok");
  }) || null;
}
function findLastActionButton(tweet, footer = findLikelyActionRow(tweet)) {
  const scope = footer || tweet;
  const buttons = Array.from(scope.querySelectorAll(ACTION_BUTTONS)).filter((button) => !button.closest('[data-testid="quoteTweet"]'));
  return buttons.at(-1) || null;
}
function findLikelyActionRow(tweet) {
  const reply = tweet.querySelector('[data-testid="reply"]');
  return reply?.parentElement?.parentElement || reply?.parentElement || null;
}
async function expandTweetText(tweet) {
  const buttons = Array.from(tweet.querySelectorAll('button, [role="button"]'));
  const showMore = buttons.find((button) => {
    const text = (button.innerText || button.textContent || "").trim().toLowerCase();
    const label = (button.getAttribute("aria-label") || "").trim().toLowerCase();
    return text === "show more" || label === "show more";
  });
  if (!showMore) return;
  const beforeSignature = tweetReadableTextSignature(tweet);
  showMore.click();
  await waitForTweetTextStabilization(tweet, beforeSignature);
}
function tweetReadableTextSignature(tweet) {
  const bodies = getMainTweetBodies(tweet);
  return bodies.map((body) => body.innerText || body.textContent || "").join("\n").replace(/\s+/g, " ").trim();
}
function waitForTweetTextStabilization(tweet, beforeSignature) {
  const startedAt = performance.now();
  const minWaitMs = 120;
  const stableMs = 140;
  const timeoutMs = 1200;
  let lastSignature = tweetReadableTextSignature(tweet);
  let lastChangedAt = performance.now();
  return new Promise((resolve) => {
    const check = () => {
      if (!tweet.isConnected) {
        resolve();
        return;
      }
      const now = performance.now();
      const signature = tweetReadableTextSignature(tweet);
      if (signature !== lastSignature) {
        lastSignature = signature;
        lastChangedAt = now;
      }
      const changedFromBefore = signature && signature !== beforeSignature;
      const waitedEnough = now - startedAt >= minWaitMs;
      const stableEnough = now - lastChangedAt >= stableMs;
      if (changedFromBefore && waitedEnough && stableEnough || now - startedAt >= timeoutMs) {
        resolve();
        return;
      }
      runtimeScheduler.timeout(check, 50);
    };
    runtimeScheduler.timeout(check, 50);
  });
}
function markActiveButton(tweet) {
  clearActiveTweets();
  tweet.dataset.postReadingActive = "true";
  tweet.dataset.postReadingActiveBackground = String(settings.activeTweetHighlight);
  activeTweets.add(tweet);
  for (const button of Array.from(activeReadButtons)) {
    if (!button.isConnected) {
      activeReadButtons.delete(button);
      continue;
    }
    button.setAttribute("aria-pressed", "false");
  }
  const activeButton = tweet.querySelector(POST_READING_BUTTON);
  if (activeButton) {
    activeButton.setAttribute("aria-pressed", "true");
    activeReadButtons.add(activeButton);
  }
}
function scheduleTweetHighlight(state) {
  if (state.status === "idle" || state.status === "error") {
    if (tweetHighlightFrame !== null) {
      window.cancelAnimationFrame(tweetHighlightFrame);
      tweetHighlightFrame = null;
    }
    pendingTweetHighlightState = null;
    updateTweetHighlight(state);
    return;
  }
  pendingTweetHighlightState = state;
  if (tweetHighlightFrame !== null) return;
  tweetHighlightFrame = window.requestAnimationFrame(() => {
    tweetHighlightFrame = null;
    const next = pendingTweetHighlightState;
    pendingTweetHighlightState = null;
    if (next) updateTweetHighlight(next);
  });
}
function updateTweetHighlight(state) {
  if (state.status === "idle") {
    if (deferNextIdleHighlightCleanup) {
      deferNextIdleHighlightCleanup = false;
      cancelPendingHighlightWork();
      clearEstimatedHighlightLoop();
      clearSmoothAnimation();
      activeHighlightTarget = null;
      activeWordToken = null;
      updateOcrSkipAvailability(null);
      lastChunkIndex = null;
      runtimeScheduler.timeout(() => {
        if (!lifecycleActive() || speech.getState().status !== "idle") return;
        clearBodyHighlight();
        clearActiveTweets();
      }, 120);
      return;
    }
    clearEstimatedHighlightLoop();
    clearBodyHighlight();
    clearActiveTweets();
    updateOcrSkipAvailability(null);
    lastChunkIndex = null;
    return;
  }
  if (state.status === "error") {
    clearEstimatedHighlightLoop();
    clearHighlightVisuals();
    clearActiveTweets();
    updateOcrSkipAvailability(null);
    lastChunkIndex = null;
    return;
  }
  if (currentTweet) {
    currentTweet.dataset.postReadingActive = "true";
    currentTweet.dataset.postReadingActiveBackground = String(settings.activeTweetHighlight);
    activeTweets.add(currentTweet);
  }
  if (!currentTweet || settings.bodyHighlightMode === "off") {
    clearEstimatedHighlightLoop();
    return;
  }
  if (currentHighlightTargets.length === 0) {
    recordHighlightPaintDiagnostic("no-targets", state, null, null, null, null, null, settings.bodyHighlightMode);
    return;
  }
  updateEstimatedHighlightLoop(state);
  const chunkChanged = lastChunkIndex !== null && state.chunkIndex !== lastChunkIndex;
  lastChunkIndex = state.chunkIndex;
  const absoluteIndex = currentSpeechAbsoluteIndex(state);
  updateOcrSkipAvailability(absoluteIndex);
  if (absoluteIndex === null) return;
  const target = findActiveHighlightTarget(absoluteIndex);
  if (!target) {
    recordHighlightPaintDiagnostic("no-active-target", state, null, null, null, null, null, settings.bodyHighlightMode, absoluteIndex);
    return;
  }
  const targetChanged = activeHighlightTarget !== target;
  activateHighlightTarget(target);
  const body = target.body;
  const relativeIndex = absoluteIndex - target.start;
  const configuredHighlightMode = effectiveHighlightMode(target);
  const highlightMode = configuredHighlightMode === "smooth" && !state.hasSyncedBoundaries && state.charIndex === null ? "word" : configuredHighlightMode;
  if (highlightMode !== configuredHighlightMode) clearSmoothAnimation();
  if (highlightMode !== "smooth") {
    if (!canTokenizeHighlightTarget(target, highlightMode)) {
      clearSmoothAnimation();
      recordHighlightPaintDiagnostic("word-tokenize-skip", state, target, null, null, null, null, highlightMode, absoluteIndex);
      return;
    }
    const words2 = prepareWordBody(body);
    const currentWord2 = findCurrentWordToken(words2, relativeIndex, state.charLength);
    paintCurrentWord(currentWord2);
    recordHighlightPaintDiagnostic(currentWord2 ? "word-painted" : "word-no-token", state, target, null, words2, currentWord2, null, highlightMode, absoluteIndex);
    scrollFullQuoteWordIntoView(currentWord2);
    return;
  }
  if (!canTokenizeHighlightTarget(target, highlightMode)) {
    clearSmoothAnimation();
    recordHighlightPaintDiagnostic("smooth-tokenize-skip", state, target, null, null, null, null, highlightMode, absoluteIndex);
    return;
  }
  const paintTarget = resolveSmoothPaintTarget(target, absoluteIndex);
  const segmentChanged = activeHighlightSegment !== paintTarget.segment;
  if (segmentChanged) restorePreviousSmoothSegment(paintTarget.segment);
  activeHighlightSegment = paintTarget.segment;
  const tokenizeStartedAt = performance.now();
  const words = prepareSmoothBody(paintTarget.body, paintTarget.text);
  const tokenizeMs = performance.now() - tokenizeStartedAt;
  const highlightJumped = targetChanged || segmentChanged || didHighlightDiscontinuity(paintTarget.relativeIndex, chunkChanged);
  updateBoundaryCalibration(paintTarget.relativeIndex);
  highlightEngine.updateBaselineReadingSpeed(settings.speed);
  if (highlightJumped) {
    resetSmoothTokenFill(words);
    highlightEngine.resetSmoothTracking(paintTarget.body);
  }
  if (state.status !== "speaking") {
    highlightEngine.suspendSmoothTracking(paintTarget.relativeIndex);
  }
  const paintStartedAt = performance.now();
  const currentWord = highlightEngine.paintSmooth(words, paintTarget.relativeIndex, {
    charLength: state.charLength,
    textLength: paintTarget.text.length,
    snapToCurrent: highlightJumped || state.status !== "speaking",
    boundaryElapsedTime: state.boundaryElapsedTime ?? null
  });
  const paintMs = performance.now() - paintStartedAt;
  recordHighlightTimingDiagnostic(target, paintTarget, words, tokenizeMs, paintMs);
  recordHighlightPaintDiagnostic(currentWord ? "smooth-painted" : "smooth-no-token", state, target, null, words, currentWord, highlightJumped ? "reset" : null, highlightMode, absoluteIndex);
  scrollFullQuoteWordIntoView(currentWord);
}
function updateEstimatedHighlightLoop(state) {
  if (state.hasSyncedBoundaries || state.charIndex !== null) {
    clearEstimatedHighlightLoop();
    return;
  }
  if (state.status !== "speaking") return;
  if (estimatedHighlightTimer !== null) return;
  estimatedHighlightTimer = window.setTimeout(() => {
    estimatedHighlightTimer = null;
    if (!speech || !lifecycleActive()) return;
    const nextState = speech.getState();
    if (nextState.status === "speaking" && !nextState.hasSyncedBoundaries && nextState.charIndex === null) {
      updateTweetHighlight(nextState);
    }
  }, 140);
}
function clearEstimatedHighlightLoop() {
  if (estimatedHighlightTimer !== null) {
    window.clearTimeout(estimatedHighlightTimer);
    estimatedHighlightTimer = null;
  }
  estimatedHighlightKey = "";
  estimatedHighlightStartedAt = 0;
  estimatedHighlightPausedAt = null;
}
function estimateUnsyncedHighlightIndex(state) {
  if (state.chunkStart === null) return null;
  if (state.hasSyncedBoundaries) return state.chunkStart;
  const key = `${state.chunkIndex}:${state.chunkStart}:${state.chunkCount}`;
  const now = performance.now();
  if (estimatedHighlightKey !== key) {
    estimatedHighlightKey = key;
    estimatedHighlightStartedAt = now;
    estimatedHighlightPausedAt = null;
  }
  if (state.status === "paused") {
    estimatedHighlightPausedAt ??= now;
  } else if (estimatedHighlightPausedAt !== null) {
    estimatedHighlightStartedAt += now - estimatedHighlightPausedAt;
    estimatedHighlightPausedAt = null;
  }
  const elapsedSeconds = Math.max(0, ((estimatedHighlightPausedAt ?? now) - estimatedHighlightStartedAt) / 1e3);
  const estimatedOffset = Math.round(elapsedSeconds * Math.max(4, calibratedCharsPerSecond));
  const chunkEnd = findEstimatedChunkEnd(state.text || "", state.chunkStart);
  return Math.min(chunkEnd, state.chunkStart + estimatedOffset);
}
function findEstimatedChunkEnd(text, chunkStart) {
  if (!text) return chunkStart;
  const remaining = text.slice(chunkStart);
  const maxChunkLength = 1200;
  const minBoundaryLength = 650;
  if (remaining.length <= maxChunkLength) return text.length;
  const slice = remaining.slice(0, maxChunkLength);
  const paragraphBoundary = slice.lastIndexOf("\n\n");
  const sentenceBoundary = Math.max(slice.lastIndexOf(". "), slice.lastIndexOf("! "), slice.lastIndexOf("? "));
  const softBoundary = Math.max(paragraphBoundary, sentenceBoundary);
  const fallbackBoundary = slice.lastIndexOf(", ");
  const boundary = softBoundary > minBoundaryLength ? softBoundary : fallbackBoundary > minBoundaryLength ? fallbackBoundary : Math.min(maxChunkLength, remaining.length);
  return chunkStart + (boundary < maxChunkLength ? boundary + 1 : boundary);
}
function canTokenizeHighlightTarget(target, mode) {
  if (mode === "off") return false;
  const body = target.body;
  const hasExistingTokens = Boolean(body.querySelector('[data-post-reading-word="true"], [data-post-reading-smooth-word="true"]'));
  if (hasExistingTokens) return true;
  const policy = postReadingPerformancePolicy();
  if (mode === "smooth" && target.segments && target.segments.length > 0) return true;
  const charLimit = mode === "word" ? wordHighlightCharLimit(policy) : policy.maxHighlightChars;
  const tokenEstimate = cachedHighlightTokenEstimate(target);
  if (target.text.length > charLimit) {
    recordHighlightTokenizationSkip(target, mode, "char-cap", tokenEstimate);
    return false;
  }
  if (mode === "smooth" && tokenEstimate > policy.maxHighlightTokens) {
    recordHighlightTokenizationSkip(target, mode, "token-cap", tokenEstimate);
    return false;
  }
  return true;
}
function currentSpeechAbsoluteIndex(state) {
  return state.charIndex ?? estimateUnsyncedHighlightIndex(state) ?? state.chunkStart;
}
function cachedHighlightTokenEstimate(target) {
  const cached = highlightTokenEstimateCache.get(target);
  if (cached?.text === target.text) return cached.value;
  const value = target.text.length > 4e3 ? Math.ceil(target.text.length / 7) : estimateHighlightTokenCount2(target.text);
  highlightTokenEstimateCache.set(target, { text: target.text, value });
  return value;
}
function wordHighlightCharLimit(policy) {
  if (!Number.isFinite(policy.maxHighlightChars)) return Number.POSITIVE_INFINITY;
  return Math.max(policy.maxHighlightChars * 8, 12e3);
}
function recordHighlightTokenizationSkip(target, mode, reason, tokenEstimate) {
  const performanceMode = currentPerformanceMode();
  const signature = `skip:${performanceMode}:${mode}:${target.kind}:${reason}:${Math.round(target.text.length / 100)}:${Math.round(tokenEstimate / 20)}`;
  if (signature === lastHighlightDiagnosticSignature) return;
  lastHighlightDiagnosticSignature = signature;
  recordRuntimeDiagnostic("highlight", {
    configured: settings.bodyHighlightMode,
    effective: "off",
    skippedMode: mode,
    performanceMode,
    target: target.kind,
    textLength: target.text.length,
    tokenEstimate,
    reason,
    updatedAt: Date.now()
  });
}
function effectiveHighlightMode(target) {
  if (settings.bodyHighlightMode !== "smooth") return settings.bodyHighlightMode;
  const performanceMode = document.documentElement.dataset.milxdyPerformanceMode || "balanced";
  const tokenEstimate = cachedHighlightTokenEstimate(target);
  let mode = "smooth";
  let reason = "configured";
  if (mode !== "smooth") clearSmoothAnimation();
  const diagnosticSignature = `${settings.bodyHighlightMode}:${mode}:${performanceMode}:${target.kind}:${reason}:${Math.round(target.text.length / 100)}`;
  if (diagnosticSignature !== lastHighlightDiagnosticSignature) {
    lastHighlightDiagnosticSignature = diagnosticSignature;
    recordRuntimeDiagnostic("highlight", {
      configured: settings.bodyHighlightMode,
      effective: mode,
      performanceMode,
      target: target.kind,
      textLength: target.text.length,
      tokenEstimate,
      reason,
      updatedAt: Date.now()
    });
  }
  return mode;
}
function recordHighlightPaintDiagnostic(reason, state, target, window2, tokens, currentToken, resetReason, mode, absoluteIndex = state.charIndex ?? state.chunkStart) {
  const tokenStartValue = currentToken ? Number(currentToken.dataset.postReadingStart || 0) : null;
  const tokenLengthValue = currentToken ? Number(currentToken.dataset.postReadingLength || currentToken.textContent?.length || 0) : null;
  const tokenEndValue = tokenStartValue !== null && tokenLengthValue !== null ? tokenStartValue + tokenLengthValue : null;
  const signature = [
    reason,
    mode,
    state.status,
    state.hasSyncedBoundaries ? "synced" : "estimated",
    target?.kind || "none",
    Math.floor((absoluteIndex ?? -1) / 20),
    window2?.key || "none",
    tokens?.length ?? -1,
    tokenStartValue === null ? "none" : Math.floor(tokenStartValue / 20),
    resetReason || "none"
  ].join(":");
  if (signature === lastHighlightPaintDiagnosticSignature) return;
  lastHighlightPaintDiagnosticSignature = signature;
  recordRuntimeDiagnostic("highlightPaint", {
    reason,
    mode,
    status: state.status,
    hasSyncedBoundaries: state.hasSyncedBoundaries,
    charIndex: state.charIndex,
    chunkStart: state.chunkStart,
    absoluteIndex,
    charLength: state.charLength,
    targetKind: target?.kind ?? null,
    targetStart: target?.start ?? null,
    targetEnd: target?.end ?? null,
    targetTextLength: target?.text.length ?? null,
    relativeIndex: target && absoluteIndex !== null ? absoluteIndex - target.start : null,
    windowKey: window2?.key ?? null,
    windowStart: window2?.start ?? null,
    windowEnd: window2?.end ?? null,
    windowed: window2?.windowed ?? null,
    tokenCount: tokens?.length ?? null,
    currentTokenStart: tokenStartValue,
    currentTokenEnd: tokenEndValue,
    currentTokenText: currentToken?.textContent?.slice(0, 40) ?? null,
    resetReason,
    updatedAt: Date.now()
  });
}
function didHighlightDiscontinuity(relativeIndex, chunkChanged) {
  if (chunkChanged || lastRelativeIndex === null) return true;
  if (relativeIndex < lastRelativeIndex) return true;
  const expectedLead = Math.max(18, calibratedCharsPerSecond * 1.25);
  return relativeIndex - lastRelativeIndex > expectedLead;
}
function clearActiveTweets() {
  for (const article of Array.from(activeTweets)) {
    if (article.isConnected) {
      article.dataset.postReadingActive = "false";
      article.dataset.postReadingActiveBackground = "false";
    }
    activeTweets.delete(article);
  }
  for (const button of Array.from(activeReadButtons)) {
    if (button.isConnected) button.setAttribute("aria-pressed", "false");
    activeReadButtons.delete(button);
  }
}
function updateWikiDocumentHighlight(state) {
  if (!activeWikiDocument) return;
  if (state.status === "idle") {
    wikiCompletionPending = Boolean(state.text);
    clearWikiDocumentSession();
    return;
  }
  if (state.status === "error" || settings.bodyHighlightMode === "off" || !state.hasSyncedBoundaries) {
    sendWikiHighlight({ type: "wikiSidebar:clearReadHighlight", articleId: activeWikiDocument.id });
    return;
  }
  const absoluteIndex = state.charIndex ?? state.chunkStart;
  if (absoluteIndex === null) return;
  const mode = effectiveWikiHighlightMode(activeWikiDocument);
  sendWikiHighlight({
    type: "wikiSidebar:highlightBoundary",
    articleId: activeWikiDocument.id,
    charIndex: absoluteIndex,
    charLength: state.charLength,
    boundaryElapsedTime: state.boundaryElapsedTime ?? null,
    mode,
    hasSyncedBoundaries: state.hasSyncedBoundaries,
    autoScroll: settings.wikiAutoScroll,
    speechRate: settings.speed,
    status: state.status
  });
}
function effectiveWikiHighlightMode(_target) {
  if (settings.bodyHighlightMode !== "smooth") return settings.bodyHighlightMode;
  return "smooth";
}
function clearWikiDocumentSession() {
  if (!activeWikiDocument && !wikiPlayerSlot) return;
  const articleId = activeWikiDocument?.id;
  if (articleId) sendWikiHighlight({ type: "wikiSidebar:clearReadHighlight", articleId });
  activeWikiDocument = null;
  wikiPlayerSlot = null;
  wikiPlayer?.detach();
  dispatchWikiReaderState(false);
}
function attachPlayerToWikiSlot() {
  const slot = document.querySelector(".milxdy-wiki-sidebar-reader-slot");
  if (!slot) return;
  wikiPlayerSlot = slot;
  wikiPlayer.attachTo(slot);
}
function sendWikiHighlight(message) {
  document.dispatchEvent(new CustomEvent("wikiSidebar:reader-highlight", { detail: message }));
}
function dispatchWikiReaderState(active) {
  document.dispatchEvent(new CustomEvent("post-reading:wiki-reading-state", {
    detail: { active }
  }));
}
function isWikiReadableDocument(value) {
  if (!value || typeof value !== "object") return false;
  const record = value;
  return record.source === "wiki" && typeof record.id === "string" && typeof record.title === "string" && typeof record.text === "string";
}
function getTweetBodies(tweet) {
  if (isXArticleContainer2(tweet)) return getArticleBodies(tweet);
  return Array.from(tweet.querySelectorAll(TWEET_TEXT));
}
function getMainTweetBody(tweet) {
  return getMainTweetBodies(tweet)[0] || null;
}
function getMainTweetBodies(tweet) {
  if (isXArticleContainer2(tweet)) {
    const bodies2 = getArticleBodies(tweet);
    return bodies2;
  }
  const bodies = getTweetBodies(tweet);
  const mainBodies = bodies.filter((body) => !body.closest(QUOTE_TWEET));
  return mainBodies.length > 0 ? mainBodies : bodies.slice(0, 1);
}
function getQuoteTweetBody(tweet) {
  const injected = tweet.querySelector('[data-post-reading-full-quote-body="true"]');
  if (injected) return injected;
  return getVisibleQuoteTweetBody(tweet);
}
function getVisibleQuoteTweetBody(tweet) {
  const bodies = Array.from(tweet.querySelectorAll(TWEET_TEXT));
  return bodies.find((body) => Boolean(body.closest(QUOTE_TWEET))) || bodies.find((_, index) => index > 0) || null;
}
function clearBodyHighlight() {
  clearPendingTweetHighlight();
  clearEstimatedHighlightLoop();
  clearHighlightVisuals();
  const removedSegmentSurfaces = removeAllSegmentSurfaces();
  let restoredBodies = 0;
  for (const body of highlightedBodies) {
    restoreHighlightedBody(body);
    restoredBodies += 1;
  }
  recordSegmentCleanupDiagnostic(restoredBodies, removedSegmentSurfaces);
  highlightedBodies = /* @__PURE__ */ new Set();
  activeHighlightTarget = null;
  activeHighlightSegment = null;
  currentHighlightTargets = [];
}
function removeAllSegmentSurfaces() {
  let removed = 0;
  for (const target of currentHighlightTargets) {
    if (removeSegmentSurfaceForTarget(target)) removed += 1;
  }
  return removed;
}
function clearPendingTweetHighlight() {
  if (tweetHighlightFrame !== null) {
    window.cancelAnimationFrame(tweetHighlightFrame);
    tweetHighlightFrame = null;
  }
  pendingTweetHighlightState = null;
}
function cancelPendingHighlightWork() {
  highlightWorkGeneration += 1;
  clearPendingTweetHighlight();
  if (resyncHighlightTimer !== null) {
    window.clearTimeout(resyncHighlightTimer);
    resyncHighlightTimer = null;
  }
  clearSmoothAnimation();
}
function clearHighlightVisuals() {
  clearEstimatedHighlightLoop();
  clearSmoothAnimation();
  activeWordToken = null;
  for (const body of Array.from(highlightedBodies)) {
    if (!body.isConnected) {
      highlightedBodies.delete(body);
      continue;
    }
    for (const word of Array.from(body.querySelectorAll('[data-post-reading-word="true"]'))) {
      delete word.dataset.postReadingCurrentWord;
    }
    for (const word of Array.from(body.querySelectorAll('[data-post-reading-smooth-word="true"]'))) {
      delete word.dataset.postReadingSmoothFilled;
      word.style.removeProperty("--post-reading-fill");
      word.style.removeProperty("--post-reading-fill-duration");
    }
  }
  activeHighlightTarget = null;
  activeHighlightSegment = null;
}
function scrollFullQuoteWordIntoView(word) {
  if (!word) return;
  const container = word.closest(".post-reading-full-quote-body");
  const preview = container?.closest('.post-reading-full-quote[data-mode="scroll"]');
  if (!container || !preview) return;
  window.requestAnimationFrame(() => {
    if (!word.isConnected || !container.isConnected) return;
    const wordRect = word.getBoundingClientRect();
    const containerRect = container.getBoundingClientRect();
    const offset = wordRect.top - containerRect.top - container.clientHeight / 2 + wordRect.height / 2;
    if (Math.abs(offset) < 2) return;
    container.scrollTop += offset;
  });
}
function saveOriginalBody(body, bodies = [body]) {
  for (const item of Array.from(/* @__PURE__ */ new Set([body, ...bodies]))) {
    highlightedBodies.add(item);
  }
}
function restoreHighlightedBody(body) {
  removeSegmentSurfaceForBody(body);
  highlightEngine.restoreOriginalElement(body);
}
function prepareSmoothBody(body, textOverride) {
  return prepareTokenizedBody(body, "smooth", settings.includeHyperlinks, textOverride);
}
function isXArticleContainer2(element) {
  return /^\/i\/article\/\d+/.test(window.location.pathname) && Boolean(element.matches('[data-testid="primaryColumn"], main, article') || element.querySelector(X_ARTICLE_BODY));
}
function getArticleBodies(article) {
  const candidates = Array.from(article.querySelectorAll(`${X_ARTICLE_BODY}, h1, h2, p`)).filter(isReadableArticleBody);
  return Array.from(new Set(candidates));
}
function isReadableArticleBody(element) {
  if (element.closest('[role="navigation"], nav, header[role="banner"], [data-testid="sidebarColumn"], [data-testid="User-Name"], [data-testid="placementTracking"]')) return false;
  const text = (element.innerText || element.textContent || "").replace(/\s+/g, " ").trim();
  if (text.length < 2) return false;
  if (/^(post|reply|repost|like|share|follow|subscribe)$/i.test(text)) return false;
  return true;
}
function prepareWordBody(body) {
  return prepareTokenizedBody(body, "word", settings.includeHyperlinks);
}
function prepareTokenizedBody(body, mode, includeHyperlinks, textOverride) {
  saveOriginalBody(body);
  return highlightEngine.prepareTokens(body, mode, {
    includeTextNode: (node) => !isSkippedReadableHyperlinkText(node, includeHyperlinks),
    textOverride,
    smoothReadableLength: typeof textOverride === "string"
  });
}
function resolveSmoothPaintTarget(target, absoluteIndex) {
  const segment = findActiveHighlightSegment(target, absoluteIndex);
  if (!segment) {
    return {
      body: target.body,
      segment: null,
      relativeIndex: absoluteIndex - target.start,
      text: target.text
    };
  }
  materializeSmoothSegment(target, segment);
  return {
    body: segment.body,
    segment,
    relativeIndex: Math.max(0, Math.min(segment.text.length, absoluteIndex - segment.start)),
    text: segment.text
  };
}
function findActiveHighlightSegment(target, absoluteIndex) {
  if (!target.segments || target.segments.length === 0) return null;
  return target.segments.find((segment) => absoluteIndex >= segment.start && absoluteIndex <= segment.end) || target.segments[0] || null;
}
function materializeSmoothSegment(target, segment) {
  if (!target.segments || target.segments.length === 0) return;
  if (target.segmentSurface?.isConnected && target.activeSegment === segment && segment.body.isConnected) return;
  saveOriginalBody(target.body, target.bodies);
  if (target.activeSegment?.body.isConnected) {
    highlightEngine.restoreOriginalElement(target.activeSegment.body);
  }
  const surface = target.segmentSurface?.isConnected ? target.segmentSurface : document.createElement("span");
  if (!target.segmentSurface?.isConnected) {
    surface.dataset.postReadingSegmentSurface = "true";
    surface.dataset.postReadingSegmentSourceHidden = "false";
    surface.className = "post-reading-segment-surface";
    applySegmentSurfaceStyle(target.body, surface);
    target.body.insertAdjacentElement("afterend", surface);
    target.body.dataset.postReadingSegmentSourceHidden = "true";
    target.segmentSurface = surface;
  }
  surface.textContent = "";
  const fragment = document.createDocumentFragment();
  const relativeStart = Math.max(0, segment.start - target.start);
  const relativeEnd = Math.max(relativeStart, segment.end - target.start);
  const before = target.text.slice(0, relativeStart);
  const after = target.text.slice(relativeEnd);
  if (before) fragment.append(document.createTextNode(before));
  const wrapper = document.createElement("span");
  wrapper.dataset.postReadingSegment = "true";
  wrapper.dataset.postReadingSegmentStart = String(segment.start);
  wrapper.dataset.postReadingSegmentEnd = String(segment.end);
  wrapper.style.whiteSpace = "pre-wrap";
  wrapper.textContent = segment.text;
  segment.body = wrapper;
  surface.append(fragment);
  surface.append(wrapper);
  if (after) surface.append(document.createTextNode(after));
  target.activeSegment = segment;
  recordSmoothSegmentDiagnostic(target);
}
function applySegmentSurfaceStyle(source, surface) {
  const style = window.getComputedStyle(source);
  const properties = [
    "box-sizing",
    "color",
    "direction",
    "font-family",
    "font-feature-settings",
    "font-kerning",
    "font-optical-sizing",
    "font-size",
    "font-size-adjust",
    "font-stretch",
    "font-style",
    "font-synthesis",
    "font-variant",
    "font-variant-caps",
    "font-variant-east-asian",
    "font-variant-ligatures",
    "font-variant-numeric",
    "font-variation-settings",
    "font-weight",
    "letter-spacing",
    "line-height",
    "tab-size",
    "text-align",
    "text-decoration-color",
    "text-decoration-line",
    "text-decoration-style",
    "text-decoration-thickness",
    "text-indent",
    "text-rendering",
    "text-shadow",
    "text-transform",
    "unicode-bidi",
    "word-break",
    "word-spacing"
  ];
  for (const property of properties) {
    const value = style.getPropertyValue(property);
    if (value) surface.style.setProperty(property, value);
  }
  surface.style.setProperty("display", blockLikeDisplay(style.display));
  surface.style.setProperty("white-space", style.whiteSpace === "normal" ? "pre-wrap" : style.whiteSpace);
  surface.style.setProperty("overflow-wrap", style.overflowWrap || "anywhere");
  surface.style.setProperty("width", style.width);
  surface.style.setProperty("max-width", style.maxWidth);
  if (source.getAttribute("dir")) surface.setAttribute("dir", source.getAttribute("dir") || "");
  if (source.getAttribute("lang")) surface.setAttribute("lang", source.getAttribute("lang") || "");
}
function blockLikeDisplay(display) {
  if (display === "inline" || display === "contents") return "block";
  if (display.includes("flex") || display.includes("grid") || display === "none") return "block";
  return display || "block";
}
function restorePreviousSmoothSegment(nextSegment) {
  const previous = activeHighlightSegment;
  if (!previous || previous === nextSegment || !previous.body.isConnected) return;
  highlightEngine.restoreOriginalElement(previous.body);
}
function removeSegmentSurfaceForBody(body) {
  delete body.dataset.postReadingSegmentSourceHidden;
  const surface = body.nextElementSibling;
  if (surface instanceof HTMLElement && surface.dataset.postReadingSegmentSurface === "true") {
    surface.remove();
  }
}
function removeSegmentSurfaceForTarget(target) {
  let removed = false;
  if (target.segmentSurface?.isConnected) {
    target.segmentSurface.remove();
    removed = true;
  }
  target.segmentSurface = void 0;
  target.activeSegment = void 0;
  delete target.body.dataset.postReadingSegmentSourceHidden;
  return removed;
}
function recordSmoothSegmentDiagnostic(target) {
  const segments = target.segments || [];
  const active = activeHighlightSegment || segments[0] || null;
  const activeTokenEstimate = active ? estimateHighlightTokenCount2(active.text) : null;
  const signature = [
    "segment",
    target.kind,
    Math.round(target.text.length / 100),
    segments.length,
    active ? Math.round(active.text.length / 50) : "none"
  ].join(":");
  if (signature === lastSmoothSegmentDiagnosticSignature) return;
  lastSmoothSegmentDiagnosticSignature = signature;
  recordRuntimeDiagnostic("highlightSegment", {
    targetKind: target.kind,
    targetTextLength: target.text.length,
    targetTokenEstimate: cachedHighlightTokenEstimate(target),
    segmentCount: segments.length,
    activeSegmentTextLength: active?.text.length ?? null,
    activeSegmentTokenEstimate: activeTokenEstimate,
    renderSurface: "extension-owned-sibling-active-segment",
    sourceDomStrategy: "hidden-not-replaced",
    updatedAt: Date.now()
  });
}
function recordSegmentCleanupDiagnostic(restoredBodies, removedSegmentSurfaces) {
  if (restoredBodies <= 0 && removedSegmentSurfaces <= 0) return;
  recordRuntimeDiagnostic("highlightCleanup", {
    restoredBodies,
    removedSegmentSurfaces,
    remainingSegmentSurfaces: document.querySelectorAll('[data-post-reading-segment-surface="true"]').length,
    remainingTokenCount: document.querySelectorAll('[data-post-reading-word="true"], [data-post-reading-smooth-word="true"]').length,
    updatedAt: Date.now()
  });
}
function recordHighlightTimingDiagnostic(target, paintTarget, tokens, tokenizeMs, paintMs) {
  const signature = [
    target.kind,
    paintTarget.segment ? "segment" : "full",
    Math.round(target.text.length / 200),
    Math.round(paintTarget.text.length / 50),
    Math.round(tokens.length / 10),
    Math.round(paintTarget.relativeIndex / 40)
  ].join(":");
  if (signature === lastHighlightTimingDiagnosticSignature) return;
  lastHighlightTimingDiagnosticSignature = signature;
  recordRuntimeDiagnostic("highlightPaintTiming", {
    targetKind: target.kind,
    targetTextLength: target.text.length,
    targetTokenEstimate: cachedHighlightTokenEstimate(target),
    activeSegmentTextLength: paintTarget.text.length,
    activeSegmentTokenCount: tokens.length,
    segmented: Boolean(paintTarget.segment),
    relativeIndex: paintTarget.relativeIndex,
    tokenizeMs: Math.round(tokenizeMs * 10) / 10,
    paintMs: Math.round(paintMs * 10) / 10,
    forcedLayoutReads: 0,
    detachedTokenCount: tokens.filter((token) => !token.isConnected).length,
    updatedAt: Date.now()
  });
}
function isSkippedReadableHyperlinkText(node, includeHyperlinks) {
  if (includeHyperlinks) return false;
  const parent = node.parentElement;
  const link = parent?.closest("a[href]");
  return Boolean(link && isReadableHyperlink(link));
}
function findHighlightTargets(tweet, spokenText, post) {
  if (isXArticleContainer2(tweet)) return findArticleHighlightTargets(tweet, spokenText, post);
  const targets = [];
  const quoteBody = post.quote ? getQuoteTweetBody(tweet) : null;
  const quoteRange = post.quote && quoteBody ? findBodyRange(spokenText, post.quote.text, "first") : null;
  if (quoteBody && quoteRange) {
    targets.push({ body: quoteBody, kind: "quote", ...quoteRange });
  }
  const mainBodies = post.text ? getMainTweetBodies(tweet) : [];
  const mainBody = mainBodies[0] || null;
  const mainRange = post.text && mainBody ? findBodyRange(spokenText, post.text, "last") : null;
  if (mainBody && mainRange) {
    const target = { body: mainBody, bodies: mainBodies, kind: "main", ...mainRange };
    target.segments = buildSmoothHighlightSegments(target);
    targets.push(target);
  }
  return targets.sort((left, right) => left.start - right.start);
}
function buildSmoothHighlightSegments(target) {
  if (target.kind !== "main") return void 0;
  if (target.text.length < SMOOTH_SEGMENT_TEXT_THRESHOLD && estimateHighlightTokenCount2(target.text) <= postReadingPerformancePolicy().maxHighlightTokens) {
    return void 0;
  }
  const segments = [];
  let cursor = 0;
  while (cursor < target.text.length) {
    const end = nextSmoothSegmentEnd(target.text, cursor);
    if (end <= cursor) break;
    const text = target.text.slice(cursor, end);
    if (text) {
      segments.push({
        body: target.body,
        start: target.start + cursor,
        end: target.start + end,
        text
      });
    }
    cursor = end;
  }
  return segments.length > 1 ? segments : void 0;
}
function nextSmoothSegmentEnd(text, start) {
  const maxEnd = Math.min(text.length, start + SMOOTH_SEGMENT_MAX_CHARS);
  if (maxEnd >= text.length) return text.length;
  const minEnd = Math.min(maxEnd, start + SMOOTH_SEGMENT_MIN_BREAK_CHARS);
  const slice = text.slice(start, maxEnd);
  const candidates = [
    slice.lastIndexOf("\n\n"),
    slice.lastIndexOf(". "),
    slice.lastIndexOf("! "),
    slice.lastIndexOf("? "),
    slice.lastIndexOf("; "),
    slice.lastIndexOf(", ")
  ].filter((index) => index >= SMOOTH_SEGMENT_MIN_BREAK_CHARS);
  const boundary = candidates.length > 0 ? Math.max(...candidates) + 2 : -1;
  if (boundary > 0) return start + boundary;
  const whitespace = slice.lastIndexOf(" ");
  if (whitespace >= minEnd - start) return start + whitespace + 1;
  return maxEnd;
}
function findArticleHighlightTargets(article, spokenText, post) {
  const targets = [];
  let cursor = 0;
  for (const body of getArticleBodies(article)) {
    const text = cleanText(body.innerText || body.textContent || "");
    if (!text) continue;
    const range = findBodyRange(spokenText, text, "first", cursor);
    if (!range) continue;
    targets.push({ body, kind: "main", ...range });
    cursor = range.end;
  }
  if (targets.length === 0) {
    const body = getMainTweetBody(article);
    const range = post.text && body ? findBodyRange(spokenText, post.text, "last") : null;
    if (body && range) targets.push({ body, kind: "main", ...range });
  }
  return targets.sort((left, right) => left.start - right.start);
}
function findOcrSpeechRanges(spokenText, imageTexts) {
  const ranges = [];
  let cursor = 0;
  for (const [index, text] of imageTexts.entries()) {
    const clean = text.trim();
    if (!clean) continue;
    const quoted = `"${clean}"`;
    const quotedStart = spokenText.indexOf(quoted, cursor);
    const start = quotedStart >= 0 ? quotedStart : spokenText.indexOf(clean, cursor);
    if (start < 0) continue;
    const textStart = quotedStart >= 0 ? quotedStart + 1 : start;
    const textEnd = textStart + clean.length;
    const segmentStart = findOcrSegmentStart(spokenText, start);
    ranges.push({
      start: segmentStart,
      end: textEnd + (quotedStart >= 0 ? 1 : 0),
      imageIndex: index,
      imageCount: imageTexts.length
    });
    cursor = textEnd;
  }
  return ranges;
}
function findOcrSegmentStart(spokenText, textStart) {
  const prefixStart = spokenText.lastIndexOf(" image says ", textStart);
  if (prefixStart < 0) return textStart;
  const sentenceStart = Math.max(
    spokenText.lastIndexOf(". ", prefixStart),
    spokenText.lastIndexOf("! ", prefixStart),
    spokenText.lastIndexOf("? ", prefixStart)
  );
  return sentenceStart >= 0 ? sentenceStart + 2 : prefixStart;
}
function findActiveHighlightTarget(charIndex) {
  return currentHighlightTargets.find((target) => charIndex >= target.start && charIndex <= target.end) || null;
}
function activateHighlightTarget(target) {
  if (activeHighlightTarget === target) return;
  restoreInactiveHighlightBodies(target.body);
  activeHighlightTarget = target;
  activeHighlightSegment = null;
  activeWordToken = null;
  lastBoundaryAt = null;
  lastRelativeIndex = null;
  resetSmoothTokenFill(Array.from(target.body.querySelectorAll('[data-post-reading-smooth-word="true"]')));
}
function restoreInactiveHighlightBodies(activeBody) {
  for (const body of Array.from(highlightedBodies)) {
    if (body === activeBody) continue;
    if (isFullQuoteBody(body)) {
      for (const word of Array.from(body.querySelectorAll('[data-post-reading-word="true"]'))) {
        delete word.dataset.postReadingCurrentWord;
      }
      highlightedBodies.delete(body);
      continue;
    }
    restoreHighlightedBody(body);
    highlightedBodies.delete(body);
  }
}
function isFullQuoteBody(body) {
  return Boolean(body.closest('[data-post-reading-full-quote="true"]'));
}
function findBodyRange(spokenText, bodyText, occurrence, fromIndex = 0) {
  const text = bodyText.trim();
  if (!text) return null;
  const quoted = `"${text}"`;
  const quotedStart = occurrence === "first" ? spokenText.indexOf(quoted, fromIndex) : spokenText.lastIndexOf(quoted);
  let start = quotedStart >= 0 ? quotedStart + 1 : occurrence === "first" ? spokenText.indexOf(text, fromIndex) : spokenText.lastIndexOf(text);
  if (start < 0) {
    start = findNormalizedRangeStart(spokenText, text, occurrence, fromIndex);
  }
  if (start < 0) return null;
  return { start, end: start + text.length, text };
}
function findNormalizedRangeStart(haystack, needle, occurrence, fromIndex = 0) {
  const collapsedNeedle = needle.replace(/\s+/g, " ").trim();
  if (!collapsedNeedle) return -1;
  const pattern = collapsedNeedle.split(" ").map((part) => escapeRegExp(part)).join("\\s+");
  const match = Array.from(haystack.matchAll(new RegExp(pattern, "g"))).filter((item) => occurrence !== "first" || (item.index ?? -1) >= fromIndex);
  if (!match || match.length === 0) return -1;
  const selected = occurrence === "first" ? match[0] : match[match.length - 1];
  return selected.index ?? -1;
}
function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function findCurrentWordToken(words, relativeIndex, charLength) {
  return highlightEngine.findCurrentToken(words, relativeIndex, charLength);
}
function resetSmoothTokenFill(tokens) {
  highlightEngine.resetSmoothTokenFill(tokens);
}
function paintCurrentWord(currentWord) {
  if (activeWordToken && activeWordToken !== currentWord) {
    delete activeWordToken.dataset.postReadingCurrentWord;
  }
  if (currentWord) currentWord.dataset.postReadingCurrentWord = "true";
  activeWordToken = currentWord;
}
function clearSmoothAnimation(options = {}) {
  highlightEngine.clearSmoothAnimation(options);
}
function recordSmoothAnimationDiagnostic(diagnostic) {
  const { tokenCount, animatedTokenCount, durationMs, interrupted, pendingToIndex, boundaryIndex, catchUpActive } = diagnostic;
  const signature = [
    document.documentElement.dataset.milxdyPerformanceMode || "balanced",
    Math.round(tokenCount / 12),
    Math.round(animatedTokenCount / 8),
    Math.round(durationMs / 100),
    interrupted ? "interrupted" : "normal",
    catchUpActive ? "catchup" : "steady"
  ].join(":");
  if (signature === lastSmoothAnimationDiagnosticSignature) return;
  lastSmoothAnimationDiagnosticSignature = signature;
  recordRuntimeDiagnostic("highlightAnimation", {
    mode: "css-transition",
    tokenCount,
    animatedTokenCount,
    durationMs,
    interrupted: Boolean(interrupted),
    pendingToIndex,
    boundaryIndex,
    catchUpActive: Boolean(catchUpActive),
    performanceMode: document.documentElement.dataset.milxdyPerformanceMode || "balanced",
    updatedAt: Date.now()
  });
}
function updateBoundaryCalibration(relativeIndex) {
  const now = performance.now();
  if (lastBoundaryAt !== null && lastRelativeIndex !== null && relativeIndex > lastRelativeIndex) {
    const elapsedSeconds = Math.max(0.05, (now - lastBoundaryAt) / 1e3);
    const observed = (relativeIndex - lastRelativeIndex) / elapsedSeconds;
    if (Number.isFinite(observed) && observed > 1 && observed < 80) {
      calibratedCharsPerSecond = calibratedCharsPerSecond * 0.72 + observed * 0.28;
    }
  }
  lastBoundaryAt = now;
  lastRelativeIndex = relativeIndex;
}
function resetBoundaryCalibration() {
  lastBoundaryAt = null;
  lastRelativeIndex = null;
  calibratedCharsPerSecond = 13 * Math.max(0.5, settings.speed);
  highlightEngine.updateBaselineReadingSpeed(settings.speed);
  highlightEngine.resetSmoothTracking();
}
function estimateHighlightTokenCount2(text) {
  return estimateHighlightTokenCount(text);
}
export {
  boot,
  close,
  disable,
  dispose,
  onSurface,
  open
};
