import type { RoomStyle } from '@/lib/model';

/** Colours and choices for one bedroom. The same things stand in the same places in every style. */
export interface Look {
  wall: string; wall2: string; shadow: string; mould: string; trim: string; base: string;
  floor: string[]; gap: string; floorKind: 'herringbone' | 'planks' | 'tatami'; wallKind: 'panels' | 'plain' | 'posts';
  wood: string; wood2: string; dark: string; metal: string; metal2: string;
  linen: string; ivory: string; oat: string; sand: string; duvet: string; throwEdge: string;
  main: string; main2: string; main3: string; soft: string; rose: string; blush: string;
  olive: string; olive2: string; moss: string; slate: string; clay: string; stone: string; soil: string;
  head: [string, string]; curtain: [string, string]; view: [string, string]; chair: [string, string, string];
  board: string; vase: string; vase2: string; pot: string; grass: [string, string]; mat: [string, string]; shade: string;
  spines: string[]; flowers: [string, string][]; trough: [string, string];
  bed: 'channels' | 'carved' | 'soft' | 'platform' | 'rattan';
  seat: 'tub' | 'wing' | 'low' | 'rattan';
  rug: 'lattice' | 'persian' | 'fluffy' | 'plain';
  rugs: [string, string, string, string];
  light: { sun: string; power: number; sky: string; ground: string; fill: number; warm: number; glow: number };
}

const paris: Look = {
  wall: '#e9dfd3', wall2: '#e3d7ca', shadow: '#b89f8d', mould: '#f3ebe1', trim: '#f6f0e7', base: '#4a2536',
  floor: ['#c8a987', '#c1a07d', '#cfb291', '#bb9a78', '#c5a582', '#cbad8c'], gap: '#8d6d52', floorKind: 'herringbone', wallKind: 'panels',
  wood: '#7d5a45', wood2: '#6a4a38', dark: '#4b352a', metal: '#b8935a', metal2: '#a07d48',
  linen: '#ece2d4', ivory: '#f5eee4', oat: '#d9c8b4', sand: '#c7b199', duvet: '#ece2d4', throwEdge: '#a87f86',
  main: '#6b2f49', main2: '#5a263d', main3: '#763753', soft: '#a87f86', rose: '#c79a97', blush: '#dfc0b6',
  olive: '#7c8466', olive2: '#686f54', moss: '#565e45', slate: '#7c8a8d', clay: '#a9775c', stone: '#efeae3', soil: '#43332b',
  head: ['#d0beac', '#cbb8a6'], curtain: ['#e2d6c7', '#efe6da'], view: ['#b9cbd0', '#f3e4d2'], chair: ['#6b2f49', '#5a263d', '#763753'],
  board: '#cdbca8', vase: '#d8cbbb', vase2: '#5f4a4a', pot: '#cfc2b3', grass: ['#cdb79d', '#d9c6ae'], mat: ['#9b8791', '#8d7883'], shade: '#f4e2c4',
  spines: ['#6b2f49', '#d8c9b6', '#8d7a6b', '#a87f86', '#efe6da', '#7c8466', '#4f3b40', '#c7b199', '#a9775c', '#e2d3c4', '#7c8a8d'],
  flowers: [['#c9a3a0', '#b98c8b'], ['#efe3d4', '#e0cfbc'], ['#7a3a55', '#5f2a42'], ['#dcb9a8', '#cba592'], ['#e8d6c6', '#d6bfac'], ['#a87f86', '#8f6870']],
  trough: ['#5a263d', '#6b2f49'], bed: 'channels', seat: 'tub', rug: 'lattice', rugs: ['#ebe1d3', '#a87f86', '#c9b39d', '#ddd0bf'],
  light: { sun: '#fff2df', power: 1.9, sky: '#fffaf3', ground: '#c9ab98', fill: 1.7, warm: 0.45, glow: 0 },
};

export const LOOKS: Record<RoomStyle, Look> = {
  paris,
  academia: {
    ...paris,
    wall: '#48533f', wall2: '#414b39', shadow: '#1c2219', mould: '#59654d', trim: '#6b4530', base: '#2b1a15',
    floor: ['#84593d', '#7a5137', '#8d6143', '#704a32', '#80563b', '#875c40'], gap: '#3f281c',
    wood: '#6d412b', wood2: '#573321', dark: '#38231a', metal: '#c09a56', metal2: '#9c7a40',
    linen: '#d6c5a8', ivory: '#eaddc5', oat: '#b99f7c', sand: '#bfa883', duvet: '#cdb995', throwEdge: '#c09a56',
    main: '#74272f', main2: '#5c1e27', main3: '#84333b', soft: '#a87460', rose: '#b0705f', blush: '#cfa88c',
    olive: '#6d7a50', olive2: '#5a6642', moss: '#465235', slate: '#53625c', clay: '#96593b', stone: '#6d412b', soil: '#2f221b',
    head: ['#6d412b', '#573321'], curtain: ['#5a1d27', '#6e2832'], view: ['#93a0ab', '#e9bf8e'], chair: ['#8a5231', '#6f4027', '#98603c'],
    board: '#8f6f4d', vase: '#7a8466', vase2: '#38231a', pot: '#a37d45', grass: ['#a98c5f', '#b99d70'], mat: ['#5f6b52', '#525d46'], shade: '#ffd993',
    spines: ['#74272f', '#46553f', '#8a5231', '#c2a878', '#38302b', '#5c3a2a', '#a5803f', '#2f4048', '#96593b', '#5c1e27', '#7d7355'],
    flowers: [['#8a2f38', '#6c222b'], ['#e3cfae', '#cdb58f'], ['#5e1b2a', '#48131f'], ['#a8543f', '#8b4231'], ['#74272f', '#5c1e27'], ['#c79a72', '#ae8159']],
    trough: ['#573321', '#6d412b'], bed: 'carved', seat: 'wing', rug: 'persian', rugs: ['#7a2a31', '#c09a56', '#2f4048', '#d6c5a8'],
    light: { sun: '#ffdfb0', power: 1.75, sky: '#f4e4cb', ground: '#6b4a37', fill: 1.35, warm: 0.4, glow: 5 },
  },
  cozy: {
    ...paris,
    wall: '#ebd3bb', wall2: '#e4c8ae', shadow: '#b48a6b', mould: '#f6eadb', trim: '#f8efe3', base: '#94614a',
    floor: ['#cda176', '#c4976b', '#d5ab81', '#bc8f63'], gap: '#8a6242', floorKind: 'planks', wallKind: 'plain',
    wood: '#c1956a', wood2: '#ab8058', dark: '#75513a', metal: '#c39a62', metal2: '#a98249',
    linen: '#f1e4d4', ivory: '#fbf4ea', oat: '#e0bfa6', sand: '#d0ae8f', duvet: '#f4e9db', throwEdge: '#e0b8a0',
    main: '#c4826a', main2: '#ab6a53', main3: '#d0937b', soft: '#dcae98', rose: '#d79c86', blush: '#eccbb8',
    olive: '#87966a', olive2: '#728257', moss: '#5e6e46', slate: '#9aa39c', clay: '#bd7c5d', stone: '#c1956a', soil: '#50392c',
    head: ['#e7d3bf', '#dfc9b3'], curtain: ['#f2e4d3', '#fbf1e4'], view: ['#c7d2cd', '#fbe3c4'], chair: ['#efe2d1', '#dfcdb8', '#f7eee1'],
    board: '#e2c7a8', vase: '#e6cdb8', vase2: '#c4826a', pot: '#e9dac8', grass: ['#dcbf9b', '#e8cfae'], mat: ['#d9a893', '#c99680'], shade: '#ffe2ab',
    spines: ['#c4826a', '#f3e6d6', '#d7a88f', '#8f9f78', '#e8c9a4', '#ab6a53', '#fbf4ea', '#bf9b77', '#e3b7a2', '#a3ada0', '#d8bfa4'],
    flowers: [['#e6b29c', '#d79c86'], ['#fbf0e0', '#eedcc4'], ['#d18a70', '#bc7359'], ['#f0ce9e', '#e2b982'], ['#f3d9cb', '#e5c1ae'], ['#c4826a', '#ab6a53']],
    trough: ['#c1956a', '#ab8058'], bed: 'soft', seat: 'tub', rug: 'fluffy', rugs: ['#fbf3e8', '#f3e7d8', '#eadbc9', '#ffffff'],
    light: { sun: '#ffe8c6', power: 1.75, sky: '#fff3e2', ground: '#cf9f7d', fill: 1.6, warm: 0.45, glow: 1.1 },
  },
  japanese: {
    ...paris,
    wall: '#eae0cd', wall2: '#e2d6c0', shadow: '#ab9676', mould: '#f0e8d8', trim: '#946f4c', base: '#4b3a2e',
    floor: ['#cfc597', '#c8bd8d', '#d3ca9e', '#c4b988'], gap: '#55603f', floorKind: 'tatami', wallKind: 'posts',
    wood: '#b88f63', wood2: '#a17a51', dark: '#4d3a2c', metal: '#3f3a35', metal2: '#332f2b',
    linen: '#ebe3d4', ivory: '#f7f2e7', oat: '#cdbda4', sand: '#bfab8d', duvet: '#efe8da', throwEdge: '#8d9270',
    main: '#6c7450', main2: '#585f41', main3: '#7a825d', soft: '#a7a887', rose: '#d2a596', blush: '#e8cdc0',
    olive: '#7f8a5d', olive2: '#6b764c', moss: '#54603b', slate: '#6d7a7c', clay: '#a65f42', stone: '#b88f63', soil: '#5b4a3c',
    head: ['#b88f63', '#a17a51'], curtain: ['#efe8da', '#f7f2e7'], view: ['#fbf4e3', '#f3e6c9'], chair: ['#ddd2bf', '#b88f63', '#e6dccb'],
    board: '#e0d3bb', vase: '#4c4a46', vase2: '#a65f42', pot: '#57534d', grass: ['#c9b48d', '#d6c39e'], mat: ['#8d9270', '#7c8260'], shade: '#ffedc9',
    spines: ['#6c7450', '#efe6d5', '#4d3a2c', '#cdbda4', '#a65f42', '#e0d3bb', '#6d7a7c', '#bfab8d', '#f7f2e7', '#8d9270', '#5b4a3c'],
    flowers: [['#eccbc3', '#dfb0a7'], ['#f8efe6', '#ecd9cc'], ['#e2b3aa', '#d2978d'], ['#f3dcd4', '#e5c1b7'], ['#ffffff', '#f0dfd6'], ['#d9a297', '#c4877c']],
    trough: ['#a17a51', '#b88f63'], bed: 'platform', seat: 'low', rug: 'plain', rugs: ['#e9e0cf', '#8d9270', '#cdbda4', '#e9e0cf'],
    light: { sun: '#fff0d6', power: 1.7, sky: '#fffaee', ground: '#c4ad87', fill: 1.75, warm: 0.45, glow: 1.5 },
  },
  boho: {
    ...paris,
    wall: '#f1e7d8', wall2: '#eaddca', shadow: '#c09a78', mould: '#f8f1e6', trim: '#faf4ea', base: '#7d4a32',
    floor: ['#b88a62', '#ae8058', '#c1946b', '#a67850'], gap: '#6d4a30', floorKind: 'planks', wallKind: 'plain',
    wood: '#ad7b50', wood2: '#976840', dark: '#5c3d29', metal: '#c99c63', metal2: '#b38650',
    linen: '#f0e5d3', ivory: '#f9f2e5', oat: '#dcc19b', sand: '#cfae83', duvet: '#f1e6d4', throwEdge: '#e2b48c',
    main: '#b45d3e', main2: '#994a30', main3: '#c26f50', soft: '#d69e7b', rose: '#cc8a6a', blush: '#e6bfa0',
    olive: '#7f8d56', olive2: '#6a7943', moss: '#516137', slate: '#6f8b86', clay: '#b8683f', stone: '#c99c63', soil: '#4a3527',
    head: ['#c99c63', '#b38650'], curtain: ['#f4ead9', '#fdf6ea'], view: ['#bcd3cf', '#fbe6c6'], chair: ['#c99c63', '#b38650', '#f4ead9'],
    board: '#dcbf96', vase: '#b8683f', vase2: '#e6d3b8', pot: '#c99c63', grass: ['#dcc096', '#ead3ad'], mat: ['#8ea08a', '#7d907a'], shade: '#ffe0a8',
    spines: ['#b45d3e', '#f0e5d3', '#7f8d56', '#dba65a', '#6f8b86', '#dcc19b', '#994a30', '#f9f2e5', '#ad7b50', '#516137', '#d69e7b'],
    flowers: [['#cc6f4c', '#b45d3e'], ['#f6e8d0', '#e6d0ae'], ['#e0a558', '#c88d42'], ['#d69e7b', '#c08763'], ['#a84f36', '#8e3e28'], ['#f0cfae', '#ddb48c']],
    trough: ['#b38650', '#c99c63'], bed: 'rattan', seat: 'rattan', rug: 'persian', rugs: ['#b5613f', '#f1e2c8', '#8c4630', '#e0b06a'],
    light: { sun: '#ffeccb', power: 1.85, sky: '#fff8ea', ground: '#cba07a', fill: 1.65, warm: 0.45, glow: 1 },
  },
};
