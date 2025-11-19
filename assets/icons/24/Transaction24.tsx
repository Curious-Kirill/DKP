import React from 'react';
import Svg, { Path } from 'react-native-svg';

export const Transaction24 = ({ color = '#000' }) => (
  <Svg width={24} height={24} viewBox="0 0 24 24">
    <Path d="M16.5 13L12 8.5M12 8.5L16.5 4M12 8.5L23 8.5" fill={color} /><Path d="M8 11L12.5 15.5M12.5 15.5L8 20M12.5 15.5L1 15.5" fill={color} />
  </Svg>
);