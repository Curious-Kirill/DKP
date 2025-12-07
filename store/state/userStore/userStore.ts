import { makeAutoObservable } from 'mobx';
import { UserChangeInfoModel, UserChangeInfoState, UserInfo, UserPasswordChangeModel } from './models/models';
import { BASE_URL } from '../../../app/core/hosts';
import authStore from '../authStore/authStore';
import axios from 'axios';
import { changePassword, changeProfile, getProfileApi } from './userStore.api';
import { errorToast, successToast } from '../../../app/core/components/toast/toast';


class UserStore {
  isLoading = false; // Состояние загрузки
  isLoadingPassword = false; // Состояние загрузки
  userInfo: UserInfo | null = null;
  roles: string[] = [];

  userChangeInfoState: UserChangeInfoState = {
    nameInputError: '',
    last_nameInputError: '',
    phoneInputError: '',
    emailInputError: '',
    current_passwordInputError: '',
    passwordInputError: '',
    password_confirmationInputError: '',
   };
  constructor() {
    makeAutoObservable(this); // Делаем объект реактивным
  }

  setUser(user: UserInfo){
    this.userInfo = user;
  }
  fillChangeInputError = (field: string, error: string) => {
      this.userChangeInfoState[`${field}InputError`] =  error;
  };
  clearChangeInputError = (field: string) => {
    this.userChangeInfoState[`${field}InputError`] =  '';
  };
  getProfile = async (withNoUpdate = false) => {
    this.isLoading = withNoUpdate ? false : true;
    await getProfileApi()
      .then((result)=>{
        if (result.data.profile) {
          this.userInfo = result.data.profile;
        }
        if (result.data.roles) {
          this.roles = result.data.roles;
        }
      })
      .catch((err)=>{
        console.log('ERROR', err);
        console.log(err.status);
        if (authStore.access_token && err.status === 401) {
          authStore.logout();
          errorToast('Ошибка авторизации');
        }
        // this.errorMessage = err.message;
        // errorToast('Произошла ошибка');
      }).finally(()=>this.isLoading = false);

    };

  changeProfile = async (model: UserChangeInfoModel) => {
      this.isLoading = true;
      // console.log('UserChangeInfoModel',model);
      await changeProfile(model)
      .then((result)=>{
        console.log(result.data);
        userStore.getProfile();
        this.isLoading = false;
        successToast('Данные успешно изменены');
      })
      .catch((err)=>{
        console.log('ERROR', err.response.data);

        // this.errorMessage = err.message;
        this.isLoading = false;
        if (err.response.data.message) {
          errorToast(err.response.data.message);
        } else {
          errorToast('Произошла ошибка');
        }
      });
  };
  changePassword = async (model: UserPasswordChangeModel) => {
      this.isLoadingPassword = true;
      // console.log('UserChangeInfoModel',model);
      await changePassword(model)
      .then((result)=>{
        // console.log(result);
        this.isLoadingPassword = false;
        successToast('Пароль изменён');
      })
      .catch((err)=>{
        console.log('ERROR', err.response.data);
        // this.errorMessage = err.message;
        if (err.response.data.error === 'Текущий пароль неверный') {
          this.fillChangeInputError('current_password', 'Неверный старый пароль')
        }
        else {
          errorToast('Произошла непредвиденная ошибка');
        }
        this.isLoadingPassword = false;
        // errorToast('Произошла ошибка');
      });
  };
}

const userStore = new UserStore();
export default userStore;

