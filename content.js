(() => {
  "use strict";

  const entries = globalThis.PARUCHAN_ANIMAL_TERM_ENTRIES || [];
  const terms = Object.freeze(Object.fromEntries(entries));
  delete globalThis.PARUCHAN_ANIMAL_TERM_ENTRIES;

  if (Object.keys(terms).length === 0) {
    return;
  }

  const skippedContexts = [
    "head",
    "script",
    "style",
    "noscript",
    "template",
    "code",
    "pre",
    "kbd",
    "samp",
    "input",
    "textarea",
    "select",
    "option",
    "button",
    "svg",
    "math",
    "[role='button']",
    "[role='textbox']",
    "[role='combobox']",
    "[role='menuitem']"
  ].join(",");

  const escapeRegex = (value) =>
    value.replace(/[\\^$.*+?()[\]{}|]/g, "\\$&");

  const patterns = Object.keys(terms)
    .sort((left, right) => right.length - left.length || left.localeCompare(right))
    .map((term) => term.split(/\s+/u).map(escapeRegex).join("\\s+"));

  const animalPattern = new RegExp(
    "(?<![\\p{L}\\p{N}_])(?:" +
      patterns.join("|") +
      ")(?![\\p{L}\\p{N}_])",
    "giu"
  );

  function applyCase(replacement, matchedText) {
    const words = matchedText.match(/\p{L}+/gu) || [];
    const letters = words.join("");

    if (!letters || letters === letters.toLowerCase()) {
      return replacement;
    }

    if (letters === letters.toUpperCase()) {
      return replacement.toUpperCase();
    }

    const hasInitialCapital = words[0][0] === words[0][0].toUpperCase();
    const hasStandardWordCase = words.every(
      (word) => word.slice(1) === word.slice(1).toLowerCase()
    );

    if (hasInitialCapital && hasStandardWordCase) {
      return replacement[0].toUpperCase() + replacement.slice(1);
    }

    return replacement;
  }

  function replaceAnimalTerms(text) {
    animalPattern.lastIndex = 0;

    return text.replace(animalPattern, (matchedText) => {
      const normalized = matchedText.toLowerCase().replace(/\s+/gu, " ");
      const replacement =
        terms[normalized] === "plural" ? "paruchans" : "paruchan";
      return applyCase(replacement, matchedText);
    });
  }

  function isProseTextNode(node) {
    const parent = node.parentElement;

    return Boolean(
      parent &&
        node.isConnected &&
        !parent.isContentEditable &&
        !parent.closest(skippedContexts)
    );
  }

  function processTextNode(node) {
    if (!isProseTextNode(node) || !node.nodeValue) {
      return;
    }

    const replacement = replaceAnimalTerms(node.nodeValue);

    if (replacement !== node.nodeValue) {
      node.nodeValue = replacement;
    }
  }

  function processSubtree(root) {
    if (!root || !root.isConnected) {
      return;
    }

    if (root.nodeType === Node.TEXT_NODE) {
      processTextNode(root);
      return;
    }

    if (
      root.nodeType !== Node.ELEMENT_NODE &&
      root.nodeType !== Node.DOCUMENT_NODE &&
      root.nodeType !== Node.DOCUMENT_FRAGMENT_NODE
    ) {
      return;
    }

    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let textNode = walker.nextNode();

    while (textNode) {
      processTextNode(textNode);
      textNode = walker.nextNode();
    }
  }

  const pendingRoots = new Set();
  let flushScheduled = false;

  function queueRoot(root) {
    pendingRoots.add(root);

    if (flushScheduled) {
      return;
    }

    flushScheduled = true;
    queueMicrotask(() => {
      flushScheduled = false;
      const roots = Array.from(pendingRoots);
      pendingRoots.clear();

      for (const pendingRoot of roots) {
        processSubtree(pendingRoot);
      }
    });
  }

  const observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      if (mutation.type === "characterData") {
        queueRoot(mutation.target);
        continue;
      }

      for (const addedNode of mutation.addedNodes) {
        queueRoot(addedNode);
      }
    }
  });

  observer.observe(document, {
    childList: true,
    characterData: true,
    subtree: true
  });

  queueRoot(document.body || document.documentElement);
})();
