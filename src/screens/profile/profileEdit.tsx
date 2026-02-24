import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Alert,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { observer } from 'mobx-react-lite';
import { useNavigation } from '@react-navigation/native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { colors } from '../../core/colors/colors';
import { Typography } from '../../core/fonts/typography';
import { hexToRgba } from '../../core/utils/hexToRGBA';
import { Icon } from '../../core/components/icon/Icon';
import { RadialBackground } from '../../core/components/radialBG/RadialBackground';
import { CloseButton } from '../../core/components/closeButton/CloseButton';
import { ConfirmButton44 } from '../../../assets/icons/44/ConfirmButton44';
import { PassportCameraBottomSheet, PassportCameraBottomSheetRef } from '../../components/PassportCamera/PassportCameraBottomSheet';
import { OcrPassportData } from '../../../store/state/ocrStore/ocrStore.api';
import { findPersonByPassportApi } from '../../../store/state/personsStore/personsStore.api';
import authStore from '../../../store/state/authStore/authStore';
import { updatePersonApi } from '../../../store/state/authStore/authStore.api';

interface InputFieldProps {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
  isFirst?: boolean;
  isLast?: boolean;
}

const InputField = ({
  label,
  value,
  onChangeText,
  placeholder,
  isFirst,
  isLast,
}: InputFieldProps) => (
  <View
    style={[
      s.inputRow,
      isFirst && s.inputRowFirst,
      isLast && s.inputRowLast,
      !isLast && s.inputRowBorder,
    ]}
  >
    <Text style={[Typography['Callout / Regular'], s.inputLabel]}>{label}</Text>
    <TextInput
      style={[Typography['Callout / Regular'], s.input]}
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      placeholderTextColor={hexToRgba('#EBEBF5', 0.3)}
    />
  </View>
);

interface DateInputFieldProps {
  label: string;
  value: string;
  onPress: () => void;
  placeholder: string;
  isFirst?: boolean;
  isLast?: boolean;
}

const DateInputField = ({
  label,
  value,
  onPress,
  placeholder,
  isFirst,
  isLast,
}: DateInputFieldProps) => (
  <TouchableOpacity
    style={[
      s.inputRow,
      isFirst && s.inputRowFirst,
      isLast && s.inputRowLast,
      !isLast && s.inputRowBorder,
    ]}
    onPress={onPress}
    activeOpacity={0.7}
  >
    <Text style={[Typography['Callout / Regular'], s.inputLabel]}>{label}</Text>
    <Text
      style={[
        Typography['Callout / Regular'],
        s.input,
        !value && { color: hexToRgba('#EBEBF5', 0.3) },
      ]}
    >
      {value || placeholder}
    </Text>
  </TouchableOpacity>
);

const formatDate = (date: Date): string => {
  const day = date.getDate().toString().padStart(2, '0');
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const year = date.getFullYear();
  return `${day}.${month}.${year}`;
};

const parseDate = (dateString: string): Date => {
  if (!dateString) return new Date();
  const parts = dateString.split('.');
  if (parts.length === 3) {
    return new Date(parseInt(parts[2]), parseInt(parts[1]) - 1, parseInt(parts[0]));
  }
  return new Date();
};

export const ProfileEditScreen = observer(() => {
  const navigation = useNavigation<any>();
  const cameraBottomSheetRef = useRef<PassportCameraBottomSheetRef>(null);

  const [lastName, setLastName] = useState('');
  const [firstName, setFirstName] = useState(authStore.user?.name || '');
  const [middleName, setMiddleName] = useState('');
  const [birthDate, setBirthDate] = useState('');

  const [passportSeries, setPassportSeries] = useState('');
  const [passportNumber, setPassportNumber] = useState('');
  const [passportIssuedBy, setPassportIssuedBy] = useState('');
  const [passportIssuedDate, setPassportIssuedDate] = useState('');

  const [country, setCountry] = useState('');
  const [region, setRegion] = useState('');
  const [city, setCity] = useState('');
  const [street, setStreet] = useState('');
  const [house, setHouse] = useState('');
  const [apartment, setApartment] = useState('');

  const [isSaving, setIsSaving] = useState(false);

  const [showBirthDatePicker, setShowBirthDatePicker] = useState(false);
  const [showPassportDatePicker, setShowPassportDatePicker] = useState(false);
  const [linkedPersonId, setLinkedPersonId] = useState<number | null>(null);

  const handleBirthDateChange = (event: any, selectedDate?: Date) => {
    setShowBirthDatePicker(Platform.OS === 'ios');
    if (selectedDate) {
      setBirthDate(formatDate(selectedDate));
    }
  };

  const handlePassportDateChange = (event: any, selectedDate?: Date) => {
    setShowPassportDatePicker(Platform.OS === 'ios');
    if (selectedDate) {
      setPassportIssuedDate(formatDate(selectedDate));
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      if (passportSeries && passportNumber) {
        const existingPerson = await findPersonByPassportApi(passportSeries, passportNumber);
        if (existingPerson && existingPerson.id !== linkedPersonId) {
          Alert.alert('Ошибка', 'Паспорт уже используется другим контактом');
          setIsSaving(false);
          return;
        }
      }

      const response = await updatePersonApi({
        surname: lastName,
        name: firstName,
        fathername: middleName,
        birthdate: birthDate,
        country: country,
        region: region,
        passport: {
          serie: passportSeries,
          number: passportNumber,
          issuer: passportIssuedBy,
          issue_date: passportIssuedDate,
        },
      });
      if (response.data.success) {
        navigation.goBack();
      } else {
        Alert.alert('Ошибка', response.data.message || 'Не удалось сохранить данные');
      }
    } catch (error: any) {
      Alert.alert('Ошибка', error.response?.data?.message || 'Не удалось сохранить данные');
    } finally {
      setIsSaving(false);
    }
  };

  const handleScan = () => {
    cameraBottomSheetRef.current?.open();
  };

  const handleOcrSuccess = async (ocrData: OcrPassportData) => {
    const serie = ocrData.passport?.serie;
    const number = ocrData.passport?.number;

    if (serie && number) {
      const existingPerson = await findPersonByPassportApi(serie, number);

      if (existingPerson) {
        setLinkedPersonId(existingPerson.id);
        if (existingPerson.surname) setLastName(existingPerson.surname);
        if (existingPerson.name) setFirstName(existingPerson.name);
        if (existingPerson.fathername) setMiddleName(existingPerson.fathername);
        if (existingPerson.birthdate) setBirthDate(existingPerson.birthdate);
        if (existingPerson.country) setCountry(existingPerson.country);
        if (existingPerson.region) setRegion(existingPerson.region);
        if (existingPerson.passport) {
          if (existingPerson.passport.serie) setPassportSeries(existingPerson.passport.serie);
          if (existingPerson.passport.number) setPassportNumber(existingPerson.passport.number);
          if (existingPerson.passport.issuer) setPassportIssuedBy(existingPerson.passport.issuer);
          if (existingPerson.passport.issue_date) setPassportIssuedDate(existingPerson.passport.issue_date);
        }
        Alert.alert('Найден', 'Паспорт найден в системе, данные заполнены');
        return;
      }
    }

    setLinkedPersonId(null);
    if (ocrData.surname) setLastName(ocrData.surname);
    if (ocrData.name) setFirstName(ocrData.name);
    if (ocrData.fathername) setMiddleName(ocrData.fathername);
    if (ocrData.birthdate) setBirthDate(ocrData.birthdate);
    if (ocrData.country) setCountry(ocrData.country);
    if (ocrData.region) setRegion(ocrData.region);
    if (ocrData.passport) {
      if (ocrData.passport.serie) setPassportSeries(ocrData.passport.serie);
      if (ocrData.passport.number) setPassportNumber(ocrData.passport.number);
      if (ocrData.passport.issuer) setPassportIssuedBy(ocrData.passport.issuer);
      if (ocrData.passport.issue_date) setPassportIssuedDate(ocrData.passport.issue_date);
    }
  };

  return (
    <SafeAreaView style={s.root}>
      <RadialBackground />

      <View style={s.header}>
        <CloseButton onPress={() => navigation.goBack()} size={44} />
        <Text style={[Typography['Headline / Regular'], s.headerTitle]}>
          Мои данные
        </Text>
        <TouchableOpacity
          onPress={handleSave}
          disabled={isSaving}
          style={{ width: 44, height: 44, opacity: isSaving ? 0.5 : 1 }}
        >
          {isSaving ? (
            <ActivityIndicator size="small" color="#FFF" style={{ flex: 1 }} />
          ) : (
            <ConfirmButton44 />
          )}
        </TouchableOpacity>
      </View>

      <ScrollView
        style={s.scrollView}
        contentContainerStyle={s.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <TouchableOpacity
          style={s.avatarContainer}
          onPress={() => navigation.navigate('AvatarSelect')}
          activeOpacity={0.8}
        >
          <View style={s.avatar}>
            <Text style={s.avatarEmoji}>🐱</Text>
          </View>
        </TouchableOpacity>

        <View style={s.infoBlock}>
          <Text style={[Typography['Headline / Regular'], s.infoTitle]}>
            Ваши данные
          </Text>
          <Text style={[Typography['Callout / Regular'], s.infoDescription]}>
            Сохраните свои данные – так при составлении договора вы сможете сразу выбрать себя как покупателя или продавца.
          </Text>
        </View>

        <View style={s.section}>
          <Text style={[Typography['Footnote / Regular'], s.sectionTitle]}>
            Личные данные
          </Text>
          <View style={s.inputGroup}>
            <InputField
              label="Фамилия"
              value={lastName}
              onChangeText={setLastName}
              placeholder="Обязательно"
              isFirst
            />
            <InputField
              label="Имя"
              value={firstName}
              onChangeText={setFirstName}
              placeholder="Обязательно"
            />
            <InputField
              label="Отчество"
              value={middleName}
              onChangeText={setMiddleName}
              placeholder="Необязательно"
            />
            <DateInputField
              label="Дата рождения"
              value={birthDate}
              onPress={() => setShowBirthDatePicker(true)}
              placeholder="Обязательно"
              isLast
            />
          </View>
        </View>

        <View style={s.section}>
          <Text style={[Typography['Footnote / Regular'], s.sectionTitle]}>
            Паспортные данные
          </Text>
          <View style={s.inputGroup}>
            <InputField
              label="Серия"
              value={passportSeries}
              onChangeText={setPassportSeries}
              placeholder="Обязательно"
              isFirst
            />
            <InputField
              label="Номер"
              value={passportNumber}
              onChangeText={setPassportNumber}
              placeholder="Обязательно"
            />
            <InputField
              label="Кем выдан"
              value={passportIssuedBy}
              onChangeText={setPassportIssuedBy}
              placeholder=""
            />
            <DateInputField
              label="Когда выдан"
              value={passportIssuedDate}
              onPress={() => setShowPassportDatePicker(true)}
              placeholder="Выберите дату"
              isLast
            />
          </View>
        </View>

        <View style={s.section}>
          <Text style={[Typography['Footnote / Regular'], s.sectionTitle]}>
            Адрес регистрации
          </Text>
          <View style={s.inputGroup}>
            <InputField
              label="Страна"
              value={country}
              onChangeText={setCountry}
              placeholder=""
              isFirst
            />
            <InputField
              label="Регион"
              value={region}
              onChangeText={setRegion}
              placeholder=""
            />
            <InputField
              label="Город"
              value={city}
              onChangeText={setCity}
              placeholder=""
            />
            <InputField
              label="Улица"
              value={street}
              onChangeText={setStreet}
              placeholder=""
            />
            <InputField
              label="Дом"
              value={house}
              onChangeText={setHouse}
              placeholder=""
            />
            <InputField
              label="Квартира"
              value={apartment}
              onChangeText={setApartment}
              placeholder=""
              isLast
            />
          </View>
        </View>
      </ScrollView>

      <View style={s.buttonWrapper}>
        <TouchableOpacity
          style={s.scanButton}
          onPress={handleScan}
          activeOpacity={0.8}
        >
          <Icon name="scan-line" size={20} color="#FFF" />
          <Text style={[Typography['Subheadline / Emphasized'], s.scanButtonText]}>
            Сканировать
          </Text>
        </TouchableOpacity>
      </View>

      {showBirthDatePicker && (
        <DateTimePicker
          value={parseDate(birthDate)}
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={handleBirthDateChange}
          maximumDate={new Date()}
        />
      )}

      {showPassportDatePicker && (
        <DateTimePicker
          value={parseDate(passportIssuedDate)}
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={handlePassportDateChange}
          maximumDate={new Date()}
        />
      )}

      <PassportCameraBottomSheet
        ref={cameraBottomSheetRef}
        type="seller"
        onOcrSuccess={handleOcrSuccess}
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
  headerButton: {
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
  avatarContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 999,
    backgroundColor: '#9D1358',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarEmoji: {
    fontSize: 50,
  },
  infoBlock: {
    marginBottom: 24,
  },
  infoTitle: {
    color: '#FFF',
    marginBottom: 8,
  },
  infoDescription: {
    color: hexToRgba('#EBEBF5', 0.6),
  },
  section: {
    marginBottom: 16,
  },
  sectionTitle: {
    color: hexToRgba('#EBEBF5', 0.6),
    marginBottom: 8,
  },
  inputGroup: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#1C1C23',
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  inputRowFirst: {
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  inputRowLast: {
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
  },
  inputRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: hexToRgba('#FFFFFF', 0.1),
  },
  inputLabel: {
    color: '#FFF',
    flex: 1,
  },
  input: {
    color: hexToRgba('#EBEBF5', 0.6),
    textAlign: 'right',
    flex: 1,
  },
  buttonWrapper: {
    position: 'absolute',
    bottom: 34,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  scanButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.Primary[500],
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 50,
    gap: 8,
  },
  scanButtonText: {
    color: '#FFF',
  },
});
