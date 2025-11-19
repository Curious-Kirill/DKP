import React from 'react';
import Svg, { Path } from 'react-native-svg';

export const PauseOutline24 = ({ color = '#000' }) => (
  <Svg width={24} height={24} viewBox="0 0 24 24">
    <Path d="M15.75 5.25V18.75M8.25 5.25V18.75" fill={color} />
  </Svg>
);