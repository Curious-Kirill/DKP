// src/core/components/input/Checkbox.tsx
import React from "react";
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ViewStyle,
  StyleProp,
  Platform,
} from "react-native";
import { colors } from "../../colors/colors";
import { Typography } from "../../fonts/typography";
import { Icon } from "../icon/Icon";
// поправь путь к Icon под свой проект

type Props = {
  value: boolean;
  onChange: (value: boolean) => void;
  label?: React.ReactNode;
  error?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

export const Checkbox: React.FC<Props> = ({
  value,
  onChange,
  label,
  error = false,
  disabled = false,
  style,
}) => {
  const handleToggle = () => {
    if (disabled) return;
    onChange(!value);
  };

  const boxBorderColor = error
    ? colors.Error["500"]
    : value
    ? colors.Primary["500"]
    : colors.Neutral["600"];

  const boxBackgroundColor = value
    ? colors.Primary["500"]
    : "transparent";

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={handleToggle}
      style={[styles.container, style, disabled && styles.disabled]}
    >
      <View
        style={[
          styles.box,
          {
            borderColor: boxBorderColor,
            backgroundColor: boxBackgroundColor,
          },
        ]}
      >
        {value && (
          <Icon
            name="check"
            size={16}
            color="white"
          />
        )}
      </View>

      <View style={styles.labelContainer}>
        {typeof label === "string" ? (
          <Text
            style={[
              Typography["Subheadline / Regular"],
              { color: colors.Neutral["100"] },
            ]}
          >
            {label}
          </Text>
        ) : (
          label
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
  },
  disabled: {
    opacity: 0.6,
  },
  box: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  labelContainer: {
    flex: 1,
    marginLeft: 8,
  },
});
