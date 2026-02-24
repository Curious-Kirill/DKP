import React from 'react';
import { TouchableOpacity, StyleSheet, View } from 'react-native';
import { Icon } from '../icon/Icon';
import { colors } from '../../colors/colors';

interface ShootButtonProps {
  onPress?: () => void;
  size?: number;
  asIcon?: boolean;
}

export const ShootButton = ({ onPress, size = 44, asIcon = false }: ShootButtonProps) => {
  const content = (
    <View style={[s.background, { width: size, height: size, borderRadius: size / 2 }]}>
      <Icon name="scan-line" size={24} color="#FFF" />
    </View>
  );

  if (asIcon) {
    return content;
  }

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.7} style={[s.button, { width: size, height: size }]}>
      {content}
    </TouchableOpacity>
  );
};

const s = StyleSheet.create({
  button: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  background: {
    backgroundColor: colors.Primary[500],
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: colors.Primary[500],
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
});
