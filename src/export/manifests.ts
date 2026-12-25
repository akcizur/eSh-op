import type { BackgroundPattern, BrowserTarget, ThemeConfig, ThemePalette } from '../types';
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

async function renderPattern(
  pattern: BackgroundPattern,
  palette: ThemePalette,
  width = 1920,
  height = 1080,
  backgroundColor = palette.ntpBackground,
  foregroundColor = palette.ntpText
): Promise<Uint8Array | null> {
  if (pattern === 'none') return null;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas 2D context is unavailable.');

  context.fillStyle = backgroundColor;
  context.fillRect(0, 0, canvas.width, canvas.height);
  const [r, g, b] = rgb(foregroundColor);
  context.strokeStyle = `rgba(${r}, ${g}, ${b}, 0.095)`;
  context.fillStyle = `rgba(${r}, ${g}, ${b}, 0.12)`;
  context.lineWidth = 1;

  if (pattern === 'grid') {
    for (let x = 0; x <= canvas.width; x += 40) {
      context.beginPath();
      context.moveTo(x, 0);
      context.lineTo(x, canvas.height);
      context.stroke();
    }
    for (let y = 0; y <= canvas.height; y += 40) {
      context.beginPath();
      context.moveTo(0, y);
      context.lineTo(canvas.width, y);
      context.stroke();
    }
  } else if (pattern === 'dots') {
    for (let x = 12; x < canvas.width; x += 28) {
      for (let y = 12; y < canvas.height; y += 28) {
        context.beginPath();
        context.arc(x, y, 1.15, 0, Math.PI * 2);
        context.fill();
      }
    }
  } else {
    context.lineWidth = 1;
    for (let x = -canvas.height; x < canvas.width + canvas.height; x += 36) {
      context.beginPath();
      context.moveTo(x, 0);
      context.lineTo(x - canvas.height, canvas.height);
      context.stroke();
    }
  }

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((result) => {
      if (result) resolve(result);
      else reject(new Error('Could not render the pattern image.'));
    }, 'image/png');
  });
  return new Uint8Array(await blob.arrayBuffer());
}

async function renderOperaIcon(config: ThemeConfig): Promise<Uint8Array> {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas 2D context is unavailable.');

  context.fillStyle = config.dark.frame;
  context.fillRect(0, 0, 512, 512);
  context.fillStyle = config.dark.accent;
  context.beginPath();
  context.arc(256, 256, 190, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = config.dark.frame;
  context.font = '700 260px system-ui, sans-serif';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillText('e', 250, 258);

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((result) => {
      if (result) resolve(result);
      else reject(new Error('Could not render the Opera GX mod icon.'));
    }, 'image/png');
  });
  return new Uint8Array(await blob.arrayBuffer());
}

function chromeManifest(config: ThemeConfig, palette: ThemePalette, includePattern: boolean) {
  return {
    manifest_version: 3,
    name: safeName(config.name),
    version: '1.0.0',
    description: config.description.slice(0, 132),
    theme: {
      ...(includePattern ? { images: { theme_ntp_background: 'images/ntp_background.png' } } : {}),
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
      ...(includePattern ? { properties: { ntp_background_alignment: 'center', ntp_background_repeat: 'no-repeat' } } : {}),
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
    button_background_hover: palette.accent,
    button_background_active: palette.buttonBackground,
    popup: palette.toolbar,
    popup_text: palette.toolbarText,
    ntp_background: palette.ntpBackground,
    ntp_text: palette.ntpText,
  };
}

function operaGxManifest(config: ThemeConfig, includePattern: boolean) {
  const dark = config.dark;
  const light = config.light;
  return {
    name: safeName(config.name),
    description: config.description,
    developer: { name: config.author || 'eShop user' },
    icons: { '512': 'icon_512.png' },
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
        ...(includePattern ? {
          wallpaper: {
            dark: {
              image: 'wallpaper/dark.png',
              text_color: dark.ntpText,
              text_shadow: dark.frame,
            },
            light: {
              image: 'wallpaper/light.png',
              text_color: light.ntpText,
              text_shadow: light.frame,
            },
          },
        } : {}),
      },
      schema_version: 1,
    },
    version: '1.0',
  };
}

export async function buildThemeFiles(config: ThemeConfig, target: BrowserTarget): Promise<ZipFile[]> {
  const pattern = config.backgroundPattern ?? 'none';
  const includePattern = pattern !== 'none';
  const files: ZipFile[] = [];
  let manifest: object;
  let instructions: string;

  if (target === 'chrome') {
    const activePalette = config[config.activeMode];
    manifest = chromeManifest(config, activePalette, includePattern);
    if (includePattern) {
      const image = await renderPattern(pattern, activePalette);
      if (image) files.push({ path: 'images/ntp_background.png', content: image });
    }
    instructions = [
      'Chrome theme package',
      'Open chrome://extensions and enable Developer mode.',
      'Use Pack extension or load the unpacked folder for local testing.',
      'The selected light/dark palette is exported.',
      includePattern ? 'The selected background pattern is included as the New Tab background image.' : 'No background image is included.',
    ].join('\n');
  } else if (target === 'firefox') {
    if (includePattern) {
      const [lightImage, darkImage] = await Promise.all([
        renderPattern(pattern, config.light, 1920, 200, config.light.frame, config.light.toolbarText),
        renderPattern(pattern, config.dark, 1920, 200, config.dark.frame, config.dark.toolbarText),
      ]);
      if (lightImage) files.push({ path: 'images/theme_frame_light.png', content: lightImage });
      if (darkImage) files.push({ path: 'images/theme_frame_dark.png', content: darkImage });
    }
    manifest = {
      manifest_version: 2,
      name: safeName(config.name),
      version: '1.0',
      description: config.description,
      browser_specific_settings: {
        gecko: { id: `${slug(config.name)}@eshop-theme.local` },
      },
      theme: {
        ...(includePattern ? { images: { theme_frame: 'images/theme_frame_light.png' } } : {}),
        colors: firefoxColors(config.light),
      },
      dark_theme: {
        ...(includePattern ? { images: { theme_frame: 'images/theme_frame_dark.png' } } : {}),
        colors: firefoxColors(config.dark),
      },
    };
    instructions = [
      'Firefox static theme package',
      'Open about:debugging, choose This Firefox, then Load Temporary Add-on.',
      'Select manifest.json from the extracted folder for local testing.',
      'The pattern is used as the theme frame image; Firefox themes do not replace the New Tab page background.',
      'Themes distributed to other users must be signed by Mozilla.',
    ].join('\n');
  } else {
    files.push({ path: 'icon_512.png', content: await renderOperaIcon(config) });
    if (includePattern) {
      const [darkImage, lightImage] = await Promise.all([
        renderPattern(pattern, config.dark),
        renderPattern(pattern, config.light),
      ]);
      if (darkImage) files.push({ path: 'wallpaper/dark.png', content: darkImage });
      if (lightImage) files.push({ path: 'wallpaper/light.png', content: lightImage });
    }
    manifest = operaGxManifest(config, includePattern);
    instructions = [
      'Opera GX Mod package',
      'This target is for Opera GX, not standard Opera desktop.',
      'Open opera://extensions, enable Developer mode and load the extracted folder.',
      'Then manage the mod in opera://mods.',
      includePattern ? 'The selected pattern is included as light and dark wallpapers.' : 'No wallpaper is included.',
      'This package exports theme colors and an optional pattern wallpaper; sounds and shaders are not included.',
    ].join('\n');
  }

  files.unshift(
    { path: 'manifest.json', content: JSON.stringify(manifest, null, 2) },
    { path: 'INSTALL.txt', content: instructions }
  );
  if (target === 'opera-gx') {
    files.push({ path: 'license.txt', content: 'Generated by eShop Theme Studio. Theme colors and metadata are provided by the author.' });
  }
  return files;
}

export async function exportTheme(config: ThemeConfig, target: BrowserTarget): Promise<void> {
  const files = await buildThemeFiles(config, target);
  const archive = createZip(files);
  const filename = `eshop-${slug(config.name)}-${target}.zip`;
  downloadBlob(archive, filename);
}
