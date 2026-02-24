import React from "react";
import { StyleSheet, View } from "react-native";
import Svg, { Defs, RadialGradient, Rect, Stop } from "react-native-svg";

export const BottomSheetGradient = () => {
  return (
    <View style={styles.container}>
      <Svg height="100%" width="100%">
        <Defs>
          <RadialGradient
            id="bottomSheetGrad"
            cx="50%"
            cy="0%"
            r="200%"
            gradientUnits="userSpaceOnUse"
          >
            <Stop offset="0%" stopColor="#121218" stopOpacity="1" />
            <Stop offset="25%" stopColor="#A6FF00" stopOpacity="0.15" />
            <Stop offset="100%" stopColor="#121218" stopOpacity="1" />
          </RadialGradient>
        </Defs>

        <Rect
          x="0"
          y="0"
          width="100%"
          height="100%"
          fill="url(#bottomSheetGrad)"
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
