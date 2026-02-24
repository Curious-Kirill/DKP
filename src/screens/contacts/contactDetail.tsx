import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Alert,
  Switch,
  Platform,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { SafeAreaView } from 'react-native-safe-area-context';
import { observer } from 'mobx-react-lite';
import { useNavigation, useRoute } from '@react-navigation/native';
import { colors } from '../../core/colors/colors';
import { Typography } from '../../core/fonts/typography';
import { hexToRgba } from '../../core/utils/hexToRGBA';
import { Icon } from '../../core/components/icon/Icon';
import { RadialBackground } from '../../core/components/radialBG/RadialBackground';
import { CloseButton } from '../../core/components/closeButton/CloseButton';
import { OkButton44 } from '../../../assets/icons/44/OkButton44';
import { PassportCameraBottomSheet, PassportCameraBottomSheetRef } from '../../components/PassportCamera/PassportCameraBottomSheet';
import { OcrPassportData } from '../../../store/state/ocrStore/ocrStore.api';
import personsStore from '../../../store/state/personsStore/personsStore';

const AVATAR_EMOJI = '🐻';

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

interface InputFieldProps {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  required?: boolean;
  error?: boolean;
  keyboardType?: 'default' | 'phone-pad' | 'email-address' | 'numeric';
}

const InputField = ({
  label,
  value,
  onChangeText,
  placeholder,
  required = false,
  error = false,
  keyboardType = 'default'
}: InputFieldProps) => {
  const getPlaceholder = () => {
    if (placeholder) return placeholder;
    if (error) return 'Обязательное поле';
    return required ? 'Обязательно' : 'Необязательно';
  };

  return (
    <View style={s.inputRow}>
      <Text style={[Typography['Body / Regular'], s.inputLabel]}>{label}</Text>
      <View style={s.inputRightContainer}>
        <TextInput
          style={[
            Typography['Body / Regular'],
            s.input,
            error && s.inputError
          ]}
          value={value}
          onChangeText={onChangeText}
          placeholder={getPlaceholder()}
          placeholderTextColor={error ? colors.Error[500] : hexToRgba('#EBEBF5', 0.3)}
          keyboardType={keyboardType}
        />
      </View>
    </View>
  );
};

export const ContactDetailScreen = observer(() => {
  const navigation = useNavigation();
  const route = useRoute<any>();
  const isNew = route.params?.isNew || false;
  const contactId = route.params?.contactId;
  const contactData = route.params?.contactData;

  const passportCameraRef = useRef<PassportCameraBottomSheetRef>(null);

  const [saveProfile, setSaveProfile] = useState(true);
  const [surname, setSurname] = useState('');
  const [name, setName] = useState('');
  const [fathername, setFathername] = useState('');
  const [birthdate, setBirthdate] = useState('');
  const [passportSerie, setPassportSerie] = useState('');
  const [passportNumber, setPassportNumber] = useState('');
  const [passportIssuer, setPassportIssuer] = useState('');
  const [passportIssueDate, setPassportIssueDate] = useState('');
  const [country, setCountry] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showErrors, setShowErrors] = useState(false);
  const [showBirthDatePicker, setShowBirthDatePicker] = useState(false);

  const [initialData, setInitialData] = useState({
    surname: '',
    name: '',
    fathername: '',
    birthdate: '',
    passportSerie: '',
    passportNumber: '',
    passportIssuer: '',
    passportIssueDate: '',
    country: '',
  });

  const hasPassportData = passportSerie.trim() || passportNumber.trim() || passportIssuer.trim() || passportIssueDate.trim();

  useEffect(() => {
    if (contactData) {
      const data = {
        surname: contactData.surname || '',
        name: contactData.name || '',
        fathername: contactData.fathername || '',
        birthdate: contactData.birthdate || '',
        passportSerie: contactData.passport?.serie || '',
        passportNumber: contactData.passport?.number || '',
        passportIssuer: contactData.passport?.issuer || '',
        passportIssueDate: contactData.passport?.issue_date || '',
        country: contactData.country || '',
      };

      setSurname(data.surname);
      setName(data.name);
      setFathername(data.fathername);
      setBirthdate(data.birthdate);
      setPassportSerie(data.passportSerie);
      setPassportNumber(data.passportNumber);
      setPassportIssuer(data.passportIssuer);
      setPassportIssueDate(data.passportIssueDate);
      setCountry(data.country);
      setInitialData(data);
    } else if (!isNew && contactId !== undefined && contactId !== null) {
      const contact = personsStore.getPersonById(contactId);

      if (contact) {
        const data = {
          surname: contact.surname || '',
          name: contact.name || '',
          fathername: contact.fathername || '',
          birthdate: contact.birthdate || '',
          passportSerie: contact.passport?.serie || '',
          passportNumber: contact.passport?.number || '',
          passportIssuer: contact.passport?.issuer || '',
          passportIssueDate: contact.passport?.issue_date || '',
          country: contact.country || '',
        };

        setSurname(data.surname);
        setName(data.name);
        setFathername(data.fathername);
        setBirthdate(data.birthdate);
        setPassportSerie(data.passportSerie);
        setPassportNumber(data.passportNumber);
        setPassportIssuer(data.passportIssuer);
        setPassportIssueDate(data.passportIssueDate);
        setCountry(data.country);
        setInitialData(data);
      }
    }
  }, [isNew, contactId, contactData]);

  const handleBirthDateChange = (event: any, selectedDate?: Date) => {
    setShowBirthDatePicker(Platform.OS === 'ios');
    if (selectedDate) {
      setBirthdate(formatDate(selectedDate));
    }
  };

  const hasChanges = () => {
    return (
      surname !== initialData.surname ||
      name !== initialData.name ||
      fathername !== initialData.fathername ||
      birthdate !== initialData.birthdate ||
      passportSerie !== initialData.passportSerie ||
      passportNumber !== initialData.passportNumber ||
      passportIssuer !== initialData.passportIssuer ||
      passportIssueDate !== initialData.passportIssueDate ||
      country !== initialData.country
    );
  };

  const handleClose = () => {
    if (hasChanges()) {
      Alert.alert(
        'Выйти без сохранения изменений?',
        'Новые данные не будут сохранены',
        [
          {
            text: 'Отменить',
            style: 'cancel',
          },
          {
            text: 'Выйти',
            style: 'destructive',
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } else {
      navigation.goBack();
    }
  };

  const validate = () => {
    const hasPassportData = passportSerie.trim() || passportNumber.trim() || passportIssuer.trim() || passportIssueDate.trim();

    if (hasPassportData && (!passportSerie.trim() || !passportNumber.trim())) {
      return false;
    }

    return surname.trim() && name.trim();
  };

  const handleSave = async () => {
    if (!validate()) {
      setShowErrors(true);
      const hasPassportData = passportSerie.trim() || passportNumber.trim() || passportIssuer.trim() || passportIssueDate.trim();
      const message = hasPassportData && (!passportSerie.trim() || !passportNumber.trim())
        ? 'Заполните серию и номер паспорта'
        : 'Заполните обязательные поля';
      Alert.alert('Ошибка', message);
      return;
    }

    setIsLoading(true);
    try {
      const hasPassportData = passportSerie.trim() || passportNumber.trim() || passportIssuer.trim() || passportIssueDate.trim();

      const personData: any = {
        surname: surname.trim(),
        name: name.trim(),
        fathername: fathername.trim() || undefined,
        birthdate: birthdate.trim() || undefined,
        country: country.trim() || undefined,
      };

      if (hasPassportData) {
        personData.passport = {
          serie: passportSerie.trim() || undefined,
          number: passportNumber.trim() || undefined,
          issuer: passportIssuer.trim() || undefined,
          issue_date: passportIssueDate.trim() || undefined,
        };
      }

      console.log('=== SAVING CONTACT ===');
      console.log('isNew:', isNew);
      console.log('contactId:', contactId);
      console.log('personData:', JSON.stringify(personData, null, 2));

      let success = false;
      let existingPersonId: number | null = null;

      if (isNew && hasPassportData && passportSerie.trim() && passportNumber.trim()) {
        console.log('Checking for existing passport...');
        const existingPerson = await personsStore.findPersonByPassport(passportSerie.trim(), passportNumber.trim());

        if (existingPerson) {
          console.log('Found existing person with same passport:', existingPerson.id);
          existingPersonId = existingPerson.id;
        }
      }

      if (existingPersonId) {
        console.log('Updating existing person:', existingPersonId);
        const existingPerson = await personsStore.getPersonById(existingPersonId);
        if (existingPerson?.passport?.id && personData.passport) {
          personData.passport.id = existingPerson.passport.id;
          console.log('Added passport.id to update:', existingPerson.passport.id);
        }
        success = await personsStore.updatePerson(existingPersonId, personData);
      } else if (isNew) {
        console.log('Creating new person');
        success = await personsStore.createPerson(personData);
      } else if (contactId) {
        console.log('Updating person:', contactId);
        const existingPerson = await personsStore.getPersonById(contactId);
        if (existingPerson?.passport?.id && personData.passport) {
          personData.passport.id = existingPerson.passport.id;
          console.log('Added passport.id to update:', existingPerson.passport.id);
        }
        success = await personsStore.updatePerson(contactId, personData);
      }

      console.log('Save result:', success);
      console.log('Error message:', personsStore.errorMessage);

      if (success) {
        const savedPerson = existingPersonId
          ? personsStore.getPersonById(existingPersonId)
          : personsStore.persons[personsStore.persons.length - 1];

        if (route.params?.returnScreen && route.params?.contactType) {
          console.log('Returning to screen:', route.params.returnScreen, 'with contact:', savedPerson);
          navigation.navigate(route.params.returnScreen, {
            selectedContact: savedPerson,
            contactType: route.params.contactType,
          });
        } else {
          navigation.goBack();
        }
      } else {
        Alert.alert('Ошибка', personsStore.errorMessage || 'Не удалось сохранить контакт');
      }
    } catch (error) {
      Alert.alert('Ошибка', 'Не удалось сохранить контакт');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = () => {
    if (contactId === undefined || contactId === null) {
      Alert.alert('Ошибка', 'ID контакта не найден');
      return;
    }

    Alert.alert(
      'Удалить контакт',
      'Вы уверены, что хотите удалить этот контакт?',
      [
        { text: 'Отмена', style: 'cancel' },
        {
          text: 'Удалить',
          style: 'destructive',
          onPress: async () => {
            setIsLoading(true);
            const success = await personsStore.deletePerson(contactId);
            setIsLoading(false);

            if (success) {
              navigation.goBack();
            } else {
              Alert.alert('Ошибка', personsStore.errorMessage || 'Не удалось удалить контакт');
            }
          },
        },
      ]
    );
  };

  const handlePassportOcrSuccess = (data: OcrPassportData) => {
    setSurname(data.surname || '');
    setName(data.name || '');
    setFathername(data.fathername || '');
    setBirthdate(data.birthdate || '');
    setCountry(data.country || '');

    if (data.passport) {
      setPassportSerie(data.passport.serie || '');
      setPassportNumber(data.passport.number || '');
      setPassportIssuer(data.passport.issuer || '');
      setPassportIssueDate(data.passport.issue_date || '');
    }
  };

  const handleScan = () => {
    passportCameraRef.current?.open();
  };

  return (
    <SafeAreaView style={s.root}>
      <RadialBackground />

      <View style={s.header}>
        <CloseButton onPress={handleClose} size={44} />
        <Text style={[Typography['Headline / Regular'], s.headerTitle]}>
          {isNew ? 'Создание профиля' : 'Редактирование профиля'}
        </Text>
        <TouchableOpacity
          onPress={handleSave}
          style={s.saveButton}
          disabled={isLoading}
        >
          <OkButton44 />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={s.scrollView}
        contentContainerStyle={s.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={s.avatarSection}>
          <View style={s.avatar}>
            <Text style={s.avatarEmoji}>{AVATAR_EMOJI}</Text>
          </View>
        </View>

        <View style={s.switchRow}>
          <Text style={[Typography['Body / Regular'], s.switchLabel]}>
            Сохранить профиль?
          </Text>
          <Switch
            value={saveProfile}
            onValueChange={setSaveProfile}
            trackColor={{ false: hexToRgba('#EBEBF5', 0.3), true: colors.Primary[500] }}
            thumbColor="#FFF"
          />
        </View>

        <Text style={[Typography['Footnote / Regular'], s.sectionTitle]}>
          Личные данные
        </Text>

        <View style={s.card}>
          <InputField
            label="Фамилия"
            value={surname}
            onChangeText={setSurname}
            required
            error={showErrors && !surname.trim()}
          />
          <InputField
            label="Имя"
            value={name}
            onChangeText={setName}
            required
            error={showErrors && !name.trim()}
          />
          <InputField
            label="Отчество"
            value={fathername}
            onChangeText={setFathername}
          />
          <TouchableOpacity
            style={s.inputRow}
            onPress={() => setShowBirthDatePicker(true)}
            activeOpacity={0.7}
          >
            <Text style={[Typography['Body / Regular'], s.inputLabel]}>Дата рождения</Text>
            <View style={s.inputRightContainer}>
              <Text style={[
                Typography['Body / Regular'],
                birthdate ? s.input : s.inputPlaceholder
              ]}>
                {birthdate || 'ДД.ММ.ГГГГ'}
              </Text>
            </View>
          </TouchableOpacity>
        </View>

        <Text style={[Typography['Footnote / Regular'], s.sectionTitle]}>
          Паспортные данные
        </Text>

        <View style={s.card}>
          <InputField
            label="Серия"
            value={passportSerie}
            onChangeText={setPassportSerie}
            placeholder="0000"
            keyboardType="numeric"
            required={hasPassportData}
            error={showErrors && hasPassportData && !passportSerie.trim()}
          />
          <InputField
            label="Номер"
            value={passportNumber}
            onChangeText={setPassportNumber}
            placeholder="000000"
            keyboardType="numeric"
            required={hasPassportData}
            error={showErrors && hasPassportData && !passportNumber.trim()}
          />
          <InputField
            label="Кем выдан"
            value={passportIssuer}
            onChangeText={setPassportIssuer}
          />
          <InputField
            label="Когда выдан"
            value={passportIssueDate}
            onChangeText={setPassportIssueDate}
            placeholder="ДД.ММ.ГГГГ"
          />
        </View>

        <Text style={[Typography['Footnote / Regular'], s.sectionTitle]}>
          Адрес регистрации
        </Text>

        <View style={s.card}>
          <InputField
            label="Страна"
            value={country}
            onChangeText={setCountry}
          />
        </View>

        {!isNew && (
          <TouchableOpacity
            style={s.deleteButton}
            onPress={handleDelete}
            activeOpacity={0.8}
          >
            <Text style={[Typography['Body / Regular'], s.deleteButtonText]}>
              Удалить контакт
            </Text>
          </TouchableOpacity>
        )}
      </ScrollView>

      <TouchableOpacity
        style={s.scanButton}
        onPress={handleScan}
        activeOpacity={0.8}
      >
        <Icon name="scan-line" size={20} color="#FFF" />
        <Text style={[Typography['Body / Regular'], s.scanButtonText]}>
          Сканировать
        </Text>
      </TouchableOpacity>

      <PassportCameraBottomSheet
        ref={passportCameraRef}
        type="seller"
        onOcrSuccess={handlePassportOcrSuccess}
      />

      {showBirthDatePicker && (
        <DateTimePicker
          value={parseDate(birthdate)}
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={handleBirthDateChange}
          maximumDate={new Date()}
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
  headerTitle: {
    color: '#FFF',
  },
  saveButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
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
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#4CAF50',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarEmoji: {
    fontSize: 40,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  switchLabel: {
    color: '#FFF',
  },
  sectionTitle: {
    color: hexToRgba('#EBEBF5', 0.6),
    marginTop: 24,
    marginBottom: 12,
    textTransform: 'uppercase',
  },
  card: {
    backgroundColor: hexToRgba('#EBEBF5', 0.05),
    borderRadius: 16,
    overflow: 'hidden',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: hexToRgba('#EBEBF5', 0.1),
  },
  inputLabel: {
    color: '#FFF',
    flex: 1,
  },
  inputRightContainer: {
    flex: 1,
    alignItems: 'flex-end',
  },
  input: {
    color: '#FFF',
    textAlign: 'right',
    width: '100%',
    paddingVertical: 0,
  },
  inputPlaceholder: {
    color: hexToRgba('#EBEBF5', 0.3),
    textAlign: 'right',
  },
  inputError: {
    color: colors.Error[500],
  },
  scanButton: {
    position: 'absolute',
    bottom: 20,
    left: '25%',
    right: '25%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.Primary[500],
    borderRadius: 50,
    paddingVertical: 16,
    gap: 8,
  },
  scanButtonText: {
    color: '#FFF',
  },
  deleteButton: {
    alignItems: 'center',
    paddingVertical: 16,
    marginTop: 16,
  },
  deleteButtonText: {
    color: colors.Error[500],
  },
});
