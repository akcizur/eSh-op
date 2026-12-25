import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import Lenis from 'lenis';
import { PRESETS } from './presets';
import { DEFAULT_THEME, readSavedPreferences, readSavedTheme } from './theme';
import { exportTheme } from './export/manifests';
import type { BackgroundPattern, BrowserTarget, EditorPreferences, Locale, ThemeConfig, ThemePalette } from './types';

const BROWSER_TARGETS: { id: BrowserTarget; label: string; detail: string }[] = [
  { id: 'chrome', label: 'Chrome', detail: 'Theme · Manifest V3' },
  { id: 'firefox', label: 'Firefox', detail: 'Static theme' },
  { id: 'opera-gx', label: 'Opera GX', detail: 'GX Mod' },
];

const PATTERNS: { id: BackgroundPattern; cs: string; en: string }[] = [
  { id: 'none', cs: 'Bez vzoru', en: 'None' },
  { id: 'grid', cs: 'Mřížka', en: 'Grid' },
  { id: 'dots', cs: 'Tečky', en: 'Dots' },
  { id: 'diagonal', cs: 'Diagonála', en: 'Diagonal' },
];

const COLOR_FIELDS: { key: keyof ThemePalette; cs: string; en: string }[] = [
  { key: 'frame', cs: 'Rám okna', en: 'Frame' },
  { key: 'toolbar', cs: 'Panel nástrojů', en: 'Toolbar' },
  { key: 'activeTab', cs: 'Aktivní karta', en: 'Active tab' },
  { key: 'inactiveTabText', cs: 'Neaktivní karty', en: 'Inactive tabs' },
  { key: 'toolbarText', cs: 'Text panelu', en: 'Toolbar text' },
  { key: 'addressBar', cs: 'Adresní pole', en: 'Address field' },
  { key: 'addressText', cs: 'Text adresy', en: 'Address text' },
  { key: 'accent', cs: 'Akcent', en: 'Accent' },
  { key: 'ntpBackground', cs: 'Pozadí nové karty', en: 'New tab background' },
  { key: 'ntpText', cs: 'Text nové karty', en: 'New tab text' },
  { key: 'ntpLink', cs: 'Odkazy', en: 'Links' },
  { key: 'buttonBackground', cs: 'Pozadí tlačítek', en: 'Button background' },
];

const COPY = {
  cs: {
    eyebrow: 'BROWSER THEME STUDIO',
    title: 'Editor vzhledu prohlížeče',
    target: 'CÍLOVÝ PROHLÍŽEČ',
    theme: 'TÉMA',
    themeName: 'Název motivu',
    description: 'Popis',
    author: 'Autor',
    appearance: 'VZHLED',
    presets: 'PŘEDVOLBY',
    colors: 'BAREVNÁ PALETA',
    pattern: 'VZOR POZADÍ',
    typography: 'TYPOGRAFIE',
    uiAccent: 'BARVA EDITORU',
    studioMode: 'Přepnout vzhled editoru',
    font: 'Písmo náhledu',
    system: 'Systémové',
    arial: 'Arial',
    segoe: 'Segoe UI',
    light: 'Světlý',
    dark: 'Tmavý',
    preview: 'Živý náhled',
    previewNote: 'Změny se promítají okamžitě',
    reset: 'Obnovit',
    export: 'Exportovat ZIP',
    saved: 'Uloženo lokálně',
    saving: 'Ukládám…',
    exportReady: 'Balíček byl vytvořen.',
    resetDone: 'Výchozí motiv obnoven.',
    tabs: 'Karty',
    address: 'Hledat nebo zadat adresu',
    bookmarks: 'Záložky',
    discover: 'Objevujte bez rušení.',
    sub: 'Jeden motiv. Konzistentní prostředí napříč celým prohlížečem.',
    read: 'Přečíst více',
    latest: 'Pracovní prostor',
    design: 'Design systém',
    sample: 'Ukázková stránka',
    colorMode: 'Barevný režim',
    operaNotice: 'Export Opera GX vytváří GX Mod. Standardní Opera nepoužívá tento formát.',
    exportHint: 'ZIP obsahuje manifest a stručný návod k instalaci.',
    previewBrowser: 'Náhled rozhraní',
  },
  en: {
    eyebrow: 'BROWSER THEME STUDIO',
    title: 'Browser appearance editor',
    target: 'TARGET BROWSER',
    theme: 'THEME',
    themeName: 'Theme name',
    description: 'Description',
    author: 'Author',
    appearance: 'APPEARANCE',
    presets: 'PRESETS',
    colors: 'COLOR PALETTE',
    pattern: 'BACKGROUND PATTERN',
    typography: 'TYPOGRAPHY',
    uiAccent: 'EDITOR ACCENT',
    studioMode: 'Toggle editor appearance',
    font: 'Preview font',
    system: 'System',
    arial: 'Arial',
    segoe: 'Segoe UI',
    light: 'Light',
    dark: 'Dark',
    preview: 'Live preview',
    previewNote: 'Changes are reflected instantly',
    reset: 'Reset',
    export: 'Export ZIP',
    saved: 'Saved locally',
    saving: 'Saving…',
    exportReady: 'Theme package created.',
    resetDone: 'Default theme restored.',
    tabs: 'Tabs',
    address: 'Search or enter address',
    bookmarks: 'Bookmarks',
    discover: 'Discover without distraction.',
    sub: 'One theme. A consistent environment across your browser.',
    read: 'Read more',
    latest: 'Workspace',
    design: 'Design system',
    sample: 'Sample page',
    colorMode: 'Color mode',
    operaNotice: 'Opera GX export creates a GX Mod. Standard Opera does not use this format.',
    exportHint: 'The ZIP includes a manifest and a short installation guide.',
    previewBrowser: 'Interface preview',
  },
};

function ColorField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="color-field">
      <span className="color-swatch-wrap">
        <input
          className="color-input"
          type="color"
          value={value}
          onChange={(event) => onChange(event.currentTarget.value)}
          aria-label={label}
        />
      </span>
      <span className="color-copy">
        <span className="color-label">{label}</span>
        <span className="color-value">{value.toUpperCase()}</span>
      </span>
    </label>
  );
}

function BrowserPreview({
  target,
  palette,
  fontFamily,
  pattern,
  copy,
}: {
  target: BrowserTarget;
  palette: ThemePalette;
  fontFamily: ThemeConfig['fontFamily'];
  pattern: BackgroundPattern;
  copy: (typeof COPY)[Locale];
}) {
  const style = {
    '--p-frame': palette.frame,
    '--p-toolbar': palette.toolbar,
    '--p-active-tab': palette.activeTab,
    '--p-muted-tab': palette.inactiveTabText,
    '--p-toolbar-text': palette.toolbarText,
    '--p-address': palette.addressBar,
    '--p-address-text': palette.addressText,
    '--p-accent': palette.accent,
    '--p-page': palette.ntpBackground,
    '--p-page-text': palette.ntpText,
    '--p-link': palette.ntpLink,
    '--p-button': palette.buttonBackground,
    '--p-font': fontFamily === 'arial'
      ? 'Arial, sans-serif'
      : fontFamily === 'segoe'
        ? '"Segoe UI", sans-serif'
        : 'system-ui, -apple-system, BlinkMacSystemFont, sans-serif',
  } as CSSProperties;

  const browserName = target === 'opera-gx' ? 'Opera GX' : target === 'firefox' ? 'Firefox' : 'Chrome';

  return (
    <div className={`browser-window browser-${target}`} data-reveal style={style}>
      <div className="browser-tabbar">
        <div className="window-controls" aria-hidden="true">
          <span /><span /><span />
        </div>
        <div className="browser-tabs" role="tablist" aria-label={copy.tabs}>
          <div className="mock-tab is-active" role="tab" aria-selected="true">
            <span className="mock-favicon">e</span>
            <span>{copy.sample}</span>
            <span className="tab-close">×</span>
          </div>
          <div className="mock-tab" role="tab" aria-selected="false">
            <span className="mock-favicon secondary">A</span>
            <span>{copy.design}</span>
            <span className="tab-close">×</span>
          </div>
          <button className="mock-add-tab" type="button" aria-label="New tab">+</button>
        </div>
        <div className="browser-brand">{browserName}</div>
      </div>

      <div className="browser-toolbar">
        <div className="browser-nav-actions">
          <button type="button" aria-label="Back">‹</button>
          <button type="button" aria-label="Forward">›</button>
          <button type="button" aria-label="Refresh">↻</button>
        </div>
        <div className="mock-address">
          <span className="address-lock">◈</span>
          <span className="address-placeholder">eshop.studio / preview</span>
          <span className="address-search">⌕</span>
        </div>
        <div className="browser-toolbar-actions">
          <button type="button" aria-label="Bookmark">☆</button>
          <button type="button" aria-label="Menu">•••</button>
        </div>
      </div>

      <div className="bookmark-bar">
        <span className="bookmark-icon">▦</span><span>{copy.bookmarks}</span>
        <span className="bookmark-separator" />
        <span>Workspace</span><span>Components</span><span>Library</span>
      </div>

      <div className={`mock-page pattern-${pattern}`}>
        <div className="mock-page-nav">
          <div className="mock-site-brand"><span className="mock-brand-mark">e</span> studio</div>
          <div className="mock-page-links"><span>{copy.latest}</span><span>{copy.design}</span><span>About</span></div>
          <span className="mock-profile">V</span>
        </div>
        <div className="mock-page-main">
          <div className="mock-kicker"><span /> THEME COLLECTION — 01</div>
          <h2>{copy.discover}</h2>
          <p>{copy.sub}</p>
          <div className="mock-page-actions">
            <button type="button" className="mock-primary">{copy.read} <span>↗</span></button>
            <button type="button" className="mock-secondary">Explore themes</button>
          </div>
          <div className="mock-page-bottom">
            <div className="mock-stat"><strong>03</strong><span>Color systems</span></div>
            <div className="mock-stat"><strong>12</strong><span>Theme tokens</span></div>
            <div className="mock-stat"><strong>02</strong><span>Color modes</span></div>
          </div>
        </div>
        <div className="mock-side-art" aria-hidden="true">
          <div className="art-orbit orbit-one" />
          <div className="art-orbit orbit-two" />
          <div className="art-core" />
          <span className="art-caption">E / 001</span>
        </div>
      </div>
      <div className="preview-footer">
        <span>{browserName} · {copy.previewBrowser}</span>
        <span><i /> {copy.saved}</span>
      </div>
    </div>
  );
}

export default function App() {
  const [config, setConfig] = useState<ThemeConfig>(() => readSavedTheme());
  const [preferences, setPreferences] = useState<EditorPreferences>(() => readSavedPreferences());
  const { target, locale } = preferences;
  const setTarget = (value: BrowserTarget) => setPreferences((current) => ({ ...current, target: value }));
  const setLocale = (value: Locale) => setPreferences((current) => ({ ...current, locale: value }));
  const updatePreferences = (patch: Partial<EditorPreferences>) => setPreferences((current) => ({ ...current, ...patch }));
  const [toast, setToast] = useState('');
  const [saveState, setSaveState] = useState<'saved' | 'saving'>('saved');

  useEffect(() => { document.documentElement.lang = locale; }, [locale]);

  const text = COPY[locale];
  const palette = config[config.activeMode];
  const activeBrowser = BROWSER_TARGETS.find((item) => item.id === target)!;

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const elements = document.querySelectorAll<HTMLElement>('[data-reveal]');
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          entry.target.classList.toggle('is-visible', entry.isIntersecting);
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -7% 0px' }
    );
    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;
    const lenis = new Lenis({ lerp: 0.1, smoothWheel: true, wheelMultiplier: 0.85 });
    let frame = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      frame = requestAnimationFrame(raf);
    };
    frame = requestAnimationFrame(raf);
    return () => {
      cancelAnimationFrame(frame);
      lenis.destroy();
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('eshop.preferences.v1', JSON.stringify(preferences));
    } catch {
      // Keep preferences in memory when browser storage is unavailable.
    }
  }, [preferences]);

  useEffect(() => {
    setSaveState('saving');
    const timer = window.setTimeout(() => {
      try {
        localStorage.setItem('eshop.theme.v1', JSON.stringify(config));
        setSaveState('saved');
      } catch {
        setSaveState('saved');
        setToast(locale === 'cs' ? 'Lokální úložiště není dostupné.' : 'Local storage is unavailable.');
      }
    }, 250);
    return () => window.clearTimeout(timer);
  }, [config, locale]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(''), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const updateConfig = <K extends keyof ThemeConfig,>(key: K, value: ThemeConfig[K]) => {
    setConfig((current) => ({ ...current, [key]: value }));
  };

  const updateColor = (key: keyof ThemePalette, value: string) => {
    setConfig((current) => ({
      ...current,
      [current.activeMode]: { ...current[current.activeMode], [key]: value },
    }));
  };

  const applyPreset = (presetId: string) => {
    const preset = PRESETS.find((item) => item.id === presetId);
    if (!preset) return;
    setConfig((current) => ({
      ...current,
      light: { ...preset.light },
      dark: { ...preset.dark },
    }));
  };

  const previewModeName = config.activeMode === 'dark' ? text.dark : text.light;

  const exportPackage = async () => {
    try {
      await exportTheme(config, target);
      setToast(text.exportReady);
    } catch (error) {
      console.error('Theme export failed:', error);
      setToast(locale === 'cs' ? 'Export se nepodařil. Zkuste to znovu.' : 'Export failed. Please try again.');
    }
  };

  const resetTheme = () => {
    setConfig({ ...DEFAULT_THEME, light: { ...DEFAULT_THEME.light }, dark: { ...DEFAULT_THEME.dark } });
    setToast(text.resetDone);
  };

  const fontName = useMemo(() => {
    if (config.fontFamily === 'arial') return text.arial;
    if (config.fontFamily === 'segoe') return text.segoe;
    return text.system;
  }, [config.fontFamily, text]);

  return (
    <div className="studio-app" data-studio-mode={preferences.mode} style={{ "--studio-accent": preferences.accent } as CSSProperties}>
      <header className="studio-header">
        <a className="studio-brand" href="#top" aria-label="eShop Theme Studio">
          <span className="brand-mark">e</span>
          <span className="brand-name">eShop</span>
          <span className="brand-divider" />
          <span className="brand-product">THEME STUDIO</span>
        </a>
        <div className="header-right">
          <span className="save-status"><i className={saveState} />{saveState === 'saved' ? text.saved : text.saving}</span>
          <button
            type="button"
            className="studio-mode-toggle"
            aria-label={text.studioMode}
            title={text.studioMode}
            onClick={() => updatePreferences({ mode: preferences.mode === 'dark' ? 'light' : 'dark' })}
          >{preferences.mode === 'dark' ? '☼' : '◐'}</button>
          <label className="ui-accent-control" title={text.uiAccent}>
            <span>UI</span>
            <input type="color" value={preferences.accent} aria-label={text.uiAccent} onChange={(event) => updatePreferences({ accent: event.currentTarget.value })} />
          </label>
          <div className="locale-control" aria-label="Language">
            <button type="button" className={locale === 'cs' ? 'is-active' : ''} onClick={() => setLocale('cs')}>CZ</button>
            <button type="button" className={locale === 'en' ? 'is-active' : ''} onClick={() => setLocale('en')}>EN</button>
          </div>
        </div>
      </header>

      <div className="studio-layout" id="top">
        <aside className="editor-sidebar">
          <div className="sidebar-heading" data-reveal>
            <span className="section-index">01 / SETUP</span>
            <h1>{text.title}</h1>
          </div>

          <section className="editor-section" data-reveal>
            <div className="section-label"><span>01</span>{text.target}</div>
            <div className="target-list">
              {BROWSER_TARGETS.map((browser) => (
                <button
                  key={browser.id}
                  type="button"
                  className={`target-option ${target === browser.id ? 'is-active' : ''}`}
                  onClick={() => setTarget(browser.id)}
                  aria-pressed={target === browser.id}
                >
                  <span className={`target-symbol ${browser.id}`}>{browser.id === 'chrome' ? 'C' : browser.id === 'firefox' ? 'F' : 'G'}</span>
                  <span className="target-copy"><strong>{browser.label}</strong><small>{browser.detail}</small></span>
                  <span className="target-check">{target === browser.id ? '✓' : ''}</span>
                </button>
              ))}
            </div>
            {target === 'opera-gx' && <p className="compatibility-note">{text.operaNotice}</p>}
          </section>

          <section className="editor-section" data-reveal>
            <div className="section-label"><span>02</span>{text.theme}</div>
            <div className="form-stack">
              <label className="text-field">
                <span>{text.themeName}</span>
                <input value={config.name} maxLength={45} onChange={(event) => updateConfig('name', event.currentTarget.value)} />
              </label>
              <label className="text-field">
                <span>{text.description}</span>
                <input value={config.description} maxLength={132} onChange={(event) => updateConfig('description', event.currentTarget.value)} />
              </label>
              <label className="text-field">
                <span>{text.author}</span>
                <input value={config.author} maxLength={48} onChange={(event) => updateConfig('author', event.currentTarget.value)} />
              </label>
            </div>
          </section>

          <section className="editor-section" data-reveal>
            <div className="section-label"><span>03</span>{text.appearance}</div>
            <div className="mode-row">
              <span className="mode-label">{text.colorMode}</span>
              <div className="mode-switch">
                <button type="button" className={config.activeMode === 'light' ? 'is-active' : ''} onClick={() => updateConfig('activeMode', 'light')}>{text.light}</button>
                <button type="button" className={config.activeMode === 'dark' ? 'is-active' : ''} onClick={() => updateConfig('activeMode', 'dark')}>{text.dark}</button>
              </div>
            </div>
          </section>

          <section className="editor-section" data-reveal>
            <div className="section-label"><span>04</span>{text.presets}</div>
            <div className="preset-list">
              {PRESETS.map((preset) => (
                <button key={preset.id} type="button" className="preset-option" onClick={() => applyPreset(preset.id)}>
                  <span className="preset-colors">
                    <i style={{ background: preset[config.activeMode].frame }} />
                    <i style={{ background: preset[config.activeMode].toolbar }} />
                    <i style={{ background: preset[config.activeMode].accent }} />
                  </span>
                  <span>{preset.name}</span>
                </button>
              ))}
            </div>
          </section>

          <section className="editor-section" data-reveal>
            <div className="section-label"><span>05</span>{text.pattern}</div>
            <div className="pattern-picker">
              {PATTERNS.map((pattern) => (
                <button
                  key={pattern.id}
                  type="button"
                  className={'pattern-option ' + (config.backgroundPattern === pattern.id ? 'is-active' : '')}
                  onClick={() => updateConfig('backgroundPattern', pattern.id)}
                  aria-pressed={config.backgroundPattern === pattern.id}
                >
                  <span className={'pattern-swatch pattern-' + pattern.id} />
                  <span>{locale === 'cs' ? pattern.cs : pattern.en}</span>
                </button>
              ))}
            </div>
          </section>

          <section className="editor-section palette-section" data-reveal>
            <div className="section-label"><span>06</span>{text.colors}<span className="section-mode">{previewModeName}</span></div>
            <div className="color-grid">
              {COLOR_FIELDS.map((field) => (
                <ColorField
                  key={field.key}
                  label={locale === 'cs' ? field.cs : field.en}
                  value={palette[field.key]}
                  onChange={(value) => updateColor(field.key, value)}
                />
              ))}
            </div>
          </section>

          <section className="editor-section last-section">
            <div className="section-label"><span>07</span>{text.typography}</div>
            <label className="text-field">
              <span>{text.font}</span>
              <select value={config.fontFamily} onChange={(event) => updateConfig('fontFamily', event.currentTarget.value as ThemeConfig['fontFamily'])}>
                <option value="system">{text.system}</option>
                <option value="arial">Arial</option>
                <option value="segoe">Segoe UI</option>
              </select>
            </label>
          </section>

          <div className="sidebar-bottom">
            <span>eShop · 1.0</span>
            <span>LOCAL FIRST</span>
          </div>
        </aside>

        <main className="workspace">
          <div className="workspace-heading" data-reveal>
            <div>
              <span className="section-index">PREVIEW / 01</span>
              <h2>{text.preview}</h2>
              <p>{text.previewNote}</p>
            </div>
            <div className="workspace-actions">
              <button type="button" className="button button-quiet" onClick={resetTheme}>{text.reset}</button>
              <button type="button" className="button button-primary" onClick={exportPackage}>
                <span className="download-icon">↓</span>{text.export}
              </button>
            </div>
          </div>

          <div className="preview-meta" data-reveal>
            <div className="preview-meta-left">
              <span className="meta-dot" />
              <strong>{activeBrowser.label}</strong>
              <span>{activeBrowser.detail}</span>
            </div>
            <span className="preview-mode">{previewModeName.toUpperCase()} MODE</span>
          </div>

          <BrowserPreview target={target} palette={palette} fontFamily={config.fontFamily} pattern={config.backgroundPattern} copy={text} />

          <div className="workspace-foot" data-reveal>
            <div className="foot-note"><span className="foot-check">✓</span>{text.exportHint}</div>
            <div className="foot-credit">{fontName} <span>·</span> {config.name || 'Untitled theme'}</div>
          </div>
        </main>
      </div>

      {toast && <div className="toast-message" role="status">{toast}</div>}
    </div>
  );
}
