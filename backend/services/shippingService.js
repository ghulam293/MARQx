// Centralized Server-Side Dynamic Delivery & Shipping Pricing Engine

const DEFAULT_SHIPPING_CONFIG = {
  enabled: true,
  defaultService: 'STANDARD',
  baseCurrency: 'OMR',
  weightUnit: 'kg',
  packagingWeightKg: 0.25,
  defaultItemWeightKg: 0.5,
  enableDimensionalWeight: false,
  dimensionalDivisor: 5000,
  freeShippingThresholdOMR: 30.0,
  handlingFeeOMR: 0,
  services: {
    STANDARD: {
      id: 'STANDARD',
      nameEn: 'Standard Delivery',
      nameAr: 'التوصيل القياسي',
      descEn: 'Regular delivery service. Charges calculated by location and weight.',
      descAr: 'خدمة التوصيل الاعتيادية حسب الموقع والوزن.',
      surchargeOMR: 0,
      enabled: true
    },
    PRIORITY: {
      id: 'PRIORITY',
      nameEn: 'Priority Delivery',
      nameAr: 'التوصيل ذو الأولوية',
      descEn: 'Faster handling and delivery. Additional service fee applies.',
      descAr: 'تجهيز وتوصيل أسرع مع رسوم خدمة إضافية.',
      surchargeOMR: 1.5,
      enabled: true
    },
    EXPRESS: {
      id: 'EXPRESS',
      nameEn: 'Express Delivery',
      nameAr: 'التوصيل السريع',
      descEn: 'Expedited delivery where available. Special delivery charges apply.',
      descAr: 'توصيل سريع للمناطق المدعومة برسوم خاصة.',
      surchargeOMR: 3.5,
      enabled: true
    }
  },
  weightSlabs: [
    { minKg: 0, maxKg: 1, rateOMR: 0.5 },
    { minKg: 1, maxKg: 2, rateOMR: 1.0 },
    { minKg: 2, maxKg: 5, rateOMR: 2.0 },
    { minKg: 5, maxKg: 10, rateOMR: 3.5 },
    { minKg: 10, maxKg: 999, rateOMR: 6.0 }
  ],
  zones: [
    {
      id: 'zone-om',
      countryCode: 'OM',
      nameEn: 'Oman',
      cities: ['Muscat', 'Salalah', 'Sohar', 'Nizwa', 'Sur'],
      baseRateOMR: 1.0,
      remoteSurchargeOMR: 0.75,
      maxWeightKg: 50,
      enabled: true,
      services: { STANDARD: true, PRIORITY: true, EXPRESS: true },
      estimates: { STANDARD: '2–4 business days', PRIORITY: '1–2 business days', EXPRESS: 'Same / Next day' }
    },
    {
      id: 'zone-sa',
      countryCode: 'SA',
      nameEn: 'Saudi Arabia',
      cities: ['Riyadh', 'Jeddah', 'Dammam', 'Makkah', 'Madinah'],
      baseRateOMR: 2.0,
      remoteSurchargeOMR: 1.25,
      maxWeightKg: 50,
      enabled: true,
      services: { STANDARD: true, PRIORITY: true, EXPRESS: true },
      estimates: { STANDARD: '3–5 business days', PRIORITY: '2–3 business days', EXPRESS: '1–2 business days' }
    },
    {
      id: 'zone-ae',
      countryCode: 'AE',
      nameEn: 'United Arab Emirates',
      cities: ['Dubai', 'Abu Dhabi', 'Sharjah', 'Ajman', 'Al Ain'],
      baseRateOMR: 1.5,
      remoteSurchargeOMR: 1.0,
      maxWeightKg: 50,
      enabled: true,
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

export function calculateShippingQuote({ items = [], countryCode = 'SA', city = '', subtotalOMR = 0 }) {
  const cfg = activeShippingConfig;
  if (!cfg.enabled) {
    return {
      available: true,
      totalWeightKg: 0,
      zone: null,
      options: [
        {
          id: 'STANDARD',
          nameEn: 'Standard Delivery',
          nameAr: 'التوصيل القياسي',
          descEn: 'Shipping disabled by store.',
          descAr: 'الشحن معطل.',
          available: true,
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
      zone: null,
      options: []
    };
  }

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
      zone: zone.nameEn,
      options: [
        {
          id: 'STANDARD',
          nameEn: 'Digital / No Shipping Required',
          nameAr: 'لا يتطلب شحن',
          descEn: 'No physical shipping required for these items.',
          descAr: 'لا تتطلب هذه المنتجات شحناً فعلياً.',
          available: true,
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
      zone: zone.nameEn,
      options: []
    };
  }

  const slab = cfg.weightSlabs.find((s) => totalWeightKg >= s.minKg && totalWeightKg <= s.maxKg) || cfg.weightSlabs[cfg.weightSlabs.length - 1];
  const weightChargeOMR = slab ? slab.rateOMR : 0;
  const isRemote = city && zone.cities?.length > 0 && !zone.cities.some((c) => c.toLowerCase() === city.trim().toLowerCase());
  const remoteFeeOMR = isRemote ? (zone.remoteSurchargeOMR || 0) : 0;
  const qualifiesFree = cfg.freeShippingThresholdOMR > 0 && Number(subtotalOMR) >= cfg.freeShippingThresholdOMR;

  const baseDeliveryOMR = qualifiesFree
    ? 0
    : Number((zone.baseRateOMR + weightChargeOMR + remoteFeeOMR + (cfg.handlingFeeOMR || 0)).toFixed(3));

  const options = ['STANDARD', 'PRIORITY', 'EXPRESS'].map((svcKey) => {
    const svc = cfg.services[svcKey];
    const zoneSupports = zone.services?.[svcKey] !== false;
    const available = Boolean(svc?.enabled && zoneSupports);
    const surchargeOMR = svcKey === 'STANDARD' ? 0 : (svc?.surchargeOMR || 0);
    const totalChargeOMR = available ? Number((baseDeliveryOMR + surchargeOMR).toFixed(3)) : 0;

    return {
      id: svcKey,
      nameEn: svc.nameEn,
      nameAr: svc.nameAr,
      descEn: svc.descEn,
      descAr: svc.descAr,
      available,
      baseChargeOMR: baseDeliveryOMR,
      surchargeOMR,
      totalChargeOMR,
      estimate: available ? (zone.estimates?.[svcKey] || '') : 'Unavailable for this location'
    };
  });

  return {
    available: true,
    totalWeightKg,
    qualifiesFree,
    zone: zone.nameEn,
    options
  };
}
