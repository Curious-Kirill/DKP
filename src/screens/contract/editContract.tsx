import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Animated,
  Dimensions,
  Alert,
  Platform,
  TextInput,
  Modal,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { SafeAreaView } from 'react-native-safe-area-context';
import { observer } from 'mobx-react-lite';
import { useNavigation, useRoute } from '@react-navigation/native';
import RNFS from 'react-native-fs';
import { colors } from '../../core/colors/colors';
import { Typography } from '../../core/fonts/typography';
import { hexToRgba } from '../../core/utils/hexToRGBA';
import { Icon } from '../../core/components/icon/Icon';
import { RadialBackground } from '../../core/components/radialBG/RadialBackground';
import { CloseButton } from '../../core/components/closeButton/CloseButton';
import { NextButton } from '../../core/components/nextButton/NextButton';
import { ShootButton } from '../../core/components/shootButton/ShootButton';
import contractsStore from '../../../store/state/contractsStore/contractsStore';
import { Contract } from '../../../store/state/contractsStore/contractsStore.api';
import carsStore from '../../../store/state/carsStore/carsStore';
import { InfoTab } from '../../../assets/icons/tabs/InfoTab';
import { CarTab } from '../../../assets/icons/tabs/CarTab';
import { CheckTab } from '../../../assets/icons/tabs/CheckTab';
import { STSCameraBottomSheet, STSCameraBottomSheetRef } from '../../components/STSCamera/STSCameraBottomSheet';
import { PassportCameraBottomSheet, PassportCameraBottomSheetRef } from '../../components/PassportCamera/PassportCameraBottomSheet';
import { ConfirmButton44 } from '../../../assets/icons/44/ConfirmButton44';
import { generateContractPdf, ContractPdfData } from '../../core/utils/contractPdfGenerator';

type TabType = 'info' | 'car' | 'check';

const TABS: { id: TabType; title: string; icon: React.ComponentType<{ color: string }> }[] = [
  { id: 'info', title: 'Сведения', icon: InfoTab },
  { id: 'car', title: 'Автомобиль', icon: CarTab },
  { id: 'check', title: 'Проверка', icon: CheckTab },
];

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const TAB_COUNT = 3;
const TAB_WIDTH = (SCREEN_WIDTH - 48) / TAB_COUNT;

interface PersonCardProps {
  person: any;
  label: string;
  onPress: () => void;
  onShootPress?: () => void;
  hideShootButton?: boolean;
}

const PersonCard = ({ person, label, onPress, onShootPress, hideShootButton = false }: PersonCardProps) => {
  if (!person) {
    return (
      <View style={s.personCardWrapper}>
        <TouchableOpacity style={s.emptyPersonCard} onPress={onPress} activeOpacity={0.7}>
          <View style={s.emptyPersonContent}>
            <Text style={[Typography['Body / Regular'], s.emptyPersonText]}>
              {label}
            </Text>
            <Text style={[Typography['Footnote / Regular'], s.emptyPersonSubtext]}>
              или создать нового
            </Text>
          </View>
          <Icon name="chevron-right" size={20} color={hexToRgba('#EBEBF5', 0.6)} />
        </TouchableOpacity>
        {!hideShootButton && <ShootButton onPress={onShootPress || onPress} size={44} />}
      </View>
    );
  }

  const fullName = [person.surname, person.name, person.fathername]
    .filter(Boolean)
    .join(' ');
  const passportNumber = person.passport
    ? `${person.passport.serie || ''} ${person.passport.number || ''}`.trim()
    : '';

  return (
    <View style={s.personCardWrapper}>
      <TouchableOpacity style={s.personCard} onPress={onPress} activeOpacity={0.7}>
        <View style={s.personInfo}>
          <View style={s.avatar}>
            <Text style={s.avatarText}>🐻</Text>
          </View>
          <View style={s.personDetails}>
            <Text style={[Typography['Callout / Regular'], s.personName]}>
              {fullName}
            </Text>
            {passportNumber && (
              <Text style={[Typography['Footnote / Regular'], s.personPassport]}>
                {passportNumber}
              </Text>
            )}
          </View>
        </View>
        <Icon name="chevron-right" size={20} color={hexToRgba('#EBEBF5', 0.6)} />
      </TouchableOpacity>
      {!hideShootButton && <ShootButton onPress={onShootPress || onPress} size={44} />}
    </View>
  );
};

interface InfoRowProps {
  label: string;
  value: string;
  isRequired?: boolean;
  fieldPath: string;
  isEditing: boolean;
  onStartEdit: () => void;
  onSave: (value: string) => void;
  keyboardType?: 'default' | 'numeric' | 'email-address' | 'phone-pad';
}

const InfoRow = React.memo(({
  label,
  value,
  isRequired,
  fieldPath,
  isEditing,
  onStartEdit,
  onSave,
  keyboardType = 'default'
}: InfoRowProps) => {
  const inputRef = useRef<TextInput>(null);
  const currentValueRef = useRef(value);

  const handleEndEditing = useCallback(() => {
    onSave(currentValueRef.current);
  }, [onSave]);

  const handleChangeText = useCallback((text: string) => {
    currentValueRef.current = text;
  }, []);

  if (isEditing) {
    return (
      <View style={s.infoRow}>
        <Text style={[Typography['Footnote / Regular'], s.infoLabel]}>{label}</Text>
        <View style={s.infoValueContainer}>
          <TextInput
            key={`input-${fieldPath}`}
            ref={inputRef}
            style={[Typography['Body / Regular'], s.infoInput]}
            defaultValue={value}
            onChangeText={handleChangeText}
            onEndEditing={handleEndEditing}
            autoFocus
            placeholder={isRequired ? 'Обязательно' : ''}
            placeholderTextColor={hexToRgba('#EBEBF5', 0.3)}
            keyboardType={keyboardType}
          />
        </View>
      </View>
    );
  }

  return (
    <TouchableOpacity
      style={s.infoRow}
      onPress={onStartEdit}
      activeOpacity={0.7}
    >
      <Text style={[Typography['Footnote / Regular'], s.infoLabel]}>{label}</Text>
      <View style={s.infoValueContainer}>
        <Text
          style={[
            Typography['Body / Regular'],
            value ? s.infoValue : s.infoPlaceholder,
          ]}
        >
          {value || (isRequired ? 'Обязательно' : '')}
        </Text>
      </View>
    </TouchableOpacity>
  );
}, (prevProps, nextProps) => {
  return (
    prevProps.label === nextProps.label &&
    prevProps.value === nextProps.value &&
    prevProps.isRequired === nextProps.isRequired &&
    prevProps.fieldPath === nextProps.fieldPath &&
    prevProps.isEditing === nextProps.isEditing &&
    prevProps.keyboardType === nextProps.keyboardType
  );
});

interface CheckRowProps {
  label: string;
  value: string;
  isEditing: boolean;
  onStartEdit: () => void;
  onSave: (value: string) => void;
  keyboardType?: 'default' | 'numeric' | 'email-address' | 'phone-pad';
}

const CheckRow = React.memo(({
  label,
  value,
  isEditing,
  onStartEdit,
  onSave,
  keyboardType = 'default'
}: CheckRowProps) => {
  const currentValueRef = useRef(value);

  const handleEndEditing = useCallback(() => {
    onSave(currentValueRef.current);
  }, [onSave]);

  const handleChangeText = useCallback((text: string) => {
    currentValueRef.current = text;
  }, []);

  if (isEditing) {
    return (
      <View style={s.checkRow}>
        <Text style={[Typography['Body / Regular'], s.checkLabel]}>{label}</Text>
        <TextInput
          key={`check-input-${label}`}
          style={[Typography['Body / Regular'], s.checkInput]}
          defaultValue={value}
          onChangeText={handleChangeText}
          onEndEditing={handleEndEditing}
          autoFocus
          placeholder="-"
          placeholderTextColor={hexToRgba('#EBEBF5', 0.3)}
          keyboardType={keyboardType}
        />
      </View>
    );
  }

  return (
    <TouchableOpacity
      style={s.checkRow}
      onPress={onStartEdit}
      activeOpacity={0.7}
    >
      <Text style={[Typography['Body / Regular'], s.checkLabel]}>{label}</Text>
      <Text style={[Typography['Body / Regular'], s.checkValue]}>
        {value || '-'}
      </Text>
    </TouchableOpacity>
  );
}, (prevProps, nextProps) => {
  return (
    prevProps.label === nextProps.label &&
    prevProps.value === nextProps.value &&
    prevProps.isEditing === nextProps.isEditing &&
    prevProps.keyboardType === nextProps.keyboardType
  );
});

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

const formatFullName = (surname?: string | null, name?: string | null, fathername?: string | null) => {
  return [surname, name, fathername].filter(Boolean).join(' ') || '-';
};

const prepareContractDataFromApi = (contract: Contract): ContractPdfData => {
  const seller = contract.seller;
  const buyer = contract.buyer;
  const car = contract.car;

  const buildAddress = (person: typeof seller): string => {
    if (!person) return '';
    const parts = [person.index, person.country, person.region].filter(Boolean);
    return parts.join(', ');
  };

  const parsePtsOrSts = (value?: string | null): { series: string; number: string } => {
    if (!value) return { series: '', number: '' };
    const cleaned = value.replace(/\s+/g, ' ').trim();
    const parts = cleaned.split(' ');
    if (parts.length >= 2) {
      return {
        series: parts.slice(0, -1).join(' '),
        number: parts[parts.length - 1],
      };
    }
    return { series: '', number: cleaned };
  };

  const parseContractDate = (dateStr: string): Date => {
    if (dateStr.includes('.')) {
      const parts = dateStr.split('.');
      if (parts.length === 3) {
        return new Date(parseInt(parts[2], 10), parseInt(parts[1], 10) - 1, parseInt(parts[0], 10));
      }
    }
    const parsed = new Date(dateStr);
    return isNaN(parsed.getTime()) ? new Date() : parsed;
  };

  const pts = parsePtsOrSts(car?.pts);
  const sts = parsePtsOrSts(car?.sts);

  return {
    city: contract.city || '',
    date: parseContractDate(contract.date),
    seller: {
      name: formatFullName(seller?.surname, seller?.name, seller?.fathername),
      birthdate: seller?.birthdate || '',
      passportSeries: seller?.passport?.serie || '',
      passportNumber: seller?.passport?.number || '',
      passportIssuer: seller?.passport?.issuer || '',
      passportIssueDate: seller?.passport?.issue_date || '',
      address: buildAddress(seller),
    },
    buyer: {
      name: formatFullName(buyer?.surname, buyer?.name, buyer?.fathername),
      birthdate: buyer?.birthdate || '',
      passportSeries: buyer?.passport?.serie || '',
      passportNumber: buyer?.passport?.number || '',
      passportIssuer: buyer?.passport?.issuer || '',
      passportIssueDate: buyer?.passport?.issue_date || '',
      address: buildAddress(buyer),
    },
    car: {
      brand: '',
      model: car?.model || '',
      vin: car?.vin || '',
      plates: car?.plates || '',
      type: car?.type_category || '',
      year: car?.issue_year || '',
      bodyNumber: car?.body_number || '',
      color: car?.color || '',
      engineVolume: '',
      engineModel: car?.engine_model || '',
      engineNumber: car?.engine_number || '',
      enginePower: '',
      chassisNumber: car?.chassis_number || '',
    },
    pts: {
      series: pts.series,
      number: pts.number,
      issuedBy: '',
      issueDate: '',
    },
    sts: {
      series: sts.series,
      number: sts.number,
      issuedBy: '',
      issueDate: '',
    },
    price: contract.price || 0,
    keysCount: 2,
    diagnosticCard: '',
  };
};

export const EditContractScreen = (() => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const contractId = route.params?.contractId;

  const [activeTab, setActiveTab] = useState<TabType>('info');
  const [isLoading, setIsLoading] = useState(false);
  const [contract, setContract] = useState<Contract | null>(null);
  const [editingField, setEditingField] = useState<string | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [savedContractForModal, setSavedContractForModal] = useState<Contract | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const cameraBottomSheetRef = useRef<STSCameraBottomSheetRef>(null);
  const sellerCameraRef = useRef<PassportCameraBottomSheetRef>(null);
  const buyerCameraRef = useRef<PassportCameraBottomSheetRef>(null);
  const carScrollViewRef = useRef<ScrollView>(null);
  const checkScrollViewRef = useRef<ScrollView>(null);
  const animationRef = useRef(new Animated.Value(0));
  const scaleAnimationRef = useRef(new Animated.Value(1));
  const animation = animationRef.current;
  const scaleAnimation = scaleAnimationRef.current;

  const waveScale = scaleAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [0.8, 1.2],
  });

  useEffect(() => {
    const loadContract = async () => {
      if (contractId) {
        setIsLoading(true);
        const data = await contractsStore.fetchContractById(contractId);
        if (data) {
          setContract(data);
        }
        setIsLoading(false);
      } else {
        setContract({
          id: 0,
          status: 'draft',
          date: '',
          city: '',
          price: 0,
          seller_id: 0,
          buyer_id: 0,
          car_id: 0,
          seller: undefined,
          buyer: undefined,
          car: {
            id: 0,
            vin: '',
            sts: '',
            pts: '',
            plates: '',
            model: '',
            type_category: '',
            issue_year: '',
            engine_model: '',
            engine_number: '',
            chassis_number: '',
            body_number: '',
            color: '',
            created_at: '',
            updated_at: '',
          },
          created_at: '',
          updated_at: '',
        });
      }
    };
    loadContract();
  }, [contractId]);

  useEffect(() => {
    const selectedContact = route.params?.selectedContact;
    const contactType = route.params?.contactType;

    if (selectedContact && contactType && contract) {
      setContract(prev => {
        if (!prev) return null;
        return {
          ...prev,
          [contactType]: selectedContact,
          [`${contactType}_id`]: selectedContact.id,
        };
      });

      navigation.setParams({ selectedContact: undefined, contactType: undefined });
    }
  }, [route.params?.selectedContact, route.params?.contactType]);

  useEffect(() => {
    const activeIndex = TABS.findIndex(tab => tab.id === activeTab);
    Animated.sequence([
      Animated.timing(scaleAnimation, {
        toValue: 0.9,
        duration: 1,
        useNativeDriver: true,
      }),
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
  }, [activeTab]);

  useEffect(() => {
    if (activeTab === 'car' && editingField?.startsWith('car.') && carScrollViewRef.current) {
      const fieldIndex = [
        'car.sts', 'car.pts', 'car.plates',
        'car.vin', 'car.model', 'car.type_category', 'car.issue_year',
        'car.engine_model', 'car.engine_number', 'car.chassis_number',
        'car.body_number', 'car.color'
      ].indexOf(editingField);

      if (fieldIndex !== -1) {
        setTimeout(() => {
          carScrollViewRef.current?.scrollTo({
            y: Math.max(0, fieldIndex * 60 - 100),
            animated: false,
          });
        }, 50);
      }
    }
  }, [editingField, activeTab]);

  useEffect(() => {
    if (activeTab === 'check' && editingField && checkScrollViewRef.current) {
      const fieldIndex = [
        'city', 'price',
        'car.sts', 'car.pts', 'car.plates',
        'car.vin', 'car.model', 'car.type_category'
      ].indexOf(editingField);

      if (fieldIndex !== -1) {
        setTimeout(() => {
          checkScrollViewRef.current?.scrollTo({
            y: Math.max(0, fieldIndex * 120 - 100),
            animated: false,
          });
        }, 50);
      }
    }
  }, [editingField, activeTab]);

  const handleClose = () => {
    navigation.goBack();
  };

  const isCarTabValid = () => {
    if (!contract?.car) return false;
    return !!(
      contract.car.sts &&
      contract.car.pts &&
      contract.car.plates &&
      contract.car.vin &&
      contract.car.model &&
      contract.car.type_category &&
      contract.car.issue_year &&
      contract.car.engine_model &&
      contract.car.engine_number &&
      contract.car.chassis_number &&
      contract.car.body_number &&
      contract.car.color
    );
  };

  const handleNext = async () => {
    if (activeTab === 'info') {
      if (!contract?.city || !contract?.date || !contract?.price || !contract?.seller_id || !contract?.buyer_id) {
        Alert.alert('Ошибка', 'Заполните все обязательные поля: Город, Дата, Стоимость, Продавец и Покупатель');
        return;
      }
      setActiveTab('car');
    } else if (activeTab === 'car') {
      if (!isCarTabValid()) {
        Alert.alert('Ошибка', 'Заполните все обязательные поля автомобиля');
        return;
      }
      setActiveTab('check');
    } else if (activeTab === 'check') {
      await handleSaveContract();
    }
  };

  const handleDownloadAndSave = async (savedContract: Contract) => {
    try {
      const pdfData = prepareContractDataFromApi(savedContract);
      const pdfResult = await generateContractPdf(pdfData);

      if (!pdfResult.filePath) {
        Alert.alert('Ошибка', 'Не удалось сгенерировать PDF');
        return;
      }

      const fileExists = await RNFS.exists(pdfResult.filePath);
      if (!fileExists) {
        Alert.alert('Ошибка', 'Файл не найден');
        return;
      }

      if (Platform.OS === 'android') {
        Alert.alert('Успех', `Договор сохранён в папку "Загрузки"`);
      } else {
        Alert.alert('Успех', `Договор сохранён`);
      }
    } catch (error) {
      console.error('Failed to generate PDF:', error);
      Alert.alert('Ошибка', 'Не удалось сгенерировать PDF');
    }
  };

  const handleSaveContract = async () => {
    if (!contract) return;

    try {
      let carId = contract.car_id;

      if (contract.car && (contract.car.vin || contract.car.model)) {
        const savedCar = await carsStore.createOrUpdateCar({
          id: contract.car.id || undefined,
          vin: contract.car.vin || undefined,
          sts: contract.car.sts || undefined,
          pts: contract.car.pts || undefined,
          plates: contract.car.plates || undefined,
          model: contract.car.model || undefined,
          type_category: contract.car.type_category || undefined,
          issue_year: contract.car.issue_year || undefined,
          engine_model: contract.car.engine_model || undefined,
          engine_number: contract.car.engine_number || undefined,
          chassis_number: contract.car.chassis_number || undefined,
          body_number: contract.car.body_number || undefined,
          color: contract.car.color || undefined,
        });
        if (savedCar) {
          carId = savedCar.id;
        }
      }

      const isCreating = contract.id === 0;
      let savedContract: Contract | null = null;

      if (isCreating) {
        savedContract = await contractsStore.createContract({
          status: 'generated',
          date: contract.date,
          city: contract.city,
          price: contract.price,
          seller_id: contract.seller_id,
          buyer_id: contract.buyer_id,
          car_id: carId,
        });

        if (savedContract) {
          setSavedContractForModal(savedContract);
          setShowSuccessModal(true);
        }
      } else {
        await contractsStore.updateContract(contract.id, {
          status: contract.status,
          date: contract.date,
          city: contract.city,
          price: contract.price,
          seller_id: contract.seller_id,
          buyer_id: contract.buyer_id,
          car_id: carId,
        });
        setIsEditMode(true);
        setShowSuccessModal(true);
      }
    } catch (error) {
      console.error('Failed to save contract:', error);
      Alert.alert('Ошибка', 'Не удалось сохранить изменения');
    }
  };

  const handleSelectSeller = () => {
    navigation.navigate('ContactsList', {
      selectMode: true,
      contactType: 'seller',
      returnScreen: 'EditContract',
      contractId: contractId,
    });
  };

  const handleSelectBuyer = () => {
    navigation.navigate('ContactsList', {
      selectMode: true,
      contactType: 'buyer',
      returnScreen: 'EditContract',
      contractId: contractId,
    });
  };

  const pendingValueRef = useRef<{field: string, value: string} | null>(null);

  const startEditing = useCallback((fieldPath: string) => {
    if (pendingValueRef.current && pendingValueRef.current.field !== fieldPath) {
      const { field, value } = pendingValueRef.current;
      setContract(prev => {
        if (!prev) return null;
        const updated = { ...prev };
        const keys = field.split('.');
        let current: any = updated;
        for (let i = 0; i < keys.length - 1; i++) {
          if (!current[keys[i]]) {
            current[keys[i]] = {};
          }
          current = current[keys[i]];
        }
        current[keys[keys.length - 1]] = value;
        return updated;
      });
      pendingValueRef.current = null;
    }
    setEditingField(fieldPath);
  }, []);

  const saveEditingField = useCallback((
    fieldPath: string,
    value: string,
    validation?: (value: string) => boolean,
    errorMessage?: string
  ) => {
    if (value && validation && !validation(value)) {
      Alert.alert('Ошибка', errorMessage || 'Неверный формат данных');
      return;
    }

    setContract(prev => {
      if (!prev) return null;
      const updated = { ...prev };
      const keys = fieldPath.split('.');
      let current: any = updated;
      for (let i = 0; i < keys.length - 1; i++) {
        if (!current[keys[i]]) {
          current[keys[i]] = {};
        }
        current = current[keys[i]];
      }
      current[keys[keys.length - 1]] = value;
      return updated;
    });

    setEditingField(null);
  }, []);

  const cancelEditing = useCallback(() => {
    setEditingField(null);
  }, []);

  const handleDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(Platform.OS === 'ios');
    if (selectedDate) {
      const formattedDate = formatDate(selectedDate);
      setContract(prev => {
        if (!prev) return null;
        return { ...prev, date: formattedDate };
      });
    }
  };

  const renderInfoTab = () => {
    if (!contract) return null;

    return (
      <ScrollView
        style={s.scrollView}
        contentContainerStyle={s.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets={false}
      >
        <View style={s.section}>
          <Text style={[Typography['Footnote / Regular'], s.sectionTitle]}>
            Сведения
          </Text>
          <View style={s.card}>
            <InfoRow
              label="Город"
              value={contract.city || ''}
              isRequired
              fieldPath="city"
              isEditing={editingField === 'city'}
              onStartEdit={() => startEditing('city')}
              onSave={(value) => saveEditingField('city', value)}
            />
            <View style={s.divider} />
            <TouchableOpacity
              style={s.infoRow}
              onPress={() => setShowDatePicker(true)}
              activeOpacity={0.7}
            >
              <Text style={[Typography['Body / Regular'], s.infoLabel]}>Дата</Text>
              <Text style={[Typography['Body / Regular'], contract.date ? s.infoValue : s.infoPlaceholder]}>
                {contract.date || 'Обязательно'}
              </Text>
            </TouchableOpacity>
            <View style={s.divider} />
            <InfoRow
              label="Стоимость"
              value={contract.price ? `${contract.price.toLocaleString()} ₽` : ''}
              isRequired
              fieldPath="price"
              isEditing={editingField === 'price'}
              onStartEdit={() => startEditing('price')}
              onSave={(value) => saveEditingField('price', value, (v) => /^\d+$/.test(v), 'Введите только цифры')}
              keyboardType="numeric"
            />
          </View>
        </View>

        <View style={s.section}>
          <Text style={[Typography['Footnote / Regular'], s.sectionTitle]}>
            Продавец
          </Text>
          <PersonCard
            person={contract.seller}
            label="Выбрать продавца"
            onPress={handleSelectSeller}
            onShootPress={handleScanSellerPassport}
          />
        </View>

        <View style={s.section}>
          <Text style={[Typography['Footnote / Regular'], s.sectionTitle]}>
            Покупатель
          </Text>
          <PersonCard
            person={contract.buyer}
            label="Выбрать покупателя"
            onPress={handleSelectBuyer}
            onShootPress={handleScanBuyerPassport}
          />
        </View>
      </ScrollView>
    );
  };

  const handleScanSTS = () => {
    console.log('handleScanSTS called, ref:', cameraBottomSheetRef.current);
    cameraBottomSheetRef.current?.open();
  };

  const handlePhotoCapture = (photoPath: string) => {
    console.log('Photo captured:', photoPath);
  };

  const handleOcrSuccess = (ocrData: any) => {
    console.log('OCR Success, updating contract:', ocrData);
    setContract(prev => {
      if (!prev) return null;
      return {
        ...prev,
        car: {
          ...prev.car,
          vin: ocrData.vin || prev.car?.vin || '',
          sts: ocrData.sts || prev.car?.sts || '',
          pts: prev.car?.pts || '',
          plates: ocrData.plates || prev.car?.plates || '',
          model: ocrData.brand && ocrData.model
            ? `${ocrData.brand} ${ocrData.model}`
            : prev.car?.model || '',
          issue_year: ocrData.issue_year || prev.car?.issue_year || '',
          color: ocrData.color || prev.car?.color || '',
        }
      };
    });
  };

  const handleScanSellerPassport = () => {
    console.log('handleScanSellerPassport called');
    sellerCameraRef.current?.open();
  };

  const handleScanBuyerPassport = () => {
    console.log('handleScanBuyerPassport called');
    buyerCameraRef.current?.open();
  };

  const handleSellerOcrSuccess = (ocrData: any) => {
    console.log('Seller OCR Success:', ocrData);
    navigation.navigate('ContactDetail', {
      contactId: contract?.seller?.id,
      contactData: ocrData,
      isNew: !contract?.seller,
      isSeller: true,
      contractId: contractId,
      returnScreen: 'EditContract',
      contactType: 'seller',
    });
  };

  const handleBuyerOcrSuccess = (ocrData: any) => {
    console.log('Buyer OCR Success:', ocrData);
    navigation.navigate('ContactDetail', {
      contactId: contract?.buyer?.id,
      contactData: ocrData,
      isNew: !contract?.buyer,
      isSeller: false,
      contractId: contractId,
      returnScreen: 'EditContract',
      contactType: 'buyer',
    });
  };

  const renderCarTab = () => {
    if (!contract) return null;

    return (
      <ScrollView
        ref={carScrollViewRef}
        style={s.scrollView}
        contentContainerStyle={[s.scrollContent, { paddingBottom: 400 }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets={false}
      >
        <TouchableOpacity style={s.scanButton} onPress={handleScanSTS} activeOpacity={0.7}>
          <Icon name="scan-line" size={20} color="#FFF" />
          <Text style={[Typography['Subheadline / Emphasized'], s.scanButtonText]}>
            Сканировать СТС
          </Text>
        </TouchableOpacity>

        <View style={s.section}>
          <Text style={[Typography['Footnote / Regular'], s.sectionTitle]}>
            Документы
          </Text>
          <View style={s.card}>
            <InfoRow
              label="СТС"
              value={contract.car?.sts || ''}
              isRequired
              fieldPath="car.sts"
              isEditing={editingField === 'car.sts'}
              onStartEdit={() => startEditing('car.sts')}
              onSave={(value) => saveEditingField('car.sts', value)}
            />
            <View style={s.divider} />
            <InfoRow
              label="ПТС"
              value={contract.car?.pts || ''}
              isRequired
              fieldPath="car.pts"
              isEditing={editingField === 'car.pts'}
              onStartEdit={() => startEditing('car.pts')}
              onSave={(value) => saveEditingField('car.pts', value)}
            />
            <View style={s.divider} />
            <InfoRow
              label="Гос. номер"
              value={contract.car?.plates || ''}
              isRequired
              fieldPath="car.plates"
              isEditing={editingField === 'car.plates'}
              onStartEdit={() => startEditing('car.plates')}
              onSave={(value) => saveEditingField('car.plates', value)}
            />
          </View>
        </View>

        <View style={s.section}>
          <Text style={[Typography['Footnote / Regular'], s.sectionTitle]}>
            Автомобиль
          </Text>
          <View style={s.card}>
            <InfoRow
              label="VIN"
              value={contract.car?.vin || ''}
              isRequired
              fieldPath="car.vin"
              isEditing={editingField === 'car.vin'}
              onStartEdit={() => startEditing('car.vin')}
              onSave={(value) => saveEditingField('car.vin', value)}
            />
            <View style={s.divider} />
            <InfoRow
              label="Марка и модель"
              value={contract.car?.model || ''}
              isRequired
              fieldPath="car.model"
              isEditing={editingField === 'car.model'}
              onStartEdit={() => startEditing('car.model')}
              onSave={(value) => saveEditingField('car.model', value)}
            />
            <View style={s.divider} />
            <InfoRow
              label="Тип и категория"
              value={contract.car?.type_category || ''}
              isRequired
              fieldPath="car.type_category"
              isEditing={editingField === 'car.type_category'}
              onStartEdit={() => startEditing('car.type_category')}
              onSave={(value) => saveEditingField('car.type_category', value)}
            />
            <View style={s.divider} />
            <InfoRow
              label="Год выпуска"
              value={contract.car?.issue_year || ''}
              isRequired
              fieldPath="car.issue_year"
              isEditing={editingField === 'car.issue_year'}
              onStartEdit={() => startEditing('car.issue_year')}
              onSave={(value) => saveEditingField('car.issue_year', value)}
            />
            <View style={s.divider} />
            <InfoRow
              label="Модель двигателя"
              value={contract.car?.engine_model || ''}
              isRequired
              fieldPath="car.engine_model"
              isEditing={editingField === 'car.engine_model'}
              onStartEdit={() => startEditing('car.engine_model')}
              onSave={(value) => saveEditingField('car.engine_model', value)}
            />
            <View style={s.divider} />
            <InfoRow
              label="Номер двигателя"
              value={contract.car?.engine_number || ''}
              isRequired
              fieldPath="car.engine_number"
              isEditing={editingField === 'car.engine_number'}
              onStartEdit={() => startEditing('car.engine_number')}
              onSave={(value) => saveEditingField('car.engine_number', value)}
            />
            <View style={s.divider} />
            <InfoRow
              label="Номер шасси"
              value={contract.car?.chassis_number || ''}
              isRequired
              fieldPath="car.chassis_number"
              isEditing={editingField === 'car.chassis_number'}
              onStartEdit={() => startEditing('car.chassis_number')}
              onSave={(value) => saveEditingField('car.chassis_number', value)}
            />
            <View style={s.divider} />
            <InfoRow
              label="Номер кузова"
              value={contract.car?.body_number || ''}
              isRequired
              fieldPath="car.body_number"
              isEditing={editingField === 'car.body_number'}
              onStartEdit={() => startEditing('car.body_number')}
              onSave={(value) => saveEditingField('car.body_number', value)}
            />
            <View style={s.divider} />
            <InfoRow
              label="Цвет"
              value={contract.car?.color || ''}
              isRequired
              fieldPath="car.color"
              isEditing={editingField === 'car.color'}
              onStartEdit={() => startEditing('car.color')}
              onSave={(value) => saveEditingField('car.color', value)}
            />
          </View>
        </View>
      </ScrollView>
    );
  };

  const renderCheckTab = () => {
    if (!contract) return null;

    return (
      <ScrollView
        ref={checkScrollViewRef}
        style={s.scrollView}
        contentContainerStyle={[s.scrollContent, { paddingBottom: 400 }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="always"
        automaticallyAdjustKeyboardInsets={false}
      >
        <View style={s.section}>
          <Text style={[Typography['Footnote / Regular'], s.sectionTitle]}>
            Сведения
          </Text>
          <View style={s.card}>
            <CheckRow
              label="Город"
              value={contract.city || ''}
              isEditing={editingField === 'city'}
              onStartEdit={() => startEditing('city')}
              onSave={(value) => saveEditingField('city', value)}
            />
            <TouchableOpacity
              style={s.checkRow}
              onPress={() => setShowDatePicker(true)}
              activeOpacity={0.7}
            >
              <Text style={[Typography['Body / Regular'], s.checkLabel]}>Дата</Text>
              <Text style={[Typography['Body / Regular'], contract.date ? s.checkValue : s.checkPlaceholder]}>
                {contract.date || 'Обязательно'}
              </Text>
            </TouchableOpacity>
            <CheckRow
              label="Стоимость"
              value={contract.price ? `${contract.price.toLocaleString()} ₽` : ''}
              isEditing={editingField === 'price'}
              onStartEdit={() => startEditing('price')}
              onSave={(value) => saveEditingField('price', value, (v) => /^\d+$/.test(v), 'Введите только цифры')}
              keyboardType="numeric"
            />
          </View>
        </View>

        <View style={s.section}>
          <Text style={[Typography['Footnote / Regular'], s.sectionTitle]}>
            Продавец
          </Text>
          <PersonCard
            person={contract.seller}
            label="Выбрать продавца"
            onPress={handleSelectSeller}
            hideShootButton={true}
          />
        </View>

        <View style={s.section}>
          <Text style={[Typography['Footnote / Regular'], s.sectionTitle]}>
            Покупатель
          </Text>
          <PersonCard
            person={contract.buyer}
            label="Выбрать покупателя"
            onPress={handleSelectBuyer}
            hideShootButton={true}
          />
        </View>

        <View style={s.section}>
          <Text style={[Typography['Footnote / Regular'], s.sectionTitle]}>
            Документы
          </Text>
          <View style={s.card}>
            <CheckRow
              label="СТС"
              value={contract.car?.sts || ''}
              isEditing={editingField === 'car.sts'}
              onStartEdit={() => startEditing('car.sts')}
              onSave={(value) => saveEditingField('car.sts', value)}
            />
            <CheckRow
              label="ПТС"
              value={contract.car?.pts || ''}
              isEditing={editingField === 'car.pts'}
              onStartEdit={() => startEditing('car.pts')}
              onSave={(value) => saveEditingField('car.pts', value)}
            />
            <CheckRow
              label="Гос. номер"
              value={contract.car?.plates || ''}
              isEditing={editingField === 'car.plates'}
              onStartEdit={() => startEditing('car.plates')}
              onSave={(value) => saveEditingField('car.plates', value)}
            />
          </View>
        </View>

        <View style={s.section}>
          <Text style={[Typography['Footnote / Regular'], s.sectionTitle]}>
            Автомобиль
          </Text>
          <View style={s.card}>
            <CheckRow
              label="VIN"
              value={contract.car?.vin || ''}
              isEditing={editingField === 'car.vin'}
              onStartEdit={() => startEditing('car.vin')}
              onSave={(value) => saveEditingField('car.vin', value)}
            />
            <CheckRow
              label="Марка и модель"
              value={contract.car?.model || ''}
              isEditing={editingField === 'car.model'}
              onStartEdit={() => startEditing('car.model')}
              onSave={(value) => saveEditingField('car.model', value)}
            />
            <CheckRow
              label="Тип и категория"
              value={contract.car?.type_category || ''}
              isEditing={editingField === 'car.type_category'}
              onStartEdit={() => startEditing('car.type_category')}
              onSave={(value) => saveEditingField('car.type_category', value)}
            />
          </View>
        </View>
      </ScrollView>
    );
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'info':
        return renderInfoTab();
      case 'car':
        return renderCarTab();
      case 'check':
        return renderCheckTab();
    }
  };

  if (isLoading) {
    return (
      <SafeAreaView style={s.root}>
        <RadialBackground />
        <View style={s.loadingContainer}>
          <ActivityIndicator size="large" color={colors.Primary[500]} />
        </View>
      </SafeAreaView>
    );
  }

  if (!contract) {
    return (
      <SafeAreaView style={s.root}>
        <RadialBackground />
        <View style={s.centerContainer}>
          <Text style={[Typography['Body / Regular'], { color: '#FFF' }]}>
            Договор не найден
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.root}>
      <RadialBackground />

      <View style={s.header}>
          <CloseButton onPress={handleClose} size={44} />
          <Text style={[Typography['Headline / Regular'], s.headerTitle]}>
            {contractId ? 'Сведения о сделке' : 'Создание договора'}
          </Text>
          {activeTab === 'check' ? (
            <TouchableOpacity onPress={handleNext} style={{ width: 44, height: 44 }}>
              <ConfirmButton44 />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              onPress={handleNext}
              disabled={activeTab === 'car' && !isCarTabValid()}
              style={{ opacity: (activeTab === 'car' && !isCarTabValid()) ? 0.5 : 1 }}
            >
              <NextButton onPress={handleNext} size={44} />
            </TouchableOpacity>
          )}
        </View>

        <View style={s.content}>
          {renderContent()}
        </View>

        <View style={s.tabBar}>
          <Animated.View
            style={[
              s.liquidBackground,
              {
                transform: [
                  {
                    translateX: animation.interpolate({
                      inputRange: [0, TAB_COUNT - 1],
                      outputRange: [0, (TAB_COUNT - 1) * TAB_WIDTH],
                    }),
                  },
                  { scaleX: waveScale },
                ],
                width: TAB_WIDTH * 0.9,
              },
            ]}
          >
            <View style={s.liquidInner}>
              <View style={s.glowEffect} />
            </View>
          </Animated.View>

          {TABS.map((tab, index) => {
            const isActive = activeTab === tab.id;
            const IconComponent = tab.icon;
            return (
              <TouchableOpacity
                key={tab.id}
                style={s.tab}
                onPress={() => {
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
                  setActiveTab(tab.id);
                }}
                activeOpacity={1}
              >
                <IconComponent color="#FFF" />
                <Text
                  style={[
                    Typography['Caption 2 / Regular'],
                    isActive ? s.tabTextActive : s.tabText,
                    { marginTop: 2 },
                  ]}
                >
                  {tab.title}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

      <STSCameraBottomSheet
        ref={cameraBottomSheetRef}
        onCapture={handlePhotoCapture}
        onOcrSuccess={handleOcrSuccess}
      />

      <PassportCameraBottomSheet
        ref={sellerCameraRef}
        type="seller"
        onOcrSuccess={handleSellerOcrSuccess}
      />

      <PassportCameraBottomSheet
        ref={buyerCameraRef}
        type="buyer"
        onOcrSuccess={handleBuyerOcrSuccess}
      />

      {showDatePicker && contract && (
        <DateTimePicker
          value={parseDate(contract.date)}
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={handleDateChange}
        />
      )}

      <Modal
        visible={showSuccessModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowSuccessModal(false)}
      >
        <View style={s.modalOverlay}>
          <View style={s.modalContent}>
            <Text style={[Typography['Headline / Regular'], s.modalTitle]}>
              {isEditMode ? 'Изменения сохранены' : 'Договор готов'}
            </Text>
            {!isEditMode && (
              <Text style={[Typography['Subheadline / Regular'], s.modalSubtitle]}>
                Он будет доступен на главной странице
              </Text>
            )}
            {isEditMode ? (
              <TouchableOpacity
                style={s.modalButtonPrimary}
                onPress={() => {
                  setShowSuccessModal(false);
                  setIsEditMode(false);
                  navigation.goBack();
                }}
                activeOpacity={0.7}
              >
                <Text style={[Typography['Body / Regular'], s.modalButtonPrimaryText]}>
                  Ок
                </Text>
              </TouchableOpacity>
            ) : (
              <>
                <TouchableOpacity
                  style={s.modalButtonSecondary}
                  onPress={() => {
                    setShowSuccessModal(false);
                    navigation.goBack();
                  }}
                  activeOpacity={0.7}
                >
                  <Text style={[Typography['Body / Regular'], s.modalButtonSecondaryText]}>
                    Сохранить
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={s.modalButtonPrimary}
                  onPress={async () => {
                    setShowSuccessModal(false);
                    if (savedContractForModal) {
                      await handleDownloadAndSave(savedContractForModal);
                    }
                    navigation.goBack();
                  }}
                  activeOpacity={0.7}
                >
                  <Text style={[Typography['Body / Regular'], s.modalButtonPrimaryText]}>
                    Скачать и сохранить
                  </Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </Modal>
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
  content: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 100,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  section: {
    marginTop: 24,
  },
  sectionTitle: {
    color: hexToRgba('#EBEBF5', 0.6),
    marginBottom: 8,
  },
  card: {
    backgroundColor: '#1C1C23',
    borderRadius: 16,
    padding: 16,
  },
  infoRow: {
    paddingVertical: 8,
  },
  infoLabel: {
    color: colors.Neutral[500],
    marginBottom: 4,
  },
  infoValueContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  infoValue: {
    color: '#FFF',
  },
  infoPlaceholder: {
    color: hexToRgba('#EBEBF5', 0.3),
  },
  divider: {
    height: 1,
    backgroundColor: hexToRgba('#EBEBF5', 0.1),
    marginVertical: 4,
  },
  personCardWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  personCard: {
    backgroundColor: '#1C1C23',
    borderRadius: 16,
    padding: 16,
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  emptyPersonCard: {
    backgroundColor: '#1C1C23',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flex: 1,
  },
  personInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: hexToRgba(colors.Primary[500], 0.15),
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 24,
  },
  personDetails: {
    flex: 1,
    marginLeft: 12,
  },
  personName: {
    color: '#FFF',
    marginBottom: 2,
  },
  personPassport: {
    color: hexToRgba('#EBEBF5', 0.6),
  },
  emptyPersonContent: {
    flex: 1,
  },
  emptyPersonText: {
    color: '#FFF',
    marginBottom: 2,
  },
  emptyPersonSubtext: {
    color: hexToRgba('#EBEBF5', 0.6),
  },
  tabBar: {
    flexDirection: 'row',
    height: 54,
    backgroundColor: '#3b3b43',
    alignSelf: 'center',
    width: SCREEN_WIDTH - 48,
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
    opacity: 0.05,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    zIndex: 1,
  },
  tabText: {
    color: '#FFF',
  },
  tabTextActive: {
    color: '#FFF',
  },
  scanButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.Primary[500],
    borderRadius: 16,
    paddingVertical: 16,
    marginTop: 16,
    gap: 8,
  },
  scanButtonText: {
    color: '#FFF',
  },
  checkRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  checkLabel: {
    color: hexToRgba('#EBEBF5', 0.6),
    flex: 1,
  },
  checkValue: {
    color: '#FFF',
    flex: 1,
    textAlign: 'right',
  },
  checkPlaceholder: {
    color: hexToRgba('#EBEBF5', 0.3),
    flex: 1,
    textAlign: 'right',
  },
  infoInput: {
    color: '#FFF',
    paddingVertical: 0,
    flex: 1,
  },
  checkInput: {
    color: '#FFF',
    paddingVertical: 0,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 48,
  },
  modalContent: {
    backgroundColor: '#2C2C2E',
    borderRadius: 14,
    paddingTop: 20,
    paddingHorizontal: 16,
    paddingBottom: 16,
    width: '100%',
    alignItems: 'center',
  },
  modalTitle: {
    color: '#FFF',
    textAlign: 'center',
    marginBottom: 4,
  },
  modalSubtitle: {
    color: hexToRgba('#EBEBF5', 0.6),
    textAlign: 'center',
    marginBottom: 20,
  },
  modalButtonSecondary: {
    backgroundColor: '#545458',
    borderRadius: 12,
    paddingVertical: 12,
    width: '100%',
    alignItems: 'center',
    marginBottom: 8,
  },
  modalButtonSecondaryText: {
    color: '#FFF',
  },
  modalButtonPrimary: {
    backgroundColor: colors.Primary[500],
    borderRadius: 12,
    paddingVertical: 12,
    width: '100%',
    alignItems: 'center',
  },
  modalButtonPrimaryText: {
    color: '#FFF',
  },
});
