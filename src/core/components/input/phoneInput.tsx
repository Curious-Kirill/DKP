import React, { useState } from "react";
import {
  View,
  TextInput,
  Text,
  StyleSheet,
  TextInputProps,
  TouchableOpacity,
} from "react-native";
import { colors } from "../../colors/colors";
import { Typography } from "../../fonts/typography";
import { Icon } from "../icon"; // твой Icon компонент
import MaskInput, { Masks } from "react-native-mask-input";
import { IconName24 } from "../icon/types";

type Props = {
  value: string;
  onChange: (text: string) => void;

  error?: string;
  touched?: boolean;

  placeholder?: string;
  disabled?: boolean;

  /** allows passing TextInput props (keyboardType etc.) */
  inputProps?: TextInputProps;

//   icon?: IconName24;
};
const RUS_PHONE_MASK = [
  "+",
  "7",
  " ",
  "(",
  /\d/,
  /\d/,
  /\d/,
  ")",
  " ",
  /\d/,
  /\d/,
  /\d/,
  "-",
  /\d/,
  /\d/,
  "-",
  /\d/,
  /\d/,
];
export const PhoneInput: React.FC<Props> = ({
  value,
  onChange,
  error,
  touched,
  placeholder = "+7 (999) 999-99-99",
  disabled = false,
  inputProps = {},
//   icon,
}) => {
  const [focused, setFocused] = useState(false);

  const showError = touched && !!error;

  return (
    <View style={s.container}>
      {/* Входная строка */}
      <View
        style={[
          s.inputWrapper,
          focused && s.focused,
          disabled && s.disabled,
          showError && s.errorBorder,
        ]}
      >
        {/* Иконка слева */}
        {/* {icon && <Icon
          name={icon} // заменишь на свою иконку
          size={24}
          color={showError ? colors.Error["500"] : colors.Neutral["500"]}
        />} */}

        {/* Поле ввода */}
        <MaskInput
          value={value}
          onChangeText={(masked, unmasked) => {
                // masked: "+7 (999) 123-45-67"
                // unmasked: "79991234567"
                onChange(masked);      // или unmasked — как тебе нужно
          }}
          mask={RUS_PHONE_MASK}
          placeholder={placeholder}
          placeholderTextColor={colors.Neutral["500"]}
          editable={!disabled}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={[
            s.input,
            Typography["Body / Regular"],
            { color: colors.Neutral["100"] },
          ]}
          keyboardType="phone-pad"
          {...inputProps}
        />
      </View>

      {/* Ошибка */}
      {showError && (
        <View style={s.errorContainer}>
          <Icon name="exclamation-circle" size={16} color={colors.Error["900"]} />
          <Text
            style={[
              Typography["Caption 1 / Regular"],
              s.errorText,
            ]}
          >
            {error}
          </Text>
        </View>
      )}
    </View>
  );
};

const s = StyleSheet.create({
  container: {
    width: "100%",
  },

  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    height: 52,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.Neutral["700"],
    backgroundColor: colors.Neutral["900"],
  },

  focused: {
    borderColor: colors.Primary["500"],
  },

  disabled: {
    opacity: 0.5,
  },

  errorBorder: {
    borderColor: colors.Error["500"],
  },

  input: {
    flex: 1,
    marginLeft: 8,
  },

  errorContainer: {
    marginTop: 6,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },

  errorText: {
    color: colors.Error["500"],
  },
});
