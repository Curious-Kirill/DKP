import React, { useCallback, forwardRef, useImperativeHandle, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Modal,
} from 'react-native';
import { Camera, useCameraDevice, useCameraPermission } from 'react-native-vision-camera';
import { Icon } from '../../core/components/icon/Icon';
import { Typography } from '../../core/fonts/typography';
import { colors } from '../../core/colors/colors';
import { OkButton44 } from '../../../assets/icons/44/OkButton44';
import ocrStore from '../../../store/state/ocrStore/ocrStore';
import { OcrPassportData } from '../../../store/state/ocrStore/ocrStore.api';

export interface PassportCameraBottomSheetRef {
  open: () => void;
  close: () => void;
}

interface PassportCameraBottomSheetProps {
  type: 'seller' | 'buyer';
  onCapture?: (photoPath: string) => void;
  onOcrSuccess?: (data: OcrPassportData) => void;
}

export const PassportCameraBottomSheet = forwardRef<PassportCameraBottomSheetRef, PassportCameraBottomSheetProps>(
  ({ type, onCapture, onOcrSuccess }, ref) => {
    const camera = useRef<Camera>(null);
    const device = useCameraDevice('back');
    const { hasPermission, requestPermission } = useCameraPermission();
    const [flash, setFlash] = useState<'off' | 'on'>('off');
    const [isCapturing, setIsCapturing] = useState(false);
    const [visible, setVisible] = useState(false);
    const [isCameraActive, setIsCameraActive] = useState(false);

    useImperativeHandle(ref, () => ({
      open: () => {
        console.log('PassportCameraBottomSheet open called, type:', type);
        setVisible(true);
        setTimeout(() => {
          setIsCameraActive(true);
        }, 300);
      },
      close: () => {
        console.log('PassportCameraBottomSheet close called');
        setIsCameraActive(false);
        setVisible(false);
      },
    }));

    const handleClose = useCallback(() => {
      setIsCameraActive(false);
      setVisible(false);
    }, []);

    const handleCapture = async () => {
      if (!camera.current) return;

      try {
        setIsCapturing(true);
        const photo = await camera.current.takePhoto({
          flash: flash,
          enableShutterSound: true,
        });

        const photoPath = `file://${photo.path}`;
        console.log('Passport photo captured:', photoPath, 'type:', type);
        onCapture?.(photoPath);

        const ocrData = await ocrStore.recognizePassport(photoPath, type);
        console.log('OCR passport data received:', ocrData);

        if (ocrData) {
          onOcrSuccess?.(ocrData);
          Alert.alert('Успех', 'Паспорт успешно распознан');
        } else {
          Alert.alert('Предупреждение', 'Не удалось распознать паспорт. Проверьте данные вручную.');
        }

        handleClose();
      } catch (err: any) {
        const errorMessage = err?.message || err?.toString() || 'Не удалось сделать фото';
        console.log('Failed to take passport photo:', errorMessage);
        if (err?.response) {
          console.log('Error response:', JSON.stringify(err.response.data));
        }
        Alert.alert('Ошибка', errorMessage);
      } finally {
        setIsCapturing(false);
      }
    };

    const toggleFlash = () => {
      setFlash(prev => prev === 'off' ? 'on' : 'off');
    };

    const renderContent = () => {
      if (!hasPermission) {
        return (
          <View style={s.permissionContainer}>
            <Text style={[Typography['Body / Regular'], s.permissionText]}>
              Для сканирования паспорта необходим доступ к камере
            </Text>
            <TouchableOpacity
              style={s.permissionButton}
              onPress={requestPermission}
            >
              <Text style={[Typography['Subheadline / Emphasized'], s.permissionButtonText]}>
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
          </View>
        );
      }

      return (
        <View style={s.cameraContainer}>
          {isCameraActive && (
            <Camera
              ref={camera}
              style={s.camera}
              device={device}
              isActive={true}
              photo={true}
            />
          )}

          <View style={s.controls}>
            <TouchableOpacity
              onPress={toggleFlash}
              style={[s.controlButton, flash === 'on' && s.controlButtonActive]}
            >
              <Icon name="lightning" size={24} color="#FFF" />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleCapture}
              style={s.captureButton}
              disabled={isCapturing}
            >
              <View style={s.captureButtonInner} />
            </TouchableOpacity>

            <TouchableOpacity onPress={() => {}} style={s.controlButton}>
              <Icon name="plus-circle" size={24} color="#FFF" />
            </TouchableOpacity>
          </View>
        </View>
      );
    };

    return (
      <Modal
        visible={visible}
        animationType="slide"
        onRequestClose={handleClose}
        transparent={true}
        statusBarTranslucent={true}
      >
        <View style={s.modalOverlay}>
          <View style={s.container}>
          <View style={s.header}>
            <TouchableOpacity onPress={handleClose} style={s.headerButton}>
              <Icon name="x-mark" size={24} color="#FFF" />
            </TouchableOpacity>
            <Text style={[Typography['Headline / Regular'], s.headerTitle]}>
              Сканирование паспорта
            </Text>
            <TouchableOpacity onPress={handleCapture} style={s.okButton} disabled={!device || !hasPermission || isCapturing}>
              <OkButton44 />
            </TouchableOpacity>
          </View>

          {renderContent()}
          </View>
        </View>
      </Modal>
    );
  }
);

const s = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  container: {
    height: '65%',
    backgroundColor: '#000',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  headerButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  okButton: {
    width: 44,
    height: 44,
  },
  headerTitle: {
    color: '#FFF',
  },
  cameraContainer: {
    flex: 1,
    position: 'relative',
  },
  camera: {
    flex: 1,
  },
  permissionContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  permissionText: {
    color: '#FFF',
    textAlign: 'center',
  },
  permissionButton: {
    marginTop: 24,
    backgroundColor: colors.Primary[500],
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 12,
  },
  permissionButtonText: {
    color: '#FFF',
  },
  controls: {
    position: 'absolute',
    bottom: 40,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 32,
  },
  controlButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  controlButtonActive: {
    backgroundColor: colors.Primary[500],
  },
  captureButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  captureButtonInner: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: '#FFF',
  },
});
