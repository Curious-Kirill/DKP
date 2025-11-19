import React from 'react';
import Svg, { Path } from 'react-native-svg';

export const Repeat24 = ({ color = '#000' }) => (
  <Svg width={24} height={24} viewBox="0 0 24 24">
    <Path d="M17 2L21 6L17 10" fill={color} /><Path d="M3 11V10C3 8.93913 3.42143 7.92172 4.17157 7.17157C4.92172 6.42143 5.93913 6 7 6H21" fill={color} /><Path d="M7 22L3 18L7 14" fill={color} /><Path d="M21 13V14C21 15.0609 20.5786 16.0783 19.8284 16.8284C19.0783 17.5786 18.0609 18 17 18H3" fill={color} />
  </Svg>
);