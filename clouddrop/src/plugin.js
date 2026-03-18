/**
 * CloudDrop — Vite Plugin
 * 
 * Injects a dev overlay into your app that lets you click any element,
 * capture its React component context (name, props, file path, styles, DOM),
 * and send it to Claude for AI-powered editing.
 * 
 * Usage in vite.config.ts:
 *   import { cloudDrop } from './clouddrop/src/plugin'
 *   export default defineConfig({
 *     plugins: [react(), cloudDrop({ apiKey: 'optional' })]
 *   })
 */

const OVERLAY_SCRIPT = `
(function() {
  if (typeof window.__CLOUDDROP_INIT__ !== 'undefined') return;
  window.__CLOUDDROP_INIT__ = true;

  // ── State ──────────────────────────────────────────────────────
  let active = false;
  let hoveredEl = null;
  let selectedEl = null;
  let panelOpen = false;
  let capturedData = null;
  let history = [];

  // ── Helpers ────────────────────────────────────────────────────

  function getReactFiber(el) {
    const key = Object.keys(el).find(
      k => k.startsWith('__reactFiber$') || k.startsWith('__reactInternalInstance$')
    );
    return key ? el[key] : null;
  }

  function getReactComponent(el) {
    let fiber = getReactFiber(el);
    if (!fiber) return null;

    // Walk up to find the nearest function/class component
    let current = fiber;
    while (current) {
      if (current.type && typeof current.type === 'function') {
        const name = current.type.displayName || current.type.name || 'Anonymous';
        const props = current.memoizedProps || {};
        
        // Try to get source file from _source (React dev mode)
        let filePath = null;
        if (current._debugSource) {
          filePath = current._debugSource.fileName;
        } else if (current.type.__source) {
          filePath = current.type.__source.fileName;
        }

        return { name, props: sanitizeProps(props), filePath, fiberType: 'function' };
      }
      if (current.type && current.type.prototype && current.type.prototype.isReactComponent) {
        const name = current.type.displayName || current.type.name || 'ClassComponent';
        const props = current.memoizedProps || {};
        let filePath = null;
        if (current._debugSource) {
          filePath = current._debugSource.fileName;
        }
        return { name, props: sanitizeProps(props), filePath, fiberType: 'class' };
      }
      current = current.return;
    }
    return null;
  }

  function getComponentChain(el) {
    const chain = [];
    let fiber = getReactFiber(el);
    if (!fiber) return chain;

    let current = fiber;
    let depth = 0;
    while (current && depth < 10) {
      if (current.type && typeof current.type === 'function') {
        const name = current.type.displayName || current.type.name;
        if (name && !name.startsWith('_')) {
          chain.push(name);
        }
      }
      current = current.return;
      depth++;
    }
    return chain;
  }

  function sanitizeProps(props) {
    const clean = {};
    for (const [key, value] of Object.entries(props)) {
      if (key === 'children') continue;
      if (typeof value === 'function') {
        clean[key] = '[Function]';
      } else if (typeof value === 'object' && value !== null) {
        try {
          const str = JSON.stringify(value);
          if (str.length < 500) clean[key] = value;
          else clean[key] = '[Object]';
        } catch {
          clean[key] = '[Circular]';
        }
      } else {
        clean[key] = value;
      }
    }
    return clean;
  }

  function getComputedStylesSummary(el) {
    const cs = window.getComputedStyle(el);
    return {
      display: cs.display,
      position: cs.position,
      width: cs.width,
      height: cs.height,
      padding: cs.padding,
      margin: cs.margin,
      fontSize: cs.fontSize,
      fontFamily: cs.fontFamily,
      color: cs.color,
      backgroundColor: cs.backgroundColor,
      borderRadius: cs.borderRadius,
      gap: cs.gap,
      flexDirection: cs.flexDirection,
      alignItems: cs.alignItems,
      justifyContent: cs.justifyContent,
    };
  }

  function getTrimmedHTML(el, maxDepth = 3) {
    function trim(node, depth) {
      if (depth > maxDepth) return '...';
      if (node.nodeType === 3) return node.textContent.trim().slice(0, 80);
      if (node.nodeType !== 1) return '';

      const tag = node.tagName.toLowerCase();
      const attrs = Array.from(node.attributes)
        .filter(a => !a.name.startsWith('__') && !a.name.startsWith('data-reactid'))
        .map(a => a.name + '="' + a.value.slice(0, 60) + '"')
        .join(' ');

      const children = Array.from(node.childNodes)
        .map(c => trim(c, depth + 1))
        .filter(Boolean)
        .join('\\n');

      const attrStr = attrs ? ' ' + attrs : '';
      if (!children) return '<' + tag + attrStr + ' />';
      return '<' + tag + attrStr + '>\\n' + children + '\\n</' + tag + '>';
    }
    return trim(el, 0);
  }

  function captureElement(el) {
    const react = getReactComponent(el);
    const chain = getComponentChain(el);
    const styles = getComputedStylesSummary(el);
    const html = getTrimmedHTML(el);
    const rect = el.getBoundingClientRect();

    return {
      timestamp: new Date().toISOString(),
      tag: el.tagName.toLowerCase(),
      id: el.id || null,
      classes: Array.from(el.classList),
      dimensions: {
        width: Math.round(rect.width),
        height: Math.round(rect.height),
        top: Math.round(rect.top),
        left: Math.round(rect.left),
      },
      react: react,
      componentChain: chain,
      styles: styles,
      html: html,
      textContent: (el.textContent || '').trim().slice(0, 200),
      url: window.location.href,
    };
  }

  function buildPrompt(data, userMessage) {
    let prompt = '## Element Context (captured by CloudDrop)\\n\\n';
    
    if (data.react) {
      prompt += '**React Component:** ' + data.react.name + '\\n';
      if (data.react.filePath) prompt += '**File:** ' + data.react.filePath + '\\n';
      if (Object.keys(data.react.props).length > 0) {
        prompt += '**Props:** ' + JSON.stringify(data.react.props, null, 2) + '\\n';
      }
    }
    
    if (data.componentChain.length > 0) {
      prompt += '**Component Tree:** ' + data.componentChain.join(' > ') + '\\n';
    }

    prompt += '**Element:** <' + data.tag;
    if (data.id) prompt += '#' + data.id;
    if (data.classes.length) prompt += '.' + data.classes.join('.');
    prompt += '> (' + data.dimensions.width + 'x' + data.dimensions.height + ')\\n';

    prompt += '**Styles:** ' + JSON.stringify(data.styles, null, 2) + '\\n';
    prompt += '**HTML:**\\n\`\`\`html\\n' + data.html + '\\n\`\`\`\\n';

    if (userMessage) {
      prompt += '\\n## Request\\n' + userMessage + '\\n';
    }

    return prompt;
  }

  // ── UI ─────────────────────────────────────────────────────────

  const STYLES = document.createElement('style');
  STYLES.textContent = \`
    #clouddrop-root * { box-sizing: border-box; margin: 0; padding: 0; }
    
    #clouddrop-fab {
      position: fixed;
      bottom: 20px;
      right: 20px;
      z-index: 99999;
      width: 48px;
      height: 48px;
      border-radius: 14px;
      border: none;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #18181B;
      color: white;
      box-shadow: 0 2px 16px rgba(0,0,0,0.25), 0 0 0 1px rgba(255,255,255,0.08);
      transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      font-size: 20px;
    }
    #clouddrop-fab:hover {
      transform: scale(1.08);
      box-shadow: 0 4px 24px rgba(0,0,0,0.35), 0 0 0 1px rgba(255,255,255,0.12);
    }
    #clouddrop-fab.active {
      background: #6366F1;
      box-shadow: 0 0 0 3px rgba(99,102,241,0.3), 0 4px 24px rgba(99,102,241,0.4);
    }

    #clouddrop-highlight {
      position: fixed;
      pointer-events: none;
      z-index: 99998;
      border: 2px solid #6366F1;
      border-radius: 4px;
      background: rgba(99,102,241,0.06);
      transition: all 0.1s ease-out;
      display: none;
    }
    #clouddrop-highlight.visible { display: block; }

    #clouddrop-label {
      position: fixed;
      pointer-events: none;
      z-index: 99999;
      background: #18181B;
      color: #E4E4E7;
      font-family: 'SF Mono', 'Fira Code', 'Cascadia Code', monospace;
      font-size: 11px;
      padding: 3px 8px;
      border-radius: 6px;
      white-space: nowrap;
      display: none;
      box-shadow: 0 2px 8px rgba(0,0,0,0.3);
    }
    #clouddrop-label.visible { display: block; }
    #clouddrop-label .component-name { color: #818CF8; font-weight: 600; }
    #clouddrop-label .tag-name { color: #A1A1AA; }

    #clouddrop-panel {
      position: fixed;
      bottom: 80px;
      right: 20px;
      z-index: 99999;
      width: 380px;
      max-height: 520px;
      background: #18181B;
      border-radius: 16px;
      border: 1px solid rgba(255,255,255,0.08);
      box-shadow: 0 8px 48px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.05);
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      color: #E4E4E7;
      display: none;
      flex-direction: column;
      overflow: hidden;
    }
    #clouddrop-panel.open { display: flex; }

    .cd-panel-header {
      padding: 14px 16px 10px;
      border-bottom: 1px solid rgba(255,255,255,0.06);
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .cd-panel-header h3 {
      font-size: 13px;
      font-weight: 600;
      color: #FAFAFA;
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .cd-panel-header .cd-badge {
      font-size: 10px;
      background: rgba(99,102,241,0.15);
      color: #818CF8;
      padding: 2px 6px;
      border-radius: 4px;
      font-weight: 500;
    }
    .cd-close {
      background: none;
      border: none;
      color: #71717A;
      cursor: pointer;
      font-size: 18px;
      padding: 4px;
      border-radius: 6px;
      transition: all 0.15s;
    }
    .cd-close:hover { background: rgba(255,255,255,0.06); color: #E4E4E7; }

    .cd-panel-body {
      flex: 1;
      overflow-y: auto;
      padding: 12px 16px;
    }
    .cd-panel-body::-webkit-scrollbar { width: 4px; }
    .cd-panel-body::-webkit-scrollbar-track { background: transparent; }
    .cd-panel-body::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 2px; }

    .cd-section {
      margin-bottom: 12px;
    }
    .cd-section-title {
      font-size: 10px;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: #71717A;
      margin-bottom: 6px;
      font-weight: 600;
    }
    .cd-component-name {
      font-size: 15px;
      font-weight: 700;
      color: #818CF8;
      font-family: 'SF Mono', 'Fira Code', monospace;
    }
    .cd-file-path {
      font-size: 11px;
      color: #52525B;
      font-family: 'SF Mono', 'Fira Code', monospace;
      margin-top: 2px;
      word-break: break-all;
    }
    .cd-chain {
      font-size: 11px;
      color: #A1A1AA;
      font-family: 'SF Mono', 'Fira Code', monospace;
    }
    .cd-chain span { color: #52525B; margin: 0 4px; }

    .cd-props-grid {
      display: grid;
      grid-template-columns: auto 1fr;
      gap: 2px 8px;
      font-size: 11px;
      font-family: 'SF Mono', 'Fira Code', monospace;
    }
    .cd-props-grid .key { color: #6366F1; }
    .cd-props-grid .val { color: #A1A1AA; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

    .cd-actions {
      padding: 12px 16px;
      border-top: 1px solid rgba(255,255,255,0.06);
      display: flex;
      gap: 8px;
    }
    .cd-btn {
      flex: 1;
      padding: 8px 12px;
      border-radius: 8px;
      border: none;
      cursor: pointer;
      font-size: 12px;
      font-weight: 600;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      transition: all 0.15s;
    }
    .cd-btn-primary {
      background: #6366F1;
      color: white;
    }
    .cd-btn-primary:hover { background: #7C7FF7; }
    .cd-btn-secondary {
      background: rgba(255,255,255,0.06);
      color: #A1A1AA;
    }
    .cd-btn-secondary:hover { background: rgba(255,255,255,0.1); color: #E4E4E7; }

    .cd-toast {
      position: fixed;
      bottom: 80px;
      right: 20px;
      z-index: 100000;
      background: #18181B;
      color: #A1A1AA;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      font-size: 12px;
      padding: 8px 14px;
      border-radius: 8px;
      border: 1px solid rgba(255,255,255,0.08);
      box-shadow: 0 4px 16px rgba(0,0,0,0.4);
      opacity: 0;
      transform: translateY(8px);
      transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
      pointer-events: none;
    }
    .cd-toast.show { opacity: 1; transform: translateY(0); }

    .cd-input-row {
      display: flex;
      gap: 6px;
      padding: 10px 16px;
      border-top: 1px solid rgba(255,255,255,0.06);
    }
    .cd-input {
      flex: 1;
      background: rgba(255,255,255,0.05);
      border: 1px solid rgba(255,255,255,0.08);
      border-radius: 8px;
      padding: 8px 10px;
      color: #E4E4E7;
      font-size: 12px;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      outline: none;
      transition: border-color 0.15s;
    }
    .cd-input:focus { border-color: rgba(99,102,241,0.5); }
    .cd-input::placeholder { color: #52525B; }
    .cd-send {
      background: #6366F1;
      border: none;
      color: white;
      width: 34px;
      height: 34px;
      border-radius: 8px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 14px;
      transition: all 0.15s;
    }
    .cd-send:hover { background: #7C7FF7; }

    @keyframes cd-pulse {
      0%, 100% { box-shadow: 0 0 0 0 rgba(99,102,241,0.4); }
      50% { box-shadow: 0 0 0 6px rgba(99,102,241,0); }
    }
    #clouddrop-fab.active { animation: cd-pulse 2s infinite; }
  \`;

  // ── DOM ────────────────────────────────────────────────────────

  const root = document.createElement('div');
  root.id = 'clouddrop-root';

  const fab = document.createElement('button');
  fab.id = 'clouddrop-fab';
  fab.innerHTML = '☁';
  fab.title = 'CloudDrop — Click to inspect';

  const highlight = document.createElement('div');
  highlight.id = 'clouddrop-highlight';

  const label = document.createElement('div');
  label.id = 'clouddrop-label';

  const panel = document.createElement('div');
  panel.id = 'clouddrop-panel';

  const toast = document.createElement('div');
  toast.className = 'cd-toast';

  root.appendChild(fab);
  root.appendChild(highlight);
  root.appendChild(label);
  root.appendChild(panel);
  root.appendChild(toast);

  document.head.appendChild(STYLES);
  document.body.appendChild(root);

  // ── Toast ──────────────────────────────────────────────────────

  let toastTimer;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2000);
  }

  // ── Panel Rendering ────────────────────────────────────────────

  function renderPanel(data) {
    let html = '<div class="cd-panel-header">';
    html += '<h3>☁ CloudDrop <span class="cd-badge">captured</span></h3>';
    html += '<button class="cd-close" id="cd-close-btn">&times;</button>';
    html += '</div>';
    
    html += '<div class="cd-panel-body">';

    // Component info
    if (data.react) {
      html += '<div class="cd-section">';
      html += '<div class="cd-section-title">Component</div>';
      html += '<div class="cd-component-name">&lt;' + data.react.name + ' /&gt;</div>';
      if (data.react.filePath) {
        html += '<div class="cd-file-path">' + data.react.filePath + '</div>';
      }
      html += '</div>';
    }

    // Component chain
    if (data.componentChain.length > 1) {
      html += '<div class="cd-section">';
      html += '<div class="cd-section-title">Tree</div>';
      html += '<div class="cd-chain">' + data.componentChain.map((c, i) => 
        i === 0 ? '<strong>' + c + '</strong>' : c
      ).join('<span>›</span>') + '</div>';
      html += '</div>';
    }

    // Element info
    html += '<div class="cd-section">';
    html += '<div class="cd-section-title">Element</div>';
    html += '<div class="cd-props-grid">';
    html += '<span class="key">tag</span><span class="val">' + data.tag + '</span>';
    if (data.id) html += '<span class="key">id</span><span class="val">' + data.id + '</span>';
    if (data.classes.length) html += '<span class="key">class</span><span class="val">' + data.classes.join(' ') + '</span>';
    html += '<span class="key">size</span><span class="val">' + data.dimensions.width + ' × ' + data.dimensions.height + '</span>';
    html += '</div></div>';

    // Key styles
    html += '<div class="cd-section">';
    html += '<div class="cd-section-title">Styles</div>';
    html += '<div class="cd-props-grid">';
    const importantStyles = ['display', 'position', 'fontSize', 'color', 'backgroundColor', 'padding', 'gap'];
    for (const key of importantStyles) {
      if (data.styles[key] && data.styles[key] !== 'none' && data.styles[key] !== 'static' && data.styles[key] !== 'normal') {
        html += '<span class="key">' + key + '</span><span class="val">' + data.styles[key] + '</span>';
      }
    }
    html += '</div></div>';

    // Props
    if (data.react && Object.keys(data.react.props).length > 0) {
      html += '<div class="cd-section">';
      html += '<div class="cd-section-title">Props</div>';
      html += '<div class="cd-props-grid">';
      for (const [key, val] of Object.entries(data.react.props).slice(0, 8)) {
        const display = typeof val === 'string' ? val.slice(0, 40) : JSON.stringify(val).slice(0, 40);
        html += '<span class="key">' + key + '</span><span class="val">' + display + '</span>';
      }
      html += '</div></div>';
    }

    html += '</div>'; // end body

    // Message input
    html += '<div class="cd-input-row">';
    html += '<input class="cd-input" id="cd-message" placeholder="What should Claude change?" />';
    html += '<button class="cd-send" id="cd-send-btn">↑</button>';
    html += '</div>';

    // Actions
    html += '<div class="cd-actions">';
    html += '<button class="cd-btn cd-btn-secondary" id="cd-copy-btn">Copy prompt</button>';
    html += '<button class="cd-btn cd-btn-primary" id="cd-open-btn">Open in Claude</button>';
    html += '</div>';

    panel.innerHTML = html;
    panel.classList.add('open');
    panelOpen = true;

    // Event listeners
    document.getElementById('cd-close-btn').onclick = () => {
      panel.classList.remove('open');
      panelOpen = false;
    };

    document.getElementById('cd-copy-btn').onclick = () => {
      const msg = document.getElementById('cd-message').value;
      const prompt = buildPrompt(data, msg);
      navigator.clipboard.writeText(prompt).then(() => showToast('Copied to clipboard'));
    };

    document.getElementById('cd-open-btn').onclick = () => {
      const msg = document.getElementById('cd-message').value;
      const prompt = buildPrompt(data, msg);
      const encoded = encodeURIComponent(prompt);
      window.open('https://claude.ai/new?q=' + encoded, '_blank');
    };

    document.getElementById('cd-send-btn').onclick = () => {
      const msg = document.getElementById('cd-message').value;
      if (!msg.trim()) return;
      const prompt = buildPrompt(data, msg);
      const encoded = encodeURIComponent(prompt);
      window.open('https://claude.ai/new?q=' + encoded, '_blank');
    };

    document.getElementById('cd-message').addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        document.getElementById('cd-send-btn').click();
      }
    });
  }

  // ── Event Handlers ─────────────────────────────────────────────

  function onMouseMove(e) {
    if (!active) return;
    const el = document.elementFromPoint(e.clientX, e.clientY);
    if (!el || el.closest('#clouddrop-root')) {
      highlight.classList.remove('visible');
      label.classList.remove('visible');
      hoveredEl = null;
      return;
    }

    hoveredEl = el;
    const rect = el.getBoundingClientRect();
    
    highlight.style.top = rect.top + 'px';
    highlight.style.left = rect.left + 'px';
    highlight.style.width = rect.width + 'px';
    highlight.style.height = rect.height + 'px';
    highlight.classList.add('visible');

    // Label
    const react = getReactComponent(el);
    let labelHTML = '';
    if (react) {
      labelHTML = '<span class="component-name">&lt;' + react.name + '&gt;</span> ';
    }
    labelHTML += '<span class="tag-name">' + el.tagName.toLowerCase();
    if (el.className && typeof el.className === 'string') {
      labelHTML += '.' + el.className.split(' ').filter(Boolean).slice(0, 2).join('.');
    }
    labelHTML += '</span>';
    
    label.innerHTML = labelHTML;
    label.style.top = Math.max(4, rect.top - 26) + 'px';
    label.style.left = rect.left + 'px';
    label.classList.add('visible');
  }

  function onClick(e) {
    if (!active) return;
    const el = document.elementFromPoint(e.clientX, e.clientY);
    if (!el || el.closest('#clouddrop-root')) return;

    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();

    selectedEl = el;
    capturedData = captureElement(el);
    history.push(capturedData);

    // Flash effect
    highlight.style.background = 'rgba(99,102,241,0.15)';
    setTimeout(() => { highlight.style.background = 'rgba(99,102,241,0.06)'; }, 200);

    renderPanel(capturedData);
    showToast('Element captured');
  }

  function toggleInspect() {
    active = !active;
    fab.classList.toggle('active', active);
    
    if (active) {
      document.body.style.cursor = 'crosshair';
      showToast('Inspect mode on — click any element');
    } else {
      document.body.style.cursor = '';
      highlight.classList.remove('visible');
      label.classList.remove('visible');
      hoveredEl = null;
    }
  }

  // Keyboard shortcut: Ctrl+Shift+C or Cmd+Shift+C
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'C') {
      e.preventDefault();
      toggleInspect();
    }
    if (e.key === 'Escape') {
      if (panelOpen) {
        panel.classList.remove('open');
        panelOpen = false;
      } else if (active) {
        toggleInspect();
      }
    }
  });

  fab.addEventListener('click', toggleInspect);
  document.addEventListener('mousemove', onMouseMove, true);
  document.addEventListener('click', onClick, true);

  console.log('%c☁ CloudDrop ready %c Ctrl+Shift+C to inspect', 
    'background: #6366F1; color: white; padding: 2px 8px; border-radius: 4px; font-weight: bold;',
    'color: #A1A1AA;'
  );
})();
`;

/**
 * Vite Plugin
 */
export function cloudDrop(options = {}) {
  return {
    name: 'vite-plugin-clouddrop',
    enforce: 'post',
    
    transformIndexHtml(html) {
      // Only inject in development and append a script tag
      return {
        html,
        tags: [
          {
            tag: 'script',
            attrs: { type: 'module' },
            children: OVERLAY_SCRIPT,
            injectTo: 'body',
          },
        ],
      };
    },

    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        // Add CORS headers for Claude API calls if needed
        if (req.url?.startsWith('/__clouddrop')) {
          res.setHeader('Access-Control-Allow-Origin', '*');
          res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
          res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
          
          if (req.method === 'OPTIONS') {
            res.statusCode = 204;
            res.end();
            return;
          }
        }
        next();
      });
    }
  };
}

export default cloudDrop;

