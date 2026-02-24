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

export interface PersonPassport {
  id: number;
  serie: string | null;
  number: string | null;
  issuer: string | null;
  issue_date: string | null;
}

export interface Person {
  id: number;
  surname: string | null;
  name: string | null;
  fathername: string | null;
  birthdate: string | null;
  country: string | null;
  index: string | null;
  region: string | null;
  passport: PersonPassport | null;
  avatar: string | null;
}

export interface Contract {
  id: number;
  status: 'generated' | 'draft';
  date: string;
  city: string;
  price: number;
  seller_id: number;
  buyer_id: number;
  car_id: number;
  seller?: Person;
  buyer?: Person;
  car?: Car;
  created_at: string;
  updated_at: string;
}

export interface Pagination {
  total: number;
  pageNo: number;
  pageSize: number;
  totalPages: number;
}

export interface ContractsListResponse {
  success: boolean;
  message: string;
  items: Contract[];
  pagination: Pagination;
}

export interface ContractResponse {
  success: boolean;
  message: string;
  data: Contract;
}

export interface ContractDeleteResponse {
  success: boolean;
  message: string;
}

export interface CreateContractPayload {
  status?: 'generated' | 'draft';
  date: string;
  city: string;
  seller_id: number;
  buyer_id: number;
  price: number;
  car_id: number;
}

export interface UpdateContractPayload {
  status?: 'generated' | 'draft';
  date?: string;
  city?: string;
  seller_id?: number;
  buyer_id?: number;
  price?: number;
  car_id?: number;
}

export const getContractsApi = async (pageNo: number = 1, pageSize: number = 10) => {
  return httpClient.get<ContractsListResponse>('/v1/contracts', {
    params: { pageNo, pageSize },
  });
};

export const getContractByIdApi = async (id: number) => {
  return httpClient.get<ContractResponse>(`/v1/contracts/${id}`);
};

export const createContractApi = async (data: CreateContractPayload) => {
  return httpClient.post<ContractResponse>('/v1/contracts', data);
};

export const updateContractApi = async (id: number, data: UpdateContractPayload) => {
  return httpClient.put<ContractResponse>(`/v1/contracts/${id}`, data);
};

export const deleteContractApi = async (id: number) => {
  return httpClient.delete<ContractDeleteResponse>(`/v1/contracts/${id}`);
};
