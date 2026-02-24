export const formatPhoneNumberToPlain = (phoneNumber: string) => {
    return phoneNumber.replace(/[^0-9]/g, '');
  };

export const formatPhoneNumberToPlus = (phoneNumber: string | number | null | undefined): string => {
    if (!phoneNumber) {return '';}
    const cleanedNumber = phoneNumber.toString().replace(/\D/g, '');

    if (cleanedNumber.startsWith('8')) {
        return '+7' + cleanedNumber.slice(1);
    }
    return cleanedNumber;
};
