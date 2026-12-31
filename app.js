'use strict';

(function () {
  const el = id => document.getElementById(id);
  const LANG_KEY = 'sky-swatch.language';
  const PREFS_KEY = 'sky-swatch.prefs';
  const PUBLIC_URL = 'https://peterkuo.github.io/sky-swatch/';
  const BETA_TAG = true;

  // Serene, natural, low-saturation sky presets (zenith, mid, horizon, horizon glow).
  const PRESETS = {
    mist: {
      key: 'presetMist',
      top: [211, 20, 74],
      mid: [214, 18, 82],
      bottom: [30, 26, 89],
      glow: [36, 40, 92]
    },
    noon: {
      key: 'presetNoon',
      top: [209, 34, 52],
      mid: [207, 32, 68],
      bottom: [204, 30, 84],
      glow: [48, 30, 93]
    },
    amber: {
      key: 'presetAmber',
      top: [210, 24, 54],
      mid: [30, 28, 72],
      bottom: [34, 48, 79],
      glow: [38, 62, 84]
    },
    dusk: {
      key: 'presetDusk',
      top: [219, 36, 30],
      mid: [218, 28, 46],
      bottom: [216, 22, 66],
      glow: [14, 28, 72]
    },
    rain: {
      key: 'presetRain',
      top: [204, 10, 44],
      mid: [202, 8, 59],
      bottom: [198, 7, 74],
      glow: [192, 8, 82]
    },
    night: {
      key: 'presetNight',
      top: [222, 34, 14],
      mid: [220, 28, 21],
      bottom: [216, 24, 31],
      glow: [218, 26, 38]
    }
  };
  const PRESET_IDS = Object.keys(PRESETS);

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function presetForHour(hour) {
    if (hour >= 5 && hour <= 8) return 'mist';
    if (hour >= 9 && hour <= 14) return 'noon';
    if (hour >= 15 && hour <= 17) return 'amber';
    if (hour >= 18 && hour <= 20) return 'dusk';
    return 'night';
  }

  function hslToRgb(h, s, l) {
    const hue = ((h % 360) + 360) % 360;
    const sat = clamp(s, 0, 100) / 100;
    const lig = clamp(l, 0, 100) / 100;
    const c = (1 - Math.abs(2 * lig - 1)) * sat;
    const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
    const m = lig - c / 2;
    let r = 0, g = 0, b = 0;
    if (hue < 60) { r = c; g = x; }
    else if (hue < 120) { r = x; g = c; }
    else if (hue < 180) { g = c; b = x; }
    else if (hue < 240) { g = x; b = c; }
    else if (hue < 300) { r = x; b = c; }
    else { r = c; b = x; }
    return [
      Math.round((r + m) * 255),
      Math.round((g + m) * 255),
      Math.round((b + m) * 255)
    ];
  }

  function rgbToHex(rgb) {
    return '#' + rgb.map(v => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('').toUpperCase();
  }

  function relativeLuminance(rgb) {
    const chan = rgb.map(v => {
      const c = v / 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * chan[0] + 0.7152 * chan[1] + 0.0722 * chan[2];
  }

  function contrastRatio(lumA, lumB) {
    const hi = Math.max(lumA, lumB);
    const lo = Math.min(lumA, lumB);
    return (hi + 0.05) / (lo + 0.05);
  }

  function computePalette(presetId, hueShift, lightShift) {
    const p = PRESETS[presetId] || PRESETS.dusk;
    const shiftStop = (hsl, lScale) => {
      const baseH = hsl[0];
      let h;
      if (baseH <= 55 || baseH >= 340) {
        // Warm horizon/glow stops: keep golden-to-rose natural range, never olive/green.
        const effHue = hueShift > 0 ? Math.min(hueShift * 0.4, 18) : hueShift * 0.72;
        const shifted = baseH + effHue;
        h = baseH <= 55 && shifted > 48 ? 48 : ((shifted % 360) + 360) % 360;
      } else if (baseH >= 180 && baseH <= 260) {
        // Cool sky stops: shift naturally between crisp cyan-blue and dusk violet, avoiding green.
        const shifted = baseH + hueShift;
        h = Math.max(188, Math.min(286, shifted));
      } else {
        h = ((baseH + hueShift) % 360 + 360) % 360;
      }
      const l = clamp(hsl[2] + lightShift * lScale, 6, 95);
      // Let neutral rain skies respond gently to hue shifts while preserving low-saturation restraint.
      const rainBoost = hsl[1] <= 12 && hueShift !== 0 ? Math.min(10, Math.abs(hueShift) * 0.22) : 0;
      const baseSat = hsl[1] + rainBoost;
      // Keep natural restraint: avoid neon spikes when user shifts lightness near edges.
      const s = clamp(baseSat * (l > 88 ? 0.72 : l < 18 ? 0.92 : 1), 4, 68);
      const rgb = hslToRgb(h, s, l);
      return { rgb, hex: rgbToHex(rgb), h, s, l };
    };
    const top = shiftStop(p.top, 1.0);
    const mid = shiftStop(p.mid, 0.9);
    const bottom = shiftStop(p.bottom, 0.78);
    const glow = shiftStop(p.glow, 0.65);
    return { top, mid, bottom, glow };
  }

  function encodeCard(data) {
    const payload = {
      v: 1,
      p: PRESET_IDS.includes(data.preset) ? data.preset : 'dusk',
      h: Math.round(clamp(Number(data.hue) || 0, -45, 45)),
      l: Math.round(clamp(Number(data.light) || 0, -22, 22)),
      c: String(data.city || '').trim().slice(0, 40),
      n: String(data.note || '').trim().slice(0, 100),
      t: Number.isFinite(data.timestamp) ? Math.round(data.timestamp) : Date.now()
    };
    const json = JSON.stringify(payload);
    const bytes = new TextEncoder().encode(json);
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
  }

  function decodeCard(hashStr) {
    if (!hashStr) return null;
    const raw = hashStr.startsWith('#') ? hashStr.slice(1) : hashStr;
    if (!raw.includes('card=')) return null;
    const params = new URLSearchParams(raw);
    const token = params.get('card');
    if (!token || token.length > 1024) return { error: true };
    try {
      const b64 = token.replaceAll('-', '+').replaceAll('_', '/');
      const padded = b64 + '='.repeat((4 - (b64.length % 4)) % 4);
      const bin = atob(padded);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      const parsed = JSON.parse(new TextDecoder().decode(bytes));
      if (!parsed || typeof parsed !== 'object' || parsed.v !== 1) return { error: true };
      const preset = PRESET_IDS.includes(parsed.p) ? parsed.p : 'dusk';
      const hue = Number.isFinite(Number(parsed.h)) ? Math.round(clamp(Number(parsed.h), -45, 45)) : 0;
      const light = Number.isFinite(Number(parsed.l)) ? Math.round(clamp(Number(parsed.l), -22, 22)) : 0;
      const city = typeof parsed.c === 'string' ? parsed.c.trim().slice(0, 40) : '';
      const note = typeof parsed.n === 'string' ? parsed.n.trim().slice(0, 100) : '';
      const ts = Number(parsed.t);
      const timestamp = Number.isFinite(ts) && ts > 946684800000 && ts < 4102444800000 ? Math.round(ts) : Date.now();
      return { preset, hue, light, city, note, timestamp };
    } catch {
      return { error: true };
    }
  }

  function loadPrefs() {
    const fallback = { schemaVersion: 1, includeText: true, includeHex: true };
    try {
      const raw = localStorage.getItem(PREFS_KEY);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return fallback;
      return {
        schemaVersion: 1,
        includeText: typeof parsed.includeText === 'boolean' ? parsed.includeText : true,
        includeHex: typeof parsed.includeHex === 'boolean' ? parsed.includeHex : true
      };
    } catch {
      return fallback;
    }
  }

  function savePrefs(prefs) {
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify({
        schemaVersion: 1,
        includeText: Boolean(prefs.includeText),
        includeHex: Boolean(prefs.includeHex)
      }));
    } catch { /* Private mode or quota full: keep in memory safely. */ }
  }

  function formatTimestamp(ms, locale) {
    try {
      return new Intl.DateTimeFormat(locale, {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      }).format(new Date(ms));
    } catch {
      const d = new Date(ms);
      const pad = n => String(n).padStart(2, '0');
      return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
    }
  }

  function formatPngStamp(ms) {
    const d = new Date(ms);
    const pad = n => String(n).padStart(2, '0');
    return `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())}  ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  function formatFilenameStamp(ms) {
    const d = new Date(ms);
    const pad = n => String(n).padStart(2, '0');
    return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}`;
  }

  function signed(n, unit) {
    const v = Math.round(n);
    return (v > 0 ? '+' : '') + v + unit;
  }

  // Safely render **bold** markdown fragments using DOM nodes (zero innerHTML).
  function setRichText(node, text) {
    node.replaceChildren();
    const parts = String(text || '').split(/(\*\*[^*]+\*\*)/g);
    for (const part of parts) {
      if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
        const strong = document.createElement('strong');
        strong.textContent = part.slice(2, -2);
        node.appendChild(strong);
      } else if (part) {
        node.appendChild(document.createTextNode(part));
      }
    }
  }

  function truncateCanvasText(ctx, text, maxWidth) {
    if (!text) return '';
    if (ctx.measureText(text).width <= maxWidth) return text;
    const ellipsis = '…';
    const chars = Array.from(text);
    while (chars.length > 0 && ctx.measureText(chars.join('') + ellipsis).width > maxWidth) {
      chars.pop();
    }
    return chars.length ? chars.join('').trimEnd() + ellipsis : ellipsis;
  }

  function wrapCanvasText(ctx, text, maxWidth, maxLines) {
    if (!text) return [];
    const lines = [];
    let current = '';
    let truncated = false;
    const chars = Array.from(text);
    for (let i = 0; i < chars.length; i++) {
      const ch = chars[i];
      if (ch === '\n') {
        lines.push(current);
        current = '';
        if (lines.length >= maxLines) {
          if (i < chars.length - 1) truncated = true;
          break;
        }
        continue;
      }
      const next = current + ch;
      if (ctx.measureText(next).width <= maxWidth) {
        current = next;
      } else {
        // Prefer breaking on the last ASCII space if present.
        const sp = current.lastIndexOf(' ');
        if (sp > 2) {
          lines.push(current.slice(0, sp));
          current = current.slice(sp + 1) + ch;
        } else {
          if (current) lines.push(current);
          current = ch;
        }
        if (lines.length >= maxLines) {
          truncated = true;
          current = '';
          break;
        }
      }
    }
    if (current) {
      if (lines.length < maxLines) lines.push(current);
      else truncated = true;
    }
    if (truncated && lines.length > 0) {
      const lastIdx = lines.length - 1;
      let last = lines[lastIdx].trimEnd();
      const ellipsis = '…';
      const lastChars = Array.from(last);
      while (lastChars.length > 0 && ctx.measureText(lastChars.join('') + ellipsis).width > maxWidth) {
        lastChars.pop();
      }
      lines[lastIdx] = (lastChars.join('').trimEnd() || '') + ellipsis;
    }
    return lines;
  }

  // Expose pure helpers safely for unit verification in Node.
  if (typeof module !== 'undefined') {
    module.exports = { PRESETS, presetForHour, computePalette, encodeCard, decodeCard, contrastRatio, relativeLuminance, wrapCanvasText, truncateCanvasText };
  }
  if (typeof document === 'undefined') return;

  // Global error escape hatch (prevents silent dead screens).
  function showRecoveryBanner() {
    const banner = el('errorBanner');
    if (banner) banner.hidden = false;
  }
  window.addEventListener('error', showRecoveryBanner);
  window.addEventListener('unhandledrejection', showRecoveryBanner);

  // App state
  const state = {
    mode: 'compose', // 'compose' | 'preview' | 'view'
    face: 'front',   // 'front' | 'back'
    preset: presetForHour(new Date().getHours()),
    hue: 0,
    light: 0,
    city: '',
    note: '',
    timestamp: Date.now(),
    prefs: loadPrefs()
  };

  let toastTimer = null;
  let langChoice = matchLanguage(new URLSearchParams(location.search).get('lang'));
  try { langChoice ||= matchLanguage(localStorage.getItem(LANG_KEY)); } catch {}

  const language = el('language');
  const helpDialog = el('helpDialog');
  const versionText = (typeof RELEASE === 'string' ? RELEASE : 'v001') + (BETA_TAG ? ' · Beta' : '');
  el('version').textContent = versionText;

  language.add(new Option('', 'auto'));
  for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

  function currentLang() {
    return langChoice || detectLanguage(navigator.languages, navigator.language);
  }

  function t() {
    return messages[currentLang()] || messages.en;
  }

  function showToast(keyOrText, raw) {
    const node = el('toast');
    if (!node) return;
    const msg = raw ? keyOrText : (t()[keyOrText] || keyOrText);
    node.textContent = msg;
    try {
      if (typeof node.showPopover === 'function' && !node.matches(':popover-open')) {
        node.showPopover();
      }
    } catch {}
    node.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      node.classList.remove('show');
      setTimeout(() => {
        if (!node.classList.contains('show')) {
          try {
            if (typeof node.hidePopover === 'function' && node.matches(':popover-open')) {
              node.hidePopover();
            }
          } catch {}
        }
      }, 220);
    }, 1850);
  }

  function updateDocumentMeta() {
    const tr = t();
    document.title = tr.appTitle;
    el('appTitle').textContent = tr.appTitle;
    const appleTitle = document.querySelector('meta[name="apple-mobile-web-app-title"]');
    if (appleTitle) appleTitle.setAttribute('content', tr.appTitle);
  }

  function renderPalette() {
    const pal = computePalette(state.preset, state.hue, state.light);
    const root = document.documentElement.style;
    root.setProperty('--sky-top', pal.top.hex);
    root.setProperty('--sky-mid', pal.mid.hex);
    root.setProperty('--sky-bottom', pal.bottom.hex);
    root.setProperty('--sky-glow', pal.glow.hex);

    // Choose high-contrast chrome ink based on sky zenith & lower horizon luminance.
    const topLum = relativeLuminance(pal.top.rgb);
    const botLum = relativeLuminance(pal.bottom.rgb);
    const lightInkLum = relativeLuminance([255, 255, 255]);
    const darkInkLum = relativeLuminance([20, 27, 34]);
    const useLightTop = contrastRatio(topLum, lightInkLum) >= contrastRatio(topLum, darkInkLum);
    const useLightPill = contrastRatio(botLum, lightInkLum) >= contrastRatio(botLum, darkInkLum);

    root.setProperty('--chrome-ink', useLightTop ? '#ffffff' : '#141b22');
    root.setProperty('--chrome-muted', useLightTop ? '#eef0f2' : '#26313b');
    root.setProperty('--chrome-shadow', useLightTop ? 'rgba(14, 22, 32, 0.28)' : 'rgba(255, 255, 255, 0.26)');
    root.setProperty('--chrome-pill', useLightTop || useLightPill ? 'rgba(20, 30, 42, 0.36)' : 'rgba(248, 246, 241, 0.58)');
    root.setProperty('--chrome-border', useLightTop ? 'rgba(255, 255, 255, 0.3)' : 'rgba(20, 27, 34, 0.18)');

    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) themeMeta.setAttribute('content', pal.top.hex);

    const hexPair = `${pal.top.hex} → ${pal.bottom.hex}`;
    el('readoutHex').textContent = hexPair;
    el('backHexTop').textContent = pal.top.hex;
    el('backHexBottom').textContent = pal.bottom.hex;

    const adjusted = state.hue !== 0 || state.light !== 0;
    const toggleBtn = el('toggleTune');
    if (toggleBtn) toggleBtn.classList.toggle('is-tuned', adjusted);

    el('hueRange').value = String(state.hue);
    el('lightRange').value = String(state.light);
    el('hueOut').textContent = signed(state.hue, '°');
    el('lightOut').textContent = signed(state.light, '%');
    el('resetTune').disabled = !adjusted;

    for (const btn of document.querySelectorAll('.preset-pill')) {
      btn.setAttribute('aria-pressed', btn.dataset.preset === state.preset ? 'true' : 'false');
    }
  }

  function renderPostcardText() {
    const tr = t();
    const lang = currentLang();
    const city = state.city.trim();
    const note = state.note.trim();
    el('backCity').textContent = city;
    el('backNote').textContent = note || tr.emptyNoteFallback;
    el('backMood').textContent = tr[PRESETS[state.preset].key] || '';
    const timeEl = el('backTime');
    timeEl.textContent = formatTimestamp(state.timestamp, lang);
    timeEl.dateTime = new Date(state.timestamp).toISOString();
  }

  function renderMode() {
    const tr = t();
    document.body.dataset.mode = state.mode;
    document.body.dataset.face = state.face;

    const isCompose = state.mode === 'compose';
    const isPreview = state.mode === 'preview';
    el('composeDock').hidden = !isCompose;
    el('toggleTune').hidden = !isCompose;
    el('flipCue').hidden = isCompose || state.face === 'back';
    el('shareBack').hidden = !isPreview;

    const composeBtn = el('composeNew');
    composeBtn.classList.toggle('btn-primary', !isPreview);
    composeBtn.classList.toggle('btn-subtle', isPreview);
    el('composeNewLabel').textContent = isPreview ? tr.backToEdit : tr.sendOwn;
  }

  function translate() {
    const code = currentLang();
    const tr = messages[code];
    document.documentElement.lang = code;
    document.documentElement.dir = code === 'ar' ? 'rtl' : 'ltr';
    language.options[0].textContent = tr.auto;
    language.value = langChoice || 'auto';

    updateDocumentMeta();
    el('language').setAttribute('aria-label', tr.language);
    el('help').setAttribute('aria-label', tr.help);
    el('close').setAttribute('aria-label', tr.close);
    el('closeShareFallback').setAttribute('aria-label', tr.close);
    el('cityInput').setAttribute('aria-label', tr.cityAria);
    el('cityInput').placeholder = tr.cityPlaceholder;
    el('noteInput').setAttribute('aria-label', tr.noteAria);
    el('noteInput').placeholder = tr.notePlaceholder;
    el('cardFront').setAttribute('aria-label', tr.skyCanvasAria);
    el('cardBack').setAttribute('aria-label', tr.postcardAria);
    el('resetTune').setAttribute('aria-label', tr.resetAria);
    el('resetTune').title = tr.resetAria;
    el('shareUrlInput').setAttribute('aria-label', tr.shareUrlAria);

    for (const node of document.querySelectorAll('[data-text]')) {
      const key = node.dataset.text;
      if (Object.hasOwn(tr, key)) node.textContent = tr[key];
    }
    for (const node of document.querySelectorAll('[data-rich]')) {
      const key = node.dataset.rich;
      if (Object.hasOwn(tr, key)) setRichText(node, tr[key]);
    }

    const fb = el('feedback');
    if (fb) {
      const ver = typeof RELEASE === 'string' ? RELEASE : '';
      const params = new URLSearchParams({ app: 'sky-swatch', v: ver, lang: code });
      fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
    }

    renderPostcardText();
    renderMode();
  }

  function buildShareUrl() {
    if (state.mode === 'compose') {
      state.timestamp = Date.now();
    }
    const token = encodeCard(state);
    if (location.protocol === 'file:') {
      return `${PUBLIC_URL}#card=${token}`;
    }
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    url.hash = 'card=' + token;
    return url.href;
  }

  async function shareCard() {
    const url = buildShareUrl();
    const tr = t();
    const city = state.city.trim();
    const note = state.note.trim();
    const shareText = city ? `${tr.shareTextPrefix} ${city}${note ? ' — ' + note : ''}` : (note || tr.shareTitle);

    if (typeof navigator.share === 'function' && location.protocol !== 'file:') {
      try {
        await navigator.share({ title: tr.shareTitle, text: shareText, url });
        showToast('toastShared');
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
        // Fall through to clipboard copy on unsupported share payload or error.
      }
    }

    const clip = navigator.clipboard;
    if (clip && typeof clip.writeText === 'function') {
      try {
        await clip.writeText(url);
        showToast('toastCopied');
        return;
      } catch {
        // Fall through to selectable manual URL bar.
      }
    }

    el('shareUrlInput').value = url;
    el('shareFallback').hidden = false;
    el('shareUrlInput').focus();
    el('shareUrlInput').select();
    showToast('toastCopyManual');
  }

  function exportPng() {
    try {
      const W = 1080;
      const H = 1350;
      const pad = 54;
      const matBottom = state.prefs.includeText || state.prefs.includeHex ? 356 : 120;
      const skyW = W - pad * 2;
      const skyH = H - pad - matBottom;

      const canvas = document.createElement('canvas');
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw Error('Canvas unavailable');

      const pal = computePalette(state.preset, state.hue, state.light);
      const tr = t();
      const isRtl = currentLang() === 'ar';

      // Archival cotton paper base
      ctx.fillStyle = '#f6f3ec';
      ctx.fillRect(0, 0, W, H);

      // Subtle paper border hairline
      ctx.strokeStyle = '#e0dbd0';
      ctx.lineWidth = 2;
      ctx.strokeRect(1, 1, W - 2, H - 2);

      // Sky gradient swatch field
      const grad = ctx.createLinearGradient(0, pad, 0, pad + skyH);
      grad.addColorStop(0, pal.top.hex);
      grad.addColorStop(0.52, pal.mid.hex);
      grad.addColorStop(1, pal.bottom.hex);
      ctx.fillStyle = grad;
      ctx.fillRect(pad, pad, skyW, skyH);

      // Soft lower horizon atmospheric wash
      const glowGrad = ctx.createRadialGradient(W / 2, pad + skyH * 0.96, 20, W / 2, pad + skyH * 0.96, skyW * 0.78);
      glowGrad.addColorStop(0, `rgba(${pal.glow.rgb.join(',')}, 0.34)`);
      glowGrad.addColorStop(1, `rgba(${pal.glow.rgb.join(',')}, 0)`);
      ctx.fillStyle = glowGrad;
      ctx.fillRect(pad, pad, skyW, skyH);

      const matTop = pad + skyH;
      const lineY = H - 68;

      if (state.prefs.includeText) {
        const city = state.city.trim();
        const note = state.note.trim();
        const textX = isRtl ? W - pad : pad;
        const maxTextW = state.prefs.includeHex ? skyW - 250 : skyW;
        let cursorY = matTop + 56;

        ctx.textAlign = isRtl ? 'right' : 'left';
        ctx.textBaseline = 'alphabetic';

        if (city) {
          ctx.fillStyle = '#5e676f';
          ctx.font = '600 22px system-ui, -apple-system, "Segoe UI", "Noto Sans TC", sans-serif';
          const cityLabel = truncateCanvasText(ctx, city.toUpperCase(), maxTextW);
          ctx.fillText(cityLabel, textX, cursorY, maxTextW);
          cursorY += 46;
        } else {
          cursorY += 16;
        }

        const displayNote = note || tr.emptyNoteFallback;
        ctx.fillStyle = '#1f272d';
        ctx.font = '400 34px Georgia, "Noto Serif TC", serif';
        const lines = wrapCanvasText(ctx, displayNote, maxTextW, 3);
        for (const line of lines) {
          ctx.fillText(line, textX, cursorY, maxTextW);
          cursorY += 46;
        }
      }

      if (state.prefs.includeHex) {
        const chipW = 14;
        const chipH = 56;
        const chipY = matTop + 44;
        const chipX = isRtl ? pad : W - pad - 134;
        const hexX = isRtl ? pad + chipW + 14 : W - pad;

        ctx.textAlign = isRtl ? 'left' : 'right';
        ctx.textBaseline = 'alphabetic';
        ctx.fillStyle = '#3f4952';
        ctx.font = '500 22px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
        ctx.fillText(pal.top.hex, hexX, matTop + 62);
        ctx.fillText(pal.bottom.hex, hexX, matTop + 96);

        // Mini stacked swatch chip bar next to hex
        const mini = ctx.createLinearGradient(0, chipY, 0, chipY + chipH);
        mini.addColorStop(0, pal.top.hex);
        mini.addColorStop(1, pal.bottom.hex);
        ctx.fillStyle = mini;
        ctx.fillRect(chipX, chipY, chipW, chipH);
      }

      // Quiet footer divider + timestamp + app title
      ctx.strokeStyle = '#dfd9cd';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(pad, lineY - 34);
      ctx.lineTo(W - pad, lineY - 34);
      ctx.stroke();

      ctx.textBaseline = 'alphabetic';
      ctx.font = '400 20px system-ui, -apple-system, "Segoe UI", "Noto Sans TC", sans-serif';
      ctx.fillStyle = '#656e76';
      if (state.prefs.includeText) {
        ctx.textAlign = isRtl ? 'right' : 'left';
        const moodLabel = tr[PRESETS[state.preset].key] || '';
        const stamp = formatPngStamp(state.timestamp);
        ctx.fillText(moodLabel ? `${moodLabel}  ·  ${stamp}` : stamp, isRtl ? W - pad : pad, lineY);
      }
      ctx.textAlign = isRtl ? 'left' : 'right';
      ctx.fillText(tr.appTitle, isRtl ? pad : W - pad, lineY);

      const fileName = `sky-swatch-${formatFilenameStamp(state.timestamp)}.png`;
      const triggerDownload = targetUrl => {
        const a = document.createElement('a');
        a.setAttribute('href', targetUrl);
        a.setAttribute('download', fileName);
        document.body.appendChild(a);
        a.click();
        a.remove();
      };

      if (typeof canvas.toBlob === 'function') {
        canvas.toBlob(async blob => {
          if (!blob) {
            showToast('toastPngFailed');
            return;
          }
          if (location.protocol !== 'file:' && typeof File === 'function' && typeof navigator.canShare === 'function' && typeof navigator.share === 'function') {
            try {
              const file = new File([blob], fileName, { type: 'image/png' });
              if (navigator.canShare({ files: [file] })) {
                await navigator.share({ files: [file], title: tr.shareTitle });
                showToast('toastShared');
                return;
              }
            } catch (err) {
              if (err && err.name === 'AbortError') return;
              // Fall through to local download on unsupported native file share.
            }
          }
          const url = URL.createObjectURL(blob);
          triggerDownload(url);
          setTimeout(() => URL.revokeObjectURL(url), 4000);
          showToast('toastPngSaved');
        }, 'image/png');
      } else {
        triggerDownload(canvas.toDataURL('image/png'));
        showToast('toastPngSaved');
      }
    } catch {
      showToast('toastPngFailed');
    }
  }

  function flipCard(nextFace) {
    state.face = nextFace || (state.face === 'front' ? 'back' : 'front');
    renderPostcardText();
    renderMode();
  }

  function enterComposeFromViewer() {
    if (state.mode === 'view') {
      state.preset = presetForHour(new Date().getHours());
      state.hue = 0;
      state.light = 0;
      state.city = '';
      state.note = '';
      state.timestamp = Date.now();
      el('cityInput').value = '';
      el('noteInput').value = '';
      if (location.protocol !== 'file:' && location.hash) {
        const clean = new URL(location.href);
        clean.hash = '';
        history.pushState(null, '', clean);
      }
    }
    state.mode = 'compose';
    state.face = 'front';
    renderPalette();
    renderPostcardText();
    renderMode();
  }

  // Expose draft status for site.js manual update guard (never reload over user draft or shared card).
  window.skySwatchHasWork = () =>
    state.mode === 'view' || Boolean(state.city.trim() || state.note.trim() || state.hue !== 0 || state.light !== 0);

  // Pointer drag on sky front face (Compose mode tunes hue/light; View/Preview mode flips).
  const front = el('cardFront');
  let drag = null;
  front.addEventListener('pointerdown', e => {
    if (e.target.closest('button')) return;
    if (state.mode !== 'compose' || state.face !== 'front') return;
    drag = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      hue0: state.hue,
      light0: state.light,
      moved: false
    };
    try { front.setPointerCapture(e.pointerId); } catch {}
  });

  front.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < 6) return;
    drag.moved = true;
    el('canvasHint').classList.add('is-dismissed');
    const w = Math.max(front.clientWidth || 320, 240);
    const h = Math.max(front.clientHeight || 220, 180);
    state.hue = Math.round(clamp(drag.hue0 + (dx / w) * 76, -45, 45));
    state.light = Math.round(clamp(drag.light0 - (dy / h) * 38, -22, 22));
    renderPalette();
  });

  const endDrag = e => {
    if (!drag || (e && e.pointerId !== drag.id)) return;
    try { front.releasePointerCapture(drag.id); } catch {}
    drag = null;
  };
  front.addEventListener('pointerup', endDrag);
  front.addEventListener('pointercancel', endDrag);

  front.addEventListener('click', e => {
    if (e.target.closest('button')) return;
    if ((state.mode === 'view' || state.mode === 'preview') && state.face === 'front') {
      flipCard('back');
    }
  });

  front.addEventListener('keydown', e => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    if (state.mode === 'view' || state.mode === 'preview') {
      e.preventDefault();
      flipCard();
    }
  });

  // Wire buttons & inputs
  for (const btn of document.querySelectorAll('.preset-pill')) {
    btn.addEventListener('click', () => {
      state.preset = btn.dataset.preset;
      state.hue = 0;
      state.light = 0;
      state.timestamp = Date.now();
      renderPalette();
      renderPostcardText();
    });
  }

  el('toggleTune').addEventListener('click', () => {
    const row = el('tuneRow');
    const open = row.hidden;
    row.hidden = !open;
    el('toggleTune').setAttribute('aria-expanded', open ? 'true' : 'false');
  });

  el('hueRange').addEventListener('input', e => {
    el('canvasHint').classList.add('is-dismissed');
    state.hue = Math.round(clamp(Number(e.target.value) || 0, -45, 45));
    renderPalette();
  });

  el('lightRange').addEventListener('input', e => {
    el('canvasHint').classList.add('is-dismissed');
    state.light = Math.round(clamp(Number(e.target.value) || 0, -22, 22));
    renderPalette();
  });

  el('resetTune').addEventListener('click', () => {
    state.hue = 0;
    state.light = 0;
    renderPalette();
    showToast('toastReset');
  });

  el('cityInput').addEventListener('input', e => {
    state.city = e.target.value.slice(0, 40);
    renderPostcardText();
  });

  el('noteInput').addEventListener('input', e => {
    state.note = e.target.value.slice(0, 100);
    renderPostcardText();
  });

  el('previewBtn').addEventListener('click', () => {
    state.timestamp = Date.now();
    state.mode = 'preview';
    state.face = 'back';
    renderPostcardText();
    renderMode();
  });

  el('exportBtn').addEventListener('click', exportPng);
  el('exportPngBack').addEventListener('click', exportPng);

  el('shareBtn').addEventListener('click', shareCard);
  el('shareBack').addEventListener('click', shareCard);

  el('flipCue').addEventListener('click', () => flipCard('back'));
  el('flipBack').addEventListener('click', () => flipCard('front'));

  el('composeNew').addEventListener('click', enterComposeFromViewer);

  el('copyFallbackBtn').addEventListener('click', async () => {
    const input = el('shareUrlInput');
    input.focus();
    input.select();
    let ok = false;
    const clip = navigator.clipboard;
    if (clip && typeof clip.writeText === 'function') {
      try {
        await clip.writeText(input.value);
        ok = true;
      } catch {}
    }
    if (!ok) {
      try { ok = document.execCommand('copy'); } catch {}
    }
    showToast(ok ? 'toastCopied' : 'toastCopyManual');
  });

  el('closeShareFallback').addEventListener('click', () => {
    el('shareFallback').hidden = true;
  });

  // Preferences in Help dialog
  const prefText = el('prefIncludeText');
  const prefHex = el('prefIncludeHex');
  prefText.checked = state.prefs.includeText;
  prefHex.checked = state.prefs.includeHex;
  prefText.addEventListener('change', () => {
    state.prefs.includeText = prefText.checked;
    savePrefs(state.prefs);
  });
  prefHex.addEventListener('change', () => {
    state.prefs.includeHex = prefHex.checked;
    savePrefs(state.prefs);
  });

  // Language switcher
  language.onchange = () => {
    langChoice = matchLanguage(language.value);
    try {
      if (langChoice) localStorage.setItem(LANG_KEY, langChoice);
      else localStorage.removeItem(LANG_KEY);
    } catch {}
    if (location.protocol !== 'file:') {
      const url = new URL(location.href);
      url.searchParams.delete('lang');
      history.replaceState(null, '', url);
    }
    translate();
  };
  window.addEventListener('languagechange', () => { if (!langChoice) translate(); });

  // Help dialog & global shortcuts
  el('help').addEventListener('click', () => helpDialog.showModal());
  el('recoverBtn').addEventListener('click', () => {
    try {
      localStorage.removeItem(PREFS_KEY);
      localStorage.removeItem(LANG_KEY);
    } catch {}
    state.prefs = { schemaVersion: 1, includeText: true, includeHex: true };
    prefText.checked = true;
    prefHex.checked = true;
    state.preset = presetForHour(new Date().getHours());
    state.hue = 0;
    state.light = 0;
    state.city = '';
    state.note = '';
    state.timestamp = Date.now();
    state.mode = 'compose';
    state.face = 'front';
    el('cityInput').value = '';
    el('noteInput').value = '';
    el('errorBanner').hidden = true;
    if (location.protocol !== 'file:' && location.hash) {
      const clean = new URL(location.href);
      clean.hash = '';
      history.replaceState(null, '', clean);
    }
    translate();
    renderPalette();
    showToast('toastReset');
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (!el('shareFallback').hidden) {
        el('shareFallback').hidden = true;
      } else if (!helpDialog.open && state.mode === 'preview' && state.face === 'back') {
        enterComposeFromViewer();
      }
      return;
    }
    const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
    const typing = tag === 'input' || tag === 'textarea' || tag === 'select';
    if (!typing && !e.ctrlKey && !e.metaKey && !e.altKey && e.key === '?') {
      e.preventDefault();
      if (!helpDialog.open) helpDialog.showModal();
    }
  });

  function applyHash() {
    const decoded = decodeCard(location.hash);
    if (!decoded) return false;
    if (decoded.error) {
      showToast('toastInvalidLink');
      return false;
    }
    state.preset = decoded.preset;
    state.hue = decoded.hue;
    state.light = decoded.light;
    state.city = decoded.city;
    state.note = decoded.note;
    state.timestamp = decoded.timestamp;
    state.mode = 'view';
    state.face = 'front';
    el('cityInput').value = state.city;
    el('noteInput').value = state.note;
    return true;
  }

  const syncFromLocation = () => {
    if (applyHash()) {
      renderPalette();
      renderPostcardText();
      renderMode();
    } else if (state.mode === 'view') {
      state.mode = 'compose';
      state.face = 'front';
      renderPalette();
      renderPostcardText();
      renderMode();
    }
  };
  window.addEventListener('hashchange', syncFromLocation);
  window.addEventListener('popstate', syncFromLocation);

  // Initial render
  applyHash();
  translate();
  renderPalette();
})();

;(() => {
  const b = typeof document !== 'undefined' && document.getElementById('helpShareApp');
  if (!b || b.dataset.boundShareApp) return;
  b.dataset.boundShareApp = '1';
  b.addEventListener('click', async () => {
    const u = (location.protocol === 'http:' || location.protocol === 'https:') ? (location.origin + location.pathname) : location.href;
    const title = document.title || '';
    try {
      if (navigator.share) { await navigator.share({ title, url: u }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(u); } catch { window.prompt('URL', u); }
  });
})();
