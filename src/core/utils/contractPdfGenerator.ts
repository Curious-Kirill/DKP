import { generatePDF } from 'react-native-html-to-pdf';
import RNFS from 'react-native-fs';
import { Platform } from 'react-native';

export interface ContractPdfData {
  city: string;
  date: Date;
  seller: {
    name: string;
    birthdate: string;
    passportSeries: string;
    passportNumber: string;
    passportIssuer: string;
    passportIssueDate: string;
    address: string;
  };
  buyer: {
    name: string;
    birthdate: string;
    passportSeries: string;
    passportNumber: string;
    passportIssuer: string;
    passportIssueDate: string;
    address: string;
  };
  car: {
    brand: string;
    model: string;
    vin: string;
    plates: string;
    type: string;
    year: string;
    bodyNumber: string;
    color: string;
    engineModel: string;
    engineNumber: string;
    chassisNumber: string;
  };
  pts: {
    series: string;
    number: string;
  };
  sts: {
    series: string;
    number: string;
  };
  price: number;
}

const UNITS = ['', 'один', 'два', 'три', 'четыре', 'пять', 'шесть', 'семь', 'восемь', 'девять'];
const TEENS = ['десять', 'одиннадцать', 'двенадцать', 'тринадцать', 'четырнадцать', 'пятнадцать', 'шестнадцать', 'семнадцать', 'восемнадцать', 'девятнадцать'];
const TENS = ['', '', 'двадцать', 'тридцать', 'сорок', 'пятьдесят', 'шестьдесят', 'семьдесят', 'восемьдесят', 'девяносто'];
const HUNDREDS = ['', 'сто', 'двести', 'триста', 'четыреста', 'пятьсот', 'шестьсот', 'семьсот', 'восемьсот', 'девятьсот'];

const THOUSANDS_FORMS = ['тысяча', 'тысячи', 'тысяч'];
const MILLIONS_FORMS = ['миллион', 'миллиона', 'миллионов'];
const BILLIONS_FORMS = ['миллиард', 'миллиарда', 'миллиардов'];

const getForm = (n: number, forms: string[]): string => {
  const n100 = n % 100;
  const n10 = n % 10;
  if (n100 >= 11 && n100 <= 19) return forms[2];
  if (n10 === 1) return forms[0];
  if (n10 >= 2 && n10 <= 4) return forms[1];
  return forms[2];
};

const convertHundreds = (n: number, feminine: boolean = false): string => {
  const parts: string[] = [];

  if (n >= 100) {
    parts.push(HUNDREDS[Math.floor(n / 100)]);
    n %= 100;
  }

  if (n >= 10 && n <= 19) {
    parts.push(TEENS[n - 10]);
    return parts.join(' ');
  }

  if (n >= 20) {
    parts.push(TENS[Math.floor(n / 10)]);
    n %= 10;
  }

  if (n > 0) {
    if (feminine && n === 1) {
      parts.push('одна');
    } else if (feminine && n === 2) {
      parts.push('две');
    } else {
      parts.push(UNITS[n]);
    }
  }

  return parts.join(' ');
};

export const numberToWords = (num: number): string => {
  if (num === 0) return 'ноль';

  const parts: string[] = [];

  if (num >= 1000000000) {
    const billions = Math.floor(num / 1000000000);
    parts.push(convertHundreds(billions) + ' ' + getForm(billions, BILLIONS_FORMS));
    num %= 1000000000;
  }

  if (num >= 1000000) {
    const millions = Math.floor(num / 1000000);
    parts.push(convertHundreds(millions) + ' ' + getForm(millions, MILLIONS_FORMS));
    num %= 1000000;
  }

  if (num >= 1000) {
    const thousands = Math.floor(num / 1000);
    parts.push(convertHundreds(thousands, true) + ' ' + getForm(thousands, THOUSANDS_FORMS));
    num %= 1000;
  }

  if (num > 0) {
    parts.push(convertHundreds(num));
  }

  const result = parts.join(' ').replace(/\s+/g, ' ').trim();
  return result.charAt(0).toUpperCase() + result.slice(1);
};

const formatDate = (date: Date): { day: string; month: string; year: string } => {
  const months = [
    'января', 'февраля', 'марта', 'апреля', 'мая', 'июня',
    'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'
  ];

  return {
    day: String(date.getDate()).padStart(2, '0'),
    month: months[date.getMonth()],
    year: String(date.getFullYear()),
  };
};

const parseDateString = (dateStr: string): { day: string; month: string; year: string } | null => {
  if (!dateStr) return null;

  const months = [
    'января', 'февраля', 'марта', 'апреля', 'мая', 'июня',
    'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'
  ];

  let parts: string[] = [];
  if (dateStr.includes('.')) {
    parts = dateStr.split('.');
  } else if (dateStr.includes('-')) {
    parts = dateStr.split('-').reverse();
  }

  if (parts.length === 3) {
    const day = parts[0].padStart(2, '0');
    const monthIndex = parseInt(parts[1], 10) - 1;
    const year = parts[2].length === 2 ? '20' + parts[2] : parts[2];

    return {
      day,
      month: months[monthIndex] || parts[1],
      year,
    };
  }

  return null;
};

const generateContractHtml = (data: ContractPdfData): string => {
  const contractDate = formatDate(data.date);
  const sellerPassportDate = parseDateString(data.seller.passportIssueDate);
  const buyerPassportDate = parseDateString(data.buyer.passportIssueDate);
  const priceInWords = numberToWords(data.price);

  const hasValue = (value: any): boolean => {
    return value !== null && value !== undefined && value !== '';
  };

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    @page {
      margin: 15mm;
      size: A4;
    }
    body {
      font-family: 'Times New Roman', Times, serif;
      font-size: 11pt;
      line-height: 1.4;
      color: #000;
    }
    h1 {
      font-size: 18pt;
      font-weight: bold;
      text-align: left;
      margin: 0 0 20px 0;
    }
    .header-row {
      display: flex;
      justify-content: space-between;
      margin-bottom: 20px;
    }
    .header-item {
      display: flex;
      align-items: baseline;
    }
    .header-label {
      margin-right: 5px;
    }
    .underline {
      border-bottom: 1px solid #000;
      min-width: 100px;
      display: inline-block;
      padding: 0 5px;
    }
    .section-title {
      font-weight: bold;
      margin: 15px 0 5px 0;
    }
    .person-block {
      margin-bottom: 10px;
    }
    h2 {
      font-size: 14pt;
      font-weight: bold;
      margin: 25px 0 10px 0;
    }
    .item-row {
      margin: 5px 0;
    }
    .item-label {
      display: inline;
    }
    .item-value {
      border-bottom: 1px solid #000;
      display: inline-block;
      min-width: 150px;
      padding: 0 5px;
    }
    .two-col {
      display: flex;
      justify-content: space-between;
    }
    .two-col > div {
      width: 48%;
    }
    .price-row {
      margin: 10px 0;
    }
    .price-words {
      font-size: 10pt;
    }
    .signature-section {
      margin-top: 30px;
    }
    .signature-row {
      display: flex;
      justify-content: space-between;
      margin: 20px 0;
    }
    .signature-block {
      width: 45%;
    }
    .signature-line {
      display: flex;
      align-items: center;
    }
    .signature-label {
      margin-right: 10px;
    }
    .signature-field {
      border-bottom: 1px solid #000;
      flex: 1;
      min-height: 20px;
    }
    .docs-list {
      margin: 10px 0;
    }
    .doc-item {
      margin: 5px 0;
      display: flex;
      align-items: baseline;
    }
    .doc-dash {
      margin-right: 5px;
    }
    p {
      margin: 8px 0;
      text-align: justify;
    }
    .page-break {
      page-break-before: always;
    }
    .money-received {
      margin: 30px 0 15px 0;
    }
    .ts-received {
      margin: 15px 0;
    }
  </style>
</head>
<body>
  <h1>Договор купли-продажи<br>транспортного средства</h1>

  <div class="header-row">
    <div class="header-item">
      <span class="header-label">Место составления</span>
      <span class="underline">${data.city || ''}</span>
    </div>
    <div class="header-item">
      <span class="header-label">Дата составления «</span>
      <span class="underline" style="min-width: 30px;">${contractDate.day}</span>
      <span>»</span>
      <span class="underline">${contractDate.month}</span>
      <span class="underline">${contractDate.year}</span>
      <span>г.</span>
    </div>
  </div>

  <div class="person-block">
    <div class="section-title">Продавец</div>
    <div>ФИО <span class="underline" style="min-width: 300px;">${data.seller.name || ''}</span></div>
    <div class="two-col" style="margin-top: 5px;">
      <div>Дата рождения <span class="underline">${data.seller.birthdate || ''}</span></div>
      <div>Паспорт: серия <span class="underline">${data.seller.passportSeries || ''}</span> № <span class="underline">${data.seller.passportNumber || ''}</span></div>
    </div>
    <div>выдан <span class="underline" style="min-width: 400px;">${data.seller.passportIssuer || ''}</span></div>
    <div>дата выдачи: «<span class="underline" style="min-width: 30px;">${sellerPassportDate?.day || ''}</span>» <span class="underline">${sellerPassportDate?.month || ''}</span> <span class="underline">${sellerPassportDate?.year || ''}</span> г. , зарегистрированный по адресу: <span class="underline">${data.seller.address || ''}</span></div>
  </div>

  <div class="person-block">
    <div class="section-title">Покупатель</div>
    <div>ФИО <span class="underline" style="min-width: 300px;">${data.buyer.name || ''}</span></div>
    <div class="two-col" style="margin-top: 5px;">
      <div>Дата рождения <span class="underline">${data.buyer.birthdate || ''}</span></div>
      <div>Паспорт: серия <span class="underline">${data.buyer.passportSeries || ''}</span> № <span class="underline">${data.buyer.passportNumber || ''}</span></div>
    </div>
    <div>выдан <span class="underline" style="min-width: 400px;">${data.buyer.passportIssuer || ''}</span></div>
    <div>дата выдачи: «<span class="underline" style="min-width: 30px;">${buyerPassportDate?.day || ''}</span>» <span class="underline">${buyerPassportDate?.month || ''}</span> <span class="underline">${buyerPassportDate?.year || ''}</span> г. , зарегистрированный по адресу: <span class="underline">${data.buyer.address || ''}</span></div>
  </div>

  <p>совместно в дальнейшем именуемые «Стороны», заключили настоящий договор (далее — Договор) о нижеследующем:</p>

  <h2>1.Предмет Договора. Общие положения</h2>

  <p>1.1. Продавец обязуется передать в собственность Покупателя, а Покупатель обязуется принять и оплатить транспортное средство (далее — ТС):</p>

  <div class="item-row">марка и модель ТС <span class="underline" style="min-width: 300px;">${data.car.brand} ${data.car.model}</span></div>
  ${hasValue(data.car.vin) ? `<div class="item-row">идентификационный номер (VIN) <span class="underline" style="min-width: 300px;">${data.car.vin}</span></div>` : ''}
  ${hasValue(data.car.plates) ? `<div class="item-row">государственный регистрационный знак <span class="underline" style="min-width: 200px;">${data.car.plates}</span></div>` : ''}
  ${hasValue(data.car.type) || hasValue(data.car.year) ? `<div class="two-col">
    ${hasValue(data.car.type) ? `<div class="item-row">тип ТС <span class="underline">${data.car.type}</span></div>` : '<div></div>'}
    ${hasValue(data.car.year) ? `<div class="item-row">год выпуска <span class="underline">${data.car.year}</span></div>` : '<div></div>'}
  </div>` : ''}
  ${hasValue(data.car.bodyNumber) || hasValue(data.car.color) ? `<div class="two-col">
    ${hasValue(data.car.bodyNumber) ? `<div class="item-row">номер кузова <span class="underline">${data.car.bodyNumber}</span></div>` : '<div></div>'}
    ${hasValue(data.car.color) ? `<div class="item-row">цвет кузова <span class="underline">${data.car.color}</span></div>` : '<div></div>'}
  </div>` : ''}
  ${hasValue(data.car.engineModel) || hasValue(data.car.engineNumber) ? `<div class="two-col">
    ${hasValue(data.car.engineModel) ? `<div class="item-row">модель двигателя <span class="underline">${data.car.engineModel}</span></div>` : '<div></div>'}
    ${hasValue(data.car.engineNumber) ? `<div class="item-row">№ двигателя <span class="underline">${data.car.engineNumber}</span></div>` : '<div></div>'}
  </div>` : ''}
  ${hasValue(data.car.chassisNumber) ? `<div class="item-row">номер шасси или рамы <span class="underline" style="min-width: 300px;">${data.car.chassisNumber}</span></div>` : ''}

  <h2>2.Стоимость и порядок оплаты</h2>

  <p>2.1. Продавец обязуется передать в собственность Покупателя, а Покупатель обязуется принять и оплатить ТС.</p>

  <div class="price-row">
    Стоимость ТС составляет <span class="underline">${data.price.toLocaleString('ru-RU')}</span>
  </div>
  <div class="price-row price-words">
    (<span class="underline" style="min-width: 400px;">${priceInWords}</span>) руб.
  </div>

  <p>2.2. Покупатель оплачивает ТС путём 100% предоплаты наличным или безналичным расчётом, при этом стороны фиксируют факт передачи ТС и получения платежа своими подписями.</p>

  <div class="page-break"></div>

  <h2>3.Срок и условия передачи ТС</h2>

  <p>3.1. Продавец передаёт Покупателю соответствующее условиям Договора ТС со всеми принадлежностями</p>
  <div class="item-row">по адресу: <span class="underline" style="min-width: 400px;"></span></div>
  <p>в момент исполнения Покупателем обязанности по оплате.</p>

  <p>3.2. Одновременно с передачей ТС Продавец передаёт Покупателю следующие документы на ТС:</p>

  <div class="docs-list">
    ${(hasValue(data.pts.series) || hasValue(data.pts.number)) ? `
    <div class="doc-item">
      <span class="doc-dash">—</span>
      <span>паспорт ТС: серия <span class="underline">${data.pts.series || ''}</span> № <span class="underline">${data.pts.number || ''}</span></span>
    </div>
    <div style="margin-left: 15px;">с подписью Продавца в графе «Подпись прежнего собственника»</div>
    ` : ''}

    ${(hasValue(data.sts.series) || hasValue(data.sts.number)) ? `
    <div class="doc-item">
      <span class="doc-dash">—</span>
      <span>свидетельство о регистрации ТС: серия <span class="underline">${data.sts.series || ''}</span> № <span class="underline">${data.sts.number || ''}</span></span>
    </div>
    ` : ''}

    <div class="doc-item">
      <span class="doc-dash">—</span>
      <span>гарантийную (сервисную) книжку</span>
    </div>
    <div class="doc-item">
      <span class="doc-dash">—</span>
      <span>инструкцию (руководство) по эксплуатации ТС</span>
    </div>
    <div class="doc-item">
      <span class="doc-dash">—</span>
      <span>гарантийные талоны и инструкции по эксплуатации на дополнительно установленное оборудование.</span>
    </div>
  </div>

  <p>3.3. Одновременно с передачей ТС Продавец передаёт Покупателю следующие инструменты и принадлежности:</p>
  <div class="item-row">
    <span class="doc-dash">—</span>
    оригинальные ключи в количестве <span class="underline" style="min-width: 50px;"></span> шт. Иное: <span class="underline" style="min-width: 150px;"></span>
  </div>

  <p>3.4. Продавец гарантирует Покупателю, что ТС не находится в розыске, в споре или под арестом, не является предметом залога, не обременено иными правами третьих лиц, ограничения в пользовании или на совершение регистрационных действий с ТС отсутствуют. Продавец гарантирует, что в случае, если ТС было приобретено в браке, его супруг(а) не возражает против отчуждения ТС на условиях, предусмотренных Договором. В случае, если гарантии и заверения, предусмотренные настоящим пунктом, недостоверны, Покупатель вправе требовать с Продавца возврата стоимости ТС в полном объёме.</p>

  <p>3.5. Право собственности на ТС, а также риск его случайной гибели и случайного повреждения переходит к Покупателю в момент передачи ТС.</p>

  <p>3.6. Покупатель обязан в течение 10 (десяти) суток после подписания Договора изменить регистрационные данные о собственнике ТС.</p>

  <p>3.7. Настоящий Договор вступает в силу с момента подписания и составлен в трёх экземплярах, имеющих равную юридическую силу. Договор действует до полного исполнения сторонами принятых на себя обязательств.</p>

  <h2>Подписи Сторон</h2>

  <div class="signature-row">
    <div class="signature-block">
      <div class="signature-line">
        <span class="signature-label">Продавец</span>
        <span class="signature-field"></span>
        <span>/</span>
        <span class="signature-field"></span>
      </div>
    </div>
    <div class="signature-block">
      <div class="signature-line">
        <span class="signature-label">Покупатель</span>
        <span class="signature-field"></span>
        <span>/</span>
        <span class="signature-field"></span>
      </div>
    </div>
  </div>

  <div class="money-received">
    <div>Денежные средства в размере <span class="underline" style="min-width: 300px;"></span> руб. получил.</div>
    <div class="signature-row" style="margin-top: 10px;">
      <div class="signature-block">
        <div class="signature-line">
          <span class="signature-label">Продавец</span>
          <span class="signature-field"></span>
          <span>/</span>
          <span class="signature-field"></span>
        </div>
      </div>
    </div>
  </div>

  <div class="ts-received">
    <div>ТС получил.</div>
    <div class="signature-row" style="margin-top: 10px;">
      <div class="signature-block">
        <div class="signature-line">
          <span class="signature-label">Покупатель</span>
          <span class="signature-field"></span>
          <span>/</span>
          <span class="signature-field"></span>
        </div>
      </div>
    </div>
  </div>

</body>
</html>
`;
};

export interface GeneratePdfResult {
  filePath: string;
  base64?: string;
}

export const generateContractPdf = async (data: ContractPdfData): Promise<GeneratePdfResult> => {
  const html = generateContractHtml(data);

  const sanitize = (str: string): string => {
    return str
      .trim()
      .replace(/\s+/g, '_')
      .replace(/[^a-zA-Z0-9а-яА-Я_-]/g, '')
      .toLowerCase();
  };

  const formatDateForFilename = (): string => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const model = sanitize(data.car.model || 'unknown');
  const dateStr = formatDateForFilename();
  const fileName = `dkp_${model}_${dateStr}.pdf`;

  let targetPath: string;

  if (Platform.OS === 'android') {
    targetPath = `${RNFS.DownloadDirectoryPath}/${fileName}`;
  } else {
    targetPath = `${RNFS.DocumentDirectoryPath}/${fileName}`;
  }

  const options = {
    html,
    fileName: fileName.replace('.pdf', ''),
    directory: Platform.OS === 'android' ? undefined : 'Documents',
    base64: false,
  };

  try {
    const file = await generatePDF(options);
    console.log('PDF generation result:', JSON.stringify(file));

    if (!file.filePath) {
      throw new Error('PDF generation failed: no file path returned');
    }

    if (Platform.OS === 'android') {
      await RNFS.moveFile(file.filePath, targetPath);
      console.log('PDF moved to Downloads folder:', targetPath);

      await RNFS.scanFile(targetPath);

      return {
        filePath: targetPath,
        base64: file.base64,
      };
    }

    return {
      filePath: file.filePath,
      base64: file.base64,
    };
  } catch (error) {
    console.log('PDF generation error:', error);
    throw error;
  }
};

export const prepareContractData = (formData: {
  seller: {
    name: string;
    phone: string;
    passport: string;
    birthdate: string;
    passportIssuer: string;
    passportIssueDate: string;
    country: string;
    index: string;
    region: string;
    address: string;
  };
  buyer: {
    name: string;
    phone: string;
    passport: string;
    birthdate: string;
    passportIssuer: string;
    passportIssueDate: string;
    country: string;
    index: string;
    region: string;
    address: string;
  };
  car: {
    brand: string;
    model: string;
    year: string;
    color: string;
    vin: string;
    number: string;
    pts: string;
    sts: string;
  };
  contract: {
    price: string;
    city: string;
  };
}): ContractPdfData => {
  const parsePassport = (passport: string): { series: string; number: string } => {
    const digits = passport.replace(/\D/g, '');
    return {
      series: digits.slice(0, 4),
      number: digits.slice(4, 10),
    };
  };

  const sellerPassport = parsePassport(formData.seller.passport);
  const buyerPassport = parsePassport(formData.buyer.passport);

  const buildAddress = (data: { country: string; index: string; region: string; address: string }): string => {
    const parts = [data.index, data.country, data.region, data.address].filter(Boolean);
    return parts.join(', ');
  };

  const parsePtsOrSts = (value: string): { series: string; number: string } => {
    if (!value) return { series: '', number: '' };

    const cleaned = value.replace(/\s+/g, '').trim();

    const match = cleaned.match(/^(\d{2}[A-ZА-Я]{2})(\d{6})$/i);
    if (match) {
      return {
        series: match[1],
        number: match[2],
      };
    }

    const withSpaces = value.trim();
    const parts = withSpaces.split(/\s+/);
    if (parts.length >= 2) {
      return {
        series: parts.slice(0, -1).join(' '),
        number: parts[parts.length - 1],
      };
    }

    return { series: '', number: cleaned };
  };

  const pts = parsePtsOrSts(formData.car.pts);
  const sts = parsePtsOrSts(formData.car.sts);

  return {
    city: formData.contract.city,
    date: new Date(),
    seller: {
      name: formData.seller.name,
      birthdate: formData.seller.birthdate,
      passportSeries: sellerPassport.series,
      passportNumber: sellerPassport.number,
      passportIssuer: formData.seller.passportIssuer,
      passportIssueDate: formData.seller.passportIssueDate,
      address: buildAddress(formData.seller),
    },
    buyer: {
      name: formData.buyer.name,
      birthdate: formData.buyer.birthdate,
      passportSeries: buyerPassport.series,
      passportNumber: buyerPassport.number,
      passportIssuer: formData.buyer.passportIssuer,
      passportIssueDate: formData.buyer.passportIssueDate,
      address: buildAddress(formData.buyer),
    },
    car: {
      brand: formData.car.brand,
      model: formData.car.model,
      vin: formData.car.vin,
      plates: formData.car.number,
      type: '',
      year: formData.car.year,
      bodyNumber: '',
      color: formData.car.color,
      engineModel: '',
      engineNumber: '',
      chassisNumber: '',
    },
    pts: {
      series: pts.series,
      number: pts.number,
    },
    sts: {
      series: sts.series,
      number: sts.number,
    },
    price: parseInt(formData.contract.price.replace(/\D/g, ''), 10) || 0,
  };
};
