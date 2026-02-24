import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  TouchableOpacity,
  Alert,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { observer } from 'mobx-react-lite';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import Share from 'react-native-share';
import RNFS from 'react-native-fs';
import { colors } from '../../core/colors/colors';
import { Typography } from '../../core/fonts/typography';
import { hexToRgba } from '../../core/utils/hexToRGBA';
import { Icon } from '../../core/components/icon/Icon';
import { RadialBackground } from '../../core/components/radialBG/RadialBackground';
import { GlassButton } from '../../core/components/glass/glassButton';

type RouteParams = {
  ContractSuccess: {
    pdfPath?: string;
    carBrand?: string;
    carModel?: string;
  };
};

export const ContractSuccessScreen = observer(() => {
  const navigation = useNavigation<any>();
  const route = useRoute<RouteProp<RouteParams, 'ContractSuccess'>>();
  const pdfPath = route.params?.pdfPath;
  const carBrand = route.params?.carBrand || '';
  const carModel = route.params?.carModel || '';
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const checkScale = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          useNativeDriver: true,
          tension: 50,
          friction: 7,
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]),
      Animated.spring(checkScale, {
        toValue: 1,
        useNativeDriver: true,
        tension: 100,
        friction: 6,
        delay: 200,
      }),
    ]).start();
  }, []);

  const handleGoHome = () => {
    navigation.reset({
      index: 0,
      routes: [{ name: 'Main' }],
    });
  };

  const handleShare = async () => {
    if (!pdfPath || pdfPath.trim() === '') {
      Alert.alert('Ошибка', 'PDF файл не найден');
      return;
    }

    try {
      const fileExists = await RNFS.exists(pdfPath);
      if (!fileExists) {
        Alert.alert('Ошибка', 'Файл не существует');
        return;
      }

      const carInfo = carBrand && carModel ? `${carBrand} ${carModel}` : '';
      const title = carInfo ? `ДКП ${carInfo}` : 'Договор купли-продажи';
      const message = carInfo ? `Договор купли-продажи ${carInfo}` : 'Договор купли-продажи';

      const shareOptions = {
        title,
        message,
        url: `file://${pdfPath}`,
        type: 'application/pdf',
        subject: title,
        failOnCancel: false,
      };

      await Share.open(shareOptions);
    } catch (error: any) {
      if (error?.message !== 'User did not share') {
        console.log('Share error details:', error);
        Alert.alert('Ошибка шаринга', error?.message || 'Не удалось поделиться файлом');
      }
    }
  };

  const handleDownload = async () => {
    if (!pdfPath) {
      Alert.alert('Ошибка', 'PDF файл не найден');
      return;
    }

    try {
      const fileExists = await RNFS.exists(pdfPath);
      if (!fileExists) {
        Alert.alert('Ошибка', 'Файл не существует');
        return;
      }

      const fileName = pdfPath.split('/').pop() || 'Dogovor.pdf';

      if (Platform.OS === 'android') {
        Alert.alert('Готово', `Договор уже сохранён в папку Загрузки:\n${fileName}`);
      } else {
        Alert.alert('PDF сохранён', 'Договор сохранён в папке Documents');
      }
    } catch (error: any) {
      Alert.alert('Ошибка', 'Не удалось проверить файл');
    }
  };

  return (
    <SafeAreaView style={s.root}>
      <RadialBackground />

      <View style={s.content}>
        <Animated.View
          style={[
            s.iconContainer,
            {
              transform: [{ scale: scaleAnim }],
              opacity: opacityAnim,
            },
          ]}
        >
          <View style={s.iconCircle}>
            <Animated.View style={{ transform: [{ scale: checkScale }] }}>
              <Icon name="check" size={24} color="#FFF" />
            </Animated.View>
          </View>
        </Animated.View>

        <Animated.View style={{ opacity: opacityAnim }}>
          <Text style={[Typography['Title 2 / Emphasized'], s.title]}>
            Договор создан!
          </Text>
          <Text style={[Typography['Callout / Regular'], s.subtitle]}>
            Договор купли-продажи успешно сохранён.{'\n'}
            Вы можете поделиться им или скачать в PDF.
          </Text>
        </Animated.View>

        <Animated.View style={[s.actionsContainer, { opacity: opacityAnim }]}>
          <View style={s.actionRow}>
            <TouchableOpacity style={s.roundButton} onPress={handleShare} activeOpacity={0.7}>
              <Icon name="share" size={20} color="#FFF" />
            </TouchableOpacity>

            <TouchableOpacity style={s.ovalButton} onPress={handleDownload} activeOpacity={0.7}>
              <Text style={[Typography['Subheadline / Emphasized'], { color: '#FFF' }]}>
                Скачать
              </Text>
            </TouchableOpacity>

            <TouchableOpacity style={s.roundButton} onPress={() => navigation.goBack()} activeOpacity={0.7}>
              <Icon name="edit" size={20} color="#FFF" />
            </TouchableOpacity>
          </View>
        </Animated.View>
      </View>

      <View style={s.buttonWrapper}>
        <GlassButton
          title="На главную"
          onPress={handleGoHome}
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
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  iconContainer: {
    marginBottom: 32,
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.Success[500],
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    color: '#FFF',
    textAlign: 'center',
    marginBottom: 12,
  },
  subtitle: {
    color: hexToRgba('#EBEBF5', 0.6),
    textAlign: 'center',
    lineHeight: 22,
  },
  actionsContainer: {
    marginTop: 40,
    width: '100%',
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  roundButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.Primary[500],
    justifyContent: 'center',
    alignItems: 'center',
  },
  ovalButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 999,
    backgroundColor: colors.Primary[500],
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonWrapper: {
    paddingHorizontal: 16,
    paddingBottom: 34,
  },
});
