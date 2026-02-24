import httpClient from '../../../src/core/http-client/http-client';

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

export const getFullName = (person: Person): string => {
  return [person.surname, person.name, person.fathername]
    .filter(Boolean)
    .join(' ') || '';
};

export interface Pagination {
  total: number;
  pageNo: number;
  pageSize: number;
  totalPages: number;
}

export interface PersonsListResponse {
  success: boolean;
  message: string;
  items: Person[];
  pagination: Pagination;
}

export interface PersonResponse {
  success: boolean;
  message: string;
  data: Person;
}

export interface PersonDeleteResponse {
  success: boolean;
  message: string;
}


export const getPersonsApi = async (pageNo: number = 1, pageSize: number = 50) => {
  const params: Record<string, any> = { pageNo, pageSize };
  return httpClient.get<PersonsListResponse>('/v1/persons', { params });
};

export const createPersonApi = async (personData: any) => {
  return httpClient.post<PersonResponse>('/v1/passport', personData);
};

export const updatePersonApi = async (id: number, personData: any) => {
  return httpClient.post<PersonResponse>('/v1/passport', { ...personData, id });
};

export const deletePersonApi = async (id: number) => {
  return httpClient.post<PersonDeleteResponse>(`/v1/persons/${id}/archive`);
};

export const findPersonByPassportApi = async (serie: string, number: string): Promise<Person | null> => {
  try {
    const response = await httpClient.get<PersonsListResponse>('/v1/persons', {
      params: { pageNo: 1, pageSize: 1000 }
    });

    if (response.data.success && response.data.items) {
      const person = response.data.items.find(p =>
        p.passport?.serie === serie && p.passport?.number === number
      );
      return person || null;
    }
    return null;
  } catch (error) {
    console.error('Error finding person by passport:', error);
    return null;
  }
};
