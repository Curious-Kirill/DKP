import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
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
// import { SubscriptionBottomSheet } from '../../core/components/subscriptionBottomSheet/SubscriptionBottomSheet';
import authStore from '../../../store/state/authStore/authStore';

interface MenuItemProps {
  title: string;
  onPress: () => void;
  isFirst?: boolean;
  isLast?: boolean;
  titleColor?: string;
}

const MenuItem = ({
  title,
  onPress,
  isFirst,
  isLast,
  titleColor = '#FFFFFF',
}: MenuItemProps) => (
  <TouchableOpacity
    style={[
      s.menuItem,
      isFirst && s.menuItemFirst,
      isLast && s.menuItemLast,
      !isLast && s.menuItemBorder,
    ]}
    onPress={onPress}
    activeOpacity={0.7}
  >
    <Text style={[Typography['Callout / Regular'], { color: titleColor, flex: 1 }]}>
      {title}
    </Text>
    <Icon name="chevron-right" size={20} color={hexToRgba('#EBEBF5', 0.3)} />
  </TouchableOpacity>
);

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return 'Доброе утро,';
  if (hour >= 12 && hour < 17) return 'Добрый день,';
  if (hour >= 17 && hour < 22) return 'Добрый вечер,';
  return 'Доброй ночи,';
};

export const ProfileScreen = observer(() => {
  const navigation = useNavigation<any>();
  // const [subscriptionSheetVisible, setSubscriptionSheetVisible] = useState(false);

  const userName = authStore.user?.name || 'Пользователь';

  const handleMyData = () => {
    navigation.navigate('ProfileEdit');
  };

  const handleContacts = () => {
    navigation.navigate('ContactsList');
  };

  // const handleSubscription = () => {
  //   setSubscriptionSheetVisible(true);
  // };

  const handleConsents = () => {
    navigation.navigate('Consents');
  };

  const handleLogout = async () => {
    await authStore.logout();
    navigation.reset({
      index: 0,
      routes: [{ name: 'OnBoarding' }],
    });
  };

  const handleNavPress = (tab: 'main' | 'create' | 'profile') => {
    switch (tab) {
      case 'main':
        navigation.navigate('Main');
        break;
      case 'create':
        navigation.navigate('CreateContract');
        break;
    }
  };

  return (
    <SafeAreaView style={s.root}>
      <RadialBackground />

      <ScrollView
        style={s.scrollView}
        contentContainerStyle={s.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[Typography['Title 1 / Emphasized'], s.header]}>
          Профиль
        </Text>

        <TouchableOpacity
          style={s.avatarContainer}
          onPress={() => navigation.navigate('AvatarSelect')}
          activeOpacity={0.8}
        >
          <View style={s.avatar}>
            <Text style={s.avatarEmoji}>🐱</Text>
          </View>
        </TouchableOpacity>

        <View style={s.greetingContainer}>
          <Text style={[Typography['Callout / Regular'], s.greetingText]}>
            {getGreeting()}
          </Text>
          <Text style={[Typography['Headline / Regular'], s.userName]}>
            {userName}!
          </Text>
        </View>

        {/* <View style={s.menuSection}>
          <MenuItem
            title="Подписка"
            onPress={handleSubscription}
            isFirst
            isLast
          />
        </View> */}

        <View style={s.sectionContainer}>
          <Text style={[Typography['Footnote / Regular'], s.sectionTitle]}>
            Данные
          </Text>
          <View style={s.menuSection}>
            <MenuItem
              title="Мои данные"
              onPress={handleMyData}
              isFirst
            />
            <MenuItem
              title="Мои контакты"
              onPress={handleContacts}
              isLast
            />
          </View>
        </View>

        <View style={s.sectionContainer}>
          <Text style={[Typography['Footnote / Regular'], s.sectionTitle]}>
            Безопасность
          </Text>
          <View style={s.menuSection}>
            <MenuItem
              title="Согласия"
              onPress={handleConsents}
              isFirst
              isLast
            />
          </View>
        </View>

        <View style={s.menuSection}>
          <MenuItem
            title="Выйти"
            onPress={handleLogout}
            isFirst
            isLast
            titleColor="#FF2B27"
          />
        </View>
      </ScrollView>
      <LiquidBottomNavigatorV2
        activeTab="profile"
        onTabPress={handleNavPress}
      />
      {/* <SubscriptionBottomSheet
        visible={subscriptionSheetVisible}
        onClose={() => setSubscriptionSheetVisible(false)}
      /> */}
    </SafeAreaView>
  );
});

const s = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.Other.Background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 120,
  },
  header: {
    color: 'white',
    marginTop: 40,
    marginBottom: 12,
  },
  avatarContainer: {
    alignItems: 'center',
    marginBottom: 12,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 999,
    backgroundColor: '#9D1358',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#FFFFFF',
    shadowOffset: { width: 1, height: 1 },
    shadowOpacity: 0.5,
    shadowRadius: 0,
  },
  avatarEmoji: {
    fontSize: 50,
  },
  greetingContainer: {
    alignItems: 'center',
    marginBottom: 12,
  },
  greetingText: {
    color: '#FFFFFF',
  },
  userName: {
    color: '#FFFFFF',
  },
  sectionContainer: {
    gap: 4,
  },
  sectionTitle: {
    color: hexToRgba('#EBEBF5', 0.6),
    marginLeft: 0,
  },
  menuSection: {
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 12,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1C1C23',
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  menuItemFirst: {
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  menuItemLast: {
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
  },
  menuItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: hexToRgba('#FFFFFF', 0.1),
  },
});
