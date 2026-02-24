import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  TextInput,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { observer } from 'mobx-react-lite';
import { useNavigation, useFocusEffect, useRoute } from '@react-navigation/native';
import { colors } from '../../core/colors/colors';
import { Typography } from '../../core/fonts/typography';
import { hexToRgba } from '../../core/utils/hexToRGBA';
import { Icon } from '../../core/components/icon/Icon';
import { RadialBackground } from '../../core/components/radialBG/RadialBackground';
import personsStore from '../../../store/state/personsStore/personsStore';
import { Person, getFullName } from '../../../store/state/personsStore/personsStore.api';

const AVATAR_COLORS = ['#4CAF50', '#2196F3', '#9C27B0', '#FF9800', '#00BCD4', '#E91E63', '#3F51B5'];
const AVATAR_EMOJIS = ['🐸', '🐻', '🦊', '🐱', '🐼', '🐨', '🦁', '🐯', '🐮', '🐷'];

const getAvatarColor = (id: number) => AVATAR_COLORS[id % AVATAR_COLORS.length];
const getAvatarEmoji = (id: number) => AVATAR_EMOJIS[id % AVATAR_EMOJIS.length];

export const ContactsListScreen = observer(() => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const [searchQuery, setSearchQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const selectMode = route.params?.selectMode || false;
  const contactType = route.params?.contactType as 'seller' | 'buyer' | undefined;
  const returnScreen = route.params?.returnScreen || 'CreateContract';
  const contractId = route.params?.contractId;

  const loadContacts = useCallback(async () => {
    await personsStore.fetchPersons(1, 100);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadContacts();
    }, [loadContacts])
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadContacts();
    setRefreshing(false);
  }, [loadContacts]);

  const getFilteredContacts = () => {
    const contacts = personsStore.persons;

    if (searchQuery) {
      return contacts.filter(contact => {
        const fullName = getFullName(contact).toLowerCase();
        return fullName.includes(searchQuery.toLowerCase());
      });
    }

    return contacts;
  };

  const filteredContacts = getFilteredContacts();
  const isLoading = personsStore.isLoading && !refreshing;

  const handleContactPress = (contact: Person) => {
    if (selectMode) {
      navigation.navigate(returnScreen, {
        selectedContact: contact,
        contactType: contactType,
        contractId: contractId,
      });
    } else {
      navigation.navigate('ContactDetail', { contactId: contact.id });
    }
  };

  const handleAddContact = () => {
    navigation.navigate('ContactDetail', { isNew: true, defaultType: contactType });
  };

  const renderContact = ({ item, index }: { item: Person; index: number }) => {
    const isFirst = index === 0;
    const isLast = index === filteredContacts.length - 1;
    const fullName = getFullName(item);
    const passportInfo = item.passport
      ? `${item.passport.serie || ''} ${item.passport.number || ''}`.trim()
      : '';
    console.log('Contact item:', JSON.stringify(item), 'fullName:', fullName);

    return (
      <TouchableOpacity
        style={[
          s.contactItem,
          isFirst && s.contactItemFirst,
          isLast && s.contactItemLast,
        ]}
        onPress={() => handleContactPress(item)}
        activeOpacity={0.7}
      >
        <View style={[s.avatar, { backgroundColor: getAvatarColor(item.id) }]}>
          <Text style={s.avatarEmoji}>{getAvatarEmoji(item.id)}</Text>
        </View>
        <View style={s.contactInfo}>
          <Text style={[Typography['Callout / Regular'], s.contactName]}>
            {fullName || 'Без имени'}
          </Text>
          <Text style={[Typography['Footnote / Regular'], s.contactPhone]}>
            {passportInfo || 'Нет паспорта'}
          </Text>
        </View>
        <Icon name="chevron-right" size={20} color={colors.Neutral[500]} />
      </TouchableOpacity>
    );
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
          {selectMode
            ? contactType === 'seller'
              ? 'Выбор продавца'
              : contactType === 'buyer'
              ? 'Выбор покупателя'
              : 'Выбрать контакт'
            : 'Мои контакты'}
        </Text>
        <TouchableOpacity
          style={s.addButton}
          onPress={handleAddContact}
          activeOpacity={0.7}
        >
          <Icon name="plus" size={24} color={colors.Primary[500]} />
        </TouchableOpacity>
      </View>

      <View style={s.searchContainer}>
        <Icon name="search" size={20} color={colors.Neutral[500]} />
        <TextInput
          style={[Typography['Body / Regular'], s.searchInput]}
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Поиск контактов"
          placeholderTextColor={colors.Neutral[500]}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Icon name="x-mark" size={20} color={colors.Neutral[500]} />
          </TouchableOpacity>
        )}
      </View>

      {isLoading ? (
        <View style={s.loadingContainer}>
          <ActivityIndicator size="large" color={colors.Primary[500]} />
        </View>
      ) : filteredContacts.length === 0 ? (
        <View style={s.emptyState}>
          <Icon name="users" size={24} color={hexToRgba('#EBEBF5', 0.3)} />
          <Text style={[Typography['Headline / Regular'], s.emptyTitle]}>
            {searchQuery ? 'Контакты не найдены' : 'Нет контактов'}
          </Text>
          <Text style={[Typography['Callout / Regular'], s.emptySubtitle]}>
            {searchQuery ? 'Попробуйте изменить поисковый запрос' : 'Добавьте первый контакт'}
          </Text>
          {!searchQuery && (
            <TouchableOpacity style={s.emptyButton} onPress={handleAddContact}>
              <Text style={[Typography['Subheadline / Emphasized'], { color: '#FFF' }]}>
                Добавить контакт
              </Text>
            </TouchableOpacity>
          )}
        </View>
      ) : (
        <FlatList
          data={filteredContacts}
          renderItem={renderContact}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={s.listContent}
          showsVerticalScrollIndicator={false}
          ItemSeparatorComponent={() => <View style={s.separator} />}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={colors.Primary[500]}
            />
          }
        />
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
  addButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1C1C23',
    marginHorizontal: 16,
    marginBottom: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 16,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    color: '#FFF',
    padding: 0,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 100,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1C1C23',
    padding: 12,
  },
  contactItemFirst: {
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  contactItemLast: {
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarEmoji: {
    fontSize: 22,
  },
  contactInfo: {
    flex: 1,
    marginLeft: 12,
  },
  contactName: {
    color: colors.Neutral[100],
  },
  contactPhone: {
    color: hexToRgba('#EBEBF5', 0.6),
    marginTop: 2,
  },
  separator: {
    height: 1,
    backgroundColor: hexToRgba('#EBEBF5', 0.05),
    marginLeft: 68,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  emptyTitle: {
    color: '#FFF',
    marginTop: 16,
  },
  emptySubtitle: {
    color: hexToRgba('#EBEBF5', 0.6),
    textAlign: 'center',
    marginTop: 4,
  },
  emptyButton: {
    backgroundColor: colors.Primary[500],
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 50,
    marginTop: 24,
  },
});
