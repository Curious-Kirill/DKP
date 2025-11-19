import React from 'react';
import Svg, { Path } from 'react-native-svg';

export const ShieldOutline24 = ({ color = '#000' }) => (
  <Svg width={24} height={24} viewBox="0 0 24 24">
    <Path d="M12 2.71387C9.73574 4.8641 6.72027 6.04344 3.598 5.99987C3.20074 7.21016 2.99887 8.47604 3 9.74987C3 15.3419 6.824 20.0399 12 21.3719C17.176 20.0399 21 15.3419 21 9.74987C21 8.43987 20.79 7.17987 20.402 5.99987H20.25C17.054 5.99987 14.15 4.74987 12 2.71387Z" fill={color} />
  </Svg>
);