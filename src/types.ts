export type BrowserTarget = 'chrome' | 'firefox' | 'opera-gx';
export type ColorMode = 'light' | 'dark';
export type Locale = 'cs' | 'en';
export type BackgroundPattern = 'none' | 'grid' | 'dots' | 'diagonal';

export interface ThemePalette {
  frame: string;
  toolbar: string;
  activeTab: string;
  inactiveTabText: string;
  toolbarText: string;
  addressBar: string;
  addressText: string;
  accent: string;
  ntpBackground: string;
  ntpText: string;
  ntpLink: string;
  buttonBackground: string;
}

export interface ThemeConfig {
  name: string;
  description: string;
  author: string;
  activeMode: ColorMode;
  fontFamily: 'system' | 'arial' | 'segoe';
  backgroundPattern: BackgroundPattern;
  light: ThemePalette;
  dark: ThemePalette;
}

export interface ThemePreset {
  id: string;
  name: string;
  light: ThemePalette;
  dark: ThemePalette;
}


export interface EditorPreferences {
  target: BrowserTarget;
  locale: Locale;
  mode: ColorMode;
  accent: string;
}
