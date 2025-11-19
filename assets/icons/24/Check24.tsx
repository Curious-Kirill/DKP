import React from 'react';
import Svg, { Path } from 'react-native-svg';

export const Check24 = ({ color = '#000' }) => (
  <Svg width={24} height={24} viewBox="0 0 24 24">
    <Path d="M20 6L9 17L4 12" fill={color} />
  </Svg>
);