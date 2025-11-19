export const formatNumber = (num: number): string => {
    try {
        return num.toLocaleString('ru-RU'); // Форматирует число в русский формат с пробелами
    } catch {
        return '';
    }
};
