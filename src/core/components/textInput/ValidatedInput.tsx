import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  TextInputProps,
} from 'react-native';
import { colors } from '../../colors/colors';
import { Typography } from '../../fonts/typography';
import { hexToRgba } from '../../utils/hexToRGBA';
import { Icon } from '../icon/Icon';
import { IconName } from '../icon/types';

interface ValidatedInputProps extends Omit<TextInputProps, 'style'> {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  error?: string;
  touched?: boolean;
  required?: boolean;
  leftIcon?: IconName;
  rightIcon?: IconName;
  onRightIconPress?: () => void;
  onBlur?: () => void;
}

export const ValidatedInput = ({
  label,
  value,
  onChangeText,
  error,
  touched = false,
  required = false,
  leftIcon,
  rightIcon,
  onRightIconPress,
  onBlur,
  ...textInputProps
}: ValidatedInputProps) => {
  const [isFocused, setIsFocused] = useState(false);

  const handleBlur = () => {
    setIsFocused(false);
    onBlur?.();
  };

  const showError = touched && error;
  const isActive = isFocused || value.length > 0;

  return (
    <View style={s.container}>
      <Text style={[Typography['Footnote / Regular'], s.label]}>
        {label}
        {required && <Text style={s.required}> *</Text>}
      </Text>

      <View
        style={[
          s.inputContainer,
          isFocused && s.inputContainerFocused,
          showError && s.inputContainerError,
        ]}
      >
        {leftIcon && (
          <View style={s.leftIconContainer}>
            <Icon
              name={leftIcon}
              size={20}
              color={showError ? colors.Error[500] : colors.Neutral[500]}
            />
          </View>
        )}

        <TextInput
          {...textInputProps}
          style={[
            Typography['Body / Regular'],
            s.input,
            leftIcon && s.inputWithLeftIcon,
            rightIcon && s.inputWithRightIcon,
          ]}
          value={value}
          onChangeText={onChangeText}
          onFocus={() => setIsFocused(true)}
          onBlur={handleBlur}
          placeholderTextColor={colors.Neutral[500]}
        />

        {rightIcon && (
          <TouchableOpacity
            style={s.rightIconContainer}
            onPress={onRightIconPress}
            activeOpacity={0.7}
            disabled={!onRightIconPress}
          >
            <Icon
              name={rightIcon}
              size={20}
              color={showError ? colors.Error[500] : colors.Neutral[500]}
            />
          </TouchableOpacity>
        )}
      </View>

      {showError && (
        <View style={s.errorContainer}>
          <Icon name="exclamation-circle" size={16} color={colors.Error[500]} />
          <Text style={[Typography['Caption 1 / Regular'], s.errorText]}>
            {error}
          </Text>
        </View>
      )}
    </View>
  );
};

const s = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  label: {
    color: colors.Neutral[500],
    marginBottom: 6,
  },
  required: {
    color: colors.Error[500],
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1C1C23',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  inputContainerFocused: {
    borderColor: colors.Primary[500],
  },
  inputContainerError: {
    borderColor: colors.Error[500],
    backgroundColor: hexToRgba(colors.Error[500], 0.05),
  },
  input: {
    flex: 1,
    color: '#FFF',
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  inputWithLeftIcon: {
    paddingLeft: 8,
  },
  inputWithRightIcon: {
    paddingRight: 8,
  },
  leftIconContainer: {
    paddingLeft: 16,
  },
  rightIconContainer: {
    paddingRight: 16,
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
    gap: 4,
  },
  errorText: {
    color: colors.Error[500],
  },
});
