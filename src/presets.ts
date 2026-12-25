import type { ThemePreset } from './types';

export const PRESETS: ThemePreset[] = [
  {
    id: 'graphite',
    name: 'Graphite',
    light: {
      frame: '#d9dedb', toolbar: '#f4f6f4', activeTab: '#ffffff',
      inactiveTabText: '#59615d', toolbarText: '#202622', addressBar: '#e8ece9',
      addressText: '#202622', accent: '#405b48', ntpBackground: '#f2f5f2',
      ntpText: '#202622', ntpLink: '#405b48', buttonBackground: '#e0e6e1',
    },
    dark: {
      frame: '#171b19', toolbar: '#222825', activeTab: '#303833',
      inactiveTabText: '#abb4ad', toolbarText: '#f0f3f0', addressBar: '#171c19',
      addressText: '#f0f3f0', accent: '#93b89b', ntpBackground: '#111613',
      ntpText: '#edf2ee', ntpLink: '#a9cbb0', buttonBackground: '#37423b',
    },
  },
  {
    id: 'paper',
    name: 'Paper',
    light: {
      frame: '#dedbd5', toolbar: '#faf9f6', activeTab: '#ffffff',
      inactiveTabText: '#77736d', toolbarText: '#282723', addressBar: '#eeece7',
      addressText: '#282723', accent: '#8a6c45', ntpBackground: '#f7f5ef',
      ntpText: '#282723', ntpLink: '#88653e', buttonBackground: '#e8e4dc',
    },
    dark: {
      frame: '#282620', toolbar: '#333129', activeTab: '#403d34',
      inactiveTabText: '#b5b0a5', toolbarText: '#f2efe7', addressBar: '#24231e',
      addressText: '#f2efe7', accent: '#d1ad7b', ntpBackground: '#1e1d19',
      ntpText: '#f0ece3', ntpLink: '#d7b987', buttonBackground: '#484437',
    },
  },
  {
    id: 'mono',
    name: 'Mono',
    light: {
      frame: '#d8d8d8', toolbar: '#f5f5f5', activeTab: '#ffffff',
      inactiveTabText: '#696969', toolbarText: '#171717', addressBar: '#e9e9e9',
      addressText: '#171717', accent: '#292929', ntpBackground: '#f4f4f4',
      ntpText: '#171717', ntpLink: '#343434', buttonBackground: '#e2e2e2',
    },
    dark: {
      frame: '#151515', toolbar: '#202020', activeTab: '#303030',
      inactiveTabText: '#a9a9a9', toolbarText: '#f5f5f5', addressBar: '#181818',
      addressText: '#f5f5f5', accent: '#d5d5d5', ntpBackground: '#101010',
      ntpText: '#f5f5f5', ntpLink: '#dedede', buttonBackground: '#383838',
    },
  },
];
