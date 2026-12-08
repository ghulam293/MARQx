// GCC 6-Country Configuration (Saudi Arabia, Oman, UAE, Qatar, Bahrain, Kuwait)
// Note: Tax/VAT rates are configurable defaults and should be verified with a qualified tax advisor.

export const GCC_COUNTRIES = [
  {
    code: 'SA',
    nameEn: 'Saudi Arabia',
    nameAr: 'المملكة العربية السعودية',
    currency: 'SAR',
    decimals: 2,
    rateFromOMR: 9.75,
    vatRate: 0.15,
    shippingFeeOMR: 2.500,
    freeShippingThresholdOMR: 30.000,
    phoneCode: '+966',
    phonePlaceholder: '+966 5X XXX XXXX',
    cityPlaceholderEn: 'Riyadh, Jeddah, Dammam...',
    cityPlaceholderAr: 'الرياض، جدة، الدمام...',
    timezone: 'Asia/Riyadh',
    paymentMethods: ['mada', 'Visa', 'Mastercard', 'Apple Pay', 'STC Pay', 'COD']
  },
  {
    code: 'OM',
    nameEn: 'Oman',
    nameAr: 'سلطنة عُمان',
    currency: 'OMR',
    decimals: 3,
    rateFromOMR: 1,
    vatRate: 0.05,
    shippingFeeOMR: 1.500,
    freeShippingThresholdOMR: 25.000,
    phoneCode: '+968',
    phonePlaceholder: '+968 9X XXX XXX',
    cityPlaceholderEn: 'Muscat, Salalah, Sohar...',
    cityPlaceholderAr: 'مسقط، صلالة، صحار...',
    timezone: 'Asia/Muscat',
    paymentMethods: ['OmanNet', 'Visa', 'Mastercard', 'COD']
  },
  {
    code: 'AE',
    nameEn: 'United Arab Emirates',
    nameAr: 'الإمارات العربية المتحدة',
    currency: 'AED',
    decimals: 2,
    rateFromOMR: 9.54,
    vatRate: 0.05,
    shippingFeeOMR: 2.000,
    freeShippingThresholdOMR: 30.000,
    phoneCode: '+971',
    phonePlaceholder: '+971 5X XXX XXXX',
    cityPlaceholderEn: 'Dubai, Abu Dhabi, Sharjah...',
    cityPlaceholderAr: 'دبي، أبوظبي، الشارقة...',
    timezone: 'Asia/Dubai',
    paymentMethods: ['Visa', 'Mastercard', 'Apple Pay', 'COD']
  },
  {
    code: 'QA',
    nameEn: 'Qatar',
    nameAr: 'دولة قطر',
    currency: 'QAR',
    decimals: 2,
    rateFromOMR: 9.46,
    vatRate: 0.00,
    shippingFeeOMR: 2.500,
    freeShippingThresholdOMR: 30.000,
    phoneCode: '+974',
    phonePlaceholder: '+974 XXXX XXXX',
    cityPlaceholderEn: 'Doha, Al Wakrah, Al Khor...',
    cityPlaceholderAr: 'الدوحة، الوكرة، الخور...',
    timezone: 'Asia/Qatar',
    paymentMethods: ['NAPS', 'Visa', 'Mastercard', 'COD']
  },
  {
    code: 'BH',
    nameEn: 'Bahrain',
    nameAr: 'مملكة البحرين',
    currency: 'BHD',
    decimals: 3,
    rateFromOMR: 0.98,
    vatRate: 0.10,
    shippingFeeOMR: 2.200,
    freeShippingThresholdOMR: 30.000,
    phoneCode: '+973',
    phonePlaceholder: '+973 XXXX XXXX',
    cityPlaceholderEn: 'Manama, Riffa, Muharraq...',
    cityPlaceholderAr: 'المنامة، الرفاع، المحرق...',
    timezone: 'Asia/Bahrain',
    paymentMethods: ['Benefit', 'BenefitPay', 'Visa', 'Mastercard', 'COD']
  },
  {
    code: 'KW',
    nameEn: 'Kuwait',
    nameAr: 'دولة الكويت',
    currency: 'KWD',
    decimals: 3,
    rateFromOMR: 0.80,
    vatRate: 0.00,
    shippingFeeOMR: 2.500,
    freeShippingThresholdOMR: 30.000,
    phoneCode: '+965',
    phonePlaceholder: '+965 XXXX XXXX',
    cityPlaceholderEn: 'Kuwait City, Hawalli, Salmiya...',
    cityPlaceholderAr: 'مدينة الكويت، حولي، السالمية...',
    timezone: 'Asia/Kuwait',
    paymentMethods: ['KNET', 'Visa', 'Mastercard', 'COD']
  }
];

const GCC_STORAGE_KEY = 'marq_gcc_country';

export function getSelectedGccCode() {
  try {
    const saved = localStorage.getItem(GCC_STORAGE_KEY);
    if (saved && GCC_COUNTRIES.some((c) => c.code === saved)) return saved;
  } catch (_) {}
  return 'SA'; // Default standard currency: SAR (Saudi Arabia)
}

export function setSelectedGccCode(code) {
  try {
    localStorage.setItem(GCC_STORAGE_KEY, code);
    window.dispatchEvent(new CustomEvent('marq-currency-updated', { detail: code }));
  } catch (_) {}
}

export function getGccCountry(code = 'SA') {
  return GCC_COUNTRIES.find((c) => c.code === code) || GCC_COUNTRIES[0];
}

export function formatGccPrice(amountInOMR, countryCode = getSelectedGccCode()) {
  const c = getGccCountry(countryCode);
  const converted = (Number(amountInOMR) || 0) * c.rateFromOMR;
  return `${c.currency} ${converted.toFixed(c.decimals)}`;
}
