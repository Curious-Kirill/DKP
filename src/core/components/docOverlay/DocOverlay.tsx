import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Animated,
  Dimensions,
  Image,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../../colors/colors';
import { Typography } from '../../fonts/typography';
import { hexToRgba } from '../../utils/hexToRGBA';
import { Icon } from '../icon/Icon';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface DocOverlayProps {
  visible: boolean;
  onClose: () => void;
  onRetake: () => void;
  onConfirm: () => void;
  imageUri?: string;
  title: string;
  loading?: boolean;
}

export const DocOverlay = ({
  visible,
  onClose,
  onRetake,
  onConfirm,
  imageUri,
  title,
  loading = false,
}: DocOverlayProps) => {
  const insets = useSafeAreaInsets();
  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.9)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 250,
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
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(scale, {
          toValue: 0.9,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible]);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
    >
      <Animated.View style={[s.overlay, { opacity }]}>
        <View style={[s.header, { paddingTop: insets.top + 8 }]}>
          <TouchableOpacity
            style={s.closeButton}
            onPress={onClose}
            activeOpacity={0.7}
          >
            <Icon name="x-mark" size={24} color="#FFF" />
          </TouchableOpacity>
          <Text style={[Typography['Headline / Regular'], s.title]}>
            {title}
          </Text>
          <View style={s.closeButton} />
        </View>

        <Animated.View
          style={[
            s.imageContainer,
            {
              transform: [{ scale }],
            },
          ]}
        >
          {imageUri ? (
            <Image
              source={{ uri: imageUri }}
              style={s.image}
              resizeMode="contain"
            />
          ) : (
            <View style={s.placeholderContainer}>
              <Icon name="photo" size={24} color={colors.Neutral[500]} />
              <Text style={[Typography['Callout / Regular'], s.placeholderText]}>
                Превью документа
              </Text>
            </View>
          )}
        </Animated.View>

        <View style={[s.actions, { paddingBottom: insets.bottom + 16 }]}>
          <TouchableOpacity
            style={[s.retakeButton, loading && s.retakeButtonDisabled]}
            onPress={onRetake}
            activeOpacity={0.7}
            disabled={loading}
          >
            <Icon name="refresh-cw" size={20} color="#FFF" />
            <Text style={[Typography['Subheadline / Emphasized'], s.buttonText]}>
              Переснять
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[s.confirmButton, loading && s.confirmButtonDisabled]}
            onPress={onConfirm}
            activeOpacity={0.7}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator size="small" color="#FFF" />
            ) : (
              <Icon name="check" size={20} color="#FFF" />
            )}
            <Text style={[Typography['Subheadline / Emphasized'], s.buttonText]}>
              {loading ? 'Распознавание...' : 'Подтвердить'}
            </Text>
          </TouchableOpacity>
        </View>
      </Animated.View>
    </Modal>
  );
};

const s = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: colors.Other.Background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  closeButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: hexToRgba('#FFF', 0.1),
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    color: '#FFF',
  },
  imageContainer: {
    flex: 1,
    marginHorizontal: 16,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#1C1C23',
  },
  image: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  placeholderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  placeholderText: {
    color: colors.Neutral[500],
  },
  actions: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingTop: 16,
    gap: 12,
  },
  retakeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1C1C23',
    paddingVertical: 16,
    borderRadius: 16,
    gap: 8,
  },
  retakeButtonDisabled: {
    opacity: 0.5,
  },
  confirmButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.Primary[500],
    paddingVertical: 16,
    borderRadius: 16,
    gap: 8,
  },
  confirmButtonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    color: '#FFF',
  },
});
