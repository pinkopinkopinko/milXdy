"use strict";
(() => {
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

  // src/features/wikiSidebar/frameContent.ts
  var WIKI_HOSTS = /* @__PURE__ */ new Set(["wiki.remilia.org", "remilia.wiki"]);
  var SPECIAL_PAGES_ALLOWED_IN_FRAME = /* @__PURE__ */ new Set(["special:random", "special:search"]);
  var READ_BUTTON_ID = "milxdy-wiki-read-aloud";
  var READ_BUTTON_SLOT_ID = "milxdy-wiki-read-aloud-slot";
  var STYLE_ID = "milxdy-wiki-post-reading-style";
  var THEME_STYLE_ID = "milxdy-wiki-sidebar-theme-style";
  var activeArticle = null;
  var smoothVisualIndex = 0;
  var lastAutoScrolledLineTop = null;
  var lastRelativeIndex = null;
  var activeSmoothRangeElement = null;
  var frameBooted = false;
  var highlightEngine = new TextHighlightEngine();
  if (window.top !== window) {
    bootWikiFrame();
  }
  function bootWikiFrame() {
    if (frameBooted) return;
    frameBooted = true;
    document.addEventListener("click", handleWikiFrameClick, true);
    document.addEventListener("mousedown", handleWikiFrameMouseHistoryButton, true);
    document.addEventListener("auxclick", handleWikiFrameMouseHistoryButton, true);
    document.addEventListener("submit", handleWikiFrameSubmit, true);
    window.addEventListener("pageshow", reportCurrentFrameUrl);
    window.addEventListener("pageshow", installReadAloudButton);
    window.addEventListener("popstate", () => {
      clearReadHighlight();
      reportCurrentFrameUrl();
      installReadAloudButton();
    });
    window.addEventListener("hashchange", () => {
      clearReadHighlight();
      reportCurrentFrameUrl();
      installReadAloudButton();
    });
    window.addEventListener("message", handleParentMessage);
    whenWikiDomReady(() => {
      injectPostReadingStyles();
      installReadAloudButton();
      reportCurrentFrameUrl();
      new MutationObserver(() => installReadAloudButton()).observe(document.documentElement, { childList: true, subtree: true });
    });
  }
  function whenWikiDomReady(callback) {
    if (document.head && document.documentElement) {
      callback();
      return;
    }
    document.addEventListener("DOMContentLoaded", callback, { once: true });
  }
  function installReadAloudButton() {
    const anchor = findReadButtonAnchor();
    if (!anchor) return;
    const button = ensureReadButton();
    if (anchor.matches("ul, ol")) {
      let slot = document.getElementById(READ_BUTTON_SLOT_ID);
      if (!slot) {
        slot = document.createElement("li");
        slot.id = READ_BUTTON_SLOT_ID;
        slot.className = "page-actions-menu__list-item milxdy-wiki-read-aloud-slot";
      }
      if (slot.parentElement !== anchor) anchor.append(slot);
      if (button.parentElement !== slot) slot.replaceChildren(button);
      return;
    }
    document.getElementById(READ_BUTTON_SLOT_ID)?.remove();
    if (button.parentElement !== anchor) anchor.append(button);
  }
  function ensureReadButton() {
    const existing = document.getElementById(READ_BUTTON_ID);
    if (existing instanceof HTMLButtonElement) return existing;
    existing?.remove();
    const button = document.createElement("button");
    button.id = READ_BUTTON_ID;
    button.type = "button";
    button.className = "cdx-button cdx-button--size-large cdx-button--icon-only cdx-button--weight-quiet milxdy-wiki-read-aloud";
    button.title = "Read aloud";
    button.setAttribute("aria-label", "Read aloud");
    button.innerHTML = icon("speaker");
    button.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      requestReadAloud();
    });
    return button;
  }
  function findReadButtonAnchor() {
    const selectors = [
      "#p-views.page-actions-menu__list",
      ".page-actions-menu__list",
      ".page-actions-menu ul",
      ".minerva__tab-container",
      ".vector-page-toolbar",
      "#p-views ul",
      "#p-cactions ul",
      ".pre-content.heading-holder",
      ".mw-first-heading",
      "h1"
    ];
    for (const selector of selectors) {
      const element = document.querySelector(selector);
      if (!element) continue;
      if (/^(h1)$/i.test(element.tagName) || element.classList.contains("mw-first-heading")) {
        const wrapper = document.createElement("span");
        wrapper.className = "milxdy-wiki-read-aloud-heading-slot";
        element.insertAdjacentElement("afterend", wrapper);
        return wrapper;
      }
      return element;
    }
    return document.body;
  }
  function requestReadAloud() {
    const article = extractReadableArticle();
    if (!article) return;
    activeArticle = article;
    smoothVisualIndex = 0;
    const message = {
      type: "wikiSidebar:readAloudRequest",
      articleId: article.id,
      title: article.title,
      text: article.text
    };
    void chrome.runtime.sendMessage(message).catch(() => void 0);
  }
  function extractReadableArticle() {
    const root = document.querySelector("#mw-content-text .mw-parser-output") || document.querySelector("#mw-content-text") || document.querySelector("main .content") || document.querySelector("main") || document.body;
    const title = (document.querySelector("h1, .mw-first-heading")?.innerText || document.title || "Remilia Wiki").replace(/\s+-\s+Remilia Wiki\s*$/i, "").trim() || "Remilia Wiki";
    const blocks = Array.from(root.querySelectorAll("h2, h3, h4, p, li, blockquote")).filter(isReadableBlock);
    const ranges = [];
    const parts = [];
    let cursor = 0;
    for (const block of blocks) {
      const text2 = normalizeBlockText(block.innerText || block.textContent || "");
      if (!text2) continue;
      if (parts.length > 0) {
        parts.push("\n\n");
        cursor += 2;
      }
      const start = cursor;
      parts.push(text2);
      cursor += text2.length;
      ranges.push({ element: block, start, end: cursor, text: text2 });
    }
    const text = parts.join("").trim();
    if (!text) return null;
    return {
      id: `${location.pathname}${location.search}:${text.length}:${hashString(text.slice(0, 4e3))}`,
      title,
      text,
      ranges
    };
  }
  function isReadableBlock(element) {
    if (!element.isConnected) return false;
    if (element.hidden || element.getAttribute("aria-hidden") === "true") return false;
    if (element.closest([
      "script",
      "style",
      "noscript",
      "table",
      "figure",
      ".navbox",
      ".metadata",
      ".reference",
      ".references",
      ".reflist",
      ".mw-editsection",
      ".toc",
      "#toc",
      ".catlinks",
      ".printfooter",
      ".mw-footer",
      ".ambox",
      ".infobox"
    ].join(","))) return false;
    const text = normalizeBlockText(element.innerText || element.textContent || "");
    if (text.length < 2) return false;
    const rect = element.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  }
  function normalizeBlockText(value) {
    return value.replace(/\[\s*(?:edit|source|citation needed)\s*\]/gi, "").replace(/\s*\[\d+\]\s*/g, " ").replace(/[ \t\r\f\v]+/g, " ").replace(/\n{3,}/g, "\n\n").trim();
  }
  function handleParentMessage(event) {
    if (event.source !== window.parent || !isWikiParentMessage(event.data)) return;
    if (event.data.type === "wikiSidebar:theme") {
      applySidebarTheme(event.data);
      return;
    }
    if (event.data.type === "wikiSidebar:clearReadHighlight") {
      clearReadHighlight();
      return;
    }
    applyHighlightBoundary(event.data);
  }
  function applyHighlightBoundary(message) {
    if (!activeArticle || message.articleId !== activeArticle.id || typeof message.charIndex !== "number") return;
    if (message.mode === "off") {
      clearReadHighlight();
      return;
    }
    const charIndex = message.charIndex;
    const range = activeArticle.ranges.find((item) => charIndex >= item.start && charIndex <= item.end);
    if (!range) return;
    for (const item of activeArticle.ranges) {
      if (item !== range) clearBlockHighlight(item.element);
    }
    const relativeIndex = Math.max(0, Math.min(range.text.length, charIndex - range.start));
    if (message.mode === "word") {
      const tokens2 = prepareTokenizedBlock(range.element, "word");
      const current = highlightEngine.paintWord(tokens2, relativeIndex, message.charLength ?? null);
      followReadingLine(current, message.autoScroll !== false);
      return;
    }
    const tokens = prepareTokenizedBlock(range.element, "smooth");
    updateBaselineReadingSpeed(message.speechRate);
    const rangeChanged = activeSmoothRangeElement !== range.element;
    if (rangeChanged || relativeIndex < (lastRelativeIndex ?? 0)) {
      resetSmoothTracking(range.element);
    }
    if (message.status && message.status !== "speaking") {
      suspendSmoothTrackingAt(relativeIndex);
      highlightEngine.paintSmooth(tokens, relativeIndex, {
        charLength: message.charLength ?? null,
        textLength: range.text.length,
        snapToCurrent: true,
        boundaryElapsedTime: message.boundaryElapsedTime
      });
      followReadingLine(findNearestToken2(tokens, relativeIndex), message.autoScroll !== false);
      return;
    }
    paintSmoothTokens(tokens, relativeIndex, range.text.length, rangeChanged, message.charLength ?? null, message.boundaryElapsedTime ?? null);
    lastRelativeIndex = relativeIndex;
    followReadingLine(findNearestToken2(tokens, relativeIndex), message.autoScroll !== false);
  }
  function clearReadHighlight() {
    clearSmoothAnimation();
    lastAutoScrolledLineTop = null;
    if (activeArticle) {
      for (const range of activeArticle.ranges) restoreOriginalBlock(range.element);
    } else {
      for (const element of Array.from(document.querySelectorAll("[data-post-reading-original-html]"))) {
        restoreOriginalBlock(element);
      }
    }
    activeArticle = null;
    resetSmoothTracking(null);
  }
  function clearBlockHighlight(element) {
    highlightEngine.clearElement(element);
    lastAutoScrolledLineTop = null;
  }
  function restoreOriginalBlock(element) {
    highlightEngine.restoreOriginalElement(element);
  }
  function prepareTokenizedBlock(element, mode) {
    return highlightEngine.prepareTokens(element, mode, {
      textOverride: normalizeBlockText(element.innerText || element.textContent || ""),
      smoothReadableLength: true
    });
  }
  function findNearestToken2(tokens, relativeIndex) {
    let nearest = null;
    let nearestDistance = Number.POSITIVE_INFINITY;
    for (const token of tokens) {
      if (token.dataset.postReadingTokenKind === "space") continue;
      const start = tokenStart2(token);
      const end = start + tokenReadableLength2(token);
      if (relativeIndex >= start && relativeIndex <= end) return token;
      const distance = relativeIndex < start ? start - relativeIndex : relativeIndex - end;
      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearest = token;
      }
    }
    return nearest;
  }
  function paintSmoothTokens(tokens, relativeIndex, textLength, snapToCurrent = false, charLength = null, boundaryElapsedTime = null) {
    highlightEngine.paintSmooth(tokens, relativeIndex, {
      charLength,
      textLength,
      snapToCurrent,
      boundaryElapsedTime
    });
  }
  function suspendSmoothTrackingAt(relativeIndex) {
    highlightEngine.suspendSmoothTracking(relativeIndex);
    lastRelativeIndex = relativeIndex;
  }
  function clearSmoothAnimation(options = {}) {
    highlightEngine.clearSmoothAnimation(options);
  }
  function resetSmoothTracking(rangeElement) {
    highlightEngine.resetSmoothTracking(rangeElement);
    lastRelativeIndex = null;
    activeSmoothRangeElement = rangeElement;
  }
  function updateBaselineReadingSpeed(speed) {
    highlightEngine.updateBaselineReadingSpeed(speed);
  }
  function followReadingLine(token, enabled) {
    if (!enabled || !token) return;
    const rect = token.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const lineTop = Math.round(rect.top);
    if (lastAutoScrolledLineTop !== null && Math.abs(lineTop - lastAutoScrolledLineTop) < Math.max(4, rect.height * 0.5)) return;
    const viewportHeight = window.innerHeight || document.documentElement.clientHeight || 0;
    if (viewportHeight <= 0) return;
    const upperBand = viewportHeight * 0.26;
    const lowerBand = viewportHeight * 0.58;
    let delta = 0;
    if (rect.top > lowerBand) {
      delta = rect.top - viewportHeight * 0.42;
    } else if (rect.top < upperBand) {
      delta = rect.top - viewportHeight * 0.34;
    }
    if (Math.abs(delta) < 1) return;
    lastAutoScrolledLineTop = lineTop;
    window.scrollBy({ top: Math.round(delta), left: 0, behavior: "smooth" });
  }
  function tokenStart2(token) {
    return Number(token?.dataset.postReadingStart || 0);
  }
  function tokenLength2(token) {
    return Number(token?.dataset.postReadingLength || token?.textContent?.length || 0);
  }
  function tokenReadableLength2(token) {
    return Number(token?.dataset.postReadingReadableLength || tokenLength2(token));
  }
  function isWikiParentMessage(value) {
    if (!value || typeof value !== "object") return false;
    const record = value;
    return record.type === "wikiSidebar:highlightBoundary" || record.type === "wikiSidebar:clearReadHighlight" || record.type === "wikiSidebar:theme" && (record.theme === "light" || record.theme === "dark");
  }
  function applySidebarTheme(message) {
    const dark = message.enabled === true && message.theme === "dark";
    document.documentElement.dataset.milxdyWikiSidebarTheme = dark ? "dark" : "light";
    if (dark) {
      injectSidebarThemeStyles();
    }
  }
  function injectSidebarThemeStyles() {
    if (document.getElementById(THEME_STYLE_ID)) return;
    if (!document.head) {
      whenWikiDomReady(injectSidebarThemeStyles);
      return;
    }
    const style = document.createElement("style");
    style.id = THEME_STYLE_ID;
    style.textContent = `
    html[data-milxdy-wiki-sidebar-theme="dark"],
    html[data-milxdy-wiki-sidebar-theme="dark"] body {
      color-scheme: dark !important;
      background: #101116 !important;
      color: #eef0ff !important;
    }
    html[data-milxdy-wiki-sidebar-theme="dark"] .mw-page-container,
    html[data-milxdy-wiki-sidebar-theme="dark"] .mw-body,
    html[data-milxdy-wiki-sidebar-theme="dark"] .content,
    html[data-milxdy-wiki-sidebar-theme="dark"] .mw-body-content,
    html[data-milxdy-wiki-sidebar-theme="dark"] #content,
    html[data-milxdy-wiki-sidebar-theme="dark"] #mw-content-text,
    html[data-milxdy-wiki-sidebar-theme="dark"] .mw-parser-output,
    html[data-milxdy-wiki-sidebar-theme="dark"] .pre-content,
    html[data-milxdy-wiki-sidebar-theme="dark"] .page-heading,
    html[data-milxdy-wiki-sidebar-theme="dark"] .minerva__tab-container {
      background: #101116 !important;
      color: #eef0ff !important;
      border-color: #34384c !important;
    }
    html[data-milxdy-wiki-sidebar-theme="dark"] .header,
    html[data-milxdy-wiki-sidebar-theme="dark"] .minerva-header,
    html[data-milxdy-wiki-sidebar-theme="dark"] .mw-header,
    html[data-milxdy-wiki-sidebar-theme="dark"] .vector-header-container,
    html[data-milxdy-wiki-sidebar-theme="dark"] .vector-page-titlebar {
      background: #1b1d27 !important;
      color: #eef0ff !important;
      border-color: #34384c !important;
    }
    html[data-milxdy-wiki-sidebar-theme="dark"] h1,
    html[data-milxdy-wiki-sidebar-theme="dark"] h2,
    html[data-milxdy-wiki-sidebar-theme="dark"] h3,
    html[data-milxdy-wiki-sidebar-theme="dark"] h4,
    html[data-milxdy-wiki-sidebar-theme="dark"] h5,
    html[data-milxdy-wiki-sidebar-theme="dark"] h6,
    html[data-milxdy-wiki-sidebar-theme="dark"] p,
    html[data-milxdy-wiki-sidebar-theme="dark"] li,
    html[data-milxdy-wiki-sidebar-theme="dark"] td,
    html[data-milxdy-wiki-sidebar-theme="dark"] th,
    html[data-milxdy-wiki-sidebar-theme="dark"] figcaption {
      color: #eef0ff !important;
    }
    html[data-milxdy-wiki-sidebar-theme="dark"] a {
      color: #9cc2ff !important;
    }
    html[data-milxdy-wiki-sidebar-theme="dark"] a:visited {
      color: #d4b7ff !important;
    }
    html[data-milxdy-wiki-sidebar-theme="dark"] input,
    html[data-milxdy-wiki-sidebar-theme="dark"] textarea,
    html[data-milxdy-wiki-sidebar-theme="dark"] select,
    html[data-milxdy-wiki-sidebar-theme="dark"] button,
    html[data-milxdy-wiki-sidebar-theme="dark"] .cdx-button,
    html[data-milxdy-wiki-sidebar-theme="dark"] .cdx-text-input__input {
      background-color: #222533 !important;
      color: #eef0ff !important;
      border-color: #484e69 !important;
    }
    html[data-milxdy-wiki-sidebar-theme="dark"] table,
    html[data-milxdy-wiki-sidebar-theme="dark"] .wikitable,
    html[data-milxdy-wiki-sidebar-theme="dark"] .infobox,
    html[data-milxdy-wiki-sidebar-theme="dark"] .thumbinner,
    html[data-milxdy-wiki-sidebar-theme="dark"] .toc,
    html[data-milxdy-wiki-sidebar-theme="dark"] #toc {
      background-color: #191b24 !important;
      color: #eef0ff !important;
      border-color: #3f445c !important;
    }
    html[data-milxdy-wiki-sidebar-theme="dark"] .mw-parser-output blockquote,
    html[data-milxdy-wiki-sidebar-theme="dark"] code,
    html[data-milxdy-wiki-sidebar-theme="dark"] pre {
      background-color: #20232f !important;
      color: #eef0ff !important;
      border-color: #3f445c !important;
    }
    html[data-milxdy-wiki-sidebar-theme="dark"] .mw-editsection,
    html[data-milxdy-wiki-sidebar-theme="dark"] .reference,
    html[data-milxdy-wiki-sidebar-theme="dark"] .references,
    html[data-milxdy-wiki-sidebar-theme="dark"] .catlinks,
    html[data-milxdy-wiki-sidebar-theme="dark"] .printfooter,
    html[data-milxdy-wiki-sidebar-theme="dark"] .mw-footer {
      color: #bac0d9 !important;
      border-color: #34384c !important;
    }
    html[data-milxdy-wiki-sidebar-theme="dark"] img,
    html[data-milxdy-wiki-sidebar-theme="dark"] video,
    html[data-milxdy-wiki-sidebar-theme="dark"] canvas {
      filter: none !important;
    }
  `;
    document.head.append(style);
  }
  function hashString(value) {
    let hash = 0;
    for (let index = 0; index < value.length; index += 1) {
      hash = (hash << 5) - hash + value.charCodeAt(index) | 0;
    }
    return Math.abs(hash).toString(36);
  }
  function injectPostReadingStyles() {
    if (document.getElementById(STYLE_ID)) return;
    if (!document.head) {
      whenWikiDomReady(injectPostReadingStyles);
      return;
    }
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = `
    .milxdy-wiki-read-aloud,
    .milxdy-wiki-read-aloud-heading-slot .milxdy-wiki-read-aloud {
      width: 34px;
      height: 34px;
      border: 0;
      border-radius: 999px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      color: #54595d;
      background: transparent;
      cursor: pointer;
      padding: 0;
      vertical-align: middle;
    }
    .milxdy-wiki-read-aloud-slot {
      display: list-item;
      list-style: none;
      margin: 0;
      padding: 0;
    }
    .milxdy-wiki-read-aloud:hover,
    .milxdy-wiki-read-aloud:focus-visible {
      color: rgb(199, 102, 147);
      background: rgba(199, 102, 147, 0.12);
    }
    .milxdy-wiki-read-aloud svg {
      width: 18px;
      height: 18px;
      pointer-events: none;
    }
    .milxdy-wiki-read-aloud-heading-slot {
      display: inline-flex;
      margin: 4px 0 8px;
    }
    @property --post-reading-fill {
      syntax: "<percentage>";
      inherits: false;
      initial-value: 0%;
    }
    [data-post-reading-word="true"][data-post-reading-current-word="true"] {
      background: rgba(199, 102, 147, 0.18);
      border-radius: 4px;
      box-decoration-break: clone;
      -webkit-box-decoration-break: clone;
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
  `;
    document.head.append(style);
  }
  function handleWikiFrameClick(event) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const target = event.target instanceof Element ? event.target : null;
    const link = target?.closest("a[href]");
    if (!link) return;
    const url = parseUrl(link.href);
    if (!url) return;
    if (!shouldOpenOutsideFrame(url, link)) {
      event.preventDefault();
      event.stopPropagation();
      navigateInSidebarFrame(url.href);
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    void openOutsideFrame(url.href);
  }
  function reportCurrentFrameUrl() {
    void reportFrameNavigation(window.location.href);
  }
  function reportFrameNavigation(url) {
    const message = { type: "wikiSidebar:navigation", url };
    void chrome.runtime.sendMessage(message).catch(() => void 0);
  }
  function navigateInSidebarFrame(url) {
    const message = { type: "wikiSidebar:navigateInFrame", url };
    void chrome.runtime.sendMessage(message).catch(() => void 0);
  }
  function navigateSidebarHistory(direction) {
    const message = { type: "wikiSidebar:history", direction };
    void chrome.runtime.sendMessage(message).catch(() => void 0);
  }
  function handleWikiFrameMouseHistoryButton(event) {
    if (event.button !== 3 && event.button !== 4) return;
    event.preventDefault();
    event.stopPropagation();
    navigateSidebarHistory(event.button === 3 ? "back" : "forward");
  }
  function handleWikiFrameSubmit(event) {
    const form = event.target instanceof HTMLFormElement ? event.target : null;
    if (!form) return;
    const url = formNavigationUrl(form, event.submitter);
    if (!url) return;
    event.preventDefault();
    event.stopPropagation();
    if (!shouldOpenOutsideFrame(url)) {
      navigateInSidebarFrame(url.href);
      return;
    }
    void openOutsideFrame(url.href);
  }
  function formNavigationUrl(form, submitter) {
    const action = parseUrl(form.action || window.location.href);
    if (!action) return null;
    const method = (form.method || "get").toLowerCase();
    if (method !== "get") return action;
    const formData = new FormData(form);
    if ((submitter instanceof HTMLButtonElement || submitter instanceof HTMLInputElement) && submitter.name) {
      formData.append(submitter.name, submitter.value);
    }
    action.search = "";
    for (const [name, value] of formData.entries()) {
      if (typeof value === "string") action.searchParams.append(name, value);
    }
    return action;
  }
  function shouldOpenOutsideFrame(url, link) {
    if (url.protocol !== "https:" && url.protocol !== "http:") return false;
    if (!WIKI_HOSTS.has(url.hostname)) return true;
    if (link?.target && link.target.toLowerCase() !== "_self") return true;
    if (url.searchParams.get("mobileaction") === "toggle_view_desktop") return true;
    const action = url.searchParams.get("action");
    if (action && action !== "view") return true;
    const title = wikiTitle(url).toLowerCase();
    if (!title.startsWith("special:")) return false;
    return !SPECIAL_PAGES_ALLOWED_IN_FRAME.has(title);
  }
  function wikiTitle(url) {
    const queryTitle = url.searchParams.get("title");
    if (queryTitle) return normalizeWikiTitle(queryTitle);
    return normalizeWikiTitle(url.pathname.replace(/^\/+/, ""));
  }
  function normalizeWikiTitle(value) {
    try {
      return decodeURIComponent(value).replace(/_/g, " ").trim();
    } catch {
      return value.replace(/_/g, " ").trim();
    }
  }
  function parseUrl(value) {
    try {
      return new URL(value, window.location.href);
    } catch {
      return null;
    }
  }
  async function openOutsideFrame(url) {
    const message = { type: "wikiSidebar:openTab", url };
    try {
      const response = await chrome.runtime.sendMessage(message);
      if (response?.ok === true) return;
      window.open(url, "_blank", "noopener,noreferrer");
    } catch {
      window.open(url, "_blank", "noopener,noreferrer");
    }
  }
})();
