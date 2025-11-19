import React from 'react';
import Svg, { Path } from 'react-native-svg';

export const ScanQrCode24 = ({ color = '#000' }) => (
  <Svg width={24} height={24} viewBox="0 0 24 24">
    <Path d="M17 12V16C17 16.2652 16.8946 16.5196 16.7071 16.7071C16.5196 16.8946 16.2652 17 16 17H12" fill={color} /><Path d="M17 3H19C19.5304 3 20.0391 3.21071 20.4142 3.58579C20.7893 3.96086 21 4.46957 21 5V7" fill={color} /><Path d="M17 8V7" fill={color} /><Path d="M21 17V19C21 19.5304 20.7893 20.0391 20.4142 20.4142C20.0391 20.7893 19.5304 21 19 21H17" fill={color} /><Path d="M3 7V5C3 4.46957 3.21071 3.96086 3.58579 3.58579C3.96086 3.21071 4.46957 3 5 3H7" fill={color} /><Path d="M7 17H7.01" fill={color} /><Path d="M7 21H5C4.46957 21 3.96086 20.7893 3.58579 20.4142C3.21071 20.0391 3 19.5304 3 19V17" fill={color} /><Path d="M11 7H8C7.44772 7 7 7.44772 7 8V11C7 11.5523 7.44772 12 8 12H11C11.5523 12 12 11.5523 12 11V8C12 7.44772 11.5523 7 11 7Z" fill={color} />
  </Svg>
);