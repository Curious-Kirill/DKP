import { makeAutoObservable, runInAction } from 'mobx';
import {
  Car,
  CreateCarPayload,
  createOrUpdateCarApi,
} from './carsStore.api';

class CarsStore {
  isLoading = false;
  currentCar: Car | null = null;
  errorMessage: string = '';

  constructor() {
    makeAutoObservable(this);
  }

  clearError = () => {
    this.errorMessage = '';
  };

  createOrUpdateCar = async (data: CreateCarPayload) => {
    this.isLoading = true;
    this.errorMessage = '';

    try {
      const response = await createOrUpdateCarApi(data);
      runInAction(() => {
        if (response.data.success) {
          this.currentCar = response.data.data;
        }
        this.isLoading = false;
      });
      return response.data.data;
    } catch (error: any) {
      runInAction(() => {
        this.isLoading = false;
        this.errorMessage = error.response?.data?.message || 'Ошибка сохранения автомобиля';
      });
      return null;
    }
  };

  clearCurrentCar = () => {
    this.currentCar = null;
  };
}

const carsStore = new CarsStore();
export default carsStore;
