import type { EditorPreferences, ThemeConfig, ThemePalette } from './types';

export const DEFAULT_THEME: ThemeConfig = {
  name: 'Graphite',
  description: 'A restrained graphite browser theme.',
  author: 'eShop',
  activeMode: 'dark',
  fontFamily: 'system',
  backgroundPattern: 'grid',
  light: {
    frame: '#d9dedb',
    toolbar: '#f4f6f4',
    activeTab: '#ffffff',
    inactiveTabText: '#59615d',
    toolbarText: '#202622',
    addressBar: '#e8ece9',
    addressText: '#202622',
    accent: '#405b48',
    ntpBackground: '#f2f5f2',
    ntpText: '#202622',
    ntpLink: '#405b48',
    buttonBackground: '#e0e6e1',
  },
  dark: {
    frame: '#171b19',
    toolbar: '#222825',
    activeTab: '#303833',
    inactiveTabText: '#abb4ad',
    toolbarText: '#f0f3f0',
    addressBar: '#171c19',
    addressText: '#f0f3f0',
    accent: '#93b89b',
    ntpBackground: '#111613',
    ntpText: '#edf2ee',
    ntpLink: '#a9cbb0',
    buttonBackground: '#37423b',
  },
};

export function readSavedTheme(): ThemeConfig {
  try {
    const raw = localStorage.getItem('eshop.theme.v1');
    if (!raw) return DEFAULT_THEME;
    const value = JSON.parse(raw) as Partial<ThemeConfig>;
    if (
      typeof value.name !== 'string' ||
      !value.light ||
      !value.dark ||
      typeof value.light.frame !== 'string' ||
      typeof value.dark.frame !== 'string'
    ) return DEFAULT_THEME;
    return {
      ...DEFAULT_THEME,
      ...value,
      activeMode: value.activeMode === 'light' ? 'light' : 'dark',
      fontFamily:
        value.fontFamily === 'arial' || value.fontFamily === 'segoe'
          ? value.fontFamily
          : 'system',
      backgroundPattern:
        value.backgroundPattern === 'none' ||
        value.backgroundPattern === 'dots' ||
        value.backgroundPattern === 'diagonal'
          ? value.backgroundPattern
          : 'grid',
      light: { ...DEFAULT_THEME.light, ...value.light },
      dark: { ...DEFAULT_THEME.dark, ...value.dark },
    };
  } catch {
    return DEFAULT_THEME;
  }
}

export function updatePalette(
  palette: ThemePalette,
  key: keyof ThemePalette,
  value: string
): ThemePalette {
  return { ...palette, [key]: value };
}


export const DEFAULT_EDITOR_PREFERENCES = {
  target: 'chrome' as const,
  locale: 'cs' as const,
  mode: 'dark' as const,
  accent: '#b7c8bb',
};

export function readSavedPreferences(): EditorPreferences {
  try {
    const raw = localStorage.getItem('eshop.preferences.v1');
    if (!raw) return DEFAULT_EDITOR_PREFERENCES;
    const value = JSON.parse(raw) as Partial<EditorPreferences>;
    return {
      target: value.target === 'firefox' || value.target === 'opera-gx' ? value.target : 'chrome',
      locale: value.locale === 'en' ? 'en' : 'cs',
      mode: value.mode === 'light' ? 'light' : 'dark',
      accent: typeof value.accent === 'string' && /^#[0-9a-f]{6}$/i.test(value.accent)
        ? value.accent
        : DEFAULT_EDITOR_PREFERENCES.accent,
    };
  } catch {
    return DEFAULT_EDITOR_PREFERENCES;
  }
}
