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
import MaskInput, { Masks } from "react-native-mask-input";
import { Icon } from "../icon/Icon";

type Props = {
  value: string;
  onChange: (text: string) => void;

  label?: string;
  required?: boolean;
  error?: string;
  touched?: boolean;

  placeholder?: string;
  disabled?: boolean;

  onBlur?: () => void;

  inputProps?: TextInputProps;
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
  label,
  required = false,
  error,
  touched,
  placeholder = "+7 (999) 999-99-99",
  disabled = false,
  onBlur,
  inputProps = {},
}) => {
  const [focused, setFocused] = useState(false);

  const showError = touched && !!error;

  const handleBlur = () => {
    setFocused(false);
    onBlur?.();
  };

  return (
    <View style={s.container}>
      {label && (
        <Text style={[Typography["Footnote / Regular"], s.label]}>
          {label}
          {required && <Text style={s.required}> *</Text>}
        </Text>
      )}

      <View
        style={[
          s.inputWrapper,
          focused && s.focused,
          disabled && s.disabled,
          showError && s.errorBorder,
        ]}
      >
        <MaskInput
          value={value}
          onChangeText={(masked, unmasked) => {
                onChange(masked);
          }}
          mask={RUS_PHONE_MASK}
          placeholder={placeholder}
          placeholderTextColor={colors.Neutral["500"]}
          editable={!disabled}
          onFocus={() => setFocused(true)}
          onBlur={handleBlur}
          style={[
            s.input,
            Typography["Body / Regular"],
            { color: colors.Neutral["100"] },
          ]}
          keyboardType="phone-pad"
          {...inputProps}
        />
      </View>

      {showError && (
        <View style={s.errorContainer}>
          <Icon name="exclamation-circle-outline" size={24} color={colors.Error["500"]} />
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
    marginBottom: 16,
  },

  label: {
    color: colors.Neutral["500"],
    marginBottom: 6,
  },

  required: {
    color: colors.Error["500"],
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
