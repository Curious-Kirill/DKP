import React from 'react';
import Svg, { Rect, Path, Defs, Filter, FeFlood, FeBlend, FeColorMatrix, FeOffset, FeComposite, G } from 'react-native-svg';

export const OkButton44 = () => (
  <Svg width={44} height={44} viewBox="0 0 44 44" fill="none">
    <Defs>
      <Filter
        id="filter0_ii_2843_11672"
        x="0"
        y="0"
        width="44"
        height="44"
        filterUnits="userSpaceOnUse"
        colorInterpolationFilters="sRGB"
      >
        <FeFlood floodOpacity="0" result="BackgroundImageFix" />
        <FeBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
        <FeColorMatrix
          in="SourceAlpha"
          type="matrix"
          values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
          result="hardAlpha"
        />
        <FeOffset dx="-1" dy="-1" />
        <FeComposite in2="hardAlpha" operator="arithmetic" k2="-1" k3="1" />
        <FeColorMatrix type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.2 0" />
        <FeBlend mode="screen" in2="shape" result="effect1_innerShadow_2843_11672" />
        <FeColorMatrix
          in="SourceAlpha"
          type="matrix"
          values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
          result="hardAlpha"
        />
        <FeOffset dx="1" dy="1" />
        <FeComposite in2="hardAlpha" operator="arithmetic" k2="-1" k3="1" />
        <FeColorMatrix type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.5 0" />
        <FeBlend
          mode="screen"
          in2="effect1_innerShadow_2843_11672"
          result="effect2_innerShadow_2843_11672"
        />
      </Filter>
    </Defs>
    <G filter="url(#filter0_ii_2843_11672)">
      <Rect width="44" height="44" rx="22" fill="#EBEBF5" fillOpacity="0.3" />
      <Path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M27.5201 16.2198C27.7269 16.3577 27.8705 16.5722 27.9193 16.816C27.968 17.0598 27.9179 17.3129 27.7801 17.5198L21.5301 26.8948C21.4531 27.0101 21.3515 27.1069 21.2326 27.1782C21.1137 27.2496 20.9805 27.2936 20.8425 27.3072C20.7045 27.3209 20.5653 27.3037 20.4347 27.2571C20.3042 27.2104 20.1856 27.1353 20.0876 27.0373L16.3376 23.2873C16.172 23.1096 16.0818 22.8745 16.0861 22.6317C16.0904 22.3888 16.1888 22.1571 16.3605 21.9853C16.5323 21.8135 16.764 21.7151 17.0069 21.7109C17.2498 21.7066 17.4848 21.7967 17.6626 21.9623L20.6038 24.9036L26.2201 16.4786C26.3582 16.2719 26.5727 16.1286 26.8165 16.0801C27.0603 16.0315 27.3133 16.0818 27.5201 16.2198Z"
        fill="white"
      />
    </G>
  </Svg>
);
