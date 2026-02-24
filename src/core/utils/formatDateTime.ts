import moment from 'moment';
import 'moment/locale/ru';
export function formatDateWithMoment(dateTimeStr: string, timeZoneOffset: string) {
    return moment(dateTimeStr)
      .utcOffset(timeZoneOffset)
      .locale('ru')
      .format('D MMMM');
  }
export function formatTimeWithMoment(dateTimeStr: string, timeZoneOffset: string) {
    return moment(dateTimeStr)
      .utcOffset(timeZoneOffset)
      .locale('ru')
      .format('HH:mm');
  }

export function formatDateWithParamsMoment(dateTimeStr: string, timeZoneOffset: string, format: string) {
    return moment(dateTimeStr)
      .utcOffset(timeZoneOffset)
      .locale('ru')
      .format(format);
  }

//YYYY-MM-DD
export function formatDate(date = new Date()) {
    const year = date.toLocaleString('default', {year: 'numeric'});
    const month = date.toLocaleString('default', {
      month: '2-digit',
    });
    const day = date.toLocaleString('default', {day: '2-digit'});

    return [year, month, day].join('-');
}

export function formatCertDate(date: string) {
  const [datePart, timePart] = date.split(' ');
  const [year, month, day] = datePart.split('-');
  const [hours, minutes] = timePart.split(':');

  return `${day}-${month}-${year} ${hours}:${minutes}`;
}

export function formatDateToYYYYMMDD(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0'); // месяцы с 0 по 11
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}


export function toISOStringNoTimezone(date: Date, time: string): string {
  const [hours, minutes] = time.split(':').map(Number);

  const localDate = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
    hours,
    minutes,
    0,
    0
  );

  // Формируем ISO вручную, чтобы избежать влияния часового пояса
  const pad = (n: number) => n.toString().padStart(2, '0');

  const year = localDate.getFullYear();
  const month = pad(localDate.getMonth() + 1);
  const day = pad(localDate.getDate());
  const hour = pad(localDate.getHours());
  const minute = pad(localDate.getMinutes());

  return `${year}-${month}-${day}T${hour}:${minute}:00.000Z`;
}

export function getDominantMonthFromLastTest(lastTest: { created_at?: string } | null) {
  if (!lastTest || !lastTest.created_at) return null;

  const startDate = new Date(lastTest.created_at);
  const endDate = new Date(startDate);
  endDate.setDate(startDate.getDate() + 30);

  const startMonth = startDate.getMonth(); // 0–11
  const endMonth = endDate.getMonth();

  let dominantMonthIndex;
  let dominantYear;

  if (startMonth === endMonth) {
    dominantMonthIndex = startMonth;
    dominantYear = startDate.getFullYear();
  } else {
    const endOfStartMonth = new Date(startDate.getFullYear(), startMonth + 1, 0);
    const daysInStartMonth = (endOfStartMonth.getDate() - startDate.getDate()) + 1;
    const daysInEndMonth = 30 - daysInStartMonth;

    if (daysInStartMonth >= daysInEndMonth) {
      dominantMonthIndex = startMonth;
      dominantYear = startDate.getFullYear();
    } else {
      dominantMonthIndex = endMonth;
      dominantYear = endDate.getFullYear();
    }
  }

  return `${getMonthName(dominantMonthIndex)} ${dominantYear}`;
}

function getMonthName(index: number): string {
  const months = [
    'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
    'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'
  ];
  return months[index];
}