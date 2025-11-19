import React from "react";
import {
  View,
  StyleSheet,
  ViewStyle,
  StyleProp,
  Platform,
} from "react-native";
import { BlurView } from "@react-native-community/blur";
import {
  LiquidGlassView,
  isLiquidGlassSupported,
} from "@callstack/liquid-glass";

type Props = {
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;

  /** Насколько “мутное” стекло в кастомном режиме */
  blurAmount?: number;

  /** Цвет подложки в fallback-режиме (rgba) */
  fallbackBackground?: string;

  /** Использовать ли настоящий LiquidGlass, если он доступен */
  useNativeIfAvailable?: boolean;
};

export const UniversalGlassView: React.FC<Props> = ({
  children,
  style,
  blurAmount = 20,
  fallbackBackground = "rgba(255,255,255,0.12)",
  useNativeIfAvailable = true,
}) => {
  const useNative = useNativeIfAvailable && isLiquidGlassSupported;

  // ✅ Вариант 1: настоящее liquid-glass (iPhone 15+, iOS 17.6+)
  if (useNative) {
    return (
      <LiquidGlassView
        style={[styles.base, style]}
        interactive
        effect="clear"
        // tintColor можно настроить, если нужно:
        // tintColor="rgba(255,255,255,0.1)"
        colorScheme="system"
      >
        {children}
      </LiquidGlassView>
    );
  }

  // ✅ Вариант 2: наш кастомный эффект — работает ВЕЗДЕ
  const isIOS = Platform.OS === "ios";

  return (
    <View style={[styles.base, style]}>
      {isIOS ? (
        // iOS: настоящий blur + полупрозрачная подложка
        <>
          <BlurView
            style={StyleSheet.absoluteFill}
            blurType="light"
            blurAmount={blurAmount}
            reducedTransparencyFallbackColor="rgba(0,0,0,0.4)"
          />
          <View
            style={[
              StyleSheet.absoluteFill,
              { backgroundColor: fallbackBackground },
            ]}
          />
        </>
      ) : (
        // Android: просто полупрозрачная подложка (чтобы не убить перф)
        <View
          style={[
            StyleSheet.absoluteFill,
            { backgroundColor: fallbackBackground },
          ]}
        />
      )}

      <View style={styles.content}>{children}</View>
    </View>
  );
};

const styles = StyleSheet.create({
  base: {
    overflow: "hidden",
    borderRadius: 24,
  },
  content: {
    flex: 1,
  },
});
