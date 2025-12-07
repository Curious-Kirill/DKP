import { makeAutoObservable } from 'mobx';
import { ContractItemInfo } from './models/models';

class ContractsStore {
  isLoading = false; // Состояние загрузки
  contractsList: ContractItemInfo[] = [];
  draftsList: ContractItemInfo[] = [];

  constructor() {
    makeAutoObservable(this); // Делаем объект реактивным
  }

  // Функция для установки списка договоров
  setContractItems = (items: ContractItemInfo[], listType: 'contracts' | 'drafts' = 'contracts') => {
    if (listType === 'contracts') {
      this.contractsList = items;
    } else {
      this.draftsList = items;
    }
  }

  // Функция для добавления договора
  addContractItem = (item: ContractItemInfo, listType: 'contracts' | 'drafts' = 'contracts') => {
    if (listType === 'contracts') {
      this.contractsList.push(item);
    } else {
      this.draftsList.push(item);
    }
  }

  // Функция для удаления договора по id
  removeContractItem = (id: number, listType: 'contracts' | 'drafts' = 'contracts') => {
    if (listType === 'contracts') {
      this.contractsList = this.contractsList.filter(item => item.id !== id);
    } else {
      this.draftsList = this.draftsList.filter(item => item.id !== id);
    }
  }

  // Функция для установки состояния загрузки
  setIsLoading = (loading: boolean) => {
    this.isLoading = loading;
  }
}

const contractsStore = new ContractsStore();
export default contractsStore;

