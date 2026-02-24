import React, { useCallback, useMemo, forwardRef, useImperativeHandle, useRef, useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
  Platform,
  Animated,
} from 'react-native';
import BottomSheet, { BottomSheetBackdrop, BottomSheetScrollView } from '@gorhom/bottom-sheet';
import { BottomSheetMethods } from '@gorhom/bottom-sheet/lib/typescript/types';
import Share from 'react-native-share';
import RNFS from 'react-native-fs';
import { generateContractPdf, ContractPdfData } from '../core/utils/contractPdfGenerator';
import { observer } from 'mobx-react-lite';
import { useNavigation } from '@react-navigation/native';
import { colors } from '../core/colors/colors';
import { Typography } from '../core/fonts/typography';
import { hexToRgba } from '../core/utils/hexToRGBA';
import { Icon } from '../core/components/icon/Icon';
import contractsStore from '../../store/state/contractsStore/contractsStore';
import { Contract } from '../../store/state/contractsStore/contractsStore.api';
import Svg, { Defs, LinearGradient as SvgLinearGradient, Rect, Stop } from 'react-native-svg';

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

export interface ContractBottomSheetRef {
  open: (contractId: number) => void;
  close: () => void;
}

interface ContractBottomSheetProps {
  onSheetChange?: (isOpen: boolean) => void;
}

export const ContractBottomSheet = observer(
  forwardRef<ContractBottomSheetRef, ContractBottomSheetProps>(({ onSheetChange }, ref) => {
    const navigation = useNavigation<any>();
    const bottomSheetRef = useRef<BottomSheetMethods>(null);
    const [contractId, setContractId] = useState<number | null>(null);
    const [generatingPdf, setGeneratingPdf] = useState(false);
    const [currentSnapIndex, setCurrentSnapIndex] = useState(-1);
    const gradientOpacity = useRef(new Animated.Value(1)).current;

    const snapPoints = useMemo(() => ['65%', '90%'], []);

    const contract = contractsStore.currentContract;
    const isLoading = contractsStore.isLoading;

    useEffect(() => {
      if (contractId) {
        contractsStore.fetchContractById(contractId);
      }
    }, [contractId]);

    useEffect(() => {
      Animated.timing(gradientOpacity, {
        toValue: currentSnapIndex === 0 ? 1 : 0,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }, [currentSnapIndex, gradientOpacity]);

    useImperativeHandle(ref, () => ({
      open: (id: number) => {
        setContractId(id);
        setTimeout(() => {
          bottomSheetRef.current?.snapToIndex(0);
        }, 0);
      },
      close: () => {
        bottomSheetRef.current?.close();
        setContractId(null);
        contractsStore.clearCurrentContract();
      },
    }));

    const handleSheetChanges = useCallback((index: number) => {
      setCurrentSnapIndex(index);
      onSheetChange?.(index !== -1);
      if (index === -1) {
        setContractId(null);
        contractsStore.clearCurrentContract();
      }
    }, [onSheetChange]);

    const renderBackdrop = useCallback(
      (props: any) => (
        <BottomSheetBackdrop
          {...props}
          disappearsOnIndex={-1}
          appearsOnIndex={0}
          opacity={0.5}
        />
      ),
      []
    );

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

        const carModel = contract.car?.model || '';
        const title = carModel ? `ДКП ${carModel}` : 'Договор купли-продажи';
        const message = carModel ? `Договор купли-продажи ${carModel}` : 'Договор купли-продажи';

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
      bottomSheetRef.current?.close();
      navigation.navigate('EditContract', {
        contractId: contract.id,
      });
    };

    const renderContent = () => {
      if (isLoading || !contract) {
        return (
          <View style={s.loadingContainer}>
            <ActivityIndicator size="large" color={colors.Primary[500]} />
          </View>
        );
      }

      const car = contract.car;
      const seller = contract.seller;
      const buyer = contract.buyer;

      return (
        <View style={s.contentContainer}>
          <View style={s.solidBackground} />
          <Animated.View style={[s.gradientContainer, { opacity: gradientOpacity }]}>
            <Svg height="100%" width="100%">
              <Defs>
                <SvgLinearGradient id="contractGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                  <Stop offset="0%" stopColor="#121218" stopOpacity="1" />
                  <Stop offset="25%" stopColor="#A6FF00" stopOpacity="0.25" />
                  <Stop offset="100%" stopColor="#121218" stopOpacity="1" />
                </SvgLinearGradient>
              </Defs>
              <Rect x="0" y="0" width="100%" height="100%" fill="url(#contractGradient)" />
            </Svg>
          </Animated.View>
          <BottomSheetScrollView
            contentContainerStyle={s.scrollContent}
            showsVerticalScrollIndicator={false}
            style={s.scrollView}
          >
            <View style={s.titleSection}>
                <View style={s.titleRow}>
                  <Text style={[Typography['Headline / Regular'], s.mainTitle]}>
                    {car?.model || 'Автомобиль'}
                  </Text>
                  <Text style={[Typography['Subheadline / Emphasized'], s.priceText]}>
                    {contract.price.toLocaleString()} ₽
                  </Text>
                </View>
                <View style={s.subtitleRow}>
                  {car?.color && (
                    <Text style={[Typography['Footnote / Regular'], s.subtitle]}>
                      {car.color}
                    </Text>
                  )}
                  {car?.color && car?.plates && (
                    <Text style={[s.subtitle, { color: hexToRgba('#EBEBF5', 0.3) }]}>
                      {' • '}
                    </Text>
                  )}
                  {car?.plates && (
                    <Text style={[Typography['Footnote / Regular'], s.subtitle]}>
                      {car.plates}
                    </Text>
                  )}
                </View>
              </View>

              <View style={s.section}>
                <Text style={[Typography['Footnote / Regular'], s.sectionTitle]}>
                  Сведения
                </Text>
                <View style={s.card}>
                  <InfoRow label="Город" value={contract.city || '-'} />
                  <View style={s.divider} />
                  <InfoRow label="Дата" value={formatDate(contract.date)} />
                </View>
              </View>

              <View style={s.section}>
                <Text style={[Typography['Footnote / Regular'], s.sectionTitle]}>
                  Продавец
                </Text>
                <TouchableOpacity
                  style={s.personCard}
                  onPress={() => seller?.id && navigation.navigate('ContactDetail', {
                    contactId: seller.id,
                    contactData: seller
                  })}
                  activeOpacity={0.7}
                >
                  <View style={s.personInfo}>
                    <View style={s.personLeft}>
                      <View style={s.avatar}>
                        <Text style={s.avatarText}>🐻</Text>
                      </View>
                      <View style={s.personDetails}>
                        <Text style={[Typography['Callout / Regular'], s.personName]}>
                          {formatFullName(seller?.surname, seller?.name, seller?.fathername)}
                        </Text>
                        <Text style={[Typography['Footnote / Regular'], s.personPassport]}>
                          {formatPassport(seller?.passport?.serie, seller?.passport?.number)}
                        </Text>
                      </View>
                    </View>
                    <Icon
                      name='dkp-arrow'
                      size={20}
                      color={colors.Neutral[500]}
                    />
                  </View>
                </TouchableOpacity>
              </View>

              <View style={s.section}>
                <Text style={[Typography['Footnote / Regular'], s.sectionTitle]}>
                  Покупатель
                </Text>
                <TouchableOpacity
                  style={s.personCard}
                  onPress={() => buyer?.id && navigation.navigate('ContactDetail', {
                    contactId: buyer.id,
                    contactData: buyer
                  })}
                  activeOpacity={0.7}
                >
                  <View style={s.personInfo}>
                    <View style={s.personLeft}>
                      <View style={s.avatar}>
                        <Text style={s.avatarText}>🐻</Text>
                      </View>
                      <View style={s.personDetails}>
                        <Text style={[Typography['Callout / Regular'], s.personName]}>
                          {formatFullName(buyer?.surname, buyer?.name, buyer?.fathername)}
                        </Text>
                        <Text style={[Typography['Footnote / Regular'], s.personPassport]}>
                          {formatPassport(buyer?.passport?.serie, buyer?.passport?.number)}
                        </Text>
                      </View>
                    </View>
                    <Icon
                      name='dkp-arrow'
                      size={20}
                      color={colors.Neutral[500]}
                    />
                  </View>
                </TouchableOpacity>
              </View>

              <View style={s.section}>
                <Text style={[Typography['Footnote / Regular'], s.sectionTitle]}>
                  Автомобиль
                </Text>
                <View style={s.card}>
                  <InfoRow label="VIN" value={car?.vin || '-'} />
                  <View style={s.divider} />
                  <InfoRow label="Марка и модель" value={car?.model || '-'} />
                  <View style={s.divider} />
                  <InfoRow label="Год выпуска" value={car?.issue_year || '-'} />
                  <View style={s.divider} />
                  <InfoRow label="Цвет" value={car?.color || '-'} />
                  <View style={s.divider} />
                  <InfoRow label="ПТС" value={car?.pts || '-'} />
                  <View style={s.divider} />
                  <InfoRow label="Гос. номер" value={car?.plates || '-'} />
                  <View style={s.divider} />
                  <InfoRow label="СТС" value={car?.sts || '-'} />
                </View>
              </View>
            </BottomSheetScrollView>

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
        </View>
      );
    };

    return (
      <BottomSheet
        ref={bottomSheetRef}
        index={-1}
        snapPoints={snapPoints}
        enablePanDownToClose
        onChange={handleSheetChanges}
        backdropComponent={renderBackdrop}
        backgroundStyle={s.bottomSheetBackground}
        handleIndicatorStyle={s.handleIndicator}
        handleStyle={s.handleContainer}
      >
        {renderContent()}
      </BottomSheet>
    );
  })
);

const s = StyleSheet.create({
  bottomSheetBackground: {
    backgroundColor: 'transparent',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
  },
  handleContainer: {
    paddingTop: 12,
    paddingBottom: 0,
  },
  handleIndicator: {
    backgroundColor: hexToRgba('#EBEBF5', 0.3),
    width: 36,
    height: 5,
  },
  contentContainer: {
    height: '100%',
    position: 'relative',
  },
  gradientContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    overflow: 'hidden',
    zIndex: 0,
  },
  solidBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#121218',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    zIndex: 0,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 24,
    paddingHorizontal: 16,
    paddingBottom: 120,
  },
  titleSection: {
    marginBottom: 24,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  mainTitle: {
    color: '#FFF',
    flex: 1,
  },
  subtitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  subtitle: {
    color: hexToRgba('#EBEBF5', 0.6),
  },
  priceText: {
    color: '#FFF',
  },
  section: {
    marginBottom: 16,
  },
  sectionTitle: {
    color: hexToRgba('#EBEBF5', 0.6),
    marginBottom: 8,
  },
  personCard: {
    backgroundColor: '#1C1C23',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
  },
  personInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  personLeft: {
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
  card: {
    backgroundColor: '#1C1C23',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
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
    zIndex: 10,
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
});
