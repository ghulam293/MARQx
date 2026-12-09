import React, { useState, useMemo, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShieldAlert,
  Package,
  ShoppingCart,
  Users,
  AlertTriangle,
  TrendingUp,
  Clock,
  CheckCircle,
  Truck,
  Edit2,
  Save,
  LogOut,
  Search,
  Filter,
  DollarSign,
  ArrowUpRight,
  RefreshCw,
  Plus,
  Download,
  CreditCard,
  Banknote,
  Eye,
  Store,
  Trash2,
  X,
  Grid,
  Layers,
  Sparkles,
  Check,
  ShoppingBag,
  Landmark,
  Lock,
  Unlock,
  Wallet,
  FileText,
  CheckCircle2,
  PauseCircle,
  PlayCircle,
  ShieldCheck,
  Bell,
  Menu,
  ChevronDown,
  ChevronRight
} from 'lucide-react';
import AdminNotificationCenter from '../components/AdminNotificationCenter.js';
import { useAuth } from '../context/AuthContext.js';
import { useLanguage } from '../context/LanguageContext.js';
import { useCart } from '../context/CartContext.js';
import {
  getCatalogProducts,
  addProduct,
  updateProduct,
  deleteProduct,
  resetCatalogToDefault,
  addStoreCategory,
  updateStoreCategory,
  deleteStoreCategory,
  resetCategoriesToDefault,
  matchesProductCategory,
  resolveCategoryForProduct,
  CATEGORY_GROUPS,
  STORE_TEMPLATE_IMAGES
} from '../services/productStore.js';
import useStoreCategories from '../hooks/useStoreCategories.js';
import api from '../services/api.js';
import {
  getRegisteredCustomers,
  addRegisteredCustomer,
  updateCustomerStatus,
  deleteCustomer
} from '../services/customerStore.js';
import {
  getAllStoreOrders,
  addNewCustomerOrder,
  updateOrderStatusInStore,
  updateOrderInStore,
  deleteOrderFromStore
} from '../services/orderStore.js';
import {
  getTreasuryState,
  setMasterAccountHold,
  setOrderFundsHold,
  executeStorePayout,
  calculateTreasuryMetrics,
  saveShopOwnerPayoutAccount,
  saveCheckoutSettings
} from '../services/treasuryStore.js';
import PaymentManagementSection from '../components/admin/PaymentManagementSection.js';
import { confirmCodCollection } from '../services/paymentApi.js';

// Shows the statement of the selected category (what it sells + which option type to enter)
// with one-click option presets, so the admin fills the product form correctly for any category.
function CategoryStatementPanel({ category, currentOptions, onPickOptions }) {
  if (!category) return null;
  const presets = Array.isArray(category.optionPresets) ? category.optionPresets : [];
  const normalized = (currentOptions || '').replace(/\s+/g, ' ').trim();
  const groupLabel = CATEGORY_GROUPS.find(g => g.id === category.group)?.labelEn || 'Store Category';

  return (
    <div style={{
      backgroundColor: 'var(--accent-amber-subtle)',
      border: '1.5px solid var(--accent-amber)',
      borderRadius: '12px',
      padding: '0.9rem 1.05rem',
      display: 'flex',
      flexDirection: 'column',
      gap: '0.6rem'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.4rem' }}>
        <span style={{ fontSize: '0.68rem', fontWeight: '900', textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--accent-amber)' }}>
          Selected Category Statement
        </span>
        <span style={{ fontSize: '0.68rem', fontWeight: '800', padding: '0.12rem 0.55rem', borderRadius: '9999px', backgroundColor: 'var(--bg-surface)', color: 'var(--text-secondary)', border: '1px solid var(--border-subtle)' }}>
          {groupLabel}
        </span>
      </div>

      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.7rem' }}>
        <span style={{ fontSize: '1.65rem', lineHeight: 1 }}>{category.icon}</span>
        <div style={{ minWidth: 0, flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '0.92rem', fontWeight: '900', color: 'var(--text-primary)' }}>
              {category.nameEn}
            </span>
            {category.nameAr && (
              <span dir="rtl" style={{ fontSize: '0.8rem', fontWeight: '700', color: 'var(--text-secondary)' }}>
                ({category.nameAr})
              </span>
            )}
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-primary)', lineHeight: 1.48, marginTop: '3px', fontWeight: '600' }}>
            {category.statementEn}
          </div>
          {category.statementAr && category.statementAr !== category.statementEn && (
            <div dir="rtl" style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', lineHeight: 1.5, marginTop: '3px' }}>
              {category.statementAr}
            </div>
          )}
        </div>
      </div>

      {presets.length > 0 && (
        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', alignItems: 'center', borderTop: '1px dashed var(--border-subtle)', paddingTop: '0.5rem' }}>
          <span style={{ fontSize: '0.72rem', fontWeight: '800', color: 'var(--accent-amber)' }}>
            Quick {category.optionLabelEn || 'Option'} Presets:
          </span>
          {presets.map((p, idx) => {
            const active = normalized === p.value;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => onPickOptions(p.value)}
                style={{
                  fontSize: '0.7rem',
                  fontWeight: '700',
                  padding: '0.22rem 0.65rem',
                  borderRadius: '9999px',
                  border: active ? '1.5px solid var(--accent-amber)' : '1px solid var(--border-subtle)',
                  backgroundColor: active ? 'var(--accent-amber)' : 'var(--bg-surface)',
                  color: active ? '#1C1B1A' : 'var(--text-primary)',
                  cursor: 'pointer'
                }}
              >
                {p.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function AdminDashboardPage() {
  const { user, isAdmin, login, logout } = useAuth();
  const { isRTL } = useLanguage();
  const navigate = useNavigate();

  // ACCESS CONTROL GUARD: Block non-admin accounts (Customer / Unauthenticated)
  if (!isAdmin) {
    return (
      <div style={{ minHeight: '82vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2.5rem 1rem', backgroundColor: 'var(--bg-base)' }}>
        <div style={{
          maxWidth: '540px',
          width: '100%',
          backgroundColor: 'var(--bg-surface)',
          borderRadius: '20px',
          border: '1.5px solid var(--border-subtle)',
          padding: '2.75rem 2.25rem',
          textAlign: 'center',
          boxShadow: 'var(--card-shadow)',
          color: 'var(--text-primary)'
        }}>
          {/* Lock / Shield Icon */}
          <div style={{
            width: '68px',
            height: '68px',
            borderRadius: '50%',
            backgroundColor: 'var(--accent-amber-subtle)',
            border: '2px solid var(--accent-amber)',
            color: 'var(--accent-amber)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 1.25rem'
          }}>
            <ShieldAlert size={34} color="var(--accent-amber)" />
          </div>

          <span style={{
            display: 'inline-block',
            fontSize: '0.74rem',
            fontWeight: '800',
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            color: 'var(--accent-amber)',
            backgroundColor: 'var(--accent-amber-subtle)',
            border: '1px solid var(--border-subtle)',
            padding: '0.35rem 0.85rem',
            borderRadius: '9999px',
            marginBottom: '0.9rem'
          }}>
            {isRTL ? 'منطقة محظورة — تسجيل دخول المسؤول مطلوب' : 'Admin Login Required'}
          </span>

          <h2 style={{ fontSize: '1.5rem', fontWeight: '900', color: 'var(--text-primary)', margin: '0 0 0.65rem' }}>
            {isRTL ? 'لوحة تحكم المسؤول محمية' : 'Admin Dashboard Protected'}
          </h2>

          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: '1.6', margin: '0 0 1.75rem' }}>
            {user ? (
              isRTL
                ? `أنت مسجل حالياً كحساب زبون (${user.fullName || user.email}). لوحة إدارة المتجر مخصصة فقط للمسؤولين المعتمدين.`
                : `You are currently signed in with a Customer account (${user.fullName || user.email}). Customer logins cannot view or access the store administration dashboard.`
            ) : (
              isRTL
                ? 'لوحة إدارة المتجر مخصصة للمسؤولين المعتمدين فقط. يرجى تسجيل الدخول بحساب مسؤول للمتابعة.'
                : 'This management dashboard is restricted to authorized store administrators. Please sign in with an Administrator account.'
            )}
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {/* Admin Login Button */}
            <button
              onClick={() => navigate('/login', { state: { activeTab: 'admin' } })}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem',
                backgroundColor: 'var(--accent-amber)',
                color: '#1C1B1A',
                border: 'none',
                padding: '0.85rem 1.25rem',
                borderRadius: '10px',
                fontWeight: '800',
                fontSize: '0.92rem',
                cursor: 'pointer',
                boxShadow: '0 4px 14px rgba(217, 119, 6, 0.25)',
                transition: 'all 0.2s ease'
              }}
            >
              <ShieldAlert size={18} />
              <span>{isRTL ? 'تسجيل الدخول كمسؤول' : 'Sign In as Administrator'}</span>
            </button>

            {/* Go to Login Page */}
            <button
              onClick={() => navigate('/login', { state: { activeTab: 'admin' } })}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: '#f8fafc',
                color: '#334155',
                border: '1px solid #cbd5e1',
                padding: '0.75rem 1.25rem',
                borderRadius: '10px',
                fontWeight: '700',
                fontSize: '0.86rem',
                cursor: 'pointer'
              }}
            >
              {isRTL ? 'الذهاب إلى بوابة تسجيل الدخول' : 'Go to Login Portal'}
            </button>

            {/* Back to Home / Catalog */}
            <Link
              to="/"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#9E2A2B',
                padding: '0.5rem',
                fontWeight: '700',
                fontSize: '0.85rem',
                textDecoration: 'none'
              }}
            >
              {isRTL ? '← العودة إلى المتجر' : '← Return to Store Home'}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const { getAllCustomerCarts } = useCart();
  const { categories: storeCategories, groupedCategories } = useStoreCategories();
  const [activeTab, setActiveTab] = useState('overview');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [customerCarts, setCustomerCarts] = useState([]);

  useEffect(() => {
    if (isAdmin && getAllCustomerCarts) {
      setCustomerCarts(getAllCustomerCarts());
    }
  }, [isAdmin, getAllCustomerCarts, activeTab]);

  const [orderFilter, setOrderFilter] = useState('ALL');
  const [orderPaymentFilter, setOrderPaymentFilter] = useState('ALL'); // 'ALL' | 'DEBIT_CARD' | 'CASH_ON_DELIVERY'
  const [orderSearch, setOrderSearch] = useState('');
  const [inventorySearch, setInventorySearch] = useState('');
  const [inventoryFilter, setInventoryFilter] = useState('ALL');
  const [dateRange, setDateRange] = useState('7d');

  // Courier & Tracking Modal State
  const [editingCourierModal, setEditingCourierModal] = useState(null);
  const [courierNameInput, setCourierNameInput] = useState('');
  const [trackingCodeInput, setTrackingCodeInput] = useState('');

  // Persistent, reactive order store integration
  const [orders, setOrders] = useState(() => getAllStoreOrders());

  useEffect(() => {
    const handleOrdersUpdate = (e) => {
      if (e.detail && Array.isArray(e.detail)) {
        setOrders(e.detail);
      } else {
        setOrders(getAllStoreOrders());
      }
    };
    window.addEventListener('shop-orders-updated', handleOrdersUpdate);

    // Also fetch from backend API if connected
    api.get('/admin/orders')
      .then(res => {
        if (res.data && res.data.success && Array.isArray(res.data.orders)) {
          const local = getAllStoreOrders();
          const map = new Map();
          local.forEach(o => map.set(o.orderNumber, o));
          res.data.orders.forEach(o => {
            const num = o.orderNumber || o.order_number;
            if (!map.has(num)) {
              map.set(num, o);
            }
          });
          setOrders(Array.from(map.values()));
        }
      })
      .catch(() => {});

    return () => window.removeEventListener('shop-orders-updated', handleOrdersUpdate);
  }, []);

  // Persistent catalog store integration
  const [catalogProducts, setCatalogProducts] = useState(() => getCatalogProducts());

  useEffect(() => {
    const handleUpdate = () => {
      setCatalogProducts(getCatalogProducts());
    };
    window.addEventListener('ips-products-updated', handleUpdate);
    return () => window.removeEventListener('ips-products-updated', handleUpdate);
  }, []);

  // Modals & Feedback State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const showFeedback = (text, type = 'success') => {
    setFeedback({ text, type });
    setTimeout(() => setFeedback(null), 4000);
  };

  // Add Product Form State (defaults follow the first store category)
  const buildNewProductForm = (categoryId) => {
    const cat = resolveCategoryForProduct(categoryId || storeCategories[0]?.id, storeCategories) || {};
    return {
      nameEn: '',
      nameAr: '',
      category: cat.id || 'apparel',
      price: '7.500',
      sizes: cat.defaultOptions || 'Standard',
      stock: 50,
      threshold: 10,
      sku: '',
      image: cat.image || '/products/polo-shirt-front.jpg',
      descEn: '',
      descAr: ''
    };
  };
  const [newProductForm, setNewProductForm] = useState(() => buildNewProductForm());

  // Choosing a category loads that category's statement, option type and default options
  const handleNewProductCategoryChange = (categoryId) => {
    const prevCat = resolveCategoryForProduct(newProductForm.category, storeCategories);
    const nextCat = resolveCategoryForProduct(categoryId, storeCategories);
    setNewProductForm({
      ...newProductForm,
      category: nextCat.id,
      sizes: nextCat.defaultOptions || newProductForm.sizes,
      image: (!newProductForm.image || newProductForm.image === prevCat?.image) ? (nextCat.image || newProductForm.image) : newProductForm.image
    });
  };

  const handleOpenEdit = (prod) => {
    const cat = resolveCategoryForProduct(prod, storeCategories);
    setEditingProduct({
      id: prod.id,
      nameEn: prod.nameEn || '',
      nameAr: prod.nameAr || '',
      category: cat?.id || prod.category || 'apparel',
      price: prod.price !== undefined ? prod.price : 1.000,
      sizes: Array.isArray(prod.sizes) ? prod.sizes.join(', ') : (prod.sizes || 'Standard'),
      stock: prod.stock !== undefined ? prod.stock : 25,
      threshold: prod.threshold !== undefined ? prod.threshold : 5,
      sku: prod.sku || '',
      image: prod.image || '/products/polo-shirt-front.jpg',
      descEn: prod.descEn || '',
      descAr: prod.descAr || ''
    });
  };

  const handleSaveEdit = (e) => {
    e.preventDefault();
    if (!editingProduct) return;
    const updated = updateProduct(editingProduct.id, {
      nameEn: editingProduct.nameEn,
      nameAr: editingProduct.nameAr,
      category: editingProduct.category,
      price: parseFloat(editingProduct.price) || 0,
      sizes: editingProduct.sizes,
      stock: parseInt(editingProduct.stock, 10) || 0,
      threshold: parseInt(editingProduct.threshold, 10) || 5,
      sku: editingProduct.sku,
      image: editingProduct.image,
      descEn: editingProduct.descEn,
      descAr: editingProduct.descAr
    });
    setEditingProduct(null);
    showFeedback(`Product "${updated.nameEn}" updated! Price set to SAR ${updated.price.toFixed(3)}.`);
  };

  const handleDelete = (prod) => {
    if (window.confirm(`Are you sure you want to delete "${prod.nameEn}" from the shop? This will immediately remove it from all store pages.`)) {
      deleteProduct(prod.id);
      showFeedback(`Product "${prod.nameEn}" has been removed from the shop.`);
    }
  };

  const handleCreateProduct = (e) => {
    e.preventDefault();
    if (!newProductForm.nameEn.trim()) {
      alert('Please enter a product name in English.');
      return;
    }
    const created = addProduct({
      ...newProductForm,
      price: parseFloat(newProductForm.price) || 1.000,
      stock: parseInt(newProductForm.stock, 10) || 20,
      threshold: parseInt(newProductForm.threshold, 10) || 5
    });
    setIsAddModalOpen(false);
    setNewProductForm(buildNewProductForm(newProductForm.category));
    showFeedback(`New product "${created.nameEn}" added to shop catalog!`);
  };

  // ---------- Store Category Management (add / edit / delete categories) ----------
  const emptyCategoryForm = {
    id: null,
    nameEn: '',
    nameAr: '',
    group: 'FASHION',
    icon: '🛍️',
    statementEn: '',
    optionLabelEn: '',
    defaultOptions: '',
    image: ''
  };
  const [categoryForm, setCategoryForm] = useState(null); // null = closed
  const [inlineCatTarget, setInlineCatTarget] = useState(null); // null | 'add' | 'edit'
  const [inlineCatForm, setInlineCatForm] = useState({
    nameEn: '',
    nameAr: '',
    group: 'FASHION',
    icon: '🛍️',
    statementEn: '',
    optionLabelEn: 'Option / Variant',
    defaultOptions: 'Standard'
  });

  const handleQuickCreateCategory = () => {
    if (!inlineCatForm.nameEn.trim()) {
      alert('Please enter the new category name in English.');
      return;
    }
    const created = addStoreCategory({
      nameEn: inlineCatForm.nameEn,
      nameAr: inlineCatForm.nameAr,
      group: inlineCatForm.group,
      icon: inlineCatForm.icon || '🛍️',
      statementEn: inlineCatForm.statementEn,
      optionLabelEn: inlineCatForm.optionLabelEn || 'Option / Variant',
      defaultOptions: inlineCatForm.defaultOptions || 'Standard'
    });
    if (inlineCatTarget === 'edit' && editingProduct) {
      setEditingProduct({
        ...editingProduct,
        category: created.id,
        sizes: created.defaultOptions || editingProduct.sizes
      });
    } else {
      setNewProductForm((prev) => ({
        ...prev,
        category: created.id,
        sizes: created.defaultOptions || 'Standard',
        image: created.image || prev.image
      }));
    }
    setInlineCatTarget(null);
    setInlineCatForm({
      nameEn: '',
      nameAr: '',
      group: 'FASHION',
      icon: '🛍️',
      statementEn: '',
      optionLabelEn: 'Option / Variant',
      defaultOptions: 'Standard'
    });
    showFeedback(`Category "${created.nameEn}" added and selected!`);
  };

  const handleSaveCategory = (e) => {
    e.preventDefault();
    if (!categoryForm.nameEn.trim()) {
      alert('Please enter the category name in English.');
      return;
    }
    if (categoryForm.id) {
      updateStoreCategory(categoryForm.id, {
        nameEn: categoryForm.nameEn.trim(),
        nameAr: (categoryForm.nameAr || categoryForm.nameEn).trim(),
        group: categoryForm.group,
        icon: categoryForm.icon || '🛍️',
        tagEn: categoryForm.nameEn.trim().split(' ')[0],
        statementEn: categoryForm.statementEn.trim(),
        statementAr: categoryForm.statementEn.trim(),
        optionLabelEn: categoryForm.optionLabelEn.trim() || 'Option / Variant',
        defaultOptions: categoryForm.defaultOptions.trim() || 'Standard',
        image: categoryForm.image.trim() || '/products/household-daily-essentials.jpg'
      });
      showFeedback(`Category "${categoryForm.nameEn}" updated across the store.`);
    } else {
      const created = addStoreCategory({
        nameEn: categoryForm.nameEn,
        nameAr: categoryForm.nameAr,
        group: categoryForm.group,
        icon: categoryForm.icon,
        statementEn: categoryForm.statementEn,
        optionLabelEn: categoryForm.optionLabelEn,
        defaultOptions: categoryForm.defaultOptions,
        image: categoryForm.image
      });
      showFeedback(`Category "${created.nameEn}" added. It now appears in the store menu and the Add Product category list.`);
    }
    setCategoryForm(null);
  };

  const handleDeleteCategory = (cat) => {
    const count = catalogProducts.filter(p => matchesProductCategory(p, cat.id, storeCategories)).length;
    if (count > 0) {
      alert(`"${cat.nameEn}" still has ${count} product(s). Move or delete those products first, then remove the category.`);
      return;
    }
    if (window.confirm(`Delete the category "${cat.nameEn}"? It will be removed from the store menu.`)) {
      deleteStoreCategory(cat.id);
      showFeedback(`Category "${cat.nameEn}" deleted.`);
    }
  };

  const handleResetCategories = () => {
    if (window.confirm('Restore the default store categories? Custom categories you added will be removed.')) {
      resetCategoriesToDefault();
      showFeedback('Store categories restored to defaults.');
    }
  };

  const handleResetCatalog = () => {
    if (window.confirm('Restore shop catalog, prices, and sizes back to default proposal items? Any custom products will be reset.')) {
      resetCatalogToDefault();
      showFeedback('Shop catalog restored to default proposal items.');
    }
  };

  // Customer Directory State (reactive with persistent store)
  const [customers, setCustomers] = useState(() => getRegisteredCustomers());
  const [customerSearch, setCustomerSearch] = useState('');
  const [showAddCustomerModal, setShowAddCustomerModal] = useState(false);
  const [newCustomer, setNewCustomer] = useState({
    name: '',
    email: '',
    phone: '',
    status: 'Active'
  });

  // Keep customers synced in real-time when a new customer registers anywhere
  useEffect(() => {
    const handleUpdate = (e) => {
      if (e.detail && Array.isArray(e.detail)) {
        setCustomers(e.detail);
      } else {
        setCustomers(getRegisteredCustomers());
      }
    };
    window.addEventListener('shop-customers-updated', handleUpdate);

    // Try fetching from backend API
    api.get('/admin/customers')
      .then(res => {
        if (res.data && res.data.success && Array.isArray(res.data.customers)) {
          const local = getRegisteredCustomers();
          const emailMap = new Map();
          local.forEach(c => emailMap.set((c.email || '').toLowerCase().trim(), c));
          res.data.customers.forEach(c => {
            const clean = (c.email || '').toLowerCase().trim();
            if (!emailMap.has(clean)) {
              emailMap.set(clean, c);
            }
          });
          const merged = Array.from(emailMap.values());
          setCustomers(merged);
        }
      })
      .catch(() => {});

    return () => window.removeEventListener('shop-customers-updated', handleUpdate);
  }, []);

  const handleCreateCustomerSubmit = async (e) => {
    e.preventDefault();
    if (!newCustomer.name.trim() || !newCustomer.email.trim()) {
      showFeedback('Customer name and email are required.', 'error');
      return;
    }

    const createdList = addRegisteredCustomer({
      name: newCustomer.name.trim(),
      email: newCustomer.email.trim().toLowerCase(),
      phone: newCustomer.phone.trim() || '+968 90 000000',
      status: newCustomer.status || 'Active',
      ordersCount: 0,
      totalSpend: '0.000',
      joinedDate: 'Just now'
    });

    setCustomers(createdList);

    // Also notify backend API
    try {
      await api.post('/admin/customers', {
        name: newCustomer.name.trim(),
        email: newCustomer.email.trim().toLowerCase(),
        phone: newCustomer.phone.trim() || '+968 90 000000',
        status: newCustomer.status || 'Active'
      });
    } catch (_) {}

    showFeedback(`Customer account for "${newCustomer.name}" created successfully!`);
    setShowAddCustomerModal(false);
    setNewCustomer({ name: '', email: '', phone: '', status: 'Active' });
  };

  const handleToggleCustomerStatus = (cust) => {
    const nextStatus = cust.status === 'Active' ? 'Blocked' : 'Active';
    const updated = updateCustomerStatus(cust.id, nextStatus);
    setCustomers(updated);
    showFeedback(`Customer "${cust.name}" status updated to ${nextStatus}.`);
  };

  const handleDeleteCustomer = (cust) => {
    if (window.confirm(`Are you sure you want to delete customer account "${cust.name}"?`)) {
      const updated = deleteCustomer(cust.id);
      setCustomers(updated);
      showFeedback(`Customer "${cust.name}" removed.`);
    }
  };

  const filteredCustomers = useMemo(() => {
    if (!customerSearch.trim()) return customers;
    const q = customerSearch.toLowerCase().trim();
    return customers.filter(c =>
      (c.name || '').toLowerCase().includes(q) ||
      (c.email || '').toLowerCase().includes(q) ||
      (c.phone || '').includes(q)
    );
  }, [customers, customerSearch]);

  const [exportNotice, setExportNotice] = useState(false);

  // Treasury & Store Money Hold State
  const [treasuryState, setTreasuryState] = useState(() => getTreasuryState());
  const [showHoldModal, setShowHoldModal] = useState(false);
  const [holdTargetOrder, setHoldTargetOrder] = useState(null); // null = master store account
  const [holdReasonInput, setHoldReasonInput] = useState('');
  const [showPayoutModal, setShowPayoutModal] = useState(false);
  const [payoutAmountInput, setPayoutAmountInput] = useState('');
  const [payoutNoteInput, setPayoutNoteInput] = useState('');
  const [financeSearch, setFinanceSearch] = useState('');
  const [financeFilter, setFinanceFilter] = useState('ALL'); // 'ALL' | 'ON_HOLD' | 'CLEARED' | 'PENDING_COLLECTION'

  // Reactive listener for real-time treasury changes
  useEffect(() => {
    const handleTreasuryUpdate = (e) => {
      setTreasuryState(e.detail || getTreasuryState());
    };
    window.addEventListener('shop-treasury-updated', handleTreasuryUpdate);
    return () => window.removeEventListener('shop-treasury-updated', handleTreasuryUpdate);
  }, []);

  const treasuryMetrics = useMemo(() => {
    return calculateTreasuryMetrics(orders, treasuryState);
  }, [orders, treasuryState]);

  // Unified Checkout & Payout Settings Forms
  const [checkoutSettingsForm, setCheckoutSettingsForm] = useState({
    debitCardEnabled: true,
    codEnabled: true,
    gatewayPublicKey: 'pk_live_omn_9680019281',
    gatewaySecretKey: 'sk_live_sec_968cbo_auth_token_8812',
    webhookSecret: 'whsec_968_live_webhook_signature_2026',
    codExtraFee: 0.000
  });

  const [payoutAccountForm, setPayoutAccountForm] = useState({
    method: 'BANK_ACCOUNT',
    bankName: 'Bank Muscat (Corporate Branch)',
    accountName: 'Salalah Uniform Store LLC',
    iban: 'OM92BMSO000000000042388914412001',
    swift: 'BMSOSARX',
    cardHolderName: 'Store Owner',
    cardLast4: '4821',
    cardBrand: 'OmanNet',
    cardExpiry: '12/28'
  });

  useEffect(() => {
    if (treasuryMetrics.checkoutSettings) {
      setCheckoutSettingsForm(treasuryMetrics.checkoutSettings);
    }
    if (treasuryMetrics.payoutAccount) {
      setPayoutAccountForm(treasuryMetrics.payoutAccount);
    }
  }, [treasuryMetrics]);

  const handleSaveCheckoutSettings = (e) => {
    e.preventDefault();
    saveCheckoutSettings(checkoutSettingsForm);
    showFeedback('Customer checkout payment options & gateway API keys updated successfully!');
  };

  const handleSavePayoutAccount = (e) => {
    e.preventDefault();
    saveShopOwnerPayoutAccount(payoutAccountForm);
    showFeedback('Shop Owner payout account updated successfully!');
  };

  const handleUpdateCourierTracking = (e) => {
    e.preventDefault();
    if (!editingCourierModal) return;
    const updated = updateOrderInStore(editingCourierModal.id, {
      courierName: courierNameInput.trim() || 'Oman Express Courier',
      trackingCode: trackingCodeInput.trim() || `OMN-EXP-${editingCourierModal.orderNumber.replace(/[^0-9]/g, '').slice(-5)}`
    });
    setOrders(updated);
    showFeedback(`Courier & tracking code updated for Order #${editingCourierModal.orderNumber}!`);
    setEditingCourierModal(null);
  };

  const handleMarkCodAsPaid = async (order) => {
    if (window.confirm(`Confirm cash collected for COD Order #${order.orderNumber}? (Amount: SAR ${order.totalAmount}).`)) {
      await confirmCodCollection(order.orderNumber);
      const updated = updateOrderInStore(order.id, {
        paymentStatus: 'Paid',
        status: 'DELIVERED'
      });
      setOrders(updated);
      showFeedback(`Order #${order.orderNumber} marked as PAID. Wallet balance updated!`);
    }
  };

  const handleToggleMasterHold = () => {
    if (treasuryMetrics.masterHold) {
      if (window.confirm('Release Store Account Hold? This will unfreeze store sales money and resume normal payout settlements.')) {
        const updated = setMasterAccountHold(false);
        setTreasuryState(updated);
        showFeedback('Store account hold released. Payout settlements are now active.');
      }
    } else {
      setHoldTargetOrder(null);
      setHoldReasonInput('Manual Admin security hold on store sales revenue');
      setShowHoldModal(true);
    }
  };

  const handleOpenOrderHoldModal = (order) => {
    setHoldTargetOrder(order);
    setHoldReasonInput(order.holdReason || 'Pending customer delivery inspection / return window');
    setShowHoldModal(true);
  };

  const handleConfirmHoldModal = (e) => {
    e.preventDefault();
    if (holdTargetOrder) {
      // Hold individual order
      const updated = setOrderFundsHold(
        holdTargetOrder.orderNumber,
        true,
        holdReasonInput.trim(),
        holdTargetOrder.totalAmount
      );
      setTreasuryState(updated);
      showFeedback(`Funds for ${holdTargetOrder.orderNumber} (SAR ${holdTargetOrder.totalAmount}) placed on hold.`);
    } else {
      // Master store account hold
      const updated = setMasterAccountHold(true, holdReasonInput.trim());
      setTreasuryState(updated);
      showFeedback('Store Account placed ON HOLD! All store sales money is now frozen.');
    }
    setShowHoldModal(false);
    setHoldTargetOrder(null);
    setHoldReasonInput('');
  };

  const handleReleaseOrderFunds = (order) => {
    if (window.confirm(`Release hold on ${order.orderNumber} (SAR ${order.totalAmount})? Money will be transferred to Cleared Balance.`)) {
      const updated = setOrderFundsHold(order.orderNumber, false, 'Hold released by Admin', order.totalAmount);
      setTreasuryState(updated);
      showFeedback(`Hold released on ${order.orderNumber}. SAR ${order.totalAmount} added to Cleared Balance.`);
    }
  };

  const handleExecutePayout = (e) => {
    e.preventDefault();
    const amt = parseFloat(payoutAmountInput);
    if (isNaN(amt) || amt <= 0) {
      alert('Please enter a valid payout amount.');
      return;
    }
    if (amt > parseFloat(treasuryMetrics.availableForWithdrawal)) {
      alert(`Withdrawal exceeds available cleared funds (SAR ${treasuryMetrics.availableForWithdrawal}).`);
      return;
    }
    try {
      const updated = executeStorePayout(amt, payoutNoteInput);
      setTreasuryState(updated);
      showFeedback(`Successfully transferred SAR ${amt.toFixed(3)} to Bank Muscat merchant account!`);
      setShowPayoutModal(false);
      setPayoutAmountInput('');
      setPayoutNoteInput('');
    } catch (err) {
      alert(err.message);
    }
  };

  const filteredFinanceOrders = useMemo(() => {
    return (treasuryMetrics.ordersWithMoneyStatus || []).filter((o) => {
      if (financeFilter !== 'ALL' && o.moneyStatus !== financeFilter) return false;
      if (financeSearch.trim()) {
        const q = financeSearch.toLowerCase().trim();
        return (
          o.orderNumber.toLowerCase().includes(q) ||
          (o.customerName && o.customerName.toLowerCase().includes(q)) ||
          (o.itemsSummary && o.itemsSummary.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [treasuryMetrics.ordersWithMoneyStatus, financeFilter, financeSearch]);

  const handleUpdateStatus = (orderId, newStatus) => {
    const updated = updateOrderStatusInStore(orderId, newStatus);
    setOrders(updated);
    showFeedback(`Order status updated to ${newStatus}.`);
    try {
      api.put(`/admin/orders/${orderId}/status`, { status: newStatus }).catch(() => {});
    } catch (_) {}
  };

  const handleExport = () => {
    try {
      const csvHeader = "Order Number,Customer Name,Customer Email,Customer Phone,Payment Method,Payment Status,Order Status,Total (SAR),Date\n";
      const csvRows = orders.map(o => 
        `"${o.orderNumber || ''}","${o.customerName || ''}","${o.customerEmail || ''}","${o.customerPhone || ''}","${o.paymentMethod || ''}","${o.paymentStatus || ''}","${o.status || ''}","${o.totalAmount || o.total || ''}","${o.createdAt || o.date || ''}"`
      ).join("\n");
      const blob = new Blob([csvHeader + csvRows], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.setAttribute("href", url);
      link.setAttribute("download", `store_orders_download_${new Date().toISOString().slice(0, 10)}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (_) {}
    setExportNotice(true);
    setTimeout(() => setExportNotice(false), 2500);
  };

  // Metrics
  const totalRevenue = useMemo(() => {
    return orders.reduce((sum, o) => sum + parseFloat(o.totalAmount), 0).toFixed(3);
  }, [orders]);

  const pendingOrdersCount = orders.filter(o => o.status === 'PENDING').length;
  const readyOrdersCount = orders.filter(o => o.status === 'READY_FOR_PICKUP').length;
  const lowStockItems = catalogProducts.filter(i => (i.stock || 0) <= (i.threshold || 5));

  // Filtered orders with status & payment method (Debit Card vs COD)
  const filteredOrders = useMemo(() => {
    return orders.filter(o => {
      // 1. Status Filter
      if (orderFilter !== 'ALL') {
        const s = (o.status || '').toUpperCase();
        if (orderFilter === 'PENDING' && s !== 'PENDING') return false;
        if (orderFilter === 'PROCESSING' && s !== 'PROCESSING') return false;
        if (orderFilter === 'SHIPPED' && s !== 'SHIPPED' && s !== 'OUT_FOR_DELIVERY' && s !== 'READY_FOR_PICKUP') return false;
        if (orderFilter === 'DELIVERED' && s !== 'DELIVERED' && s !== 'COMPLETED') return false;
        if (orderFilter === 'CANCELLED' && s !== 'CANCELLED') return false;
      }

      // 2. Payment Method Filter (Debit Card vs COD)
      if (orderPaymentFilter !== 'ALL') {
        const isCod = (o.paymentMethod || '').toLowerCase().includes('cash') || (o.paymentMethodCode || '') === 'CASH_ON_DELIVERY';
        if (orderPaymentFilter === 'DEBIT_CARD' && isCod) return false;
        if (orderPaymentFilter === 'CASH_ON_DELIVERY' && !isCod) return false;
      }

      // 3. Search query
      if (orderSearch.trim()) {
        const q = orderSearch.toLowerCase();
        return (
          (o.orderNumber && o.orderNumber.toLowerCase().includes(q)) ||
          (o.customerName && o.customerName.toLowerCase().includes(q)) ||
          (o.customerPhone && o.customerPhone.includes(q)) ||
          (o.courierName && o.courierName.toLowerCase().includes(q)) ||
          (o.trackingCode && o.trackingCode.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [orders, orderFilter, orderPaymentFilter, orderSearch]);

  // Filtered catalog products for inventory manager
  const filteredCatalog = useMemo(() => {
    return catalogProducts.filter(item => {
      if (inventoryFilter === 'LOW' && (item.stock || 0) > (item.threshold || 5)) return false;
      if (inventoryFilter !== 'ALL' && inventoryFilter !== 'LOW' && !matchesProductCategory(item, inventoryFilter, storeCategories)) return false;
      if (inventorySearch.trim()) {
        const q = inventorySearch.toLowerCase();
        return (
          (item.nameEn && item.nameEn.toLowerCase().includes(q)) ||
          (item.nameAr && item.nameAr.toLowerCase().includes(q)) ||
          (item.sku && item.sku.toLowerCase().includes(q)) ||
          (item.category && item.category.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [catalogProducts, inventoryFilter, inventorySearch, storeCategories]);

  return (
    <div className="admin-page-root" style={{ backgroundColor: 'var(--bg-base)', minHeight: 'calc(100vh - 120px)', color: 'var(--text-primary)' }}>
      <div style={{ maxWidth: '1440px', margin: '0 auto', width: '100%', minWidth: 0, boxSizing: 'border-box' }}>
        
        {/* Top Executive Header Bar */}
        <div className="admin-header-bar" style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '1rem',
          marginBottom: '1.75rem',
          backgroundColor: 'var(--bg-surface)',
          padding: '1.25rem 1.75rem',
          borderRadius: '16px',
          border: '1.5px solid var(--border-subtle)',
          boxShadow: 'var(--card-shadow)',
          boxSizing: 'border-box',
          width: '100%',
          maxWidth: '100%'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem' }}>
            <div style={{
              width: '46px',
              height: '46px',
              backgroundColor: 'var(--accent-amber-subtle)',
              color: 'var(--accent-amber)',
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '1px solid var(--border-subtle)',
              boxShadow: '0 4px 12px rgba(0, 0, 0, 0.2)'
            }}>
              <ShieldAlert size={26} />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <h1 style={{ fontSize: '1.4rem', fontWeight: '900', color: 'var(--text-primary)', margin: 0 }}>
                  Shop Executive Dashboard
                </h1>
                <span style={{
                  fontSize: '0.72rem',
                  fontWeight: '700',
                  color: 'var(--accent-sage)',
                  backgroundColor: 'var(--accent-sage-subtle)',
                  padding: '0.2rem 0.6rem',
                  borderRadius: '9999px',
                  border: '1px solid rgba(132, 169, 140, 0.3)'
                }}>
                  Live Store Active
                </span>
              </div>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', margin: '3px 0 0' }}>
                Store Administration & Order Fulfillment • Admin: <strong style={{ color: 'var(--accent-amber)' }}>{user?.email || 'admin@shop.com'}</strong>
              </p>
            </div>
          </div>

          {/* Quick Global Action Buttons */}
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
            <Link
              to="/"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                padding: '0.45rem 0.85rem',
                backgroundColor: 'var(--bg-surface-elevated)',
                border: '1px solid var(--border-subtle)',
                color: 'var(--text-primary)',
                borderRadius: '8px',
                fontSize: '0.82rem',
                fontWeight: '700',
                textDecoration: 'none'
              }}
            >
              <Store size={15} color="var(--accent-amber)" />
              <span>View Store</span>
            </Link>

            <button
              onClick={handleExport}
              title="Download store orders and sales report"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                padding: '0.45rem 0.85rem',
                backgroundColor: 'var(--accent-amber)',
                border: 'none',
                color: '#1C1B1A',
                borderRadius: '8px',
                fontSize: '0.82rem',
                fontWeight: '800',
                cursor: 'pointer'
              }}
            >
              <Download size={15} />
              <span>{exportNotice ? 'Downloaded!' : 'Download'}</span>
            </button>

            <button
              onClick={() => { logout(); navigate('/login'); }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                padding: '0.45rem 0.85rem',
                backgroundColor: 'rgba(239, 68, 68, 0.15)',
                color: '#ef4444',
                border: '1px solid rgba(239, 68, 68, 0.3)',
                borderRadius: '8px',
                fontSize: '0.82rem',
                fontWeight: '700',
                cursor: 'pointer'
              }}
            >
              <LogOut size={15} />
              <span>Logout</span>
            </button>
          </div>
        </div>

        {/* Mobile Left Sidebar Opener Bar */}
        <div className="admin-mobile-nav-bar" style={{
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.75rem',
          padding: '0.85rem 1rem',
          backgroundColor: 'var(--bg-surface)',
          borderRadius: '14px',
          border: '1.5px solid var(--border-subtle)',
          marginBottom: '1.25rem',
          boxShadow: 'var(--card-shadow)'
        }}>
          <button
            onClick={() => setMobileSidebarOpen(true)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.65rem',
              background: 'none',
              border: 'none',
              color: 'var(--text-primary)',
              cursor: 'pointer',
              padding: 0,
              textAlign: 'left'
            }}
          >
            <div style={{
              width: '36px',
              height: '36px',
              borderRadius: '10px',
              backgroundColor: 'var(--accent-amber)',
              color: '#1C1B1A',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}>
              <Menu size={20} />
            </div>
            <div>
              <div style={{ fontSize: '0.68rem', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-secondary)' }}>
                Left Sidebar Menu
              </div>
              <div style={{ fontSize: '0.92rem', fontWeight: '900', color: 'var(--accent-amber)', lineHeight: '1.2' }}>
                {[
                  { id: 'overview', label: 'Dashboard Overview' },
                  { id: 'orders', label: `Manage Orders (${orders.length})` },
                  { id: 'payment_payout_settings', label: 'Payment & Payout Settings' },
                  { id: 'payments', label: 'Payments & Gateways' },
                  { id: 'finance', label: treasuryMetrics.masterHold ? 'Store Money & Hold (FROZEN)' : 'Store Money & Hold' },
                  { id: 'inventory', label: `Products & Catalog (${catalogProducts.length})` },
                  { id: 'categories', label: `Category Controls (${storeCategories.length})` },
                  { id: 'notifications', label: 'Push Notifications & Alerts' },
                  { id: 'customer_carts', label: `Active Customer Carts (${customerCarts.length})` },
                  { id: 'customers', label: `Customer Accounts (${customers.length})` }
                ].find(t => t.id === activeTab)?.label || 'Dashboard Overview'}
              </div>
            </div>
          </button>
          
          <button
            onClick={() => setMobileSidebarOpen(true)}
            style={{
              padding: '0.45rem 0.8rem',
              backgroundColor: 'var(--accent-amber-subtle)',
              border: '1px solid var(--border-subtle)',
              borderRadius: '8px',
              color: 'var(--accent-amber)',
              fontWeight: '800',
              fontSize: '0.76rem',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.35rem',
              flexShrink: 0
            }}
          >
            <span>All 10 Sections</span>
            <ChevronRight size={14} />
          </button>
        </div>

        {/* Mobile Left Sidebar Drawer */}
        {mobileSidebarOpen && (
          <div style={{ position: 'fixed', inset: 0, zIndex: 999999 }}>
            {/* Backdrop */}
            <div
              style={{
                position: 'fixed',
                inset: 0,
                backgroundColor: 'rgba(0, 0, 0, 0.72)',
                backdropFilter: 'blur(4px)',
                WebkitBackdropFilter: 'blur(4px)',
                zIndex: 999998
              }}
              onClick={() => setMobileSidebarOpen(false)}
            />
            {/* Left Drawer Container */}
            <div
              className="admin-mobile-drawer"
              style={{
                position: 'fixed',
                top: 0,
                left: 0,
                bottom: 0,
                width: '310px',
                maxWidth: '85vw',
                backgroundColor: 'var(--bg-surface)',
                borderRight: '1.5px solid var(--border-subtle)',
                boxShadow: '0 20px 50px rgba(0, 0, 0, 0.75)',
                display: 'flex',
                flexDirection: 'column',
                zIndex: 999999,
                color: 'var(--text-primary)'
              }}
            >
              {/* Drawer Top Header */}
              <div style={{
                padding: '1.25rem 1rem',
                borderBottom: '1px solid var(--border-subtle)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                backgroundColor: 'var(--bg-surface-elevated)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                  <ShieldAlert size={22} color="var(--accent-amber)" />
                  <div>
                    <h3 style={{ fontSize: '0.96rem', fontWeight: '900', color: 'var(--text-primary)', margin: 0 }}>
                      Admin Left Sidebar
                    </h3>
                    <p style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', margin: 0 }}>
                      Payment, Orders & Store Controls
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setMobileSidebarOpen(false)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--text-secondary)',
                    cursor: 'pointer',
                    padding: '4px',
                    display: 'flex',
                    alignItems: 'center'
                  }}
                >
                  <X size={20} />
                </button>
              </div>

              {/* Drawer Vertical Tabs List */}
              <div style={{
                padding: '0.75rem',
                overflowY: 'auto',
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                gap: '0.4rem'
              }}>
                {[
                  { id: 'overview', label: 'Dashboard Overview', icon: TrendingUp },
                  { id: 'orders', label: `Manage Orders (${orders.length})`, icon: ShoppingCart },
                  { id: 'payment_payout_settings', label: 'Payment & Payout Settings', icon: CreditCard, badge: 'Unified' },
                  { id: 'payments', label: 'Payments & Gateways', icon: Landmark, badge: 'SAR' },
                  {
                    id: 'finance',
                    label: treasuryMetrics.masterHold ? 'Store Money & Hold (FROZEN)' : 'Store Money & Hold',
                    icon: Wallet,
                    badge: treasuryMetrics.masterHold ? 'HOLD' : `SAR ${treasuryMetrics.availableForWithdrawal}`
                  },
                  { id: 'inventory', label: `Products & Catalog (${catalogProducts.length})`, icon: Package },
                  { id: 'categories', label: `Category Controls (${storeCategories.length})`, icon: Grid },
                  { id: 'notifications', label: 'Push Notifications & Alerts', icon: Bell, badge: 'FCM' },
                  { id: 'customer_carts', label: `Active Customer Carts (${customerCarts.length})`, icon: ShoppingBag },
                  { id: 'customers', label: `Customer Accounts (${customers.length})`, icon: Users }
                ].map((tab) => {
                  const Icon = tab.icon;
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => {
                        setActiveTab(tab.id);
                        setMobileSidebarOpen(false);
                      }}
                      className={active ? 'admin-nav-item-active' : 'admin-nav-item'}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                        <Icon size={18} color={active ? '#1C1B1A' : 'var(--accent-amber)'} />
                        <span>{tab.label}</span>
                      </div>
                      {tab.badge && (
                        <span style={{
                          fontSize: '0.68rem',
                          fontWeight: '800',
                          padding: '0.15rem 0.45rem',
                          borderRadius: '6px',
                          backgroundColor: active
                            ? 'rgba(0,0,0,0.18)'
                            : (tab.badge === 'HOLD' ? 'rgba(239, 68, 68, 0.2)' : 'var(--accent-amber-subtle)'),
                          color: active
                            ? '#1C1B1A'
                            : (tab.badge === 'HOLD' ? '#ef4444' : 'var(--accent-amber)')
                        }}>
                          {tab.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Drawer Bottom Footer */}
              <div style={{
                padding: '0.85rem 1rem',
                borderTop: '1px solid var(--border-subtle)',
                backgroundColor: 'var(--bg-surface-elevated)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
                  Admin: <strong style={{ color: 'var(--accent-amber)' }}>{user?.email || 'admin@shop.com'}</strong>
                </span>
                <button
                  onClick={() => { setMobileSidebarOpen(false); logout(); navigate('/login'); }}
                  style={{ background: 'none', border: 'none', color: '#ef4444', fontSize: '0.74rem', fontWeight: '800', cursor: 'pointer', padding: 0 }}
                >
                  Logout
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Main 2-Column Responsive Layout: Left Sidebar Navigation & Right Main Content */}
        <div className="admin-layout-container">
          
          {/* Left Vertical Navigation List (Desktop & Tablet) */}
          <aside className="admin-sidebar">
            <div className="admin-sidebar-header" style={{
              padding: '0.35rem 0.65rem 0.75rem',
              borderBottom: '1px solid var(--border-subtle)',
              marginBottom: '0.4rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}>
              <span style={{ fontSize: '0.74rem', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-secondary)' }}>
                Admin Controls
              </span>
              <span style={{ fontSize: '0.68rem', fontWeight: '700', padding: '0.15rem 0.45rem', borderRadius: '6px', backgroundColor: 'var(--accent-amber-subtle)', color: 'var(--accent-amber)' }}>
                10 Sections
              </span>
            </div>

            {[
              { id: 'overview', label: 'Dashboard Overview', icon: TrendingUp },
              { id: 'orders', label: `Manage Orders (${orders.length})`, icon: ShoppingCart },
              { id: 'payment_payout_settings', label: 'Payment & Payout Settings', icon: CreditCard, badge: 'Unified' },
              { id: 'payments', label: 'Payments & Gateways', icon: Landmark, badge: 'SAR' },
              {
                id: 'finance',
                label: treasuryMetrics.masterHold ? 'Store Money & Hold (FROZEN)' : 'Store Money & Hold',
                icon: Wallet,
                badge: treasuryMetrics.masterHold ? 'HOLD' : `SAR ${treasuryMetrics.availableForWithdrawal}`
              },
              { id: 'inventory', label: `Products & Catalog (${catalogProducts.length})`, icon: Package },
              { id: 'categories', label: `Category Controls (${storeCategories.length})`, icon: Grid },
              { id: 'notifications', label: 'Push Notifications & Alerts', icon: Bell, badge: 'FCM' },
              { id: 'customer_carts', label: `Active Customer Carts (${customerCarts.length})`, icon: ShoppingBag },
              { id: 'customers', label: `Customer Accounts (${customers.length})`, icon: Users }
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={active ? 'admin-nav-item-active' : 'admin-nav-item'}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                    <Icon size={18} color={active ? '#1C1B1A' : 'var(--accent-amber)'} />
                    <span>{tab.label}</span>
                  </div>
                  {tab.badge && (
                    <span style={{
                      fontSize: '0.68rem',
                      fontWeight: '800',
                      padding: '0.15rem 0.45rem',
                      borderRadius: '6px',
                      backgroundColor: active
                        ? 'rgba(0,0,0,0.18)'
                        : (tab.badge === 'HOLD' ? 'rgba(239, 68, 68, 0.2)' : 'var(--accent-amber-subtle)'),
                      color: active
                        ? '#1C1B1A'
                        : (tab.badge === 'HOLD' ? '#ef4444' : 'var(--accent-amber)')
                    }}>
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </aside>

          {/* Right Column: Tab View Panels */}
          <main className="admin-main-content" style={{ minWidth: 0 }}>

        {/* ============================================================== */}
        {/* TAB 1: EXECUTIVE OVERVIEW & VISUAL ANALYTICS                   */}
        {/* ============================================================== */}
        {activeTab === 'overview' && (
          <div>
            {/* Master Account Hold Banner Alert if active */}
            {treasuryMetrics.masterHold && (
              <div style={{
                backgroundColor: '#fef2f2',
                border: '2px solid #ef4444',
                borderRadius: '14px',
                padding: '1rem 1.35rem',
                marginBottom: '1.5rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '1rem',
                boxShadow: '0 4px 15px rgba(239,68,68,0.1)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                  <div style={{ width: '40px', height: '40px', borderRadius: '10px', backgroundColor: 'rgba(239, 68, 68, 0.25)', color: '#ef4444', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Lock size={22} />
                  </div>
                  <div>
                    <div style={{ fontWeight: '900', color: '#f87171', fontSize: '0.98rem' }}>
                      Store Sales Revenue is Currently ON HOLD (Funds Frozen)
                    </div>
                    <div style={{ fontSize: '0.82rem', color: '#b91c1c', marginTop: '2px' }}>
                      {treasuryMetrics.masterHoldReason || 'All store payout disbursements are frozen by Admin.'}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('finance')}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    padding: '0.55rem 1.15rem',
                    borderRadius: '8px',
                    backgroundColor: '#dc2626',
                    color: '#ffffff',
                    border: 'none',
                    fontWeight: '800',
                    fontSize: '0.82rem',
                    cursor: 'pointer'
                  }}
                >
                  <Landmark size={15} />
                  <span>Manage Store Funds & Hold →</span>
                </button>
              </div>
            )}

            {/* 4 Core Metric KPI Cards */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
              gap: '1.25rem',
              marginBottom: '2rem'
            }}>
              
              {/* Metric 1: Total Revenue */}
              <div style={{
                backgroundColor: 'var(--bg-surface)',
                padding: '1.4rem',
                borderRadius: '16px',
                border: '1.5px solid var(--border-subtle)',
                boxShadow: 'var(--card-shadow)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Total Revenue</span>
                  <div style={{ width: '38px', height: '38px', borderRadius: '10px', backgroundColor: 'var(--accent-amber-subtle)', color: 'var(--accent-amber)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <DollarSign size={20} />
                  </div>
                </div>
                <div style={{ fontSize: '2rem', fontWeight: '900', color: 'var(--accent-amber)', margin: '0.4rem 0 0.2rem' }}>
                  SAR {totalRevenue}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.76rem', color: 'var(--accent-sage)', fontWeight: '700' }}>
                  <ArrowUpRight size={15} />
                  <span>+18.4% this week</span>
                </div>
              </div>

              {/* Metric 2: Total Orders */}
              <div style={{
                backgroundColor: 'var(--bg-surface)',
                padding: '1.4rem',
                borderRadius: '16px',
                border: '1.5px solid var(--border-subtle)',
                boxShadow: 'var(--card-shadow)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Orders Processed</span>
                  <div style={{ width: '38px', height: '38px', borderRadius: '10px', backgroundColor: 'var(--accent-amber-subtle)', color: 'var(--accent-amber)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <ShoppingCart size={20} />
                  </div>
                </div>
                <div style={{ fontSize: '2rem', fontWeight: '900', color: 'var(--text-primary)', margin: '0.4rem 0 0.2rem' }}>
                  {orders.length} Orders
                </div>
                <div style={{ fontSize: '0.76rem', color: 'var(--accent-amber)', fontWeight: '700' }}>
                  {pendingOrdersCount} pending • {readyOrdersCount} ready for pickup
                </div>
              </div>

              {/* Metric 3: Inventory Units */}
              <div style={{
                backgroundColor: 'var(--bg-surface)',
                padding: '1.4rem',
                borderRadius: '16px',
                border: '1.5px solid var(--border-subtle)',
                boxShadow: 'var(--card-shadow)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Stock Items</span>
                  <div style={{ width: '38px', height: '38px', borderRadius: '10px', backgroundColor: 'rgba(56, 189, 248, 0.15)', color: '#38bdf8', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Package size={20} />
                  </div>
                </div>
                <div style={{ fontSize: '2rem', fontWeight: '900', color: 'var(--text-primary)', margin: '0.4rem 0 0.2rem' }}>
                  {catalogProducts.length} Products
                </div>
                <div style={{ fontSize: '0.76rem', color: lowStockItems.length > 0 ? '#ef4444' : 'var(--accent-sage)', fontWeight: '700' }}>
                  {lowStockItems.length > 0 ? `${lowStockItems.length} items low stock` : 'All items well stocked'}
                </div>
              </div>

              {/* Metric 4: Customer Satisfaction */}
              <div style={{
                backgroundColor: 'var(--bg-surface)',
                padding: '1.4rem',
                borderRadius: '16px',
                border: '1.5px solid var(--border-subtle)',
                boxShadow: 'var(--card-shadow)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Order Satisfaction</span>
                  <div style={{ width: '38px', height: '38px', borderRadius: '10px', backgroundColor: 'rgba(34, 197, 94, 0.15)', color: '#22c55e', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <CheckCircle size={20} />
                  </div>
                </div>
                <div style={{ fontSize: '2rem', fontWeight: '900', color: 'var(--accent-sage)', margin: '0.4rem 0 0.2rem' }}>
                  99.2%
                </div>
                <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                  Zero return disputes reported
                </div>
              </div>

            </div>

            {/* Visual Analytics Row: 7-Day Performance & Category Breakdown */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
              gap: '1.5rem',
              marginBottom: '2rem'
            }}>
              {/* Daily Sales Bar Chart */}
              <div style={{
                backgroundColor: 'var(--bg-surface)',
                borderRadius: '16px',
                border: '1.5px solid var(--border-subtle)',
                padding: '1.5rem',
                boxShadow: 'var(--card-shadow)'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                  <div>
                    <h3 style={{ fontSize: '1.05rem', fontWeight: '800', color: 'var(--text-primary)', margin: 0 }}>
                      Daily Revenue Performance
                    </h3>
                    <p style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', margin: '2px 0 0' }}>Last 7 Days (SAR)</p>
                  </div>
                  <span style={{ fontSize: '0.78rem', color: 'var(--accent-amber)', fontWeight: '700' }}>Average: SAR 82.500 / day</span>
                </div>

                {/* Pure CSS Bar Chart */}
                <div style={{
                  display: 'flex',
                  alignItems: 'flex-end',
                  justifyContent: 'space-between',
                  height: '180px',
                  paddingTop: '1rem',
                  gap: '0.75rem',
                  borderBottom: '1px solid var(--border-subtle)'
                }}>
                  {[
                    { day: 'Sat', val: 78, amt: '78.500' },
                    { day: 'Sun', val: 120, amt: '120.000' },
                    { day: 'Mon', val: 95, amt: '95.000' },
                    { day: 'Tue', val: 65, amt: '65.500' },
                    { day: 'Wed', val: 140, amt: '140.000' },
                    { day: 'Thu', val: 165, amt: '165.500' },
                    { day: 'Fri', val: 110, amt: '110.000' }
                  ].map((bar, idx) => (
                    <div key={idx} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100%', justifyContent: 'flex-end' }}>
                      <span style={{ fontSize: '0.68rem', fontWeight: '700', color: 'var(--accent-amber)', marginBottom: '4px' }}>
                        {bar.amt}
                      </span>
                      <div
                        style={{
                          width: '100%',
                          maxWidth: '36px',
                          height: `${(bar.val / 170) * 100}%`,
                          background: idx === 5 ? 'var(--accent-amber)' : 'linear-gradient(180deg, var(--accent-amber) 0%, rgba(234, 179, 8, 0.4) 100%)',
                          borderRadius: '6px 6px 0 0',
                          transition: 'height 0.3s ease'
                        }}
                        title={`SAR ${bar.amt}`}
                      />
                      <span style={{ fontSize: '0.74rem', color: 'var(--text-secondary)', marginTop: '6px', fontWeight: '600' }}>
                        {bar.day}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Department Sales Breakdown */}
              <div style={{
                backgroundColor: 'var(--bg-surface)',
                borderRadius: '16px',
                border: '1.5px solid var(--border-subtle)',
                padding: '1.5rem',
                boxShadow: 'var(--card-shadow)'
              }}>
                <h3 style={{ fontSize: '1.05rem', fontWeight: '800', color: 'var(--text-primary)', margin: '0 0 1.25rem' }}>
                  Sales by Category Share
                </h3>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem' }}>
                  {[
                    { name: 'Apparel & Clothing', pct: 44, color: 'var(--accent-amber)' },
                    { name: 'Footwear & Shoes', pct: 22, color: 'var(--accent-sage)' },
                    { name: 'Books & Stationery', pct: 18, color: '#38bdf8' },
                    { name: 'Bags & Luggage', pct: 10, color: '#f59e0b' },
                    { name: 'Dining, Wellness & Tech Gear', pct: 6, color: '#ec4899' }
                  ].map((cat, idx) => (
                    <div key={idx}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', fontWeight: '700', marginBottom: '4px' }}>
                        <span style={{ color: 'var(--text-primary)' }}>{cat.name}</span>
                        <span style={{ color: cat.color }}>{cat.pct}%</span>
                      </div>
                      <div style={{ width: '100%', height: '8px', backgroundColor: 'var(--bg-input)', borderRadius: '9999px', overflow: 'hidden' }}>
                        <div style={{ width: `${cat.pct}%`, height: '100%', backgroundColor: cat.color, borderRadius: '9999px' }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Recent Orders Snapshot */}
            <div style={{
              backgroundColor: 'var(--bg-surface)',
              borderRadius: '16px',
              border: '1.5px solid var(--border-subtle)',
              padding: '1.5rem',
              boxShadow: 'var(--card-shadow)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                <h3 style={{ fontSize: '1.1rem', fontWeight: '800', color: 'var(--text-primary)', margin: 0 }}>
                  Recent Customer Orders
                </h3>
                <button
                  onClick={() => setActiveTab('orders')}
                  style={{ background: 'none', border: 'none', color: 'var(--accent-amber)', fontWeight: '800', fontSize: '0.85rem', cursor: 'pointer' }}
                >
                  View All Orders →
                </button>
              </div>

              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.86rem', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ backgroundColor: 'var(--bg-surface-elevated)', borderBottom: '2px solid var(--border-subtle)', color: 'var(--text-secondary)' }}>
                      <th style={{ padding: '0.75rem 1rem' }}>Order Ref</th>
                      <th style={{ padding: '0.75rem 1rem' }}>Customer</th>
                      <th style={{ padding: '0.75rem 1rem' }}>Items Summary</th>
                      <th style={{ padding: '0.75rem 1rem' }}>Payment</th>
                      <th style={{ padding: '0.75rem 1rem' }}>Amount</th>
                      <th style={{ padding: '0.75rem 1rem' }}>Status</th>
                      <th style={{ padding: '0.75rem 1rem' }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.slice(0, 4).map((o) => (
                      <tr key={o.id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                        <td style={{ padding: '0.85rem 1rem', fontWeight: '800', color: 'var(--accent-amber)' }}>
                          #{o.orderNumber}
                        </td>
                        <td style={{ padding: '0.85rem 1rem' }}>
                          <div style={{ fontWeight: '700', color: 'var(--text-primary)' }}>{o.customerName}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{o.customerPhone}</div>
                        </td>
                        <td style={{ padding: '0.85rem 1rem', color: 'var(--text-secondary)' }}>
                          {o.itemsSummary}
                        </td>
                        <td style={{ padding: '0.85rem 1rem' }}>
                          <span style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.3rem',
                            fontSize: '0.76rem',
                            fontWeight: '700',
                            color: o.paymentMethod === 'Debit Card' ? '#15803d' : '#854d0e',
                            backgroundColor: o.paymentMethod === 'Debit Card' ? '#dcfce7' : '#fef9c3',
                            padding: '0.2rem 0.55rem',
                            borderRadius: '6px'
                          }}>
                            {o.paymentMethod === 'Debit Card' ? <CreditCard size={12} /> : <Banknote size={12} />}
                            {o.paymentMethod}
                          </span>
                        </td>
                        <td style={{ padding: '0.85rem 1rem', fontWeight: '800', color: '#800020' }}>
                          SAR {o.totalAmount}
                        </td>
                        <td style={{ padding: '0.85rem 1rem' }}>
                          <span style={{
                            padding: '0.25rem 0.65rem',
                            borderRadius: '9999px',
                            fontSize: '0.72rem',
                            fontWeight: '800',
                            backgroundColor: o.status === 'COMPLETED' ? '#dcfce7' : o.status === 'READY_FOR_PICKUP' ? '#dbeafe' : '#fef3c7',
                            color: o.status === 'COMPLETED' ? '#15803d' : o.status === 'READY_FOR_PICKUP' ? '#1d4ed8' : '#b45309'
                          }}>
                            {o.status}
                          </span>
                        </td>
                        <td style={{ padding: '0.85rem 1rem' }}>
                          <select
                            value={o.status}
                            onChange={(e) => handleUpdateStatus(o.id, e.target.value)}
                            style={{
                              padding: '0.35rem 0.55rem',
                              borderRadius: '6px',
                              border: '1px solid #d1d5db',
                              fontSize: '0.78rem',
                              cursor: 'pointer'
                            }}
                          >
                            <option value="PENDING">PENDING</option>
                            <option value="PROCESSING">PROCESSING</option>
                            <option value="READY_FOR_PICKUP">READY FOR PICKUP</option>
                            <option value="COMPLETED">COMPLETED</option>
                            <option value="CANCELLED">CANCELLED</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}


        {/* ============================================================== */}
        {/* TAB 2: FULL ORDERS MANAGEMENT                                 */}
        {/* ============================================================== */}
        {activeTab === 'orders' && (
          <div style={{
            backgroundColor: 'var(--bg-surface)',
            borderRadius: '16px',
            border: '1.5px solid var(--border-subtle)',
            padding: '1.5rem',
            boxShadow: 'var(--card-shadow)',
            color: 'var(--text-primary)'
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '1rem',
              marginBottom: '1.5rem'
            }}>
              <div>
                <h2 style={{ fontSize: '1.25rem', fontWeight: '900', color: 'var(--text-primary)', margin: 0 }}>
                  Orders Fulfillment & Tracking
                </h2>
                <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', margin: '3px 0 0' }}>
                  Manage payment statuses, delivery confirmations, and dispatch notes.
                </p>
              </div>

              {/* Order Search Input */}
              <div style={{ position: 'relative', width: '280px' }}>
                <Search size={16} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
                <input
                  type="text"
                  placeholder="Search order ref, customer, phone..."
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '0.5rem 0.75rem 0.5rem 2.25rem',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: '8px',
                    fontSize: '0.82rem',
                    backgroundColor: 'var(--bg-input)',
                    color: 'var(--text-primary)'
                  }}
                />
              </div>
            </div>

            {/* Filter Pills: Row 1 - Order Status */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', marginBottom: '1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '0.74rem', fontWeight: '800', color: '#6b7280', textTransform: 'uppercase', minWidth: '85px' }}>
                  Status:
                </span>
                {[
                  { id: 'ALL', label: `All Orders (${orders.length})` },
                  { id: 'PENDING', label: `Pending (${orders.filter(o => o.status === 'PENDING').length})` },
                  { id: 'PROCESSING', label: `Processing (${orders.filter(o => o.status === 'PROCESSING').length})` },
                  { id: 'SHIPPED', label: `Shipped (${orders.filter(o => o.status === 'SHIPPED' || o.status === 'OUT_FOR_DELIVERY' || o.status === 'READY_FOR_PICKUP').length})` },
                  { id: 'DELIVERED', label: `Delivered (${orders.filter(o => o.status === 'DELIVERED' || o.status === 'COMPLETED').length})` },
                  { id: 'CANCELLED', label: `Cancelled (${orders.filter(o => o.status === 'CANCELLED').length})` }
                ].map((f) => (
                  <button
                    key={f.id}
                    onClick={() => setOrderFilter(f.id)}
                    style={{
                      padding: '0.35rem 0.85rem',
                      borderRadius: '9999px',
                      fontSize: '0.78rem',
                      fontWeight: '700',
                      border: orderFilter === f.id ? '1px solid var(--accent-amber)' : '1px solid var(--border-subtle)',
                      backgroundColor: orderFilter === f.id ? 'var(--accent-amber)' : 'var(--bg-surface-elevated)',
                      color: orderFilter === f.id ? '#1C1B1A' : 'var(--text-secondary)',
                      cursor: 'pointer'
                    }}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              {/* Filter Pills: Row 2 - Payment Method (Debit Card vs Cash on Delivery) */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '0.74rem', fontWeight: '800', color: 'var(--text-secondary)', textTransform: 'uppercase', minWidth: '85px' }}>
                  Payment:
                </span>
                {[
                  { id: 'ALL', label: `All Payment Methods` },
                  { id: 'DEBIT_CARD', label: `💳 Debit Card Only (${orders.filter(o => !((o.paymentMethod || '').toLowerCase().includes('cash') || (o.paymentMethodCode || '') === 'CASH_ON_DELIVERY')).length})` },
                  { id: 'CASH_ON_DELIVERY', label: `💵 Cash on Delivery (COD) (${orders.filter(o => ((o.paymentMethod || '').toLowerCase().includes('cash') || (o.paymentMethodCode || '') === 'CASH_ON_DELIVERY')).length})` }
                ].map((pf) => (
                  <button
                    key={pf.id}
                    onClick={() => setOrderPaymentFilter(pf.id)}
                    style={{
                      padding: '0.35rem 0.85rem',
                      borderRadius: '9999px',
                      fontSize: '0.78rem',
                      fontWeight: '700',
                      border: orderPaymentFilter === pf.id ? '1.5px solid var(--accent-amber)' : '1px solid var(--border-subtle)',
                      backgroundColor: orderPaymentFilter === pf.id ? 'var(--accent-amber-subtle)' : 'var(--bg-surface-elevated)',
                      color: orderPaymentFilter === pf.id ? 'var(--accent-amber)' : 'var(--text-secondary)',
                      cursor: 'pointer'
                    }}
                  >
                    {pf.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Full Orders Table with Courier & Tracking Inputs */}
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.86rem', textAlign: 'left' }}>
                <thead>
                  <tr style={{ backgroundColor: 'var(--bg-surface-elevated)', borderBottom: '2px solid var(--border-subtle)', color: 'var(--text-secondary)' }}>
                    <th style={{ padding: '0.75rem 0.85rem' }}>Order Ref</th>
                    <th style={{ padding: '0.75rem 0.85rem' }}>Customer</th>
                    <th style={{ padding: '0.75rem 0.85rem' }}>Payment Method</th>
                    <th style={{ padding: '0.75rem 0.85rem' }}>Payment Status</th>
                    <th style={{ padding: '0.75rem 0.85rem' }}>Order Status</th>
                    <th style={{ padding: '0.75rem 0.85rem' }}>Courier & Tracking</th>
                    <th style={{ padding: '0.75rem 0.85rem' }}>Total</th>
                    <th style={{ padding: '0.75rem 0.85rem', textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOrders.map((o) => {
                    const isPaid = o.paymentStatus === 'PAID' || o.paymentStatus === 'Paid';
                    const isCod = (o.paymentMethod || '').toLowerCase().includes('cash') || (o.paymentMethodCode || '') === 'CASH_ON_DELIVERY';

                    return (
                      <tr key={o.id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                        <td style={{ padding: '0.85rem', fontWeight: '800', color: 'var(--accent-amber)' }}>
                          #{o.orderNumber}
                          <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', fontWeight: '500' }}>{o.createdAt || o.date}</div>
                        </td>
                        <td style={{ padding: '0.85rem' }}>
                          <div style={{ fontWeight: '700', color: 'var(--text-primary)' }}>{o.customerName}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{o.customerPhone}</div>
                        </td>
                        <td style={{ padding: '0.85rem' }}>
                          <span style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.35rem',
                            fontSize: '0.76rem',
                            fontWeight: '700',
                            color: !isCod ? '#15803d' : '#854d0e',
                            backgroundColor: !isCod ? '#dcfce7' : '#fef9c3',
                            padding: '0.2rem 0.55rem',
                            borderRadius: '6px'
                          }}>
                            {!isCod ? <CreditCard size={13} /> : <Banknote size={13} />}
                            {isCod ? 'Cash on Delivery (COD)' : (o.paymentMethod || 'Debit Card')}
                          </span>
                        </td>
                        <td style={{ padding: '0.85rem' }}>
                          <span style={{
                            display: 'inline-block',
                            padding: '0.2rem 0.6rem',
                            borderRadius: '6px',
                            fontSize: '0.74rem',
                            fontWeight: '800',
                            backgroundColor: isPaid ? '#dcfce7' : '#fef3c7',
                            color: isPaid ? '#15803d' : '#b45309',
                            border: `1px solid ${isPaid ? '#bbf7d0' : '#fde68a'}`
                          }}>
                            {isPaid ? 'Paid' : 'Pending (COD)'}
                          </span>
                        </td>
                        <td style={{ padding: '0.85rem' }}>
                          <span style={{
                            padding: '0.25rem 0.65rem',
                            borderRadius: '9999px',
                            fontSize: '0.72rem',
                            fontWeight: '800',
                            backgroundColor: (o.status === 'DELIVERED' || o.status === 'COMPLETED') ? '#dcfce7' : (o.status === 'SHIPPED' || o.status === 'OUT_FOR_DELIVERY' || o.status === 'READY_FOR_PICKUP') ? '#dbeafe' : o.status === 'CANCELLED' ? '#fee2e2' : '#fef3c7',
                            color: (o.status === 'DELIVERED' || o.status === 'COMPLETED') ? '#15803d' : (o.status === 'SHIPPED' || o.status === 'OUT_FOR_DELIVERY' || o.status === 'READY_FOR_PICKUP') ? '#1d4ed8' : o.status === 'CANCELLED' ? '#dc2626' : '#b45309'
                          }}>
                            {o.status}
                          </span>
                        </td>
                        <td style={{ padding: '0.85rem' }}>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                            <div style={{ fontWeight: '700', fontSize: '0.8rem', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                              <Truck size={13} color="var(--accent-amber)" />
                              <span>{o.courierName || 'Oman Express Courier'}</span>
                            </div>
                            <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
                              Track: <strong style={{ color: 'var(--accent-amber)' }}>{o.trackingCode || `OMN-EXP-${o.orderNumber?.replace(/[^0-9]/g, '').slice(-5) || '1001'}`}</strong>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingCourierModal(o);
                                setCourierNameInput(o.courierName || 'Oman Express Courier');
                                setTrackingCodeInput(o.trackingCode || `OMN-EXP-${o.orderNumber?.replace(/[^0-9]/g, '').slice(-5) || '1001'}`);
                              }}
                              style={{
                                alignSelf: 'flex-start',
                                marginTop: '2px',
                                background: 'none',
                                border: 'none',
                                color: 'var(--accent-amber)',
                                fontSize: '0.72rem',
                                fontWeight: '700',
                                cursor: 'pointer',
                                padding: 0,
                                textDecoration: 'underline'
                              }}
                            >
                              Edit Courier / Tracking
                            </button>
                          </div>
                        </td>
                        <td style={{ padding: '0.85rem', fontWeight: '900', color: 'var(--accent-amber)' }}>
                          SAR {o.totalAmount}
                        </td>
                        <td style={{ padding: '0.85rem', textAlign: 'right' }}>
                          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                            {/* Status Selector Dropdown */}
                            <select
                              value={o.status}
                              onChange={(e) => handleUpdateStatus(o.id, e.target.value)}
                              style={{
                                padding: '0.35rem 0.55rem',
                                borderRadius: '6px',
                                border: '1px solid #d1d5db',
                                fontSize: '0.76rem',
                                fontWeight: '600',
                                cursor: 'pointer'
                              }}
                            >
                              <option value="PENDING">Pending</option>
                              <option value="PROCESSING">Processing</option>
                              <option value="SHIPPED">Shipped</option>
                              <option value="DELIVERED">Delivered</option>
                              <option value="CANCELLED">Cancelled</option>
                            </select>

                            {/* Confirm COD Cash Collection button if not paid */}
                            {!isPaid && isCod && (
                              <button
                                type="button"
                                onClick={() => handleMarkCodAsPaid(o)}
                                title="Mark COD Order as Paid once cash is collected"
                                style={{
                                  padding: '0.35rem 0.65rem',
                                  borderRadius: '6px',
                                  border: 'none',
                                  backgroundColor: '#16a34a',
                                  color: '#ffffff',
                                  fontSize: '0.74rem',
                                  fontWeight: '800',
                                  cursor: 'pointer',
                                  whiteSpace: 'nowrap',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '0.3rem',
                                  boxShadow: '0 2px 6px rgba(22, 163, 74, 0.25)'
                                }}
                              >
                                <CheckCircle2 size={13} />
                                <span>Mark Paid (Cash Collected)</span>
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* UNIFIED PAYMENT & MERCHANT PAYOUT SETTINGS                     */}
        {/* ============================================================== */}
        {activeTab === 'payment_payout_settings' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            
            {/* Header Description */}
            <div style={{
              backgroundColor: 'var(--bg-surface)',
              borderRadius: '16px',
              padding: '1.5rem',
              border: '1.5px solid var(--border-subtle)',
              boxShadow: 'var(--card-shadow)',
              color: 'var(--text-primary)'
            }}>
              <h2 style={{ fontSize: '1.35rem', fontWeight: '900', color: 'var(--text-primary)', margin: '0 0 0.35rem' }}>
                Unified Payment & Merchant Payout Settings
              </h2>
              <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.5 }}>
                Configure customer checkout payment options, payment gateway API keys, and link the shop owner's bank account or debit card to fetch income and manage wallet payouts.
              </p>
            </div>

            {/* ── SECTION 1: CUSTOMER CHECKOUT SETTINGS ── */}
            <div style={{
              backgroundColor: 'var(--bg-surface)',
              borderRadius: '16px',
              padding: '1.75rem',
              border: '1.5px solid var(--border-subtle)',
              boxShadow: 'var(--card-shadow)',
              color: 'var(--text-primary)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '0.75rem' }}>
                <CreditCard size={20} color="var(--accent-amber)" />
                <h3 style={{ fontSize: '1.15rem', fontWeight: '800', color: 'var(--text-primary)', margin: 0 }}>
                  Section 1: Customer Checkout Settings
                </h3>
              </div>

              <form onSubmit={handleSaveCheckoutSettings}>
                {/* Method Toggles */}
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                  gap: '1.25rem',
                  marginBottom: '1.5rem'
                }}>
                  {/* Toggle 1: Debit Card */}
                  <div style={{
                    padding: '1.25rem',
                    borderRadius: '12px',
                    border: checkoutSettingsForm.debitCardEnabled ? '2px solid var(--accent-sage)' : '1px solid var(--border-subtle)',
                    backgroundColor: checkoutSettingsForm.debitCardEnabled ? 'var(--accent-sage-subtle)' : 'var(--bg-input)'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: '800', fontSize: '0.95rem', color: 'var(--text-primary)' }}>
                        <CreditCard size={18} color="var(--accent-sage)" />
                        <span>Debit Card Payments</span>
                      </div>
                      <label style={{ position: 'relative', display: 'inline-block', width: '48px', height: '26px' }}>
                        <input
                          type="checkbox"
                          checked={checkoutSettingsForm.debitCardEnabled}
                          onChange={(e) => setCheckoutSettingsForm({ ...checkoutSettingsForm, debitCardEnabled: e.target.checked })}
                          style={{ opacity: 0, width: 0, height: 0 }}
                        />
                        <span style={{
                          position: 'absolute',
                          cursor: 'pointer',
                          top: 0, left: 0, right: 0, bottom: 0,
                          backgroundColor: checkoutSettingsForm.debitCardEnabled ? 'var(--accent-sage)' : 'var(--border-subtle)',
                          borderRadius: '34px',
                          transition: '0.2s'
                        }} />
                      </label>
                    </div>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.4 }}>
                      Allow customers to enter Debit Card number, expiry, and CVC with 3D-Secure bank verification.
                    </p>
                  </div>

                  {/* Toggle 2: Cash on Delivery (COD) */}
                  <div style={{
                    padding: '1.25rem',
                    borderRadius: '12px',
                    border: checkoutSettingsForm.codEnabled ? '2px solid var(--accent-amber)' : '1px solid var(--border-subtle)',
                    backgroundColor: checkoutSettingsForm.codEnabled ? 'var(--accent-amber-subtle)' : 'var(--bg-input)'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: '800', fontSize: '0.95rem', color: 'var(--text-primary)' }}>
                        <Banknote size={18} color="var(--accent-amber)" />
                        <span>Cash on Delivery (COD)</span>
                      </div>
                      <label style={{ position: 'relative', display: 'inline-block', width: '48px', height: '26px' }}>
                        <input
                          type="checkbox"
                          checked={checkoutSettingsForm.codEnabled}
                          onChange={(e) => setCheckoutSettingsForm({ ...checkoutSettingsForm, codEnabled: e.target.checked })}
                          style={{ opacity: 0, width: 0, height: 0 }}
                        />
                        <span style={{
                          position: 'absolute',
                          cursor: 'pointer',
                          top: 0, left: 0, right: 0, bottom: 0,
                          backgroundColor: checkoutSettingsForm.codEnabled ? '#d97706' : '#cbd5e1',
                          borderRadius: '34px',
                          transition: '0.2s'
                        }} />
                      </label>
                    </div>
                    <p style={{ fontSize: '0.8rem', color: '#4b5563', margin: 0, lineHeight: 1.4 }}>
                      Allow customers to place orders without upfront payment. Order status is set to Processing and payment is Pending (COD).
                    </p>
                  </div>
                </div>

                {/* API Keys & COD Fee */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem', marginBottom: '1.5rem' }}>
                  {/* Public Key */}
                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '800', color: '#374151', marginBottom: '0.35rem' }}>
                      Payment Gateway Public Key (Client ID)
                    </label>
                    <input
                      type="text"
                      value={checkoutSettingsForm.gatewayPublicKey || ''}
                      onChange={(e) => setCheckoutSettingsForm({ ...checkoutSettingsForm, gatewayPublicKey: e.target.value })}
                      placeholder="pk_live_xxxxxxxxxxxxxxxxxxxx"
                      style={{
                        width: '100%',
                        padding: '0.65rem 0.85rem',
                        borderRadius: '8px',
                        border: '1px solid #d1d5db',
                        fontSize: '0.85rem',
                        boxSizing: 'border-box'
                      }}
                    />
                  </div>

                  {/* Secret Key */}
                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '800', color: '#374151', marginBottom: '0.35rem' }}>
                      Payment Gateway Secret Key (Private API Key)
                    </label>
                    <input
                      type="password"
                      value={checkoutSettingsForm.gatewaySecretKey || ''}
                      onChange={(e) => setCheckoutSettingsForm({ ...checkoutSettingsForm, gatewaySecretKey: e.target.value })}
                      placeholder="sk_live_xxxxxxxxxxxxxxxxxxxx"
                      style={{
                        width: '100%',
                        padding: '0.65rem 0.85rem',
                        borderRadius: '8px',
                        border: '1px solid #d1d5db',
                        fontSize: '0.85rem',
                        boxSizing: 'border-box'
                      }}
                    />
                  </div>

                  {/* Webhook Secret */}
                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '800', color: '#374151', marginBottom: '0.35rem' }}>
                      Webhook Signing Secret
                    </label>
                    <input
                      type="text"
                      value={checkoutSettingsForm.webhookSecret || ''}
                      onChange={(e) => setCheckoutSettingsForm({ ...checkoutSettingsForm, webhookSecret: e.target.value })}
                      placeholder="whsec_xxxxxxxxxxxxxxxxxxxx"
                      style={{
                        width: '100%',
                        padding: '0.65rem 0.85rem',
                        borderRadius: '8px',
                        border: '1px solid #d1d5db',
                        fontSize: '0.85rem',
                        boxSizing: 'border-box'
                      }}
                    />
                  </div>

                  {/* Optional COD Handling Fee */}
                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '800', color: '#374151', marginBottom: '0.35rem' }}>
                      Optional COD Extra Handling Fee (SAR)
                    </label>
                    <input
                      type="number"
                      step="0.100"
                      min="0"
                      value={checkoutSettingsForm.codExtraFee || 0}
                      onChange={(e) => setCheckoutSettingsForm({ ...checkoutSettingsForm, codExtraFee: parseFloat(e.target.value) || 0 })}
                      placeholder="0.000"
                      style={{
                        width: '100%',
                        padding: '0.65rem 0.85rem',
                        borderRadius: '8px',
                        border: '1px solid #d1d5db',
                        fontSize: '0.85rem',
                        boxSizing: 'border-box'
                      }}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  style={{
                    padding: '0.75rem 1.75rem',
                    backgroundColor: '#800020',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '8px',
                    fontWeight: '800',
                    fontSize: '0.88rem',
                    cursor: 'pointer',
                    boxShadow: '0 3px 10px rgba(128, 0, 32, 0.25)'
                  }}
                >
                  Save Checkout Settings
                </button>
              </form>
            </div>

            {/* ── SECTION 2: SHOP OWNER PAYOUT ACCOUNT & WALLET (FETCH INCOME) ── */}
            <div style={{
              backgroundColor: 'var(--bg-surface)',
              borderRadius: '16px',
              padding: '1.75rem',
              border: '1.5px solid var(--border-subtle)',
              boxShadow: 'var(--card-shadow)',
              color: 'var(--text-primary)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '0.75rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Landmark size={20} color="var(--accent-amber)" />
                  <h3 style={{ fontSize: '1.15rem', fontWeight: '800', color: 'var(--text-primary)', margin: 0 }}>
                    Section 2: Shop Owner Payout Account & Live Wallet (Fetch Income)
                  </h3>
                </div>

                {/* Withdraw / Fetch Income Button */}
                <button
                  type="button"
                  onClick={() => setShowPayoutModal(true)}
                  disabled={parseFloat(treasuryMetrics.availableForWithdrawal) <= 0 || treasuryMetrics.masterHold}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    padding: '0.75rem 1.5rem',
                    backgroundColor: '#16a34a',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '8px',
                    fontWeight: '800',
                    fontSize: '0.88rem',
                    cursor: (parseFloat(treasuryMetrics.availableForWithdrawal) <= 0 || treasuryMetrics.masterHold) ? 'not-allowed' : 'pointer',
                    opacity: (parseFloat(treasuryMetrics.availableForWithdrawal) <= 0 || treasuryMetrics.masterHold) ? 0.6 : 1,
                    boxShadow: '0 4px 12px rgba(22, 163, 74, 0.3)'
                  }}
                >
                  <ArrowUpRight size={18} />
                  <span>Withdraw / Fetch Income</span>
                </button>
              </div>

              {/* Live Shop Wallet / Balance Dashboard */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: '1.25rem',
                marginBottom: '2rem'
              }}>
                {/* Total Earnings */}
                <div style={{
                  padding: '1.25rem',
                  borderRadius: '12px',
                  backgroundColor: '#f8fafc',
                  border: '1px solid #e2e8f0'
                }}>
                  <div style={{ fontSize: '0.74rem', color: '#64748b', fontWeight: '800', textTransform: 'uppercase' }}>
                    Total Earnings
                  </div>
                  <div style={{ fontSize: '1.75rem', fontWeight: '900', color: 'var(--text-primary)', margin: '0.35rem 0 0.15rem' }}>
                    SAR {treasuryMetrics.grossSales}
                  </div>
                  <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
                    Gross sales revenue from card & cash
                  </span>
                </div>

                {/* Pending COD */}
                <div style={{
                  padding: '1.25rem',
                  borderRadius: '12px',
                  backgroundColor: 'var(--accent-amber-subtle)',
                  border: '1.5px solid var(--border-subtle)'
                }}>
                  <div style={{ fontSize: '0.74rem', color: 'var(--accent-amber)', fontWeight: '800', textTransform: 'uppercase' }}>
                    Pending COD
                  </div>
                  <div style={{ fontSize: '1.75rem', fontWeight: '900', color: 'var(--accent-amber)', margin: '0.35rem 0 0.15rem' }}>
                    SAR {treasuryMetrics.pendingCODFunds}
                  </div>
                  <span style={{ fontSize: '0.75rem', color: '#92400e' }}>
                    Uncollected courier cash on delivery
                  </span>
                </div>

                {/* Available for Payout */}
                <div style={{
                  padding: '1.25rem',
                  borderRadius: '12px',
                  backgroundColor: '#f0fdf4',
                  border: '1.5px solid #86efac'
                }}>
                  <div style={{ fontSize: '0.74rem', color: 'var(--accent-sage)', fontWeight: '800', textTransform: 'uppercase' }}>
                    Available for Payout
                  </div>
                  <div style={{ fontSize: '1.75rem', fontWeight: '900', color: 'var(--accent-sage)', margin: '0.35rem 0 0.15rem' }}>
                    SAR {treasuryMetrics.availableForWithdrawal}
                  </div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: '700' }}>
                    Ready for immediate bank/card transfer
                  </span>
                </div>

                {/* Total Settled / Withdrawn */}
                <div style={{
                  padding: '1.25rem',
                  borderRadius: '12px',
                  backgroundColor: '#fdf2f4',
                  border: '1px solid #fce7f3'
                }}>
                  <div style={{ fontSize: '0.74rem', color: 'var(--accent-amber)', fontWeight: '800', textTransform: 'uppercase' }}>
                    Settled / Withdrawn
                  </div>
                  <div style={{ fontSize: '1.75rem', fontWeight: '900', color: 'var(--accent-amber)', margin: '0.35rem 0 0.15rem' }}>
                    SAR {treasuryMetrics.totalWithdrawn}
                  </div>
                  <span style={{ fontSize: '0.75rem', color: '#9E2A2B' }}>
                    {treasuryMetrics.payouts?.length || 0} successful payouts transferred
                  </span>
                </div>
              </div>

              {/* Link Payout Account Form (Bank Account or Debit Card) */}
              <div style={{
                backgroundColor: '#f9fafb',
                borderRadius: '12px',
                padding: '1.5rem',
                border: '1px solid #e5e7eb'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1.25rem' }}>
                  <div>
                    <h4 style={{ fontSize: '1rem', fontWeight: '800', color: '#111827', margin: '0 0 2px' }}>
                      Linked Merchant Receiving Account
                    </h4>
                    <p style={{ fontSize: '0.8rem', color: '#6b7280', margin: 0 }}>
                      Choose whether customer payment withdrawals are deposited to your Bank Account (IBAN) or linked Debit Card.
                    </p>
                  </div>

                  {/* Method Switcher Tabs */}
                  <div style={{ display: 'flex', gap: '0.4rem', backgroundColor: '#e5e7eb', padding: '3px', borderRadius: '8px' }}>
                    <button
                      type="button"
                      onClick={() => setPayoutAccountForm({ ...payoutAccountForm, method: 'BANK_ACCOUNT' })}
                      style={{
                        padding: '0.4rem 0.85rem',
                        borderRadius: '6px',
                        border: 'none',
                        fontSize: '0.78rem',
                        fontWeight: '700',
                        cursor: 'pointer',
                        backgroundColor: payoutAccountForm.method === 'BANK_ACCOUNT' ? 'var(--accent-amber)' : 'transparent',
                        color: payoutAccountForm.method === 'BANK_ACCOUNT' ? '#1C1B1A' : 'var(--text-secondary)',
                        boxShadow: payoutAccountForm.method === 'BANK_ACCOUNT' ? '0 1px 3px rgba(0,0,0,0.2)' : 'none'
                      }}
                    >
                      Bank Account (IBAN)
                    </button>
                    <button
                      type="button"
                      onClick={() => setPayoutAccountForm({ ...payoutAccountForm, method: 'DEBIT_CARD' })}
                      style={{
                        padding: '0.4rem 0.85rem',
                        borderRadius: '6px',
                        border: 'none',
                        fontSize: '0.78rem',
                        fontWeight: '700',
                        cursor: 'pointer',
                        backgroundColor: payoutAccountForm.method === 'DEBIT_CARD' ? 'var(--accent-amber)' : 'transparent',
                        color: payoutAccountForm.method === 'DEBIT_CARD' ? '#1C1B1A' : 'var(--text-secondary)',
                        boxShadow: payoutAccountForm.method === 'DEBIT_CARD' ? '0 1px 3px rgba(0,0,0,0.2)' : 'none'
                      }}
                    >
                      Debit Card Payout
                    </button>
                  </div>
                </div>

                <form onSubmit={handleSavePayoutAccount}>
                  {payoutAccountForm.method === 'BANK_ACCOUNT' ? (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem', marginBottom: '1.25rem' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', color: '#374151', marginBottom: '0.35rem' }}>
                          Bank Name
                        </label>
                        <input
                          type="text"
                          required
                          value={payoutAccountForm.bankName || ''}
                          onChange={(e) => setPayoutAccountForm({ ...payoutAccountForm, bankName: e.target.value })}
                          placeholder="e.g. Bank Muscat"
                          style={{ width: '100%', padding: '0.6rem 0.8rem', borderRadius: '7px', border: '1px solid #d1d5db', fontSize: '0.85rem', boxSizing: 'border-box' }}
                        />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', color: '#374151', marginBottom: '0.35rem' }}>
                          Account Holder Name
                        </label>
                        <input
                          type="text"
                          required
                          value={payoutAccountForm.accountName || ''}
                          onChange={(e) => setPayoutAccountForm({ ...payoutAccountForm, accountName: e.target.value })}
                          placeholder="e.g. Salalah Uniform Store LLC"
                          style={{ width: '100%', padding: '0.6rem 0.8rem', borderRadius: '7px', border: '1px solid #d1d5db', fontSize: '0.85rem', boxSizing: 'border-box' }}
                        />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', color: '#374151', marginBottom: '0.35rem' }}>
                          IBAN / Account Number
                        </label>
                        <input
                          type="text"
                          required
                          value={payoutAccountForm.iban || ''}
                          onChange={(e) => setPayoutAccountForm({ ...payoutAccountForm, iban: e.target.value })}
                          placeholder="OM92BMUS0123456789012345"
                          style={{ width: '100%', padding: '0.6rem 0.8rem', borderRadius: '7px', border: '1px solid #d1d5db', fontSize: '0.85rem', boxSizing: 'border-box' }}
                        />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', color: '#374151', marginBottom: '0.35rem' }}>
                          SWIFT / BIC Code
                        </label>
                        <input
                          type="text"
                          value={payoutAccountForm.swift || ''}
                          onChange={(e) => setPayoutAccountForm({ ...payoutAccountForm, swift: e.target.value })}
                          placeholder="e.g. BMUSSARX"
                          style={{ width: '100%', padding: '0.6rem 0.8rem', borderRadius: '7px', border: '1px solid #d1d5db', fontSize: '0.85rem', boxSizing: 'border-box' }}
                        />
                      </div>
                    </div>
                  ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem', marginBottom: '1.25rem' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', color: '#374151', marginBottom: '0.35rem' }}>
                          Cardholder Full Name
                        </label>
                        <input
                          type="text"
                          required
                          value={payoutAccountForm.cardHolderName || ''}
                          onChange={(e) => setPayoutAccountForm({ ...payoutAccountForm, cardHolderName: e.target.value })}
                          placeholder="Name on card"
                          style={{ width: '100%', padding: '0.6rem 0.8rem', borderRadius: '7px', border: '1px solid #d1d5db', fontSize: '0.85rem', boxSizing: 'border-box' }}
                        />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', color: '#374151', marginBottom: '0.35rem' }}>
                          Debit Card Last 4 Digits
                        </label>
                        <input
                          type="text"
                          maxLength="4"
                          required
                          value={payoutAccountForm.cardLast4 || ''}
                          onChange={(e) => setPayoutAccountForm({ ...payoutAccountForm, cardLast4: e.target.value.replace(/[^0-9]/g, '') })}
                          placeholder="4821"
                          style={{ width: '100%', padding: '0.6rem 0.8rem', borderRadius: '7px', border: '1px solid #d1d5db', fontSize: '0.85rem', boxSizing: 'border-box' }}
                        />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', color: '#374151', marginBottom: '0.35rem' }}>
                          Card Network
                        </label>
                        <select
                          value={payoutAccountForm.cardBrand || 'OmanNet'}
                          onChange={(e) => setPayoutAccountForm({ ...payoutAccountForm, cardBrand: e.target.value })}
                          style={{ width: '100%', padding: '0.6rem 0.8rem', borderRadius: '7px', border: '1px solid #d1d5db', fontSize: '0.85rem', boxSizing: 'border-box' }}
                        >
                          <option value="OmanNet">OmanNet Debit Switch</option>
                          <option value="Visa">Visa Debit</option>
                          <option value="Mastercard">Mastercard Debit</option>
                        </select>
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', color: '#374151', marginBottom: '0.35rem' }}>
                          Card Expiry (MM/YY)
                        </label>
                        <input
                          type="text"
                          placeholder="MM/YY"
                          value={payoutAccountForm.cardExpiry || ''}
                          onChange={(e) => setPayoutAccountForm({ ...payoutAccountForm, cardExpiry: e.target.value })}
                          style={{ width: '100%', padding: '0.6rem 0.8rem', borderRadius: '7px', border: '1px solid #d1d5db', fontSize: '0.85rem', boxSizing: 'border-box' }}
                        />
                      </div>
                    </div>
                  )}

                  <button
                    type="submit"
                    style={{
                      padding: '0.65rem 1.5rem',
                      backgroundColor: '#111827',
                      color: '#ffffff',
                      border: 'none',
                      borderRadius: '8px',
                      fontWeight: '800',
                      fontSize: '0.84rem',
                      cursor: 'pointer'
                    }}
                  >
                    Update Linked Receiving Account
                  </button>
                </form>
              </div>

            </div>

          </div>
        )}


        {/* ============================================================== */}
        {/* TAB: PAYMENT MANAGEMENT SYSTEM (DASHBOARD, TXNS, ACCOUNTS)     */}
        {/* ============================================================== */}
        {activeTab === 'payments' && (
          <PaymentManagementSection
            onNavigateToOrder={(orderNum) => {
              setActiveTab('orders');
              setOrderSearch(orderNum);
            }}
          />
        )}
        {/* ============================================================== */}
        {activeTab === 'inventory' && (
          <div style={{
            backgroundColor: 'var(--bg-surface)',
            borderRadius: '16px',
            border: '1.5px solid var(--border-subtle)',
            padding: '1.5rem',
            boxShadow: 'var(--card-shadow)',
            color: 'var(--text-primary)'
          }}>
            {/* Top Toolbar */}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '1rem',
              marginBottom: '1.5rem',
              borderBottom: '1.5px solid var(--border-subtle)',
              paddingBottom: '1.25rem'
            }}>
              <div>
                <h2 style={{ fontSize: '1.35rem', fontWeight: '900', color: 'var(--accent-amber)', margin: 0, display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                  <Package size={22} color="var(--accent-amber)" />
                  <span>Products & Catalog Management</span>
                </h2>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', margin: '4px 0 0' }}>
                  Manage multi-product categories, edit prices & options, adjust stock, and add new products or categories.
                </p>
              </div>

              {/* Action Buttons: Add Product, Add Category & Reset Defaults */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => {
                    const preselectedCat = (inventoryFilter !== 'ALL' && inventoryFilter !== 'LOW') ? inventoryFilter : storeCategories[0]?.id;
                    setNewProductForm(buildNewProductForm(preselectedCat));
                    setInlineCatTarget(null);
                    setIsAddModalOpen(true);
                  }}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.45rem',
                    padding: '0.6rem 1.15rem',
                    backgroundColor: 'var(--accent-amber)',
                    color: '#1C1B1A',
                    border: 'none',
                    borderRadius: '8px',
                    fontWeight: '800',
                    fontSize: '0.85rem',
                    cursor: 'pointer',
                    boxShadow: '0 3px 10px rgba(217, 119, 6, 0.25)'
                  }}
                >
                  <Plus size={16} />
                  <span>+ Add Product to Shop</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('categories');
                    setCategoryForm({ ...emptyCategoryForm });
                  }}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    padding: '0.6rem 1rem',
                    backgroundColor: 'var(--bg-surface-elevated)',
                    color: 'var(--accent-amber)',
                    border: '1.5px solid var(--accent-amber)',
                    borderRadius: '8px',
                    fontWeight: '800',
                    fontSize: '0.82rem',
                    cursor: 'pointer'
                  }}
                >
                  <Grid size={14} />
                  <span>+ Add / Manage Categories ({storeCategories.length})</span>
                </button>

                <button
                  type="button"
                  onClick={handleResetCatalog}
                  title="Reset all products and prices back to default catalog"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    padding: '0.6rem 0.95rem',
                    backgroundColor: 'var(--bg-surface-elevated)',
                    color: 'var(--text-secondary)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: '8px',
                    fontWeight: '700',
                    fontSize: '0.8rem',
                    cursor: 'pointer'
                  }}
                >
                  <RefreshCw size={14} />
                  <span>Reset Defaults</span>
                </button>
              </div>
            </div>

            {/* Filter and Search Bar */}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '1rem',
              marginBottom: '1.25rem'
            }}>
              {/* Search Bar */}
              <div style={{ position: 'relative', width: '320px', maxWidth: '100%' }}>
                <Search size={16} style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
                <input
                  type="text"
                  placeholder="Search product name, SKU, or category..."
                  value={inventorySearch}
                  onChange={(e) => setInventorySearch(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '0.55rem 0.85rem 0.55rem 2.4rem',
                    border: '1.5px solid var(--border-subtle)',
                    borderRadius: '8px',
                    fontSize: '0.84rem',
                    outline: 'none',
                    backgroundColor: 'var(--bg-input)',
                    color: 'var(--text-primary)'
                  }}
                />
              </div>

              {/* Status summary */}
              <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                Showing <strong style={{ color: 'var(--text-primary)' }}>{filteredCatalog.length}</strong> of <strong style={{ color: 'var(--text-primary)' }}>{catalogProducts.length}</strong> products
              </div>
            </div>

            {/* Category Filter Chips */}
            <div style={{ display: 'flex', gap: '0.45rem', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
              {[
                { id: 'ALL', label: `All Products (${catalogProducts.length})` },
                { id: 'LOW', label: `⚠️ Low Stock (${lowStockItems.length})` },
                ...storeCategories.map(c => ({
                  id: c.id,
                  label: `${c.icon} ${c.nameEn} (${catalogProducts.filter(p => matchesProductCategory(p, c.id, storeCategories)).length})`
                }))
              ].map((f) => (
                <button
                  key={f.id}
                  onClick={() => setInventoryFilter(f.id)}
                  style={{
                    padding: '0.35rem 0.75rem',
                    borderRadius: '9999px',
                    fontSize: '0.76rem',
                    fontWeight: inventoryFilter === f.id ? '800' : '600',
                    border: inventoryFilter === f.id ? '1.5px solid var(--accent-amber)' : '1px solid var(--border-subtle)',
                    backgroundColor: inventoryFilter === f.id ? 'var(--accent-amber)' : 'var(--bg-surface-elevated)',
                    color: inventoryFilter === f.id ? '#1C1B1A' : 'var(--text-secondary)',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease'
                  }}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {/* Active Category Statement Banner when a specific store category filter is selected */}
            {inventoryFilter !== 'ALL' && inventoryFilter !== 'LOW' && (() => {
              const activeCat = resolveCategoryForProduct(inventoryFilter, storeCategories);
              if (!activeCat) return null;
              return (
                <div style={{
                  backgroundColor: 'var(--accent-amber-subtle)',
                  border: '1.5px solid var(--accent-amber)',
                  borderRadius: '12px',
                  padding: '0.95rem 1.15rem',
                  marginBottom: '1.25rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '0.85rem'
                }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', flex: '1 1 280px', minWidth: 0 }}>
                    <span style={{ fontSize: '1.75rem', lineHeight: 1 }}>{activeCat.icon}</span>
                    <div>
                      <div style={{ fontSize: '0.96rem', fontWeight: '900', color: 'var(--text-primary)' }}>
                        {activeCat.nameEn} <span style={{ fontWeight: '600', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>({filteredCatalog.length} products)</span>
                      </div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-primary)', marginTop: '2px', lineHeight: 1.45 }}>
                        {activeCat.statementEn}
                      </div>
                      <div style={{ fontSize: '0.74rem', color: 'var(--accent-amber)', fontWeight: '800', marginTop: '4px' }}>
                        Option Type: {activeCat.optionLabelEn} • Default: {activeCat.defaultOptions}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setNewProductForm(buildNewProductForm(activeCat.id));
                      setInlineCatTarget(null);
                      setIsAddModalOpen(true);
                    }}
                    style={{
                      padding: '0.5rem 0.95rem',
                      backgroundColor: 'var(--accent-amber)',
                      color: '#1C1B1A',
                      border: 'none',
                      borderRadius: '8px',
                      fontWeight: '800',
                      fontSize: '0.8rem',
                      cursor: 'pointer',
                      whiteSpace: 'nowrap'
                    }}
                  >
                    + Add Product to {activeCat.tagEn || activeCat.nameEn}
                  </button>
                </div>
              );
            })()}

            {/* Products Table with Direct Price & Option Controls */}
            <div style={{ overflowX: 'auto', border: '1px solid var(--border-subtle)', borderRadius: '12px' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.86rem', textAlign: 'left' }}>
                <thead>
                  <tr style={{ backgroundColor: 'var(--bg-surface-elevated)', borderBottom: '2px solid var(--border-subtle)', color: 'var(--text-secondary)' }}>
                    <th style={{ padding: '0.75rem 0.85rem', width: '50px' }}>Photo</th>
                    <th style={{ padding: '0.75rem 1rem' }}>Product Details</th>
                    <th style={{ padding: '0.75rem 1rem' }}>Category</th>
                    <th style={{ padding: '0.75rem 1rem' }}>Base Price</th>
                    <th style={{ padding: '0.75rem 1rem' }}>Options / Variants</th>
                    <th style={{ padding: '0.75rem 1rem' }}>Stock</th>
                    <th style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCatalog.map((item) => {
                    const isLow = (item.stock || 0) <= (item.threshold || 5);
                    const itemCat = resolveCategoryForProduct(item, storeCategories);
                    return (
                      <tr
                        key={item.id}
                        style={{
                          borderBottom: '1px solid var(--border-subtle)',
                          backgroundColor: isLow ? 'rgba(239, 68, 68, 0.08)' : 'transparent',
                          transition: 'background-color 0.15s ease'
                        }}
                      >
                        {/* Thumbnail */}
                        <td style={{ padding: '0.65rem 0.85rem' }}>
                          <img
                            src={item.image || '/products/polo-shirt-front.jpg'}
                            alt=""
                            style={{
                              width: '44px',
                              height: '44px',
                              borderRadius: '8px',
                              objectFit: 'cover',
                              border: '1px solid var(--border-subtle)',
                              backgroundColor: 'var(--bg-input)'
                            }}
                            onError={(e) => { e.target.src = '/products/polo-shirt-front.jpg'; }}
                          />
                        </td>

                        {/* Product Details */}
                        <td style={{ padding: '0.75rem 1rem' }}>
                          <div style={{ fontWeight: '800', color: 'var(--text-primary)', fontSize: '0.9rem' }}>
                            {item.nameEn}
                          </div>
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', direction: 'rtl', textAlign: 'left' }}>
                            {item.nameAr}
                          </div>
                          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontFamily: 'monospace', marginTop: '2px' }}>
                            SKU: {item.sku}
                          </div>
                        </td>

                        {/* Category Tag */}
                        <td style={{ padding: '0.75rem 1rem' }}>
                          <span style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.3rem',
                            fontSize: '0.74rem',
                            fontWeight: '700',
                            backgroundColor: 'var(--accent-amber-subtle)',
                            color: 'var(--accent-amber)',
                            padding: '0.24rem 0.65rem',
                            borderRadius: '6px',
                            border: '1px solid var(--border-subtle)',
                            whiteSpace: 'nowrap'
                          }}>
                            <span>{itemCat?.icon}</span>
                            <span>{itemCat?.nameEn || item.collectionEn || item.category}</span>
                          </span>
                        </td>

                        {/* Price (SAR) */}
                        <td style={{ padding: '0.75rem 1rem' }}>
                          <div style={{ fontWeight: '900', color: 'var(--accent-amber)', fontSize: '0.98rem' }}>
                            SAR {typeof item.price === 'number' ? item.price.toFixed(3) : parseFloat(item.price || 0).toFixed(3)}
                          </div>
                          <button
                            type="button"
                            onClick={() => handleOpenEdit(item)}
                            style={{
                              border: 'none',
                              background: 'none',
                              color: 'var(--accent-amber)',
                              fontSize: '0.72rem',
                              fontWeight: '700',
                              cursor: 'pointer',
                              padding: 0,
                              textDecoration: 'underline'
                            }}
                          >
                            Edit Price
                          </button>
                        </td>

                        {/* Options / Variants */}
                        <td style={{ padding: '0.75rem 1rem', maxWidth: '240px' }}>
                          <div style={{ fontSize: '0.68rem', fontWeight: '700', color: 'var(--text-secondary)', marginBottom: '3px' }}>
                            {item.sizeLabel || itemCat?.optionLabelEn || 'Options'}:
                          </div>
                          <div style={{ display: 'flex', gap: '0.3rem', flexWrap: 'wrap' }}>
                            {Array.isArray(item.sizes) && item.sizes.length > 0 ? (
                              item.sizes.map((sz, idx) => (
                                <span
                                  key={idx}
                                  style={{
                                    fontSize: '0.7rem',
                                    fontWeight: '700',
                                    backgroundColor: 'var(--bg-surface-elevated)',
                                    color: 'var(--text-primary)',
                                    padding: '0.15rem 0.45rem',
                                    borderRadius: '4px',
                                    border: '1px solid var(--border-subtle)'
                                  }}
                                >
                                  {sz}
                                </span>
                              ))
                            ) : (
                              <span style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>Standard</span>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => handleOpenEdit(item)}
                            style={{
                              border: 'none',
                              background: 'none',
                              color: 'var(--accent-amber)',
                              fontSize: '0.72rem',
                              fontWeight: '700',
                              cursor: 'pointer',
                              padding: 0,
                              marginTop: '3px',
                              textDecoration: 'underline'
                            }}
                          >
                            Edit Options
                          </button>
                        </td>

                        {/* Current Stock */}
                        <td style={{ padding: '0.75rem 1rem' }}>
                          <div style={{ fontWeight: '800', fontSize: '0.92rem', color: isLow ? '#ef4444' : 'var(--text-primary)' }}>
                            {item.stock} units
                          </div>
                          {isLow ? (
                            <span style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '0.25rem',
                              fontSize: '0.68rem',
                              fontWeight: '800',
                              color: '#ef4444',
                              backgroundColor: 'rgba(239, 68, 68, 0.15)',
                              padding: '0.15rem 0.45rem',
                              borderRadius: '4px'
                            }}>
                              <AlertTriangle size={11} />
                              LOW STOCK
                            </span>
                          ) : (
                            <span style={{ fontSize: '0.72rem', color: 'var(--accent-sage)', fontWeight: '700' }}>
                              In Stock
                            </span>
                          )}
                        </td>

                        {/* Actions (Edit / Delete) */}
                        <td style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>
                          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
                            <button
                              type="button"
                              onClick={() => handleOpenEdit(item)}
                              title="Edit product price, options, category & details"
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '0.3rem',
                                padding: '0.4rem 0.75rem',
                                backgroundColor: 'var(--bg-surface-elevated)',
                                color: 'var(--accent-amber)',
                                border: '1px solid var(--border-subtle)',
                                borderRadius: '6px',
                                cursor: 'pointer',
                                fontSize: '0.78rem',
                                fontWeight: '700'
                              }}
                            >
                              <Edit2 size={13} />
                              <span>Edit</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => handleDelete(item)}
                              title="Delete product from shop"
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '0.3rem',
                                padding: '0.4rem 0.65rem',
                                backgroundColor: 'rgba(239, 68, 68, 0.15)',
                                color: '#ef4444',
                                border: '1px solid rgba(239, 68, 68, 0.3)',
                                borderRadius: '6px',
                                cursor: 'pointer',
                                fontSize: '0.78rem',
                                fontWeight: '700'
                              }}
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {filteredCatalog.length === 0 && (
                <div style={{ textAlign: 'center', padding: '3.5rem 1rem', color: '#64748b' }}>
                  <Package size={36} color="#94a3b8" style={{ margin: '0 auto 0.75rem' }} />
                  <p style={{ fontWeight: '800', fontSize: '1rem', margin: 0 }}>No products matched your criteria</p>
                  <p style={{ fontSize: '0.82rem', margin: '4px 0 1rem' }}>Try clearing the search or category filter</p>
                  <button
                    onClick={() => { setInventorySearch(''); setInventoryFilter('ALL'); }}
                    style={{
                      padding: '0.45rem 1rem',
                      backgroundColor: '#9E2A2B',
                      color: '#fff',
                      border: 'none',
                      borderRadius: '6px',
                      fontWeight: '700',
                      fontSize: '0.8rem',
                      cursor: 'pointer'
                    }}
                  >
                    Reset Filters
                  </button>
                </div>
              )}
            </div>
          </div>
        )}


        {/* ============================================================== */}
        {/* TAB 4: CATEGORY ACCESS & CONTROLS                              */}
        {/* ============================================================== */}
        {activeTab === 'categories' && (
          <div style={{
            backgroundColor: 'var(--bg-surface)',
            borderRadius: '16px',
            border: '1.5px solid var(--border-subtle)',
            padding: '1.5rem',
            boxShadow: 'var(--card-shadow)',
            color: 'var(--text-primary)'
          }}>
            {/* Header */}
            <div style={{ marginBottom: '1.25rem', borderBottom: '1.5px solid var(--border-subtle)', paddingBottom: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem', flexWrap: 'wrap' }}>
              <div>
                <h2 style={{ fontSize: '1.35rem', fontWeight: '900', color: 'var(--text-primary)', margin: 0, display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                  <Grid size={22} color="var(--accent-amber)" />
                  <span>Store Categories ({storeCategories.length})</span>
                </h2>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', margin: '4px 0 0', maxWidth: '640px' }}>
                  Each category holds many products. Choose a category when adding a product and its statement, option type and default options load automatically.
                </p>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => setCategoryForm({ ...emptyCategoryForm })}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0.55rem 1rem', backgroundColor: 'var(--accent-amber)', color: '#1C1B1A', border: 'none', borderRadius: '8px', fontWeight: '800', fontSize: '0.84rem', cursor: 'pointer' }}
                >
                  <Plus size={15} />
                  <span>Add Category</span>
                </button>
                <button
                  type="button"
                  onClick={handleResetCategories}
                  style={{ padding: '0.55rem 1rem', backgroundColor: 'var(--bg-surface-elevated)', color: 'var(--text-secondary)', border: '1px solid var(--border-subtle)', borderRadius: '8px', fontWeight: '700', fontSize: '0.8rem', cursor: 'pointer' }}
                >
                  Reset Defaults
                </button>
              </div>
            </div>

            {/* Add / Edit Category Form */}
            {categoryForm && (
              <form
                onSubmit={handleSaveCategory}
                style={{
                  backgroundColor: 'var(--bg-surface-elevated)',
                  border: '1.5px solid var(--accent-amber)',
                  borderRadius: '14px',
                  padding: '1.1rem',
                  marginBottom: '1.5rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.9rem'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong style={{ fontSize: '1rem', color: 'var(--text-primary)' }}>
                    {categoryForm.id ? 'Edit Category' : 'New Store Category'}
                  </strong>
                  <button type="button" onClick={() => setCategoryForm(null)} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}>
                    <X size={18} />
                  </button>
                </div>

                <div className="admin-cat-form-grid">
                  <div>
                    <label className="admin-cat-label">Category Name (English) *</label>
                    <input className="admin-cat-input" type="text" required placeholder="e.g. Perfumes & Oud" value={categoryForm.nameEn} onChange={(e) => setCategoryForm({ ...categoryForm, nameEn: e.target.value })} />
                  </div>
                  <div>
                    <label className="admin-cat-label">اسم الفئة (العربية)</label>
                    <input className="admin-cat-input" type="text" dir="rtl" placeholder="مثال: العطور والعود" value={categoryForm.nameAr} onChange={(e) => setCategoryForm({ ...categoryForm, nameAr: e.target.value })} />
                  </div>
                  <div>
                    <label className="admin-cat-label">Store Section</label>
                    <select className="admin-cat-input" value={categoryForm.group} onChange={(e) => setCategoryForm({ ...categoryForm, group: e.target.value })}>
                      {CATEGORY_GROUPS.map(g => (
                        <option key={g.id} value={g.id} style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}>{g.labelEn}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="admin-cat-label">Icon (emoji)</label>
                    <input className="admin-cat-input" type="text" maxLength={4} value={categoryForm.icon} onChange={(e) => setCategoryForm({ ...categoryForm, icon: e.target.value })} />
                  </div>
                  <div>
                    <label className="admin-cat-label">Product Option Type</label>
                    <input className="admin-cat-input" type="text" placeholder="e.g. Bottle Size (ml), Shoe Size, Storage" value={categoryForm.optionLabelEn} onChange={(e) => setCategoryForm({ ...categoryForm, optionLabelEn: e.target.value })} />
                  </div>
                  <div>
                    <label className="admin-cat-label">Default Options (comma-separated)</label>
                    <input className="admin-cat-input" type="text" placeholder="e.g. 50ml, 100ml, 200ml" value={categoryForm.defaultOptions} onChange={(e) => setCategoryForm({ ...categoryForm, defaultOptions: e.target.value })} />
                  </div>
                </div>

                <div>
                  <label className="admin-cat-label">Category Statement (shown to the admin when adding a product here)</label>
                  <textarea className="admin-cat-input" rows={2} placeholder="e.g. Perfumes, oud & skincare — specify bottle volume (ml)." value={categoryForm.statementEn} onChange={(e) => setCategoryForm({ ...categoryForm, statementEn: e.target.value })} />
                </div>

                <div>
                  <label className="admin-cat-label">Category Photo URL</label>
                  <input className="admin-cat-input" type="text" placeholder="/products/healthcare-personal-care.jpg" value={categoryForm.image} onChange={(e) => setCategoryForm({ ...categoryForm, image: e.target.value })} />
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem', flexWrap: 'wrap' }}>
                  <button type="button" onClick={() => setCategoryForm(null)} style={{ padding: '0.6rem 1.1rem', backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)', border: '1px solid var(--border-subtle)', borderRadius: '8px', fontWeight: '700', fontSize: '0.84rem', cursor: 'pointer' }}>
                    Cancel
                  </button>
                  <button type="submit" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0.6rem 1.3rem', backgroundColor: 'var(--accent-amber)', color: '#1C1B1A', border: 'none', borderRadius: '8px', fontWeight: '800', fontSize: '0.86rem', cursor: 'pointer' }}>
                    <Save size={15} />
                    <span>{categoryForm.id ? 'Save Category' : 'Create Category'}</span>
                  </button>
                </div>
              </form>
            )}

            {/* Categories grouped by store section */}
            {groupedCategories.map((group) => (
              <div key={group.id} style={{ marginBottom: '1.75rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.85rem' }}>
                  <span style={{ width: '5px', height: '20px', backgroundColor: 'var(--accent-amber)', borderRadius: '3px' }} />
                  <h3 style={{ fontSize: '1.02rem', fontWeight: '900', margin: 0, color: 'var(--text-primary)' }}>{group.labelEn}</h3>
                  <span style={{ fontSize: '0.74rem', fontWeight: '800', color: 'var(--accent-amber)', backgroundColor: 'var(--accent-amber-subtle)', padding: '0.15rem 0.55rem', borderRadius: '9999px' }}>
                    {group.items.length}
                  </span>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 290px), 1fr))', gap: '1rem' }}>
                  {group.items.map((cat) => {
                    const catProducts = catalogProducts.filter(p => matchesProductCategory(p, cat.id, storeCategories));
                    const totalStock = catProducts.reduce((sum, p) => sum + (p.stock || 0), 0);

                    return (
                      <div
                        key={cat.id}
                        style={{
                          backgroundColor: 'var(--bg-surface-elevated)',
                          border: '1.5px solid var(--border-subtle)',
                          borderRadius: '14px',
                          overflow: 'hidden',
                          display: 'flex',
                          flexDirection: 'column',
                          minWidth: 0
                        }}
                      >
                        <div style={{ height: '110px', backgroundColor: 'var(--bg-input)', display: 'flex', alignItems: 'center', justifyContent: 'center', borderBottom: '1px solid var(--border-subtle)', position: 'relative' }}>
                          <img src={cat.image} alt={cat.nameEn} style={{ maxHeight: '100%', maxWidth: '100%', objectFit: 'contain', padding: '0.5rem' }} onError={(e) => { e.target.style.display = 'none'; }} />
                          <span style={{ position: 'absolute', top: '8px', left: '8px', fontSize: '1.4rem' }}>{cat.icon}</span>
                          {cat.isCustom && (
                            <span style={{ position: 'absolute', top: '8px', right: '8px', fontSize: '0.66rem', fontWeight: '800', color: '#1C1B1A', backgroundColor: 'var(--accent-amber)', padding: '0.15rem 0.5rem', borderRadius: '9999px' }}>
                              Custom
                            </span>
                          )}
                        </div>

                        <div style={{ padding: '0.95rem', display: 'flex', flexDirection: 'column', gap: '0.55rem', flex: 1 }}>
                          <div>
                            <h4 style={{ fontSize: '1rem', fontWeight: '800', margin: 0, color: 'var(--text-primary)' }}>{cat.nameEn}</h4>
                            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', direction: 'rtl', textAlign: 'left', margin: '2px 0 0' }}>{cat.nameAr}</p>
                          </div>

                          <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.45 }}>{cat.statementEn}</p>

                          <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
                            <strong style={{ color: 'var(--accent-amber)' }}>{cat.optionLabelEn}:</strong>{' '}
                            {(cat.defaultOptions || '').split(',').map(s => s.trim()).filter(Boolean).slice(0, 5).join(' · ')}
                          </div>

                          <div style={{ display: 'flex', gap: '0.5rem', fontSize: '0.78rem' }}>
                            <div style={{ flex: 1, padding: '0.45rem 0.6rem', backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', borderRadius: '8px' }}>
                              <div style={{ color: 'var(--text-secondary)' }}>Products</div>
                              <strong style={{ color: 'var(--text-primary)' }}>{catProducts.length}</strong>
                            </div>
                            <div style={{ flex: 1, padding: '0.45rem 0.6rem', backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', borderRadius: '8px' }}>
                              <div style={{ color: 'var(--text-secondary)' }}>Stock</div>
                              <strong style={{ color: totalStock <= 15 ? '#ef4444' : 'var(--accent-sage)' }}>{totalStock} units</strong>
                            </div>
                          </div>

                          <div style={{ display: 'flex', gap: '0.45rem', marginTop: 'auto', flexWrap: 'wrap' }}>
                            <button
                              type="button"
                              onClick={() => { setInventoryFilter(cat.id); setActiveTab('inventory'); }}
                              style={{ flex: '1 1 120px', padding: '0.5rem', backgroundColor: 'var(--accent-amber)', color: '#1C1B1A', border: 'none', borderRadius: '8px', fontWeight: '800', fontSize: '0.78rem', cursor: 'pointer' }}
                            >
                              View Products →
                            </button>
                            <button
                              type="button"
                              onClick={() => setCategoryForm({
                                id: cat.id,
                                nameEn: cat.nameEn || '',
                                nameAr: cat.nameAr || '',
                                group: cat.group || 'CUSTOM',
                                icon: cat.icon || '🛍️',
                                statementEn: cat.statementEn || '',
                                optionLabelEn: cat.optionLabelEn || '',
                                defaultOptions: cat.defaultOptions || '',
                                image: cat.image || ''
                              })}
                              title="Edit category"
                              style={{ padding: '0.5rem 0.7rem', backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)', border: '1px solid var(--border-subtle)', borderRadius: '8px', cursor: 'pointer', display: 'inline-flex', alignItems: 'center' }}
                            >
                              <Edit2 size={14} />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteCategory(cat)}
                              title="Delete category"
                              style={{ padding: '0.5rem 0.7rem', backgroundColor: 'rgba(239, 68, 68, 0.12)', color: '#ef4444', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: '8px', cursor: 'pointer', display: 'inline-flex', alignItems: 'center' }}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}


        {/* ============================================================== */}
        {/* TAB: ACTIVE CUSTOMER CARTS (ADMIN EXCLUSIVE OVERSIGHT)         */}
        {/* ============================================================== */}
        {activeTab === 'customer_carts' && (
          <div style={{
            backgroundColor: 'var(--bg-surface)',
            borderRadius: '16px',
            border: '1.5px solid var(--border-subtle)',
            padding: '1.5rem',
            boxShadow: 'var(--card-shadow)',
            color: 'var(--text-primary)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.75rem' }}>
              <div>
                <h2 style={{ fontSize: '1.25rem', fontWeight: '900', color: 'var(--text-primary)', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <ShoppingBag size={22} color="var(--accent-amber)" />
                  <span>{isRTL ? 'سلات تسوق العملاء النشطة (كل العملاء)' : 'Active Customer Carts (All Users)'}</span>
                </h2>
                <p style={{ margin: '0.25rem 0 0', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                  {isRTL
                    ? 'هذه الميزة حصرية للمسؤول فقط لمتابعة ما يضيفه كل عميل في سلته لحظياً.'
                    : 'Exclusive Administrator View: Track every customer\'s real-time cart contents and item choices.'}
                </p>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{
                  fontSize: '0.78rem',
                  fontWeight: '800',
                  color: '#15803d',
                  backgroundColor: '#dcfce7',
                  padding: '0.35rem 0.85rem',
                  borderRadius: '9999px'
                }}>
                  ● {customerCarts.length} {isRTL ? 'سلات عملاء نشطة' : 'Active Customer Carts'}
                </span>
                <button
                  onClick={() => {
                    if (getAllCustomerCarts) {
                      setCustomerCarts(getAllCustomerCarts());
                    }
                  }}
                  title="Refresh Carts"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.35rem',
                    padding: '0.35rem 0.75rem',
                    backgroundColor: '#f3f4f6',
                    border: '1px solid #d1d5db',
                    borderRadius: '8px',
                    fontSize: '0.78rem',
                    fontWeight: '700',
                    cursor: 'pointer',
                    color: '#374151'
                  }}
                >
                  <RefreshCw size={13} />
                  <span>{isRTL ? 'تحديث' : 'Refresh'}</span>
                </button>
              </div>
            </div>

            {customerCarts.length === 0 ? (
              <div style={{ padding: '3.5rem 1rem', textAlign: 'center', backgroundColor: 'var(--bg-surface)', borderRadius: '12px', border: '1.5px solid var(--border-subtle)' }}>
                <ShoppingBag size={48} color="#9ca3af" style={{ margin: '0 auto 1rem' }} />
                <h3 style={{ fontSize: '1.1rem', fontWeight: '800', color: 'var(--text-primary)', margin: 0 }}>
                  {isRTL ? 'لا توجد سلات نشطة حالياً' : 'No Active Customer Carts'}
                </h3>
                <p style={{ fontSize: '0.85rem', color: '#6b7280', margin: '0.35rem 0 0' }}>
                  {isRTL ? 'عندما يضيف أي شخص منتجاً إلى سلته ستظهر هنا للمسؤول فقط.' : 'When any person adds products to their cart, their cart contents will appear here for the admin.'}
                </p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                {customerCarts.map((cart, idx) => (
                  <div key={cart.userId || idx} style={{
                    border: '1.5px solid #e5e7eb',
                    borderRadius: '12px',
                    padding: '1.25rem',
                    backgroundColor: '#fafafa'
                  }}>
                    {/* Header */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', borderBottom: '1px solid #e5e7eb', paddingBottom: '0.75rem', marginBottom: '0.85rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                        <div style={{ width: '38px', height: '38px', borderRadius: '50%', backgroundColor: 'var(--accent-amber-subtle)', color: 'var(--accent-amber)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800' }}>
                          {cart.customerName ? cart.customerName[0].toUpperCase() : 'C'}
                        </div>
                        <div>
                          <div style={{ fontWeight: '800', color: 'var(--text-primary)', fontSize: '0.95rem' }}>
                            {cart.customerName}
                          </div>
                          <div style={{ fontSize: '0.78rem', color: '#6b7280' }}>
                            {cart.customerEmail} {cart.customerPhone ? `• ${cart.customerPhone}` : ''} • Updated {cart.updatedAt || 'Recently'}
                          </div>
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                        <div style={{ textAlign: isRTL ? 'left' : 'right' }}>
                          <span style={{ fontSize: '0.75rem', color: '#6b7280', display: 'block' }}>{isRTL ? 'إجمالي السلة' : 'Cart Subtotal'}</span>
                          <span style={{ fontSize: '1.1rem', fontWeight: '900', color: 'var(--accent-amber)' }}>SAR {cart.subtotal}</span>
                        </div>
                        <span style={{ backgroundColor: 'var(--accent-sage-subtle)', color: 'var(--accent-sage)', fontSize: '0.76rem', fontWeight: '800', padding: '0.25rem 0.65rem', borderRadius: '6px' }}>
                          {cart.itemCount} {isRTL ? 'منتج' : 'Items'}
                        </span>
                      </div>
                    </div>

                    {/* Items table */}
                    <div style={{ overflowX: 'auto' }}>
                      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem', textAlign: 'left' }}>
                        <thead>
                          <tr style={{ color: '#6b7280', borderBottom: '1px solid #f0f0f0' }}>
                            <th style={{ padding: '0.5rem' }}>{isRTL ? 'المنتج' : 'Product'}</th>
                            <th style={{ padding: '0.5rem' }}>{isRTL ? 'المقاس' : 'Size'}</th>
                            <th style={{ padding: '0.5rem' }}>{isRTL ? 'الكمية' : 'Qty'}</th>
                            <th style={{ padding: '0.5rem' }}>{isRTL ? 'سعر الوحدة' : 'Unit Price'}</th>
                            <th style={{ padding: '0.5rem' }}>{isRTL ? 'الإجمالي' : 'Subtotal'}</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(cart.items || []).map((it, iIdx) => (
                            <tr key={it.id || iIdx} style={{ borderBottom: '1px solid #f5f5f5' }}>
                              <td style={{ padding: '0.5rem', fontWeight: '700', color: '#1f2937', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <img src={it.image} alt={it.nameEn} style={{ width: '32px', height: '32px', borderRadius: '4px', objectFit: 'cover' }} onError={(e) => { e.target.src = '/products/polo-shirt-front.jpg'; }} />
                                <span>{isRTL && it.nameAr ? it.nameAr : it.nameEn}</span>
                              </td>
                              <td style={{ padding: '0.5rem', color: '#4b5563' }}>
                                <span style={{ backgroundColor: 'var(--bg-surface-elevated)', color: 'var(--text-secondary)', padding: '0.15rem 0.45rem', borderRadius: '4px', fontWeight: '600' }}>
                                  {it.size}
                                </span>
                              </td>
                              <td style={{ padding: '0.5rem', fontWeight: '800', color: '#111827' }}>
                                × {it.quantity}
                              </td>
                              <td style={{ padding: '0.5rem', color: '#4b5563' }}>
                                SAR {parseFloat(it.price).toFixed(3)}
                              </td>
                              <td style={{ padding: '0.5rem', fontWeight: '800', color: '#15803d' }}>
                                SAR {(parseFloat(it.price) * it.quantity).toFixed(3)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}


        {/* ============================================================== */}
        {/* TAB 4: CUSTOMER DIRECTORY & ACCOUNTS                          */}
        {/* ============================================================== */}
        {activeTab === 'customers' && (
          <div style={{
            backgroundColor: 'var(--bg-surface)',
            borderRadius: '16px',
            border: '1.5px solid var(--border-subtle)',
            padding: '1.5rem',
            boxShadow: 'var(--card-shadow)',
            color: 'var(--text-primary)'
          }}>
            {/* Header with Title, Search, and + Add Customer Button */}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '1rem',
              marginBottom: '1.5rem'
            }}>
              <div>
                <h2 style={{ fontSize: '1.25rem', fontWeight: '900', color: 'var(--text-primary)', margin: 0 }}>
                  Customer Accounts Directory
                </h2>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', margin: '4px 0 0' }}>
                  Live synchronized directory of registered customers with active status.
                </p>
              </div>

              <div style={{ display: 'flex', gap: '0.65rem', alignItems: 'center', flexWrap: 'wrap', width: '100%' }}>
                {/* Search Customer */}
                <div style={{ position: 'relative', flex: '1 1 200px', minWidth: '160px' }}>
                  <Search size={16} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
                  <input
                    type="text"
                    placeholder="Search customer name, email..."
                    value={customerSearch}
                    onChange={(e) => setCustomerSearch(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '0.5rem 0.85rem 0.5rem 2.1rem',
                      borderRadius: '8px',
                      border: '1px solid var(--border-subtle)',
                      backgroundColor: 'var(--bg-input)',
                      color: 'var(--text-primary)',
                      fontSize: '0.84rem'
                    }}
                  />
                </div>

                {/* + Add New Customer Button */}
                <button
                  type="button"
                  onClick={() => setShowAddCustomerModal(true)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.45rem',
                    backgroundColor: 'var(--accent-amber)',
                    color: '#1C1B1A',
                    border: 'none',
                    borderRadius: '8px',
                    padding: '0.55rem 0.95rem',
                    fontWeight: '800',
                    fontSize: '0.84rem',
                    cursor: 'pointer',
                    boxShadow: '0 2px 6px rgba(0, 0, 0, 0.25)',
                    whiteSpace: 'nowrap',
                    flexShrink: 0
                  }}
                >
                  <Plus size={16} />
                  <span>+ Add Customer</span>
                </button>
              </div>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.86rem', textAlign: 'left' }}>
                <thead>
                  <tr style={{ backgroundColor: 'var(--bg-surface-elevated)', borderBottom: '2px solid var(--border-subtle)', color: 'var(--text-secondary)' }}>
                    <th style={{ padding: '0.75rem 1rem' }}>Customer Name</th>
                    <th style={{ padding: '0.75rem 1rem' }}>Email Address</th>
                    <th style={{ padding: '0.75rem 1rem' }}>Phone</th>
                    <th style={{ padding: '0.75rem 1rem' }}>Status</th>
                    <th style={{ padding: '0.75rem 1rem', textAlign: 'center' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCustomers.length === 0 ? (
                    <tr>
                      <td colSpan={5} style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                        No customers found matching "{customerSearch}".
                      </td>
                    </tr>
                  ) : (
                    filteredCustomers.map((cust) => (
                      <tr key={cust.id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                        <td style={{ padding: '0.85rem 1rem', fontWeight: '700', color: 'var(--text-primary)' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                            <div style={{
                              width: '32px',
                              height: '32px',
                              borderRadius: '50%',
                              backgroundColor: 'var(--accent-amber-subtle)',
                              color: 'var(--accent-amber)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontWeight: '800',
                              fontSize: '0.82rem',
                              flexShrink: 0
                            }}>
                              {(cust.name || 'C').charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <div style={{ color: 'var(--text-primary)' }}>{cust.name}</div>
                              {cust.joinedDate && (
                                <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>Joined: {cust.joinedDate}</div>
                              )}
                            </div>
                          </div>
                        </td>
                        <td style={{ padding: '0.85rem 1rem', color: 'var(--text-secondary)' }}>
                          <span style={{ fontFamily: 'monospace', fontSize: '0.84rem' }}>{cust.email}</span>
                        </td>
                        <td style={{ padding: '0.85rem 1rem', color: 'var(--text-secondary)' }}>
                          {cust.phone}
                        </td>
                        <td style={{ padding: '0.85rem 1rem' }}>
                          <span style={{
                            fontSize: '0.76rem',
                            fontWeight: '800',
                            backgroundColor: cust.status === 'Blocked' ? '#fee2e2' : '#dcfce7',
                            color: cust.status === 'Blocked' ? '#dc2626' : '#15803d',
                            padding: '0.25rem 0.65rem',
                            borderRadius: '9999px',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.3rem'
                          }}>
                            <span style={{
                              width: '6px',
                              height: '6px',
                              borderRadius: '50%',
                              backgroundColor: cust.status === 'Blocked' ? '#dc2626' : '#16a34a'
                            }}></span>
                            {cust.status === 'Blocked' ? 'Blocked' : 'Active'}
                          </span>
                        </td>
                        <td style={{ padding: '0.85rem 1rem', textAlign: 'center' }}>
                          <div style={{ display: 'inline-flex', gap: '0.4rem' }}>
                            <button
                              type="button"
                              onClick={() => handleToggleCustomerStatus(cust)}
                              title={cust.status === 'Blocked' ? 'Activate customer' : 'Deactivate customer'}
                              style={{
                                padding: '0.3rem 0.6rem',
                                fontSize: '0.75rem',
                                fontWeight: '700',
                                borderRadius: '6px',
                                border: '1px solid var(--border-subtle)',
                                backgroundColor: 'var(--bg-surface-elevated)',
                                color: cust.status === 'Blocked' ? 'var(--accent-sage)' : 'var(--accent-amber)',
                                cursor: 'pointer'
                              }}
                            >
                              {cust.status === 'Blocked' ? 'Activate' : 'Toggle Status'}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteCustomer(cust)}
                              title="Delete customer"
                              style={{
                                padding: '0.3rem 0.5rem',
                                fontSize: '0.75rem',
                                borderRadius: '6px',
                                border: '1px solid rgba(239, 68, 68, 0.3)',
                                backgroundColor: 'rgba(239, 68, 68, 0.15)',
                                color: '#ef4444',
                                cursor: 'pointer'
                              }}
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Modal: Create New Customer */}
            {showAddCustomerModal && (
              <div style={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: 'rgba(0,0,0,0.65)',
                backdropFilter: 'blur(4px)',
                WebkitBackdropFilter: 'blur(4px)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 99999,
                padding: '1rem'
              }}>
                <div style={{
                  backgroundColor: 'var(--bg-surface)',
                  border: '1.5px solid var(--border-subtle)',
                  borderRadius: '16px',
                  maxWidth: '480px',
                  width: '100%',
                  padding: '1.75rem',
                  boxShadow: 'var(--card-shadow)',
                  color: 'var(--text-primary)'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                    <h3 style={{ fontSize: '1.15rem', fontWeight: '900', color: 'var(--text-primary)', margin: 0, display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                      <span style={{ color: 'var(--accent-amber)' }}>+</span>
                      <span>Create New Customer Account</span>
                    </h3>
                    <button
                      type="button"
                      onClick={() => setShowAddCustomerModal(false)}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}
                    >
                      <X size={20} />
                    </button>
                  </div>

                  <form onSubmit={handleCreateCustomerSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
                        Customer Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Salim Al-Harthy"
                        value={newCustomer.name}
                        onChange={(e) => setNewCustomer({ ...newCustomer, name: e.target.value })}
                        style={{
                          width: '100%',
                          padding: '0.65rem 0.85rem',
                          borderRadius: '8px',
                          border: '1px solid var(--border-subtle)',
                          fontSize: '0.88rem',
                          backgroundColor: 'var(--bg-input)',
                          color: 'var(--text-primary)'
                        }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
                        Email Address *
                      </label>
                      <input
                        type="email"
                        required
                        placeholder="customer@example.com"
                        value={newCustomer.email}
                        onChange={(e) => setNewCustomer({ ...newCustomer, email: e.target.value })}
                        style={{
                          width: '100%',
                          padding: '0.65rem 0.85rem',
                          borderRadius: '8px',
                          border: '1px solid var(--border-subtle)',
                          fontSize: '0.88rem',
                          backgroundColor: 'var(--bg-input)',
                          color: 'var(--text-primary)'
                        }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        placeholder="+968 9123 4567"
                        value={newCustomer.phone}
                        onChange={(e) => setNewCustomer({ ...newCustomer, phone: e.target.value })}
                        style={{
                          width: '100%',
                          padding: '0.65rem 0.85rem',
                          borderRadius: '8px',
                          border: '1px solid var(--border-subtle)',
                          fontSize: '0.88rem',
                          backgroundColor: 'var(--bg-input)',
                          color: 'var(--text-primary)'
                        }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
                        Account Status
                      </label>
                      <select
                        value={newCustomer.status}
                        onChange={(e) => setNewCustomer({ ...newCustomer, status: e.target.value })}
                        style={{
                          width: '100%',
                          padding: '0.65rem 0.85rem',
                          borderRadius: '8px',
                          border: '1px solid var(--border-subtle)',
                          fontSize: '0.88rem',
                          backgroundColor: 'var(--bg-input)',
                          color: 'var(--text-primary)'
                        }}
                      >
                        <option value="Active" style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}>Active</option>
                        <option value="Blocked" style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}>Blocked</option>
                      </select>
                    </div>

                    <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
                      <button
                        type="button"
                        onClick={() => setShowAddCustomerModal(false)}
                        style={{
                          padding: '0.6rem 1.15rem',
                          borderRadius: '8px',
                          border: '1px solid var(--border-subtle)',
                          backgroundColor: 'var(--bg-surface-elevated)',
                          color: 'var(--text-primary)',
                          fontWeight: '700',
                          fontSize: '0.85rem',
                          cursor: 'pointer'
                        }}
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        style={{
                          padding: '0.6rem 1.35rem',
                          borderRadius: '8px',
                          border: 'none',
                          backgroundColor: 'var(--accent-amber)',
                          color: '#1C1B1A',
                          fontWeight: '800',
                          fontSize: '0.85rem',
                          cursor: 'pointer',
                          boxShadow: '0 2px 8px rgba(217, 119, 6, 0.25)'
                        }}
                      >
                        Save & Create Customer
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}


        {/* ============================================================== */}
        {/* TAB 7: STORE TREASURY & MONEY HOLD CONTROLS                    */}
        {/* ============================================================== */}
        {activeTab === 'finance' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
            
            {/* 1. Master Account Hold Status Banner */}
            <div style={{
              backgroundColor: treasuryMetrics.masterHold ? 'rgba(239, 68, 68, 0.12)' : 'rgba(101, 163, 13, 0.12)',
              borderRadius: '16px',
              border: treasuryMetrics.masterHold ? '2px solid rgba(239, 68, 68, 0.4)' : '1.5px solid rgba(101, 163, 13, 0.4)',
              padding: '1.5rem',
              boxShadow: 'var(--card-shadow)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '1.25rem'
            }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem', maxWidth: '780px' }}>
                <div style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '12px',
                  backgroundColor: treasuryMetrics.masterHold ? 'rgba(239, 68, 68, 0.2)' : 'rgba(101, 163, 13, 0.2)',
                  color: treasuryMetrics.masterHold ? '#ef4444' : 'var(--accent-sage)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}>
                  {treasuryMetrics.masterHold ? <Lock size={26} /> : <ShieldCheck size={26} />}
                </div>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.35rem' }}>
                    <span style={{
                      backgroundColor: treasuryMetrics.masterHold ? '#dc2626' : 'var(--accent-sage)',
                      color: '#ffffff',
                      fontSize: '0.72rem',
                      fontWeight: '800',
                      padding: '0.2rem 0.65rem',
                      borderRadius: '9999px',
                      textTransform: 'uppercase',
                      letterSpacing: '0.04em'
                    }}>
                      {treasuryMetrics.masterHold ? 'HOLD ACTIVE' : 'STORE ACTIVE'}
                    </span>
                    <h2 style={{ fontSize: '1.25rem', fontWeight: '900', color: 'var(--text-primary)', margin: 0 }}>
                      {treasuryMetrics.masterHold ? 'Store Sales Account is ON HOLD (Funds Frozen)' : 'Store Sales Account is Active & Settling Normally'}
                    </h2>
                  </div>
                  <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.5 }}>
                    {treasuryMetrics.masterHold
                      ? `All store revenue and payout distributions are locked by Admin. Customer purchases continue, but shop money cannot be withdrawn to the bank until the hold is released. Reason: "${treasuryMetrics.masterHoldReason || 'Admin security lock'}"`
                      : 'Store earnings generated from selling products clear into the available balance according to standard settlement. Admin has full authority to freeze money or hold individual sales.'}
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                <button
                  type="button"
                  onClick={handleToggleMasterHold}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    padding: '0.75rem 1.4rem',
                    borderRadius: '10px',
                    fontWeight: '800',
                    fontSize: '0.88rem',
                    border: 'none',
                    cursor: 'pointer',
                    backgroundColor: treasuryMetrics.masterHold ? '#16a34a' : '#800020',
                    color: '#ffffff',
                    boxShadow: treasuryMetrics.masterHold ? '0 4px 12px rgba(22,163,74,0.25)' : '0 4px 12px rgba(128,0,32,0.25)',
                    transition: 'all 0.15s ease'
                  }}
                >
                  {treasuryMetrics.masterHold ? (
                    <>
                      <Unlock size={17} />
                      <span>Release Account Hold</span>
                    </>
                  ) : (
                    <>
                      <Lock size={17} />
                      <span>Put Store Account On Hold</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* 2. Four Treasury Financial Metric Cards */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
              gap: '1.25rem'
            }}>
              {/* Card 1: Gross Sales */}
              <div style={{
                backgroundColor: 'var(--bg-surface)',
                padding: '1.4rem',
                borderRadius: '16px',
                border: '1.5px solid var(--border-subtle)',
                boxShadow: 'var(--card-shadow)'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', fontWeight: '800', textTransform: 'uppercase' }}>Gross Sales Revenue</span>
                  <div style={{ width: '38px', height: '38px', borderRadius: '10px', backgroundColor: 'var(--accent-amber-subtle)', color: 'var(--accent-amber)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <DollarSign size={20} />
                  </div>
                </div>
                <div style={{ fontSize: '1.9rem', fontWeight: '900', color: 'var(--accent-amber)', margin: '0.4rem 0 0.2rem' }}>
                  SAR {treasuryMetrics.grossSales}
                </div>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                  Total sales from shop selling items ({orders.length} orders)
                </span>
              </div>

              {/* Card 2: On-Hold Funds */}
              <div style={{
                backgroundColor: 'var(--bg-surface)',
                padding: '1.4rem',
                borderRadius: '16px',
                border: parseFloat(treasuryMetrics.heldFunds) > 0 ? '1.5px solid rgba(239, 68, 68, 0.4)' : '1.5px solid var(--border-subtle)',
                boxShadow: 'var(--card-shadow)'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.76rem', color: '#ef4444', fontWeight: '800', textTransform: 'uppercase' }}>On-Hold Store Money</span>
                  <div style={{ width: '38px', height: '38px', borderRadius: '10px', backgroundColor: 'rgba(239, 68, 68, 0.15)', color: '#ef4444', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Lock size={19} />
                  </div>
                </div>
                <div style={{ fontSize: '1.9rem', fontWeight: '900', color: '#ef4444', margin: '0.4rem 0 0.2rem' }}>
                  SAR {treasuryMetrics.heldFunds}
                </div>
                <span style={{ fontSize: '0.78rem', color: '#f87171' }}>
                  {treasuryMetrics.masterHold ? 'Entire store revenue frozen' : 'Held under Admin review policy'}
                </span>
              </div>

              {/* Card 3: Cleared / Available For Payout */}
              <div style={{
                backgroundColor: 'var(--bg-surface)',
                padding: '1.4rem',
                borderRadius: '16px',
                border: '1.5px solid var(--border-subtle)',
                boxShadow: 'var(--card-shadow)'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.76rem', color: 'var(--accent-sage)', fontWeight: '800', textTransform: 'uppercase' }}>Available Balance</span>
                  <div style={{ width: '38px', height: '38px', borderRadius: '10px', backgroundColor: 'var(--accent-sage-subtle)', color: 'var(--accent-sage)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Wallet size={19} />
                  </div>
                </div>
                <div style={{ fontSize: '1.9rem', fontWeight: '900', color: 'var(--accent-sage)', margin: '0.4rem 0 0.2rem' }}>
                  SAR {treasuryMetrics.availableForWithdrawal}
                </div>
                <span style={{ fontSize: '0.78rem', color: 'var(--accent-sage)' }}>
                  Cleared and ready for bank withdrawal
                </span>
              </div>

              {/* Card 4: Total Settled */}
              <div style={{
                backgroundColor: 'var(--bg-surface)',
                padding: '1.4rem',
                borderRadius: '16px',
                border: '1.5px solid var(--border-subtle)',
                boxShadow: 'var(--card-shadow)'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', fontWeight: '800', textTransform: 'uppercase' }}>Settled to Bank</span>
                  <div style={{ width: '38px', height: '38px', borderRadius: '10px', backgroundColor: 'var(--bg-surface-elevated)', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Landmark size={19} />
                  </div>
                </div>
                <div style={{ fontSize: '1.9rem', fontWeight: '900', color: 'var(--text-primary)', margin: '0.4rem 0 0.2rem' }}>
                  SAR {treasuryMetrics.totalWithdrawn}
                </div>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                  {treasuryMetrics.payouts.length} successful payouts transferred
                </span>
              </div>
            </div>

            {/* 3. Connected Bank Account & Payout Action Box */}
            <div style={{
              backgroundColor: 'var(--bg-surface)',
              borderRadius: '16px',
              border: '1.5px solid var(--border-subtle)',
              padding: '1.5rem',
              boxShadow: 'var(--card-shadow)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '1.25rem',
              color: 'var(--text-primary)'
            }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem' }}>
                  <Landmark size={20} color="var(--accent-amber)" />
                  <h3 style={{ fontSize: '1.1rem', fontWeight: '800', color: 'var(--text-primary)', margin: 0 }}>
                    Connected Merchant Bank Account (Oman)
                  </h3>
                </div>
                <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
                  <div><strong>Bank:</strong> {treasuryMetrics.bankAccount.bankName}</div>
                  <div><strong>Account Number:</strong> {treasuryMetrics.bankAccount.accountNumber}</div>
                  <div><strong>IBAN:</strong> {treasuryMetrics.bankAccount.iban}</div>
                  <div><strong>Branch:</strong> {treasuryMetrics.bankAccount.branch}</div>
                </div>
              </div>

              <div>
                <button
                  type="button"
                  disabled={treasuryMetrics.masterHold || parseFloat(treasuryMetrics.availableForWithdrawal) <= 0}
                  onClick={() => {
                    setPayoutAmountInput(treasuryMetrics.availableForWithdrawal);
                    setShowPayoutModal(true);
                  }}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    padding: '0.75rem 1.4rem',
                    borderRadius: '10px',
                    fontWeight: '800',
                    fontSize: '0.88rem',
                    border: 'none',
                    cursor: (treasuryMetrics.masterHold || parseFloat(treasuryMetrics.availableForWithdrawal) <= 0) ? 'not-allowed' : 'pointer',
                    backgroundColor: (treasuryMetrics.masterHold || parseFloat(treasuryMetrics.availableForWithdrawal) <= 0) ? 'var(--bg-surface-elevated)' : 'var(--accent-amber)',
                    color: (treasuryMetrics.masterHold || parseFloat(treasuryMetrics.availableForWithdrawal) <= 0) ? 'var(--text-muted)' : '#1C1B1A',
                    boxShadow: '0 2px 8px rgba(217, 119, 6, 0.2)'
                  }}
                >
                  <Wallet size={17} />
                  <span>Withdraw Available Funds to Bank</span>
                </button>
                {treasuryMetrics.masterHold && (
                  <div style={{ fontSize: '0.75rem', color: '#ef4444', fontWeight: '700', marginTop: '0.35rem', textAlign: 'center' }}>
                    Withdrawals locked: Store Account is On Hold
                  </div>
                )}
              </div>
            </div>

            {/* 4. Per-Sale Money Settlement & Hold Control Table */}
            <div style={{
              backgroundColor: 'var(--bg-surface)',
              borderRadius: '16px',
              border: '1.5px solid var(--border-subtle)',
              padding: '1.5rem',
              boxShadow: 'var(--card-shadow)',
              color: 'var(--text-primary)'
            }}>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '1rem',
                marginBottom: '1.25rem'
              }}>
                <div>
                  <h3 style={{ fontSize: '1.18rem', fontWeight: '900', color: 'var(--text-primary)', margin: 0 }}>
                    Store Sales Money Settlement & Hold Ledger
                  </h3>
                  <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', margin: '4px 0 0' }}>
                    Control funds from selling store items. Place temporary security holds on specific sales or release money to available balance.
                  </p>
                </div>

                <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
                  {/* Filter Pills */}
                  <div style={{ display: 'flex', gap: '0.35rem', backgroundColor: 'var(--bg-surface-elevated)', padding: '0.25rem', borderRadius: '8px', border: '1px solid var(--border-subtle)' }}>
                    {[
                      { id: 'ALL', label: 'All Sales' },
                      { id: 'ON_HOLD', label: 'On Hold' },
                      { id: 'CLEARED', label: 'Cleared' },
                      { id: 'PENDING_COLLECTION', label: 'Pending COD' }
                    ].map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setFinanceFilter(f.id)}
                        style={{
                          padding: '0.35rem 0.75rem',
                          borderRadius: '6px',
                          border: 'none',
                          fontSize: '0.78rem',
                          fontWeight: financeFilter === f.id ? '800' : '600',
                          backgroundColor: financeFilter === f.id ? 'var(--accent-amber)' : 'transparent',
                          color: financeFilter === f.id ? '#1C1B1A' : 'var(--text-secondary)',
                          boxShadow: financeFilter === f.id ? '0 1px 3px rgba(0,0,0,0.2)' : 'none',
                          cursor: 'pointer'
                        }}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>

                  {/* Search Bar */}
                  <div style={{ position: 'relative' }}>
                    <Search size={15} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
                    <input
                      type="text"
                      placeholder="Search order #, customer, item..."
                      value={financeSearch}
                      onChange={(e) => setFinanceSearch(e.target.value)}
                      style={{
                        padding: '0.45rem 0.75rem 0.45rem 2rem',
                        borderRadius: '8px',
                        border: '1px solid #d1d5db',
                        fontSize: '0.82rem',
                        width: '230px'
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Table */}
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.84rem' }}>
                  <thead>
                    <tr style={{ backgroundColor: 'var(--bg-surface-elevated)', borderBottom: '2px solid var(--border-subtle)', color: 'var(--text-secondary)' }}>
                      <th style={{ padding: '0.75rem 1rem' }}>Order # & Date</th>
                      <th style={{ padding: '0.75rem 1rem' }}>Customer</th>
                      <th style={{ padding: '0.75rem 1rem' }}>Items Sold</th>
                      <th style={{ padding: '0.75rem 1rem' }}>Sale Amount</th>
                      <th style={{ padding: '0.75rem 1rem' }}>Payment</th>
                      <th style={{ padding: '0.75rem 1rem' }}>Funds Status</th>
                      <th style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>Admin Money Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredFinanceOrders.length === 0 ? (
                      <tr>
                        <td colSpan="7" style={{ padding: '2.5rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                          No sales transactions match the current filter.
                        </td>
                      </tr>
                    ) : (
                      filteredFinanceOrders.map((ord) => (
                        <tr key={ord.id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                          <td style={{ padding: '0.85rem 1rem' }}>
                            <div style={{ fontWeight: '800', color: 'var(--accent-amber)' }}>{ord.orderNumber}</div>
                            <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>{ord.createdAt}</div>
                          </td>
                          <td style={{ padding: '0.85rem 1rem' }}>
                            <div style={{ fontWeight: '700', color: 'var(--text-primary)' }}>{ord.customerName}</div>
                            <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>{ord.customerPhone}</div>
                          </td>
                          <td style={{ padding: '0.85rem 1rem', maxWidth: '240px' }}>
                            <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: 'var(--text-primary)' }}>
                              {ord.itemsSummary}
                            </div>
                            <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>{ord.itemsCount} item(s)</div>
                          </td>
                          <td style={{ padding: '0.85rem 1rem', fontWeight: '900', color: 'var(--accent-amber)' }}>
                            SAR {ord.totalAmount}
                          </td>
                          <td style={{ padding: '0.85rem 1rem' }}>
                            <span style={{
                              fontSize: '0.74rem',
                              fontWeight: '700',
                              padding: '0.2rem 0.55rem',
                              borderRadius: '6px',
                              backgroundColor: ord.paymentMethod === 'Debit Card' ? '#eff6ff' : '#fef3c7',
                              color: ord.paymentMethod === 'Debit Card' ? '#1d4ed8' : '#b45309'
                            }}>
                              {ord.paymentMethod}
                            </span>
                          </td>
                          <td style={{ padding: '0.85rem 1rem' }}>
                            {ord.moneyStatus === 'ON_HOLD' ? (
                              <div>
                                <span style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '0.3rem',
                                  backgroundColor: '#fee2e2',
                                  color: '#dc2626',
                                  fontSize: '0.74rem',
                                  fontWeight: '800',
                                  padding: '0.22rem 0.6rem',
                                  borderRadius: '9999px'
                                }}>
                                  <Lock size={12} />
                                  <span>ON HOLD</span>
                                </span>
                                {ord.holdReason && (
                                  <div style={{ fontSize: '0.7rem', color: '#b91c1c', marginTop: '2px', maxWidth: '180px' }}>
                                    {ord.holdReason}
                                  </div>
                                )}
                              </div>
                            ) : ord.moneyStatus === 'CLEARED' ? (
                              <span style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '0.3rem',
                                backgroundColor: '#dcfce7',
                                color: '#16a34a',
                                fontSize: '0.74rem',
                                fontWeight: '800',
                                padding: '0.22rem 0.6rem',
                                borderRadius: '9999px'
                              }}>
                                <CheckCircle2 size={12} />
                                <span>CLEARED</span>
                              </span>
                            ) : (
                              <span style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '0.3rem',
                                backgroundColor: '#f1f5f9',
                                color: '#475569',
                                fontSize: '0.74rem',
                                fontWeight: '700',
                                padding: '0.22rem 0.6rem',
                                borderRadius: '9999px'
                              }}>
                                <Clock size={12} />
                                <span>PENDING COD</span>
                              </span>
                            )}
                          </td>
                          <td style={{ padding: '0.85rem 1rem', textAlign: 'right' }}>
                            {ord.moneyStatus === 'ON_HOLD' ? (
                              <button
                                type="button"
                                onClick={() => handleReleaseOrderFunds(ord)}
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '0.35rem',
                                  padding: '0.35rem 0.75rem',
                                  borderRadius: '6px',
                                  border: '1px solid #86efac',
                                  backgroundColor: '#f0fdf4',
                                  color: '#16a34a',
                                  fontWeight: '800',
                                  fontSize: '0.76rem',
                                  cursor: 'pointer'
                                }}
                              >
                                <Unlock size={13} />
                                <span>Release Funds</span>
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleOpenOrderHoldModal(ord)}
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '0.35rem',
                                  padding: '0.35rem 0.75rem',
                                  borderRadius: '6px',
                                  border: '1px solid #fca5a5',
                                  backgroundColor: '#fef2f2',
                                  color: '#dc2626',
                                  fontWeight: '800',
                                  fontSize: '0.76rem',
                                  cursor: 'pointer'
                                }}
                              >
                                <Lock size={13} />
                                <span>Hold Money</span>
                              </button>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* 5. Past Payout Settlements & Security Audit Trail */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))',
              gap: '1.5rem'
            }}>
              {/* Payout Settlements History */}
              <div style={{
                backgroundColor: 'var(--bg-surface)',
                borderRadius: '16px',
                border: '1.5px solid var(--border-subtle)',
                padding: '1.25rem',
                boxShadow: 'var(--card-shadow)',
                color: 'var(--text-primary)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', marginBottom: '1rem' }}>
                  <Landmark size={18} color="var(--accent-amber)" />
                  <h4 style={{ fontSize: '0.98rem', fontWeight: '800', color: 'var(--text-primary)', margin: 0 }}>
                    Payout Settlements to Bank ({treasuryMetrics.payouts.length})
                  </h4>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                  {treasuryMetrics.payouts.map((p) => (
                    <div key={p.id} style={{
                      padding: '0.75rem',
                      borderRadius: '8px',
                      backgroundColor: 'var(--bg-surface-elevated)',
                      border: '1px solid var(--border-subtle)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center'
                    }}>
                      <div>
                        <div style={{ fontWeight: '800', color: 'var(--text-primary)', fontSize: '0.84rem' }}>
                          SAR {p.amount} <span style={{ fontSize: '0.74rem', color: 'var(--accent-sage)', fontWeight: '700' }}>• COMPLETED</span>
                        </div>
                        <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
                          Ref: {p.reference} • {p.date}
                        </div>
                      </div>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: '600' }}>
                        {p.destination}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Security Audit Trail */}
              <div style={{
                backgroundColor: 'var(--bg-surface)',
                borderRadius: '16px',
                border: '1.5px solid var(--border-subtle)',
                padding: '1.25rem',
                boxShadow: 'var(--card-shadow)',
                color: 'var(--text-primary)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', marginBottom: '1rem' }}>
                  <FileText size={18} color="var(--accent-amber)" />
                  <h4 style={{ fontSize: '0.98rem', fontWeight: '800', color: 'var(--text-primary)', margin: 0 }}>
                    Financial & Hold Security Audit Trail
                  </h4>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', maxHeight: '240px', overflowY: 'auto' }}>
                  {treasuryMetrics.auditLogs.map((log) => (
                    <div key={log.id} style={{
                      padding: '0.65rem',
                      borderRadius: '8px',
                      backgroundColor: 'var(--bg-surface-elevated)',
                      border: '1px solid var(--border-subtle)',
                      fontSize: '0.76rem'
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: '700', color: 'var(--accent-amber)', marginBottom: '2px' }}>
                        <span>{log.action}</span>
                        <span style={{ color: 'var(--text-secondary)' }}>{log.timestamp}</span>
                      </div>
                      <div style={{ color: 'var(--text-primary)' }}>{log.note}</div>
                      <div style={{ color: 'var(--text-secondary)', fontSize: '0.7rem', marginTop: '2px' }}>
                        Admin: {log.admin} {log.amount ? `• SAR ${log.amount}` : ''}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

          </div>
        )}

        {/* ============================================================== */}
        {/* TAB: PUSH NOTIFICATIONS & FIREBASE ALERTS CENTER               */}
        {/* ============================================================== */}
        {activeTab === 'notifications' && (
          <AdminNotificationCenter />
        )}

          </main>
        </div>

        {/* ============================================================== */}
        {/* MODAL: HOLD STORE MONEY / ORDER FUNDS                          */}
        {/* ============================================================== */}
        {showHoldModal && (
          <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.65)',
            backdropFilter: 'blur(4px)',
            WebkitBackdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 99999,
            padding: '1rem'
          }}>
            <div style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1.5px solid var(--border-subtle)',
              borderRadius: '16px',
              padding: '1.75rem',
              maxWidth: '480px',
              width: '100%',
              boxShadow: 'var(--card-shadow)',
              color: 'var(--text-primary)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', color: '#ef4444', marginBottom: '0.75rem' }}>
                <Lock size={24} />
                <h3 style={{ fontSize: '1.2rem', fontWeight: '900', margin: 0, color: 'var(--text-primary)' }}>
                  {holdTargetOrder ? `Place Funds On Hold: ${holdTargetOrder.orderNumber}` : 'Freeze Store Account Funds'}
                </h3>
              </div>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '1.25rem' }}>
                {holdTargetOrder
                  ? `Holding SAR ${holdTargetOrder.totalAmount} from order ${holdTargetOrder.orderNumber}. The customer has already paid, but these funds will be held in reserve and prevented from withdrawal.`
                  : 'Holding the entire Store Account will freeze all sales revenue and disable automated and manual bank withdrawals until released.'}
              </p>

              <form onSubmit={handleConfirmHoldModal}>
                <div style={{ marginBottom: '1.25rem' }}>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
                    Reason for Hold *
                  </label>
                  <textarea
                    required
                    rows={3}
                    placeholder="Enter security or inspection reason..."
                    value={holdReasonInput}
                    onChange={(e) => setHoldReasonInput(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '0.65rem 0.85rem',
                      borderRadius: '8px',
                      border: '1px solid var(--border-subtle)',
                      backgroundColor: 'var(--bg-input)',
                      color: 'var(--text-primary)',
                      fontSize: '0.85rem',
                      fontFamily: 'inherit',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>

                <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                  <button
                    type="button"
                    onClick={() => { setShowHoldModal(false); setHoldTargetOrder(null); }}
                    style={{
                      padding: '0.6rem 1.15rem',
                      borderRadius: '8px',
                      border: '1px solid var(--border-subtle)',
                      backgroundColor: 'var(--bg-surface-elevated)',
                      color: 'var(--text-primary)',
                      fontWeight: '700',
                      fontSize: '0.85rem',
                      cursor: 'pointer'
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    style={{
                      padding: '0.6rem 1.35rem',
                      borderRadius: '8px',
                      border: 'none',
                      backgroundColor: '#dc2626',
                      color: '#ffffff',
                      fontWeight: '800',
                      fontSize: '0.85rem',
                      cursor: 'pointer',
                      boxShadow: '0 2px 8px rgba(220, 38, 38, 0.3)'
                    }}
                  >
                    Confirm & Place Hold
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}


        {/* ============================================================== */}
        {/* MODAL: WITHDRAW CLEARED STORE MONEY                            */}
        {/* ============================================================== */}
        {showPayoutModal && (
          <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.65)',
            backdropFilter: 'blur(4px)',
            WebkitBackdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 99999,
            padding: '1rem'
          }}>
            <div style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1.5px solid var(--border-subtle)',
              borderRadius: '16px',
              padding: '1.75rem',
              maxWidth: '480px',
              width: '100%',
              boxShadow: 'var(--card-shadow)',
              color: 'var(--text-primary)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', color: 'var(--accent-amber)', marginBottom: '0.75rem' }}>
                <Landmark size={24} />
                <h3 style={{ fontSize: '1.2rem', fontWeight: '900', margin: 0, color: 'var(--text-primary)' }}>
                  Withdraw Cleared Store Funds
                </h3>
              </div>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '1rem' }}>
                Transfer cleared earnings from selling shop products directly to your connected Bank Muscat merchant account.
              </p>

              <div style={{
                backgroundColor: 'var(--bg-surface-elevated)',
                padding: '0.85rem',
                borderRadius: '8px',
                border: '1px solid var(--border-subtle)',
                fontSize: '0.82rem',
                marginBottom: '1.25rem',
                color: 'var(--text-primary)'
              }}>
                <div><strong>Destination:</strong> {treasuryMetrics.bankAccount.bankName}</div>
                <div><strong>Account:</strong> {treasuryMetrics.bankAccount.accountNumber}</div>
                <div><strong>Max Available:</strong> <span style={{ color: 'var(--accent-amber)', fontWeight: '800' }}>SAR {treasuryMetrics.availableForWithdrawal}</span></div>
              </div>

              <form onSubmit={handleExecutePayout}>
                <div style={{ marginBottom: '1rem' }}>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
                    Withdrawal Amount (SAR) *
                  </label>
                  <input
                    type="number"
                    step="0.001"
                    min="0.100"
                    max={treasuryMetrics.availableForWithdrawal}
                    required
                    value={payoutAmountInput}
                    onChange={(e) => setPayoutAmountInput(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '0.65rem 0.85rem',
                      borderRadius: '8px',
                      border: '1px solid var(--border-subtle)',
                      backgroundColor: 'var(--bg-input)',
                      color: 'var(--text-primary)',
                      fontSize: '0.95rem',
                      fontWeight: '800',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>

                <div style={{ marginBottom: '1.25rem' }}>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
                    Transfer Note / Reference
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Weekly store sales settlement"
                    value={payoutNoteInput}
                    onChange={(e) => setPayoutNoteInput(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '0.65rem 0.85rem',
                      borderRadius: '8px',
                      border: '1px solid var(--border-subtle)',
                      backgroundColor: 'var(--bg-input)',
                      color: 'var(--text-primary)',
                      fontSize: '0.85rem',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>

                <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                  <button
                    type="button"
                    onClick={() => setShowPayoutModal(false)}
                    style={{
                      padding: '0.6rem 1.15rem',
                      borderRadius: '8px',
                      border: '1px solid var(--border-subtle)',
                      backgroundColor: 'var(--bg-surface-elevated)',
                      color: 'var(--text-primary)',
                      fontWeight: '700',
                      fontSize: '0.85rem',
                      cursor: 'pointer'
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    style={{
                      padding: '0.6rem 1.35rem',
                      borderRadius: '8px',
                      border: 'none',
                      backgroundColor: 'var(--accent-amber)',
                      color: '#1C1B1A',
                      fontWeight: '800',
                      fontSize: '0.85rem',
                      cursor: 'pointer',
                      boxShadow: '0 2px 8px rgba(217, 119, 6, 0.25)'
                    }}
                  >
                    Confirm Transfer
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}


        {/* ============================================================== */}
        {/* MODAL: EDIT COURIER & TRACKING NUMBER                          */}
        {/* ============================================================== */}
        {editingCourierModal && (
          <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.65)',
            backdropFilter: 'blur(4px)',
            WebkitBackdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 99999,
            padding: '1rem'
          }}>
            <div style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1.5px solid var(--border-subtle)',
              borderRadius: '16px',
              padding: '1.75rem',
              maxWidth: '460px',
              width: '100%',
              boxShadow: 'var(--card-shadow)',
              color: 'var(--text-primary)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--accent-amber)' }}>
                  <Truck size={22} />
                  <h3 style={{ fontSize: '1.15rem', fontWeight: '800', margin: 0, color: 'var(--text-primary)' }}>
                    Assign Courier & Tracking Code
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingCourierModal(null)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}
                >
                  <X size={18} />
                </button>
              </div>

              <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
                Order Ref: <strong style={{ color: 'var(--accent-amber)' }}>#{editingCourierModal.orderNumber}</strong> • Customer: <strong style={{ color: 'var(--text-primary)' }}>{editingCourierModal.customerName}</strong>
              </div>

              <form onSubmit={handleUpdateCourierTracking}>
                <div style={{ marginBottom: '1rem' }}>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
                    Assigned Courier Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Oman Post, Aramex, DHL Express"
                    value={courierNameInput}
                    onChange={(e) => setCourierNameInput(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '0.65rem 0.85rem',
                      borderRadius: '8px',
                      border: '1px solid var(--border-subtle)',
                      backgroundColor: 'var(--bg-input)',
                      color: 'var(--text-primary)',
                      fontSize: '0.88rem',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>

                <div style={{ marginBottom: '1.5rem' }}>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
                    Waybill / Tracking Number
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. OMN-EXP-98210"
                    value={trackingCodeInput}
                    onChange={(e) => setTrackingCodeInput(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '0.65rem 0.85rem',
                      borderRadius: '8px',
                      border: '1px solid var(--border-subtle)',
                      backgroundColor: 'var(--bg-input)',
                      color: 'var(--text-primary)',
                      fontSize: '0.88rem',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>

                <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                  <button
                    type="button"
                    onClick={() => setEditingCourierModal(null)}
                    style={{
                      padding: '0.6rem 1.15rem',
                      borderRadius: '8px',
                      border: '1px solid var(--border-subtle)',
                      backgroundColor: 'var(--bg-surface-elevated)',
                      color: 'var(--text-primary)',
                      fontWeight: '700',
                      fontSize: '0.85rem',
                      cursor: 'pointer'
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    style={{
                      padding: '0.6rem 1.35rem',
                      borderRadius: '8px',
                      border: 'none',
                      backgroundColor: 'var(--accent-amber)',
                      color: '#1C1B1A',
                      fontWeight: '800',
                      fontSize: '0.85rem',
                      cursor: 'pointer',
                      boxShadow: '0 2px 8px rgba(217, 119, 6, 0.25)'
                    }}
                  >
                    Save & Update Tracking
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
        {feedback && (
          <div style={{
            position: 'fixed',
            top: '24px',
            right: isRTL ? 'auto' : '24px',
            left: isRTL ? '24px' : 'auto',
            zIndex: 99999,
            backgroundColor: feedback.type === 'error' ? '#991b1b' : '#166534',
            color: '#ffffff',
            padding: '0.85rem 1.35rem',
            borderRadius: '10px',
            boxShadow: '0 8px 24px rgba(0,0,0,0.25)',
            display: 'flex',
            alignItems: 'center',
            gap: '0.65rem',
            fontSize: '0.9rem',
            fontWeight: '700',
            animation: 'fadeIn 0.2s ease'
          }}>
            <CheckCircle size={18} />
            <span>{feedback.text}</span>
            <button
              onClick={() => setFeedback(null)}
              style={{ background: 'none', border: 'none', color: '#ffffff', cursor: 'pointer', padding: 0, marginLeft: '0.5rem' }}
            >
              <X size={16} />
            </button>
          </div>
        )}


        {/* ============================================================== */}
        {/* EDIT PRODUCT MODAL (PRICE, SIZES, CATEGORY, STOCK)             */}
        {/* ============================================================== */}
        {editingProduct && (
          <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.65)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1.25rem',
            zIndex: 9999,
            backdropFilter: 'blur(4px)',
            WebkitBackdropFilter: 'blur(4px)'
          }}>
            <div style={{
              backgroundColor: 'var(--bg-surface)',
              borderRadius: '16px',
              border: '1.5px solid var(--border-subtle)',
              width: '100%',
              maxWidth: '640px',
              maxHeight: '90vh',
              overflowY: 'auto',
              boxShadow: 'var(--card-shadow)',
              color: 'var(--text-primary)'
            }}>
              {/* Modal Header */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '1.25rem 1.5rem',
                borderBottom: '1.5px solid var(--border-subtle)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Edit2 size={18} color="var(--accent-amber)" />
                  <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: '900', color: 'var(--text-primary)' }}>
                    Edit Product: {editingProduct.nameEn}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', padding: '0.2rem' }}
                >
                  <X size={20} />
                </button>
              </div>

              {/* Form Body */}
              <form onSubmit={handleSaveEdit} style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
                
                {/* Row 1: Price (SAR) & Category */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '800', color: 'var(--accent-amber)', marginBottom: '0.35rem' }}>
                      Price (SAR) *
                    </label>
                    <input
                      type="number"
                      step="0.050"
                      min="0.100"
                      required
                      value={editingProduct.price}
                      onChange={(e) => setEditingProduct({ ...editingProduct, price: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '0.65rem 0.85rem',
                        border: '1.5px solid var(--accent-amber)',
                        borderRadius: '8px',
                        fontSize: '0.95rem',
                        fontWeight: '800',
                        color: 'var(--text-primary)',
                        outline: 'none',
                        backgroundColor: 'var(--bg-input)'
                      }}
                    />
                  </div>

                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem', gap: '0.4rem' }}>
                      <label style={{ fontSize: '0.82rem', fontWeight: '800', color: 'var(--text-secondary)' }}>
                        Store Category *
                      </label>
                      <button
                        type="button"
                        onClick={() => setInlineCatTarget(inlineCatTarget === 'edit' ? null : 'edit')}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: 'var(--accent-amber)',
                          fontSize: '0.74rem',
                          fontWeight: '800',
                          cursor: 'pointer',
                          padding: 0
                        }}
                      >
                        {inlineCatTarget === 'edit' ? '✕ Close' : '+ Add Category'}
                      </button>
                    </div>
                    <select
                      value={editingProduct.category}
                      onChange={(e) => {
                        const nextCat = resolveCategoryForProduct(e.target.value, storeCategories);
                        setEditingProduct({
                          ...editingProduct,
                          category: nextCat?.id || e.target.value,
                          sizes: nextCat?.defaultOptions || editingProduct.sizes
                        });
                      }}
                      style={{
                        width: '100%',
                        padding: '0.65rem 0.85rem',
                        border: '1px solid var(--border-subtle)',
                        borderRadius: '8px',
                        fontSize: '0.86rem',
                        fontWeight: '600',
                        outline: 'none',
                        backgroundColor: 'var(--bg-input)',
                        color: 'var(--text-primary)'
                      }}
                    >
                      {groupedCategories.map(g => (
                        <optgroup key={g.id} label={g.labelEn} style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}>
                          {g.items.map(c => (
                            <option key={c.id} value={c.id} style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}>
                              {c.icon} {c.nameEn}
                            </option>
                          ))}
                        </optgroup>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Inline New Store Category Builder inside Edit Modal */}
                {inlineCatTarget === 'edit' && (
                  <div style={{
                    backgroundColor: 'var(--bg-surface-elevated)',
                    border: '1.5px solid var(--accent-amber)',
                    borderRadius: '12px',
                    padding: '0.95rem',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.7rem'
                  }}>
                    <div style={{ fontSize: '0.84rem', fontWeight: '900', color: 'var(--accent-amber)' }}>
                      + Create New Multi-Product Store Category
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem' }}>
                      <input className="admin-cat-input" type="text" placeholder="Category Name (e.g. Automotive & Tools) *" value={inlineCatForm.nameEn} onChange={(e) => setInlineCatForm({ ...inlineCatForm, nameEn: e.target.value })} />
                      <input className="admin-cat-input" type="text" dir="rtl" placeholder="اسم الفئة بالعربية (اختياري)" value={inlineCatForm.nameAr} onChange={(e) => setInlineCatForm({ ...inlineCatForm, nameAr: e.target.value })} />
                      <select className="admin-cat-input" value={inlineCatForm.group} onChange={(e) => setInlineCatForm({ ...inlineCatForm, group: e.target.value })}>
                        {CATEGORY_GROUPS.map(g => (
                          <option key={g.id} value={g.id} style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}>{g.labelEn}</option>
                        ))}
                      </select>
                      <input className="admin-cat-input" type="text" maxLength={4} placeholder="Icon (e.g. 🛍️)" value={inlineCatForm.icon} onChange={(e) => setInlineCatForm({ ...inlineCatForm, icon: e.target.value })} />
                      <input className="admin-cat-input" type="text" placeholder="Option Type (e.g. Size, Weight, Capacity)" value={inlineCatForm.optionLabelEn} onChange={(e) => setInlineCatForm({ ...inlineCatForm, optionLabelEn: e.target.value })} />
                      <input className="admin-cat-input" type="text" placeholder="Default Options (e.g. Small, Medium, Large)" value={inlineCatForm.defaultOptions} onChange={(e) => setInlineCatForm({ ...inlineCatForm, defaultOptions: e.target.value })} />
                    </div>
                    <input className="admin-cat-input" type="text" placeholder="Category Statement (what products belong here & what options to select)" value={inlineCatForm.statementEn} onChange={(e) => setInlineCatForm({ ...inlineCatForm, statementEn: e.target.value })} />
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                      <button type="button" onClick={() => setInlineCatTarget(null)} style={{ padding: '0.45rem 0.85rem', borderRadius: '6px', border: '1px solid var(--border-subtle)', backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)', fontWeight: '700', fontSize: '0.78rem', cursor: 'pointer' }}>Cancel</button>
                      <button type="button" onClick={handleQuickCreateCategory} style={{ padding: '0.45rem 0.95rem', borderRadius: '6px', border: 'none', backgroundColor: 'var(--accent-amber)', color: '#1C1B1A', fontWeight: '800', fontSize: '0.78rem', cursor: 'pointer' }}>Create & Select Category</button>
                    </div>
                  </div>
                )}

                {/* Category statement for the selected category */}
                <CategoryStatementPanel
                  category={resolveCategoryForProduct(editingProduct.category, storeCategories)}
                  currentOptions={editingProduct.sizes}
                  onPickOptions={(value) => setEditingProduct({ ...editingProduct, sizes: value })}
                />

                {/* Row 2: Available Options (label follows the selected category) */}
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '800', color: 'var(--text-secondary)', marginBottom: '0.2rem' }}>
                    {(resolveCategoryForProduct(editingProduct.category, storeCategories)?.optionLabelEn) || 'Available Size Options'} (Comma-separated) *
                  </label>
                  <p style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', margin: '0 0 0.35rem' }}>
                    Example: <code>{resolveCategoryForProduct(editingProduct.category, storeCategories)?.defaultOptions || 'Standard'}</code>
                  </p>
                  <input
                    type="text"
                    required
                    value={editingProduct.sizes}
                    onChange={(e) => setEditingProduct({ ...editingProduct, sizes: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '0.65rem 0.85rem',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: '8px',
                      fontSize: '0.88rem',
                      fontWeight: '700',
                      outline: 'none',
                      backgroundColor: 'var(--bg-input)',
                      color: 'var(--text-primary)'
                    }}
                  />
                </div>

                {/* Row 3: Product Names (En & Ar) */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
                      Product Name (English) *
                    </label>
                    <input
                      type="text"
                      required
                      value={editingProduct.nameEn}
                      onChange={(e) => setEditingProduct({ ...editingProduct, nameEn: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '0.6rem 0.85rem',
                        border: '1px solid var(--border-subtle)',
                        borderRadius: '8px',
                        fontSize: '0.85rem',
                        outline: 'none',
                        backgroundColor: 'var(--bg-input)',
                        color: 'var(--text-primary)'
                      }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
                      اسم المنتج (العربية)
                    </label>
                    <input
                      type="text"
                      dir="rtl"
                      value={editingProduct.nameAr}
                      onChange={(e) => setEditingProduct({ ...editingProduct, nameAr: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '0.6rem 0.85rem',
                        border: '1px solid var(--border-subtle)',
                        borderRadius: '8px',
                        fontSize: '0.85rem',
                        outline: 'none',
                        backgroundColor: 'var(--bg-input)',
                        color: 'var(--text-primary)'
                      }}
                    />
                  </div>
                </div>

                {/* Row 4: Stock & Threshold */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
                      Current Stock *
                    </label>
                    <input
                      type="number"
                      min="0"
                      required
                      value={editingProduct.stock}
                      onChange={(e) => setEditingProduct({ ...editingProduct, stock: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '0.6rem 0.85rem',
                        border: '1px solid var(--border-subtle)',
                        borderRadius: '8px',
                        fontSize: '0.88rem',
                        fontWeight: '700',
                        outline: 'none',
                        backgroundColor: 'var(--bg-input)',
                        color: 'var(--text-primary)'
                      }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
                      Low Stock Alert
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={editingProduct.threshold}
                      onChange={(e) => setEditingProduct({ ...editingProduct, threshold: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '0.6rem 0.85rem',
                        border: '1px solid var(--border-subtle)',
                        borderRadius: '8px',
                        fontSize: '0.88rem',
                        outline: 'none',
                        backgroundColor: 'var(--bg-input)',
                        color: 'var(--text-primary)'
                      }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
                      SKU Code
                    </label>
                    <input
                      type="text"
                      value={editingProduct.sku}
                      onChange={(e) => setEditingProduct({ ...editingProduct, sku: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '0.6rem 0.85rem',
                        border: '1px solid var(--border-subtle)',
                        borderRadius: '8px',
                        fontSize: '0.82rem',
                        fontFamily: 'monospace',
                        outline: 'none',
                        backgroundColor: 'var(--bg-input)',
                        color: 'var(--text-primary)'
                      }}
                    />
                  </div>
                </div>

                {/* Row 5: Image URL & Presets */}
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
                    Product Photo URL
                  </label>
                  <input
                    type="text"
                    value={editingProduct.image}
                    onChange={(e) => setEditingProduct({ ...editingProduct, image: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '0.6rem 0.85rem',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: '8px',
                      fontSize: '0.82rem',
                      outline: 'none',
                      backgroundColor: 'var(--bg-input)',
                      color: 'var(--text-primary)'
                    }}
                  />
                  {/* Image presets */}
                  <div style={{ display: 'flex', gap: '0.4rem', marginTop: '0.45rem', flexWrap: 'wrap', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>Store Photo Templates:</span>
                    {[
                      ...STORE_TEMPLATE_IMAGES.filter(t => t.category === editingProduct.category),
                      ...STORE_TEMPLATE_IMAGES.filter(t => t.category !== editingProduct.category)
                    ].map((p, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setEditingProduct({ ...editingProduct, image: p.url })}
                        style={{
                          fontSize: '0.68rem',
                          padding: '0.15rem 0.45rem',
                          borderRadius: '4px',
                          border: editingProduct.image === p.url ? '1px solid var(--accent-amber)' : '1px solid var(--border-subtle)',
                          backgroundColor: editingProduct.image === p.url ? 'var(--accent-amber-subtle)' : 'var(--bg-surface-elevated)',
                          color: editingProduct.image === p.url ? 'var(--accent-amber)' : 'var(--text-secondary)',
                          cursor: 'pointer'
                        }}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Row 6: Description */}
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
                    Product Description (English)
                  </label>
                  <textarea
                    rows={2}
                    value={editingProduct.descEn}
                    onChange={(e) => setEditingProduct({ ...editingProduct, descEn: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '0.6rem 0.85rem',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: '8px',
                      fontSize: '0.82rem',
                      outline: 'none',
                      resize: 'vertical',
                      backgroundColor: 'var(--bg-input)',
                      color: 'var(--text-primary)'
                    }}
                  />
                </div>

                {/* Modal Footer Buttons */}
                <div style={{
                  display: 'flex',
                  justifyContent: 'flex-end',
                  gap: '0.75rem',
                  borderTop: '1px solid var(--border-subtle)',
                  paddingTop: '1rem',
                  marginTop: '0.5rem'
                }}>
                  <button
                    type="button"
                    onClick={() => setEditingProduct(null)}
                    style={{
                      padding: '0.65rem 1.25rem',
                      backgroundColor: 'var(--bg-surface-elevated)',
                      color: 'var(--text-primary)',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: '8px',
                      fontWeight: '700',
                      fontSize: '0.85rem',
                      cursor: 'pointer'
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.45rem',
                      padding: '0.65rem 1.5rem',
                      backgroundColor: 'var(--accent-amber)',
                      color: '#1C1B1A',
                      border: 'none',
                      borderRadius: '8px',
                      fontWeight: '800',
                      fontSize: '0.88rem',
                      cursor: 'pointer',
                      boxShadow: '0 4px 12px rgba(217, 119, 6, 0.25)'
                    }}
                  >
                    <Save size={16} />
                    <span>Save Changes</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}


        {/* ============================================================== */}
        {/* ADD NEW PRODUCT MODAL (ADD EXTRA THINGS IN SHOP)                */}
        {/* ============================================================== */}
        {isAddModalOpen && (
          <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.65)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1.25rem',
            zIndex: 9999,
            backdropFilter: 'blur(4px)',
            WebkitBackdropFilter: 'blur(4px)'
          }}>
            <div style={{
              backgroundColor: 'var(--bg-surface)',
              borderRadius: '16px',
              border: '1.5px solid var(--border-subtle)',
              width: '100%',
              maxWidth: '640px',
              maxHeight: '90vh',
              overflowY: 'auto',
              boxShadow: 'var(--card-shadow)',
              color: 'var(--text-primary)'
            }}>
              {/* Modal Header */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '1.25rem 1.5rem',
                borderBottom: '1.5px solid var(--border-subtle)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Plus size={20} color="var(--accent-amber)" />
                  <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: '900', color: 'var(--text-primary)' }}>
                    Add New Product to Catalog
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', padding: '0.2rem' }}
                >
                  <X size={20} />
                </button>
              </div>

              {/* Form Body */}
              <form onSubmit={handleCreateProduct} style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
                
                {/* Row 1: Name En & Ar */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '800', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
                      Product Name (English) *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder={resolveCategoryForProduct(newProductForm.category, storeCategories)?.exampleNameEn || 'e.g. Premium Store Item'}
                      value={newProductForm.nameEn}
                      onChange={(e) => setNewProductForm({ ...newProductForm, nameEn: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '0.65rem 0.85rem',
                        border: '1px solid var(--border-subtle)',
                        borderRadius: '8px',
                        fontSize: '0.86rem',
                        outline: 'none',
                        backgroundColor: 'var(--bg-input)',
                        color: 'var(--text-primary)'
                      }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '800', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
                      اسم المنتج (العربية)
                    </label>
                    <input
                      type="text"
                      dir="rtl"
                      placeholder={resolveCategoryForProduct(newProductForm.category, storeCategories)?.exampleNameAr || 'مثال: منتج جديد'}
                      value={newProductForm.nameAr}
                      onChange={(e) => setNewProductForm({ ...newProductForm, nameAr: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '0.65rem 0.85rem',
                        border: '1px solid var(--border-subtle)',
                        borderRadius: '8px',
                        fontSize: '0.86rem',
                        outline: 'none',
                        backgroundColor: 'var(--bg-input)',
                        color: 'var(--text-primary)'
                      }}
                    />
                  </div>
                </div>

                {/* Row 2: Category & Price */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem', gap: '0.4rem' }}>
                      <label style={{ fontSize: '0.82rem', fontWeight: '800', color: 'var(--text-secondary)' }}>
                        Store Category *
                      </label>
                      <button
                        type="button"
                        onClick={() => setInlineCatTarget(inlineCatTarget === 'add' ? null : 'add')}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: 'var(--accent-amber)',
                          fontSize: '0.74rem',
                          fontWeight: '800',
                          cursor: 'pointer',
                          padding: 0
                        }}
                      >
                        {inlineCatTarget === 'add' ? '✕ Close' : '+ Add Category'}
                      </button>
                    </div>
                    <select
                      value={newProductForm.category}
                      onChange={(e) => handleNewProductCategoryChange(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '0.65rem 0.85rem',
                        border: '1px solid var(--border-subtle)',
                        borderRadius: '8px',
                        fontSize: '0.86rem',
                        fontWeight: '600',
                        outline: 'none',
                        backgroundColor: 'var(--bg-input)',
                        color: 'var(--text-primary)'
                      }}
                    >
                      {groupedCategories.map(g => (
                        <optgroup key={g.id} label={g.labelEn} style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}>
                          {g.items.map(c => (
                            <option key={c.id} value={c.id} style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}>
                              {c.icon} {c.nameEn}
                            </option>
                          ))}
                        </optgroup>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '800', color: 'var(--accent-amber)', marginBottom: '0.35rem' }}>
                      Price (SAR) *
                    </label>
                    <input
                      type="number"
                      step="0.050"
                      min="0.100"
                      required
                      value={newProductForm.price}
                      onChange={(e) => setNewProductForm({ ...newProductForm, price: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '0.65rem 0.85rem',
                        border: '1.5px solid var(--accent-amber)',
                        borderRadius: '8px',
                        fontSize: '0.95rem',
                        fontWeight: '800',
                        color: 'var(--text-primary)',
                        outline: 'none',
                        backgroundColor: 'var(--bg-input)'
                      }}
                    />
                  </div>
                </div>

                {/* Inline New Store Category Builder inside Add Product Modal */}
                {inlineCatTarget === 'add' && (
                  <div style={{
                    backgroundColor: 'var(--bg-surface-elevated)',
                    border: '1.5px solid var(--accent-amber)',
                    borderRadius: '12px',
                    padding: '0.95rem',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.7rem'
                  }}>
                    <div style={{ fontSize: '0.84rem', fontWeight: '900', color: 'var(--accent-amber)' }}>
                      + Create New Multi-Product Store Category
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem' }}>
                      <input className="admin-cat-input" type="text" placeholder="Category Name (e.g. Automotive & Tools) *" value={inlineCatForm.nameEn} onChange={(e) => setInlineCatForm({ ...inlineCatForm, nameEn: e.target.value })} />
                      <input className="admin-cat-input" type="text" dir="rtl" placeholder="اسم الفئة بالعربية (اختياري)" value={inlineCatForm.nameAr} onChange={(e) => setInlineCatForm({ ...inlineCatForm, nameAr: e.target.value })} />
                      <select className="admin-cat-input" value={inlineCatForm.group} onChange={(e) => setInlineCatForm({ ...inlineCatForm, group: e.target.value })}>
                        {CATEGORY_GROUPS.map(g => (
                          <option key={g.id} value={g.id} style={{ backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}>{g.labelEn}</option>
                        ))}
                      </select>
                      <input className="admin-cat-input" type="text" maxLength={4} placeholder="Icon (e.g. 🛍️)" value={inlineCatForm.icon} onChange={(e) => setInlineCatForm({ ...inlineCatForm, icon: e.target.value })} />
                      <input className="admin-cat-input" type="text" placeholder="Option Type (e.g. Size, Weight, Capacity)" value={inlineCatForm.optionLabelEn} onChange={(e) => setInlineCatForm({ ...inlineCatForm, optionLabelEn: e.target.value })} />
                      <input className="admin-cat-input" type="text" placeholder="Default Options (e.g. Small, Medium, Large)" value={inlineCatForm.defaultOptions} onChange={(e) => setInlineCatForm({ ...inlineCatForm, defaultOptions: e.target.value })} />
                    </div>
                    <input className="admin-cat-input" type="text" placeholder="Category Statement (what products belong here & what options to select)" value={inlineCatForm.statementEn} onChange={(e) => setInlineCatForm({ ...inlineCatForm, statementEn: e.target.value })} />
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                      <button type="button" onClick={() => setInlineCatTarget(null)} style={{ padding: '0.45rem 0.85rem', borderRadius: '6px', border: '1px solid var(--border-subtle)', backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)', fontWeight: '700', fontSize: '0.78rem', cursor: 'pointer' }}>Cancel</button>
                      <button type="button" onClick={handleQuickCreateCategory} style={{ padding: '0.45rem 0.95rem', borderRadius: '6px', border: 'none', backgroundColor: 'var(--accent-amber)', color: '#1C1B1A', fontWeight: '800', fontSize: '0.78rem', cursor: 'pointer' }}>Create & Select Category</button>
                    </div>
                  </div>
                )}

                {/* Category statement: what this category sells and which option type to enter */}
                <CategoryStatementPanel
                  category={resolveCategoryForProduct(newProductForm.category, storeCategories)}
                  currentOptions={newProductForm.sizes}
                  onPickOptions={(value) => setNewProductForm({ ...newProductForm, sizes: value })}
                />

                {/* Row 3: Available Options (label follows the selected category) */}
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '800', color: 'var(--text-secondary)', marginBottom: '0.2rem' }}>
                    {(resolveCategoryForProduct(newProductForm.category, storeCategories)?.optionLabelEn) || 'Available Sizes'} (Comma-separated) *
                  </label>
                  <p style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', margin: '0 0 0.35rem' }}>
                    Example: <code>{resolveCategoryForProduct(newProductForm.category, storeCategories)?.defaultOptions || 'Standard'}</code>
                  </p>
                  <input
                    type="text"
                    required
                    value={newProductForm.sizes}
                    onChange={(e) => setNewProductForm({ ...newProductForm, sizes: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '0.65rem 0.85rem',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: '8px',
                      fontSize: '0.88rem',
                      fontWeight: '700',
                      outline: 'none',
                      backgroundColor: 'var(--bg-input)',
                      color: 'var(--text-primary)'
                    }}
                  />
                </div>

                {/* Row 4: Stock & SKU */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
                      Initial Stock Quantity *
                    </label>
                    <input
                      type="number"
                      min="1"
                      required
                      value={newProductForm.stock}
                      onChange={(e) => setNewProductForm({ ...newProductForm, stock: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '0.6rem 0.85rem',
                        border: '1px solid var(--border-subtle)',
                        borderRadius: '8px',
                        fontSize: '0.88rem',
                        fontWeight: '700',
                        outline: 'none',
                        backgroundColor: 'var(--bg-input)',
                        color: 'var(--text-primary)'
                      }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
                      SKU Code (Optional)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. SHOP-ITEM-01"
                      value={newProductForm.sku}
                      onChange={(e) => setNewProductForm({ ...newProductForm, sku: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '0.6rem 0.85rem',
                        border: '1px solid var(--border-subtle)',
                        borderRadius: '8px',
                        fontSize: '0.82rem',
                        fontFamily: 'monospace',
                        outline: 'none',
                        backgroundColor: 'var(--bg-input)',
                        color: 'var(--text-primary)'
                      }}
                    />
                  </div>
                </div>

                {/* Row 5: Photo URL */}
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
                    Product Photo URL
                  </label>
                  <input
                    type="text"
                    value={newProductForm.image}
                    onChange={(e) => setNewProductForm({ ...newProductForm, image: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '0.6rem 0.85rem',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: '8px',
                      fontSize: '0.82rem',
                      outline: 'none',
                      backgroundColor: 'var(--bg-input)',
                      color: 'var(--text-primary)'
                    }}
                  />
                  {/* Preset Buttons */}
                  <div style={{ display: 'flex', gap: '0.4rem', marginTop: '0.45rem', flexWrap: 'wrap', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>Store Photo Templates:</span>
                    {[
                      ...STORE_TEMPLATE_IMAGES.filter(t => t.category === newProductForm.category),
                      ...STORE_TEMPLATE_IMAGES.filter(t => t.category !== newProductForm.category)
                    ].map((p, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setNewProductForm({ ...newProductForm, image: p.url })}
                        style={{
                          fontSize: '0.68rem',
                          padding: '0.15rem 0.45rem',
                          borderRadius: '4px',
                          border: newProductForm.image === p.url ? '1px solid var(--accent-amber)' : '1px solid var(--border-subtle)',
                          backgroundColor: newProductForm.image === p.url ? 'var(--accent-amber-subtle)' : 'var(--bg-surface-elevated)',
                          color: newProductForm.image === p.url ? 'var(--accent-amber)' : 'var(--text-secondary)',
                          cursor: 'pointer'
                        }}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Row 6: Description */}
                <div>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: '700', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
                    Description (Optional)
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Brief description of the product, materials, and features..."
                    value={newProductForm.descEn}
                    onChange={(e) => setNewProductForm({ ...newProductForm, descEn: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '0.6rem 0.85rem',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: '8px',
                      fontSize: '0.82rem',
                      outline: 'none',
                      resize: 'vertical',
                      backgroundColor: 'var(--bg-input)',
                      color: 'var(--text-primary)'
                    }}
                  />
                </div>

                {/* Modal Footer Buttons */}
                <div style={{
                  display: 'flex',
                  justifyContent: 'flex-end',
                  gap: '0.75rem',
                  borderTop: '1px solid var(--border-subtle)',
                  paddingTop: '1rem',
                  marginTop: '0.5rem'
                }}>
                  <button
                    type="button"
                    onClick={() => setIsAddModalOpen(false)}
                    style={{
                      padding: '0.65rem 1.25rem',
                      backgroundColor: 'var(--bg-surface-elevated)',
                      color: 'var(--text-primary)',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: '8px',
                      fontWeight: '700',
                      fontSize: '0.85rem',
                      cursor: 'pointer'
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.45rem',
                      padding: '0.65rem 1.5rem',
                      backgroundColor: 'var(--accent-amber)',
                      color: '#1C1B1A',
                      border: 'none',
                      borderRadius: '8px',
                      fontWeight: '800',
                      fontSize: '0.88rem',
                      cursor: 'pointer',
                      boxShadow: '0 4px 12px rgba(217, 119, 6, 0.25)'
                    }}
                  >
                    <Plus size={16} />
                    <span>Publish Item to Shop</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}


      </div>
    </div>
  );
}
