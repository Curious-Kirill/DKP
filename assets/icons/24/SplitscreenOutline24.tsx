import React from 'react';
import Svg, { Path } from 'react-native-svg';

export const SplitscreenOutline24 = ({ color = '#000' }) => (
  <Svg width={24} height={24} viewBox="0 0 24 24">
    <Path d="M5 3H19C20.1046 3 21 3.89543 21 5V8.5C21 9.60457 20.1046 10.5 19 10.5H5C3.89543 10.5 3 9.60457 3 8.5V5C3 3.89543 3.89543 3 5 3Z" fill={color} /><Path d="M21 19C21 20.1046 20.1046 21 19 21H5C3.89543 21 3 20.1046 3 19V15.5C3 14.3954 3.89543 13.5 5 13.5H19C20.1046 13.5 21 14.3954 21 15.5V19Z" fill={color} />
  </Svg>
);