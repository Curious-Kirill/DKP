import httpClient from '../../../src/core/http-client/http-client';

export interface Car {
  id: number;
  vin: string | null;
  sts: string | null;
  pts: string | null;
  plates: string | null;
  model: string | null;
  type_category: string | null;
  issue_year: string | null;
  engine_model: string | null;
  engine_number: string | null;
  chassis_number: string | null;
  body_number: string | null;
  color: string | null;
  created_at: string;
  updated_at: string;
}

export interface CarResponse {
  success: boolean;
  message: string;
  data: Car;
}

export interface CreateCarPayload {
  id?: number;
  vin?: string;
  sts?: string;
  pts?: string;
  plates?: string;
  model?: string;
  type_category?: string;
  issue_year?: string;
  engine_model?: string;
  engine_number?: string;
  chassis_number?: string;
  body_number?: string;
  color?: string;
}

export const createOrUpdateCarApi = async (data: CreateCarPayload) => {
  return httpClient.post<CarResponse>('/v1/car', data);
};
