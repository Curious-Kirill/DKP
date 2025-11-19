import React from 'react';
import Svg, { Path } from 'react-native-svg';

export const Checklist24 = ({ color = '#000' }) => (
  <Svg width={24} height={24} viewBox="0 0 24 24">
    <Path d="M3 17L5 19L9 15" fill={color} /><Path d="M3 7L5 9L9 5" fill={color} /><Path d="M13 6H21" fill={color} /><Path d="M13 12H21" fill={color} /><Path d="M13 18H21" fill={color} />
  </Svg>
);