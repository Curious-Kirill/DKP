import React from 'react';
import Svg, { Path } from 'react-native-svg';

export const Flag24 = ({ color = '#000' }) => (
  <Svg width={24} height={24} viewBox="0 0 24 24">
    <Path d="M3.5 20.19H20.5V3.19H3.5V20.19Z" fill={color} />
  </Svg>
);