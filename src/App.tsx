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
  {
    src: 'https://www.gstatic.com/aistudio/starter-apps/flask-applet/flask-showcase-trail.webp',
    alt: 'Material Flask resting on a sunlit granite boulder overlooking golden alpine meadows',
    title: 'Machined Steel Collar',
    sub: 'Leakproof chug lid built to take a knock',
  },
  {
    src: 'https://www.gstatic.com/aistudio/starter-apps/flask-applet/flask-showcase-lake.webp',
    alt: 'Material Flask on a stone lakeside dock at dusk overlooking calm alpine water',
    title: 'All-Day Carry',
    sub: 'Built to go from sunny ridge hikes to quiet evening camp',
  },
];

export default function App() {
  // Always open in light mode regardless of browser dark-mode preference
  const [theme, setTheme] = useState<'dark' | 'light'>('light');
  const [finish, setFinish] = useState<FinishId>('sage');
  const [size, setSize] = useState<SizeLabel>('950 ml');
  const [price, setPrice] = useState<number>(48);
  const [activeStage, setActiveStage] = useState<number>(0);
  const [captionBlur, setCaptionBlur] = useState<boolean>(false);
  const [splitPct, setSplitPct] = useState<number>(50);
  const [splitAnimate, setSplitAnimate] = useState<boolean>(false);
  const [bag, setBag] = useState<BagItem[]>([]);
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [checkedOut, setCheckedOut] = useState<boolean>(false);

  const heroCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const specsCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const heroStageRef = useRef<HTMLDivElement | null>(null);
  const tiltWrapRef = useRef<HTMLDivElement | null>(null);
  const shadowRef = useRef<HTMLDivElement | null>(null);
  const showcaseRef = useRef<HTMLElement | null>(null);
  const frameRefs = useRef<(HTMLElement | null)[]>([]);
  const bentoGridRef = useRef<HTMLDivElement | null>(null);
  const compWrapRef = useRef<HTMLDivElement | null>(null);
  const isDraggingRef = useRef<boolean>(false);
  const stageIdxRef = useRef<number>(0);
  const stageTimerRef = useRef<number | null>(null);
  const checkoutTimerRef = useRef<number | null>(null);
  const selectedConfigRef = useRef<{
    finish: FinishId;
    size: SizeLabel;
    price: number;
  }>({ finish: 'sage', size: '950 ml', price: 48 });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    const cleanupHeroGl = initHeroCanvas(heroCanvasRef.current);
    const cleanupSpecsGl = initSpecsCanvas(specsCanvasRef.current);

    let lenis: InstanceType<typeof Lenis> | null = null;
    let lenisTicker: ((time: number) => void) | null = null;
    if (!prefersReduced) {
      lenis = new Lenis({
        // Lower lerp creates a longer, more natural inertial tail after each wheel input.
        lerp: 0.085,
        smoothWheel: true,
        wheelMultiplier: 0.9,
        touchMultiplier: 1.05,
        anchors: true,
        autoRaf: false,
      });
      lenis.on('scroll', ScrollTrigger.update);
      lenisTicker = (time: number) => {
        lenis?.raf(time * 1000);
      };
      gsap.ticker.add(lenisTicker);
      gsap.ticker.lagSmoothing(0);
    }

    let targetRotX = 0;
    let targetRotY = 0;
    let curRotX = 0;
    let curRotY = 0;
    let velX = 0;
    let velY = 0;
    let tiltTicker: (() => void) | null = null;

    const heroStage = heroStageRef.current;
    const onHeroMove = (e: PointerEvent) => {
      if (!heroStage) return;
      const rect = heroStage.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      targetRotY = nx * 14;
      targetRotX = -ny * 10;
    };
    const onHeroLeave = () => {
      targetRotX = 0;
      targetRotY = 0;
    };

    if (heroStage && tiltWrapRef.current && !prefersReduced) {
      heroStage.addEventListener('pointermove', onHeroMove);
      heroStage.addEventListener('pointerleave', onHeroLeave);
      tiltTicker = () => {
        const ax = (targetRotX - curRotX) * 0.08;
        const ay = (targetRotY - curRotY) * 0.08;
        velX = (velX + ax) * 0.82;
        velY = (velY + ay) * 0.82;
        curRotX += velX;
        curRotY += velY;
        if (tiltWrapRef.current) {
          tiltWrapRef.current.style.transform = `rotateX(${curRotX.toFixed(2)}deg) rotateY(${curRotY.toFixed(2)}deg)`;
        }
        if (shadowRef.current) {
          shadowRef.current.style.transform = `translateX(${(-curRotY * 1.4).toFixed(1)}px) scale(${1 - Math.abs(curRotX) * 0.01})`;
        }
      };
      gsap.ticker.add(tiltTicker);
    }

    const gsapCtx = gsap.context(() => {
      if (prefersReduced) return;

      const frames = frameRefs.current.filter(
        (el): el is HTMLElement => el !== null
      );
      if (showcaseRef.current && frames.length === 4) {
        // Explicit dwell + wipe cadence: caption advances only once incoming image is >= 90% revealed
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: showcaseRef.current,
            start: 'top top',
            end: '+=280%',
            pin: true,
            scrub: 0.65,
            onUpdate: (self: { progress: number }) => {
              const t = self.progress * 3.5;
              let nextIdx = 0;
              if (t >= 3.07) nextIdx = 3;
              else if (t >= 2.02) nextIdx = 2;
              else if (t >= 0.97) nextIdx = 1;

              if (nextIdx !== stageIdxRef.current) {
                stageIdxRef.current = nextIdx;
                setCaptionBlur(true);
                if (stageTimerRef.current !== null) {
                  window.clearTimeout(stageTimerRef.current);
                }
                stageTimerRef.current = window.setTimeout(() => {
                  stageTimerRef.current = null;
                  setActiveStage(nextIdx);
                  setCaptionBlur(false);
                }, 100);
              }
            },
          },
        });

        const wipeStarts = [0.25, 1.3, 2.35];
        frames.forEach((frame, i) => {
          if (i === 0) return;
          tl.fromTo(
            frame,
            { clipPath: 'inset(0 0 0 100%)' },
            { clipPath: 'inset(0 0 0 0%)', ease: 'none', duration: 0.8 },
            wipeStarts[i - 1]
          );
        });
        tl.set({}, {}, 3.5);
      }

      const revealTargets = gsap.utils.toArray<HTMLElement>('[data-reveal]');
      revealTargets.forEach((element) => {
        const tileIndex = element.closest('.bento-grid')
          ? Array.from(element.parentElement?.children ?? []).indexOf(element)
          : 0;

        gsap.fromTo(
          element,
          { autoAlpha: 0, y: 26 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.72,
            delay: tileIndex * 0.075,
            ease: 'power3.out',
            overwrite: 'auto',
            scrollTrigger: {
              trigger: element,
              start: 'top 88%',
              end: 'bottom 14%',
              // Play on entry, reverse on exit, and repeat in both directions.
              toggleActions: 'play reverse play reverse',
              invalidateOnRefresh: true,
            },
          }
        );
      });
    });

    return () => {
      if (stageTimerRef.current !== null) {
        window.clearTimeout(stageTimerRef.current);
        stageTimerRef.current = null;
      }
      if (checkoutTimerRef.current !== null) {
        window.clearTimeout(checkoutTimerRef.current);
        checkoutTimerRef.current = null;
      }
      cleanupHeroGl();
      cleanupSpecsGl();
      gsapCtx.revert();
      if (tiltTicker) gsap.ticker.remove(tiltTicker);
      if (lenisTicker) gsap.ticker.remove(lenisTicker);
      lenis?.destroy();
      heroStage?.removeEventListener('pointermove', onHeroMove);
      heroStage?.removeEventListener('pointerleave', onHeroLeave);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && drawerOpen) {
        setDrawerOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen]);

  const selectStage = (idx: number) => {
    stageIdxRef.current = idx;
    setCaptionBlur(true);
    if (stageTimerRef.current !== null) {
      window.clearTimeout(stageTimerRef.current);
    }
    stageTimerRef.current = window.setTimeout(() => {
      stageTimerRef.current = null;
      setActiveStage(idx);
      setCaptionBlur(false);
    }, 110);
    frameRefs.current.forEach((frame, i) => {
      if (!frame) return;
      frame.style.clipPath =
        i <= idx ? 'inset(0 0 0 0%)' : 'inset(0 0 0 100%)';
    });
  };

  const updateSplit = (pct: number, animate: boolean) => {
    const clamped = Math.max(0, Math.min(100, pct));
    setSplitAnimate(animate);
    setSplitPct(clamped);
  };

  const handleCompPointerDown = (e: {
    currentTarget: HTMLDivElement;
    pointerId: number;
    clientX: number;
  }) => {
    isDraggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    const rect = e.currentTarget.getBoundingClientRect();
    updateSplit(((e.clientX - rect.left) / rect.width) * 100, false);
  };

  const handleCompPointerMove = (e: {
    currentTarget: HTMLDivElement;
    clientX: number;
  }) => {
    if (!isDraggingRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    updateSplit(((e.clientX - rect.left) / rect.width) * 100, false);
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

            <div className="thermal-copy" data-reveal>
              <h2 className="section-title">Icy cold or piping hot.</h2>
              <p className="section-sub">
                Thick double-wall steel keeps water icy for 24 hours and morning
                coffee steaming for 12, while the outside stays completely dry.
              </p>

              <div
                className="segmented-control"
                role="tablist"
                aria-label="Thermal performance"
              >
                <button
                  type="button"
                  role="tab"
                  className={`seg-btn${splitPct >= 98 ? ' is-active' : ''}`}
                  aria-selected={splitPct >= 98}
                  onClick={() => updateSplit(100, true)}
                >
                  24h Cold
                </button>
                <button
                  type="button"
                  role="tab"
                  className={`seg-btn${splitPct <= 2 ? ' is-active' : ''}`}
                  aria-selected={splitPct <= 2}
                  onClick={() => updateSplit(0, true)}
                >
                  12h Hot
                </button>
              </div>

              <div className="thermal-metrics">
                <div className="metric-item">
                  <span className="metric-value">4°C</span>
                  <span className="metric-label">Cold retention</span>
                </div>
                <div className="metric-item">
                  <span className="metric-value">85°C</span>
                  <span className="metric-label">Heat retention</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 4: Asymmetric 3-Tile Editorial Bento */}
        <section id="craft" className="bento-section">
          <div className="container">
            <div className="section-header-stack" data-reveal>
              <h2 className="section-title">Engineered to endure.</h2>
            </div>

            <div className="bento-grid" ref={bentoGridRef}>
              <article className="bento-tile bento-tall reveal-tile" data-reveal>
                <img
                  src="https://www.gstatic.com/aistudio/starter-apps/flask-applet/flask-bento-lid.webp"
                  alt="Close-up of threaded black chug cap and brushed steel neck"
                  className="bento-img"
                />
                <div className="bento-footer">
                  <h3 className="bento-title">Leakproof Chug Lid</h3>
                  <p className="bento-sub">
                    Dual-threaded seal with integrated carry loop
                  </p>
                </div>
              </article>

              <article className="bento-tile bento-top reveal-tile" data-reveal>
                <img
                  src="https://www.gstatic.com/aistudio/starter-apps/flask-applet/flask-bento-sunny.webp"
                  alt="Matte olive-sage green powder coat resting on sunlit trail timber"
                  className="bento-img"
                />
                <div className="bento-footer">
                  <h3 className="bento-title">Powder Coat</h3>
                  <p className="bento-sub">
                    Tactile matte grip that never slips wet
                  </p>
                </div>
              </article>

              <article className="bento-tile bento-bottom reveal-tile" data-reveal>
                <canvas
                  ref={specsCanvasRef}
                  id="specs-gl-canvas"
                  className="specs-canvas"
                  aria-hidden="true"
                />
                <div className="bento-footer bento-footer-specs">
                  <div>
                    <h3 className="bento-title">950 ml</h3>
                    <p className="bento-sub">520 g empty weight</p>
                  </div>
                  <span className="spec-badge">18/8 Steel</span>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* SECTION 5: Interactive Finish & Size Configurator + Order */}
        <section id="order" className="order-section">
          <div className="container order-grid">
            <div className="order-preview" data-reveal id="order-preview">
              <div className="order-plinth" aria-hidden="true" />
              <img
                src="https://www.gstatic.com/aistudio/starter-apps/flask-applet/flask-order-cutout.webp"
                alt="Configured Material Flask three-quarter preview"
                className="order-flask-img"
                id="order-flask-img"
                data-finish={finish}
                width={519}
                height={940}
                style={{ transform: `scale(${activeScale})` }}
              />
            </div>

            <div className="order-panel" data-reveal>
              <h2 className="section-title">Material Flask</h2>
              <p className="order-price" id="order-price">
                ${price}
              </p>

              <div className="config-group">
                <span className="config-label">Finish</span>
                <div className="option-row" id="order-finish-row">
                  {(Object.keys(FINISH_META) as FinishId[]).map((key) => {
                    const meta = FINISH_META[key];
                    return (
                      <button
                        key={key}
                        type="button"
                        className={`pill-option${
                          finish === key ? ' is-active' : ''
                        }`}
                        onClick={() => selectFinish(key)}
                      >
                        <span
                          className="dot"
                          style={{ background: meta.dot }}
                        />
                        {meta.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="config-group">
                <span className="config-label">Capacity</span>
                <div className="option-row" id="order-size-row">
                  {SIZE_OPTIONS.map((opt) => (
                    <button
                      key={opt.size}
                      type="button"
                      className={`pill-option${
                        size === opt.size ? ' is-active' : ''
                      }`}
                      onClick={() => {
                        selectSize(opt.size, opt.price);
                      }}
                    >
                      {opt.size}
                    </button>
                  ))}
                </div>
              </div>

              <div className="spec-list">
                <div className="spec-row">
                  <span className="spec-key">Insulation</span>
                  <span className="spec-val">24h cold, 12h hot</span>
                </div>
                <div className="spec-row">
                  <span className="spec-key">Steel</span>
                  <span className="spec-val">18/8 pro-grade double wall</span>
                </div>
                <div className="spec-row">
                  <span className="spec-key">Warranty</span>
                  <span className="spec-val">Lifetime replacement</span>
                </div>
              </div>

              <button
                type="button"
                className="btn btn-primary btn-full magnetic-btn"
                id="add-to-bag-btn"
                onClick={addToBag}
              >
                <span className="btn-label" id="add-to-bag-label">
                  Add to Bag - ${price}
                </span>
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
