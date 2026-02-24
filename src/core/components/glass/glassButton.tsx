import React from "react";
import {
  TouchableOpacity,
  StyleSheet,
  ViewStyle,
  StyleProp,
  Text,
  PlatformColor,
  Platform,
} from "react-native";
import {
  isLiquidGlassSupported,
  LiquidGlassView,
} from "@callstack/liquid-glass";
import { Typography } from "../../fonts/typography";
import { colors } from "../../colors/colors";

type Props = {
  title: string;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  buttonStyle?: StyleProp<ViewStyle>;
  disabled?: boolean;

  /** Liquid Glass props */
  effect?: "clear" | "regular" | "none";
  interactive?: boolean;
  tintColor?: string;
  colorScheme?: "light" | "dark" | "system";
};

export const GlassButton: React.FC<Props> = ({
  title,
  onPress,
  style,
  buttonStyle,
  disabled = false,

  // LiquidGlass props defaults
  effect = "regular",
  interactive = true,
  tintColor = undefined,
  colorScheme = "system",
}) => {
  console.log("isLiquidGlassSupported", isLiquidGlassSupported)
  const supported = isLiquidGlassSupported;

  /** Text color:
   *  Используем адаптивную цветовую схему только при glass + высота < 65
   */
  const textColor =
    supported && effect !== "none"
      ? PlatformColor("labelColor")
      : "white";
console.log("RN version:", Platform.constants.reactNativeVersion);
console.log("LiquidGlass:", isLiquidGlassSupported);
  if (supported) {
    return (
      <LiquidGlassView
        interactive={interactive && !disabled}
        effect={effect}
        tintColor={tintColor}
        colorScheme={colorScheme}
        style={[styles.glassContainer, style, disabled && styles.disabled]}
      >
        <TouchableOpacity style={[styles.buttonInner, buttonStyle]} onPress={onPress} disabled={disabled}>
          <Text style={[Typography["Subheadline / Emphasized"], { color: textColor }]}>
            {title}
          </Text>
        </TouchableOpacity>
      </LiquidGlassView>
    );
  }

  /** Fallback for iOS < 26 and Android */
  return (
    <TouchableOpacity
      style={[styles.fallbackContainer, style, buttonStyle, disabled && styles.disabled]}
      onPress={onPress}
      disabled={disabled}
    >
      <Text style={[Typography["Subheadline / Emphasized"], { color: "white" }]}>
        {title}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  glassContainer: {
    width: "100%",
    height: 56,
    borderRadius: 28,
    overflow: "hidden",
  },

  buttonInner: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  fallbackContainer: {
    width: "100%",
    height: 50,
    borderRadius: 28,
    backgroundColor: colors.Primary["600"],
    justifyContent: "center",
    alignItems: "center",
  },

  disabled: {
    opacity: 0.5,
  },
});
