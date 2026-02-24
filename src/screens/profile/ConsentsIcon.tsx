import React from 'react';
import Svg, { G, Path, Defs, Filter, FeFlood, FeColorMatrix, FeOffset, FeGaussianBlur, FeComposite, FeBlend, ClipPath } from 'react-native-svg';

export const ConsentsIcon = () => {
  return (
    <Svg width={351} height={132} viewBox="0 0 351 132" fill="none">
      <G filter="url(#filter0_d_1091_13174)">
        <G clipPath="url(#clip0_1091_13174)">
          <Path
            d="M16 24C16 15.1634 23.1634 8 32 8H319C327.837 8 335 15.1634 335 24V92C335 100.837 327.837 108 319 108H32C23.1634 108 16 100.837 16 92V24Z"
            fill="#EBEBF5"
            fillOpacity={0.16}
          />
          <Path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M75.0765 19.6613C77.8205 13.0647 87.1795 13.0647 89.9235 19.6613L102.676 50.3231L135.775 52.9813C142.905 53.551 145.796 62.4445 140.363 67.0995L115.146 88.7023L122.845 120.999C124.505 127.957 116.941 133.452 110.84 129.728L82.5 112.418L54.1596 129.728C48.0591 133.452 40.4947 127.951 42.1546 120.999L49.8537 88.7023L24.6371 67.0995C19.2042 62.4445 22.0952 53.551 29.2247 52.9813L62.3242 50.3231L75.0765 19.6613Z"
            fill="#EBEBF5"
            fillOpacity={0.3}
          />
        </G>
      </G>
      <Defs>
        <Filter
          id="filter0_d_1091_13174"
          x={0}
          y={0}
          width={351}
          height={132}
          filterUnits="userSpaceOnUse"
        >
          <FeFlood floodOpacity={0} result="BackgroundImageFix" />
          <FeColorMatrix
            in="SourceAlpha"
            type="matrix"
            values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
            result="hardAlpha"
          />
          <FeOffset dy={8} />
          <FeGaussianBlur stdDeviation={8} />
          <FeComposite in2="hardAlpha" operator="out" />
          <FeColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.15 0" />
          <FeBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_1091_13174" />
          <FeBlend mode="normal" in="BackgroundImageFix" in2="effect1_dropShadow_1091_13174" result="BackgroundImageFix" />
          <FeBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
        </Filter>
        <ClipPath id="clip0_1091_13174">
          <Path
            d="M16 24C16 15.1634 23.1634 8 32 8H319C327.837 8 335 15.1634 335 24V92C335 100.837 327.837 108 319 108H32C23.1634 108 16 100.837 16 92V24Z"
            fill="white"
          />
        </ClipPath>
      </Defs>
    </Svg>
  );
};
