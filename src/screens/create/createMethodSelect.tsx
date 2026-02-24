import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { observer } from 'mobx-react-lite';
import { useNavigation } from '@react-navigation/native';
import { colors } from '../../core/colors/colors';
import { Typography } from '../../core/fonts/typography';
import { hexToRgba } from '../../core/utils/hexToRGBA';
import { Icon } from '../../core/components/icon/Icon';
import { RadialBackground } from '../../core/components/radialBG/RadialBackground';
import { LiquidBottomNavigatorV2 } from '../main/LiquidBottomNavigatorV2';

interface MethodCardProps {
  icon: string;
  title: string;
  description: string;
  onPress: () => void;
  recommended?: boolean;
}

const MethodCard = ({ icon, title, description, onPress, recommended }: MethodCardProps) => (
  <TouchableOpacity
    style={[s.methodCard, recommended && s.methodCardRecommended]}
    onPress={onPress}
    activeOpacity={0.8}
  >
    {recommended && (
      <View style={s.recommendedBadge}>
        <Text style={[Typography['Caption 2 / Emphasized'], { color: '#FFF' }]}>
          Рекомендуем
        </Text>
      </View>
    )}
    <View style={s.methodIconContainer}>
      <Icon name={icon as any} size={24} color={colors.Primary[500]} />
    </View>
    <Text style={[Typography['Headline / Regular'], s.methodTitle]}>{title}</Text>
    <Text style={[Typography['Footnote / Regular'], s.methodDescription]}>{description}</Text>
    <View style={s.arrowIcon}>
      <Icon name="arrow-right" size={24} color={colors.Primary[500]} />
    </View>
  </TouchableOpacity>
);

export const CreateMethodSelectScreen = observer(() => {
  const navigation = useNavigation<any>();

  const handleScanDocuments = () => {
    navigation.navigate('ScanDocument');
  };

  const handleManualInput = () => {
    navigation.navigate('CreateContract');
  };

  const handleNavPress = (tab: 'main' | 'create' | 'profile') => {
    switch (tab) {
      case 'main':
        navigation.navigate('Main');
        break;
      case 'profile':
        navigation.navigate('Profile');
        break;
    }
  };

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
          Создать ДКП
        </Text>
        <View style={s.backButton} />
      </View>

      <View style={s.content}>
        <Text style={[Typography['Title 2 / Emphasized'], s.title]}>
          Выберите способ
        </Text>
        <Text style={[Typography['Callout / Regular'], s.subtitle]}>
          Как вы хотите создать договор?
        </Text>

        <View style={s.methodsContainer}>
          <MethodCard
            icon="scan-line"
            title="Сканировать документы"
            description="Сфотографируйте паспорт, ПТС и СТС - мы заполним данные автоматически"
            onPress={handleScanDocuments}
            recommended
          />

          <MethodCard
            icon="edit"
            title="Заполнить вручную"
            description="Введите все данные самостоятельно в удобной форме"
            onPress={handleManualInput}
          />
        </View>
      </View>
      <LiquidBottomNavigatorV2
        activeTab="create"
        onTabPress={handleNavPress}
      />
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
  content: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 24,
  },
  title: {
    color: '#FFF',
    marginBottom: 8,
  },
  subtitle: {
    color: hexToRgba('#EBEBF5', 0.6),
    marginBottom: 32,
  },
  methodsContainer: {
    gap: 16,
  },
  methodCard: {
    backgroundColor: '#1C1C23',
    borderRadius: 16,
    padding: 20,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  methodCardRecommended: {
    borderColor: colors.Primary[500],
  },
  recommendedBadge: {
    position: 'absolute',
    top: -10,
    left: 20,
    backgroundColor: colors.Primary[500],
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 8,
  },
  methodIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: hexToRgba(colors.Primary[500], 0.15),
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  methodTitle: {
    color: '#FFF',
    marginBottom: 8,
  },
  methodDescription: {
    color: hexToRgba('#EBEBF5', 0.6),
    marginBottom: 12,
  },
  arrowIcon: {
    position: 'absolute',
    right: 20,
    top: '50%',
  },
});
