import React from "react";
import { StyleSheet, View } from "react-native";
import Svg, { Defs, RadialGradient, Rect, Stop } from "react-native-svg";
import { ScreenHeight, ScreenWidth } from "../../hooks/useDimensions";

export const RadialBackground = () => {
  return (
    <View style={styles.container}>
      <Svg height={ScreenHeight} width={ScreenWidth}>
        <Defs>
          <RadialGradient
            id="grad"
            cx="50%"
            cy="0%"
            r="200%"
            gradientUnits="userSpaceOnUse"
          >
            {/* 0% — СИНИЙ, как в Figma */}
            <Stop offset="0%" stopColor="#3A86FF" stopOpacity="1" />

            {/* 21% — системный background (тёмный), как у тебя */}
            <Stop offset="20%" stopColor="#121218" stopOpacity="1" />

            {/* 100% — тот же dark bg */}
            <Stop offset="100%" stopColor="#0A0A0E" stopOpacity="1" />
          </RadialGradient>
        </Defs>

        <Rect
          x="0"
          y="0"
          width="100%"
          height="100%"
          fill="url(#grad)"
        />
      </Svg>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    width: "100%",
    height: "100%",
  },
});
