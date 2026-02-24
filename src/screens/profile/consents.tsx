import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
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
import { Popup, PopupButton } from '../../core/components/popup/Popup';
import authStore from '../../../store/state/authStore/authStore';

interface ConsentItemProps {
  title: string;
  onPress: () => void;
  isFirst?: boolean;
  isLast?: boolean;
}

const ConsentItem = ({
  title,
  onPress,
  isFirst,
  isLast,
}: ConsentItemProps) => (
  <TouchableOpacity
    style={[
      s.consentItem,
      isFirst && s.consentItemFirst,
      isLast && s.consentItemLast,
      !isLast && s.consentItemBorder,
    ]}
    onPress={onPress}
    activeOpacity={0.7}
  >
    <View style={s.consentItemContent}>
      <Text style={[Typography['Callout / Regular'], s.consentTitle]}>
        {title}
      </Text>
      <Text style={[Typography['Caption 1 / Regular'], s.consentStatus]}>
        Активно
      </Text>
    </View>
    <Icon name="chevron-right" size={20} color={hexToRgba('#EBEBF5', 0.3)} />
  </TouchableOpacity>
);

export const ConsentsScreen = observer(() => {
  const navigation = useNavigation();
  const [revokePopupVisible, setRevokePopupVisible] = useState(false);

  const handleBack = () => {
    navigation.goBack();
  };

  const handlePersonalData = () => {
  };

  const handleConfidentiality = () => {
  };

  const handleRevokeConsents = () => {
    setRevokePopupVisible(true);
  };

  const handleConfirmRevoke = async () => {
    setRevokePopupVisible(false);

    const success = await authStore.archiveUser();

    if (success) {
      await authStore.logout();
    } else {
      Alert.alert('Ошибка', authStore.errorMessage || 'Не удалось удалить аккаунт');
    }
  };

  const revokePopupButtons: PopupButton[] = [
    {
      id: 'cancel',
      label: 'Отменить',
      type: 'primary',
      onPress: () => setRevokePopupVisible(false),
    },
    {
      id: 'delete',
      label: 'Удалить',
      type: 'destructive',
      onPress: handleConfirmRevoke,
    },
  ];

  return (
    <SafeAreaView style={s.root}>
      <RadialBackground />

      <View style={s.header}>
        <TouchableOpacity
          style={s.backButton}
          onPress={handleBack}
          activeOpacity={0.7}
        >
          <Icon name="chevron-left" size={24} color="#FFF" />
        </TouchableOpacity>
        <Text style={[Typography['Headline / Regular'], s.headerTitle]}>
          Согласия
        </Text>
        <View style={s.backButton} />
      </View>

      <ScrollView
        style={s.scrollView}
        contentContainerStyle={s.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={s.iconContainer}>
          <Icon name="document-text" size={24} color={hexToRgba('#EBEBF5', 0.6)} />
        </View>

        <Text style={[Typography['Headline / Regular'], s.title]}>
          Согласия
        </Text>
        <Text style={[Typography['Footnote / Regular'], s.description]}>
          Вы можете отозвать согласие на обработку персональных данных. Все данные будут удалены, а ваш аккаунт удалён.
        </Text>

        <View style={s.sectionContainer}>
          <Text style={[Typography['Footnote / Regular'], s.sectionTitle]}>
            Активные согласия
          </Text>
          <View style={s.consentsSection}>
            <ConsentItem
              title="Персональные данные"
              onPress={handlePersonalData}
              isFirst
            />
            <ConsentItem
              title="Конфиденциальность"
              onPress={handleConfidentiality}
              isLast
            />
          </View>
        </View>
      </ScrollView>

      <View style={s.buttonWrapper}>
        <TouchableOpacity
          style={s.revokeButton}
          onPress={handleRevokeConsents}
          activeOpacity={0.7}
        >
          <Text style={[Typography['Subheadline / Emphasized'], s.revokeButtonText]}>
            Отозвать согласия
          </Text>
        </TouchableOpacity>
      </View>

      <Popup
        visible={revokePopupVisible}
        onClose={() => setRevokePopupVisible(false)}
        title="Отозвать согласия и удалить аккаунт?"
        description="Ваши данные будут удалены без возможности восстановления. Вы уверены, что хотите продолжить?"
        buttons={revokePopupButtons}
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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 120,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#1C1C23',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    color: '#FFF',
    marginBottom: 8,
  },
  description: {
    color: hexToRgba('#EBEBF5', 0.6),
    marginBottom: 24,
  },
  sectionContainer: {
    gap: 4,
  },
  sectionTitle: {
    color: hexToRgba('#EBEBF5', 0.6),
  },
  consentsSection: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  consentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1C1C23',
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  consentItemFirst: {
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  consentItemLast: {
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
  },
  consentItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: hexToRgba('#FFFFFF', 0.1),
  },
  consentItemContent: {
    flex: 1,
  },
  consentTitle: {
    color: '#FFFFFF',
  },
  consentStatus: {
    color: colors.Success[500],
  },
  buttonWrapper: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 16,
    paddingBottom: 34,
  },
  revokeButton: {
    backgroundColor: colors.Error[500],
    borderRadius: 999,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
  },
  revokeButtonText: {
    color: '#FFFFFF',
  },
});
