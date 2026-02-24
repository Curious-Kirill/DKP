import httpClient from '../../../src/core/http-client/http-client';

export interface OcrPassportData {
  id: number;
  surname: string;
  name: string;
  fathername: string;
  birthdate: string;
  country: string;
  index: string;
  region: string;
  passport: {
    id: number;
    serie: string;
    number: string;
    issuer: string;
    issue_date: string;
  };
  avatar?: string;
}

export interface OcrStsData {
  id: number;
  vin: string | null;
  sts: string | null;
  plates: string | null;
  brand: string | null;
  model: string | null;
  type_category: string | null;
  issue_year: string | null;
  color: string | null;
}

export interface OcrPassportResponse {
  success: boolean;
  message: string;
  data: OcrPassportData;
}

export interface OcrStsResponse {
  success: boolean;
  message: string;
  data: OcrStsData;
}

export const recognizePassportApi = async (file: FormData) => {
  return httpClient.post<OcrPassportResponse>('/v1/ocr/passport', file, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
};

export const recognizeStsApi = async (file: FormData) => {
  return httpClient.post<OcrStsResponse>('/v1/ocr/sts', file, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
};
