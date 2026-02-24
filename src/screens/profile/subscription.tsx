import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { observer } from 'mobx-react-lite';
import { useNavigation } from '@react-navigation/native';
import { colors } from '../../core/colors/colors';
import { Typography } from '../../core/fonts/typography';
import { hexToRgba } from '../../core/utils/hexToRGBA';
import { Icon } from '../../core/components/icon/Icon';
import { RadialBackground } from '../../core/components/radialBG/RadialBackground';
import { GlassButton } from '../../core/components/glass/glassButton';
import subscriptionsStore from '../../../store/state/subscriptionsStore/subscriptionsStore';
import authStore from '../../../store/state/authStore/authStore';
import { Subscription } from '../../../store/state/subscriptionsStore/subscriptionsStore.api';

interface PlanFeature {
  text: string;
  included: boolean;
}

const getFeatures = (subscription: Subscription): PlanFeature[] => {
  const isPremium = subscription.price > 0;
  return [
    { text: isPremium ? 'Неограниченные договоры' : '3 договора в месяц', included: true },
    { text: 'Сканирование документов', included: true },
    { text: 'Сохранение черновиков', included: true },
    { text: 'Неограниченные контакты', included: isPremium },
    { text: 'Экспорт в PDF', included: isPremium },
    { text: 'Без рекламы', included: isPremium },
  ];
};

export const SubscriptionScreen = observer(() => {
  const navigation = useNavigation();
  const [selectedPlanId, setSelectedPlanId] = useState<number | null>(null);
  const [purchasing, setPurchasing] = useState(false);

  const currentSub = authStore.user?.sub;
  const subscriptions = subscriptionsStore.subscriptions;
  const isLoading = subscriptionsStore.isLoading;

  useEffect(() => {
    subscriptionsStore.fetchSubscriptions();
  }, []);

  useEffect(() => {
    if (subscriptions.length > 0 && selectedPlanId === null) {
      const premiumPlan = subscriptions.find(s => s.price > 0);
      if (premiumPlan) {
        setSelectedPlanId(premiumPlan.id);
      } else {
        setSelectedPlanId(subscriptions[0].id);
      }
    }
  }, [subscriptions, selectedPlanId]);

  const handleSubscribe = async () => {
    if (!selectedPlanId) return;

    const selectedSub = subscriptions.find(s => s.id === selectedPlanId);
    if (!selectedSub) return;

    if (selectedSub.price === 0) {
      navigation.goBack();
      return;
    }

    setPurchasing(true);
    const result = await subscriptionsStore.purchaseSubscription(selectedPlanId);
    setPurchasing(false);

    if (result) {
      Alert.alert('Успешно', 'Подписка оформлена!', [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
      authStore.checkAuth();
    } else {
      Alert.alert('Ошибка', subscriptionsStore.errorMessage || 'Не удалось оформить подписку');
    }
  };

  const handleRestore = () => {
    Alert.alert('Восстановление', 'Функция восстановления покупок будет доступна в следующей версии');
  };

  const selectedSub = subscriptions.find(s => s.id === selectedPlanId);

  return (
    <SafeAreaView style={s.root}>
      <RadialBackground />

      <View style={s.header}>
        <TouchableOpacity
          style={s.backButton}
          onPress={() => navigation.goBack()}
          activeOpacity={0.7}
        >
          <Icon name="chevron-left" size={24} color="#FFF" />
        </TouchableOpacity>
        <Text style={[Typography['Headline / Regular'], s.headerTitle]}>
          Подписка
        </Text>
        <View style={s.backButton} />
      </View>

      {isLoading ? (
        <View style={s.loadingContainer}>
          <ActivityIndicator size="large" color={colors.Primary[500]} />
        </View>
      ) : (
        <>
          <ScrollView
            style={s.scrollView}
            contentContainerStyle={s.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            <View style={s.iconContainer}>
              <View style={s.iconCircle}>
                <Icon name="star" size={24} color={colors.Other.Honey} />
              </View>
            </View>

            <Text style={[Typography['Title 2 / Emphasized'], s.title]}>
              Откройте все возможности
            </Text>
            <Text style={[Typography['Callout / Regular'], s.subtitle]}>
              Выберите план, который подходит именно вам
            </Text>

            {currentSub && (
              <View style={s.currentSubBanner}>
                <Icon name="check-circle" size={20} color={colors.Success[500]} />
                <Text style={[Typography['Footnote / Regular'], s.currentSubText]}>
                  Активна до {currentSub.valid_thru}
                </Text>
              </View>
            )}

            <View style={s.plansContainer}>
              {subscriptions.map((subscription) => {
                const isPremium = subscription.price > 0;
                const features = getFeatures(subscription);

                return (
                  <TouchableOpacity
                    key={subscription.id}
                    style={[
                      s.planCard,
                      selectedPlanId === subscription.id && s.planCardSelected,
                    ]}
                    onPress={() => setSelectedPlanId(subscription.id)}
                    activeOpacity={0.8}
                  >
                    {isPremium && (
                      <View style={s.popularBadge}>
                        <Text style={[Typography['Caption 2 / Emphasized'], { color: '#FFF' }]}>
                          Популярный
                        </Text>
                      </View>
                    )}

                    <View style={s.planHeader}>
                      <Text style={[Typography['Headline / Regular'], s.planName]}>
                        {subscription.name}
                      </Text>
                      <View style={s.priceContainer}>
                        <Text style={[Typography['Title 1 / Emphasized'], s.price]}>
                          {subscription.price}₽
                        </Text>
                        {subscription.duration > 0 && (
                          <Text style={[Typography['Footnote / Regular'], s.period]}>
                            /{subscription.duration} дн.
                          </Text>
                        )}
                      </View>
                    </View>

                    {subscription.description && (
                      <Text style={[Typography['Footnote / Regular'], s.description]}>
                        {subscription.description}
                      </Text>
                    )}

                    <View style={s.featuresContainer}>
                      {features.map((feature, index) => (
                        <View key={index} style={s.featureRow}>
                          <Icon
                            name={feature.included ? 'check-circle' : 'x-mark'}
                            size={20}
                            color={feature.included ? colors.Success[500] : colors.Neutral[500]}
                          />
                          <Text
                            style={[
                              Typography['Footnote / Regular'],
                              s.featureText,
                              !feature.included && s.featureTextDisabled,
                            ]}
                          >
                            {feature.text}
                          </Text>
                        </View>
                      ))}
                    </View>

                    {selectedPlanId === subscription.id && (
                      <View style={s.selectedIndicator}>
                        <Icon name="check" size={16} color="#FFF" />
                      </View>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>

            <TouchableOpacity style={s.restoreButton} onPress={handleRestore}>
              <Text style={[Typography['Footnote / Regular'], s.restoreText]}>
                Восстановить покупки
              </Text>
            </TouchableOpacity>
          </ScrollView>

          <View style={s.buttonWrapper}>
            <GlassButton
              title={
                purchasing
                  ? 'Оформление...'
                  : selectedSub?.price === 0
                  ? 'Продолжить бесплатно'
                  : 'Оформить подписку'
              }
              onPress={handleSubscribe}
              disabled={purchasing}
            />
          </View>
        </>
      )}
    </SafeAreaView>
  );
});

const s = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.Other.Background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    color: '#FFF',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 120,
  },
  iconContainer: {
    alignItems: 'center',
    marginTop: 16,
    marginBottom: 24,
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: hexToRgba(colors.Other.Honey, 0.15),
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    color: '#FFF',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    color: hexToRgba('#EBEBF5', 0.6),
    textAlign: 'center',
    marginBottom: 24,
  },
  currentSubBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: hexToRgba(colors.Success[500], 0.15),
    padding: 12,
    borderRadius: 12,
    marginBottom: 24,
    gap: 8,
  },
  currentSubText: {
    color: colors.Success[500],
  },
  plansContainer: {
    gap: 16,
  },
  planCard: {
    backgroundColor: '#1C1C23',
    borderRadius: 16,
    padding: 16,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  planCardSelected: {
    borderColor: colors.Primary[500],
  },
  popularBadge: {
    position: 'absolute',
    top: -10,
    right: 16,
    backgroundColor: colors.Primary[500],
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  planHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  planName: {
    color: '#FFF',
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  price: {
    color: '#FFF',
  },
  period: {
    color: colors.Neutral[500],
    marginLeft: 2,
  },
  description: {
    color: hexToRgba('#EBEBF5', 0.6),
    marginBottom: 12,
  },
  featuresContainer: {
    gap: 10,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  featureText: {
    color: '#FFF',
    flex: 1,
  },
  featureTextDisabled: {
    color: colors.Neutral[500],
  },
  selectedIndicator: {
    position: 'absolute',
    top: 16,
    left: 16,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.Primary[500],
    justifyContent: 'center',
    alignItems: 'center',
  },
  restoreButton: {
    alignItems: 'center',
    marginTop: 24,
  },
  restoreText: {
    color: colors.Primary[500],
  },
  buttonWrapper: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 16,
    paddingBottom: 34,
  },
});
