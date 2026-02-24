import httpClient from '../../../src/core/http-client/http-client';

export interface SendCodeResponse {
  success: boolean;
  request_id: string;
  message: string;
}

export interface VerifyCodeResponse {
  success: boolean;
  token?: string;
  user: {
    id: number;
    name: string;
    avatar: string | null;
    created_at: string;
  };
}

export interface LoginErrorResponse {
  success: boolean;
  message?: string;
  errors?: Record<string, string[]>;
}

export const sendCodeApi = async (phoneNumber: string) => {
  return httpClient.post<SendCodeResponse>('/login', {
    phone_number: phoneNumber,
  });
};

export const verifyCodeApi = async (phoneNumber: string, requestId: string, code: string) => {
  return httpClient.post<VerifyCodeResponse>('/login', {
    phone_number: phoneNumber,
    request_id: requestId,
    code: code,
  });
};

export const logoutApi = async () => {
  return httpClient.post('/logout');
};

export const getCurrentUserApi = async () => {
  return httpClient.get('/current');
};

export interface UpdatePersonPayload {
  surname?: string;
  name?: string;
  fathername?: string;
  birthdate?: string;
  country?: string;
  region?: string;
  passport?: {
    serie: string;
    number: string;
    issuer: string;
    issue_date: string;
  };
  avatar?: {
    color: string;
    animal: string;
  };
}

export interface UpdatePersonResponse {
  success: boolean;
  message: string;
}

export const updatePersonApi = async (data: UpdatePersonPayload) => {
  return httpClient.put<UpdatePersonResponse>('/v1/user/person', data);
};

export interface ArchiveUserResponse {
  success: boolean;
  message: string;
}

export const archiveUserApi = async (userId: number) => {
  return httpClient.post<ArchiveUserResponse>(`/v1/users/${userId}/archive`);
};
