export type UserInfo = {
    id: number,
    name: string;
    phone: string;
    last_name: string;
    email: string;
    email_verified_at: string | null;
    profile_photo_url: string;
    birthday: string;
    ifg_level: string;
    city: string;
    unseenArticles: boolean;
    roles: string[]
}

export type UserChangeInfoModel = {
    name: string;
    phone: string;
    city?: string;
    photo?: string;
    last_name: string;
    // birthday: string;
    email: string;
}
export type UserPasswordChangeModel = {
    current_password: string;
    password: string;
    password_confirmation: string;
}

export type UserChangeInfoState = {
    nameInputError?: string,
    last_nameInputError?: string,
    phoneInputError?: string,
    emailInputError?: string,
    current_passwordInputError?: string;
    passwordInputError?: string;
    password_confirmationInputError?: string,
    errors?: UserChangeInfoErrors
}

export interface UserChangeInfoErrors {
    name: string;
    last_name: string;
    email: string;
    phone: string;
    message: string;
}
