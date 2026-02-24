import { makeAutoObservable, runInAction } from 'mobx';
import ImageResizer from 'react-native-image-resizer';
import {
  recognizePassportApi,
  recognizeStsApi,
  OcrPassportData,
  OcrStsData,
} from './ocrStore.api';

const compressImage = async (imageUri: string): Promise<string> => {
  const result = await ImageResizer.createResizedImage(
    imageUri,
    1200,
    1600,
    'JPEG',
    80,
    0,
  );
  return result.uri;
};

class OcrStore {
  isLoading = false;
  sellerData: OcrPassportData | null = null;
  buyerData: OcrPassportData | null = null;
  carData: OcrStsData | null = null;
  errorMessage: string = '';

  constructor() {
    makeAutoObservable(this);
  }

  clearError = () => {
    this.errorMessage = '';
  };

  clearRecognizedData = () => {
    this.sellerData = null;
    this.buyerData = null;
    this.carData = null;
  };

  recognizePassport = async (imageUri: string, type: 'seller' | 'buyer') => {
    this.isLoading = true;
    this.errorMessage = '';

    try {
      const compressedUri = await compressImage(imageUri);

      const formData = new FormData();
      formData.append('file', {
        uri: compressedUri,
        type: 'image/jpeg',
        name: 'passport.jpg',
      } as any);

      console.log('OCR Passport Request:', { imageUri, compressedUri, type });
      const response = await recognizePassportApi(formData);
      console.log('OCR Passport Response:', JSON.stringify(response.data, null, 2));
      console.log('OCR Passport Data Name:', response.data.data?.surname, response.data.data?.name, response.data.data?.fathername);

      if (!response.data.success) {
        throw new Error(response.data.message || 'Не удалось распознать паспорт');
      }

      const data = response.data.data;
      if (!data || !data.surname || !data.name || !data.passport?.serie || !data.passport?.number) {
        throw new Error('Документ не распознан. Убедитесь, что вы фотографируете паспорт');
      }

      runInAction(() => {
        if (type === 'seller') {
          this.sellerData = data;
          console.log('Saved seller data:', this.sellerData?.surname, this.sellerData?.name, this.sellerData?.fathername);
        } else {
          this.buyerData = data;
          console.log('Saved buyer data:', this.buyerData?.surname, this.buyerData?.name, this.buyerData?.fathername);
        }
        this.isLoading = false;
      });
      return data;
    } catch (err: any) {
      const errorMessage = err?.response?.data?.message || err?.message || 'Ошибка распознавания паспорта';
      console.log('OCR Passport Error:', errorMessage);
      if (err?.response?.data) {
        console.log('OCR Passport Error Response:', JSON.stringify(err.response.data));
      }
      if (err?.response?.status) {
        console.log('OCR Passport Error Status:', err.response.status);
      }
      runInAction(() => {
        this.isLoading = false;
        this.errorMessage = errorMessage;
      });
      throw new Error(errorMessage);
    }
  };

  recognizeSts = async (imageUri: string) => {
    this.isLoading = true;
    this.errorMessage = '';

    try {
      const compressedUri = await compressImage(imageUri);

      const formData = new FormData();
      formData.append('file', {
        uri: compressedUri,
        type: 'image/jpeg',
        name: 'sts.jpg',
      } as any);

      const response = await recognizeStsApi(formData);
      console.log('OCR STS Response:', JSON.stringify(response.data, null, 2));
      console.log('OCR STS Car Data:', {
        brand: response.data.data?.brand,
        model: response.data.data?.model,
        vin: response.data.data?.vin,
        year: response.data.data?.issue_year,
      });

      if (!response.data.success) {
        throw new Error(response.data.message || 'Не удалось распознать СТС');
      }

      const data = response.data.data;
      const hasVinOrSts = data?.vin || data?.sts;
      const hasBrand = data?.brand;
      if (!data || (!hasVinOrSts && !hasBrand)) {
        throw new Error('Документ не распознан. Убедитесь, что вы фотографируете СТС');
      }

      runInAction(() => {
        this.carData = data;
        console.log('Saved car data to store:', {
          brand: this.carData?.brand,
          model: this.carData?.model,
          vin: this.carData?.vin,
        });
        this.isLoading = false;
      });
      return data;
    } catch (err: any) {
      const errorMessage = err?.response?.data?.message || err?.message || 'Ошибка распознавания СТС';
      console.log('OCR STS Error:', errorMessage);
      if (err?.response?.data) {
        console.log('OCR STS Error Response:', JSON.stringify(err.response.data));
      }
      runInAction(() => {
        this.isLoading = false;
        this.errorMessage = errorMessage;
      });
      throw new Error(errorMessage);
    }
  };
}

const ocrStore = new OcrStore();
export default ocrStore;
