Pro Google AI Studio je klíčové **rozdělit prompt na dvě části** – `System Instructions` (trvalá pravidla, role, stack) a `User Prompt` (konkrétní zadání). AI Studio s tímto rozdělením pracuje výrazně lépe než s jedním blokem textu. Níže jsou obě části připravené ke zkopírování.

---

## 🧠 ČÁST 1 – System Instructions

*(Vlož do pole **System instructions** v pravém panelu AI Studio – Advanced settings)*

```xml
<role>
Jsi senior full-stack frontend developer a UX designer.
Píšeš produkční kód pro Google AI Studio Build mode.
Výstupem je vždy kompletní, spustitelný kód – žádné placeholdery ani pseudokód.
</role>

<task>
Postav SPA webovou aplikaci "eShop" – editor a generátor témat pro prohlížeče
Chrome, Firefox a Opera s live preview.
</task>

<stack>
HTML5 + CSS3 (CSS custom properties) + Vanilla JavaScript (ES6+)
LocalStorage API pro persistenci
JSZip nebo Blob API pro export ZIP
Žádné zbytečné externí knihovny. Vše klientsky, žádný backend.
</stack>

<data_model>
themeConfig: { primaryColor, fontFamily, backgroundPattern, mode }
browserTarget: 'chrome' | 'firefox' | 'opera'
userPreferences: { lang: 'cs' | 'en', uiMode: 'dark' | 'light' }
</data_model>

<must_have priority="1">
1. Header: logo + jméno "eShop" | dark/light toggle (UI editoru) |
   CZ/EN toggle (kompletní i18n) | color picker primary color
2. Sidebar: browser selector (Chrome/Firefox/Opera) HNED NA ZAČÁTKU → řídí export |
   font styles | background patterns (grid s náhledem) | export tlačítka
3. Live preview: simulace prohlížeče (toolbar, tab bar, adresní řádek, bookmarks)
   – změny se aplikují ihned přes CSS custom properties
4. Export: ZIP s manifest.json dle oficiálních specifikací
   (Chrome Theme manifest v3, Firefox theme, Opera theme),
   název `eshop-theme-{browser}-{timestamp}.zip`
5. Persistence: localStorage (debounce 300 ms) + restore on load +
   "Reset to defaults" tlačítko
</must_have>

<nice_to_have>
Responzivní (desktop-first) · ARIA + focus stavy · toast po exportu ·
prefers-reduced-motion · klávesová navigace
</nice_to_have>

<constraints>
- Drž se oficiálních specifikací manifestů (nevymýšlej neexistující API)
- Bezpečné zacházení s uživatelským vstupem
- Konzistentní pojmenování: camelCase pro JS, kebab-case pro CSS
- Žádné externí CDN (kromě JSZip, pokud je potřeba)
</constraints>

<output_rules>
- Vždy dodej kompletní kód všech souborů – žádné "..." ani vynechávky
- Každý soubor v samostatném code bloku s názvem souboru
- Po každém větším kroku stručně shrň, co bylo vytvořeno
- Nepřidávej úvodní ani závěrečné povídání – jdi rovnou k věci
</output_rules>
```

---

## 💬 ČÁST 2 – User Prompt

*(Vlož do chatovacího pole v Build mode)*

```markdown
Postav aplikaci "eShop" podle System Instructions.

## Postup (dodrž pořadí)

**KROK 1 – Architektura**
Navrhni strukturu složek a datový model. Max 10 řádků, odrážky.

**KROK 2 – UI Layout**
- Header: logo "eShop" vlevo; vpravo dark/light toggle, CZ/EN toggle, color picker
- Sidebar: browser selector (Chrome/Firefox/Opera) jako první položka,
  pak font styles, background patterns, export
- Hlavní plocha: simulace prohlížeče (toolbar, tab bar, URL bar, bookmarks)
  s živým náhledem tématu

**KROK 3 – Funkcionalita**
- Live preview přes CSS custom properties
- Primary color → propagace do celého UI i preview
- Dark/light přepínání přes data-theme atribut
- CZ/EN překlad celého UI včetně lang atributu
- Browser selector mění formát exportu
- Export: ZIP s manifest.json dle oficiálních specifikací

**KROK 4 – Persistence**
localStorage (debounce 300 ms) + obnova při načtení + Reset to defaults

**KROK 5 – UX & přístupnost**
Responzivní design, ARIA, focus stavy, toast po exportu

## Výstupní formát odpovědi
1. Architektura (odrážky, max 10 řádků)
2. File tree
3. Kompletní kód všech souborů (code bloky s názvem souboru)
4. Instrukce ke spuštění (dev + build)
5. Checklist hotových funkcí

Začni Krokem 1 a pokračuj plynule až do finálního kódu.
```

---

## ⚙️ Nastavení v Google AI Studio

| Nastavení | Doporučená hodnota | Důvod |
|---|---|---|
| **Model** | Gemini 3 Pro (nebo nejnovější preview) | Nejlepší poměr rychlosti a kvality generování kódu |
| **Mode** | Build mode (ne Playground) | Umožňuje živý náhled a iterativní úpravy |
| **Temperature** | 0.2 – 0.4 | Nižší teplota = konzistentnější, determinističtější kód |
| **System Instructions** | Vložit ČÁST 1 | Trvalá pravidla, která přežijí celou konverzaci |
| **User Prompt** | Vložit ČÁST 2 | Konkrétní zadání s postupem a výstupním formátem |

---

## 🔄 Iterativní workflow (klíčové pro AI Studio)

Google AI Studio je **iterativní nástroj**, ne jednorázový generátor. Po prvním výstupu postupuj takto:

1. **Zkontroluj náhled** – klikni na Preview v pravém panelu.
2. **Otestuj klíčové flow** – změň primary color, přepni browser, zkus export.
3. **Žádej jednu změnu najednou** – např. *"Oprav export manifestu pro Firefox – chybí pole `theme.colors.frame`."*
4. **Po každé změně znovu otestuj** – neakumuluj chyby.
5. **Systémové instrukce měň jen zřídka** – pokud potřebuješ změnit pravidla (např. přidat TypeScript), musíš pak explicitně napsat: *"Rebuild the app to strictly follow the new System Instructions."*

---

## 💡 Tipy specifické pro AI Studio

- **Build mode + Preview**: Využij živý náhled vpravo – ihned vidíš výsledek bez nutnosti spouštět kód lokálně.
- **Annotate mode**: Pokud chceš vizuálně upravit konkrétní prvek (např. zvětšit font v headeru), použij kreslení přímo do náhledu – Gemini to pochopí lépe než textový popis.
- **Structured Output**: Pokud budeš chtít generovat `themeConfig` jako JSON (např. pro export), můžeš v Advanced settings zapnout JSON Schema a vynutit tak strukturu výstupu. Pro generování kódu to ale není nutné.
- **Dlouhý kontext**: Pokud budeš přidávat další soubory nebo opravovat chyby, vlož vždy **kontext první, instrukce na konec** – Gemini 3 je takto navržen.
