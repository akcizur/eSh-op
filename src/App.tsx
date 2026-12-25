import { useMemo, useState } from 'react';

type Category = 'Vše' | 'USB-C' | 'Lightning' | 'Micro USB';

type Product = {
  id: number;
  name: string;
  from: string;
  to: string;
  category: Exclude<Category, 'Vše'>;
  price: number;
  color: string;
  label?: string;
};

const products: Product[] = [
  { id: 1, name: 'USB-C → USB-A', from: 'USB-C', to: 'USB-A', category: 'USB-C', price: 149, color: 'lime', label: 'Bestseller' },
  { id: 2, name: 'Lightning → USB-C', from: 'Lightning', to: 'USB-C', category: 'Lightning', price: 189, color: 'violet', label: 'Novinka' },
  { id: 3, name: 'USB-C → Micro USB', from: 'USB-C', to: 'Micro USB', category: 'Micro USB', price: 159, color: 'blue' },
  { id: 4, name: 'USB-A → USB-C', from: 'USB-A', to: 'USB-C', category: 'USB-C', price: 139, color: 'coral' },
];

const categories: Category[] = ['Vše', 'USB-C', 'Lightning', 'Micro USB'];
const money = new Intl.NumberFormat('cs-CZ', { style: 'currency', currency: 'CZK', maximumFractionDigits: 0 });
const SHOWCASE_STAGES = [
  {
    src: 'https://www.gstatic.com/aistudio/starter-apps/flask-applet/flask-showcase-studio.webp',
    alt: 'Material Flask standing on honed dark basalt slate in an architectural studio',
    title: 'Alpine Sage Matte',
    sub: 'Powder-coated 18/8 stainless steel',
  },
  {
    src: 'https://www.gstatic.com/aistudio/starter-apps/flask-applet/flask-showcase-river.webp',
    alt: 'Material Flask on a sunlit cedar picnic table beside a clear mountain river',
    title: 'Made for the Outside',
    sub: 'Zero condensation from morning trails to sunny riverbanks',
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

function Logo() {
  return (
    <a className="brand" href="#" aria-label="OBLYROH — domů">
      <span className="brand-symbol" aria-hidden="true"><i /><i /><i /></span>
      <span>OBLYROH<span className="brand-period">.</span></span>
    </a>
  );
}

function AdapterArt({ product, large = false }: { product: Product; large?: boolean }) {
  return (
    <div className={`adapter-art ${product.color}${large ? ' adapter-art-large' : ''}`} aria-hidden="true">
      <span className="art-orbit orbit-one" />
      <span className="art-orbit orbit-two" />
      <div className="connector connector-source"><span className="plug-tip" /><span className="plug-neck" /><span className="plug-body"><i /><i /><i /></span></div>
      <div className="adapter-bridge"><span /></div>
      <div className="connector connector-target"><span className="plug-tip" /><span className="plug-neck" /><span className="plug-body"><i /><i /><i /></span></div>
      <span className="art-plus">+</span>
    </div>
  );
}

function Header({ cartCount, onCart, search, setSearch }: {
  cartCount: number;
  onCart: () => void;
  search: string;
  setSearch: (value: string) => void;
}) {
  const [searchOpen, setSearchOpen] = useState(false);
  return (
    <>
      <div className="announcement"><span className="announcement-spark">✳</span> Doprava zdarma od 699 Kč <span className="announcement-divider">·</span> Malá redukce, velký rozdíl</div>
      <header className="site-header">
        <div className="header-inner">
          <Logo />
          <nav className="main-nav" aria-label="Hlavní navigace">
            <a href="#produkty">Redukce</a>
            <a href="#vyhody">Proč OBLYROH</a>
            <a href="#kontakt">Kontakt</a>
          </nav>
          <div className="header-actions">
            {searchOpen && <label className="search-field"><span className="sr-only">Hledat redukci</span><input autoFocus value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Co hledáte?" onKeyDown={(event) => event.key === 'Escape' && setSearchOpen(false)} /></label>}
            <button className="icon-button search-toggle" aria-label={searchOpen ? 'Zavřít hledání' : 'Otevřít hledání'} onClick={() => setSearchOpen((open) => !open)}><SearchIcon /></button>
            <button className="cart-button" onClick={onCart} aria-label={`Košík, ${cartCount} položek`}><CartIcon /><span className="cart-label">Košík</span><span className="cart-count">{cartCount}</span></button>
          </div>
        </div>
      </header>
    </>
  );
}

function SearchIcon() {
  return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4 4" /></svg>;
}
      <main>
        {/* SECTION 1: Asymmetric Split Hero */}
        <section id="hero" className="hero">
          <canvas
            ref={heroCanvasRef}
            id="hero-gl-canvas"
            className="hero-canvas"
            aria-hidden="true"
          />

          <div className="container hero-grid">
            <div className="hero-copy" data-reveal>
              <h1 className="hero-title">Built for altitude.</h1>
              <p className="hero-sub">
                A sturdy stainless steel bottle made for long trail days and
                everyday commutes, keeping drinks cold or steaming without ever
                sweating in your bag.
              </p>

function CartIcon() {
  return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M3 4h2l2.2 11.1a2 2 0 0 0 2 1.6h8.4a2 2 0 0 0 1.9-1.4L21 9H6" /><circle cx="10" cy="20" r="1" /><circle cx="18" cy="20" r="1" /></svg>;
}

function ProductCard({ product, addToCart }: { product: Product; addToCart: (product: Product) => void }) {
  return (
    <article className="product-card">
      <div className="product-visual">
        <AdapterArt product={product} />
        {product.label && <span className={`product-badge ${product.label === 'Novinka' ? 'badge-new' : ''}`}>{product.label}</span>}
        <button className="quick-add" onClick={() => addToCart(product)} aria-label={`Přidat ${product.name} do košíku`}>+</button>
      </div>
      <div className="product-info">
        <div className="product-category">{product.from} <span>→</span> {product.to}</div>
        <h3>{product.name}</h3>
        <div className="product-bottom"><strong>{money.format(product.price)}</strong><button className="add-link" onClick={() => addToCart(product)}>Přidat <span>↗</span></button></div>
      </div>
    </article>
  );
}
            <div className="hero-stage" data-reveal ref={heroStageRef} id="hero-stage">
              <div
                className="flask-tilt-wrap"
                ref={tiltWrapRef}
                id="flask-tilt-wrap"
              >
                <img
                  src="https://www.gstatic.com/aistudio/starter-apps/flask-applet/flask-cutout.webp"
                  alt="Material Flask 950 ml in matte olive-sage green powder coat with black chug lid"
                  className="flask-hero-img"
                  id="hero-flask-img"
                  data-finish={finish}
                  width={519}
                  height={940}
                />
              </div>
              <div className="flask-shadow" ref={shadowRef} aria-hidden="true" />

function CartDrawer({ items, close, changeQuantity }: {
  items: { product: Product; quantity: number }[];
  close: () => void;
  changeQuantity: (id: number, difference: number) => void;
}) {
  const total = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  return (
    <div className="drawer-layer" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && close()}>
      <aside className="cart-drawer" role="dialog" aria-modal="true" aria-labelledby="cart-title">
        <div className="drawer-header"><div><span className="eyebrow">VÁŠ VÝBĚR</span><h2 id="cart-title">Košík <span>({items.reduce((sum, item) => sum + item.quantity, 0)})</span></h2></div><button className="close-button" onClick={close} aria-label="Zavřít košík">×</button></div>
        {items.length === 0 ? <div className="empty-cart"><span className="empty-icon">↗</span><h3>Zatím je tu prázdno.</h3><p>Najděte tu správnou redukci a propojte, co patří k sobě.</p><button className="button button-dark" onClick={close}>Prohlédnout redukce <span>↗</span></button></div> :
          <><div className="cart-items">{items.map(({ product, quantity }) => <div className="cart-item" key={product.id}><AdapterArt product={product} /><div className="cart-item-info"><span>{product.from} → {product.to}</span><strong>{product.name}</strong><b>{money.format(product.price * quantity)}</b><div className="quantity"><button aria-label={`Odebrat jeden kus ${product.name}`} onClick={() => changeQuantity(product.id, -1)}>−</button><span>{quantity}</span><button aria-label={`Přidat jeden kus ${product.name}`} onClick={() => changeQuantity(product.id, 1)}>+</button></div></div></div>)}</div>
            <div className="cart-summary"><div><span>Mezisoučet</span><strong>{money.format(total)}</strong></div><p>Objednávky a platby zatím nejsou propojené.</p><button className="button button-dark button-wide" disabled>Objednávkový formulář připravujeme</button></div></>}
      </aside>
    </div>
  );
}

function App() {
  const [category, setCategory] = useState<Category>('Vše');
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState<{ product: Product; quantity: number }[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [notice, setNotice] = useState('');

  const visibleProducts = useMemo(() => products.filter((product) => {
    const matchesCategory = category === 'Vše' || product.category === category;
    const matchesSearch = `${product.name} ${product.from} ${product.to}`.toLowerCase().includes(search.trim().toLowerCase());
    return matchesCategory && matchesSearch;
  }), [category, search]);
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  function addToCart(product: Product) {
    setCart((items) => {
      const existing = items.find((item) => item.product.id === product.id);
      return existing
        ? items.map((item) => item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item)
        : [...items, { product, quantity: 1 }];
    });
    setNotice(`${product.name} přidáno do košíku`);
    window.setTimeout(() => setNotice(''), 2600);
  }

  function changeQuantity(id: number, difference: number) {
    setCart((items) => items.map((item) => item.product.id === id ? { ...item, quantity: item.quantity + difference } : item).filter((item) => item.quantity > 0));
  }

  return (
    <>
      <Header cartCount={cartCount} onCart={() => setCartOpen(true)} search={search} setSearch={setSearch} />
      <main>
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-grid">
            <div className="hero-copy"><span className="eyebrow hero-eyebrow"><span className="eyebrow-dot" /> PŘIPOJENÍ BEZ KOMPROMISŮ</span>
              <h1 id="hero-title">Ať do sebe<br />věci <span>zapadnou.</span></h1>
              <p>Malé redukce. Velká kompatibilita. Propojíme vaše zařízení bez zbytečných komplikací.</p>
              <a className="button button-lime" href="#produkty">Najít svou redukci <span>↗</span></a>
              <div className="hero-proof"><span className="proof-mark">✓</span> Vše, co potřebujete. Nic navíc.</div>
            </div>
            <div className="hero-art-wrap"><div className="hero-sticker">MALÉ<br />ALE<br /><b>ŠIKOVNÉ</b><span>✳</span></div><AdapterArt product={products[0]} large /><div className="hero-caption"><span>USB-C</span><span className="caption-line" /><span>USB-A</span></div><span className="hero-spark spark-a">✳</span><span className="hero-spark spark-b">✳</span></div>
          </div>
          <div className="hero-bottom"><span>TECH, KTERÁ SI ROZUMÍ.</span><span>01 — 04 <i /></span></div>
        </section>

        <section className="benefit-strip" id="vyhody" aria-label="Výhody OBLYROH">
          <div><span className="benefit-icon">↗</span><p><strong>Propojí bez řečí</strong><small>Jednoduše. Tak, jak má.</small></p></div>
          <div><span className="benefit-icon">✳</span><p><strong>Malý formát, velká věc</strong><small>Šikovný doplněk do kapsy.</small></p></div>
          <div><span className="benefit-icon">♡</span><p><strong>Pečlivě vybráno</strong><small>Jen redukce, co dávají smysl.</small></p></div>
        </section>

        <section className="products-section" id="produkty" aria-labelledby="products-title">
          <div className="section-heading"><div><span className="eyebrow">VYBERTE SI SVÉ SPOJENÍ</span><h2 id="products-title">Správná redukce.<br /><span>Žádné drama.</span></h2></div><p>Od USB-C po Micro USB — vyberte si adaptér, který dá vašim zařízením společnou řeč.</p></div>
          <div className="catalog-controls"><div className="category-tabs" role="group" aria-label="Filtrovat podle typu konektoru">{categories.map((item) => <button key={item} className={category === item ? 'category-tab is-active' : 'category-tab'} aria-pressed={category === item} onClick={() => setCategory(item)}>{item}</button>)}</div><span className="result-count">{visibleProducts.length} {visibleProducts.length === 1 ? 'produkt' : visibleProducts.length < 5 ? 'produkty' : 'produktů'}</span></div>
          {visibleProducts.length > 0 ? <div className="product-grid">{visibleProducts.map((product) => <ProductCard key={product.id} product={product} addToCart={addToCart} />)}</div> : <div className="no-results"><span>↗</span><p>Tuhle kombinaci jsme nenašli. Zkuste jiné hledání.</p></div>}
        </section>

        <section className="compatibility">
          <div className="compat-copy"><span className="eyebrow">JEDNODUCHÉ JAKO A → B</span><h2>Dvě koncovky.<br /><span>Spousta možností.</span></h2><p>Nejste si jistí, co potřebujete? Začněte tím, co máte, a vyberte konektor, který hledáte. Správná redukce už na vás čeká.</p><a href="#produkty" className="text-link">Prohlédnout všechny redukce <span>↗</span></a></div>
          <div className="compat-visual"><span className="compat-label label-left">ZAŘÍZENÍ, KTERÉ MÁTE</span><div className="compat-card"><span className="compat-port port-usbc"><i /><i /><i /></span><span className="compat-arrow">⟶</span><span className="compat-port port-usba"><i /><i /><i /></span></div><span className="compat-label label-right">KONEKTOR, KTERÝ POTŘEBUJETE</span><span className="compat-spark">✳</span></div>
        </section>
        {/* SECTION 3: Interactive Thermal Comparison Slider */}
        <section id="thermal" className="thermal-section">
          <div className="container thermal-grid">
            <div
              className="comparison-wrap" data-reveal
              ref={compWrapRef}
              id="comparison-wrap"
              onPointerDown={handleCompPointerDown}
              onPointerMove={handleCompPointerMove}
              onPointerUp={handleCompPointerUp}
              onPointerCancel={handleCompPointerUp}
            >
              <div className="comparison-layer comparison-hot">
                <img
                  src="https://www.gstatic.com/aistudio/starter-apps/flask-applet/flask-thermal-hot.webp"
                  alt="Material Flask in warm alpine sunrise light"
                  className="comparison-img"
                />
              </div>

              <div
                className="comparison-layer comparison-cold"
                id="comparison-cold"
                style={{
                  clipPath: `inset(0 ${100 - splitPct}% 0 0)`,
                  transition: splitAnimate
                    ? 'clip-path 380ms var(--ease-out)'
                    : 'none',
                }}
              >
                <img
                  src="https://www.gstatic.com/aistudio/starter-apps/flask-applet/flask-thermal-cold.webp"
                  alt="Material Flask dry on frost-covered alpine ledge in sub-zero air"
                  className="comparison-img"
                />
              </div>

              <div
                className={`comparison-handle${
                  splitPct <= 2 || splitPct >= 98 ? ' is-edge' : ''
                }`}
                id="comparison-handle"
                role="slider"
                tabIndex={0}
                aria-label="Compare cold and hot insulation"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(splitPct)}
                style={{
                  left: `clamp(22px, ${splitPct}%, calc(100% - 22px))`,
                  transition: splitAnimate
                    ? 'left 380ms var(--ease-out)'
                    : 'none',
                }}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowLeft') updateSplit(splitPct - 8, true);
                  if (e.key === 'ArrowRight') updateSplit(splitPct + 8, true);
                }}
              >
                <div className="handle-line" />
                <div className="handle-knob">
                  <svg
                    width="19"
                    height="19"
                    viewBox="0 0 256 256"
                    fill="none"
                    aria-hidden="true"
                  >
                    <polyline
                      points="176 144 208 176 176 208"
                      stroke="currentColor"
                      strokeWidth="20"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <line
                      x1="48"
                      y1="176"
                      x2="208"
                      y2="176"
                      stroke="currentColor"
                      strokeWidth="20"
                      strokeLinecap="round"
                    />
                    <polyline
                      points="80 112 48 80 80 48"
                      stroke="currentColor"
                      strokeWidth="20"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <line
                      x1="208"
                      y1="80"
                      x2="48"
                      y2="80"
                      stroke="currentColor"
                      strokeWidth="20"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>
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
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-inner" data-reveal>
          <span className="footer-brand">Material</span>
          <span className="footer-tag">Built for altitude.</span>
          <span className="footer-copy">© 2026 Material</span>
        </div>
      </footer>

        <section className="newsletter" id="kontakt"><span className="newsletter-spark">✳</span><div><span className="eyebrow">OBČAS DOBRÉ SPOJENÍ</span><h2>Novinky bez <span>spamu.</span></h2><p>Jen nové vychytávky a občas něco navíc. Žádné zbytečnosti.</p></div><a className="button button-light" href="mailto:ahoj@oblyroh.cz">Napište nám <span>↗</span></a></section>
      </main>
      <footer className="site-footer"><div className="footer-main"><Logo /><p>Malé věci, které spojují.<br />OBLYROH — technika s lehkostí.</p><a href="mailto:ahoj@oblyroh.cz">ahoj@oblyroh.cz <span>↗</span></a></div><div className="footer-bottom"><span>© 2026 OBLYROH. Všechna práva vyhrazena.</span><span>Navrženo pro každodenní spojení <b>✳</b></span></div></footer>
      {notice && <div className="toast" role="status"><span>✓</span>{notice}<button onClick={() => setCartOpen(true)}>Zobrazit košík ↗</button></div>}
      {cartOpen && <CartDrawer items={cart} close={() => setCartOpen(false)} changeQuantity={changeQuantity} />}
    </>
  );
}

export default App;
