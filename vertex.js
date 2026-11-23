/* The app uses open shadow roots; document CSS cannot reach these surfaces. */
(() => {
  const clearSurface = `
    background: transparent !important;
    -webkit-backdrop-filter: none !important;
    backdrop-filter: none !important;
    border: 0 !important;
    box-shadow: none !important;
  `;
  const glassSurface = `
    background: var(--cgh-vertex-card) !important;
    -webkit-backdrop-filter: blur(16px);
    backdrop-filter: blur(16px);
  `;
  const rules = new Map([
    ['ucs-standalone-app', `
      :host, .ucs-standalone-outer-column-container,
      .ucs-standalone-outer-row-container, .ucs-standalone-container {
        ${clearSurface}
      }
    `],
    ['ucs-nav-panel', `
      :host, .nav-panel, .sections-container { ${clearSurface} }
    `],
    ['ucs-chat-landing', `:host { ${clearSurface} }`],
    ['ucs-nav-recents-card', `:host { ${clearSurface} }`],
    ['ucs-search-bar', `.form-elements { ${glassSurface} }`],
    ['ucs-homepage', `.shortcut { ${glassSurface} }`],
  ]);
  const watched = new WeakSet();
  const pending = new WeakSet();
  const sheets = new Map();

  function visit(element) {
    if (element.localName.startsWith('ucs-')) {
      if (element.shadowRoot) {
        watch(element.shadowRoot);
      } else if (!pending.has(element)) {
        pending.add(element);
        // A newly inserted custom element may not have upgraded yet.
        const registry = element.getRootNode().customElements || globalThis.customElements;
        const ready = registry?.whenDefined(element.localName) || Promise.resolve();
        ready.then(() => {
          if (element.shadowRoot) watch(element.shadowRoot);
        });
      }
    }
  }

  function scan(node) {
    if (node.nodeType === 1) visit(node);
    if (!node.querySelectorAll) return;
    for (const element of node.querySelectorAll('*')) visit(element);
  }

  function watch(root) {
    if (watched.has(root)) return;
    watched.add(root);
    const name = root.host?.localName;
    if (rules.has(name)) {
      if (!sheets.has(name)) {
        const sheet = new CSSStyleSheet();
        sheet.replaceSync(rules.get(name));
        sheets.set(name, sheet);
      }
      root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheets.get(name)];
    }
    // Watch component insertion, including navigation, without polling or
    // observing text/attribute changes while the app streams responses.
    const observer = new MutationObserver(records => {
      for (const record of records) {
        for (const node of record.addedNodes) scan(node);
      }
    });
    observer.observe(root, { childList: true, subtree: true });
    scan(root);
  }

  watch(document);
})();
