import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { observer } from 'mobx-react-lite';
import { useNavigation } from '@react-navigation/native';
import {
  Camera,
  useCameraDevice,
  useCameraPermission,
} from 'react-native-vision-camera';
import { colors } from '../../core/colors/colors';
import { Typography } from '../../core/fonts/typography';
import { hexToRgba } from '../../core/utils/hexToRGBA';
import { Icon } from '../../core/components/icon/Icon';
import { DocOverlay } from '../../core/components/docOverlay/DocOverlay';
import ocrStore from '../../../store/state/ocrStore/ocrStore';

type DocumentType = 'passport_seller' | 'passport_buyer' | 'pts' | 'sts';

const DOCUMENT_STEPS: { id: DocumentType; title: string; description: string }[] = [
  { id: 'passport_seller', title: 'Паспорт продавца', description: 'Разворот с фотографией' },
  { id: 'passport_buyer', title: 'Паспорт покупателя', description: 'Разворот с фотографией' },
  { id: 'sts', title: 'СТС', description: 'Лицевая сторона' },
];

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export const ScanDocumentScreen = observer(() => {
  const navigation = useNavigation<any>();
  const cameraRef = useRef<Camera>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [flashOn, setFlashOn] = useState(false);
  const [scannedDocs, setScannedDocs] = useState<DocumentType[]>([]);
  const [showPreview, setShowPreview] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | undefined>();
  const [isCapturing, setIsCapturing] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const { hasPermission, requestPermission } = useCameraPermission();
  const device = useCameraDevice('back');
  const format = device?.formats.find(
    (f) => f.photoWidth >= 1920 && f.photoHeight >= 1080
  ) || device?.formats[0];

  useEffect(() => {
    console.log('ScanDocument: Clearing OCR data on mount');
    ocrStore.clearRecognizedData();

    if (!hasPermission) {
      requestPermission();
    }
  }, [hasPermission, requestPermission]);

  const currentDoc = DOCUMENT_STEPS[currentStep];
  const progress = ((currentStep + 1) / DOCUMENT_STEPS.length) * 100;

  const handleCapture = async () => {
    if (!cameraRef.current || isCapturing) return;

    setIsCapturing(true);
    try {
      const photo = await cameraRef.current.takePhoto({
        flash: flashOn ? 'on' : 'off',
      });
      setCapturedImage(`file://${photo.path}`);
      setShowPreview(true);
    } catch (error) {
      console.error('Failed to take photo:', error);
    } finally {
      setIsCapturing(false);
    }
  };

  const handleConfirmCapture = async () => {
    if (!capturedImage) return;

    setIsProcessing(true);

    try {
      if (currentDoc.id === 'passport_seller') {
        await ocrStore.recognizePassport(capturedImage, 'seller');
      } else if (currentDoc.id === 'passport_buyer') {
        await ocrStore.recognizePassport(capturedImage, 'buyer');
      } else if (currentDoc.id === 'sts') {
        await ocrStore.recognizeSts(capturedImage);
      }

      setShowPreview(false);
      setScannedDocs([...scannedDocs, currentDoc.id]);

      if (currentStep < DOCUMENT_STEPS.length - 1) {
        setCurrentStep(currentStep + 1);
        setCapturedImage(undefined);
      } else {
        navigation.navigate('CreateContract', { fromScan: true });
      }
    } catch (error: any) {
      console.log('OCR Error:', error);
      console.log('OCR Error response:', error.response?.data);
      const errorMsg = ocrStore.errorMessage || error.response?.data?.message || 'Не удалось распознать документ';
      Alert.alert('Ошибка', errorMsg);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRetake = () => {
    setShowPreview(false);
    setCapturedImage(undefined);
  };

  const handleSkip = () => {
    if (currentStep < DOCUMENT_STEPS.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      navigation.navigate('CreateContract', { fromScan: true });
    }
  };

  const handleClose = () => {
    navigation.goBack();
  };

  if (!hasPermission) {
    return (
      <View style={s.permissionContainer}>
        <Icon name="photo" size={24} color={colors.Neutral[500]} />
        <Text style={[Typography['Body / Regular'], s.permissionText]}>
          Для сканирования документов{'\n'}необходим доступ к камере
        </Text>
        <TouchableOpacity
          style={s.permissionButton}
          onPress={requestPermission}
          activeOpacity={0.7}
        >
          <Text style={[Typography['Subheadline / Emphasized'], { color: '#FFF' }]}>
            Разрешить доступ
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!device) {
    return (
      <View style={s.permissionContainer}>
        <ActivityIndicator size="large" color={colors.Primary[500]} />
        <Text style={[Typography['Body / Regular'], s.permissionText]}>
          Загрузка камеры...
        </Text>
      </View>
    );
  }

  return (
    <View style={s.root}>
      <Camera
        ref={cameraRef}
        style={StyleSheet.absoluteFill}
        device={device}
        format={format}
        isActive={!showPreview}
        photo={true}
        torch={flashOn ? 'on' : 'off'}
      />

      <View style={s.scanFrameContainer}>
        <View style={s.scanFrame}>
          <View style={[s.corner, s.cornerTL]} />
          <View style={[s.corner, s.cornerTR]} />
          <View style={[s.corner, s.cornerBL]} />
          <View style={[s.corner, s.cornerBR]} />
        </View>
      </View>

      <SafeAreaView style={s.overlay}>
        <View style={s.header}>
          <TouchableOpacity
            style={s.headerButton}
            onPress={handleClose}
            activeOpacity={0.7}
          >
            <Icon name="x-mark" size={24} color="#FFF" />
          </TouchableOpacity>

          <View style={s.headerCenter}>
            <Text style={[Typography['Headline / Regular'], s.docTitle]}>
              {currentDoc.title}
            </Text>
            <Text style={[Typography['Footnote / Regular'], s.docDescription]}>
              {currentDoc.description}
            </Text>
          </View>

          <TouchableOpacity
            style={s.headerButton}
            onPress={() => setFlashOn(!flashOn)}
            activeOpacity={0.7}
          >
            <Icon
              name="lightning"
              size={24}
              color={flashOn ? colors.Other.Honey : '#FFF'}
            />
          </TouchableOpacity>
        </View>

        <View style={s.progressContainer}>
          <View style={s.progressBar}>
            <View style={[s.progressFill, { width: `${progress}%` }]} />
          </View>
          <Text style={[Typography['Caption 1 / Regular'], s.progressText]}>
            {currentStep + 1} из {DOCUMENT_STEPS.length}
          </Text>
        </View>

        <View style={s.content}>
          <Text style={[Typography['Callout / Regular'], s.hint]}>
            Расположите документ в рамке
          </Text>
        </View>

        <View style={s.controls}>
          <TouchableOpacity
            style={s.skipButton}
            onPress={handleSkip}
            activeOpacity={0.7}
          >
            <Text style={[Typography['Subheadline / Regular'], { color: '#FFF' }]}>
              Пропустить
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={s.captureButton}
            onPress={handleCapture}
            activeOpacity={0.8}
            disabled={isCapturing}
          >
            {isCapturing ? (
              <ActivityIndicator size="small" color="#FFF" />
            ) : (
              <View style={s.captureButtonInner} />
            )}
          </TouchableOpacity>

          <View style={s.skipButton} />
        </View>
      </SafeAreaView>

      <DocOverlay
        visible={showPreview}
        onClose={() => setShowPreview(false)}
        onRetake={handleRetake}
        onConfirm={handleConfirmCapture}
        imageUri={capturedImage}
        title={currentDoc.title}
        loading={isProcessing}
      />
    </View>
  );
});

const s = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#000',
  },
  permissionContainer: {
    flex: 1,
    backgroundColor: colors.Other.Background,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
    gap: 16,
  },
  permissionText: {
    color: colors.Neutral[400],
    textAlign: 'center',
  },
  permissionButton: {
    backgroundColor: colors.Primary[500],
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 8,
  },
  scanFrameContainer: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scanFrame: {
    width: SCREEN_WIDTH - 64,
    height: (SCREEN_WIDTH - 64) * 0.65,
    borderRadius: 12,
    position: 'relative',
  },
  corner: {
    position: 'absolute',
    width: 32,
    height: 32,
    borderColor: colors.Primary[500],
  },
  cornerTL: {
    top: 0,
    left: 0,
    borderTopWidth: 3,
    borderLeftWidth: 3,
    borderTopLeftRadius: 12,
  },
  cornerTR: {
    top: 0,
    right: 0,
    borderTopWidth: 3,
    borderRightWidth: 3,
    borderTopRightRadius: 12,
  },
  cornerBL: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 3,
    borderLeftWidth: 3,
    borderBottomLeftRadius: 12,
  },
  cornerBR: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 3,
    borderRightWidth: 3,
    borderBottomRightRadius: 12,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'space-between',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  headerButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: hexToRgba('#000', 0.4),
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
    marginHorizontal: 16,
  },
  docTitle: {
    color: '#FFF',
    textAlign: 'center',
  },
  docDescription: {
    color: hexToRgba('#FFF', 0.7),
    marginTop: 2,
  },
  progressContainer: {
    paddingHorizontal: 32,
    alignItems: 'center',
  },
  progressBar: {
    width: '100%',
    height: 4,
    backgroundColor: hexToRgba('#FFF', 0.2),
    borderRadius: 2,
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.Primary[500],
    borderRadius: 2,
  },
  progressText: {
    color: hexToRgba('#FFF', 0.7),
    marginTop: 8,
  },
  content: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingBottom: 24,
  },
  hint: {
    color: hexToRgba('#FFF', 0.8),
    textAlign: 'center',
    backgroundColor: hexToRgba('#000', 0.5),
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 32,
    paddingBottom: 32,
  },
  skipButton: {
    width: 80,
    alignItems: 'center',
  },
  captureButton: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: hexToRgba('#FFF', 0.3),
    justifyContent: 'center',
    alignItems: 'center',
  },
  captureButtonInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#FFF',
  },
});
