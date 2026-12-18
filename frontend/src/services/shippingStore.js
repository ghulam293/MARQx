import api from './api.js';

const SHIPPING_CFG_KEY = 'marq_shipping_config_v2';

export const DEFAULT_SHIPPING_CONFIG = {
  enabled: true,
  packagingWeightKg: 0.25,
  defaultItemWeightKg: 0.5,
  services: {
    STANDARD: { id: 'STANDARD', nameEn: 'Standard Delivery', nameAr: 'التوصيل القياسي', descEn: 'Regular delivery service. Charges calculated by location and weight.', descAr: 'خدمة التوصيل الاعتيادية حسب الموقع والوزن.', enabled: true },
    PRIORITY: { id: 'PRIORITY', nameEn: 'Priority Delivery', nameAr: 'التوصيل ذو الأولوية', descEn: 'Faster handling and delivery. Additional service fee applies.', descAr: 'تجهيز وتوصيل أسرع مع رسوم خدمة إضافية.', enabled: true },
    EXPRESS: { id: 'EXPRESS', nameEn: 'Express Delivery', nameAr: 'التوصيل السريع', descEn: 'Expedited delivery where available. Special delivery charges apply.', descAr: 'توصيل سريع للمناطق المدعومة برسوم خاصة.', enabled: true }
  },
  zones: [
    {
      id: 'zone-om',
      countryCode: 'OM',
      nameEn: 'Oman',
      currency: 'OMR',
      exchangeRateFromOMR: 1.0,
      isDomestic: true,
      courierProvider: 'MARQx Local / Aramex Oman',
      freeShippingThresholdLocal: 30.0,
      internationalFeeLocal: 0,
      customsFeeLocal: 0,
      otherCitiesBaseRateLocal: 2.5,
      enabled: true,
      surchargesLocal: { STANDARD: 0, PRIORITY: 1.0, EXPRESS: 2.5 },
      weightSlabs: [
        { minKg: 0, maxKg: 1, rateLocal: 0.3 },
        { minKg: 1, maxKg: 2, rateLocal: 0.6 },
        { minKg: 2, maxKg: 5, rateLocal: 1.2 },
        { minKg: 5, maxKg: 10, rateLocal: 2.2 },
        { minKg: 10, maxKg: 999, rateLocal: 4.0 }
      ],
      cityRates: [
        { city: 'Salalah', isSpecialLocal: true, baseRateLocal: 0.5, services: { STANDARD: true, PRIORITY: true, EXPRESS: true }, estimates: { STANDARD: '1–2 business days', PRIORITY: 'Same / Next day', EXPRESS: 'Same day' } },
        { city: 'Muscat', isSpecialLocal: false, baseRateLocal: 1.5, services: { STANDARD: true, PRIORITY: true, EXPRESS: true }, estimates: { STANDARD: '2–3 business days', PRIORITY: '1–2 business days', EXPRESS: 'Next day' } },
        { city: 'Sohar', isSpecialLocal: false, baseRateLocal: 1.8, services: { STANDARD: true, PRIORITY: true, EXPRESS: true }, estimates: { STANDARD: '2–4 business days', PRIORITY: '1–2 business days', EXPRESS: 'Next day' } },
        { city: 'Nizwa', isSpecialLocal: false, baseRateLocal: 1.8, services: { STANDARD: true, PRIORITY: true, EXPRESS: false }, estimates: { STANDARD: '2–4 business days', PRIORITY: '1–2 business days', EXPRESS: 'Unavailable' } }
      ],
      services: { STANDARD: true, PRIORITY: true, EXPRESS: true },
      estimates: { STANDARD: '2–4 business days', PRIORITY: '1–2 business days', EXPRESS: 'Same / Next day' }
    },
    {
      id: 'zone-sa',
      countryCode: 'SA',
      nameEn: 'Saudi Arabia',
      currency: 'SAR',
      exchangeRateFromOMR: 9.75,
      isDomestic: false,
      courierProvider: 'SMSA Express / DHL',
      freeShippingThresholdLocal: 350.0,
      internationalFeeLocal: 15.0,
      customsFeeLocal: 18.0,
      otherCitiesBaseRateLocal: 35.0,
      enabled: true,
      surchargesLocal: { STANDARD: 0, PRIORITY: 20.0, EXPRESS: 45.0 },
      weightSlabs: [
        { minKg: 0, maxKg: 1, rateLocal: 10.0 },
        { minKg: 1, maxKg: 2, rateLocal: 18.0 },
        { minKg: 2, maxKg: 5, rateLocal: 35.0 },
        { minKg: 5, maxKg: 10, rateLocal: 60.0 },
        { minKg: 10, maxKg: 999, rateLocal: 100.0 }
      ],
      cityRates: [
        { city: 'Riyadh', isSpecialLocal: false, baseRateLocal: 25.0, services: { STANDARD: true, PRIORITY: true, EXPRESS: true }, estimates: { STANDARD: '3–5 business days', PRIORITY: '2–3 business days', EXPRESS: '1–2 business days' } },
        { city: 'Jeddah', isSpecialLocal: false, baseRateLocal: 28.0, services: { STANDARD: true, PRIORITY: true, EXPRESS: true }, estimates: { STANDARD: '3–5 business days', PRIORITY: '2–3 business days', EXPRESS: '1–2 business days' } },
        { city: 'Dammam', isSpecialLocal: false, baseRateLocal: 25.0, services: { STANDARD: true, PRIORITY: true, EXPRESS: true }, estimates: { STANDARD: '3–5 business days', PRIORITY: '2–3 business days', EXPRESS: '1–2 business days' } }
      ],
      services: { STANDARD: true, PRIORITY: true, EXPRESS: true },
      estimates: { STANDARD: '3–5 business days', PRIORITY: '2–3 business days', EXPRESS: '1–2 business days' }
    },
    {
      id: 'zone-ae',
      countryCode: 'AE',
      nameEn: 'United Arab Emirates',
      currency: 'AED',
      exchangeRateFromOMR: 9.55,
      isDomestic: false,
      courierProvider: 'Aramex / DHL',
      freeShippingThresholdLocal: 300.0,
      internationalFeeLocal: 12.0,
      customsFeeLocal: 15.0,
      otherCitiesBaseRateLocal: 30.0,
      enabled: true,
      surchargesLocal: { STANDARD: 0, PRIORITY: 18.0, EXPRESS: 40.0 },
      weightSlabs: [
        { minKg: 0, maxKg: 1, rateLocal: 8.0 },
        { minKg: 1, maxKg: 2, rateLocal: 15.0 },
        { minKg: 2, maxKg: 5, rateLocal: 28.0 },
        { minKg: 5, maxKg: 10, rateLocal: 50.0 },
        { minKg: 10, maxKg: 999, rateLocal: 85.0 }
      ],
      cityRates: [
        { city: 'Dubai', isSpecialLocal: false, baseRateLocal: 20.0, services: { STANDARD: true, PRIORITY: true, EXPRESS: true }, estimates: { STANDARD: '2–4 business days', PRIORITY: '1–2 business days', EXPRESS: 'Next day' } },
        { city: 'Abu Dhabi', isSpecialLocal: false, baseRateLocal: 22.0, services: { STANDARD: true, PRIORITY: true, EXPRESS: true }, estimates: { STANDARD: '2–4 business days', PRIORITY: '1–2 business days', EXPRESS: 'Next day' } },
        { city: 'Sharjah', isSpecialLocal: false, baseRateLocal: 22.0, services: { STANDARD: true, PRIORITY: true, EXPRESS: false }, estimates: { STANDARD: '2–4 business days', PRIORITY: '1–2 business days', EXPRESS: 'Unavailable' } }
      ],
      services: { STANDARD: true, PRIORITY: true, EXPRESS: false },
      estimates: { STANDARD: '2–4 business days', PRIORITY: '1–2 business days', EXPRESS: 'Unavailable' }
    }
  ]
};

export function getLocalShippingConfig() {
  try {
    const saved = localStorage.getItem(SHIPPING_CFG_KEY);
    if (saved) return JSON.parse(saved);
  } catch (_) {}
  return DEFAULT_SHIPPING_CONFIG;
}

export function saveLocalShippingConfig(cfg) {
  try {
    localStorage.setItem(SHIPPING_CFG_KEY, JSON.stringify(cfg));
    window.dispatchEvent(new Event('marq-shipping-updated'));
  } catch (_) {}
}

export function calculateLocalShippingQuote({ items = [], countryCode = 'OM', city = '', subtotalOMR = 0 }) {
  const cfg = getLocalShippingConfig();
  const zone = cfg.zones.find((z) => z.countryCode === countryCode && z.enabled);
  if (!zone) {
    return { available: false, error: 'Selected location is outside our delivery coverage area.', totalWeightKg: 0, currency: 'OMR', options: [] };
  }

  const rate = zone.exchangeRateFromOMR || 1;
  const roundLocal = (val) => Number(val.toFixed(zone.currency === 'OMR' ? 3 : 2));
  const toOMR = (localVal) => Number((localVal / rate).toFixed(3));

  let itemsWeightKg = 0;
  for (const item of items) {
    if (item.shippingRequired === false) continue;
    const qty = Math.max(1, Number(item.quantity) || 1);
    const unitWeight = Number(item.weightKg) > 0 ? Number(item.weightKg) : cfg.defaultItemWeightKg;
    itemsWeightKg += unitWeight * qty;
  }

  const totalWeightKg = Number((itemsWeightKg + (cfg.packagingWeightKg || 0)).toFixed(2));
  const cityClean = (city || '').trim().toLowerCase();
  const cityConfig = zone.cityRates?.find((c) => c.city.toLowerCase() === cityClean) || null;
  const baseChargeLocal = cityConfig ? cityConfig.baseRateLocal : (zone.otherCitiesBaseRateLocal || 0);

  const slab = zone.weightSlabs?.find((s) => totalWeightKg >= s.minKg && totalWeightKg <= s.maxKg) ||
    zone.weightSlabs?.[zone.weightSlabs.length - 1];
  const weightChargeLocal = slab ? slab.rateLocal : 0;

  const subtotalLocal = Number(subtotalOMR) * rate;
  const qualifiesFree = zone.freeShippingThresholdLocal > 0 && subtotalLocal >= zone.freeShippingThresholdLocal;

  const internationalFeeLocal = zone.isDomestic ? 0 : (zone.internationalFeeLocal || 0);
  const customsFeeLocal = zone.isDomestic ? 0 : (zone.customsFeeLocal || 0);

  const options = ['STANDARD', 'PRIORITY', 'EXPRESS'].map((svcKey) => {
    const svc = cfg.services[svcKey];
    const citySupports = cityConfig ? cityConfig.services?.[svcKey] !== false : zone.services?.[svcKey] !== false;
    const available = Boolean(svc?.enabled && citySupports);
    const surchargeLocal = svcKey === 'STANDARD' ? 0 : (zone.surchargesLocal?.[svcKey] || 0);
    const effectiveBase = qualifiesFree ? 0 : baseChargeLocal;
    const effectiveWeight = qualifiesFree ? 0 : weightChargeLocal;
    const totalChargeLocal = available
      ? roundLocal(effectiveBase + effectiveWeight + surchargeLocal + internationalFeeLocal + customsFeeLocal)
      : 0;

    return {
      id: svcKey,
      nameEn: svc.nameEn,
      nameAr: svc.nameAr,
      descEn: svc.descEn,
      descAr: svc.descAr,
      available,
      currency: zone.currency,
      isSpecialLocal: Boolean(cityConfig?.isSpecialLocal),
      baseChargeLocal: roundLocal(effectiveBase),
      weightChargeLocal: roundLocal(effectiveWeight),
      surchargeLocal: roundLocal(surchargeLocal),
      internationalFeeLocal: roundLocal(internationalFeeLocal),
      customsFeeLocal: roundLocal(customsFeeLocal),
      totalChargeLocal,
      baseChargeOMR: toOMR(effectiveBase + effectiveWeight + internationalFeeLocal + customsFeeLocal),
      surchargeOMR: toOMR(surchargeLocal),
      totalChargeOMR: toOMR(totalChargeLocal),
      estimate: available ? (cityConfig?.estimates?.[svcKey] || zone.estimates?.[svcKey] || '') : 'Unavailable for this location'
    };
  });

  return {
    available: true,
    totalWeightKg,
    qualifiesFree,
    currency: zone.currency,
    zone: zone.nameEn,
    cityMatched: cityConfig ? cityConfig.city : (city || 'Other'),
    isSpecialLocal: Boolean(cityConfig?.isSpecialLocal),
    courierProvider: zone.courierProvider,
    options
  };
}

export async function fetchShippingQuote(payload) {
  try {
    const { data } = await api.post('/shipping/quote', payload);
    if (data?.success && data.quote) return data.quote;
  } catch (_) {}
  return calculateLocalShippingQuote(payload);
}
