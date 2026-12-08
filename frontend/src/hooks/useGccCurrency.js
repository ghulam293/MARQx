import { useState, useEffect } from 'react';
import { getSelectedGccCode, setSelectedGccCode, getGccCountry } from '../services/gccConfig.js';

export default function useGccCurrency() {
  const [countryCode, setCountryCode] = useState(() => getSelectedGccCode());

  useEffect(() => {
    const onUpdate = (e) => {
      setCountryCode(e.detail || getSelectedGccCode());
    };
    window.addEventListener('marq-currency-updated', onUpdate);
    window.addEventListener('storage', onUpdate);
    return () => {
      window.removeEventListener('marq-currency-updated', onUpdate);
      window.removeEventListener('storage', onUpdate);
    };
  }, []);

  const changeCountry = (code) => {
    setSelectedGccCode(code);
    setCountryCode(code);
  };

  return {
    countryCode,
    country: getGccCountry(countryCode),
    changeCountry
  };
}
