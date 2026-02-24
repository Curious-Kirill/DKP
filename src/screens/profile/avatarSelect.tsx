import React, { useState } from 'react';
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
import { GlassButton } from '../../core/components/glass/glassButton';
import authStore from '../../../store/state/authStore/authStore';

const AVATAR_COLORS = [
  { id: 'red', hex: '#AC2424' },
  { id: 'brown', hex: '#9D3113' },
  { id: 'peach', hex: '#EA7A55' },
  { id: 'yellow_peach', hex: '#C88443' },
  { id: 'mustard', hex: '#9D7A13' },
  { id: 'digital', hex: '#AAD000' },
  { id: 'olive', hex: '#849341' },
  { id: 'green', hex: '#539D13' },
  { id: 'wave', hex: '#139D71' },
  { id: 'sky', hex: '#13719D' },
  { id: 'baby_blue', hex: '#3260E0' },
  { id: 'indigo', hex: '#3123FF' },
  { id: 'blue', hex: '#0F00B6' },
  { id: 'purple', hex: '#5A139D' },
  { id: 'blush', hex: '#894A8F' },
  { id: 'hot_pink', hex: '#9D138C' },
  { id: 'pink', hex: '#9D1358' },
];

const EMOJI_OPTIONS = [
  { id: 'bear', emoji: '🐻' },
  { id: 'rabbit', emoji: '🐰' },
  { id: 'koala', emoji: '🐨' },
  { id: 'polar_bear', emoji: '🐻‍❄️' },
  { id: 'panda', emoji: '🐼' },
  { id: 'hamster', emoji: '🐹' },
  { id: 'mouse', emoji: '🐭' },
  { id: 'dog', emoji: '🐶' },
  { id: 'monkey', emoji: '🐵' },
  { id: 'fox', emoji: '🦊' },
  { id: 'cat', emoji: '🐱' },
  { id: 'lion', emoji: '🦁' },
  { id: 'tiger', emoji: '🐯' },
  { id: 'moose', emoji: '🫎' },
  { id: 'frog', emoji: '🐸' },
  { id: 'dragon', emoji: '🐲' },
  { id: 'octopus', emoji: '🐙' },
];

export const AvatarSelectScreen = observer(() => {
  const navigation = useNavigation();
  const [selectedColor, setSelectedColor] = useState(AVATAR_COLORS[16]);
  const [selectedEmoji, setSelectedEmoji] = useState(EMOJI_OPTIONS[10]);
  const [isLoading, setIsLoading] = useState(false);

  const handleSave = async () => {
    setIsLoading(true);
    try {
      const success = await authStore.updateAvatar(
        selectedColor.id,
        selectedEmoji.id
      );

      if (success) {
        navigation.goBack();
      }
    } catch (error) {
    } finally {
      setIsLoading(false);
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
          Аватар
        </Text>
        <View style={s.backButton} />
      </View>

      <ScrollView
        style={s.scrollView}
        contentContainerStyle={s.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={s.avatarSection}>
          <View style={[s.avatar, { backgroundColor: selectedColor.hex }]}>
            <Text style={s.avatarEmoji}>{selectedEmoji.emoji}</Text>
          </View>
        </View>

        <Text style={[Typography['Footnote / Regular'], s.sectionLabel]}>
          Цвет аватара
        </Text>
        <View style={s.colorPicker}>
          {AVATAR_COLORS.map((color) => (
            <TouchableOpacity
              key={color.id}
              style={[
                s.colorOption,
                { backgroundColor: color.hex },
                selectedColor.id === color.id && s.colorOptionSelected,
              ]}
              onPress={() => setSelectedColor(color)}
              activeOpacity={0.7}
            >
              {selectedColor.id === color.id && (
                <Icon name="check" size={16} color="#FFF" />
              )}
            </TouchableOpacity>
          ))}
        </View>

        <Text style={[Typography['Footnote / Regular'], s.sectionLabel]}>
          Эмодзи
        </Text>
        <View style={s.emojiPicker}>
          {EMOJI_OPTIONS.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={[
                s.emojiOption,
                selectedEmoji.id === item.id && s.emojiOptionSelected,
              ]}
              onPress={() => setSelectedEmoji(item)}
              activeOpacity={0.7}
            >
              <Text style={s.emojiText}>{item.emoji}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      <View style={s.buttonWrapper}>
        <GlassButton
          title="Сохранить"
          onPress={handleSave}
        />
      </View>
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
    paddingBottom: 100,
  },
  avatarSection: {
    alignItems: 'center',
    marginVertical: 24,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarEmoji: {
    fontSize: 48,
  },
  sectionLabel: {
    color: hexToRgba('#EBEBF5', 0.6),
    marginBottom: 12,
    marginTop: 16,
  },
  colorPicker: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  colorOption: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  colorOptionSelected: {
    borderWidth: 3,
    borderColor: '#FFF',
  },
  emojiPicker: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  emojiOption: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#1C1C23',
    justifyContent: 'center',
    alignItems: 'center',
  },
  emojiOptionSelected: {
    backgroundColor: colors.Primary[500],
  },
  emojiText: {
    fontSize: 24,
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
