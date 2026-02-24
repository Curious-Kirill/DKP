import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
  Platform,
} from 'react-native';
import Share from 'react-native-share';
import RNFS from 'react-native-fs';
import { generateContractPdf, ContractPdfData } from '../../core/utils/contractPdfGenerator';
import { SafeAreaView } from 'react-native-safe-area-context';
import { observer } from 'mobx-react-lite';
import { useNavigation, useRoute } from '@react-navigation/native';
import { colors } from '../../core/colors/colors';
import { Typography } from '../../core/fonts/typography';
import { hexToRgba } from '../../core/utils/hexToRGBA';
import { Icon } from '../../core/components/icon/Icon';
import { RadialBackground } from '../../core/components/radialBG/RadialBackground';
import { ActionSheet, ActionSheetItem } from '../../core/components/actionSheet/ActionSheet';
import contractsStore from '../../../store/state/contractsStore/contractsStore';
import { Contract } from '../../../store/state/contractsStore/contractsStore.api';

interface InfoRowProps {
  label: string;
  value: string;
}

const InfoRow = ({ label, value }: InfoRowProps) => (
  <View style={s.infoRow}>
    <Text style={[Typography['Footnote / Regular'], s.infoLabel]}>{label}</Text>
    <Text style={[Typography['Body / Regular'], s.infoValue]}>{value}</Text>
  </View>
);

interface RoundButtonProps {
  icon: string;
  onPress: () => void;
}

const RoundButton = ({ icon, onPress }: RoundButtonProps) => (
  <TouchableOpacity style={s.roundButton} onPress={onPress} activeOpacity={0.7}>
    <Icon name={icon as any} size={20} color="#FFF" />
  </TouchableOpacity>
);

interface OvalButtonProps {
  label: string;
  onPress: () => void;
}

const OvalButton = ({ label, onPress }: OvalButtonProps) => (
  <TouchableOpacity style={s.ovalButton} onPress={onPress} activeOpacity={0.7}>
    <Text style={[Typography['Subheadline / Emphasized'], { color: '#FFF' }]}>
      {label}
    </Text>
  </TouchableOpacity>
);

const formatDate = (dateString: string) => {
  if (!dateString) return '-';

  const months = [
    'января', 'февраля', 'марта', 'апреля', 'мая', 'июня',
    'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'
  ];

  if (dateString.includes('.')) {
    const parts = dateString.split('.');
    if (parts.length === 3) {
      const day = parseInt(parts[0], 10);
      const month = parseInt(parts[1], 10) - 1;
      const year = parseInt(parts[2], 10);
      return `${day} ${months[month]} ${year}`;
    }
  }

  const date = new Date(dateString);
  if (isNaN(date.getTime())) return dateString;
  return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
};

const formatPassport = (serie?: string | null, number?: string | null) => {
  if (!serie && !number) return '-';
  return `${serie || ''} ${number || ''}`.trim();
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
      type: '',
      year: car?.issue_year || '',
      bodyNumber: '',
      color: car?.color || '',
      engineVolume: '',
      engineModel: '',
      engineNumber: '',
      enginePower: '',
      chassisNumber: '',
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

export const ContractDetailScreen = observer(() => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const [actionSheetVisible, setActionSheetVisible] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [generatingPdf, setGeneratingPdf] = useState(false);

  const contractId = route.params?.contractId;
  const contract = contractsStore.currentContract;
  const isLoading = contractsStore.isLoading;

  useEffect(() => {
    if (contractId) {
      contractsStore.fetchContractById(contractId);
    }

    return () => {
      contractsStore.clearCurrentContract();
    };
  }, [contractId]);

  const handleShare = async () => {
    if (!contract) return;
    setGeneratingPdf(true);
    try {
      const pdfData = prepareContractDataFromApi(contract);
      const pdfResult = await generateContractPdf(pdfData);

      if (!pdfResult.filePath || pdfResult.filePath.trim() === '') {
        Alert.alert('Ошибка', 'Не удалось сгенерировать PDF');
        setGeneratingPdf(false);
        return;
      }

      const fileExists = await RNFS.exists(pdfResult.filePath);
      if (!fileExists) {
        Alert.alert('Ошибка', 'Файл не найден');
        setGeneratingPdf(false);
        return;
      }

      const carBrand = contract.car?.brand || '';
      const carModel = contract.car?.model || '';
      const carInfo = carBrand && carModel ? `${carBrand} ${carModel}` : '';
      const title = carInfo ? `ДКП ${carInfo}` : 'Договор купли-продажи';
      const message = carInfo ? `Договор купли-продажи ${carInfo}` : 'Договор купли-продажи';

      const shareOptions = {
        title,
        message,
        url: `file://${pdfResult.filePath}`,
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
    } finally {
      setGeneratingPdf(false);
    }
  };

  const handleDownload = async () => {
    if (!contract) return;
    setGeneratingPdf(true);
    try {
      const pdfData = prepareContractDataFromApi(contract);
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
        const fileName = `Dogovor_${Date.now()}.pdf`;
        const downloadPath = `${RNFS.DownloadDirectoryPath}/${fileName}`;

        await RNFS.copyFile(pdfResult.filePath, downloadPath);
        await RNFS.scanFile(downloadPath);

        Alert.alert('Готово', `Договор сохранён в папку Загрузки:\n${fileName}`);
      } else {
        Alert.alert('PDF сохранён', 'Договор сохранён в папке Documents');
      }
    } catch (error: any) {
      console.log('Download error:', JSON.stringify(error));
      Alert.alert('Ошибка скачивания', error?.message || JSON.stringify(error));
    } finally {
      setGeneratingPdf(false);
    }
  };

  const handleEdit = () => {
    if (!contract) return;
    navigation.navigate('EditContract', {
      contractId: contract.id,
    });
  };

  const handleDelete = () => {
    if (!contract) return;
    Alert.alert(
      'Удалить договор',
      'Вы уверены, что хотите удалить этот договор?',
      [
        { text: 'Отмена', style: 'cancel' },
        {
          text: 'Удалить',
          style: 'destructive',
          onPress: async () => {
            setDeleting(true);
            const success = await contractsStore.deleteContract(contract.id);
            setDeleting(false);
            if (success) {
              navigation.goBack();
            } else {
              Alert.alert('Ошибка', contractsStore.errorMessage || 'Не удалось удалить договор');
            }
          },
        },
      ]
    );
  };

  const actionSheetItems: ActionSheetItem[] = [
    {
      id: 'share',
      label: 'Поделиться',
      icon: 'share-outline',
      iconColor: colors.Primary[500],
      onPress: handleShare,
    },
    {
      id: 'download',
      label: 'Скачать PDF',
      icon: 'arrow-down-tray',
      iconColor: colors.Success[500],
      onPress: handleDownload,
    },
    {
      id: 'edit',
      label: 'Редактировать',
      icon: 'edit',
      iconColor: colors.Other.Honey,
      onPress: handleEdit,
    },
    {
      id: 'delete',
      label: 'Удалить',
      icon: 'trash-bin',
      destructive: true,
      onPress: handleDelete,
    },
  ];

  if (isLoading || !contract) {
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
            Договор
          </Text>
          <View style={s.backButton} />
        </View>
        <View style={s.loadingContainer}>
          <ActivityIndicator size="large" color={colors.Primary[500]} />
        </View>
      </SafeAreaView>
    );
  }

  const car = contract.car;
  const seller = contract.seller;
  const buyer = contract.buyer;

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
          Договор
        </Text>
        <TouchableOpacity
          style={s.moreButton}
          onPress={() => setActionSheetVisible(true)}
          activeOpacity={0.7}
        >
          <Icon name="ellipsis-horizontal" size={24} color="#FFF" />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={s.scrollView}
        contentContainerStyle={s.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={s.carHeader}>
          <View style={s.carIconContainer}>
            <Icon name="car" size={24} color={colors.Primary[500]} />
          </View>
          <View style={s.carInfo}>
            <Text style={[Typography['Title 3 / Emphasized'], s.carTitle]}>
              {car?.model || 'Автомобиль'}
            </Text>
            <Text style={[Typography['Footnote / Regular'], s.carSubtitle]}>
              {car?.issue_year || '-'} • {car?.color || '-'} • {car?.plates || '-'}
            </Text>
          </View>
        </View>

        <View style={s.section}>
          <Text style={[Typography['Headline / Regular'], s.sectionTitle]}>
            Данные автомобиля
          </Text>
          <View style={s.card}>
            <InfoRow label="VIN номер" value={car?.vin || '-'} />
            <View style={s.divider} />
            <InfoRow label="Гос. номер" value={car?.plates || '-'} />
            <View style={s.divider} />
            <InfoRow label="ПТС" value={car?.pts || '-'} />
            <View style={s.divider} />
            <InfoRow label="СТС" value={car?.sts || '-'} />
            <View style={s.divider} />
            <InfoRow label="Цена" value={`${contract.price.toLocaleString()} ₽`} />
          </View>
        </View>

        <View style={s.section}>
          <Text style={[Typography['Headline / Regular'], s.sectionTitle]}>
            Продавец
          </Text>
          <View style={s.card}>
            <InfoRow label="ФИО" value={formatFullName(seller?.surname, seller?.name, seller?.fathername)} />
            <View style={s.divider} />
            <InfoRow label="Дата рождения" value={seller?.birthdate || '-'} />
            <View style={s.divider} />
            <InfoRow label="Паспорт" value={formatPassport(seller?.passport?.serie, seller?.passport?.number)} />
          </View>
        </View>

        <View style={s.section}>
          <Text style={[Typography['Headline / Regular'], s.sectionTitle]}>
            Покупатель
          </Text>
          <View style={s.card}>
            <InfoRow label="ФИО" value={formatFullName(buyer?.surname, buyer?.name, buyer?.fathername)} />
            <View style={s.divider} />
            <InfoRow label="Дата рождения" value={buyer?.birthdate || '-'} />
            <View style={s.divider} />
            <InfoRow label="Паспорт" value={formatPassport(buyer?.passport?.serie, buyer?.passport?.number)} />
          </View>
        </View>

        <View style={s.section}>
          <Text style={[Typography['Headline / Regular'], s.sectionTitle]}>
            Договор
          </Text>
          <View style={s.card}>
            <InfoRow label="Дата" value={formatDate(contract.date)} />
            <View style={s.divider} />
            <InfoRow label="Город" value={contract.city} />
            <View style={s.divider} />
            <InfoRow label="Статус" value={contract.status === 'generated' ? 'Готов' : 'Черновик'} />
          </View>
        </View>
      </ScrollView>

      <View style={s.actionsRow}>
        <TouchableOpacity
          style={[s.roundButton, generatingPdf && { opacity: 0.5 }]}
          onPress={handleShare}
          activeOpacity={0.7}
          disabled={generatingPdf}
        >
          <Icon name="share" size={20} color="#FFF" />
        </TouchableOpacity>
        <TouchableOpacity
          style={[s.ovalButton, generatingPdf && { opacity: 0.5 }]}
          onPress={handleDownload}
          activeOpacity={0.7}
          disabled={generatingPdf}
        >
          <Text style={[Typography['Subheadline / Emphasized'], { color: '#FFF' }]}>
            {generatingPdf ? 'Загрузка...' : 'Скачать'}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={s.roundButton}
          onPress={handleEdit}
          activeOpacity={0.7}
        >
          <Icon name="edit" size={20} color="#FFF" />
        </TouchableOpacity>
      </View>

      <ActionSheet
        visible={actionSheetVisible}
        onClose={() => setActionSheetVisible(false)}
        title="Действия с договором"
        items={actionSheetItems}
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
  moreButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 120,
  },
  carHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1C1C23',
    padding: 16,
    borderRadius: 16,
    marginBottom: 16,
  },
  carIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: hexToRgba(colors.Primary[500], 0.15),
    justifyContent: 'center',
    alignItems: 'center',
  },
  carInfo: {
    flex: 1,
    marginLeft: 12,
  },
  carTitle: {
    color: '#FFF',
  },
  carSubtitle: {
    color: hexToRgba('#EBEBF5', 0.6),
    marginTop: 4,
  },
  actionsRow: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    paddingBottom: 34,
    paddingTop: 16,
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
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    color: '#FFF',
    marginBottom: 12,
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
  infoValue: {
    color: '#FFF',
  },
  divider: {
    height: 1,
    backgroundColor: hexToRgba('#EBEBF5', 0.1),
    marginVertical: 4,
  },
});
