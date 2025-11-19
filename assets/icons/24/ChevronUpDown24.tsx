import React from 'react';
import Svg, { Path } from 'react-native-svg';

export const ChevronUpDown24 = ({ color = '#000' }) => (
  <Svg width={24} height={24} viewBox="0 0 24 24">
    <Path d="M8.25 15L12 18.75L15.75 15M8.25 9L12 5.25L15.75 9" fill={color} />
  </Svg>
);