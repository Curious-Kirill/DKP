// LiquidBottomNavigatorV2.tsx - более сложная версия с плавными переходами
import React, { useRef, useEffect } from 'react';
import {
  View,
  TouchableWithoutFeedback,
  StyleSheet,
  Animated,
  Dimensions,
} from 'react-native';
import { Icon } from '../../core/components/icon/Icon';
import { Typography } from '../../core/fonts/typography';
import { Text } from 'react-native';
import { colors } from '../../core/colors/colors';
import { IconName } from '../../core/components/icon/types';
import { ScreenWidth } from '../../core/hooks/useDimensions';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const TAB_COUNT = 3;
const TAB_WIDTH = (SCREEN_WIDTH-48) / TAB_COUNT;

type TabType = 'main' | 'create' | 'profile';

interface TabItem {
  id: TabType;
  label: string;
  iconName: IconName;
}

const tabs: TabItem[] = [
  { id: 'main', label: 'Главная', iconName: 'home' },
  { id: 'create', label: 'Создать ДКП', iconName: 'plus-circle' },
  { id: 'profile', label: 'Профиль', iconName: 'user-circle' },
];

interface LiquidBottomNavigatorV2Props {
  activeTab: TabType;
  onTabPress: (tab: TabType) => void;
}

export const LiquidBottomNavigatorV2 = ({
  activeTab,
  onTabPress,
}: LiquidBottomNavigatorV2Props) => {
  const animation = useRef(new Animated.Value(0)).current;
  const scaleAnimation = useRef(new Animated.Value(1)).current;

  const activeIndex = tabs.findIndex(tab => tab.id === activeTab);

  // Анимация движения
  const translateX = animation.interpolate({
    inputRange: [0, TAB_COUNT - 1],
    outputRange: [0, (TAB_COUNT - 1) * TAB_WIDTH],
  });

  // Эффект волны
  const waveScale = scaleAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [0.8, 1.2],
  });

  // Анимация при переключении
  useEffect(() => {
    // Последовательная анимация
    Animated.sequence([
      // Сжатие
      Animated.timing(scaleAnimation, {
        toValue: 0.9,
        duration: 1,
        useNativeDriver: true,
      }),
      // Движение и расширение
      Animated.parallel([
        Animated.spring(animation, {
          toValue: activeIndex,
          useNativeDriver: true,
          tension: 90,
          friction: 12,
        }),
        Animated.spring(scaleAnimation, {
          toValue: 1,
          useNativeDriver: true,
          tension: 90,
          friction: 12,
        }),
      ]),
    ]).start();
  }, [activeIndex]);

  return (
    <View style={styles.container}>
      {/* Liquid background с эффектом волны */}
      <Animated.View style={[
        styles.liquidBackground,
        {
          transform: [
            { translateX },
            { scaleX: waveScale },
          ],
          width: TAB_WIDTH * 0.9, // Немного уже для эффекта
        },
      ]}>
        <View style={styles.liquidInner}>
          <View style={styles.glowEffect} />
        </View>
      </Animated.View>

      {/* Tabs */}
      {tabs.map((tab, index) => {
        const isActive = activeTab === tab.id;
        const opacity = animation.interpolate({
          inputRange: [index - 1, index, index + 1],
          outputRange: [1, 1, 1],
          extrapolate: 'clamp',
        });

        return (
          <TouchableWithoutFeedback
            key={tab.id}
            onPress={() => {
              // Эффект нажатия
              Animated.sequence([
                Animated.timing(scaleAnimation, {
                  toValue: 0.8,
                  duration: 50,
                  useNativeDriver: true,
                }),
                Animated.timing(scaleAnimation, {
                  toValue: 1,
                  duration: 100,
                  useNativeDriver: true,
                }),
              ]).start();
              onTabPress(tab.id);
            }}
          >
            <Animated.View style={[styles.tab, { opacity }]}>
              <Icon
                name={tab.iconName}
                size={24}
                color={'#FFF'}
              />
              <Text
                style={[
                  styles.tabLabel,
                  isActive ? styles.activeTabLabel : styles.inactiveTabLabel,
                ]}
              >
                {tab.label}
              </Text>
            </Animated.View>
          </TouchableWithoutFeedback>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
wrapper: {
    // Обертка для правильного позиционирования
    paddingHorizontal: 16,
    paddingBottom: 16,
    backgroundColor: 'transparent', // Убедитесь, что фон прозрачный
  },
  container: {
    flexDirection: 'row',
    height: 54,
    backgroundColor: '#3b3b43',
    borderTopWidth: 0,
    elevation: 10,
    alignSelf: "center",
    width: ScreenWidth-48,
    borderRadius: 26,
  },
  liquidBackground: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: (TAB_WIDTH - TAB_WIDTH * 0.9) / 2,
    borderRadius: 26,
    backgroundColor: '#1f5dfc',
    shadowColor: '#1f5dfc',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 5,
  },
  liquidInner: {
    flex: 1,
    borderRadius: 26,
    backgroundColor: '#1f5dfc',
    overflow: 'hidden',
  },
  glowEffect: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    // backgroundColor: colors.Primary[500],
    opacity: 0.05,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    zIndex: 1,
  },
  tabLabel: {
    marginTop: 2,
    ...Typography['Caption 2 / Regular']
  },
  activeTabLabel: {
    color: '#FFF',
  },
  inactiveTabLabel: {
    color: '#FFF',
  },
});