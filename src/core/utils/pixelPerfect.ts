import { create, PREDEF_RES } from 'react-native-pixel-perfect'
 
export const perfectSize = create(PREDEF_RES.iphoneX.dp)

import { Dimensions } from 'react-native';

const { width, height } = Dimensions.get('window');

// iPhone 11 условно как "базовая" ширина
const BASE_WIDTH = 375;
const BASE_HEIGHT = 812;

export const scale = (size: number) => (width / BASE_WIDTH) * size;
export const verticalScale = (size: number) => (height / BASE_HEIGHT) * size;
export const moderateScale = (size: number, factor = 0.5) =>
  size + (scale(size) - size) * factor;