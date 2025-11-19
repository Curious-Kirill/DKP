import React from 'react';
import Svg, { Path } from 'react-native-svg';

export const DoubleCheck24 = ({ color = '#000' }) => (
  <Svg width={24} height={24} viewBox="0 0 24 24">
    <Path d="M22 6L11 17L6 12" fill={color} /><Path d="M18 6L11.5 12.5M7 17L2 12" fill={color} />
  </Svg>
);