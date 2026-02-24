import { makeAutoObservable, runInAction } from 'mobx';
import {
  Contract,
  Pagination,
  CreateContractPayload,
  UpdateContractPayload,
  getContractsApi,
  getContractByIdApi,
  createContractApi,
  updateContractApi,
  deleteContractApi,
} from './contractsStore.api';

class ContractsStore {
  isLoading = false;
  contracts: Contract[] = [];
  drafts: Contract[] = [];
  currentContract: Contract | null = null;
  pagination: Pagination | null = null;
  errorMessage: string = '';

  constructor() {
    makeAutoObservable(this);
  }

  clearError = () => {
    this.errorMessage = '';
  };

  fetchContracts = async (pageNo: number = 1, pageSize: number = 10) => {
    this.isLoading = true;
    this.errorMessage = '';

    try {
      const response = await getContractsApi(pageNo, pageSize);
      runInAction(() => {
        if (response.data.success) {
          const generatedContracts = response.data.items.filter(c => c.status === 'generated');
          const draftContracts = response.data.items.filter(c => c.status === 'draft');
          this.contracts = generatedContracts;
          this.drafts = draftContracts;
          this.pagination = response.data.pagination;
        }
        this.isLoading = false;
      });
      return true;
    } catch (error: any) {
      runInAction(() => {
        this.isLoading = false;
        this.errorMessage = error.response?.data?.message || 'Ошибка загрузки договоров';
      });
      return false;
    }
  };

  fetchContractById = async (id: number) => {
    this.isLoading = true;
    this.errorMessage = '';

    try {
      const response = await getContractByIdApi(id);
      runInAction(() => {
        if (response.data.success) {
          this.currentContract = response.data.data;
        }
        this.isLoading = false;
      });
      return response.data.data;
    } catch (error: any) {
      runInAction(() => {
        this.isLoading = false;
        this.errorMessage = error.response?.data?.message || 'Ошибка загрузки договора';
      });
      return null;
    }
  };

  createContract = async (data: CreateContractPayload) => {
    this.isLoading = true;
    this.errorMessage = '';

    try {
      const response = await createContractApi(data);
      runInAction(() => {
        if (response.data.success) {
          const contract = response.data.data;
          if (contract.status === 'generated') {
            this.contracts.unshift(contract);
          } else {
            this.drafts.unshift(contract);
          }
        }
        this.isLoading = false;
      });
      return response.data.data;
    } catch (error: any) {
      runInAction(() => {
        this.isLoading = false;
        this.errorMessage = error.response?.data?.message || 'Ошибка создания договора';
      });
      return null;
    }
  };

  updateContract = async (id: number, data: UpdateContractPayload) => {
    this.isLoading = true;
    this.errorMessage = '';

    try {
      const response = await updateContractApi(id, data);
      runInAction(() => {
        if (response.data.success) {
          const updatedContract = response.data.data;

          this.contracts = this.contracts.filter(c => c.id !== id);
          this.drafts = this.drafts.filter(c => c.id !== id);

          if (updatedContract.status === 'generated') {
            this.contracts.unshift(updatedContract);
          } else {
            this.drafts.unshift(updatedContract);
          }

          if (this.currentContract?.id === id) {
            this.currentContract = updatedContract;
          }
        }
        this.isLoading = false;
      });
      return response.data.data;
    } catch (error: any) {
      runInAction(() => {
        this.isLoading = false;
        this.errorMessage = error.response?.data?.message || 'Ошибка обновления договора';
      });
      return null;
    }
  };

  deleteContract = async (id: number) => {
    this.isLoading = true;
    this.errorMessage = '';

    try {
      const response = await deleteContractApi(id);
      runInAction(() => {
        if (response.data.success) {
          this.contracts = this.contracts.filter(c => c.id !== id);
          this.drafts = this.drafts.filter(c => c.id !== id);
          if (this.currentContract?.id === id) {
            this.currentContract = null;
          }
        }
        this.isLoading = false;
      });
      return true;
    } catch (error: any) {
      runInAction(() => {
        this.isLoading = false;
        this.errorMessage = error.response?.data?.message || 'Ошибка удаления договора';
      });
      return false;
    }
  };

  clearCurrentContract = () => {
    this.currentContract = null;
  };
}

const contractsStore = new ContractsStore();
export default contractsStore;
