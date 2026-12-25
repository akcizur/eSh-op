import type { BrowserTarget, ThemeConfig, ThemePalette } from '../types';
import { createZip, type ZipFile, downloadBlob } from './zip';

function rgb(hex: string): [number, number, number] {
  const value = hex.replace('#', '');
  return [
    Number.parseInt(value.slice(0, 2), 16),
    Number.parseInt(value.slice(2, 4), 16),
    Number.parseInt(value.slice(4, 6), 16),
  ];
}

function hsl(hex: string): { h: number; s: number; l: number } {
  const [r8, g8, b8] = rgb(hex);
  const r = r8 / 255, g = g8 / 255, b = b8 / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const delta = max - min;
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;
  if (delta !== 0) {
    s = delta / (1 - Math.abs(2 * l - 1));
    switch (max) {
      case r: h = ((g - b) / delta) % 6; break;
      case g: h = (b - r) / delta + 2; break;
      default: h = (r - g) / delta + 4; break;
    }
    h *= 60;
    if (h < 0) h += 360;
  }
  return { h: Math.round(h), s: Math.round(s * 100), l: Math.round(l * 100) };
}

function slug(value: string): string {
  return value.normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'theme';
}

function safeName(value: string): string {
  return value.trim().slice(0, 45) || 'eShop Theme';
}

function chromeManifest(config: ThemeConfig, palette: ThemePalette) {
  return {
    manifest_version: 3,
    name: safeName(config.name),
    version: '1.0.0',
    description: config.description.slice(0, 132),
    theme: {
      colors: {
        frame: rgb(palette.frame),
        toolbar: rgb(palette.toolbar),
        tab_text: rgb(palette.toolbarText),
        tab_background_text: rgb(palette.inactiveTabText),
        bookmark_text: rgb(palette.toolbarText),
        ntp_background: rgb(palette.ntpBackground),
        ntp_text: rgb(palette.ntpText),
        ntp_link: rgb(palette.ntpLink),
        ntp_section: rgb(palette.toolbar),
        button_background: rgb(palette.buttonBackground),
      },
    },
  };
}

function firefoxColors(palette: ThemePalette) {
  return {
    frame: palette.frame,
    tab_background_text: palette.inactiveTabText,
    tab_selected: palette.activeTab,
    tab_text: palette.toolbarText,
    toolbar: palette.toolbar,
    toolbar_text: palette.toolbarText,
    toolbar_field: palette.addressBar,
    toolbar_field_text: palette.addressText,
    toolbar_field_border: palette.frame,
    toolbar_field_focus: palette.activeTab,
    toolbar_field_text_focus: palette.addressText,
    button_background: palette.buttonBackground,
    button_hover: palette.accent,
    popup: palette.toolbar,
    popup_text: palette.toolbarText,
    ntp_background: palette.ntpBackground,
    ntp_text: palette.ntpText,
  };
}

function operaGxManifest(config: ThemeConfig) {
  const dark = config.dark;
  const light = config.light;
  return {
    name: safeName(config.name),
    description: config.description,
    developer: { name: config.author || 'eShop user' },
    manifest_version: 3,
    mod: {
      license: 'license.txt',
      payload: {
        theme: {
          dark: {
            gx_accent: hsl(dark.accent),
            gx_secondary_base: hsl(dark.frame),
          },
          light: {
            gx_accent: hsl(light.accent),
            gx_secondary_base: hsl(light.frame),
          },
        },
      },
      schema_version: 1,
    },
    version: '1.0',
  };
}

export function buildThemeFiles(config: ThemeConfig, target: BrowserTarget): ZipFile[] {
  let manifest: object;
  let instructions: string;
  if (target === 'chrome') {
    manifest = chromeManifest(config, config[config.activeMode]);
    instructions = [
      'Chrome theme package',
      'Open chrome://extensions and enable Developer mode.',
      'Use Pack extension or load the unpacked folder for local testing.',
      'The package exports the selected light/dark palette.',
    ].join('\n');
  } else if (target === 'firefox') {
    manifest = {
      manifest_version: 2,
      name: safeName(config.name),
      version: '1.0',
      description: config.description,
      browser_specific_settings: {
        gecko: { id: `${slug(config.name)}@eshop-theme.local` },
      },
      theme: { colors: firefoxColors(config.light) },
      dark_theme: { colors: firefoxColors(config.dark) },
    };
    instructions = [
      'Firefox static theme package',
      'Open about:debugging, choose This Firefox, then Load Temporary Add-on.',
      'Select manifest.json from the extracted folder for local testing.',
      'Themes distributed to other users must be signed by Mozilla.',
    ].join('\n');
  } else {
    manifest = operaGxManifest(config);
    instructions = [
      'Opera GX Mod package',
      'This target is for Opera GX, not standard Opera desktop.',
      'Open opera://extensions, enable Developer mode and load the extracted folder.',
      'Then manage the mod in opera://mods.',
      'The package exports color themes only; wallpaper, sounds and shaders are not included.',
    ].join('\n');
  }

  const license = 'Generated by eShop Theme Studio. Theme colors and metadata are provided by the author.';
  return [
    { path: 'manifest.json', content: JSON.stringify(manifest, null, 2) },
    { path: 'INSTALL.txt', content: instructions },
    ...(target === 'opera-gx' ? [{ path: 'license.txt', content: license }] : []),
  ];
}

export function exportTheme(config: ThemeConfig, target: BrowserTarget): void {
  const files = buildThemeFiles(config, target);
  const archive = createZip(files);
  const filename = `eshop-${slug(config.name)}-${target}.zip`;
  downloadBlob(archive, filename);
}
