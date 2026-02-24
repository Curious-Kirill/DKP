import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Animated,
  Dimensions,
  TouchableWithoutFeedback,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { observer } from 'mobx-react-lite';
import Svg, { Defs, RadialGradient, Rect, Stop, G, Path, ClipPath } from 'react-native-svg';
import { colors } from '../../colors/colors';
import { Typography } from '../../fonts/typography';
import { hexToRgba } from '../../utils/hexToRGBA';
import { GlassButton } from '../glass/glassButton';
import subscriptionsStore from '../../../../store/state/subscriptionsStore/subscriptionsStore';
import authStore from '../../../../store/state/authStore/authStore';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

const SubscriptionIcon = () => (
  <Svg width="100%" height={100} viewBox="0 0 319 100" fill="none" preserveAspectRatio="xMidYMid slice">
    <G clipPath="url(#clip0)">
      <Path
        d="M0 16C0 7.16344 7.16344 0 16 0H303C311.837 0 319 7.16344 319 16V84C319 92.8366 311.837 100 303 100H16C7.16344 100 0 92.8366 0 84V16Z"
        fill="#EBEBF5"
        fillOpacity={0.16}
      />
      <Path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M59.0765 11.6613C61.8205 5.06469 71.1795 5.06469 73.9235 11.6613L86.676 42.3231L119.775 44.9813C126.905 45.551 129.796 54.4445 124.363 59.0995L99.146 80.7023L106.845 112.999C108.505 119.957 100.941 125.452 94.84 121.728L66.5 104.418L38.1596 121.728C32.0591 125.452 24.4947 119.951 26.1546 112.999L33.8537 80.7023L8.63706 59.0995C3.20424 54.4445 6.09517 45.551 13.2247 44.9813L46.3242 42.3231L59.0765 11.6613Z"
        fill="#EBEBF5"
        fillOpacity={0.3}
      />
    </G>
    <Defs>
      <ClipPath id="clip0">
        <Path
          d="M0 16C0 7.16344 7.16344 0 16 0H303C311.837 0 319 7.16344 319 16V84C319 92.8366 311.837 100 303 100H16C7.16344 100 0 92.8366 0 84V16Z"
          fill="white"
        />
      </ClipPath>
    </Defs>
  </Svg>
);

interface SubscriptionBottomSheetProps {
  visible: boolean;
  onClose: () => void;
}

export const SubscriptionBottomSheet = observer(({ visible, onClose }: SubscriptionBottomSheetProps) => {
  const insets = useSafeAreaInsets();
  const translateY = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const [selectedDurationId, setSelectedDurationId] = useState<number | null>(null);
  const [purchasing, setPurchasing] = useState(false);

  const durations = subscriptionsStore.durations;
  const isLoading = subscriptionsStore.isLoading;

  useEffect(() => {
    if (visible) {
      subscriptionsStore.fetchSubscriptions();
      Animated.parallel([
        Animated.timing(translateY, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(translateY, {
          toValue: SCREEN_HEIGHT,
          duration: 250,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0,
          duration: 250,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible]);

  useEffect(() => {
    if (durations.length > 0 && selectedDurationId === null) {
      setSelectedDurationId(durations[0].id);
    }
  }, [durations, selectedDurationId]);

  const handleSubscribe = async () => {
    if (!selectedDurationId) return;

    setPurchasing(true);
    const result = await subscriptionsStore.purchaseSubscription(selectedDurationId);
    setPurchasing(false);

    if (result) {
      Alert.alert('Успешно', 'Подписка оформлена!', [
        { text: 'OK', onPress: onClose }
      ]);
      authStore.checkAuth();
    } else {
      Alert.alert('Ошибка', subscriptionsStore.errorMessage || 'Не удалось оформить подписку');
    }
  };

  const getMonthLabel = (days: number): string => {
    const months = Math.round(days / 30);
    if (months === 1) return 'месяц';
    if (months >= 2 && months <= 4) return 'месяца';
    return 'месяцев';
  };

  const formatDuration = (days: number): string => {
    const months = Math.round(days / 30);
    return `${months} ${getMonthLabel(days)}`;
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
          <Animated.View
            style={[
              s.bottomFill,
              {
                transform: [{ translateY }],
                height: insets.bottom + 50,
              },
            ]}
          />
          <TouchableWithoutFeedback>
            <Animated.View
              style={[
                s.container,
                {
                  transform: [{ translateY }],
                  paddingBottom: insets.bottom + 16,
                },
              ]}
            >
              <Svg style={StyleSheet.absoluteFill} preserveAspectRatio="none">
                <Defs>
                  <RadialGradient
                    id="cardGrad"
                    cx="50%"
                    cy="0%"
                    rx="100%"
                    ry="100%"
                  >
                    <Stop offset="0%" stopColor="#1E5EFF" stopOpacity="1" />
                    <Stop offset="100%" stopColor="#121218" stopOpacity="1" />
                  </RadialGradient>
                </Defs>
                <Rect x="0" y="0" width="100%" height="100%" fill="url(#cardGrad)" />
              </Svg>

              <View style={s.handle} />

              {isLoading ? (
                <View style={s.loadingContainer}>
                  <ActivityIndicator size="large" color={colors.Primary[500]} />
                </View>
              ) : (
                <>
                  <View style={s.contentSection}>
                    <View style={s.iconContainer}>
                      <SubscriptionIcon />
                    </View>

                    <View style={s.featureSection}>
                      <Text style={[Typography['Subheadline / Emphasized'], s.featureTitle]}>
                        Договоры без ограничений
                      </Text>
                      <Text style={[Typography['Footnote / Regular'], s.featureDescription]}>
                        Создавайте неограниченное количество договоров.
                      </Text>
                    </View>

                    <View style={s.featureSection}>
                      <Text style={[Typography['Subheadline / Emphasized'], s.featureTitle]}>
                        Никакой рекламы
                      </Text>
                      <Text style={[Typography['Footnote / Regular'], s.featureDescription]}>
                        Создавайте договоры без ограничений на количество и рекламу.
                      </Text>
                    </View>

                    <View style={s.plansRow}>
                      {durations.map((duration) => {
                        const isSelected = selectedDurationId === duration.id;
                        return (
                          <TouchableOpacity
                            key={duration.id}
                            style={[
                              s.planOption,
                              isSelected && s.planOptionSelected,
                            ]}
                            onPress={() => setSelectedDurationId(duration.id)}
                            activeOpacity={0.7}
                          >
                            <Text style={[Typography['Footnote / Regular'], s.planMonths]}>
                              {formatDuration(duration.days)}
                            </Text>
                            <Text style={[Typography['Subheadline / Emphasized'], s.planPrice]}>
                              {duration.price.toLocaleString('ru-RU')}₽
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </View>

                  <GlassButton
                    title={purchasing ? 'Оформление...' : 'Подписаться'}
                    onPress={handleSubscribe}
                    disabled={purchasing || !selectedDurationId}
                    style={s.subscribeButton}
                  />
                </>
              )}
            </Animated.View>
          </TouchableWithoutFeedback>
        </Animated.View>
      </TouchableWithoutFeedback>
    </Modal>
  );
});

const s = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'transparent',
    justifyContent: 'flex-end',
  },
  bottomFill: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#121218',
  },
  container: {
    borderRadius: 32,
    paddingTop: 12,
    paddingHorizontal: 16,
    overflow: 'hidden',
    backgroundColor: '#121218',
    marginHorizontal: 12,
  },
  handle: {
    width: 36,
    height: 4,
    backgroundColor: colors.Neutral[600],
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 16,
  },
  loadingContainer: {
    paddingVertical: 60,
    alignItems: 'center',
  },
  contentSection: {
    marginBottom: 16,
  },
  iconContainer: {
    marginBottom: 16,
  },
  featureSection: {
    marginBottom: 12,
  },
  featureTitle: {
    color: '#FFFFFF',
    marginBottom: 2,
  },
  featureDescription: {
    color: hexToRgba('#FFFFFF', 0.7),
  },
  plansRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  planOption: {
    flex: 1,
    backgroundColor: hexToRgba('#FFFFFF', 0.12),
    borderRadius: 24,
    paddingVertical: 12,
    paddingHorizontal: 8,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  planOptionSelected: {
    backgroundColor: colors.Primary[500],
    borderColor: '#FFFFFF',
  },
  planMonths: {
    color: hexToRgba('#FFFFFF', 0.8),
    marginBottom: 2,
  },
  planPrice: {
    color: '#FFFFFF',
  },
  subscribeButton: {
    height: 70,
  },
});
