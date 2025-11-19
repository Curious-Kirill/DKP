import React from 'react';
import Svg, { Path } from 'react-native-svg';

export const ArrowUpRight24 = ({ color = '#000' }) => (
  <Svg width={24} height={24} viewBox="0 0 24 24">
    <Path d="M4.5 19.5L19.5 4.5M19.5 4.5H8.25M19.5 4.5V15.75" fill={color} />
  </Svg>
);