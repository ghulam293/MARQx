// Centralized Server-Side Multi-Country Dynamic Delivery & Shipping Pricing Engine

const DEFAULT_SHIPPING_CONFIG = {
  enabled: true,
  defaultService: 'STANDARD',
  baseCurrency: 'OMR',
  weightUnit: 'kg',
  packagingWeightKg: 0.25,
  defaultItemWeightKg: 0.5,
  enableDimensionalWeight: false,
  dimensionalDivisor: 5000,
  services: {
    STANDARD: {
      id: 'STANDARD',
      nameEn: 'Standard Delivery',
      nameAr: 'التوصيل القياسي',
      descEn: 'Regular delivery service. Charges calculated by location and weight.',
      descAr: 'خدمة التوصيل الاعتيادية حسب الموقع والوزن.',
      enabled: true
    },
    PRIORITY: {
      id: 'PRIORITY',
      nameEn: 'Priority Delivery',
      nameAr: 'التوصيل ذو الأولوية',
      descEn: 'Faster handling and delivery. Additional service fee applies.',
      descAr: 'تجهيز وتوصيل أسرع مع رسوم خدمة إضافية.',
      enabled: true
    },
    EXPRESS: {
      id: 'EXPRESS',
      nameEn: 'Express Delivery',
      nameAr: 'التوصيل السريع',
      descEn: 'Expedited delivery where available. Special delivery charges apply.',
      descAr: 'توصيل سريع للمناطق المدعومة برسوم خاصة.',
      enabled: true
    }
  },
  zones: [
    {
      id: 'zone-om',
      countryCode: 'OM',
      nameEn: 'Oman',
      nameAr: 'عُمان',
      currency: 'OMR',
      exchangeRateFromOMR: 1.0,
      isDomestic: true,
      courierProvider: 'MARQx Local / Aramex Oman',
      freeShippingThresholdLocal: 30.0,
      internationalFeeLocal: 0,
      customsFeeLocal: 0,
      otherCitiesBaseRateLocal: 2.5,
      maxWeightKg: 50,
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
        {
          city: 'Salalah',
          isSpecialLocal: true,
          baseRateLocal: 0.5,
          services: { STANDARD: true, PRIORITY: true, EXPRESS: true },
          estimates: { STANDARD: '1–2 business days', PRIORITY: 'Same / Next day', EXPRESS: 'Same day' }
        },
        {
          city: 'Muscat',
          isSpecialLocal: false,
          baseRateLocal: 1.5,
          services: { STANDARD: true, PRIORITY: true, EXPRESS: true },
          estimates: { STANDARD: '2–3 business days', PRIORITY: '1–2 business days', EXPRESS: 'Next day' }
        },
        {
          city: 'Sohar',
          isSpecialLocal: false,
          baseRateLocal: 1.8,
          services: { STANDARD: true, PRIORITY: true, EXPRESS: true },
          estimates: { STANDARD: '2–4 business days', PRIORITY: '1–2 business days', EXPRESS: 'Next day' }
        },
        {
          city: 'Nizwa',
          isSpecialLocal: false,
          baseRateLocal: 1.8,
          services: { STANDARD: true, PRIORITY: true, EXPRESS: false },
          estimates: { STANDARD: '2–4 business days', PRIORITY: '1–2 business days', EXPRESS: 'Unavailable' }
        }
      ],
      services: { STANDARD: true, PRIORITY: true, EXPRESS: true },
      estimates: { STANDARD: '2–4 business days', PRIORITY: '1–2 business days', EXPRESS: 'Same / Next day' }
    },
    {
      id: 'zone-sa',
      countryCode: 'SA',
      nameEn: 'Saudi Arabia',
      nameAr: 'المملكة العربية السعودية',
      currency: 'SAR',
      exchangeRateFromOMR: 9.75,
      isDomestic: false,
      courierProvider: 'SMSA Express / DHL',
      freeShippingThresholdLocal: 350.0,
      internationalFeeLocal: 15.0,
      customsFeeLocal: 18.0,
      otherCitiesBaseRateLocal: 35.0,
      maxWeightKg: 50,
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
        {
          city: 'Riyadh',
          isSpecialLocal: false,
          baseRateLocal: 25.0,
          services: { STANDARD: true, PRIORITY: true, EXPRESS: true },
          estimates: { STANDARD: '3–5 business days', PRIORITY: '2–3 business days', EXPRESS: '1–2 business days' }
        },
        {
          city: 'Jeddah',
          isSpecialLocal: false,
          baseRateLocal: 28.0,
          services: { STANDARD: true, PRIORITY: true, EXPRESS: true },
          estimates: { STANDARD: '3–5 business days', PRIORITY: '2–3 business days', EXPRESS: '1–2 business days' }
        },
        {
          city: 'Dammam',
          isSpecialLocal: false,
          baseRateLocal: 25.0,
          services: { STANDARD: true, PRIORITY: true, EXPRESS: true },
          estimates: { STANDARD: '3–5 business days', PRIORITY: '2–3 business days', EXPRESS: '1–2 business days' }
        }
      ],
      services: { STANDARD: true, PRIORITY: true, EXPRESS: true },
      estimates: { STANDARD: '3–5 business days', PRIORITY: '2–3 business days', EXPRESS: '1–2 business days' }
    },
    {
      id: 'zone-ae',
      countryCode: 'AE',
      nameEn: 'United Arab Emirates',
      nameAr: 'الإمارات العربية المتحدة',
      currency: 'AED',
      exchangeRateFromOMR: 9.55,
      isDomestic: false,
      courierProvider: 'Aramex / DHL',
      freeShippingThresholdLocal: 300.0,
      internationalFeeLocal: 12.0,
      customsFeeLocal: 15.0,
      otherCitiesBaseRateLocal: 30.0,
      maxWeightKg: 50,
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
        {
          city: 'Dubai',
          isSpecialLocal: false,
          baseRateLocal: 20.0,
          services: { STANDARD: true, PRIORITY: true, EXPRESS: true },
          estimates: { STANDARD: '2–4 business days', PRIORITY: '1–2 business days', EXPRESS: 'Next day' }
        },
        {
          city: 'Abu Dhabi',
          isSpecialLocal: false,
          baseRateLocal: 22.0,
          services: { STANDARD: true, PRIORITY: true, EXPRESS: true },
          estimates: { STANDARD: '2–4 business days', PRIORITY: '1–2 business days', EXPRESS: 'Next day' }
        },
        {
          city: 'Sharjah',
          isSpecialLocal: false,
          baseRateLocal: 22.0,
          services: { STANDARD: true, PRIORITY: true, EXPRESS: false },
          estimates: { STANDARD: '2–4 business days', PRIORITY: '1–2 business days', EXPRESS: 'Unavailable' }
        }
      ],
      services: { STANDARD: true, PRIORITY: true, EXPRESS: false },
      estimates: { STANDARD: '2–4 business days', PRIORITY: '1–2 business days', EXPRESS: 'Unavailable' }
    }
  ],
  couriers: [
    { id: 'aramex', name: 'Aramex', trackingUrlTemplate: 'https://www.aramex.com/track/results?ShipmentNumber={TRACKING}', enabled: true },
    { id: 'dhl', name: 'DHL Express', trackingUrlTemplate: 'https://www.dhl.com/en/express/tracking.html?AWB={TRACKING}', enabled: true },
    { id: 'smsa', name: 'SMSA Express', trackingUrlTemplate: 'https://www.smsaexpress.com/trackingdetails?tracknumbers={TRACKING}', enabled: true }
  ]
};

let activeShippingConfig = JSON.parse(JSON.stringify(DEFAULT_SHIPPING_CONFIG));

export function getShippingConfig() {
  return activeShippingConfig;
}

export function updateShippingConfig(newConfig) {
  activeShippingConfig = {
    ...activeShippingConfig,
    ...newConfig
  };
  return activeShippingConfig;
}

export function calculateShippingQuote({ items = [], countryCode = 'OM', city = '', subtotalOMR = 0 }) {
  const cfg = activeShippingConfig;
  if (!cfg.enabled) {
    return {
      available: true,
      totalWeightKg: 0,
      currency: 'OMR',
      zone: null,
      options: [
        {
          id: 'STANDARD',
          nameEn: 'Standard Delivery',
          nameAr: 'التوصيل القياسي',
          descEn: 'Shipping disabled by store.',
          descAr: 'الشحن معطل.',
          available: true,
          currency: 'OMR',
          baseChargeLocal: 0,
          weightChargeLocal: 0,
          surchargeLocal: 0,
          customsFeeLocal: 0,
          internationalFeeLocal: 0,
          totalChargeLocal: 0,
          baseChargeOMR: 0,
          surchargeOMR: 0,
          totalChargeOMR: 0,
          estimate: ''
        }
      ]
    };
  }

  const zone = cfg.zones.find((z) => z.countryCode === countryCode && z.enabled);
  if (!zone) {
    return {
      available: false,
      error: 'Selected location is currently outside our delivery coverage area.',
      totalWeightKg: 0,
      currency: 'OMR',
      zone: null,
      options: []
    };
  }

  const rate = zone.exchangeRateFromOMR || 1;
  const roundLocal = (val) => Number(val.toFixed(zone.currency === 'OMR' ? 3 : 2));
  const toOMR = (localVal) => Number((localVal / rate).toFixed(3));

  // Calculate total shipment weight (excluding non-shippable/digital items)
  let itemsWeightKg = 0;
  let hasShippable = false;
  for (const item of items) {
    if (item.shippingRequired === false) continue;
    hasShippable = true;
    const qty = Math.max(1, Number(item.quantity) || 1);
    const unitWeight = Number(item.weightKg) > 0 ? Number(item.weightKg) : cfg.defaultItemWeightKg;
    itemsWeightKg += unitWeight * qty;
  }

  if (!hasShippable) {
    return {
      available: true,
      totalWeightKg: 0,
      currency: zone.currency,
      zone: zone.nameEn,
      courierProvider: zone.courierProvider,
      options: [
        {
          id: 'STANDARD',
          nameEn: 'Digital / No Shipping Required',
          nameAr: 'لا يتطلب شحن',
          descEn: 'No physical shipping required for these items.',
          descAr: 'لا تتطلب هذه المنتجات شحناً فعلياً.',
          available: true,
          currency: zone.currency,
          baseChargeLocal: 0,
          weightChargeLocal: 0,
          surchargeLocal: 0,
          customsFeeLocal: 0,
          internationalFeeLocal: 0,
          totalChargeLocal: 0,
          baseChargeOMR: 0,
          surchargeOMR: 0,
          totalChargeOMR: 0,
          estimate: 'Instant'
        }
      ]
    };
  }

  const totalWeightKg = Number((itemsWeightKg + (cfg.packagingWeightKg || 0)).toFixed(2));
  if (zone.maxWeightKg && totalWeightKg > zone.maxWeightKg) {
    return {
      available: false,
      error: `Shipment weight (${totalWeightKg} kg) exceeds the ${zone.maxWeightKg} kg limit for ${zone.nameEn}.`,
      totalWeightKg,
      currency: zone.currency,
      zone: zone.nameEn,
      options: []
    };
  }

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

    const estimate = available
      ? (cityConfig?.estimates?.[svcKey] || zone.estimates?.[svcKey] || '')
      : 'Unavailable for this location';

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
      estimate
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
