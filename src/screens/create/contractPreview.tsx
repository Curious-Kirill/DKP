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
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { colors } from '../../core/colors/colors';
import { Typography } from '../../core/fonts/typography';
import { hexToRgba } from '../../core/utils/hexToRGBA';
import { Icon } from '../../core/components/icon/Icon';
import { RadialBackground } from '../../core/components/radialBG/RadialBackground';
import { GlassButton } from '../../core/components/glass/glassButton';
import { createOrUpdateCarApi } from '../../../store/state/carsStore/carsStore.api';
import contractsStore from '../../../store/state/contractsStore/contractsStore';
import httpClient from '../../core/http-client/http-client';
import { generateContractPdf, prepareContractData } from '../../core/utils/contractPdfGenerator';
import { findPersonByPassportApi } from '../../../store/state/personsStore/personsStore.api';

interface InfoRowProps {
  label: string;
  value: string;
}

interface ContractFormData {
  seller: {
    name: string;
    phone: string;
    passport: string;
    birthdate: string;
    passportIssuer: string;
    passportIssueDate: string;
    country: string;
    index: string;
    region: string;
    address: string;
  };
  buyer: {
    name: string;
    phone: string;
    passport: string;
    birthdate: string;
    passportIssuer: string;
    passportIssueDate: string;
    country: string;
    index: string;
    region: string;
    address: string;
  };
  car: {
    brand: string;
    model: string;
    year: string;
    color: string;
    vin: string;
    number: string;
    pts: string;
    sts: string;
  };
  contract: {
    price: string;
    city: string;
  };
}

type RouteParams = {
  ContractPreview: ContractFormData;
};

const InfoRow = ({ label, value }: InfoRowProps) => (
  <View style={s.infoRow}>
    <Text style={[Typography['Footnote / Regular'], s.infoLabel]}>{label}</Text>
    <Text style={[Typography['Body / Regular'], s.infoValue]}>{value || '—'}</Text>
  </View>
);

const parsePassport = (passport: string): { serie: string; number: string } => {
  const digits = passport.replace(/\D/g, '');
  return {
    serie: digits.slice(0, 4),
    number: digits.slice(4, 10),
  };
};

const parseName = (fullName: string): { surname: string; name: string; fathername: string } => {
  const parts = fullName.trim().split(/\s+/);
  return {
    surname: parts[0] || '',
    name: parts[1] || '',
    fathername: parts[2] || '',
  };
};

interface PassportResponse {
  success: boolean;
  message: string;
  data: {
    id: number;
  };
}

const formatDate = (date: Date): string => {
  return date.toISOString().split('T')[0];
};

const formatPrice = (price: string): string => {
  const num = price.replace(/\D/g, '');
  return num.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
};

const parseRussianDate = (dateStr: string): string => {
  if (!dateStr) return '';
  if (dateStr.includes('.')) {
    const parts = dateStr.split('.');
    if (parts.length === 3) {
      return `${parts[2]}-${parts[1]}-${parts[0]}`;
    }
  }
  if (dateStr.includes('-') && dateStr.indexOf('-') === 4) {
    return dateStr;
  }
  return dateStr;
};


export const ContractPreviewScreen = observer(() => {
  const navigation = useNavigation<any>();
  const route = useRoute<RouteProp<RouteParams, 'ContractPreview'>>();
  const [isLoading, setIsLoading] = useState(false);

  const data = route.params;
  const today = new Date();

  const handleSave = async () => {
    setIsLoading(true);

    try {
      const sellerPassport = parsePassport(data.seller.passport);
      const sellerNameParts = parseName(data.seller.name);

      let sellerId: number;
      const existingSeller = await findPersonByPassportApi(sellerPassport.serie, sellerPassport.number);

      if (existingSeller) {
        sellerId = existingSeller.id;
      } else {
        const sellerResponse = await httpClient.post<PassportResponse>('/v1/passport', {
          surname: sellerNameParts.surname,
          name: sellerNameParts.name,
          fathername: sellerNameParts.fathername,
          birthdate: parseRussianDate(data.seller.birthdate),
          country: data.seller.country,
          index: data.seller.index,
          region: data.seller.region,
          passport: {
            serie: sellerPassport.serie,
            number: sellerPassport.number,
            issuer: data.seller.passportIssuer,
            issue_date: parseRussianDate(data.seller.passportIssueDate),
          },
        });

        if (!sellerResponse.data.success) {
          throw new Error('Ошибка создания продавца');
        }
        sellerId = sellerResponse.data.data.id;
      }

      const buyerPassport = parsePassport(data.buyer.passport);
      const buyerNameParts = parseName(data.buyer.name);

      let buyerId: number;
      const existingBuyer = await findPersonByPassportApi(buyerPassport.serie, buyerPassport.number);

      if (existingBuyer) {
        buyerId = existingBuyer.id;
      } else {
        const buyerResponse = await httpClient.post<PassportResponse>('/v1/passport', {
          surname: buyerNameParts.surname,
          name: buyerNameParts.name,
          fathername: buyerNameParts.fathername,
          birthdate: parseRussianDate(data.buyer.birthdate),
          country: data.buyer.country,
          index: data.buyer.index,
          region: data.buyer.region,
          passport: {
            serie: buyerPassport.serie,
            number: buyerPassport.number,
            issuer: data.buyer.passportIssuer,
            issue_date: parseRussianDate(data.buyer.passportIssueDate),
          },
        });

        if (!buyerResponse.data.success) {
          throw new Error('Ошибка создания покупателя');
        }
        buyerId = buyerResponse.data.data.id;
      }

      const carResponse = await createOrUpdateCarApi({
        model: `${data.car.brand} ${data.car.model}`.trim(),
        vin: data.car.vin || undefined,
        plates: data.car.number || undefined,
        pts: data.car.pts || undefined,
        sts: data.car.sts || undefined,
        issue_year: data.car.year || undefined,
        color: data.car.color || undefined,
      });

      if (!carResponse.data.success) {
        throw new Error('Ошибка создания автомобиля');
      }
      const carId = carResponse.data.data.id;

      const price = parseInt(data.contract.price.replace(/\D/g, ''), 10) || 0;
      const contract = await contractsStore.createContract({
        status: 'generated',
        date: formatDate(today),
        city: data.contract.city || 'Не указан',
        seller_id: sellerId,
        buyer_id: buyerId,
        car_id: carId,
        price: price,
      });

      if (!contract) {
        throw new Error(contractsStore.errorMessage || 'Ошибка создания договора');
      }

      const pdfData = prepareContractData(data);
      const pdfResult = await generateContractPdf(pdfData);

      navigation.navigate('ContractSuccess', {
        pdfPath: pdfResult.filePath,
        carBrand: data.car.brand,
        carModel: data.car.model,
      });
    } catch (error: any) {
      console.log('Contract save error:', JSON.stringify(error.response?.data || error.message));
      const errorMessage = error.response?.data?.message || error.message || 'Не удалось сохранить договор';
      Alert.alert('Ошибка', errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = (section: string) => {
    navigation.goBack();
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
          Превью договора
        </Text>
        <View style={s.backButton} />
      </View>

      <ScrollView
        style={s.scrollView}
        contentContainerStyle={s.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={s.successBanner}>
          <Icon name="check-circle" size={24} color={colors.Success[500]} />
          <Text style={[Typography['Callout / Regular'], s.successText]}>
            Все данные заполнены
          </Text>
        </View>

        <View style={s.section}>
          <View style={s.sectionHeader}>
            <Text style={[Typography['Headline / Regular'], s.sectionTitle]}>
              Продавец
            </Text>
            <TouchableOpacity onPress={() => handleEdit('seller')} disabled={isLoading}>
              <Icon name="edit" size={20} color={colors.Primary[500]} />
            </TouchableOpacity>
          </View>
          <View style={s.card}>
            <InfoRow label="ФИО" value={data.seller.name} />
            <View style={s.divider} />
            <InfoRow label="Телефон" value={data.seller.phone} />
            <View style={s.divider} />
            <InfoRow label="Дата рождения" value={data.seller.birthdate} />
            <View style={s.divider} />
            <InfoRow label="Паспорт" value={data.seller.passport} />
            <View style={s.divider} />
            <InfoRow label="Кем выдан" value={data.seller.passportIssuer} />
            <View style={s.divider} />
            <InfoRow label="Дата выдачи" value={data.seller.passportIssueDate} />
            <View style={s.divider} />
            <InfoRow label="Страна" value={data.seller.country} />
            <View style={s.divider} />
            <InfoRow label="Индекс" value={data.seller.index} />
            <View style={s.divider} />
            <InfoRow label="Регион" value={data.seller.region} />
            <View style={s.divider} />
            <InfoRow label="Адрес" value={data.seller.address} />
          </View>
        </View>

        <View style={s.section}>
          <View style={s.sectionHeader}>
            <Text style={[Typography['Headline / Regular'], s.sectionTitle]}>
              Покупатель
            </Text>
            <TouchableOpacity onPress={() => handleEdit('buyer')} disabled={isLoading}>
              <Icon name="edit" size={20} color={colors.Primary[500]} />
            </TouchableOpacity>
          </View>
          <View style={s.card}>
            <InfoRow label="ФИО" value={data.buyer.name} />
            <View style={s.divider} />
            <InfoRow label="Телефон" value={data.buyer.phone} />
            <View style={s.divider} />
            <InfoRow label="Дата рождения" value={data.buyer.birthdate} />
            <View style={s.divider} />
            <InfoRow label="Паспорт" value={data.buyer.passport} />
            <View style={s.divider} />
            <InfoRow label="Кем выдан" value={data.buyer.passportIssuer} />
            <View style={s.divider} />
            <InfoRow label="Дата выдачи" value={data.buyer.passportIssueDate} />
            <View style={s.divider} />
            <InfoRow label="Страна" value={data.buyer.country} />
            <View style={s.divider} />
            <InfoRow label="Индекс" value={data.buyer.index} />
            <View style={s.divider} />
            <InfoRow label="Регион" value={data.buyer.region} />
            <View style={s.divider} />
            <InfoRow label="Адрес" value={data.buyer.address} />
          </View>
        </View>

        <View style={s.section}>
          <View style={s.sectionHeader}>
            <Text style={[Typography['Headline / Regular'], s.sectionTitle]}>
              Автомобиль
            </Text>
            <TouchableOpacity onPress={() => handleEdit('car')} disabled={isLoading}>
              <Icon name="edit" size={20} color={colors.Primary[500]} />
            </TouchableOpacity>
          </View>
          <View style={s.card}>
            <InfoRow label="Марка и модель" value={`${data.car.brand} ${data.car.model}`.trim()} />
            <View style={s.divider} />
            <InfoRow label="Год выпуска" value={data.car.year} />
            <View style={s.divider} />
            <InfoRow label="Цвет" value={data.car.color} />
            <View style={s.divider} />
            <InfoRow label="VIN" value={data.car.vin} />
            <View style={s.divider} />
            <InfoRow label="Гос. номер" value={data.car.number} />
            <View style={s.divider} />
            <InfoRow label="ПТС" value={data.car.pts} />
            <View style={s.divider} />
            <InfoRow label="СТС" value={data.car.sts} />
          </View>
        </View>

        <View style={s.section}>
          <View style={s.sectionHeader}>
            <Text style={[Typography['Headline / Regular'], s.sectionTitle]}>
              Договор
            </Text>
            <TouchableOpacity onPress={() => handleEdit('contract')} disabled={isLoading}>
              <Icon name="edit" size={20} color={colors.Primary[500]} />
            </TouchableOpacity>
          </View>
          <View style={s.card}>
            <InfoRow label="Стоимость" value={`${formatPrice(data.contract.price)} ₽`} />
            <View style={s.divider} />
            <InfoRow label="Город" value={data.contract.city} />
            <View style={s.divider} />
            <InfoRow label="Дата" value={today.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })} />
          </View>
        </View>
      </ScrollView>

      <View style={s.buttonWrapper}>
        <GlassButton
          title={isLoading ? 'Сохранение...' : 'Сохранить договор'}
          onPress={handleSave}
          disabled={isLoading}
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
    paddingBottom: 120,
  },
  successBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: hexToRgba(colors.Success[500], 0.15),
    padding: 12,
    borderRadius: 12,
    marginBottom: 24,
    gap: 8,
  },
  successText: {
    color: colors.Success[500],
  },
  section: {
    marginBottom: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    color: '#FFF',
  },
  card: {
    backgroundColor: '#1C1C23',
    borderRadius: 16,
    padding: 16,
  },
  infoRow: {
    paddingVertical: 6,
  },
  infoLabel: {
    color: colors.Neutral[500],
    marginBottom: 2,
  },
  infoValue: {
    color: '#FFF',
  },
  divider: {
    height: 1,
    backgroundColor: hexToRgba('#EBEBF5', 0.1),
    marginVertical: 4,
  },
  buttonWrapper: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 16,
    paddingBottom: 34,
    backgroundColor: colors.Other.Background,
  },
});
