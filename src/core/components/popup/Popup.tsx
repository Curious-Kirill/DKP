import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Animated,
  TouchableWithoutFeedback,
} from 'react-native';
import { BlurView } from '@react-native-community/blur';
import { colors } from '../../colors/colors';
import { Typography } from '../../fonts/typography';
import { hexToRgba } from '../../utils/hexToRGBA';

export interface PopupButton {
  id: string;
  label: string;
  type: 'primary' | 'secondary' | 'destructive';
  onPress: () => void;
}

interface PopupProps {
  visible: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  buttons: PopupButton[];
}

export const Popup = ({
  visible,
  onClose,
  title,
  description,
  buttons,
}: PopupProps) => {
  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.9)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.spring(scale, {
          toValue: 1,
          useNativeDriver: true,
          tension: 100,
          friction: 10,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 0,
          duration: 150,
          useNativeDriver: true,
        }),
        Animated.timing(scale, {
          toValue: 0.9,
          duration: 150,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible, opacity, scale]);

  const getButtonStyle = (type: PopupButton['type']) => {
    switch (type) {
      case 'primary':
        return s.buttonPrimary;
      case 'destructive':
        return s.buttonDestructive;
      case 'secondary':
      default:
        return s.buttonSecondary;
    }
  };

  const getButtonTextStyle = (type: PopupButton['type']) => {
    switch (type) {
      case 'destructive':
        return s.buttonTextDestructive;
      case 'primary':
      case 'secondary':
      default:
        return s.buttonText;
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <Animated.View style={[s.overlay, { opacity }]}>
          <TouchableWithoutFeedback>
            <Animated.View
              style={[
                s.container,
                {
                  transform: [{ scale }],
                },
              ]}
            >
              <BlurView
                style={StyleSheet.absoluteFill}
                blurType="dark"
                blurAmount={20}
                reducedTransparencyFallbackColor="#1C1C23"
              />
              <View style={s.content}>
                <View style={s.textContainer}>
                  <Text style={[Typography['Headline / Regular'], s.title]}>
                    {title}
                  </Text>
                  {description && (
                    <Text style={[Typography['Callout / Regular'], s.description]}>
                      {description}
                    </Text>
                  )}
                </View>

                {buttons.map((button) => (
                  <TouchableOpacity
                    key={button.id}
                    style={[s.button, getButtonStyle(button.type)]}
                    onPress={button.onPress}
                    activeOpacity={0.7}
                  >
                    <Text
                      style={[
                        Typography['Subheadline / Emphasized'],
                        getButtonTextStyle(button.type),
                      ]}
                    >
                      {button.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </Animated.View>
          </TouchableWithoutFeedback>
        </Animated.View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const s = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: hexToRgba('#000', 0.6),
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    width: 300,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: hexToRgba('#F2F2F7', 0.15),
  },
  content: {
    padding: 16,
    gap: 8,
    alignItems: 'center',
  },
  textContainer: {
    alignSelf: 'stretch',
    gap: 4,
    paddingBottom: 8,
  },
  title: {
    color: '#FFF',
    textAlign: 'center',
  },
  description: {
    color: '#FFF',
    textAlign: 'center',
  },
  button: {
    width: '100%',
    height: 44,
    borderRadius: 999,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 8,
  },
  buttonPrimary: {
    backgroundColor: colors.Primary[500],
  },
  buttonSecondary: {
    backgroundColor: hexToRgba('#EBEBF5', 0.3),
  },
  buttonDestructive: {
    backgroundColor: hexToRgba('#EBEBF5', 0.16),
  },
  buttonText: {
    color: '#FFF',
  },
  buttonTextDestructive: {
    color: colors.Error[500],
  },
});
