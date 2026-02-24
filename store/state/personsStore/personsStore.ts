import { makeAutoObservable, runInAction } from 'mobx';
import {
  Person,
  Pagination,
  getPersonsApi,
  createPersonApi,
  updatePersonApi,
  deletePersonApi,
} from './personsStore.api';

class PersonsStore {
  isLoading = false;
  persons: Person[] = [];
  pagination: Pagination | null = null;
  errorMessage: string = '';

  constructor() {
    makeAutoObservable(this);
  }

  clearError = () => {
    this.errorMessage = '';
  };

  fetchPersons = async (pageNo: number = 1, pageSize: number = 50) => {
    this.isLoading = true;
    this.errorMessage = '';

    try {
      const response = await getPersonsApi(pageNo, pageSize);
      runInAction(() => {
        if (response.data.success) {
          this.persons = response.data.items;
          this.pagination = response.data.pagination;
        }
        this.isLoading = false;
      });
      return true;
    } catch (error: any) {
      runInAction(() => {
        this.isLoading = false;
        this.errorMessage = error.response?.data?.message || 'Ошибка загрузки контактов';
      });
      return false;
    }
  };

  createPerson = async (personData: any) => {
    this.isLoading = true;
    this.errorMessage = '';

    console.log('=== CREATE PERSON API CALL ===');
    console.log('Sending data:', JSON.stringify(personData, null, 2));

    try {
      const response = await createPersonApi(personData);
      console.log('Response status:', response.status);
      console.log('Response data:', JSON.stringify(response.data, null, 2));

      runInAction(() => {
        if (response.data.success) {
          this.persons.push(response.data.data);
          this.isLoading = false;
        } else {
          this.isLoading = false;
          this.errorMessage = response.data.message || 'Не удалось создать контакт';
          console.log('Server returned success=false, message:', this.errorMessage);
        }
      });
      return response.data.success;
    } catch (error: any) {
      console.error('=== CREATE PERSON ERROR ===');
      console.error('Error object:', error);
      console.error('Response status:', error.response?.status);
      console.error('Response data:', error.response?.data);

      runInAction(() => {
        this.isLoading = false;
        this.errorMessage = error.response?.data?.message || 'Ошибка создания контакта';
      });
      return false;
    }
  };

  updatePerson = async (id: number, personData: any) => {
    this.isLoading = true;
    this.errorMessage = '';

    console.log('=== UPDATE PERSON API CALL ===');
    console.log('Person ID:', id);
    console.log('Sending data:', JSON.stringify(personData, null, 2));

    try {
      const response = await updatePersonApi(id, personData);
      console.log('Response status:', response.status);
      console.log('Response data:', JSON.stringify(response.data, null, 2));

      runInAction(() => {
        if (response.data.success) {
          const index = this.persons.findIndex(p => p.id === id);
          if (index !== -1) {
            this.persons[index] = response.data.data;
          }
          this.isLoading = false;
        } else {
          this.isLoading = false;
          this.errorMessage = response.data.message || 'Не удалось обновить контакт';
          console.log('Server returned success=false, message:', this.errorMessage);
        }
      });
      return response.data.success;
    } catch (error: any) {
      console.error('=== UPDATE PERSON ERROR ===');
      console.error('Error object:', error);
      console.error('Response status:', error.response?.status);
      console.error('Response data:', error.response?.data);

      runInAction(() => {
        this.isLoading = false;
        this.errorMessage = error.response?.data?.message || 'Ошибка обновления контакта';
      });
      return false;
    }
  };

  deletePerson = async (id: number) => {
    this.isLoading = true;
    this.errorMessage = '';

    try {
      const response = await deletePersonApi(id);
      runInAction(() => {
        if (response.data.success) {
          this.persons = this.persons.filter(p => p.id !== id);
          this.isLoading = false;
        } else {
          this.isLoading = false;
          this.errorMessage = response.data.message || 'Не удалось удалить контакт';
        }
      });
      return response.data.success;
    } catch (error: any) {
      runInAction(() => {
        this.isLoading = false;
        this.errorMessage = error.response?.data?.message || 'Ошибка удаления контакта';
      });
      console.error('Delete person error:', error);
      return false;
    }
  };

  getPersonById = (id: number): Person | undefined => {
    return this.persons.find(p => p.id === id);
  };

  findPersonByPassport = async (serie: string, number: string): Promise<Person | null> => {
    console.log('findPersonByPassport called with serie:', serie, 'number:', number);
    console.log('Current persons count:', this.persons.length);

    try {
      const person = this.persons.find(p =>
        p.passport?.serie === serie && p.passport?.number === number
      );

      if (person) {
        console.log('Found person in local cache:', person.id);
        return person;
      }

      console.log('Person not found in cache, fetching from server...');
      await this.fetchPersons(1, 1000);
      console.log('Fetch completed, persons count:', this.persons.length);

      const foundPerson = this.persons.find(p =>
        p.passport?.serie === serie && p.passport?.number === number
      );

      if (foundPerson) {
        console.log('Found person after fetch:', foundPerson.id);
      } else {
        console.log('Person not found even after fetch');
      }

      return foundPerson || null;
    } catch (error) {
      console.error('Error finding person by passport:', error);
      return null;
    }
  };
}

const personsStore = new PersonsStore();
export default personsStore;
