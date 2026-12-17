import { useState, useEffect, useMemo } from 'react';
import { getStoreCategories, CATEGORY_GROUPS } from '../services/productStore.js';

const filterRemoved = (list) =>
  (list || []).filter((c) => {
    const slug = (c.slug || '').toLowerCase();
    const name = (c.nameEn || '').toLowerCase();
    const short = (c.shortEn || '').toLowerCase();
    return (
      slug !== 'mobiles-tablets' &&
      slug !== 'computers-gaming' &&
      !name.includes('mobile') &&
      !name.includes('computer') &&
      short !== 'mobiles' &&
      short !== 'computers'
    );
  });

// Reactive list of store categories (default + admin-created), kept in sync across the app.
export default function useStoreCategories() {
  const [categories, setCategories] = useState(() => filterRemoved(getStoreCategories()));

  useEffect(() => {
    const refresh = () => setCategories(filterRemoved(getStoreCategories()));
    window.addEventListener('ips-categories-updated', refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener('ips-categories-updated', refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);

  // Categories organised by group, in display order (only groups that have categories)
  const groupedCategories = useMemo(() => {
    const known = new Set(CATEGORY_GROUPS.map(g => g.id));
    return CATEGORY_GROUPS
      .map(g => ({
        ...g,
        items: categories.filter(c => (known.has(c.group) ? c.group : 'CUSTOM') === g.id)
      }))
      .filter(g => g.items.length > 0);
  }, [categories]);

  return { categories, groupedCategories };
}
