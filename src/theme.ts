import type { ThemeConfig, ThemePalette } from './types';

export const DEFAULT_THEME: ThemeConfig = {
  name: 'Graphite',
  description: 'A restrained graphite browser theme.',
  author: 'eShop',
  activeMode: 'dark',
  fontFamily: 'system',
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
