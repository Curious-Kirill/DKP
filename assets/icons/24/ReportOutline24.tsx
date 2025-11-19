import React from 'react';
import Svg, { Path } from 'react-native-svg';

export const ReportOutline24 = ({ color = '#000' }) => (
  <Svg width={24} height={24} viewBox="0 0 24 24">
    <Path d="M12 8.99993V12.7499M2.697 16.1259C1.831 17.6259 2.914 19.4999 4.645 19.4999H19.355C21.085 19.4999 22.168 17.6259 21.303 16.1259L13.949 3.37793C13.083 1.87793 10.917 1.87793 10.051 3.37793L2.697 16.1259ZM12 15.7499H12.007V15.7579H12V15.7499Z" fill={color} />
  </Svg>
);