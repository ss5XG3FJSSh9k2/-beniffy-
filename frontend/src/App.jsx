/* global FormData, URLSearchParams */

/* global CustomEvent, Notification */
import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { createPortal, flushSync } from 'react-dom';
import { 
  ShoppingBag, 
  Home,
  Smartphone, 
  Settings, 
  Database, 
  Sparkles, 
  ShieldAlert, 
  ArrowRightLeft, 
  UserCheck, 
  Wifi, 
  WifiOff, 
  CheckCircle2, 
  TrendingUp, 
  Calculator, 
  Plus, 
  Minus, 
  RotateCcw,
  Download,
  AlertCircle,
  Info,
  Gift,
  Truck,
  Store,
  Key,
  Share2,
  User,
  RefreshCw,
  MessageSquare,
  Search,
  X,
  Signal,
  Package,
  BarChart2,
  AlertTriangle,
  MapPin,
  Phone,
  LogOut,
  HelpCircle,
  Clock,
  ArrowLeft,
  Tv,
  Globe,
  Languages,
  ChevronDown,
  ChevronUp,
  FileText,
  UserPlus,
  CreditCard,
  Timer,
  ShieldOff,
  CheckCheck,
  Ban,
  Banknote,
  Lock,
  Check,
  ArrowRight,
  Edit,
  Trash2,
  Star,
  Bell,
  Mail,
  Wrench
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import { API_BASE, asList } from './lib/api';
import { THEME_APPS, THEME_KEY, loadThemes, systemDark } from './lib/theme';
import { CALC_AVG_MARGIN_PCT, SERVICE_TYPES, getServiceTypeLabel } from './lib/services';
import { resolveImageUrl, resizeImageToSquare } from './lib/images';
import { isWithinOpeningHours } from './lib/hours';
import { normalizeFrontendPhone, toUiOrder, toUiOrders, plural } from './lib/format';
import { RECAPTCHA_SITE_KEY, loadRecaptcha } from './lib/recaptcha';
import { SIGNUP_FIELD_IDS, validateKycId } from './lib/validation';
import { useLeaveGuard } from './hooks/useLeaveGuard';
import { ProductImage } from './components/ProductImage';
import { PanelErrorBoundary } from './components/PanelErrorBoundary';
import { MemoizedStockistRow, MemoizedCustomerRow, MemoizedOrderRow, MemoizedAuditLogRow } from './components/MemoizedRows';
import { NumberStepper } from './components/NumberStepper';
import { ModalLayer, ModalLayerContext } from './components/ModalLayer';
import { ToastView } from './components/ToastView';
import { UnsavedChangesBar } from './components/UnsavedChangesBar';
import { LeaveGuardModal } from './components/LeaveGuardModal';
import { NotificationPanel } from './components/NotificationPanel';
import { TimePicker } from './components/TimePicker';
import { FieldError } from './components/FieldError';
import { ThemeToggle } from './components/ThemeToggle';
import { AppSplash } from './components/AppSplash';
import { BeniffyWordmark } from './components/BeniffyWordmark';
import { AlternativeShops } from './components/AlternativeShops';
import { PhoneInput } from './components/PhoneInput';
import { OtpInput } from './components/OtpInput';
import { UpiQrCode } from './components/UpiQrCode';
import { AppContext } from './context/AppContext';
import AdminView from './components/admin/AdminView';
import CustomerView from './components/customer/CustomerView';
import StockistView from './components/stockist/StockistView';
import PartnerView from './components/partner/PartnerView';
import MarketingView from './components/marketing/MarketingView';
import DbInspector from './components/dbinspector/DbInspector';
import AuthForm from './components/auth/AuthForm';
import ToastLayer from './components/layout/ToastLayer';
import ConfirmModal from './components/layout/ConfirmModal';
import DeliveredModal from './components/layout/DeliveredModal';
import SimulatorHeader from './components/layout/SimulatorHeader';
import DevToolsFooter from './components/layout/DevToolsFooter';
import CookieBanner from './components/layout/CookieBanner';
import AppFooter from './components/layout/AppFooter';
import RedeemConfirmModal from './components/modals/customer/RedeemConfirmModal';
import RedeemSuccessModal from './components/modals/customer/RedeemSuccessModal';
import FraudReportModal from './components/modals/customer/FraudReportModal';
import SelfServicePhoneModal from './components/modals/shared/SelfServicePhoneModal';
import BillHistoryModal from './components/modals/stockist/BillHistoryModal';
import RejectOrderModal from './components/modals/stockist/RejectOrderModal';
import PromoteLeadModal from './components/modals/admin/PromoteLeadModal';
import RejectLeadModal from './components/modals/admin/RejectLeadModal';
import ApproveRedemptionModal from './components/modals/admin/ApproveRedemptionModal';
import RejectRedemptionModal from './components/modals/admin/RejectRedemptionModal';
import ResolveDisputeModal from './components/modals/admin/ResolveDisputeModal';
import PartnerDetailModal from './components/modals/admin/PartnerDetailModal';
import RedemptionDetailModal from './components/modals/admin/RedemptionDetailModal';
import GenericRewardModal from './components/modals/admin/GenericRewardModal';
import EditCustomerModal from './components/modals/admin/EditCustomerModal';
import ChangePhoneModal from './components/modals/admin/ChangePhoneModal';
import RegionModal from './components/modals/admin/RegionModal';
import PointsCreditModal from './components/modals/admin/PointsCreditModal';
import CustomerDetailModal from './components/modals/admin/CustomerDetailModal';
import CreateStockistModal from './components/modals/admin/CreateStockistModal';
import EditStockistModal from './components/modals/admin/EditStockistModal';
import CommissionRateModal from './components/modals/admin/CommissionRateModal';
import StockistRegionModal from './components/modals/admin/StockistRegionModal';
import LeadDetailModal from './components/modals/admin/LeadDetailModal';
import FraudReportDetailModal from './components/modals/admin/FraudReportDetailModal';
import StoreOverrideModal from './components/modals/admin/StoreOverrideModal';
import RemoveOverrideConfirmModal from './components/modals/admin/RemoveOverrideConfirmModal';
import ViewingBillModal from './components/modals/admin/ViewingBillModal';
import RejectBillModal from './components/modals/admin/RejectBillModal';
import StockistDetailModal from './components/modals/admin/StockistDetailModal';
import KycApproveModal from './components/modals/admin/KycApproveModal';
import KycActionModal from './components/modals/admin/KycActionModal';
import KycDocumentModal from './components/modals/admin/KycDocumentModal';
import StockistListModal from './components/modals/admin/StockistListModal';
import { PrivacyPolicyModal, TermsModal, RefundPolicyModal, CookiesPolicyModal } from './components/layout/PolicyModals';

export default function App() {
  const [osDark, setOsDark] = React.useState(systemDark);
  React.useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const on = (e) => setOsDark(e.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  const resolve = (pref) => pref === 'system' || !pref ? (osDark ? 'dark' : 'light') : pref;

  const [themes, setThemes] = React.useState(loadThemes);
  const vtRef = React.useRef(null);
  const activeVtRef = vtRef;
  
  const switchingRef = React.useRef(false);

  const toggleTheme = (app, e) => {
    if (switchingRef.current) return;
    const currentResolved = resolve(themes[app]);
    const next = currentResolved === 'light' ? 'dark' : 'light';
    const applyTheme = () => {
      document.documentElement.setAttribute('data-theme', next);
      flushSync(() => setThemes(prev => ({ ...prev, [app]: next })));
    };

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (typeof document.startViewTransition !== 'function' || reduced) {
      document.documentElement.classList.add('theme-switching');
      applyTheme();
      setTimeout(() => document.documentElement.classList.remove('theme-switching'), 320);
      return;
    }

    switchingRef.current = true;
    const rect = e.currentTarget.getBoundingClientRect();
    const w = window.innerWidth, h = window.innerHeight;
    const x = rect.left + rect.width / 2 < w / 2 ? 0 : w;
    const y = rect.top + rect.height / 2 < h / 2 ? 0 : h;
    const r = Math.ceil(Math.hypot(w, h) / 0.5) + 2;
    const size = [`0px 0px`, `${2 * r}px ${2 * r}px`];
    const pos = [`${x}px ${y}px`, `${x - r}px ${y - r}px`];

    document.documentElement.classList.add('vt-root-sweep');
    const vt = document.startViewTransition(applyTheme);
    activeVtRef.current = vt;
    vtRef.current = vt;
    vt.ready.then(() => {
      document.documentElement.animate(
        { maskSize: size, maskPosition: pos, webkitMaskSize: size, webkitMaskPosition: pos },
        { duration: 2700, easing: 'cubic-bezier(0.4, 0, 0.2, 1)', fill: 'forwards', pseudoElement: '::view-transition-new(root)' }
      );
    }).catch(() => {});
    vt.finished.catch(() => {}).finally(() => { 
      document.documentElement.classList.remove('vt-root-sweep');
      switchingRef.current = false; 
      activeVtRef.current = null;
      vtRef.current = null;
      document.getAnimations().forEach(a => {
        if (a.effect?.pseudoElement?.startsWith('::view-transition')) a.cancel();
      });
    });
  };

  const togglePhoneTheme = (app, next, e) => {
    if (switchingRef.current) return;
    const phone = e.currentTarget.closest('.phone-mockup');
    
    const currentResolved = resolve(themes[app]);
    const nextResolved = resolve(next);
    
    const applyTheme = () => {
      flushSync(() => setThemes(prev => ({ ...prev, [app]: next })));
    };

    if (currentResolved === nextResolved) {
      applyTheme();
      return;
    }

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (typeof document.startViewTransition !== 'function' || reduced || !phone) {
      if (phone) phone.classList.add('theme-switching');
      applyTheme();
      if (phone) setTimeout(() => phone.classList.remove('theme-switching'), 320);
      return;
    }

    switchingRef.current = true;
    const rect = e.currentTarget.getBoundingClientRect();
    const phoneRect = phone.getBoundingClientRect();
    const phoneWidth = phoneRect.width, phoneHeight = phoneRect.height;
    const relX = rect.left + rect.width / 2 - phoneRect.left;
    const relY = rect.top + rect.height / 2 - phoneRect.top;
    
    const x = relX < phoneWidth / 2 ? 0 : phoneWidth;
    const y = relY < phoneHeight / 2 ? 0 : phoneHeight;
    const r = Math.ceil(Math.hypot(phoneWidth, phoneHeight) / 0.5) + 2;
    const size = [`0px 0px`, `${2 * r}px ${2 * r}px`];
    const pos = [`${x}px ${y}px`, `${x - r}px ${y - r}px`];

    const vt = document.startViewTransition(applyTheme);
    activeVtRef.current = vt;
    vtRef.current = vt;
    vt.ready.then(() => {
      document.documentElement.animate(
        { maskSize: size, maskPosition: pos, webkitMaskSize: size, webkitMaskPosition: pos },
        { duration: 2700, easing: 'cubic-bezier(0.4, 0, 0.2, 1)', fill: 'forwards', pseudoElement: '::view-transition-new(phone-app)' }
      );
    }).catch(() => {});
    vt.finished.catch(() => {}).finally(() => { 
      switchingRef.current = false; 
      activeVtRef.current = null;
      vtRef.current = null;
      document.getAnimations().forEach(a => {
        if (a.effect?.pseudoElement?.startsWith('::view-transition')) a.cancel();
      });
    });
  };

  React.useEffect(() => {
    let pendingTap = null;
    const onPointerDown = (e) => {
      const vt = activeVtRef.current;
      if (!vt) return;
      vt.skipTransition();
      document.getAnimations().forEach(a => {
        if (a.effect?.pseudoElement?.startsWith('::view-transition')) a.cancel();
      });
      pendingTap = { x: e.clientX, y: e.clientY };
    };
    const onClick = (e) => {
      if (!pendingTap) return;
      const tap = pendingTap; pendingTap = null;
      if (e.target !== document.documentElement && e.target !== document.body) return;
      const el = document.elementFromPoint(tap.x, tap.y);
      if (!el || el === document.documentElement || el === document.body) return;
      if (typeof el.focus === 'function') el.focus();
      el.click();
    };
    const onSkipOnly = () => {
      if (activeVtRef.current) {
        activeVtRef.current.skipTransition();
        document.getAnimations().forEach(a => {
          if (a.effect?.pseudoElement?.startsWith('::view-transition')) a.cancel();
        });
      }
    };
    window.addEventListener('pointerdown', onPointerDown, true);
    window.addEventListener('click', onClick, true);
    window.addEventListener('keydown', onSkipOnly, true);
    window.addEventListener('wheel', onSkipOnly, { capture: true, passive: true });
    window.addEventListener('touchmove', onSkipOnly, { capture: true, passive: true });
    return () => {
      window.removeEventListener('pointerdown', onPointerDown, true);
      window.removeEventListener('click', onClick, true);
      window.removeEventListener('keydown', onSkipOnly, true);
      window.removeEventListener('wheel', onSkipOnly, { capture: true, passive: true });
      window.removeEventListener('touchmove', onSkipOnly, { capture: true, passive: true });
    };
  }, []);

  function urlBase64ToUint8Array(base64String) {
    const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
    const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
    const raw = window.atob(base64);
    const arr = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i++) arr[i] = raw.charCodeAt(i);
    return arr;
  }

  const enablePushAlerts = async () => {
    try {
      if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
        showToast(t('Push alerts aren\'t supported on this browser', 'इस ब्राउज़र पर पुश अलर्ट काम नहीं करते', 'এই ব্রাউজারে পুশ অ্যালার্ট সমর্থিত নয়'), 'error');
        return;
      }
      const perm = await Notification.requestPermission();
      if (perm !== 'granted') {
        showToast(t('Notification permission denied. Enable it in browser settings', 'सूचना की अनुमति अस्वीकृत है। ब्राउज़र सेटिंग्स से चालू करें', 'বিজ্ঞপ্তির অনুমতি দেওয়া হয়নি। ব্রাউজার সেটিংস থেকে চালু করুন'), 'error');
        return;
      }
      const reg = await navigator.serviceWorker.register('/sw.js');
      await navigator.serviceWorker.ready;
      const vapidRes = await fetch(`${API_BASE}/config/vapid`);
      const { publicKey } = await vapidRes.json();
      if (!publicKey) { showToast(t('Push not configured on server', 'सर्वर पर पुश अलर्ट सेट नहीं है', 'সার্ভারে পুশ অ্যালার্ট সেট করা নেই'), 'error'); return; }
      const subscription = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(publicKey)
      });
      const res = await fetch(`${API_BASE}/stockist/push-subscription`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-User-Id': currentUser.id },
        body: JSON.stringify({ subscription })
      });
      if (res.ok) showToast(t('Order alerts enabled on this device', 'इस डिवाइस पर ऑर्डर अलर्ट चालू हो गए हैं', 'এই ডিভাইসে অর্ডার অ্যালার্ট চালু হয়েছে'), 'success');
      else throw new Error('save-failed');
    } catch (e) {
      console.error('[push] enable failed:', e);
      showToast('Couldn\'t enable push alerts: ' + (e.message || 'unknown error'), 'error');
    }
  };
  const isDevMode = new URLSearchParams(window.location.search).has('dev');

  const adminFetch = (path, options = {}) => {
    let url = path;
    if (typeof path === 'string' && (path.startsWith('http') || (API_BASE && path.startsWith(API_BASE)))) {
      if (import.meta.env?.DEV || (typeof window !== 'undefined' && (window.__BENIFFY_TEST__ || window.__FASTNET_TEST__ || isDevMode))) {
        console.warn(`[adminFetch] Warning: received full URL instead of relative path: ${path}`);
      }
      url = path;
    } else {
      url = `${API_BASE}${typeof path === 'string' && path.startsWith('/') ? path : `/${path}`}`;
    }
    const adminId = (currentUser && currentUser.role === 'ADMIN') ? currentUser.id : (currentUser?.id || '');
    return fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token') || ''}`,
        'x-admin-user-id': adminId,
        'x-admin-id': adminId,
        ...(options.headers || {})
      }
    });
  };
  const [isVerifyingSession, setIsVerifyingSession] = useState(() => {
    try { return !!localStorage.getItem('token') && !!localStorage.getItem('currentUser'); }
    catch { return false; }
  });
  const [activeRole, setActiveRole] = useState(() => {
    try {
      const p = new URLSearchParams(window.location.search).get('role') || sessionStorage.getItem('beniffy.initialRole') || sessionStorage.getItem('fastnet.initialRole');
      if (['marketing', 'customer', 'stockist', 'admin', 'partner', 'db'].includes(p)) return p;
    } catch {}
    return 'marketing';
  });
  const phoneRef = useRef(null);
  const [phoneEl, setPhoneElState] = useState(null);
  const setPhoneEl = useCallback((el) => {
    phoneRef.current = el;
    setPhoneElState(prev => (prev === el ? prev : el));
  }, []);
  const modalLayerValue = useMemo(() => ({
    phoneEl,
    inPhone: ['customer', 'stockist', 'partner'].includes(activeRole)
  }), [phoneEl, activeRole]);
  const renders = useRef(0);
  renders.current++;
  if (typeof window !== 'undefined' && (import.meta.env?.DEV || window.__BENIFFY_TEST__ || window.__FASTNET_TEST__)) {
    window.__beniffy_render_count = renders.current;
    window.__fastnet_render_count = renders.current;
  }

  const [splash, setSplash] = useState(() => {
    try {
      const p = new URLSearchParams(window.location.search).get('role') || sessionStorage.getItem('beniffy.initialRole') || sessionStorage.getItem('fastnet.initialRole');
      if (['customer', 'stockist', 'partner'].includes(p)) return { app: p, key: 1 };
    } catch {}
    return { app: null, key: 0 };
  });
  const [dbState, setDbState] = useState(null);
  const [regions, setRegions] = useState([]);
  const [selectedRegionId, setSelectedRegionId] = useState('');
  const [demoOtpMode, setDemoOtpMode] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  // A new session renders a different screen; start it at the top of the page.
  useEffect(() => {
    if (currentUser?.id) window.scrollTo(0, 0);
  }, [currentUser?.id]);
  const [showPersonalDetails, setShowPersonalDetails] = useState(false);
  const [calcConfig, setCalcConfig] = useState(null); // { stockist_reinvest_pct, points_from_pot_pct }

  useEffect(() => {
    if (activeRole === 'marketing' && !calcConfig) {
      fetch(`${API_BASE}/config/calculator`)
        .then(res => res.ok ? res.json() : null)
        .then(data => {
          if (data && typeof data.stockist_reinvest_pct === 'number') {
            setCalcConfig(data);
          }
        })
        .catch(() => {});
    }
  }, [activeRole, calcConfig]);
  
  const [rejectOrderModal, setRejectOrderModal] = useState(null);

  const persistSession = (user, token) => {
    setCurrentUser(user);
    try {
      localStorage.setItem('currentUser', JSON.stringify(user));
      if (token) localStorage.setItem('token', token);
    } catch {}
  };

  const resetAuthForm = () => {
    setShowCustomerSignup(false);
    setShowStockistSignup(false);
    setShowPartnerApply(false);
    setOtpSent(false);
    setOtpDeliveryInfo(null);
    setCustomerWhatsappOptIn(false);
    setLoginPhone('');
    setLoginErrorMessage('');
    setLoginOtp('');
    setRegName('');
    setRegEmail('');
    setRegPhone('');
    setRegPhoneError('');
    setSignupIdentifierType('phone');
    setSignupShowMissing(false);
    setRegAddress('');
    setRegRegion(regions.length > 0 ? regions[0].id : '');
    setRegShopName('');
    setRegKycType2('Aadhaar');
    setRegKycNumber2('');
    setAadhaarDigits('');
    setAadhaarDisplay('');
    setAadhaarError('');
    setRegDocPhoto(null);
    setCustomerTermsAgreed(false);
    setSignupCablePartnerId('');
    setNoCableProvider(false);
    setHasBroadbandAnswered(false);
    setHasBroadband(false);
    setSignupBroadbandPartnerId('');
    setNoBroadbandProvider(false);
    setSignupReferralCode('');
  };

  const clearSession = () => {
    resetAuthForm();
    try {
      localStorage.removeItem('currentUser');
      localStorage.removeItem('token');
      localStorage.removeItem('adminTabLastSeen');
      localStorage.removeItem('beniffy_carts');
      localStorage.removeItem('fastnet_carts');
      localStorage.removeItem('beniffy_partner_session');
      localStorage.removeItem('fastnet_partner_session');
    } catch {}
    setCurrentUser(null);
  };

  useEffect(() => {
    const onSessionExpired = () => {
      clearSession();
      showToast(t('Your session expired. Please log in again.', 'आपका सत्र समाप्त हो गया है। कृपया फिर से लॉग इन करें।', 'আপনার সেশন শেষ হয়ে গেছে। দয়া করে আবার লগ ইন করুন।'), 'error');
    };
    window.addEventListener('session-expired', onSessionExpired);
    return () => window.removeEventListener('session-expired', onSessionExpired);
  }, []);

  useEffect(() => {
    const raw = (() => { try { return localStorage.getItem('currentUser'); } catch { return null; } })();
    const token = (() => { try { return localStorage.getItem('token'); } catch { return null; } })();
    if (!raw || !token) {
      setIsVerifyingSession(false);
      return;
    }

    try { 
      const parsed = JSON.parse(raw); 
      if (!parsed || !parsed.id || !parsed.role) throw new Error('invalid');
      // Delaying setCurrentUser until /auth/me completes
    } catch { 
      clearSession(); 
      setIsVerifyingSession(false);
      return; 
    }

    fetch(`${API_BASE}/auth/me`)
      .then(r => r.ok ? r.json() : Promise.reject(r.status))
      .then(d => {
        if (!d.user || !d.user.id || !d.user.role) throw new Error('invalid');
        persistSession(d.user, d.token);
      })
      .catch(() => clearSession())
      .finally(() => setIsVerifyingSession(false));
  }, []);

  const [supportPhone, setSupportPhone] = useState('');
  const [supportWhatsapp, setSupportWhatsapp] = useState('');
  const [supportEmail, setSupportEmail] = useState('');
  const [supportHours, setSupportHours] = useState('');
  const [adminSupportPhone, setAdminSupportPhone] = useState('');
  const [adminSupportWhatsapp, setAdminSupportWhatsapp] = useState('');
  const [adminSupportEmail, setAdminSupportEmail] = useState('');
  const [adminSupportHours, setAdminSupportHours] = useState('');
  const [savingSupportSettings, setSavingSupportSettings] = useState(false);
  const [supportSettingsError, setSupportSettingsError] = useState('');
  const [supportSettingsSuccess, setSupportSettingsSuccess] = useState('');
  const [supportSettingsDirty, setSupportSettingsDirty] = useState(false);
  const supportSettingsDirtyRef = useRef(false);
  useEffect(() => {
    supportSettingsDirtyRef.current = supportSettingsDirty;
  }, [supportSettingsDirty]);

  const [paymentsMode, setPaymentsMode] = useState('test');
  const [smsMode, setSmsMode] = useState('test');
  const [emailMode, setEmailMode] = useState('test');
  const [whatsappMode, setWhatsappMode] = useState('test');
  const [integrationsList, setIntegrationsList] = useState([]);
  const [dbResetStatus, setDbResetStatus] = useState(null);
  const [loadingIntegrations, setLoadingIntegrations] = useState(false);
  const [adminSettingsSubTab, setAdminSettingsSubTab] = useState('config');
  const [checkoutPaymentMethod, setCheckoutPaymentMethod] = useState('PAY_AT_HANDOVER');
  const [editStkLinkedAccount, setEditStkLinkedAccount] = useState('');

  const [adminOutboxList, setAdminOutboxList] = useState([]);
  const [loadingOutbox, setLoadingOutbox] = useState(false);
  const [outboxChannelFilter, setOutboxChannelFilter] = useState('');

  const fetchAdminOutbox = useCallback(async (channel) => {
    setLoadingOutbox(true);
    try {
      const activeFilter = channel !== undefined ? channel : outboxChannelFilter;
      const q = activeFilter ? `?channel=${encodeURIComponent(activeFilter)}` : '';
      const res = await adminFetch(`/admin/outbox${q}`);
      if (res.ok) {
        const data = await res.json().catch(() => ({}));
        setAdminOutboxList(data.messages || []);
      }
    } catch (e) {
      // ignore
    } finally {
      setLoadingOutbox(false);
    }
  }, [adminFetch, outboxChannelFilter]);

  const clearAdminOutbox = useCallback(async () => {
    try {
      await adminFetch('/admin/outbox/clear', { method: 'POST' });
      fetchAdminOutbox();
    } catch (e) {
      // ignore
    }
  }, [adminFetch, fetchAdminOutbox]);

  const fetchAdminIntegrations = useCallback(async () => {
    setLoadingIntegrations(true);
    try {
      const res = await adminFetch('/admin/integrations');
      if (res.ok) {
        const data = await res.json().catch(() => ({}));
        setIntegrationsList(data.integrations || []);
        if (data.database_reset) setDbResetStatus(data.database_reset);
      }
    } catch (e) {
      // ignore
    } finally {
      setLoadingIntegrations(false);
    }
  }, [adminFetch]);

  const fetchSystemConfig = useCallback(() => {
    fetch(`${API_BASE}/config`)
      .then(res => res.ok ? res.json() : null)
      .then(cfg => {
        if (!cfg) return;
        if (cfg.payments_mode) {
          setPaymentsMode(cfg.payments_mode);
        }
        if (cfg.sms_mode) {
          setSmsMode(cfg.sms_mode);
        }
        if (cfg.email_mode) {
          setEmailMode(cfg.email_mode);
        }
        if (cfg.whatsapp_mode) {
          setWhatsappMode(cfg.whatsapp_mode);
        }
        const sPhone = cfg.support_phone || (cfg.support && cfg.support.phone) || '';
        const sWhatsapp = cfg.support_whatsapp || (cfg.support && cfg.support.whatsapp) || '';
        const sEmail = cfg.support_email || (cfg.support && cfg.support.email) || '';
        const sHours = cfg.support_hours || (cfg.support && cfg.support.hours) || '';
        setSupportPhone(sPhone);
        setSupportWhatsapp(sWhatsapp);
        setSupportEmail(sEmail);
        setSupportHours(sHours);
        if (!supportSettingsDirtyRef.current) {
          setAdminSupportPhone(sPhone);
          setAdminSupportWhatsapp(sWhatsapp);
          setAdminSupportEmail(sEmail);
          setAdminSupportHours(sHours);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    fetch(`${API_BASE}/regions`)
      .then(res => res.ok ? res.json() : [])
      .then(data => {
        const list = Array.isArray(data) ? data : [];
        setRegions(list);
        setAllSystemRegions(list);
      })
      .catch(() => {});
    fetchSystemConfig();
  }, [fetchSystemConfig]);
  const [confirmCancelOrderId, setConfirmCancelOrderId] = useState(null);
  const [confirmDeliverySwitchOrderId, setConfirmDeliverySwitchOrderId] = useState(null);

  // Compliance & Legal Policy Modals State (Part 2 Items 6-9)
  const [showPrivacyPolicyModal, setShowPrivacyPolicyModal] = useState(false);
  const [showTermsModal, setShowTermsModal] = useState(false);
  const [showRefundPolicyModal, setShowRefundPolicyModal] = useState(false);
  const [showCookiesPolicyModal, setShowCookiesPolicyModal] = useState(false);
  const [cookieConsent, setCookieConsent] = useState(() => typeof localStorage !== 'undefined' ? (localStorage.getItem('beniffy_cookie_consent') || localStorage.getItem('fastnet_cookie_consent')) : null);
  const cookieBannerRef = React.useRef(null);

  React.useEffect(() => {
    if (cookieConsent) {
      if (typeof document !== 'undefined') {
        document.documentElement.style.setProperty('--cookie-banner-offset', '0px');
      }
      return;
    }

    const bannerEl = cookieBannerRef.current;
    if (!bannerEl) {
      if (typeof document !== 'undefined') {
        document.documentElement.style.setProperty('--cookie-banner-offset', '0px');
      }
      return;
    }

    const updateOffset = () => {
      const el = cookieBannerRef.current;
      if (!el) {
        if (typeof document !== 'undefined') {
          document.documentElement.style.setProperty('--cookie-banner-offset', '0px');
        }
        return;
      }
      const rect = el.getBoundingClientRect();
      const style = window.getComputedStyle(el);
      const bottomOffset = parseFloat(style.bottom) || 16;
      const bannerHeight = rect.height || el.offsetHeight || 0;
      const offset = Math.round(bannerHeight + bottomOffset + 12);
      document.documentElement.style.setProperty('--cookie-banner-offset', `${offset}px`);
    };

    updateOffset();

    let ro = null;
    if (typeof window !== 'undefined' && typeof window.ResizeObserver !== 'undefined') {
      ro = new window.ResizeObserver(() => {
        updateOffset();
      });
      ro.observe(bannerEl);
    }
    window.addEventListener('resize', updateOffset);

    return () => {
      if (ro) {
        ro.disconnect();
      }
      window.removeEventListener('resize', updateOffset);
      if (typeof document !== 'undefined') {
        document.documentElement.style.setProperty('--cookie-banner-offset', '0px');
      }
    };
  }, [cookieConsent]);

  // Setup state (Round BF5d)
  const [needsSetup, setNeedsSetup] = useState(false);
  const themeApp = needsSetup ? 'admin' : activeRole === 'db' ? 'admin' : ['customer','stockist','partner'].includes(activeRole) ? 'marketing' : activeRole;
  const theme = resolve(themes[themeApp] || 'light');
  React.useLayoutEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const prevThemeAppRef = React.useRef(themeApp);
  React.useLayoutEffect(() => {
    if (prevThemeAppRef.current !== themeApp) {
      prevThemeAppRef.current = themeApp;
      if (vtRef.current) { vtRef.current.skipTransition(); vtRef.current = null; }
    }
  }, [themeApp]);
  React.useEffect(() => {
    try { window.localStorage.setItem(THEME_KEY, JSON.stringify(themes)); } catch (e) { }
  }, [themes]);
  const [setupName, setSetupName] = useState('');
  const [setupPhone, setSetupPhone] = useState('');
  const [adminSetupEmail, setAdminSetupEmail] = useState('');
  const [setupError, setSetupError] = useState('');
  const [setupSuccessAdmin, setSetupSuccessAdmin] = useState(null);
  const [isSubmittingSetup, setIsSubmittingSetup] = useState(false);

  const checkSetupStatus = async () => {
    try {
      const res = await fetch(`${API_BASE}/setup/status`);
      if (res.ok) {
        const data = await res.json().catch(() => ({}));
        setNeedsSetup(data.needs_setup);
      }
    } catch (err) {
      console.error('Error checking setup status:', err);
    }
  };

  useEffect(() => {
    checkSetupStatus();
  }, []);

  const handleCreateAdminSetup = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    setSetupError('');
    if (!setupName || !setupName.trim()) {
      setSetupError(t('Administrator name is required.', 'प्रशासक का नाम आवश्यक है।', 'প্রশাসকের নাম প্রয়োজন।'));
      return;
    }
    if (!setupPhone || !/^[6-9]\d{9}$/.test(setupPhone.trim())) {
      setSetupError(t('Enter a valid 10-digit mobile number', 'मान्य 10-अंकीय मोबाइल नंबर दर्ज करें', 'সঠিক ১০ অঙ্কের মোবাইল নম্বর লিখুন'));
      return;
    }
    if (!adminSetupEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(adminSetupEmail.trim())) {
      setSetupError(t('Please enter a valid email address.', 'कृपया एक मान्य ईमेल दर्ज करें।', 'অনুগ্রহ করে একটি বৈধ ইমেল ঠিকানা লিখুন।'));
      return;
    }

    setIsSubmittingSetup(true);
    try {
      const res = await fetch(`${API_BASE}/setup/create-admin`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: setupName.trim(), phone: setupPhone.trim(), email: adminSetupEmail.trim() })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setSetupError(data.error || 'Failed to create administrator account.');
      } else {
        setSetupSuccessAdmin(data);
        if (data.token && (data.user || data.id)) {
          persistSession(data.user || data, data.token);
        }
        checkSetupStatus();
      }
    } catch (err) {
      setSetupError('Network error. Failed to create administrator account.');
    } finally {
      setIsSubmittingSetup(false);
    }
  };

  const cancelTimeoutRef = useRef(null);
  const deliverySwitchTimeoutRef = useRef(null);

  useEffect(() => {
    if (activeRole === 'customer' || activeRole === 'stockist' || activeRole === 'partner') {
      setSplash(s => (s.app === activeRole && s.key > 0 ? s : { app: activeRole, key: s.key + 1 }));
    }
  }, [activeRole]);

  const triggerCancelConfirm = (orderId) => {
    if (cancelTimeoutRef.current) clearTimeout(cancelTimeoutRef.current);
    setConfirmCancelOrderId(orderId);
    cancelTimeoutRef.current = setTimeout(() => {
      setConfirmCancelOrderId(null);
    }, 3000);
  };

  const triggerDeliverySwitchConfirm = (orderId) => {
    if (deliverySwitchTimeoutRef.current) clearTimeout(deliverySwitchTimeoutRef.current);
    setConfirmDeliverySwitchOrderId(orderId);
    deliverySwitchTimeoutRef.current = setTimeout(() => {
      setConfirmDeliverySwitchOrderId(null);
    }, 3000);
  };
  

  const [showDevSettings, setShowDevSettings] = useState(false);
  const [devToolsEnabled, setDevToolsEnabled] = useState(false);
  const [discountApplied, setDiscountApplied] = useState(0);
  const [calculatorCollapsed, setCalculatorCollapsed] = useState(true);

  // Customer App State
  const [customerStockists, setCustomerStockists] = useState([]);
  const [selectedStockist, setSelectedStockist] = useState(null);
  const [previousStockistId, setPreviousStockistId] = useState(null);
  const [lastSelectedStockist, setLastSelectedStockist] = useState(null);

  useEffect(() => {
    if (previousStockistId && customerStockists.length > 0) {
      if (!customerStockists.some(s => s.id === previousStockistId)) {
        setPreviousStockistId(null);
      }
    }
  }, [customerStockists, previousStockistId]);
  const [customerProducts, setCustomerProducts] = useState([]);
  const [customerCarts, setCustomerCarts] = useState(() => {
    try {
      const stored = localStorage.getItem('beniffy_carts') || localStorage.getItem('fastnet_carts');
      if (!stored) return {};
      const parsed = JSON.parse(stored);
      if (!parsed || typeof parsed !== 'object') return {};
      
      const rawUser = localStorage.getItem('currentUser');
      const userId = rawUser ? JSON.parse(rawUser)?.id : null;

      if ('userId' in parsed) {
         if (parsed.userId === userId && parsed.carts && typeof parsed.carts === 'object') {
           return parsed.carts;
         }
         return {};
      } else {
         return {};
      }
    } catch {
      return {};
    }
  });

  useEffect(() => {
    localStorage.setItem('beniffy_carts', JSON.stringify({ userId: currentUser?.id, carts: customerCarts }));
    try { localStorage.removeItem('fastnet_carts'); } catch {}
  }, [customerCarts, currentUser?.id]);

  const currentCart = selectedStockist ? (customerCarts[selectedStockist.id]?.items || []) : [];
  const [showCartsSheet, setShowCartsSheet] = useState(false);
  const [swipeStartY, setSwipeStartY] = useState(0);
  const [swipeStartX, setSwipeStartX] = useState(0);
  const [activeStripIndex, setActiveStripIndex] = useState(0);
  const [hasSeenSwipeHint, setHasSeenSwipeHint] = useState(false);
  const stripScrollRef = useRef(null);
  const [trackingOrder, setTrackingOrder] = useState(null);

  const enforceCartLimit = (carts, justAddedSid) => {
    const keys = Object.keys(carts);
    if (keys.length <= 5) return carts;
    const oldest = Object.values(carts)
      .filter(c => c.stockistId !== justAddedSid)
      .sort((a,b) => a.createdAt - b.createdAt)[0];
    if (oldest) {
      const n = {...carts};
      delete n[oldest.stockistId];
      return n;
    }
    return carts;
  };
  const [cartFulfillment, setCartFulfillment] = useState('PICKUP');
  const [simulatedWaMessage, setSimulatedWaMessage] = useState(null);
  const [customerLedger, setCustomerLedger] = useState([]);
  const [customerBalance, setCustomerBalance] = useState(0);
  const [customerHeldBalance, setCustomerHeldBalance] = useState(0);
  const [customerOrders, setCustomerOrdersRaw] = useState([]);
  const setCustomerOrders = (v) => setCustomerOrdersRaw(prev => {
    const next = toUiOrders(typeof v === 'function' ? v(prev) : v);
    if (JSON.stringify(prev) === JSON.stringify(next)) return prev;
    return next;
  });
  const [customerAppTab, setCustomerAppTab] = useState('store'); // store, ledger, orders
  const [nowTick, setNowTick] = useState(Date.now());
  useEffect(() => {
    if (activeRole !== 'customer') return;
    setNowTick(Date.now());
    const hasActiveConfirming = (customerOrders || []).some(o => 
      o.status === 'CONFIRMING' && o.cancel_deadline && new Date(o.cancel_deadline).getTime() > Date.now()
    );
    const intervalMs = hasActiveConfirming ? 1000 : 60000;
    const timer = setInterval(() => {
      setNowTick(Date.now());
    }, intervalMs);
    return () => clearInterval(timer);
  }, [activeRole, customerOrders, customerAppTab]);

  // Auto-close carts sheet if customer navigates away or last cart is removed
  useEffect(() => {
    if (showCartsSheet && (customerAppTab !== 'store' || selectedStockist || Object.keys(customerCarts).length === 0)) {
      setShowCartsSheet(false);
    }
  }, [showCartsSheet, customerAppTab, selectedStockist, customerCarts]);

  useEffect(() => {
    if (trackingOrder && customerAppTab === "track") {
      const isTrackingInOrders = (customerOrders || []).some(o => o.id === trackingOrder.id);
      if (!isTrackingInOrders) {
        const activeOrderList = [...(customerOrders || [])]
          .filter(o => !['DELIVERED', 'CANCELLED', 'NO_SHOW'].includes(o.status))
          .sort((a,b) => new Date(b.created_at) - new Date(a.created_at));
        if (activeOrderList.length > 0) {
          setTrackingOrder(activeOrderList[0]);
        } else {
          setCustomerAppTab('store');
          setTrackingOrder(null);
        }
      }
    }
  }, [customerOrders, trackingOrder, customerAppTab]);
  const [redeemAmount, setRedeemAmount] = useState('');
  const [checkoutResult, setCheckoutResultRaw] = useState(null);
  const setCheckoutResult = (v) => setCheckoutResultRaw(prev => {
    const next = typeof v === 'function' ? v(prev) : v;
    return next && Array.isArray(next.orders) ? { ...next, orders: toUiOrders(next.orders) } : next;
  });
  const [customerSearch, setCustomerSearch] = useState('');

  // New expansion states & Round R
  const [previousCustomerTab, setPreviousCustomerTab] = useState('home');
  const [showRedeemConfirmModal, setShowRedeemConfirmModal] = useState(false);
  const [redeemSuccessModal, setRedeemSuccessModal] = useState(false);

  const [showFraudReportModal, setShowFraudReportModal] = useState(false);
  const [fraudSubject, setFraudSubject] = useState('Stockist issue');
  const [fraudDescription, setFraudDescription] = useState('');
  const [fraudLinkedEntityType, setFraudLinkedEntityType] = useState('');
  const [fraudLinkedEntityId, setFraudLinkedEntityId] = useState('');

  const [adminRegionFilter, setAdminRegionFilter] = useState('ALL');
  const [adminTab, setAdminTab] = useState('home');
  const [adminPayoutChanges, setAdminPayoutChanges] = useState([]);
  const [adminUnreadPayoutChangesCount, setAdminUnreadPayoutChangesCount] = useState(0);

  const fetchAdminPayoutChanges = async () => {
    try {
      const res = await adminFetch('/admin/payout-changes');
      const data = await res.json();
      if (res.ok) {
        setAdminPayoutChanges(data);
        setAdminUnreadPayoutChangesCount(data.filter(d => !d.reviewed_at).length);
      }
    } catch (e) {
      console.error(e);
    }
  };
  const [showAdvanced, setShowAdvanced] = useState(false);

  const ADVANCED_TABS = ['vendors','regions','anomalies'];

  const [tabLastSeen, setTabLastSeen] = useState(() => {
    try { return JSON.parse(localStorage.getItem('adminTabLastSeen') || '{}'); }
    catch { return {}; }
  });

  const markTabSeen = (tab) => {
    const next = { ...tabLastSeen, [tab]: new Date().toISOString() };
    setTabLastSeen(next);
    try { localStorage.setItem('adminTabLastSeen', JSON.stringify(next)); } catch {}
  };

  const goToAdminTab = (tab, onOpen) => {
    const advancedTabs = ['vendors', 'regions', 'anomalies', 'audit_log', 'health'];
    if (advancedTabs.includes(tab) && typeof setShowAdvanced === 'function') {
      setShowAdvanced(true);
    }
    
    handleSetAdminTab(tab);
    if (onOpen) onOpen();
    
    let manualScrollOccurred = false;
    const scrollListener = () => { manualScrollOccurred = true; };
    window.addEventListener('wheel', scrollListener, { once: true, passive: true });
    window.addEventListener('touchstart', scrollListener, { once: true, passive: true });
    
    const executeScroll = () => {
      if (adminContentRef.current) {
        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        adminContentRef.current.scrollIntoView({
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
          block: 'start'
        });
      }
    };

    window.requestAnimationFrame(() => {
      executeScroll();
      setTimeout(() => {
        window.removeEventListener('wheel', scrollListener);
        window.removeEventListener('touchstart', scrollListener);
        if (!manualScrollOccurred) {
          executeScroll();
        }
      }, 250);
    });
  };

  const handleSetAdminTab = (tab) => {
    setAdminTab(tab);
    markTabSeen(tab);
  };

  const newestTs = (rows, field = 'created_at') =>
    (Array.isArray(rows) ? rows : []).reduce((max, r) => {
      const t = Date.parse(r?.[field] || '');
      return Number.isNaN(t) ? max : Math.max(max, t);
    }, 0);


  useEffect(() => {
    if (typeof window !== 'undefined' && window.location) {
      const path = window.location.pathname;
      if (path === '/admin/bills') {
        setAdminTab('bills');
      } else if (path === '/admin/fraud' || path === '/admin/fraud-reports') {
        setAdminTab('fraud_reports');
      }
    }
  }, []);

  const [gettingStartedOpen, setGettingStartedOpen] = useState(true);
  const [adminSetupConfirmed, setAdminSetupConfirmed] = useState(false);
  const [adminSetupDismissed, setAdminSetupDismissed] = useState(false);
  const [setupProgress, setSetupProgress] = useState(null);
  const [adminSetupSummary, setAdminSetupSummary] = useState(null);
  const [isCompletingSetup, setIsCompletingSetup] = useState(false);
  const [setupCompleteError, setSetupCompleteError] = useState('');

  const [cartExpanded, setCartExpanded] = useState(false);
  const [blacklistedUsers, setBlacklistedUsers] = useState([]);
  const [blacklistSearch, setBlacklistSearch] = useState('');
  const [blacklistFilter, setBlacklistFilter] = useState('all');

  const [showKycActionModal, setShowKycActionModal] = useState(false);

  const [showKycApproveModal, setShowKycApproveModal] = useState(false);
  const [kycApproveUser, setKycApproveUser] = useState(null);
  const [kycApproveVendors, setKycApproveVendors] = useState(null);
  const [kycApproveSelectedVendor, setKycApproveSelectedVendor] = useState('');
  const [kycApproveHighFlags, setKycApproveHighFlags] = useState([]);




  const [kycActionUserId, setKycActionUserId] = useState(null);
  const [kycActionType, setKycActionType] = useState('REJECT_APPEAL');
  const [kycActionReason, setKycActionReason] = useState('');
  const [kycActionError, setKycActionError] = useState('');
  const kycActionReasonRef = useRef(null);

  const [revealedIds, setRevealedIds] = useState({});
  const [showKycDocumentModal, setShowKycDocumentModal] = useState(false);
  const [selectedKycDocument, setSelectedKycDocument] = useState(null);

  const [stockistCodData, setStockistCodData] = useState(null);

  const [adminCustomers, setAdminCustomers] = useState([]);
  const [adminCustomerSearch, setAdminCustomerSearch] = useState('');
  const [adminIncludeInactiveCustomers, setAdminIncludeInactiveCustomers] = useState(false);
  const [selectedCustomerDetail, setSelectedCustomerDetail] = useState(null);
  const [showCustomerDetailModal, setShowCustomerDetailModal] = useState(false);
  const [showEditCustomerModal, setShowEditCustomerModal] = useState(false);
  const [editCustomerName, setEditCustomerName] = useState('');
  const [editCustomerEmail, setEditCustomerEmail] = useState('');
  const [showChangePhoneModal, setShowChangePhoneModal] = useState(false);
  const [changePhoneStep, setChangePhoneStep] = useState('current'); // 'current', 'new'
  const [changePhoneMethod, setChangePhoneMethod] = useState('phone'); // 'phone', 'email'
  const [changePhoneCurrentOtp, setChangePhoneCurrentOtp] = useState('');
  const [changePhoneNewNumber, setChangePhoneNewNumber] = useState('');
  const [changePhoneNewOtp, setChangePhoneNewOtp] = useState('');
  const [showPointsCreditModal, setShowPointsCreditModal] = useState(false);
  const [pointsCreditAmount, setPointsCreditAmount] = useState('');
  const [pointsCreditReason, setPointsCreditReason] = useState('');

  const closeCustomerModals = () => {
    setShowEditCustomerModal(false);
    setShowChangePhoneModal(false);
    setShowPointsCreditModal(false);
    setShowCustomerDetailModal(false);
    setSelectedCustomerDetail(null);
    setEditCustomerName('');
    setEditCustomerEmail('');
    setChangePhoneStep('current');
    setChangePhoneMethod('phone');
    setChangePhoneCurrentOtp('');
    setChangePhoneNewNumber('');
    setChangePhoneNewOtp('');
    setPointsCreditAmount('');
    setPointsCreditReason('');
  };

  const [adminStockists, setAdminStockists] = useState([]);
  const [adminIncludeInactiveStockists, setAdminIncludeInactiveStockists] = useState(false);
  const [adminStockistSearchField, setAdminStockistSearchField] = useState('ALL');
  const [adminStockistSearchText, setAdminStockistSearchText] = useState('');
  const [adminStockistLookupResult, setAdminStockistLookupResult] = useState(null);
  const [adminStockistLookupLoading, setAdminStockistLookupLoading] = useState(false);
  const [selectedStockistDetail, setSelectedStockistDetail] = useState(null);
  const [showStockistDetailModal, setShowStockistDetailModal] = useState(false);
  const [showSelfServicePhoneModal, setShowSelfServicePhoneModal] = useState(false);
  const [selfServiceNewPhone, setSelfServiceNewPhone] = useState('');
  const [selfServiceOtp, setSelfServiceOtp] = useState('');
  const [selfServiceNewOtp, setSelfServiceNewOtp] = useState('');
  const [selfServiceOtpSent, setSelfServiceOtpSent] = useState(false);
  const [selfServiceLoading, setSelfServiceLoading] = useState(false);
  const [newProdImageFile, setNewProdImageFile] = useState(null);
  const [newProdImagePreview, setNewProdImagePreview] = useState(null);
  const [editProdImageFile, setEditProdImageFile] = useState(null);
  const [editProdImagePreview, setEditProdImagePreview] = useState(null);
  const [profileRegion, setProfileRegion] = useState('');
  const [showCreateStockistModal, setShowCreateStockistModal] = useState(false);
  const [createStkName, setCreateStkName] = useState('');
  const [createStkRegion, setCreateStkRegion] = useState('');
  const [createStkVendor, setCreateStkVendor] = useState('');
  const [createStkPhone, setCreateStkPhone] = useState('');
  const [createStkRadius, setCreateStkRadius] = useState('3.0');
  const [createStkOpen, setCreateStkOpen] = useState('08:00');
  const [createStkClose, setCreateStkClose] = useState('20:00');
  const [editStkKeepOldVendor, setEditStkKeepOldVendor] = useState(false);
  const [createStkEta, setCreateStkEta] = useState('15');
  const [createStkRate, setCreateStkRate] = useState('10.0');
  const [showEditStockistModal, setShowEditStockistModal] = useState(false);
  const [editStkName, setEditStkName] = useState('');
  const [editStkAddress, setEditStkAddress] = useState('');
  const [editStkOpen, setEditStkOpen] = useState('08:00');
  const [editStkClose, setEditStkClose] = useState('20:00');
  const [editStkEta, setEditStkEta] = useState(15);
  const [editStkRadius, setEditStkRadius] = useState(3.0);
  const [editStkRegion, setEditStkRegion] = useState('');
  const [editStkVendor, setEditStkVendor] = useState('');
  const [editStkMinOrder, setEditStkMinOrder] = useState(0);
  const [editStkIdType, setEditStkIdType] = useState('AADHAAR');
  const [editStkIdNumber, setEditStkIdNumber] = useState('');
  const [editStkOwnerName, setEditStkOwnerName] = useState('');
  const [editStkPhone, setEditStkPhone] = useState('');
  const [showCommissionRateModal, setShowCommissionRateModal] = useState(false);
  const [commissionRateError, setCommissionRateError] = useState('');
  const commissionConfirmRef = useRef(null);
  const [newCommissionRate, setNewCommissionRate] = useState('');
  const [commissionRatePreview, setCommissionRatePreview] = useState(null);
  const [commissionPreviewLoading, setCommissionPreviewLoading] = useState(false);
  const [commissionSubmitting, setCommissionSubmitting] = useState(false);
  const [commissionTypedConfirm, setCommissionTypedConfirm] = useState('');
  const [showStockistRegionModal, setShowStockistRegionModal] = useState(false);
  const [newStockistRegion, setNewStockistRegion] = useState('');
  const [stockistBindingsCount, setStockistBindingsCount] = useState(0);

  // Admin Region Management State (BF5b)
  const [adminRegionsList, setAdminRegionsList] = useState([]);
  const [showRegionModal, setShowRegionModal] = useState(false);
  const [editingRegion, setEditingRegion] = useState(null);
  const [regionName, setRegionName] = useState('');
  const [regionCode, setRegionCode] = useState('');
  const [regionDeliveryFee, setRegionDeliveryFee] = useState('');
  const [regionCodeUserEdited, setRegionCodeUserEdited] = useState(false);
  const [regionModalError, setRegionModalError] = useState('');
  const [shopSearchQuery, setShopSearchQuery] = useState('');

  const [partnerLeads, setPartnerLeads] = useState([]);
  const UNRESOLVED_LEAD_STATUSES = ['NEW', 'CONTACTED', 'NEGOTIATING'];
  const unresolvedLeads = (partnerLeads || []).filter(l => UNRESOLVED_LEAD_STATUSES.includes(l.status || 'NEW'));

  const [showRejectedLeads, setShowRejectedLeads] = useState(false);
  const [showRejectLeadModal, setShowRejectLeadModal] = useState(false);
  const [rejectLeadId, setRejectLeadId] = useState(null);
  const [rejectLeadReason, setRejectLeadReason] = useState('');
  const [leadStatusFilter, setLeadStatusFilter] = useState('ALL');
  const [selectedLeadDetail, setSelectedLeadDetail] = useState(null);
  const [showAddLeadNoteModal, setShowAddLeadNoteModal] = useState(false);
  const [newLeadNoteText, setNewLeadNoteText] = useState('');

  // Round P2 State
  const [healthData, setHealthData] = useState(null);
  const [adminPartners, setAdminPartners] = useState([]);
  const [partnerSubTab, setPartnerSubTab] = useState('leads');
  const [transactionsSubTab, setTransactionsSubTab] = useState('stockist');
  const [feedbackSubTab, setFeedbackSubTab] = useState('incidents');
  const [partnerRegionFilter, setPartnerRegionFilter] = useState('ALL');
  const [partnerServiceFilter, setPartnerServiceFilter] = useState('ALL');
  const [partnerActiveFilter, setPartnerActiveFilter] = useState('ALL');
  const [selectedPartnerDetail, setSelectedPartnerDetail] = useState(null);
  const [showEditPartnerModal, setShowEditPartnerModal] = useState(false);
  const [editPartnerLegalName, setEditPartnerLegalName] = useState('');
  const [editPartnerDisplayName, setEditPartnerDisplayName] = useState('');
  const [editPartnerPhone, setEditPartnerPhone] = useState('');
  const [editPartnerEmail, setEditPartnerEmail] = useState('');
  const [editPartnerAddress, setEditPartnerAddress] = useState('');
  const [editPartnerGst, setEditPartnerGst] = useState('');

  const [showPromoteLeadModal, setShowPromoteLeadModal] = useState(false);
  const [selectedLeadToPromote, setSelectedLeadToPromote] = useState(null);
  const [promoteDisplayName, setPromoteDisplayName] = useState('');
  const [promoteServiceTypes, setPromoteServiceTypes] = useState(['CABLE']);
  const [promoteRegionId, setPromoteRegionId] = useState('');

  const [adminRedemptionApprovals, setAdminRedemptionApprovals] = useState([]);
  const [adminGenericRewards, setAdminGenericRewards] = useState([]);
  const [showGenericRewardModal, setShowGenericRewardModal] = useState(false);
  const [editingGenericReward, setEditingGenericReward] = useState(null);
  const [savingGenericReward, setSavingGenericReward] = useState(false);
  const [genericRewardErrors, setGenericRewardErrors] = useState({});
  const [genericRewardActive, setGenericRewardActive] = useState(true);
  const [genericRewardCooldownMode, setGenericRewardCooldownMode] = useState('');
  const [genericRewardCooldownDays, setGenericRewardCooldownDays] = useState('');
  const [genericRewardValidUntil, setGenericRewardValidUntil] = useState('');
  const [genericRewardMinOrder, setGenericRewardMinOrder] = useState('');
  const [adminPartnerPayouts, setAdminPartnerPayouts] = useState([]);

  const fetchAdminPartnerPayouts = () => {
    adminFetch(`/admin/partner-payouts`)
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setAdminPartnerPayouts(data);
      })
      .catch(err => console.error(err));
  };

  const fetchAdminPartnerFeedback = () => {
    adminFetch(`/admin/partner-feedback`)
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setAdminPartnerFeedback(data);
      })
      .catch(err => console.error(err));
  };

  const handleUpdatePartnerFeedback = async () => {
    if (['RESOLVED', 'DISMISSED'].includes(partnerFeedbackStatus) && partnerFeedbackNotes.trim().length < 10) {
      showToast(t('Admin notes must be at least 10 characters for this status.', 'इस स्थिति के लिए एडमिन नोट कम से कम 10 अक्षरों का होना चाहिए।', 'এই অবস্থার জন্য অ্যাডমিন নোট কমপক্ষে ১০ অক্ষরের হতে হবে।'), 'error');
      return;
    }
    try {
      const res = await adminFetch(`/admin/partner-feedback/${selectedPartnerFeedback.id}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          status: partnerFeedbackStatus, 
          admin_notes: partnerFeedbackNotes 
        })
      });
      if (res.ok) {
        showToast(t('Feedback updated successfully!', 'प्रतिक्रिया सफलतापूर्वक अपडेट हो गई!', 'মতামত সফলভাবে আপডেট হয়েছে!'));
        setShowPartnerFeedbackModal(false);
        fetchAdminPartnerFeedback();
      } else {
        const err = await res.json().catch(() => ({}));
        showToast(err.error || 'Failed to update feedback', 'error');
      }
    } catch (e) {
      console.error(e);
      showToast(t('Network error', 'नेटवर्क त्रुटि', 'নেটওয়ার্ক সমস্যা'), 'error');
    }
  };
  const [redemptionApprovalSubTab, setRedemptionApprovalSubTab] = useState('pending');
  const [showApproveRedemptionModal, setShowApproveRedemptionModal] = useState(false);
  const [selectedRedemptionToApprove, setSelectedRedemptionToApprove] = useState(null);
  const [approveNotes, setApproveNotes] = useState('');
  const [showRejectRedemptionModal, setShowRejectRedemptionModal] = useState(false);
  const [selectedRedemptionToReject, setSelectedRedemptionToReject] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [showResolveDisputeModal, setShowResolveDisputeModal] = useState(false);
  const [selectedRedemptionToResolve, setSelectedRedemptionToResolve] = useState(null);
  const [resolveOutcome, setResolveOutcome] = useState('fulfill');
  const [resolveNotes, setResolveNotes] = useState('');
  const [selectedRedemptionDetail, setSelectedRedemptionDetail] = useState(null);
  const [fulfilledSearchText, setFulfilledSearchText] = useState('');

  const [adminFraudReports, setAdminFraudReports] = useState([]);
  const [fraudReportTab, setFraudReportTab] = useState('NEW');
  const [selectedFraudReportDetail, setSelectedFraudReportDetail] = useState(null);
  const [fraudReportAdminNotes, setFraudReportAdminNotes] = useState('');

  const [adminAuditLogs, setAdminAuditLogs] = useState([]);
  const [auditFilterAdmin, setAuditFilterAdmin] = useState('');
  const [auditFilterEntityType, setAuditFilterEntityType] = useState('');
  const [auditFilterAction, setAuditFilterAction] = useState('');

  const [activeFulfillmentOrder, setActiveFulfillmentOrder] = useState(null);
  const [selectedPickupSlot, setSelectedPickupSlot] = useState(null);
  const [allStockistCommissionRates, setAllStockistCommissionRates] = useState([]);
  const [allPointsEarnConfigs, setAllPointsEarnConfigs] = useState([]);
  const [allFeedbackReports, setAllFeedbackReports] = useState([]);
  const [adminPartnerFeedback, setAdminPartnerFeedback] = useState([]);
  const [showPartnerFeedbackModal, setShowPartnerFeedbackModal] = useState(false);
  const [selectedPartnerFeedback, setSelectedPartnerFeedback] = useState(null);
  const [partnerFeedbackNotes, setPartnerFeedbackNotes] = useState('');
  const [partnerFeedbackStatus, setPartnerFeedbackStatus] = useState('REVIEWING');
  const [partnerFeedbackSubmitting, setPartnerFeedbackSubmitting] = useState(false);
  const [submittingFeedbackOrder, setSubmittingFeedbackOrder] = useState(null);
  const [feedbackRating, setFeedbackRating] = useState(5);
  const [feedbackReason, setFeedbackReason] = useState('');
  const [reportFlag, setReportFlag] = useState(false);

  // Slot picker state (compulsory before checkout)
  const [cartPickupSlots, setCartPickupSlots] = useState({}); // stockistId -> slot
  const [slotError, setSlotError] = useState(false);

  // No-show alert state
  const [noShowAlert, setNoShowAlert] = useState(null); // { orderId, canReschedule }
  const [rescheduleSlot, setRescheduleSlot] = useState('');

  // One-way delivery switch confirmation
  const [deliverySwitchConfirm, setDeliverySwitchConfirm] = useState(null); // orderId

  // Admin: anomaly dismiss reason
  const [dismissReason, setDismissReason] = useState({});

  // Admin: payment ledger / transactions
  const [adminPaymentLedger, setAdminPaymentLedger] = useState([]);
  const [adminPayouts, setAdminPayouts] = useState([]);
  const [payoutFilter, setPayoutFilter] = useState("UNPAID");
  const [selectedPayoutIds, setSelectedPayoutIds] = useState([]);
  const [paymentRefModalOpen, setPaymentRefModalOpen] = useState(false);
  const [markingPartnerId, setMarkingPartnerId] = useState(null);
  const [paymentRefValue, setPaymentRefValue] = useState("");
  const [adminCodCommission, setAdminCodCommission] = useState([]);

  // Customer signup flow (separate from stockist signup)
  const [showCustomerSignup, setShowCustomerSignup] = useState(false);
  const [showStockistSignup, setShowStockistSignup] = useState(false);
  const [showPartnerApply, setShowPartnerApply] = useState(false);
  const [regShopName, setRegShopName] = useState('');
  const [regKycType2, setRegKycType2] = useState('Aadhaar');
  const [regKycNumber2, setRegKycNumber2] = useState('');
  const [aadhaarDigits, setAadhaarDigits] = useState('');
  const [aadhaarDisplay, setAadhaarDisplay] = useState('');
  const [aadhaarError, setAadhaarError] = useState('');
  const [regDocPhoto, setRegDocPhoto] = useState(null);
  const [loginErrorMessage, setLoginErrorMessage] = useState('');
  const [stockistPendingUser, setStockistPendingUser] = useState(null);

  // Round P3 - Customer Signup Partner Selection & Profile State
  const [signupCablePartnerId, setSignupCablePartnerId] = useState('');
  const [noCableProvider, setNoCableProvider] = useState(false);
  const [hasBroadbandAnswered, setHasBroadbandAnswered] = useState(false);
  const [hasBroadband, setHasBroadband] = useState(false);
  const [signupBroadbandPartnerId, setSignupBroadbandPartnerId] = useState('');
  const [noBroadbandProvider, setNoBroadbandProvider] = useState(false);
  const [signupReferralCode, setSignupReferralCode] = useState('');
  const [analyticsData, setAnalyticsData] = useState(null);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);
  const [analyticsError, setAnalyticsError] = useState(false);
  const [availablePartners, setAvailablePartners] = useState({ cable: [], broadband: [] });

  const [profileName, setProfileName] = useState('');
  const [profileAddress, setProfileAddress] = useState('');
  const [profileWhatsappOptIn, setProfileWhatsappOptIn] = useState(false);
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [appliedCouponId, setAppliedCouponId] = useState(null);
  const [couponsExpanded, setCouponsExpanded] = useState(false);

  useEffect(() => {
    if (appliedCouponId) {
      const storeCount = new Set(currentCart.map(i => i.stockistId)).size;
      if (cartFulfillment === 'DELIVERY' || storeCount > 1) {
        setAppliedCouponId(null);
      }
    }
  }, [cartFulfillment, currentCart, appliedCouponId]);

  const [profileCablePartnerId, setProfileCablePartnerId] = useState('');
  const [profileNoCable, setProfileNoCable] = useState(false);
  const [profileHasBroadband, setProfileHasBroadband] = useState(false);
  const [profileBroadbandPartnerId, setProfileBroadbandPartnerId] = useState('');
  const [profileNoBroadband, setProfileNoBroadband] = useState(false);
  const [profileAvailablePartners, setProfileAvailablePartners] = useState({ cable: [], broadband: [] });
  const [customerBindings, setCustomerBindings] = useState(null);
  const [profileSaving, setProfileSaving] = useState(false);
  const [customerProfileSaved, setCustomerProfileSaved] = useState(null);
  const isCustomerDirty = useMemo(() => {
    if (!customerProfileSaved) return false;
    if (profileName !== (customerProfileSaved.name || '')) return true;
    if (profileAddress !== (customerProfileSaved.address || '')) return true;
    if (Boolean(profileNoCable) !== Boolean(customerProfileSaved.noCable)) return true;
    if (!profileNoCable && (profileCablePartnerId || '') !== (customerProfileSaved.cablePartnerId || '')) return true;
    if (Boolean(profileHasBroadband) !== Boolean(customerProfileSaved.hasBroadband)) return true;
    if (Boolean(profileNoBroadband) !== Boolean(customerProfileSaved.noBroadband)) return true;
    if (profileHasBroadband && !profileNoBroadband && (profileBroadbandPartnerId || '') !== (customerProfileSaved.broadbandPartnerId || '')) return true;
    if (Boolean(profileWhatsappOptIn) !== Boolean(customerProfileSaved.whatsappOptIn)) return true;
    return false;
  }, [customerProfileSaved, profileName, profileAddress, profileNoCable, profileCablePartnerId, profileHasBroadband, profileNoBroadband, profileBroadbandPartnerId, profileWhatsappOptIn]);
  
  // --- Round P4b Partner App State ---
  const [partnerAppTab, setPartnerAppTab] = useState('dashboard');
  const [partnerQueueSubTab, setPartnerQueueSubTab] = useState('to_fulfill');
  const [partnerData, setPartnerData] = useState(null);
  const [partnerSessionToken, setPartnerSessionToken] = useState(() => (typeof localStorage !== 'undefined' ? (localStorage.getItem('beniffy_partner_session') || localStorage.getItem('fastnet_partner_session') || '') : ''));
  const [partnerSetupCompleted, setPartnerSetupCompleted] = useState(() => (typeof localStorage !== 'undefined' ? ((localStorage.getItem('beniffy_partner_setup_completed') || localStorage.getItem('fastnet_partner_setup_completed')) === 'true') : false));
  const [partnerSetupToken, setPartnerSetupToken] = useState('');
  const [showFirstTimeSetupFlow, setShowFirstTimeSetupFlow] = useState(false);
  const [setupStep, setSetupStep] = useState(1);
  const [setupEmail, setSetupEmail] = useState('');
  const [setupPassword, setSetupPassword] = useState('');
  const [setupConfirmPassword, setSetupConfirmPassword] = useState('');
  
  // Auth Form state
  const [showPartnerLogin, setShowPartnerLogin] = useState(false);
  const [partnerLoginTab, setPartnerLoginTab] = useState('otp'); // 'otp' or 'password'
  const [partnerLoginEmail, setPartnerLoginEmail] = useState('');
  const [partnerLoginPassword, setPartnerLoginPassword] = useState('');
  const [partnerForgotEmail, setPartnerForgotEmail] = useState('');
  const [showPartnerForgotForm, setShowPartnerForgotForm] = useState(false);
  const [partnerLoginPhone, setPartnerLoginPhone] = useState('');
  const [partnerLoginOtp, setPartnerLoginOtp] = useState('');
  const [partnerOtpSent, setPartnerOtpSent] = useState(false);
  const [partnerResetToken, setPartnerResetToken] = useState('');
  const [partnerNewPasswordLanding, setPartnerNewPasswordLanding] = useState('');
  const [partnerConfirmPasswordLanding, setPartnerConfirmPasswordLanding] = useState('');

  // Dashboard Tab state
  const [partnerDashData, setPartnerDashData] = useState(null);
  
  // Queue Tab state
  const [partnerQueueList, setPartnerQueueList] = useState([]);
  const [partnerDisputesList, setPartnerDisputesList] = useState([]);
  const [showFulfillModal, setShowFulfillModal] = useState(false);
  const [selectedFulfillItem, setSelectedFulfillItem] = useState(null);
  const [fulfillNotes, setFulfillNotes] = useState('');
  const [showDisputeModal, setShowDisputeModal] = useState(false);
  const [selectedDisputeItem, setSelectedDisputeItem] = useState(null);
  const [disputeReasonText, setDisputeReasonText] = useState('');

  // Packages Tab state
  const [partnerPackagesList, setPartnerPackagesList] = useState([]);
  const [showPkgModal, setShowPkgModal] = useState(false);
  const [editingPkg, setEditingPkg] = useState(null);
  const [pkgName, setPkgName] = useState('');
  const [pkgDesc, setPkgDesc] = useState('');
  const [pkgServiceType, setPkgServiceType] = useState('CABLE');
  const [pkgFaceValue, setPkgFaceValue] = useState('');
  const [pkgCostToPartner, setPkgCostToPartner] = useState('');
  const [pkgPointCost, setPkgPointCost] = useState('');
  const [pkgPointCostEdited, setPkgPointCostEdited] = useState(false);
  const [pkgCostTouched, setPkgCostTouched] = useState(false);
  const [pkgSubmitted, setPkgSubmitted] = useState(false);
  const [pkgActiveRegions, setPkgActiveRegions] = useState([]);
  const [pkgDurationDays, setPkgDurationDays] = useState('');
  const [pkgDurationMode, setPkgDurationMode] = useState('preset');

  // Regions Tab state
  const [partnerRegionsList, setPartnerRegionsList] = useState([]);
  const [regionCardOpenState, setRegionCardOpenState] = useState({});
  const [allSystemRegions, setAllSystemRegions] = useState([]);

  const groupedPartnerRegions = React.useMemo(() => {
    const groups = {};
    partnerRegionsList.forEach(r => {
      if (!groups[r.region_id]) {
        groups[r.region_id] = {
          region_id: r.region_id,
          region_name: r.region_name || r.region_id,
          region_code: r.region_code || r.region_id,
          services: []
        };
      }
      groups[r.region_id].services.push(r);
    });
    
    const order = ['CABLE', 'BROADBAND', 'DTH', 'OTT_BUNDLE'];
    const getOrder = (t) => {
      const idx = order.indexOf(t);
      return idx === -1 ? 999 : idx;
    };
    
    const arr = Object.values(groups).sort((a, b) => a.region_name.localeCompare(b.region_name));
    arr.forEach(g => {
      g.services.sort((a, b) => getOrder(a.service_type) - getOrder(b.service_type));
    });
    return arr;
  }, [partnerRegionsList]);

  const toggleRegionCard = (regionId) => {
    setRegionCardOpenState(prev => {
      const isAutoOpen = groupedPartnerRegions.length <= 3;
      const currentState = prev[regionId] !== undefined ? prev[regionId] : isAutoOpen;
      return { ...prev, [regionId]: !currentState };
    });
  };

  const [showAddRegionModal, setShowAddRegionModal] = useState(false);
  const [newRegionId, setNewRegionId] = useState('');
  const [newRegionServiceTypes, setNewRegionServiceTypes] = useState([]);
  const [deactWarnModal, setDeactWarnModal] = useState(false);
  const [deactWarnRowId, setDeactWarnRowId] = useState(null);
  const [deactWarnPackages, setDeactWarnPackages] = useState([]);

  // Feedback Tab state
  const [partnerFeedbackList, setPartnerFeedbackList] = useState([]);
  const [showNewFeedbackModal, setShowNewFeedbackModal] = useState(false);
  const [fbTypeRadio, setFbTypeRadio] = useState('GENERAL');
  const [fbRedemptionId, setFbRedemptionId] = useState('');
  const [fbFulfilledRedemptions, setFbFulfilledRedemptions] = useState([]);
  const [fbCategory, setFbCategory] = useState('GENERAL');
  const [fbSubject, setFbSubject] = useState('');
  const [fbDescription, setFbDescription] = useState('');
  const [showFeedbackDetailModal, setShowFeedbackDetailModal] = useState(false);
  const [selectedFeedbackDetail, setSelectedFeedbackDetail] = useState(null);

  // Profile Tab state
  const [pProfDisplayName, setPProfDisplayName] = useState('');
  const [pProfContactPhone, setPProfContactPhone] = useState('');
  const [pProfContactEmail, setPProfContactEmail] = useState('');
  const [pProfAddress, setPProfAddress] = useState('');
  const [pProfPayoutUpiId, setPProfPayoutUpiId] = useState('');
  const [pProfPayoutBankAccount, setPProfPayoutBankAccount] = useState('');
  const [pProfPayoutBankIfsc, setPProfPayoutBankIfsc] = useState('');
  const [pProfPayoutAccountName, setPProfPayoutAccountName] = useState('');
  const [confirmPhoneChangeCheck, setConfirmPhoneChangeCheck] = useState(false);
  const [initialContactPhone, setInitialContactPhone] = useState('');
  const [pProfCounts, setPProfCounts] = useState({ bound_customers: 0, redemptions_all_time: 0, disputes_open: 0 });
  const [showChangePasswordForm, setShowChangePasswordForm] = useState(false);
  const [pProfCurrentPass, setPProfCurrentPass] = useState('');
  const [pProfNewPass, setPProfNewPass] = useState('');
  const [pProfConfirmNewPass, setPProfConfirmNewPass] = useState('');
  const [partnerProfileSaved, setPartnerProfileSaved] = useState(null);
  const [savingPartnerProfile, setSavingPartnerProfile] = useState(false);
  const isPartnerDirty = useMemo(() => {
    if (!partnerProfileSaved) return false;
    if ((pProfDisplayName || '').trim() !== (partnerProfileSaved.displayName || '').trim()) return true;
    if ((pProfContactPhone || '').trim() !== (partnerProfileSaved.contactPhone || '').trim()) return true;
    if ((pProfContactEmail || '').trim() !== (partnerProfileSaved.contactEmail || '').trim()) return true;
    if ((pProfAddress || '').trim() !== (partnerProfileSaved.address || '').trim()) return true;
    if ((pProfPayoutUpiId || '').trim() !== (partnerProfileSaved.payoutUpiId || '').trim()) return true;
    if ((pProfPayoutBankAccount || '').trim() !== (partnerProfileSaved.payoutBankAccount || '').trim()) return true;
    if ((pProfPayoutBankIfsc || '').trim().toUpperCase() !== (partnerProfileSaved.payoutBankIfsc || '').trim().toUpperCase()) return true;
    if ((pProfPayoutAccountName || '').trim() !== (partnerProfileSaved.payoutAccountName || '').trim()) return true;
    return false;
  }, [partnerProfileSaved, pProfDisplayName, pProfContactPhone, pProfContactEmail, pProfAddress, pProfPayoutUpiId, pProfPayoutBankAccount, pProfPayoutBankIfsc, pProfPayoutAccountName]);

  // Notifications
  const [partnerNotifList, setPartnerNotifList] = useState([]);
  const [unreadNotifCount, setUnreadNotifCount] = useState(0);
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);

  // Rate config form (per-stockist overrides)
  const [selectedStockistForCommission, setSelectedStockistForCommission] = useState('');
  const [configStockistRate, setConfigStockistRate] = useState(10);
  
  // Points earn config form
  const [earnRateRegion, setEarnRateRegion] = useState('');
  const [earnRateStockist, setEarnRateStockist] = useState('');
  const [earnRatePercent, setEarnRatePercent] = useState(45);

  // Multi-vendor form
  const [vendorAdminStockistId, setVendorAdminStockistId] = useState('');
  const [vendorAdminVendorId, setVendorAdminVendorId] = useState('');

  // Stockist App State additions
  const [stockistApprovedVendors, setStockistApprovedVendors] = useState([]);
  const [selectedRestockVendorId, setSelectedRestockVendorId] = useState('');
  const [prepElapsedOrders, setPrepElapsedOrders] = useState([]);
  const [restockQuantities, setRestockQuantities] = useState({});
  const [enteredPins, setEnteredPins] = useState({});
  const [analyticsRange, setAnalyticsRange] = useState('weekly'); // weekly, monthly
  const [showAddProductModal, setShowAddProductModal] = useState(false);
  const [newProdName, setNewProdName] = useState('');
  const [newProdDescription, setNewProdDescription] = useState('');
  const [newProdPrice, setNewProdPrice] = useState('');
  const [newProdCostPrice, setNewProdCostPrice] = useState('');
  const [newProdCategory, setNewProdCategory] = useState('groceries');
  const [newProdInitialStock, setNewProdInitialStock] = useState('10');
  const [lowStockThreshold, setLowStockThreshold] = useState('15');
  const [editingProduct, setEditingProduct] = useState(null);
  const [editProdName, setEditProdName] = useState('');
  const [editProdDescription, setEditProdDescription] = useState('');
  const [editProdPrice, setEditProdPrice] = useState('');
  const [editProdCostPrice, setEditProdCostPrice] = useState('');

  // Round T Bill Photo State
  const [newProdBillFile, setNewProdBillFile] = useState(null);
  const [editProdBillFile, setEditProdBillFile] = useState(null);
  const [showBillHistoryModal, setShowBillHistoryModal] = useState(false);
  const [billHistoryProduct, setBillHistoryProduct] = useState(null);
  const [billHistoryData, setBillHistoryData] = useState([]);
  const [uploadedBillPreviewUrl, setUploadedBillPreviewUrl] = useState(null);

  // Admin Bill Photos Tab State
  const [adminBillPhotos, setAdminBillPhotos] = useState([]);
  const [billPhotoStockistFilter, setBillPhotoStockistFilter] = useState('ALL');
  const [billPhotoFlagFilter, setBillPhotoFlagFilter] = useState('ALL');
  const [billPhotoDateFrom, setBillPhotoDateFrom] = useState('');
  const [billPhotoDateTo, setBillPhotoDateTo] = useState('');
  const [rejectingBill, setRejectingBill] = useState(null);
  const [rejectReasonText, setRejectReasonText] = useState('');
  const [showRejectBillModal, setShowRejectBillModal] = useState(false);
  const [viewingBillModal, setViewingBillModal] = useState(null);
  const [billImgErrors, setBillImgErrors] = useState({});

  const formatBillDate = (dateVal) => {
    if (!dateVal) return '-';
    const d = new Date(dateVal);
    return isNaN(d.getTime()) ? '-' : d.toLocaleString();
  };

  const formatBillPrice = (val) => {
    if (val === undefined || val === null || val === '' || isNaN(Number(val))) return '-';
    return `₹${Number(val).toFixed(2)}`;
  };

  const formatAadhaar = (raw) => (raw ? String(raw).replace(/\D/g, '').slice(0, 12).replace(/(\d{4})(?=\d)/g, '$1-') : '');

  // Aadhaar masking helper (supports XXXX-XXXX- and xxxx-xxxx-)
  const maskAadhaar = (n) => {
    if (!n) return '-';
    const clean = String(n).replace(/\D/g, '');
    if (clean.length === 12) {
      return `XXXX-XXXX-${clean.slice(8)}`;
    }
    return String(n);
  };

  const renderKycStatusBadge = (status, isActive) => {
    const st = String(status || '').toUpperCase();
    if (st === 'APPROVED' && isActive !== false) {
      return <span className="badge badge-success" style={{ whiteSpace: 'nowrap', minWidth: '52px', display: 'inline-flex', justifyContent: 'center' }}>{t('ACTIVE', 'सक्रिय', 'সক্রিয়')}</span>;
    }
    if (st === 'DEACTIVATED' || isActive === false) {
      return <span className="badge badge-inactive" style={{ whiteSpace: 'nowrap', minWidth: '52px', display: 'inline-flex', justifyContent: 'center' }}>{t('INACTIVE', 'निष्क्रिय', 'নিষ্ক্রিয়')}</span>;
    }
    if (st === 'PENDING') {
      return <span className="badge badge-warning" style={{ whiteSpace: 'nowrap', minWidth: '52px', display: 'inline-flex', justifyContent: 'center' }}>{t('PENDING', 'लंबित', 'বাকি')}</span>;
    }
    if (st === 'REJECTED') {
      return <span className="badge badge-danger" style={{ whiteSpace: 'nowrap', minWidth: '52px', display: 'inline-flex', justifyContent: 'center' }}>{t('REJECTED', 'अस्वीकृत', 'বাতিল')}</span>;
    }
    if (st === 'BLACKLISTED') {
      return <span className="badge badge-danger" style={{ whiteSpace: 'nowrap', minWidth: '52px', display: 'inline-flex', justifyContent: 'center' }}>{t('BLACKLISTED', 'ब्लैकलिस्टेड', 'ব্ল্যাকলিস্টেড')}</span>;
    }
    return <span className="badge badge-inactive" style={{ whiteSpace: 'nowrap', minWidth: '52px', display: 'inline-flex', justifyContent: 'center' }}>{st || 'INACTIVE'}</span>;
  };

  // Multi-lingual & Simulation States
  const [lang, setLangState] = useState(() => {
    try {
      const saved = localStorage.getItem('beniffy_lang') || localStorage.getItem('fastnet_lang');
      if (['en', 'hi', 'bn'].includes(saved)) return saved;
    } catch {}
    return 'en';
  });
  const setLang = (l) => {
    const val = typeof l === 'function' ? l(lang) : l;
    setLangState(val);
    try {
      localStorage.setItem('beniffy_lang', val);
      localStorage.removeItem('fastnet_lang');
    } catch {}
    if (currentUser && currentUser.id && ['en', 'hi', 'bn'].includes(val)) {
      fetch(`${API_BASE}/users/${currentUser.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ language: val })
      }).catch(() => {});
    }
  };
  const t = (en, hi, bn) => lang === 'hi' ? hi : lang === 'bn' ? bn : en;

  const [handoverPaymentMethods, setHandoverPaymentMethods] = useState({});

  const getOrderAmountToPay = (order) => {
    const val = order.amount_paid !== undefined && order.amount_paid !== null ? order.amount_paid : order.total_price;
    const num = Number(val) || 0;
    return num % 1 === 0 ? String(num) : num.toFixed(2);
  };

  const renderCustomerPaymentText = (order) => {
    const amt = getOrderAmountToPay(order);
    const isPaid = order.payment_status === 'PAID' || order.payment_status === 'RELEASED';
    const isCancelled = order.status === 'CANCELLED';

    if (isCancelled && !isPaid) {
      return t('Cancelled · nothing charged', 'रद्द · कोई शुल्क नहीं', 'বাতিল · কোনো চার্জ নেই');
    }
    if (isPaid) {
      const method = (order.payment_received_method || 'Cash').toUpperCase() === 'UPI' ? 'UPI' : 'Cash';
      if (method === 'UPI') {
        return t(`Paid ₹${amt} (UPI)`, `भुगतान ₹${amt} (UPI)`, `পরিশোধিত ₹${amt} (UPI)`);
      }
      return t(`Paid ₹${amt} (Cash)`, `भुगतान ₹${amt} (नकद)`, `পরিশোধিত ₹${amt} (নগদ)`);
    }
    if (order.fulfillment_type === 'DELIVERY') {
      return t(`To pay on delivery: ₹${amt}`, `डिलीवरी पर देय: ₹${amt}`, `ডেলিভারিতে প্রদেয়: ₹${amt}`);
    }
    return t(`To pay at pickup: ₹${amt}`, `पिकअप पर देय: ₹${amt}`, `পিকআপে প্রদেয়: ₹${amt}`);
  };

  const renderCustomerPaymentBadge = (order) => {
    const isPaid = order.payment_status === 'PAID' || order.payment_status === 'RELEASED' || order.payment_status === 'PAID_ONLINE';
    const isCancelled = order.status === 'CANCELLED';

    if (isCancelled) {
      return <span className="badge badge-secondary" style={{ fontSize: '0.55rem', padding: '0.1rem 0.35rem' }}>{t('Cancelled', 'रद्द', 'বাতিল')}</span>;
    }
    if (order.payment_method === 'ONLINE') {
      if (order.payment_status === 'PAID_ONLINE') {
        return <span className="badge badge-success" style={{ fontSize: '0.55rem', padding: '0.1rem 0.35rem', display: 'inline-flex', alignItems: 'center', gap: '0.15rem' }}><Check size={9} /> {t('Paid online', 'ऑनलाइन भुगतान किया गया', 'অনলাইনে পরিশোধিত')}</span>;
      }
      if (order.payment_status === 'PAYMENT_FAILED') {
        return <span className="badge badge-danger" style={{ fontSize: '0.55rem', padding: '0.1rem 0.35rem' }}>{t('Payment failed', 'भुगतान विफल', 'পেমেন্ট ব্যর্থ')}</span>;
      }
      return <span className="badge badge-warning" style={{ fontSize: '0.55rem', padding: '0.1rem 0.35rem' }}>{t('Pending payment', 'भुगतान लंबित', 'পেমেন্ট মুলতুবি')}</span>;
    }
    if (isPaid) {
      return <span className="badge badge-success" style={{ fontSize: '0.55rem', padding: '0.1rem 0.35rem', display: 'inline-flex', alignItems: 'center', gap: '0.15rem' }}><Check size={9} /> {t('Paid', 'भुगतान किया', 'পরিশোধিত')}</span>;
    }
    if (order.fulfillment_type === 'DELIVERY') {
      return <span className="badge badge-warning" style={{ fontSize: '0.55rem', padding: '0.1rem 0.35rem', display: 'inline-flex', alignItems: 'center', gap: '0.15rem' }}><Truck size={9} /> {t('Pay on delivery', 'डिलीवरी पर भुगतान', 'ডেলিভারিতে পেমেন্ট')}</span>;
    }
    return <span className="badge badge-primary" style={{ fontSize: '0.55rem', padding: '0.1rem 0.35rem', display: 'inline-flex', alignItems: 'center', gap: '0.15rem' }}><Store size={9} /> {t('Pay at pickup', 'पिकअप पर भुगतान', 'পিকআপে পেমেন্ট')}</span>;
  };

  const getShopUpiUri = (order, stockistsList) => {
    const stockist = (stockistsList || []).find(s => s.id === order.stockist_id);
    const shopUpi = order.payout_upi_id || order.stockist_upi_id || stockist?.upi_id || stockist?.payout_upi_id;
    if (!shopUpi) return null;

    const shopName = order.stockist_name || stockist?.name || 'Shop';
    const amountVal = order.amount_paid !== undefined && order.amount_paid !== null ? order.amount_paid : order.total_price;
    const am = Number(amountVal || 0).toFixed(2);
    const orderCode = order.id.startsWith('o-') ? order.id.substring(2).toUpperCase() : order.id;
    const tn = encodeURIComponent(`Beniffy order ${orderCode}`);
    const pn = encodeURIComponent(shopName);
    const pa = encodeURIComponent(shopUpi.trim());

    return `upi://pay?pa=${pa}&pn=${pn}&am=${am}&cu=INR&tn=${tn}`;
  };

  const formatFulfillmentPayment = (order) => {
    const fulfillment = order.fulfillment_type || 'PICKUP';
    if (order.payment_method === 'ONLINE') {
      if (order.payment_status === 'PAID_ONLINE') {
        return `${fulfillment} - Paid online`;
      }
      return `${fulfillment} - Online (${order.payment_status})`;
    }
    if (order.payment_method === 'PAY_AT_HANDOVER') {
      if (order.payment_status === 'PAID') {
        return `${fulfillment} - Pay at handover (Paid, ${order.payment_received_method || 'Cash'})`;
      }
      if (order.payment_status === 'UNPAID') {
        return `${fulfillment} - Pay at handover (Unpaid)`;
      }
      if (order.payment_status === 'CANCELLED_UNPAID') {
        return `${fulfillment} - Pay at handover (Cancelled, Unpaid)`;
      }
      return `${fulfillment} - Pay at handover (${order.payment_status})`;
    }
    return `${fulfillment} - ${order.payment_method || 'N/A'}`;
  };

  const [changingSlotOrderId, setChangingSlotOrderId] = useState(null);

  const [confirmModal, setConfirmModal] = useState(null);
  const [confirmTypedText, setConfirmTypedText] = useState('');
  const [deliveredModalOrder, setDeliveredModalOrder] = useState(null);
  const [shownDeliveredIds, setShownDeliveredIds] = useState(new Set());
  const [deliveredRating, setDeliveredRating] = useState(5);
  const [deliveredComment, setDeliveredComment] = useState('');

  const handleDeliveredSubmitReview = async () => {
    if (!deliveredModalOrder) return;
    try {
      const payload = {
        reporterRole: 'CUSTOMER',
        reporterId: currentUser?.id || deliveredModalOrder.customer_id,
        reporterName: currentUser?.name || 'Customer',
        targetRole: 'STOCKIST',
        targetId: deliveredModalOrder.stockist_id,
        targetName: deliveredModalOrder.stockist_name || 'Stockist',
        orderId: deliveredModalOrder.id,
        rating: deliveredRating,
        reason: deliveredComment,
        reportFlag: false
      };
      const res = await fetch(`${API_BASE}/feedback`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json().catch(() => ({}));
      logApi('POST', '/feedback', payload, res.status, data);
      if (res.ok) {
        showToast(t('Review submitted!', 'समीक्षा प्रस्तुत की गई!', 'পর্যালোচনা জমা দেওয়া হয়েছে!'));
        loadCustomerData();
        fetchDbState();
      }
    } catch (err) {
      showToast(t('Network error submitting feedback', 'प्रतिक्रिया भेजने में नेटवर्क त्रुटि', 'মতামত পাঠাতে নেটওয়ার্ক সমস্যা'), 'error');
    }
    setDeliveredModalOrder(null);
    setDeliveredRating(5);
    setDeliveredComment('');
  };

  const handleClearRateLimits = async () => {
    triggerConfirmModal(
      t('Clear Rate Limits', 'दर सीमाएँ साफ़ करें', 'রেট সীমা মুছুন'),
      t('Are you sure you want to clear all rate limit counters?', 'क्या आप वाकई सभी दर सीमा काउंटरों को साफ़ करना चाहते हैं?', 'আপনি কি নিশ্চিত যে আপনি সমস্ত রেট সীমা কাউন্টার মুছতে চান?'),
      async () => {
        try {
          const res = await fetch(`${API_BASE}/admin/clear-rate-limits`, {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${localStorage.getItem('token')}`,
              'Content-Type': 'application/json'
            }
          });
          const data = await res.json().catch(() => ({}));
          if (res.ok) {
            showToast(t('Rate limits cleared', 'दर सीमाएँ साफ़ कर दी गईं', 'রেট সীমা মুছে ফেলা হয়েছে'), 'success');
          } else {
            showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
          }
        } catch (err) {
          showToast(t('Network error clearing rate limits', 'रेट लिमिट साफ़ करने में नेटवर्क त्रुटि', 'রেট লিমিট পরিষ্কার করতে নেটওয়ার্ক সমস্যা'), 'error');
        }
      },
      true,
      t('Yes, Clear', 'हाँ, साफ़ करें', 'হ্যাঁ, মুছুন'),
      t('Cancel', 'रद्द करें', 'বাতিল')
    );
  };

  const handleDeliveredSkipReview = () => {
    setDeliveredModalOrder(null);
    setDeliveredRating(5);
    setDeliveredComment('');
  };

  useEffect(() => {
    if (!Array.isArray(dbState?.orders) || !currentUser?.id) return;
    const myDelivered = dbState.orders.filter(
      o => o.customer_id === currentUser.id && o.status === 'DELIVERED'
    );
    for (const ord of myDelivered) {
      if (!shownDeliveredIds.has(ord.id)) {
        setShownDeliveredIds(prev => new Set([...prev, ord.id]));
        setDeliveredModalOrder(ord);
        break;
      }
    }
  }, [dbState?.orders, currentUser?.id]);
  // A notice with a single OK button (no Cancel/Yes choice).
  const triggerInfoModal = (title, message) => {
    setConfirmModal({
      isOpen: true,
      title,
      message,
      infoOnly: true,
      onConfirm: () => {},
      yesLabel: t('OK', 'ठीक है', 'ঠিক আছে')
    });
  };

  const triggerConfirmModal = (title, message, onConfirm, danger, yesLabel, noLabel) => {
    setConfirmModal({
      isOpen: true,
      title,
      message,
      onConfirm: () => {
        onConfirm();
        setConfirmModal({ isOpen: false });
      },
      danger,
      yesLabel: yesLabel || t('Yes', 'हाँ', 'হ্যাঁ'),
      noLabel: noLabel || t('Cancel', 'रद्द करें', 'বাতিল করুন')
    });
  };

  const handleClearFlag = async () => {
    if (!flagClearData || !flagClearNote) return;
    if (flagClearNote.replace(/\s/g, '').length < 5) return;
    const { userId, flagId } = flagClearData;
    const adminId = currentUser?.id || 'admin';
    try {
      const token = (() => { try { return localStorage.getItem('token'); } catch { return null; } })();
      const res = await fetch(`${API_BASE}/admin/kyc/${userId}/flags/${flagId}/clear`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
          'x-admin-user-id': adminId,
          'x-admin-id': adminId
        },
        body: JSON.stringify({ note: flagClearNote.trim() })
      });
      if (res.ok) {
        fetchDbState();
        setFlagClearData(null);
        setFlagClearNote('');
        setFlagClearError(null);
      } else {
        const data = await res.json().catch(() => ({}));
        const errMsg = data.error || 'Failed to clear flag';
        setFlagClearError(errMsg);
        showToast(errMsg, 'error');
      }
    } catch (e) {
      console.error(e);
      setFlagClearError('Error clearing flag');
      showToast(t('Error clearing flag', 'फ़्लैग हटाने में त्रुटि', 'ফ্ল্যাগ সরাতে সমস্যা হয়েছে'), 'error');
    }
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setConfirmModal(null);
        setConfirmTypedText('');
        setShowPrivacyPolicyModal(false);
        setShowTermsModal(false);
        setShowRefundPolicyModal(false);
        setShowCookiesPolicyModal(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const formatClock12 = (d) => {
    if (!d) return '';
    const date = d instanceof Date ? d : new Date(d);
    if (isNaN(date.getTime())) return '';
    const h = date.getHours();
    const m = date.getMinutes();
    const period = h >= 12 ? 'PM' : 'AM';
    const displayHour = h % 12 === 0 ? 12 : h % 12;
    const displayMin = String(m).padStart(2, '0');
    return `${displayHour}:${displayMin} ${period}`;
  };

  const formatHour12 = (h) => {
    if (h instanceof Date) return formatClock12(h);
    if (typeof h === 'string' && h.includes(':')) {
      h = parseInt(h.split(':')[0], 10);
    } else if (typeof h === 'string') {
      h = parseInt(h, 10);
    }
    if (isNaN(h)) return '';
    const normalizedHour = h % 24;
    const period = normalizedHour >= 12 ? 'PM' : 'AM';
    const displayHour = normalizedHour % 12 === 0 ? 12 : normalizedHour % 12;
    return `${displayHour}:00 ${period}`;
  };

  const isPickupSlotPassed = (slotStr, currentTime = Date.now()) => {
    if (!slotStr) return false;
    const match = String(slotStr).match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
    let slotEndMs;
    if (match) {
      const [, yStr, mStr, dStr, hStr, minStr] = match;
      const slotStart = new Date(Number(yStr), Number(mStr) - 1, Number(dStr), Number(hStr), Number(minStr), 0);
      slotEndMs = slotStart.getTime() + 60 * 60 * 1000;
    } else {
      const parsed = Date.parse(slotStr);
      if (isNaN(parsed)) return false;
      slotEndMs = parsed + 60 * 60 * 1000;
    }
    return currentTime >= slotEndMs;
  };

  const formatPickupSlotDisplay = (slotStr) => {
    if (!slotStr) return '';
    const match = slotStr.match(/^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2})$/);
    if (match) {
      const [, dateStr, hStr, mStr] = match;
      const h = parseInt(hStr, 10);
      const m = parseInt(mStr || '0', 10);
      const [year, month, day] = dateStr.split('-').map(Number);
      const slotStart = new Date(year, month - 1, day, h, m, 0);
      const endSlot = new Date(slotStart.getTime() + 60 * 60 * 1000);
      const now = new Date();
      const isToday = slotStart.getDate() === now.getDate() && slotStart.getMonth() === now.getMonth() && slotStart.getFullYear() === now.getFullYear();
      const tomorrowDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
      const isTomorrow = slotStart.getDate() === tomorrowDate.getDate() && slotStart.getMonth() === tomorrowDate.getMonth() && slotStart.getFullYear() === tomorrowDate.getFullYear();
      const prefix = isToday ? t('Today', 'आज', 'আজ') : (isTomorrow ? t('Tomorrow', 'कल', 'আগামীকাল') : dateStr);
      return `${prefix}, ${formatClock12(slotStart)} – ${formatClock12(endSlot)}`;
    }
    return slotStr;
  };

  const getAvailableSlots = (stockist, now = new Date()) => {
    const _t = typeof t === 'function' ? t : ((en) => en);
    const _clock = typeof formatClock12 === 'function' ? formatClock12 : (d => formatHour12(d));
    if (!stockist) return [];
    if (stockist.manual_closed && !stockist.closed_until) return [];

    const opening = stockist.opening_time || '08:00';
    const closing = stockist.closing_time || '20:00';
    const prepMinutes = stockist.prep_eta_minutes || 10;

    const [opH, opM] = opening.split(':').map(Number);
    const [clH, clM] = closing.split(':').map(Number);

    const is24Hours = (opH === clH && opM === clM);
    const isOvernight = !is24Hours && (clH < opH || (clH === opH && clM < opM));

    const minTime = new Date(now.getTime() + prepMinutes * 60 * 1000);
    const closedUntil = stockist.closed_until ? new Date(stockist.closed_until) : null;
    const effectiveMinTime = closedUntil && closedUntil > minTime ? closedUntil : minTime;

    const slots = [];
    const todayDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    for (let dayOffset = -1; dayOffset <= 2; dayOffset++) {
      const currentDay = new Date(todayDate.getTime() + dayOffset * 24 * 60 * 60 * 1000);
      
      const op = new Date(currentDay.getFullYear(), currentDay.getMonth(), currentDay.getDate(), opH, opM, 0);
      
      let cl;
      if (is24Hours) {
        cl = new Date(op.getTime() + 24 * 60 * 60 * 1000);
      } else if (isOvernight) {
        cl = new Date(currentDay.getFullYear(), currentDay.getMonth(), currentDay.getDate() + 1, clH, clM, 0);
      } else {
        cl = new Date(currentDay.getFullYear(), currentDay.getMonth(), currentDay.getDate(), clH, clM, 0);
      }

      let slotTime = new Date(currentDay.getFullYear(), currentDay.getMonth(), currentDay.getDate(), opH + (opM > 0 ? 1 : 0), 0, 0).getTime();
      const clTime = cl.getTime();
      
      while (slotTime + 60 * 60 * 1000 <= clTime) {
        if (slotTime >= effectiveMinTime.getTime()) {
          const slotStart = new Date(slotTime);
          const year = slotStart.getFullYear();
          const month = String(slotStart.getMonth() + 1).padStart(2, '0');
          const day = String(slotStart.getDate()).padStart(2, '0');
          const hourStr = String(slotStart.getHours()).padStart(2, '0');
          const minStr = String(slotStart.getMinutes()).padStart(2, '0');
          
          const value = `${year}-${month}-${day}T${hourStr}:${minStr}`;
          const endSlot = new Date(slotTime + 60 * 60 * 1000);
          
          const isToday = slotStart.getDate() === todayDate.getDate() && slotStart.getMonth() === todayDate.getMonth() && slotStart.getFullYear() === todayDate.getFullYear();
          const tomorrowDate = new Date(todayDate.getTime() + 24 * 60 * 60 * 1000);
          const isTomorrow = slotStart.getDate() === tomorrowDate.getDate() && slotStart.getMonth() === tomorrowDate.getMonth() && slotStart.getFullYear() === tomorrowDate.getFullYear();
          
          const prefix = isToday ? _t('Today', 'आज', 'আজ') : (isTomorrow ? _t('Tomorrow', 'कल', 'আগামীকাল') : `${year}-${month}-${day}`);
          const label = `${prefix}, ${_clock(slotStart)} – ${_clock(endSlot)}`;
          
          slots.push({ value, label, day: isToday ? 'today' : 'tomorrow', time: slotTime });
        }
        slotTime += 60 * 60 * 1000;
      }
    }

    const uniqueSlots = [];
    const seen = new Set();
    for (const slot of slots.sort((a, b) => a.time - b.time)) {
      if (!seen.has(slot.value)) {
        seen.add(slot.value);
        uniqueSlots.push(slot);
        if (uniqueSlots.length >= 8) break;
      }
    }

    return uniqueSlots.map(({ value, label, day }) => ({ value, label, day }));
  };
  const [productSearch, setProductSearch] = useState('');
  const [stockistProductSearch, setStockistProductSearch] = useState('');
  const [fulfillmentPreference, setFulfillmentPreference] = useState('PICKUP');
  const [expandedBreakdownOrders, setExpandedBreakdownOrders] = useState(new Set());
  const toggleBreakdown = (orderId) => {
    setExpandedBreakdownOrders(prev => {
      const next = new Set(prev);
      if (next.has(orderId)) next.delete(orderId); else next.add(orderId);
      return next;
    });
  };
  const [stockistAnalytics, setStockistAnalytics] = useState(null);
  const [stockistActiveTab, setStockistActiveTab] = useState('orders'); // orders | analytics | inventory | settings
    const [savingSettings, setSavingSettings] = useState(false);


  // Stockist App State
  const [stockistProfile, setStockistProfile] = useState(null);
  const [settingsDraft, setSettingsDraft] = useState(null);
  const [settingsErrors, setSettingsErrors] = useState({});

  const isSettingsDirty = useMemo(() => {
    if (!settingsDraft || !stockistProfile) return false;
    if ((settingsDraft.opening_time || '09:00') !== (stockistProfile.opening_time || '09:00')) return true;
    if ((settingsDraft.closing_time || '17:00') !== (stockistProfile.closing_time || '17:00')) return true;
    if (Number(settingsDraft.prep_eta_minutes ?? 15) !== Number(stockistProfile.prep_eta_minutes ?? 15)) return true;
    if (Number(settingsDraft.delivery_radius_km ?? 5.0) !== Number(stockistProfile.delivery_radius_km ?? 5.0)) return true;
    if ((settingsDraft.closed_until || '') !== (stockistProfile.closed_until || '')) return true;
    if ((settingsDraft.payout_upi_id || '').trim() !== (stockistProfile.payout_upi_id || '').trim()) return true;
    if ((settingsDraft.payout_bank_account || '').trim() !== (stockistProfile.payout_bank_account || '').trim()) return true;
    if ((settingsDraft.payout_ifsc || '').trim().toUpperCase() !== (stockistProfile.payout_ifsc || '').trim().toUpperCase()) return true;
    if ((settingsDraft.payout_account_name || '').trim() !== (stockistProfile.payout_account_name || '').trim()) return true;
    if ((settingsDraft.contact_phone || '').trim() !== (stockistProfile.contact_phone || '').trim()) return true;
    return false;
  }, [settingsDraft, stockistProfile]);

  useEffect(() => {
    if (stockistActiveTab === 'settings' && stockistProfile) {
      setSettingsDraft(prev => {
        if (!prev) return { ...stockistProfile };
        return prev;
      });
    }
  }, [stockistActiveTab, stockistProfile]);
  const [closedUntilDraft, setClosedUntilDraft] = useState(null);
  const [showCustomDate, setShowCustomDate] = useState(false);
  const [closedUntilPreset, setClosedUntilPreset] = useState(null);
  const [stockistOrders, setStockistOrdersRaw] = useState([]);
  const setStockistOrders = (v) => setStockistOrdersRaw(prev => toUiOrders(typeof v === 'function' ? v(prev) : v));


  const [notifications, setNotifications] = useState([]);
  const [showNotificationPanel, setShowNotificationPanel] = useState(false);
  const alertedOrderIds = useRef(new Set());
  const isFirstOrderLoad = useRef(true);
  const adminContentRef = useRef(null);

  const unreadNotificationsCount = (notifications || []).filter(n => !n.read_at).length;

  const playChime = () => {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.5);
    } catch(e) {}
  };

  const syncOfflineQueueRef = useRef();

  const [offlineMode, setOfflineMode] = useState(() => {
    if (typeof navigator !== 'undefined' && typeof navigator.onLine === 'boolean') {
      if (!navigator.onLine) return true;
    }
    return (localStorage.getItem('beniffy_offline_mode') || localStorage.getItem('fastnet_offline_mode')) === 'true';
  });
  const [offlineQueue, setOfflineQueue] = useState(() => {
    try {
      const saved = localStorage.getItem('beniffy_offline_queue') || localStorage.getItem('fastnet_offline_queue');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('beniffy_offline_mode', offlineMode.toString());
    try { localStorage.removeItem('fastnet_offline_mode'); } catch {}
  }, [offlineMode]);

  useEffect(() => {
    localStorage.setItem('beniffy_offline_queue', JSON.stringify(offlineQueue));
    try { localStorage.removeItem('fastnet_offline_queue'); } catch {}
  }, [offlineQueue]);

  const pendingActionableOrdersCount = stockistOrders.filter(o => o.status === 'PENDING' && !o.acknowledged_at).length;
  useEffect(() => {
    if (activeRole === 'stockist' && pendingActionableOrdersCount > 0) {
      document.title = `(${pendingActionableOrdersCount}) Beniffy: Stockist`;
    } else {
      document.title = 'Beniffy';
    }
    return () => { document.title = 'Beniffy'; };
  }, [activeRole, pendingActionableOrdersCount]);

  const fetchNotifications = useCallback(async () => {
    const token = localStorage.getItem('token');
    if (!token) return;
    try {
      const res = await fetch(`${API_BASE}/notifications`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) {
          setNotifications(prev => JSON.stringify(prev) === JSON.stringify(data) ? prev : data);
        }
      }
    } catch(e) {}
  }, []);

  useEffect(() => {
    if (activeRole !== 'stockist' || !currentUser || currentUser.role !== 'STOCKIST') return;
    
    fetchNotifications();

    const poll = setInterval(async () => {
      if (offlineMode) return;
      if (!stockistProfile) return;
      try {
        fetchNotifications();

        // Refresh stockist profile to keep is_shop_open fresh
        const pRes = await fetch(`${API_BASE}/stockists/by-user/${currentUser.id}`);
        if (pRes.ok) {
          const pData = await pRes.json();
          setStockistProfile(prev => JSON.stringify(prev) === JSON.stringify(pData) ? prev : pData);
        }

        const oRes = await fetch(`${API_BASE}/orders?stockistId=${stockistProfile.id}`);
        if (!oRes.ok) return;
        const oData = await oRes.json();
        if (Array.isArray(oData)) {
          setStockistOrders(prev => JSON.stringify(prev) === JSON.stringify(oData) ? prev : oData);
        } else return;

        // Sound/title alert for genuinely new PENDING orders
        const actionable = oData.filter(o => o.status === 'PENDING');

        if (isFirstOrderLoad.current) {
          actionable.forEach(o => alertedOrderIds.current.add(o.id));
          isFirstOrderLoad.current = false;
          return;
        }

        const newlyActionable = actionable.filter(o => !alertedOrderIds.current.has(o.id));
        if (newlyActionable.length > 0) {
          newlyActionable.forEach(o => alertedOrderIds.current.add(o.id));
          playChime();
        }
      } catch(e) {}
    }, 10000);
    return () => clearInterval(poll);
  }, [activeRole, currentUser, stockistProfile, offlineMode, fetchNotifications]);

  const handleMarkNotificationRead = async (id) => {
    const token = localStorage.getItem('token');
    if (!token) return;
    try {
      await fetch(`${API_BASE}/notifications/${id}/read`, {
        method: 'PATCH',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, read_at: new Date().toISOString() } : n));
    } catch(e) {}
  };

  const handleMarkAllNotificationsRead = async () => {
    const token = localStorage.getItem('token');
    if (!token) return;
    try {
      await fetch(`${API_BASE}/notifications/read-all`, {
        method: 'PATCH',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setNotifications(prev => prev.map(n => ({ ...n, read_at: n.read_at || new Date().toISOString() })));
    } catch(e) {}
  };

  const handleOpenNotificationLink = (link) => {
    if (!link) return;
    if (link.startsWith('order:')) {
      const orderId = link.replace('order:', '');
      setStockistActiveTab('orders');
      setTimeout(() => {
        const details = document.querySelector('details');
        if (details && !details.open) {
          details.open = true;
        }
        const el = document.getElementById(`order-${orderId}`) || document.querySelector(`[data-order-id="${orderId}"]`);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 150);
    } else if (link.startsWith('product:')) {
      const prodId = link.replace('product:', '');
      setStockistActiveTab('inventory');
      setHighlightedProductId(prodId);
    } else if (link.startsWith('payout')) {
      setStockistActiveTab('analytics');
    } else if (link.startsWith('kyc')) {
      setStockistActiveTab('settings');
    }
  };

  const [stockistProducts, setStockistProducts] = useState([]);
  const [highlightedProductId, setHighlightedProductId] = useState(null);

  const [vendors, setVendors] = useState([]);
  const [showInactiveVendors, setShowInactiveVendors] = useState(false);
  const showInactiveVendorsRef = useRef(showInactiveVendors);
  useEffect(() => {
    showInactiveVendorsRef.current = showInactiveVendors;
  }, [showInactiveVendors]);
  const [stockistAvailableVendors, setStockistAvailableVendors] = useState([]);
  const [selectedVendorId, setSelectedVendorId] = useState('');

  const fetchAdminPayouts = async () => {
    try {
      const res = await adminFetch('/admin/payouts');
      if (res.ok) {
        setAdminPayouts(await res.json().catch(() => ({})));
      }
    } catch (e) {
      console.error('Error fetching payouts', e);
    }
  };

  const handleMarkPayoutsPaid = async () => {
    if (paymentRefValue.length < 4) {
      showToast(t('Payment reference must be at least 4 characters', 'भुगतान संदर्भ कम से कम 4 अक्षरों का होना चाहिए', 'পেমেন্ট রেফারেন্স কমপক্ষে ৪ অক্ষরের হতে হবে'), 'error');
      return;
    }
    const payloads = adminPayouts.filter(p => selectedPayoutIds.includes(p.id)).map(p => ({ id: p.id, type: p.type, source: p.source }));
    if (payloads.length === 0) return;

    try {
      const res = await adminFetch('/admin/payouts/mark-paid', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ payouts: payloads, payment_reference: paymentRefValue })
      });
      if (res.ok) {
        showToast(t(`Successfully marked ${payloads.length} payouts as paid!`, `${payloads.length} भुगतान सफलतापूर्वक पेड चिह्नित किए गए!`, `${payloads.length}টি পেআউট সফলভাবে পরিশোধিত চিহ্নিত হয়েছে!`));
        setPaymentRefModalOpen(false);
        setPaymentRefValue('');
        setSelectedPayoutIds([]);
        fetchAdminPayouts();
      } else {
        const data = await res.json().catch(() => ({}));
        showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
      }
    } catch (e) {
      console.error(e);
      showToast(t('Network error', 'नेटवर्क त्रुटि', 'নেটওয়ার্ক ত্রুটি'), 'error');
    }
  };

  const handleMarkPartnerPayoutPaid = async () => {
    if (paymentRefValue.length < 4) {
      showToast(t('Payment reference must be at least 4 characters', 'भुगतान संदर्भ कम से कम 4 अक्षरों का होना चाहिए', 'পেমেন্ট রেফারেন্স কমপক্ষে ৪ অক্ষরের হতে হবে'), 'error');
      return;
    }
    try {
      const res = await adminFetch(`/admin/partner-payouts/${markingPartnerId}/mark-paid`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ payment_reference: paymentRefValue })
      });
      if (res.ok) {
        showToast(t('Successfully marked partner payout as paid!', 'पार्टनर भुगतान सफलतापूर्वक पेड चिह्नित किया गया!', 'পার্টনার পেআউট সফলভাবে পরিশোধিত চিহ্নিত হয়েছে!'));
        setMarkingPartnerId(null);
        setPaymentRefValue('');
        fetchAdminPartnerPayouts();
      } else {
        const data = await res.json().catch(() => ({}));
        showToast(data.message || data.error || 'Request failed', 'error');
      }
    } catch (e) {
      console.error(e);
      showToast(t('Network error', 'नेटवर्क त्रुटि', 'নেটওয়ার্ক ত্রুটি'), 'error');
    }
  };

  const fetchAdminVendors = async (includeInactive = showInactiveVendorsRef.current) => {
    try {
      const res = await adminFetch(`/admin/vendors${includeInactive ? '?include_inactive=true' : ''}`);
      if (res.ok) {
        const data = await res.json().catch(() => ({}));
        setVendors(prev => asList(res, data, Array.isArray(prev) ? prev : []));
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchSetupProgress = async () => {
    try {
      const res = await adminFetch('/admin/setup-progress');
      if (res.ok) {
        const data = await res.json().catch(() => null);
        if (
          data &&
          typeof data.regions === 'number' &&
          typeof data.wholesalers === 'number' &&
          typeof data.stockists === 'number' &&
          typeof data.customers === 'number'
        ) {
          setSetupProgress(data);
        }
      }
    } catch (e) {
      console.error('Error fetching setup progress:', e);
    }
  };

  useEffect(() => {
    // Only once an admin is signed in; before that the call just returns 401.
    if (activeRole === "admin" && currentUser?.role === 'ADMIN') {
      fetchAdminVendors(showInactiveVendorsRef.current);
      fetchSetupProgress();
    }
  }, [showInactiveVendors, activeRole, currentUser?.role]);

  // Admin Dashboard State
  const [pendingKyc, setPendingKyc] = useState([]);
  const [expandedKycRow, setExpandedKycRow] = useState(null);
  const [flagClearData, setFlagClearData] = useState(null);
  const [flagClearNote, setFlagClearNote] = useState('');
  const [flagClearError, setFlagClearError] = useState(null);
  const [commissionRates, setCommissionRates] = useState([]);
  const [anomalies, setAnomalies] = useState([]);
  const [pendingRedemptions, setPendingRedemptions] = useState([]);
  const [adminNewVendor, setAdminNewVendor] = useState('');
  const [stockistListModal, setStockistListModal] = useState(null);
  const [stockistModalSearch, setStockistModalSearch] = useState('');
  const [editingVendor, setEditingVendor] = useState(null);
  const [editingVendorName, setEditingVendorName] = useState('');
  const [editingVendorRegionId, setEditingVendorRegionId] = useState('');
  const [partnerName, setPartnerName] = useState('');
  const [partnerContactName, setPartnerContactName] = useState('');
  const [partnerPhone, setPartnerPhone] = useState('');
  const [partnerEmail, setPartnerEmail] = useState('');
  const [partnerServiceTypes, setPartnerServiceTypes] = useState(['CABLE']);
  const [partnerRegionId, setPartnerRegionId] = useState('');
  
  // Commission Config (Profit-basis v2) State
  const [commissionConfigs, setCommissionConfigs] = useState([]);
  const [globalReinvestPct, setGlobalReinvestPct] = useState(40);
  const [globalPointsPct, setGlobalPointsPct] = useState(12);
  const [globalCutPct, setGlobalCutPct] = useState(50);
  const globalConfigDirtyRef = useRef(false);
  const [globalConfigDirty, setGlobalConfigDirtyState] = useState(false);
  const setGlobalConfigDirty = (val) => {
    globalConfigDirtyRef.current = val;
    setGlobalConfigDirtyState(val);
  };

  const [showStoreOverrideModal, setShowStoreOverrideModal] = useState(false);
  const [overrideStockistId, setOverrideStockistId] = useState('');
  const [overrideReinvestPct, setOverrideReinvestPct] = useState(50);
  const [overridePointsPct, setOverridePointsPct] = useState(40);
  const [overrideCutPct, setOverrideCutPct] = useState(12);

  const [showRemoveOverrideConfirmModal, setShowRemoveOverrideConfirmModal] = useState(false);
  const [overrideToDelete, setOverrideToDelete] = useState(null);
  
  // Rate config form
  const [configCategory, setConfigCategory] = useState('groceries');
  const [configRate, setConfigRate] = useState(10);
  const [configRegion, setConfigRegion] = useState('');

  // Simulator Shell State
  const [dbTab, setDbTab] = useState('points_ledger');
  const [apiLogs, setApiLogs] = useState([]);
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);
  const toastIdRef = useRef(0);
  const toastStartTimeRef = useRef(0);
  const toastRemainingRef = useRef(0);
  const [toastPaused, setToastPaused] = useState(false);

  // Auth fields
  const [loginPhone, setLoginPhone] = useState('');
  const [addEmailInput, setAddEmailInput] = useState('');
  const [loginOtp, setLoginOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpDeliveryInfo, setOtpDeliveryInfo] = useState(null);
  const [customerWhatsappOptIn, setCustomerWhatsappOptIn] = useState(false);
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPhoneError, setRegPhoneError] = useState('');
  const [signupShowMissing, setSignupShowMissing] = useState(false); // after a failed submit, mark empty required sign-up fields
  const [signupSubmitting, setSignupSubmitting] = useState(false); // double-tap guard while a sign-up request is in flight
  const [signupIdentifierType, setSignupIdentifierType] = useState('phone'); // which login identifier opened sign-up: 'phone' | 'email'
  const [regRegion, setRegRegion] = useState('');
  const [customerTermsAgreed, setCustomerTermsAgreed] = useState(false);
  const [regKycType, setRegKycType] = useState('Aadhaar');
  const [regKycNumber, setRegKycNumber] = useState('');
  const [regAddress, setRegAddress] = useState('');
  const [regIsStockist, setRegIsStockist] = useState(false);

  // Marketing Calculator State
  const [calcCustomers, setCalcCustomers] = useState(25000);
  const [calcBill, setCalcBill] = useState(700);
  const [calcMarketplace, setCalcMarketplace] = useState(1500);

  // Sync log helper
  const logApi = (method, url, payload, status, response) => {
    setApiLogs(prev => [
      {
        id: Date.now(),
        timestamp: new Date().toLocaleTimeString(),
        method,
        url,
        payload: payload ? JSON.stringify(payload) : null,
        status,
        response: JSON.stringify(response)
      },
      ...prev
    ].slice(0, 50));
  };

  const toastKeepOnScreenChangeIdRef = useRef(0);
  const showToast = (message, type = 'success', action = null, options = null) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    const id = ++toastIdRef.current;
    const duration = action ? 6000 : (type === 'error' ? 5000 : 4000);
    toastStartTimeRef.current = Date.now();
    toastRemainingRef.current = duration;
    if (options?.keepOnScreenChange) {
      toastKeepOnScreenChangeIdRef.current = id;
    } else {
      toastKeepOnScreenChangeIdRef.current = 0;
    }
    setToastPaused(false);
    setToast({ id, message, type, action, duration });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, duration);
  };

  if (typeof window !== 'undefined' && (import.meta.env?.DEV || window.__BENIFFY_TEST__ || window.__FASTNET_TEST__)) {
    window.__beniffy_show_toast = showToast;
    window.__fastnet_show_toast = showToast;
    window.__beniffy_set_lang = setLang;
    window.__fastnet_set_lang = setLang;
  }

  const handleToastPointerEnter = (e) => {
    if (e.pointerType !== 'mouse') return;
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    const elapsed = Date.now() - toastStartTimeRef.current;
    toastRemainingRef.current = Math.max(0, toastRemainingRef.current - elapsed);
    setToastPaused(true);
  };

  const handleToastPointerLeave = (e) => {
    if (e.pointerType !== 'mouse') return;
    setToastPaused(false);
    if (toastRemainingRef.current > 0) {
      toastStartTimeRef.current = Date.now();
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      toastTimerRef.current = setTimeout(() => {
        setToast(null);
      }, toastRemainingRef.current);
    } else {
      setToast(null);
    }
  };

  const prevToastScreenRef = useRef(null);
  useEffect(() => {
    if (!prevToastScreenRef.current) {
      prevToastScreenRef.current = { activeRole, customerAppTab, stockistActiveTab, partnerAppTab, adminTab, showCustomerSignup, showStockistSignup, showPartnerApply };
      return;
    }
    const prev = prevToastScreenRef.current;
    const changed = prev.activeRole !== activeRole ||
      prev.customerAppTab !== customerAppTab ||
      prev.stockistActiveTab !== stockistActiveTab ||
      prev.partnerAppTab !== partnerAppTab ||
      prev.adminTab !== adminTab ||
      prev.showCustomerSignup !== showCustomerSignup ||
      prev.showStockistSignup !== showStockistSignup ||
      prev.showPartnerApply !== showPartnerApply;

    prevToastScreenRef.current = { activeRole, customerAppTab, stockistActiveTab, partnerAppTab, adminTab, showCustomerSignup, showStockistSignup, showPartnerApply };

    if (changed) {
      if (toastKeepOnScreenChangeIdRef.current === toastIdRef.current && toastIdRef.current > 0) {
        toastKeepOnScreenChangeIdRef.current = 0;
        return;
      }
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
      setToast(null);
    }
  }, [activeRole, customerAppTab, stockistActiveTab, partnerAppTab, adminTab, showCustomerSignup, showStockistSignup, showPartnerApply]);

  const formatPoints = (value) => {
    const num = parseFloat(value) || 0;
    const formatted = num % 1 === 0 ? num.toFixed(0) : num.toFixed(1);
    return `${formatted} ${plural(num, 'pt', 'pts')}`;
  };

  const ledgerAmountColor = (entry) => {
    if (entry.type === 'EARN') return 'var(--accent)';
    if (entry.type === 'EARN_HELD') return 'var(--warning)';
    if (entry.type === 'MANUAL_CREDIT') return 'var(--warning)';
    if (entry.amount > 0) return 'var(--accent)';
    if (entry.amount < 0) return 'var(--danger)';
    return 'var(--text-main)';
  };


  const pointsToRupees = (points) => Number(points) || 0;

  const formatOrderStatusDisplay = (status, fulfillmentType) => {
    const isPickup = fulfillmentType === 'PICKUP';
    if (status === 'CONFIRMING') {
      return t('Received', 'प्राप्त', 'গৃহীত');
    }
    if (status === 'RECEIVED') {
      return t('Received', 'प्राप्त', 'গৃহীত');
    }
    if (status === 'READY') {
      return isPickup ? t('Ready for Pickup', 'पिकअप के लिए तैयार', 'পিকআপের জন্য প্রস্তুত') : t('Ready for Delivery', 'वितरण के लिए तैयार', 'ডেলিভারির জন্য প্রস্তুত');
    }
    if (status === 'DELIVERED') {
      return isPickup ? t('Picked Up', 'पिकअप किया गया', 'পিকআপ সম্পন্ন') : t('Delivered', 'वितरित', 'ডেলিভারি সম্পন্ন');
    }
    if (status === 'CANCELLED') {
      return t('Cancelled', 'रद्द', 'বাতিল');
    }
    return status;
  };

    const renderCancelButtonOrClosed = (o) => {
    const isConfirming = o.status === 'CONFIRMING';
    const hasDeadline = !!o.cancel_deadline;
    const deadlineMs = hasDeadline ? new Date(o.cancel_deadline).getTime() : 0;
    const nowMs = nowTick;
    const isWithinWindow = isConfirming && hasDeadline && nowMs < deadlineMs;

    if (isWithinWindow) {
      const diffSecs = Math.max(0, Math.floor((deadlineMs - nowMs) / 1000));
      const mins = Math.floor(diffSecs / 60);
      const secs = diffSecs % 60;
      const mmss = `${mins}:${secs < 10 ? '0' : ''}${secs}`;

      const label = t(
        `Cancel Order \u2014 ${mmss} left`,
        `ऑर्डर रद्द करें \u2014 ${mmss} बचे हैं`,
        `অর্ডার বাতিল করুন \u2014 ${mmss} বাকি`
      );
      
      return (
        <button
          className="btn btn-danger"
          style={{ width: '100%', padding: '0.35rem', fontSize: '0.65rem', marginTop: '0.2rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.25rem' }}
          onClick={() => triggerConfirmModal(
            t('Cancel Order', 'ऑर्डर रद्द करें', 'অর্ডার বাতিল করুন'),
            t('Are you sure you want to cancel this order? This action cannot be undone.', 'क्या आप वाकई इस ऑर्डर को रद्द करना चाहते हैं? यह क्रिया पूर्ववत नहीं की जा सकती।', 'আপনি কি নিশ্চিত যে আপনি এই অর্ডারটি বাতিল করতে চান? এই কাজটি পূর্বাবস্থায় ফিরিয়ে আনা যাবে না।'),
            () => handleCancelOrder(o.id),
            true,
            t('Yes, Cancel', 'हाँ, रद्द करें', 'হ্যাঁ, বাতিল করুন'),
            t('No, Keep', 'नहीं, रखें', 'না, রাখুন')
          )}
        >
          <Ban size={12} /> {label}
        </button>
      );
    } else if (o.status !== 'CANCELLED') {
      
  const formatReopenTime = (s) => {
    if (s.closed_until) {
      const d = new Date(s.closed_until);
      return d.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
    }
    return s.opening_time || '09:00';
  };

  const closedText = t(
    'Cancellation window closed',
        'रद्दीकरण विंडो बंद हो गई है',
        'বাতিলের সময়সীমা শেষ হয়েছে'
      );
      return (
        <div style={{ color: 'var(--text-muted)', fontSize: '0.6rem', marginTop: '0.2rem', textAlign: 'center', fontStyle: 'italic' }}>
          {closedText}
        </div>
      );
    }
    return null;
  };

  const performReset = async (askConfirm = false) => {
    try {
      const token = (() => { try { return localStorage.getItem('token'); } catch { return null; } })();
      const res = await fetch(`${API_BASE}/admin/reset-db`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        }
      });
      if (res.ok) {
        clearSession();
        setCustomerCarts({});
        setRedeemAmount('');
        setDiscountApplied(0);
        setOfflineQueue([]);
        setOfflineMode(false);
        localStorage.removeItem('beniffy_offline_queue');
        localStorage.removeItem('fastnet_offline_queue');
        localStorage.removeItem('beniffy_offline_mode');
        localStorage.removeItem('fastnet_offline_mode');
        setActiveRole('marketing');
        fetchDbState();
        showToast(t('Demo data and database reset to clean defaults!', 'डेमो डेटा और डेटाबेस डिफ़ॉल्ट पर रीसेट हो गया!', 'ডেমো ডাটা এবং ডাটাবেস ডিফল্টে রিসেট হয়েছে!'), 'success');
      } else {
        const data = await res.json().catch(() => ({}));
        showToast(data.message || t('Reset failed', 'रीसेट विफल रहा', 'রিসেট ব্যর্থ হয়েছে'), 'error');
      }
    } catch (err) {
      showToast(t('Reset failed. Check server status.', 'रीसेट विफल रहा। सर्वर स्थिति जांचें।', 'রিসেট ব্যর্থ হয়েছে। সার্ভার স্থিতি পরীক্ষা করুন।'), 'error');
    }
  };

  const switchViewToRole = async (targetRole, force = false) => {
    if (!force) {
      if (activeRole === 'stockist' && stockistActiveTab === 'settings' && isSettingsDirty && targetRole !== 'stockist') {
        stockistLeaveGuard.confirmLeave(() => switchViewToRole(targetRole, true));
        return;
      }
      if (activeRole === 'partner' && partnerAppTab === 'profile' && isPartnerDirty && targetRole !== 'partner') {
        partnerLeaveGuard.confirmLeave(() => switchViewToRole(targetRole, true));
        return;
      }
      if (activeRole === 'customer' && customerAppTab === 'profile' && isCustomerDirty && targetRole !== 'customer') {
        customerLeaveGuard.confirmLeave(() => switchViewToRole(targetRole, true));
        return;
      }
    }
    if (activeRole !== targetRole) {
      resetAuthForm();
    }
    setActiveRole(targetRole);
    if (!isDevMode) {
      if (!currentUser || (
        (targetRole === 'customer' && currentUser.role !== 'CUSTOMER') ||
        (targetRole === 'stockist' && currentUser.role !== 'STOCKIST') ||
        (targetRole === 'admin' && currentUser.role !== 'ADMIN') ||
        (targetRole === 'partner' && currentUser.role !== 'PARTNER_ADMIN')
      )) {
        clearSession();
        setCurrentUser(null); // Satisfy regression test
      }
      return;
    }
    try {
      if (targetRole === 'customer' && (!currentUser || currentUser.role !== 'CUSTOMER')) {
        const res = await fetch(`${API_BASE}/auth/verify-otp`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ phone: '9830012345', otp: '123456' })
        });
        const data = await res.json().catch(() => ({}));
        if (res.ok) {
          persistSession(data.user, data.token);
          setSelectedRegionId(data.user.region_id);
        }
      } else if (targetRole === 'stockist' && (!currentUser || currentUser.role !== 'STOCKIST')) {
        const res = await fetch(`${API_BASE}/auth/verify-otp`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ phone: '7654321098', otp: '123456' })
        });
        const data = await res.json().catch(() => ({}));
        if (res.ok) {
          persistSession(data.user, data.token);
          setSelectedRegionId(data.user.region_id);
        }
      } else if (targetRole === 'admin' && (!currentUser || currentUser.role !== 'ADMIN')) {
        const res = await fetch(`${API_BASE}/auth/verify-otp`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ phone: '9999999999', otp: '123456' })
        });
        const data = await res.json().catch(() => ({}));
        if (res.ok) {
          persistSession(data.user, data.token);
          setSelectedRegionId(data.user.region_id);
        }
      } else if (targetRole === 'partner' && (!currentUser || currentUser.role !== 'PARTNER_ADMIN')) {
        const res = await fetch(`${API_BASE}/partner/auth/login-password`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: 'adhya@partners.example', password: 'password123' })
        });
        const data = await res.json().catch(() => ({}));
        if (res.ok) {
          persistSession({ id: data.partner.id, name: data.partner.name, role: 'PARTNER_ADMIN' }, data.token);
          setPartnerSessionToken(data.token);
          setPartnerData(data.partner);
        }
      }
    } catch (err) {
      console.error('Error switching view role session:', err);
    }
  };

  // ----------------------------------------------------
  // DATA FETCHING & SYNCHRONIZATION
  // ----------------------------------------------------

  const fetchDbState = async () => {
    if (!currentUser || currentUser.role !== 'ADMIN') return;
    try {
      const res = await fetch(`${API_BASE}/admin/kyc-queue`); // Just testing backend online
      if (res.ok) {
        const ordersRes = await adminFetch('/orders');
        const kycRes = await fetch(`${API_BASE}/admin/kyc-queue`);
        const ratesRes = await fetch(`${API_BASE}/admin/commission-rates`);
        const anomaliesRes = await fetch(`${API_BASE}/admin/anomalies`);
        const redRes = await fetch(`${API_BASE}/admin/redemptions`);
        const prodRes = await fetch(`${API_BASE}/products`);
        
        // Fetch new configurations/feedback logs
        // Note: /admin/vendors fetch and setVendors removed: wholesalers loaded only by fetchAdminVendors
        const scrRes = await fetch(`${API_BASE}/admin/stockist-commission-rates`);
        const pecRes = await fetch(`${API_BASE}/admin/points-earn-config`);
        const fbRes = await fetch(`${API_BASE}/admin/feedback`);
        const leadsRes = await fetch(`${API_BASE}/admin/partner-leads`);
        
        const orders = await ordersRes.json().catch(() => ({}));
        const pendingKyc = await kycRes.json().catch(() => ({}));
        const rates = await ratesRes.json().catch(() => ({}));
        const anomalies = await anomaliesRes.json().catch(() => ({}));
        const redemptions = await redRes.json().catch(() => ({}));
        const productsList = await prodRes.json().catch(() => ({}));
        
        const stockistCommissionRates = await scrRes.json().catch(() => ({}));
        const pointsEarnConfigs = await pecRes.json().catch(() => ({}));
        const feedbackReports = await fbRes.json().catch(() => ({}));
        const leads = await leadsRes.json().catch(() => ({}));

        const custsRes = await fetch(`${API_BASE}/admin/customers?include_inactive=true`);
        const stksRes = await fetch(`${API_BASE}/admin/stockists?include_inactive=true&include_pending=true`);

        const blRes = await fetch(`${API_BASE}/admin/blacklist`);
        if (blRes.ok) {
          const blData = await blRes.json().catch(() => ({}));
          setBlacklistedUsers(prev => asList(blRes, Array.isArray(blData) ? blData : blData?.blacklist, prev || []));
        }

        const fraudRes = await fetch(`${API_BASE}/admin/fraud-reports`);
        const auditRes = await fetch(`${API_BASE}/admin/audit-log`);
        const ccRes = await fetch(`${API_BASE}/admin/commission-config`);
        const bpRes = await fetch(`${API_BASE}/admin/bill-photos`);

        if (custsRes.ok) { const d = await custsRes.json().catch(() => ({})); setAdminCustomers(prev => asList(custsRes, d, prev || [])); }
        if (stksRes.ok) { const d = await stksRes.json().catch(() => ({})); setAdminStockists(prev => asList(stksRes, d, prev || [])); }
        if (fraudRes.ok) { const d = await fraudRes.json().catch(() => ({})); setAdminFraudReports(prev => asList(fraudRes, d, prev || [])); }
        if (auditRes.ok) { const d = await auditRes.json().catch(() => ({})); setAdminAuditLogs(prev => asList(auditRes, d, prev || [])); }
        if (bpRes.ok) {
          const bpData = await bpRes.json().catch(() => ({}));
          setAdminBillPhotos(prev => asList(bpRes, bpData?.data, prev || []));
        }
        if (ccRes.ok) {
          const ccData = await ccRes.json().catch(() => ({}));
          setCommissionConfigs(ccData);
          const gRow = (Array.isArray(ccData) ? ccData : []).find(c => c.scope === 'GLOBAL');
          if (gRow) {
            if (!globalConfigDirtyRef.current) {
              setGlobalReinvestPct(gRow.stockist_reinvest_pct);
              setGlobalPointsPct(gRow.points_from_pot_pct);
              setGlobalCutPct(gRow.partner_redemption_cut_pct);
            }
          }
        }

        const partnersRes = await fetch(`${API_BASE}/admin/partners`);
        if (partnersRes.ok) { const d = await partnersRes.json().catch(() => ({})); setAdminPartners(prev => asList(partnersRes, d, prev || [])); }

        const approvalsRes = await fetch(`${API_BASE}/admin/redemption-approvals`);
        if (approvalsRes.ok) setAdminRedemptionApprovals(await approvalsRes.json().catch(() => ({})));
        fetchAdminPartnerPayouts();
        fetchAdminPartnerFeedback();

        const healthRes = await fetch(`${API_BASE}/admin/health`);
        if (healthRes.ok) setHealthData(await healthRes.json().catch(() => ({})));

        setPendingKyc(pendingKyc);
        setCommissionRates(rates);
        setAnomalies(prev => asList(anomaliesRes, anomalies, prev || []));
        setPendingRedemptions(prev => asList(redRes, redemptions, prev || []));
        setPartnerLeads(prev => asList(leadsRes, leads, prev || []));
        
        setAllStockistCommissionRates(stockistCommissionRates);
        setAllPointsEarnConfigs(pointsEarnConfigs);
        setAllFeedbackReports(prev => asList(fbRes, feedbackReports, prev || []));

        try {
          const regRes = await fetch(`${API_BASE}/regions`);
          if (regRes.ok) {
            const regData = await regRes.json().catch(() => ({}));
            setRegions(regData);
            setAllSystemRegions(regData);
          }
        } catch (err) {
          console.error('Error fetching regions:', err);
        }

        fetchSystemConfig();

        // Mock state representation of tables for the inspector
        setDbState(prev => ({
          ...(prev || {}),
          users: [], // we will fetch user list or mock it
          orders: asList(ordersRes, Array.isArray(orders) ? orders : orders?.orders, prev?.orders || []),
          commission_rates: asList(ratesRes, rates, prev?.commission_rates || []),
          anomaly_logs: asList(anomaliesRes, anomalies, prev?.anomaly_logs || []),
          points_ledger: asList(redRes, redemptions, prev?.points_ledger || []),
          products: asList(prodRes, productsList, prev?.products || []),
          vendors: prev?.vendors || [],
          stockist_commission_rates: asList(scrRes, stockistCommissionRates, prev?.stockist_commission_rates || []),
          points_earn_config: asList(pecRes, pointsEarnConfigs, prev?.points_earn_config || []),
          feedback_reports: asList(fbRes, feedbackReports, prev?.feedback_reports || []),
          partner_leads: asList(leadsRes, leads, prev?.partner_leads || [])
        }));
        if (activeRole === 'admin' || currentUser?.role === 'ADMIN') {
          fetchAnalytics();
        }
      }
    } catch (e) {
      console.error('Failed to sync DB state:', e);
    }
  };

  const fetchAdminPartners = async () => {
    try {
      const res = await fetch(`${API_BASE}/admin/partners`);
      const data = await res.json().catch(() => ({}));
      setAdminPartners(prev => asList(res, data, prev || []));
    } catch (e) {
      console.error(e);
    }
  };

  const fetchRedemptionApprovals = async () => {
    try {
      const res = await fetch(`${API_BASE}/admin/redemption-approvals`);
      if (res.ok) setAdminRedemptionApprovals(await res.json().catch(() => ({})));
    } catch (e) {
      console.error(e);
    }
  };

  const fetchAdminGenericRewards = async () => {
    try {
      const res = await fetch(`${API_BASE}/admin/generic-rewards`);
      if (res.ok) setAdminGenericRewards(await res.json().catch(() => ({})));
    } catch (e) {
      console.error(e);
    }
  };

  const fetchHealthData = async () => {
    try {
      const res = await fetch(`${API_BASE}/admin/health`);
      if (res.ok) setHealthData(await res.json().catch(() => ({})));
    } catch (e) {
      console.error(e);
    }
  };

  const fetchAdminRegions = async () => {
    try {
      const res = await fetch(`${API_BASE}/admin/regions`);
      const data = await res.json().catch(() => ({}));
      setAdminRegionsList(prev => asList(res, data, prev || []));
    } catch (e) {
      console.error('Error fetching admin regions:', e);
    }
  };

  const handleSaveAdminRegion = async () => {
    setRegionModalError('');
    if (!regionName.trim()) {
      setRegionModalError('Name is required');
      return;
    }
    if (!regionCode.trim()) {
      setRegionModalError('Code is required');
      return;
    }
    if (!/^[a-z0-9-]+$/.test(regionCode.trim())) {
      setRegionModalError('Code must contain only lowercase letters, numbers, and hyphens');
      return;
    }

    try {
      const url = editingRegion ? `${API_BASE}/admin/regions/${editingRegion.id}` : `${API_BASE}/admin/regions`;
      const method = editingRegion ? 'PATCH' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: regionName.trim(), code: regionCode.trim(), delivery_fee: regionDeliveryFee !== '' && regionDeliveryFee !== null ? Number(regionDeliveryFee) : null, admin_id: currentUser?.id })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setRegionModalError(data.error || 'Failed to save region');
        return;
      }
      setShowRegionModal(false);
      showToast(editingRegion ? 'Region updated successfully' : 'Region created successfully', 'success');
      fetchAdminRegions();
      fetchDbState();
      fetchSetupProgress();
    } catch (err) {
      setRegionModalError('Network error saving region');
    }
  };

  const handleDeleteAdminRegion = (region) => {
    triggerConfirmModal(
      t('Delete Region?', 'क्षेत्र हटाएं?', 'অঞ্চল মুছে ফেলবেন?'),
      t(`Are you sure you want to delete region "${region.name}" (${region.code})?`, `क्या आप निश्चित रूप से क्षेत्र "${region.name}" (${region.code}) को हटाना चाहते हैं?`, `আপনি কি নিশ্চিত যে আপনি "${region.name}" (${region.code}) অঞ্চলটি মুছে ফেলতে চান?`),
      async () => {
        try {
          const res = await fetch(`${API_BASE}/admin/regions/${region.id}`, { method: 'DELETE' });
          const data = await res.json().catch(() => ({}));
          if (!res.ok) {
            showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
            return;
          }
          showToast(t('Region deleted successfully', 'क्षेत्र सफलतापूर्वक हटाया गया', 'অঞ্চল সফলভাবে মুছে ফেলা হয়েছে'), 'success');
          fetchAdminRegions();
          fetchDbState();
          fetchSetupProgress();
        } catch (err) {
          showToast(t('Error deleting region', 'क्षेत्र हटाने में त्रुटि', 'অঞ্চল মুছে ফেলতে সমস্যা হয়েছে'), 'error');
        }
      },
      true,
      t('Yes, delete', 'हाँ, हटाएं', 'হ্যাঁ, মুছে ফেলুন'),
      t('Cancel', 'रद्द करें', 'বাতিল করুন')
    );
  };

  const renderSetupSummaryText = (summary) => {
    if (!summary) {
      return t(
        'Administrator account created, platform initialized',
        'प्रशासक खाता बनाया गया, प्लेटफ़ॉर्म आरंभ किया गया',
        'অ্যাডমিনিস্ট্রেটর অ্যাকাউন্ট তৈরি করা হয়েছে, প্ল্যাটফর্ম শুরু করা হয়েছে'
      );
    }
    const parts = [];
    const regionsCount = Number(summary.regions) || 0;
    const stockistsCount = Number(summary.stockists) || 0;
    const wholesalersCount = Number(summary.wholesalers) || 0;
    const customersCount = Number(summary.customers) || 0;

    if (regionsCount > 0) {
      parts.push(t(
        regionsCount === 1 ? '1 region created' : `${regionsCount} regions created`,
        regionsCount === 1 ? '1 क्षेत्र बनाया गया' : `${regionsCount} क्षेत्र बनाए गए`,
        regionsCount === 1 ? '১টি অঞ্চল তৈরি করা হয়েছে' : `${regionsCount}টি অঞ্চল তৈরি করা হয়েছে`
      ));
    }
    if (stockistsCount > 0) {
      parts.push(t(
        stockistsCount === 1 ? '1 stockist added' : `${stockistsCount} stockists added`,
        stockistsCount === 1 ? '1 स्टॉकिस्ट जोड़ा गया' : `${stockistsCount} स्टॉकिस्ट जोड़े गए`,
        stockistsCount === 1 ? '১টি স্টকিস্ট যুক্ত করা হয়েছে' : `${stockistsCount}টি স্টকিস্ট যুক্ত করা হয়েছে`
      ));
    }
    if (wholesalersCount > 0) {
      parts.push(t(
        wholesalersCount === 1 ? '1 wholesaler registered' : `${wholesalersCount} wholesalers registered`,
        wholesalersCount === 1 ? '1 थोक विक्रेता पंजीकृत' : `${wholesalersCount} थोक विक्रेता पंजीकृत`,
        wholesalersCount === 1 ? '১ জন পাইকারি বিক্রেতা নিবন্ধিত' : `${wholesalersCount} জন পাইকারি বিক্রেতা নিবন্ধিত`
      ));
    }
    if (customersCount > 0) {
      parts.push(t(
        customersCount === 1 ? '1 customer invited' : `${customersCount} customers invited`,
        customersCount === 1 ? '1 ग्राहक आमंत्रित' : `${customersCount} ग्राहक आमंत्रित`,
        customersCount === 1 ? '১ জন গ্রাহক আমন্ত্রিত' : `${customersCount} জন গ্রাহক আমন্ত্রিত`
      ));
    }

    if (parts.length === 0) {
      return t(
        'Administrator account created, platform initialized',
        'प्रशासक खाता बनाया गया, प्लेटफ़ॉर्म आरंभ किया गया',
        'অ্যাডমিনিস্ট্রেটর অ্যাকাউন্ট তৈরি করা হয়েছে, প্ল্যাটফর্ম শুরু করা হয়েছে'
      );
    }
    return parts.join(', ');
  };

  const handleCompleteAdminSetup = async () => {
    setIsCompletingSetup(true);
    setSetupCompleteError('');
    try {
      const authToken = (typeof localStorage !== 'undefined' ? localStorage.getItem('token') : '') || '';
      const res = await fetch(`${API_BASE}/admin/setup-complete`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(authToken ? { 'Authorization': `Bearer ${authToken}` } : {})
        },
        body: JSON.stringify({ admin_id: currentUser?.id, phone: currentUser?.phone })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setAdminSetupConfirmed(true);
        if (data.summary) {
          setAdminSetupSummary(data.summary);
        }
        showToast(t('Setup completed successfully!', 'सेटअप सफलतापूर्वक पूरा हुआ!', 'সেটআপ সফলভাবে সম্পন্ন হয়েছে!'), 'success');
      } else {
        const errMsg = data.error || data.message || 'Failed to complete setup';
        setSetupCompleteError(errMsg);
        showToast(errMsg, 'error');
      }
    } catch (err) {
      setSetupCompleteError('Network error during setup');
      showToast(t('Network error during setup', 'सेटअप के दौरान नेटवर्क त्रुटि', 'সেটআপের সময় নেটওয়ার্ক ত্রুটি'), 'error');
    } finally {
      setIsCompletingSetup(false);
    }
  };

  const fetchAnalytics = async () => {
    if (!currentUser?.id) {
      setAnalyticsError(true);
      return;
    }
    setAnalyticsLoading(true);
    setAnalyticsError(false);
    try {
      const res = await fetch(`${API_BASE}/admin/analytics`, {
        headers: { 'x-admin-id': currentUser.id }
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setAnalyticsData(data);
      } else {
        setAnalyticsError(true);
      }
      logApi('GET', '/admin/analytics', null, res.status, data);
    } catch (err) {
      console.error('Error fetching analytics:', err);
      setAnalyticsError(true);
    } finally {
      setAnalyticsLoading(false);
    }
  };

  const openPromoteLeadModal = (lead) => {
    setSelectedLeadToPromote(lead);
    setPromoteDisplayName(lead.name || lead.business_name || '');
    let serviceTypes = ['CABLE'];
    if (Array.isArray(lead.service_types) && lead.service_types.length > 0) {
      serviceTypes = lead.service_types;
    } else if (lead.service_type === 'BOTH') {
      serviceTypes = ['CABLE', 'BROADBAND'];
    } else if (lead.service_type === 'BROADBAND') {
      serviceTypes = ['BROADBAND'];
    } else if (Array.isArray(lead.service_type)) {
      serviceTypes = lead.service_type;
    } else if (lead.service_type) {
      serviceTypes = [lead.service_type];
    }
    setPromoteServiceTypes(serviceTypes);
    setPromoteRegionId(lead.region_id || '');
    setShowPromoteLeadModal(true);
  };

  const handleRejectLeadSubmit = async () => {
    if (!rejectLeadId) return;
    if (!rejectLeadReason || rejectLeadReason.trim().length < 5) {
      showToast(t('Rejection reason must be at least 5 characters', 'अस्वीकृति का कारण कम से कम 5 अक्षरों का होना चाहिए', 'বাতিলের কারণ কমপক্ষে ৫ অক্ষরের হতে হবে'), 'error');
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/admin/partner-leads/${rejectLeadId}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'REJECTED', reason: rejectLeadReason })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        showToast(t('Lead marked as Do Not Onboard (Rejected)', 'लीड को अस्वीकृत चिह्नित किया गया', 'লিডটি বাতিল হিসেবে চিহ্নিত হয়েছে'), 'success');
        setShowRejectLeadModal(false);
        setRejectLeadReason('');
        setRejectLeadId(null);
        fetchAdminPartners();
      } else {
        showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
      }
    } catch (err) {
      showToast(t('Error rejecting lead', 'लीड अस्वीकार करने में त्रुटि', 'লিড বাতিল করতে সমস্যা হয়েছে'), 'error');
    }
  };

  const handleReconsiderLead = async (leadId) => {
    try {
      const res = await fetch(`${API_BASE}/admin/partner-leads/${leadId}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'NEW', reason: 'Reconsidered' })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        showToast(t('Lead status returned to NEW', 'लीड स्थिति वापस नया की गई', 'লিডের অবস্থা আবার নতুন করা হয়েছে'), 'success');
        fetchAdminPartners();
      } else {
        showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
      }
    } catch (err) {
      showToast(t('Error reconsidering lead', 'लीड पुनः खोलने में त्रुटि', 'লিড পুনরায় চালু করতে সমস্যা হয়েছে'), 'error');
    }
  };

  const handlePromoteLeadSubmit = async () => {
    if (!selectedLeadToPromote) return;
    if (!currentUser?.id) {
      showToast(t('Admin session invalid', 'एडमिन सत्र अमान्य है', 'অ্যাডমিন সেশন অবৈধ'), 'error');
      return;
    }
    if (!promoteDisplayName.trim()) {
      showToast(t('Display name is required', 'प्रदर्शन नाम आवश्यक है', 'প্রদর্শিত নাম প্রয়োজন'), 'error');
      return;
    }
    if (!promoteServiceTypes || promoteServiceTypes.length === 0) {
      showToast(t('At least one service type is required', 'कम से कम एक सेवा प्रकार चुनना आवश्यक है', 'কমপক্ষে একটি পরিষেবার ধরন নির্বাচন করা প্রয়োজন'), 'error');
      return;
    }
    if (!promoteRegionId) {
      showToast(t('Choose a region', 'क्षेत्र चुनें', 'অঞ্চল নির্বাচন করুন'), 'error');
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/admin/partner-leads/${selectedLeadToPromote.id}/promote`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          admin_id: currentUser.id,
          display_name: promoteDisplayName,
          service_types: promoteServiceTypes,
          region_id: promoteRegionId
        })
      });
      const data = await res.json().catch(() => ({}));
      logApi('POST', `/admin/partner-leads/${selectedLeadToPromote.id}/promote`, { admin_id: currentUser.id, service_types: promoteServiceTypes }, res.status, data);
      if (res.ok) {
        const partnerPhone = data.user?.phone || data.partner?.contact_phone || selectedLeadToPromote.phone;
        showToast(t(`Lead promoted to partner successfully! Partner login phone: ${partnerPhone}`, `लीड सफलतापूर्वक पार्टनर बन गया! पार्टनर लॉगिन फ़ोन: ${partnerPhone}`, `লিড সফলভাবে পার্টনার হয়েছে! পার্টনার লগইন ফোন: ${partnerPhone}`), 'success');
        setShowPromoteLeadModal(false);
        fetchDbState();
        fetchAdminPartners();
      } else {
        showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
      }
    } catch (err) {
      showToast(t('Network error promoting lead', 'लीड को पार्टनर बनाने में नेटवर्क त्रुटि', 'লিড পার্টনার করতে নেটওয়ার্ক সমস্যা'), 'error');
    }
  };

  const handleApproveRedemption = async (id, notes) => {
    if (!currentUser?.id) {
      showToast(t('Admin session invalid', 'एडमिन सत्र अमान्य है', 'অ্যাডমিন সেশন অবৈধ'), 'error');
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/admin/redemption-approvals/${id}/approve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          admin_id: currentUser.id,
          notes
        })
      });
      const data = await res.json().catch(() => ({}));
      logApi('POST', `/admin/redemption-approvals/${id}/approve`, { admin_id: currentUser.id, notes }, res.status, data);
      if (res.ok) {
        showToast(t('Redemption approval approved successfully', 'रिडेम्पशन सफलतापूर्वक स्वीकृत हो गया', 'রিডেম্পশন সফলভাবে অনুমোদিত হয়েছে'));
        setShowApproveRedemptionModal(false);
        fetchRedemptionApprovals();
        fetchAnalytics();
      } else {
        showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
      }
    } catch (err) {
      showToast(t('Network error approving redemption', 'रिडेम्पशन स्वीकृत करने में नेटवर्क त्रुटि', 'রিডেম্পশন অনুমোদন করতে নেটওয়ার্ক সমস্যা'), 'error');
    }
  };

  const handleRejectRedemption = async (id, reason) => {
    if (!currentUser?.id) {
      showToast(t('Admin session invalid', 'एडमिन सत्र अमान्य है', 'অ্যাডমিন সেশন অবৈধ'), 'error');
      return;
    }
    if (!reason || reason.trim().length < 10) {
      showToast(t('Reason must be at least 10 characters long', 'कारण कम से कम 10 अक्षरों का होना चाहिए', 'কারণ কমপক্ষে ১০ অক্ষরের হতে হবে'), 'error');
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/admin/redemption-approvals/${id}/reject`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          admin_id: currentUser.id,
          reason: reason.trim()
        })
      });
      const data = await res.json().catch(() => ({}));
      logApi('POST', `/admin/redemption-approvals/${id}/reject`, { admin_id: currentUser.id, reason }, res.status, data);
      if (res.ok) {
        showToast(t(`Refund of ${data.points_deducted} ${plural(data.points_deducted, 'point', 'points')} appended to customer's ledger`, `ग्राहक के लेज़र में ${data.points_deducted} अंकों की वापसी जोड़ी गई`, `গ্রাহকের লেজারে ${data.points_deducted} পয়েন্ট ফেরত যোগ করা হয়েছে`));
        setShowRejectRedemptionModal(false);
        fetchRedemptionApprovals();
        fetchAnalytics();
      } else {
        showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
      }
    } catch (err) {
      showToast(t('Network error rejecting redemption', 'रिडेम्पशन अस्वीकार करने में नेटवर्क त्रुटि', 'রিডেম্পশন বাতিল করতে নেটওয়ার্ক সমস্যা'), 'error');
    }
  };

  const handleResolveDispute = async (id, outcome, notes) => {
    if (!currentUser?.id) {
      showToast(t('Admin session invalid', 'एडमिन सत्र अमान्य है', 'অ্যাডমিন সেশন অবৈধ'), 'error');
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/admin/redemption-approvals/${id}/resolve-dispute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          admin_id: currentUser.id,
          outcome,
          notes
        })
      });
      const data = await res.json().catch(() => ({}));
      logApi('POST', `/admin/redemption-approvals/${id}/resolve-dispute`, { admin_id: currentUser.id, outcome, notes }, res.status, data);
      if (res.ok) {
        showToast(outcome === 'fulfill' ? 'Dispute resolved: FULFILLED' : 'Dispute resolved: REJECTED (Points refunded)');
        setShowResolveDisputeModal(false);
        fetchRedemptionApprovals();
        fetchAnalytics();
      } else {
        showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
      }
    } catch (err) {
      showToast(t('Network error resolving dispute', 'विवाद सुलझाने में नेटवर्क त्रुटि', 'বিরোধ নিষ্পত্তি করতে নেটওয়ার্ক সমস্যা'), 'error');
    }
  };

  const handleSaveGlobalConfig = async () => {
    const reinvest = parseFloat(globalReinvestPct);
    const points = parseFloat(globalPointsPct);
    const cut = parseFloat(globalCutPct);
    if (isNaN(reinvest) || reinvest < 0 || reinvest > 100 ||
        isNaN(points) || points < 0 || points > 100 ||
        isNaN(cut) || cut < 0 || cut > 100) {
      showToast(t('Values must be valid numbers between 0 and 100', 'मान 0 से 100 के बीच सही संख्या होनी चाहिए', 'মান ০ থেকে ১০০-এর মধ্যে সঠিক সংখ্যা হতে হবে'), 'error');
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/admin/commission-config`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scope: 'GLOBAL',
          stockist_reinvest_pct: reinvest,
          points_from_pot_pct: points,
          partner_redemption_cut_pct: cut
        })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        showToast(t('Global commission config saved!', 'ग्लोबल कमीशन सेटिंग्स सहेजी गईं!', 'গ্লোবাল কমিশন সেটিংস সংরক্ষণ হয়েছে!'));
        setGlobalConfigDirty(false);
        fetchDbState();
      } else {
        showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
      }
    } catch (err) {
      showToast(t('Network error saving global config', 'ग्लोबल सेटिंग्स सहेजने में नेटवर्क त्रुटि', 'গ্লোবাল সেটিংস সংরক্ষণে নেটওয়ার্ক সমস্যা'), 'error');
    }
  };

  const handleSaveSupportSettings = async () => {
    setSavingSupportSettings(true);
    setSupportSettingsError('');
    setSupportSettingsSuccess('');
    try {
      const res = await fetch(`${API_BASE}/admin/support-settings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          support_phone: adminSupportPhone,
          support_whatsapp: adminSupportWhatsapp,
          support_email: adminSupportEmail,
          support_hours: adminSupportHours
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const errMsg = data.message || data.error || 'Failed to save support settings.';
        setSupportSettingsError(errMsg);
        showToast(errMsg, 'error');
        return;
      }
      const successMsg = t('Support settings saved successfully.', 'सहायता सेटिंग्स सफलतापूर्वक सहेजी गईं।', 'সহায়তা সেটিংস সফলভাবে সংরক্ষণ করা হয়েছে।');
      setSupportSettingsSuccess(successMsg);
      showToast(successMsg);
      setSupportSettingsDirty(false);
      fetchSystemConfig();
    } catch (err) {
      setSupportSettingsError('Network error saving support settings.');
      showToast(t('Network error saving support settings.', 'सहायता सेटिंग्स सहेजने में नेटवर्क त्रुटि।', 'সহায়তা সেটিংস সংরক্ষণে নেটওয়ার্ক সমস্যা।'), 'error');
    } finally {
      setSavingSupportSettings(false);
    }
  };

  const handleSaveStoreOverride = async () => {
    if (!overrideStockistId) {
      showToast(t('Select a stockist first', 'पहले एक दुकान चुनें', 'আগে একটি দোকান নির্বাচন করুন'), 'error');
      return;
    }
    const reinvest = parseFloat(overrideReinvestPct);
    const points = parseFloat(overridePointsPct);
    const cut = parseFloat(overrideCutPct);
    if (isNaN(reinvest) || reinvest < 0 || reinvest > 100 ||
        isNaN(points) || points < 0 || points > 100 ||
        isNaN(cut) || cut < 0 || cut > 100) {
      showToast(t('Values must be valid numbers between 0 and 100', 'मान 0 से 100 के बीच सही संख्या होनी चाहिए', 'মান ০ থেকে ১০০-এর মধ্যে সঠিক সংখ্যা হতে হবে'), 'error');
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/admin/commission-config`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scope: 'STORE',
          stockist_id: overrideStockistId,
          stockist_reinvest_pct: reinvest,
          points_from_pot_pct: points,
          partner_redemption_cut_pct: cut
        })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        showToast(t('Store commission override saved!', 'दुकान कमीशन ओवरराइड सहेजा गया!', 'দোকানের কমিশন ওভাররাইড সংরক্ষণ হয়েছে!'));
        setShowStoreOverrideModal(false);
        setOverrideStockistId('');
        fetchDbState();
      } else {
        showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
      }
    } catch (err) {
      showToast(t('Network error saving store override', 'दुकान ओवरराइड सहेजने में नेटवर्क त्रुटि', 'দোকানের ওভাররাইড সংরক্ষণে নেটওয়ার্ক সমস্যা'), 'error');
    }
  };

  const handleRemoveStoreOverride = (storeCfg) => {
    triggerConfirmModal(
      t('Remove Store Override?', 'स्टोर ओवरराइड हटाएं?', 'স্টোর ওভাররাইড মুছে ফেলবেন?'),
      t(`Are you sure you want to remove the commission override for ${storeCfg.name}? They will return to the global commission rules.`, `क्या आप निश्चित रूप से ${storeCfg.name} के लिए कमीशन ओवरराइड हटाना चाहते हैं? वे वैश्विक कमीशन नियमों पर वापस आ जाएंगे।`, `আপনি কি নিশ্চিত যে আপনি ${storeCfg.name} এর জন্য কমিশন ওভাররাইড মুছে ফেলতে চান? তারা গ্লোবাল কমিশন নিয়মে ফিরে আসবে।`),
      async () => {
        try {
          const res = await adminFetch(`/admin/commission-config/store/${storeCfg.stockist_id}`, { method: 'DELETE' });
          if (res.ok) {
            showToast(t('Store override removed!', 'दुकान ओवरराइड हटा दिया गया!', 'দোকানের ওভাররাইড সরানো হয়েছে!'));
            fetchDbState();
          } else {
            showToast(t('Failed to remove override', 'ओवरराइड हटाने में विफल', 'ওভাররাইড সরানো যায়নি'), 'error');
          }
        } catch (e) {
          showToast(t('Error removing override', 'ओवरराइड हटाने में त्रुटि', 'ওভাররাইড সরাতে সমস্যা হয়েছে'), 'error');
        }
      },
      true,
      t('Yes, remove', 'हाँ, हटाएं', 'হ্যাঁ, মুছে ফেলুন'),
      t('Cancel', 'रद्द करें', 'বাতিল করুন')
    );
  };

  // Sync DB Inspector tables directly
  

  const fetchAdminBillPhotos = async () => {
    try {
      let query = `${API_BASE}/admin/bill-photos?`;
      if (billPhotoFlagFilter !== 'ALL') query += `flag_status=${billPhotoFlagFilter}&`;
      if (billPhotoStockistFilter !== 'ALL') query += `stockist_id=${billPhotoStockistFilter}&`;
      if (billPhotoDateFrom) query += `date_from=${billPhotoDateFrom}&`;
      if (billPhotoDateTo) query += `date_to=${billPhotoDateTo}&`;

      const res = await fetch(query);
      if (res.ok) {
        const data = await res.json().catch(() => ({}));
        setAdminBillPhotos(data.data || []);
      }
    } catch (err) {
      console.error('Error fetching admin bill photos:', err);
    }
  };

  const syncInspectorTable = async () => {
    if (!currentUser || currentUser.role !== 'ADMIN') return;
    try {
      const ordersRes = await fetch(`${API_BASE}/orders`);
      const list = await ordersRes.json().catch(() => ({}));
      
      const ratesRes = await fetch(`${API_BASE}/admin/commission-rates`);
      const rates = await ratesRes.json().catch(() => ({}));

      const anomaliesRes = await fetch(`${API_BASE}/admin/anomalies`);
      const anomalies = await anomaliesRes.json().catch(() => ({}));

      const redRes = await fetch(`${API_BASE}/admin/redemptions`);
      const red = await redRes.json().catch(() => ({}));

      const prodRes = await fetch(`${API_BASE}/products?regionId=${selectedRegionId}`);
      const prods = await prodRes.json().catch(() => ({}));

      const venRes = await adminFetch('/admin/vendors');
      const vens = await venRes.json().catch(() => ({}));

      const scrRes = await fetch(`${API_BASE}/admin/stockist-commission-rates`);
      const scrs = await scrRes.json().catch(() => ({}));

      const pecRes = await fetch(`${API_BASE}/admin/points-earn-config`);
      const pecs = await pecRes.json().catch(() => ({}));

      const fbRes = await fetch(`${API_BASE}/admin/feedback`);
      const fbs = await fbRes.json().catch(() => ({}));

      const leadsRes = await fetch(`${API_BASE}/admin/partner-leads`);
      const leads = await leadsRes.json().catch(() => ({}));

      setDbState(prev => {
        const next = {
          ...(prev || {}),
          orders: asList(ordersRes, list, prev?.orders || []),
          commission_rates: asList(ratesRes, rates, prev?.commission_rates || []),
          anomaly_logs: asList(anomaliesRes, anomalies, prev?.anomaly_logs || []),
          points_ledger: asList(redRes, red, prev?.points_ledger || []),
          products: asList(prodRes, prods, prev?.products || []),
          vendors: asList(venRes, vens, prev?.vendors || []),
          stockist_commission_rates: asList(scrRes, scrs, prev?.stockist_commission_rates || []),
          points_earn_config: asList(pecRes, pecs, prev?.points_earn_config || []),
          feedback_reports: asList(fbRes, fbs, prev?.feedback_reports || []),
          partner_leads: asList(leadsRes, leads, prev?.partner_leads || [])
        };
        if (JSON.stringify(prev) === JSON.stringify(next)) return prev;
        return next;
      });
    } catch (err) {
      console.log('Error syncing inspector:', err);
    }
  };

  useEffect(() => {
    fetchDbState();
    const interval = setInterval(fetchDbState, 8000);
    return () => clearInterval(interval);
  }, [selectedRegionId]);

  // Partner Session Hydration on Mount & Reset Query Token Parse
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('payment') === 'success') {
      showToast(t('Payment successful! Order placed.', 'भुगतान सफल! ऑर्डर दिया गया।', 'পেমেন্ট সফল! অর্ডার দেওয়া হয়েছে।'), 'success');
      loadCustomerData();
      window.history.replaceState({}, document.title, window.location.pathname);
    } else if (urlParams.get('payment') === 'failed') {
      showToast(t('Payment was not completed.', 'भुगतान पूरा नहीं हुआ।', 'পেমেন্ট সম্পন্ন হয়নি।'), 'error');
      loadCustomerData();
      window.history.replaceState({}, document.title, window.location.pathname);
    }
    const resetToken = urlParams.get('partner_reset');
    if (resetToken) {
      setPartnerResetToken(resetToken);
      setShowPartnerLogin(true);
    }

    const savedPartnerToken = localStorage.getItem('beniffy_partner_session') || localStorage.getItem('fastnet_partner_session');
    if (savedPartnerToken) {
      fetch(`${API_BASE}/partner/auth/session`, {
        headers: { Authorization: `Bearer ${savedPartnerToken}` }
      })
      .then(res => {
        if (res.ok) return res.json();
        throw new Error('Unauthorized');
      })
      .then(data => {
        if (data.user && data.partner) {
          persistSession(data.user, data.token);
          setPartnerData(data.partner);
          setActiveRole('partner');
          setPartnerSessionToken(savedPartnerToken);
          loadPartnerAppData(savedPartnerToken);
        } else {
          localStorage.removeItem('beniffy_partner_session');
          localStorage.removeItem('fastnet_partner_session');
        }
      })
      .catch(() => {
        localStorage.removeItem('beniffy_partner_session');
        localStorage.removeItem('fastnet_partner_session');
      });
    }
  }, []);

  // Handle active role triggers
  useEffect(() => {
    let isMounted = true;
    fetch(`${API_BASE}/health`)
      .then(res => res.json())
      .then(data => {
        if (isMounted && data) {
          const allowed = Boolean(data.dev_tools_enabled);
          setDevToolsEnabled(allowed);
          if (!allowed) setShowDevSettings(false);
        }
      })
      .catch(() => {});
    return () => { isMounted = false; };
  }, []);

  useEffect(() => {
    if ((!devToolsEnabled || !showDevSettings) && activeRole === 'db') {
      setActiveRole('marketing');
      return;
    }
    if (!devToolsEnabled && adminTab === 'devtools') {
      setAdminTab('home');
      return;
    }
    if (currentUser && currentUser.role === 'CUSTOMER') {
      loadCustomerData();
    } else if (currentUser && currentUser.role === 'STOCKIST') {
      loadStockistData();
    } else if (currentUser && currentUser.role === 'PARTNER_ADMIN') {
      loadPartnerAppData();
    }
    if (activeRole === 'admin' && currentUser?.role === 'ADMIN') {
      fetchAnalytics();
      fetchAdminRegions();
      fetchAdminPayouts();
      fetchAdminPayoutChanges();
      fetchDbState();
    }
    if (devToolsEnabled && showDevSettings) {
      syncInspectorTable();
    }
  }, [currentUser, activeRole, showDevSettings, devToolsEnabled]);

  // Partner Notifications Polling (every 30s & on tab switch)
  useEffect(() => {
    if (currentUser?.role !== 'PARTNER_ADMIN' && activeRole !== 'partner') return;
    fetchPartnerNotifications();
    const interval = setInterval(() => {
      fetchPartnerNotifications();
    }, 30000);
    return () => clearInterval(interval);
  }, [currentUser, activeRole, partnerAppTab]);

  // Live order status polling for customer (§A1)
  useEffect(() => {
    if (activeRole !== 'customer' || !currentUser || currentUser.role !== 'CUSTOMER') {
      return;
    }
    const pollInterval = setInterval(async () => {
      try {
        const oRes = await fetch(`${API_BASE}/orders?customerId=${currentUser.id}`);
        if (oRes.ok) {
          const oData = toUiOrders(await oRes.json().catch(() => []));
          if (!Array.isArray(oData)) return;
          setCustomerOrders(prev => {
            // Compare and Toast on changes
            oData.forEach(newO => {
              const oldO = prev.find(o => o.id === newO.id);
              if (oldO && oldO.status !== newO.status) {
                showToast(t(`Order #${newO.id.substring(2).toUpperCase()} status updated to ${formatOrderStatusDisplay(newO.status, newO.fulfillment_type)}!`, `ऑर्डर #${newO.id.substring(2).toUpperCase()} की स्थिति अब ${formatOrderStatusDisplay(newO.status, newO.fulfillment_type)} है!`, `অর্ডার #${newO.id.substring(2).toUpperCase()}-এর অবস্থা এখন ${formatOrderStatusDisplay(newO.status, newO.fulfillment_type)}!`), 'info');
              }
            });
            return oData;
          });
        }
      } catch (err) {
        console.error('Error polling customer orders:', err);
      }
    }, 6000);
    return () => clearInterval(pollInterval);
  }, [currentUser, activeRole]);

  // ----------------------------------------------------
  // AUTH LOGIC
  // ----------------------------------------------------


  const verifyCaptchaAndGetToken = async () => {
    let token = 'dummy_token_for_test_env';
    const grecaptcha = await loadRecaptcha();
    if (grecaptcha) {
      try {
        token = await grecaptcha.execute(RECAPTCHA_SITE_KEY, {action: 'login'});
      } catch (e) {
        console.warn('reCAPTCHA execute failed', e);
      }
    }
    
    try {
      const res = await fetch(`${API_BASE}/auth/verify-captcha`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ captchaToken: token })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        return { success: true };
      }
      return { success: false, message: data.message || 'CAPTCHA verification failed' };
    } catch (err) {
      return { success: false, message: 'Network error verifying CAPTCHA' };
    }
  };

  // Login value -> sign-up fields, read once: an email goes to regEmail (shown first, phone asked below);
  // a valid 10-digit phone goes to regPhone (shown first, email asked below). An email never reaches regPhone.
  const openSignupFromLogin = (role) => {
    setOtpSent(false);
    setLoginOtp('');
    setRegPhoneError('');
    setSignupShowMissing(false);
    const raw = (loginPhone || '').trim();
    if (raw.includes('@')) {
      setSignupIdentifierType('email');
      setRegEmail(raw.toLowerCase());
      setRegPhone('');
    } else {
      const norm = normalizeFrontendPhone(raw);
      setSignupIdentifierType('phone');
      setRegPhone(/^\d{10}$/.test(norm) ? norm : '');
      setRegEmail('');
    }
    setShowCustomerSignup(role === 'customer');
    setShowStockistSignup(role === 'stockist');
  };
  const handleOpenCustomerSignup = () => openSignupFromLogin('customer');
  const handleOpenStockistSignup = () => openSignupFromLogin('stockist');

  const handleSendOtp = async (preferredChannel) => {
    if (!loginPhone) {
      const err = t('Enter a valid 10-digit mobile number', 'मान्य 10-अंकीय मोबाइल नंबर दर्ज करें', 'সঠিক ১০ অঙ্কের মোবাইল নম্বর লিখুন');
      setLoginErrorMessage(err);
      showToast(err, 'error');
      return;
    }
    const isAllDigits = /^\d+$/.test(loginPhone);
    if (preferredChannel !== 'email') {
      if (isAllDigits) {
        if (loginPhone.length !== 10 || !/^[6-9]/.test(loginPhone)) {
          const err = t('Enter a valid 10-digit mobile number', 'मान्य 10-अंकीय मोबाइल नंबर दर्ज करें', 'সঠিক ১০ অঙ্কের মোবাইল নম্বর লিখুন');
          setLoginErrorMessage(err);
          showToast(err, 'error');
          return;
        }
      } else {
        const looksLikeEmail = /[a-z@]/i.test(loginPhone);
        const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(loginPhone);
        if (looksLikeEmail && !isEmail) {
          const err = t('Enter a valid email address', 'मान्य ईमेल पता दर्ज करें', 'সঠিক ইমেল ঠিকানা লিখুন');
          setLoginErrorMessage(err);
          showToast(err, 'error');
          return;
        }
        if (!isEmail) {
          const err = t('Enter a valid 10-digit mobile number', 'मान्य 10-अंकीय मोबाइल नंबर दर्ज करें', 'সঠিক ১০ অঙ্কের মোবাইল নম্বর লিখুন');
          setLoginErrorMessage(err);
          showToast(err, 'error');
          return;
        }
      }
    }
    try {
      const channel = preferredChannel || (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(loginPhone) ? 'email' : 'sms');
      const res = await fetch(`${API_BASE}/auth/send-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: loginPhone, channel, lang })
      });
      const data = await res.json().catch(() => ({}));
      logApi('POST', '/auth/send-otp', { phone: loginPhone, channel }, res.status, data);
      if (res.ok) {
        setOtpSent(true);
        setOtpDeliveryInfo({
          channel: data.channel || channel,
          destination: data.destination || loginPhone,
          has_email: Boolean(data.has_email)
        });
        setLoginErrorMessage('');
        const dest = data.destination || loginPhone;
        const msg = demoOtpMode
          ? t('OTP sent successfully! Enter 123456', 'OTP सफलतापूर्वक भेजा गया! 123456 दर्ज करें', 'OTP সফলভাবে পাঠানো হয়েছে! 123456 লিখুন')
          : (data.channel === 'email'
              ? t('OTP sent by email to ' + dest, `ईमेल ${dest} पर OTP भेजा गया`, `ইমেল ${dest} এ OTP পাঠানো হয়েছে`)
              : t('OTP sent via SMS to ' + dest, `${dest} पर OTP भेजा गया`, `${dest} নম্বরে OTP পাঠানো হয়েছে`));
        showToast(msg);
      } else {
        setOtpSent(false);
        const errText = data.message || data.error || 'Failed to send OTP';
        setLoginErrorMessage(errText);
        showToast(errText, 'error');
      }
    } catch (err) {
      showToast(t('Backend connection error', 'सर्वर से कनेक्शन में त्रुटि', 'সার্ভারের সাথে সংযোগে সমস্যা হয়েছে'), 'error');
    }
  };

  const handleVerifyOtp = async () => {
    if (!loginOtp || loginOtp.length !== 6 || !/^\d{6}$/.test(loginOtp)) {
      showToast(t('Enter a valid 6-digit OTP', 'मान्य 6-अंकीय ओटीपी दर्ज करें', 'সঠিক ৬ অঙ্কের ওটিপি লিখুন'), 'error');
      return;
    }
    try {
      const expected_role = activeRole === 'customer' ? 'CUSTOMER' : activeRole === 'stockist' ? 'STOCKIST' : activeRole === 'admin' ? 'ADMIN' : undefined;
      const payload = { phone: loginPhone, otp: loginOtp, expected_role };
      const res = await fetch(`${API_BASE}/auth/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json().catch(() => ({}));
      logApi('POST', '/auth/verify-otp', payload, res.status, data);

      if (res.ok) {
        if (data.requires_registration) {
          showToast(t('Verification successful. Please register.', 'सत्यापन सफल रहा। कृपया पंजीकरण करें।', 'যাচাই সফল হয়েছে। দয়া করে নিবন্ধন করুন।'));
        } else {
          persistSession(data.user, data.token);
          setSelectedRegionId(data.user.region_id);
          showToast(t(`Welcome back, ${data.user.name}!`, `फिर से स्वागत है, ${data.user.name}!`, `আবার স্বাগতম, ${data.user.name}!`));
          setOtpSent(false);
          setLoginPhone('');
          setLoginOtp('');
        }
      } else {
        const errText = data.error || data.message || '';
        const isNoAccount = res.status === 404 ||
          errText === 'No account found' ||
          (activeRole === 'admin' && (res.status === 403 || errText.includes('not registered as an administrator') || errText.includes('No admin account')));

        if (isNoAccount) {
          if (activeRole === 'stockist') {
            showToast(
              t('No shop is registered with this number. New here? Register your shop.', 'इस नंबर से कोई दुकान पंजीकृत नहीं है। नए हैं? अपनी दुकान पंजीकृत करें।', 'এই নম্বরে কোনো দোকান নিবন্ধিত নেই। নতুন? আপনার দোকান নিবন্ধন করুন।'),
              'error',
              {
                label: t('Open a' + ' Shop', 'दुकान खोलें', 'দোকান খুলুন'),
                onClick: handleOpenStockistSignup
              }
            );
          } else if (activeRole === 'customer') {
            showToast(
              t('No account with this number. New here? Create one in a minute.', 'इस नंबर से कोई खाता नहीं है। नए हैं? एक मिनट में खाता बनाएं।', 'এই নম্বরে কোনো অ্যাকাউন্ট নেই। নতুন? এক মিনিটে অ্যাকাউন্ট খুলুন।'),
              'error',
              {
                label: t('Sign Up', 'साइन अप करें', 'সাইন আপ করুন'),
                onClick: handleOpenCustomerSignup
              }
            );
          } else if (activeRole === 'admin') {
            showToast(
              t('No admin account with this number.', 'इस नंबर से कोई एडमिन खाता नहीं है।', 'এই নম্বরে কোনো অ্যাডমিন অ্যাকাউন্ট নেই।'),
              'error'
            );
          } else {
            showToast(errText || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
          }
        } else {
          showToast(errText || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
        }
      }
    } catch (err) {
      showToast(t('Authentication service error', 'लॉगिन सेवा में त्रुटि', 'লগইন পরিষেবায় সমস্যা হয়েছে'), 'error');
    }
  };

  const handleRegister = async () => {
    if (!regName) {
      showToast(t('Name is required', 'नाम आवश्यक है', 'নাম প্রয়োজন'), 'error');
      return;
    }
    try {
      let res, data;
      if (regIsStockist) {
        if (!regKycNumber || !regAddress) {
          showToast(t('KYC details and Address are required', 'KYC विवरण और पता आवश्यक है', 'KYC বিবরণ ও ঠিকানা প্রয়োজন'), 'error');
          return;
        }
        const payload = {
          phone: loginPhone,
          name: regName,
          regionId: regRegion,
          idType: regKycType,
          idNumber: regKycNumber,
          address: regAddress
        };
        res = await fetch(`${API_BASE}/auth/register-stockist`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        data = await res.json().catch(() => ({}));
        logApi('POST', '/auth/register-stockist', payload, res.status, data);
      } else {
        const payload = {
          phone: loginPhone,
          otp: '123456',
          name: regName,
          regionId: regRegion
        };
        res = await fetch(`${API_BASE}/auth/verify-otp`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        data = await res.json().catch(() => ({}));
        logApi('POST', '/auth/verify-otp (Register)', payload, res.status, data);
      }

      if (res.ok) {
        if (regIsStockist) {
          showToast(t('KYC submitted! Awaiting Admin Approval.', 'KYC जमा हो गया! एडमिन की मंज़ूरी की प्रतीक्षा है।', 'KYC জমা হয়েছে! অ্যাডমিনের অনুমোদনের অপেক্ষায় আছে।'), 'warning');
          // Clear states
          setOtpSent(false);
          setRegName('');
          setRegKycNumber('');
          setRegAddress('');
        } else {
          persistSession(data.user, data.token);
          setSelectedRegionId(data.user.region_id);
          showToast(t(`Account created for ${data.user.name}!`, `${data.user.name} के लिए खाता बन गया!`, `${data.user.name}-এর অ্যাকাউন্ট তৈরি হয়েছে!`));
          setOtpSent(false);
          setRegName('');
        }
      } else {
        showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
      }
    } catch (err) {
      showToast(t('Registration error', 'पंजीकरण में त्रुटि', 'নিবন্ধনে সমস্যা হয়েছে'), 'error');
    }
  };

  const rawHandleLogout = () => {
    clearSession();
    setCustomerStockists([]);
    setSelectedStockist(null);
    setPreviousStockistId(null);
    setCustomerProducts([]);
    setCustomerCarts({});
    setStockistProfile(null);
    setSettingsDraft(null);
    setSettingsErrors({});
    setStockistOrders([]);
    showToast(t('Logged out successfully.', 'सफलतापूर्वक लॉग आउट हो गए।', 'সফলভাবে লগ আউট হয়েছেন।'));
  };

  const handleLogout = () => {
    if (activeRole === 'stockist' && stockistActiveTab === 'settings' && isSettingsDirty) {
      stockistLeaveGuard.confirmLeave(() => rawHandleLogout());
      return;
    }
    if (activeRole === 'customer' && customerAppTab === 'profile' && isCustomerDirty) {
      customerLeaveGuard.confirmLeave(() => rawHandleLogout());
      return;
    }
    rawHandleLogout();
  };

  const handleDiscardSettings = () => {
    setSettingsDraft(stockistProfile ? { ...stockistProfile } : null);
    setSettingsErrors({});
    setClosedUntilDraft(null);
    setShowCustomDate(false);
    setClosedUntilPreset(null);
  };

  const handleSaveSettings = async () => {
    const draft = settingsDraft || stockistProfile || {};
    const tUpi = (draft.payout_upi_id || '').trim();
    const tAccount = (draft.payout_bank_account || '').trim();
    const tIfsc = (draft.payout_ifsc || '').trim().toUpperCase();
    const tPhone = (draft.contact_phone || '').trim();

    const errors = {};
    if (tPhone && (tPhone.length !== 10 || !/^[6-9]\d{9}$/.test(tPhone))) {
      errors.contact_phone = t('Enter a valid 10-digit mobile number', 'मान्य 10-अंकीय मोबाइल नंबर दर्ज करें', 'সঠিক ১০ অঙ্কের মোবাইল নম্বর লিখুন');
    }
    if (tUpi && !/^[a-z0-9.\-_]{2,}@[a-z]{2,}$/i.test(tUpi)) {
      errors.payout_upi_id = t("Enter a valid UPI ID like name@bank.", "name@bank की तरह एक मान्य UPI ID दर्ज करें।", "name@bank এর মত একটি বৈধ UPI ID লিখুন।");
    }
    if (tIfsc && !/^[A-Z]{4}0[A-Z0-9]{6}$/.test(tIfsc)) {
      errors.payout_ifsc = t("IFSC must be 11 characters, like SBIN0000300.", "IFSC 11 वर्णों का होना चाहिए, जैसे SBIN0000300।", "IFSC অবশ্যই 11 অক্ষরের হতে হবে, যেমন SBIN0000300।");
    }
    if (tAccount && !/^\d{9,18}$/.test(tAccount)) {
      errors.payout_bank_account = t("Bank account number must be 9 to 18 digits.", "बैंक खाता संख्या 9 से 18 अंकों की होनी चाहिए।", "ব্যাঙ্ক অ্যাকাউন্ট নম্বর 9 থেকে 18 অঙ্কের হতে হবে।");
    }

    if (Object.keys(errors).length > 0) {
      setSettingsErrors(errors);
      const firstKey = Object.keys(errors)[0];
      showToast(errors[firstKey], 'error');
      setTimeout(() => {
        const el = document.getElementById(`settings-field-${firstKey}`);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          el.focus?.();
        }
      }, 50);
      return false;
    }

    setSavingSettings(true);
    try {
      const res = await fetch(`${API_BASE}/stockist/profile`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', 'X-User-Id': currentUser.id },
        body: JSON.stringify({
          manual_closed: stockistProfile.manual_closed,
          closed_reason: stockistProfile.closed_reason,
          closed_until: draft.closed_until,
          opening_time: draft.opening_time || '09:00',
          closing_time: draft.closing_time || '17:00',
          prep_eta_minutes: draft.prep_eta_minutes || 15,
          delivery_radius_km: draft.delivery_radius_km || 5.0,
          payout_upi_id: draft.payout_upi_id,
          payout_bank_account: draft.payout_bank_account,
          payout_ifsc: draft.payout_ifsc,
          payout_account_name: draft.payout_account_name,
          contact_phone: draft.contact_phone
        })
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        showToast(err.error || t('Failed to save settings', 'सेटिंग्स सहेजने में विफल', 'সেটিংস সংরক্ষণ করতে ব্যর্থ'), 'error');
        return false;
      } else {
        const data = await res.json();
        setStockistProfile(data.stockist);
        setSettingsDraft({ ...data.stockist });
        setSettingsErrors({});
        showToast(t('Settings saved', 'सेटिंग्स सहेजी गईं', 'সেটিংস সংরক্ষিত হয়েছে'), 'success');
        return true;
      }
    } catch(e) {
      showToast(t('Network error', 'नेटवर्क त्रुटि', 'নেটওয়ার্ক সমস্যা'), 'error');
      return false;
    } finally {
      setSavingSettings(false);
    }
  };

  const stockistLeaveGuard = useLeaveGuard(isSettingsDirty, handleSaveSettings, handleDiscardSettings);

  const handleStockistTabClick = (tab, cb) => {
    if (stockistActiveTab === 'settings' && isSettingsDirty && tab !== 'settings') {
      stockistLeaveGuard.confirmLeave(() => {
        setStockistActiveTab(tab);
        if (cb) cb();
      });
      return;
    }
    setStockistActiveTab(tab);
    if (cb) cb();
  };

  // ----------------------------------------------------
  // CUSTOMER APP LOGIC
  // ----------------------------------------------------

  const loadCustomerData = async () => {
    if (!currentUser) return;
    try {
      // 1. Load stockists in customer region
      const sRes = await fetch(`${API_BASE}/stockists?regionId=${currentUser.region_id}`);
      const sData = await sRes.json().catch(() => ({}));
      if (sRes.ok && Array.isArray(sData)) setCustomerStockists(sData);

      // 2. Load points balance
      const bRes = await fetch(`${API_BASE}/ledger/balance/${currentUser.id}`);
      const bData = await bRes.json().catch(() => ({}));
      if (bRes.ok) {
        setCustomerBalance(bData.balance || 0);
        setCustomerHeldBalance(bData.held_balance || 0);
      }

      // 3. Load ledger history
      const lRes = await fetch(`${API_BASE}/ledger/history/${currentUser.id}`);
      const lData = await lRes.json().catch(() => ({}));
      if (lRes.ok && Array.isArray(lData)) setCustomerLedger(lData);

      // 4. Load order history
      const oRes = await fetch(`${API_BASE}/orders?customerId=${currentUser.id}`);
      const oData = await oRes.json().catch(() => ({}));
      if (oRes.ok && Array.isArray(oData)) setCustomerOrders(oData);
    } catch (err) {
      console.error('Error loading customer data:', err);
    }
  };

  useEffect(() => {
    if (selectedStockist) {
      loadStockistProducts();
    }
  }, [selectedStockist]);

  const loadStockistProducts = async () => {
    if (!selectedStockist) return;
    try {
      const res = await fetch(`${API_BASE}/products?regionId=${currentUser.region_id}&stockistId=${selectedStockist.id}&customer=true`);
      const data = await res.json().catch(() => ({}));
      const prods = Array.isArray(data) ? data : [];
      setCustomerProducts(prods);

      setCustomerCarts(prev => {
        const sid = selectedStockist.id;
        const cart = prev[sid];
        if (!cart) return prev;
        const originalLen = cart.items.length;
        const availableItems = cart.items.filter(item => prods.some(p => p.id === item.product.id && p.is_sellable !== false));
        if (availableItems.length !== originalLen) {
          showToast(t('Some items are no longer available and were removed from your cart.', 'कुछ आइटम अब उपलब्ध नहीं हैं और आपके कार्ट से हटा दिए गए हैं।', 'কিছু আইটেম আর উপলব্ধ নেই এবং আপনার কার্ট থেকে মুছে ফেলা হয়েছে।'));
          if (availableItems.length === 0) {
            const next = { ...prev };
            delete next[sid];
            return next;
          }
          return { ...prev, [sid]: { ...cart, items: availableItems } };
        }
        return prev;
      });
    } catch (err) {
      console.error('Error loading products:', err);
    }
  };

  // getPointsRate removed, calculation moved to server

  const addToCart = (product) => {
    if (!selectedStockist) return;
    const sid = selectedStockist.id;
    setCustomerCarts(prev => {
      const cart = prev[sid] || { stockistId: sid, stockistName: selectedStockist.name, items: [], createdAt: Date.now() };
      const existing = cart.items.find(i => i.product.id === product.id);
      const items = existing
        ? cart.items.map(i => i.product.id === product.id ? { ...i, quantity: i.quantity + 1 } : i)
        : [...cart.items, { product, quantity: 1, stockistId: sid, stockistName: selectedStockist.name }];
      const next = { ...prev, [sid]: { ...cart, items } };
      return enforceCartLimit(next, sid);
    });
    showToast(t(`Added ${product.name} to cart`, `${product.name} कार्ट में जोड़ा गया`, `${product.name} কার্টে যোগ করা হয়েছে`));
  };

  const updateCartQty = (productId, stockistId, change) => {
    setCustomerCarts(prev => {
      const cart = prev[stockistId];
      if (!cart) return prev;
      
      const nextItems = cart.items.map(item => {
        if (item.product.id === productId) {
          const newQty = item.quantity + change;
          return newQty > 0 ? { ...item, quantity: newQty } : null;
        }
        return item;
      }).filter(Boolean);

      if (nextItems.length === 0) {
        setTimeout(() => setCustomerAppTab(current => current === 'cart' ? 'store' : current), 0);
        const next = { ...prev };
        delete next[stockistId];
        return next;
      }
      return { ...prev, [stockistId]: { ...cart, items: nextItems } };
    });
  };

  // Calculated checkout metrics
  const cartGroups = {};
  currentCart.forEach(item => {
    if (!cartGroups[item.stockistId]) cartGroups[item.stockistId] = [];
    cartGroups[item.stockistId].push(item);
  });
  
  const cartSubtotal = currentCart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
    let calculatedDeliveryFee = 0.00;
  if (cartFulfillment === 'DELIVERY') {
    const stockistId = currentCart.length > 0 ? currentCart[0].stockistId : null;
    const stockist = stockistId ? customerStockists.find(s => s.id === stockistId) : null;
    const region = stockist ? regions.find(r => r.id === stockist.region_id) : null;
    calculatedDeliveryFee = region && region.delivery_fee !== undefined && region.delivery_fee !== null ? parseFloat(region.delivery_fee) : 0.00;
    if (region && (region.delivery_fee === undefined || region.delivery_fee === null)) {
      calculatedDeliveryFee = 0; // Handled by button disable logic, just safe fallback
    }
  }
  const cartDeliveryFee = calculatedDeliveryFee;
  
  let appliedCoupon = null;
  let couponDiscount = 0;
  if (appliedCouponId && availableRewards?.generic) {
    appliedCoupon = availableRewards.generic.find(g => g.id === appliedCouponId);
    if (appliedCoupon) {
      couponDiscount = Math.min(parseFloat(appliedCoupon.value_rupees), cartSubtotal);
      couponDiscount = Math.round(couponDiscount * 100) / 100;
    }
  }
  
  const cartTotal = cartSubtotal + cartDeliveryFee - couponDiscount;
  const estimatedEarnPoints = Math.round(
    currentCart.reduce((sum, item) => {
      const itemPts = item.product.estimated_points || 0;
      return sum + (itemPts * item.quantity);
    }, 0) * 100
  ) / 100;

  const handleCheckout = async () => {
    if (currentCart.length === 0) return;

    // Group items by stockistId
    const groups = {};
    currentCart.forEach(item => {
      if (!groups[item.stockistId]) {
        groups[item.stockistId] = [];
      }
      groups[item.stockistId].push(item);
    });

    // §E13: pickup orders require slot per store
    if (cartFulfillment === 'PICKUP') {
      const missingSlot = Object.keys(groups).find(sid => !cartPickupSlots[sid]);
      if (missingSlot) {
        setSlotError(true);
        showToast(t('Please select a pickup time slot before placing order', 'कृपया ऑर्डर देने से पहले पिकअप समय स्लॉट चुनें', 'অর্ডার দেওয়ার আগে পিকআপ সময় স্লট নির্বাচন করুন'), 'error');
        return;
      }
    }
    setSlotError(false);

    if (cartFulfillment === 'DELIVERY' || cartFulfillment === 'HOME_DELIVERY') {
      const activeAddress = (deliveryAddress !== undefined && deliveryAddress !== '' ? deliveryAddress : (profileAddress || currentUser?.address || '')).trim();
      if (!activeAddress || activeAddress.length < 5) {
        showToast(t('Please enter a valid delivery address (minimum 5 characters)', 'कृपया एक मान्य डिलीवरी पता दर्ज करें (कम से कम 5 अक्षर)', 'অনুগ্রহ করে একটি বৈধ ডেলিভারি ঠিকানা লিখুন (কমপক্ষে ৫টি অক্ষর)'), 'error');
        return;
      }
    }

    try {
      // New multi-store format with slots
      const stores = Object.keys(groups).map(stockistId => ({
        stockistId,
        items: groups[stockistId].map(item => ({
          productId: item.product.id,
          quantity: item.quantity
        })),
        pickupSlot: cartFulfillment === 'PICKUP' ? cartPickupSlots[stockistId] : null
      }));

      const payload = {
        customerId: currentUser.id,
        stores,
        fulfillmentType: cartFulfillment,
        deliveryAddress: (deliveryAddress !== undefined && deliveryAddress !== '' ? deliveryAddress : (profileAddress || currentUser?.address || '')).trim(),
        paymentMethod: checkoutPaymentMethod === 'ONLINE' ? 'ONLINE' : 'PAY_AT_HANDOVER',
        coupon_reward_id: appliedCouponId || undefined
      };

      const res = await fetch(`${API_BASE}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json().catch(() => ({}));
      logApi('POST', '/orders', payload, res.status, data);

      if (res.ok) {
        if (data.checkout_url) {
          setCustomerCarts(prev => {
            const next = { ...prev };
            if (selectedStockist?.id) delete next[selectedStockist.id];
            return next;
          });
          setCartPickupSlots({});
          setAppliedCouponId(null);
          window.location.href = data.checkout_url;
          return;
        }
        const ordersPlaced = data.orders || [data.order];
        const totalPoints = data.totalPointsCredited || 0;
        setCheckoutResult({
          success: true,
          orders: ordersPlaced,
          totalPointsCredited: totalPoints
        });
        setCustomerCarts(prev => {
          const next = { ...prev };
          if (selectedStockist?.id) delete next[selectedStockist.id];
          return next;
        });
        setCartPickupSlots({});
        setAppliedCouponId(null);
        loadCustomerData();
        const msg = cartFulfillment === 'PICKUP'
          ? t('Order placed! Payment held securely until pickup.', 'ऑर्डर दिया! पिकअप तक भुगतान सुरक्षित।', 'অর্ডার দেওয়া হয়েছে! পিকআপ পর্যন্ত পেমেন্ট নিরাপদ।')
          : t('Order placed! Cash on delivery.', 'ऑर्डर दिया! कैश ऑन डिलीवरी।', 'অর্ডার দেওয়া হয়েছে! ক্যাশ অন ডেলিভারি।');
        showToast(msg);

      } else {
        showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
      }
    } catch (err) {
      showToast(t('Checkout service error', 'चेकआउट सेवा में त्रुटि', 'চেকআউট পরিষেবায় সমস্যা হয়েছে'), 'error');
    }
  };

  // §F16: Cancel order (only within cancel window)
  const handleCancelOrder = async (orderId) => {
    try {
      const res = await fetch(`${API_BASE}/orders/${orderId}/cancel`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        showToast(t('Order cancelled. Refund initiated (minus platform fee).', 'ऑर्डर रद्द। रिफंड शुरू (प्लेटफ़ॉर्म फीस घटाकर)।', 'অর্ডার বাতিল। ফেরত শুরু (প্ল্যাটফর্ম ফি বাদে)।'), 'success');
        loadCustomerData();
        if (checkoutResult) {
          setCheckoutResult(prev => ({ ...prev, orders: prev.orders.map(o => o.id === orderId ? { ...o, status: 'CANCELLED' } : o) }));
        }
      } else {
        showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
      }
    } catch (err) {
      showToast(t('Cancel request error', 'ऑर्डर रद्द करने में त्रुटि', 'অর্ডার বাতিল করতে সমস্যা হয়েছে'), 'error');
    }
  };

  // §F19-20: No-show action
  const handleNoShowAction = async (orderId, action, slot = null) => {
    try {
      const body = { action };
      if (action === 'RESCHEDULE' && slot) body.newSlot = slot;
      const res = await fetch(`${API_BASE}/orders/${orderId}/noshw-action`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        showToast(action === 'RESCHEDULE'
          ? t('Slot rescheduled! One reschedule used.', 'स्लॉट पुनः निर्धारित!', 'স্লট পুনর্নির্ধারিত হয়েছে!')
          : t('Cancelled with refund. No-show recorded.', 'रिफंड के साथ रद्द।', 'রিফান্ডসহ বাতিল।'), action === 'RESCHEDULE' ? 'success' : 'warning');
        setNoShowAlert(null);
        setRescheduleSlot('');
        loadCustomerData();
      } else {
        showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
      }
    } catch (err) {
      showToast(t('No-show action error', 'नो-शो कार्रवाई में त्रुटि', 'নো-শো পদক্ষেপে সমস্যা হয়েছে'), 'error');
    }
  };

  // §H: One-way delivery switch confirmed
  const handleSwitchToDeliveryConfirmed = async (orderId) => {
    try {
      const res = await fetch(`${API_BASE}/orders/${orderId}/fulfillment`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fulfillmentType: 'DELIVERY' })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        showToast(t('Switched to delivery! Cannot return to pickup.', 'डिलिवरी पर स्विच! वापस नहीं।', 'ডেলিভারিতে পরিবর্তিত। ফেরা সম্ভব নয়।'));
        if (checkoutResult) {
          setCheckoutResult(prev => ({ ...prev, orders: prev.orders.map(o => o.id === orderId ? data.order : o) }));
        }
        loadCustomerData();
      } else {
        showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
      }
      setDeliverySwitchConfirm(null);
    } catch (err) {
      showToast(t('Fulfillment service error', 'पूर्ति सेवा में त्रुटि', 'ডেলিভারি পরিষেবায় সমস্যা হয়েছে'), 'error');
      setDeliverySwitchConfirm(null);
    }
  };

  // §G25: Admin release split
  const handleReleaseSplit = async (orderId) => {
    try {
      const res = await fetch(`${API_BASE}/admin/release-split/${orderId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        showToast(t('Split released! Stockist payout recorded.', 'स्प्लिट जारी किया गया! दुकानदार का भुगतान दर्ज हो गया।', 'স্প্লিট ছাড়া হয়েছে! দোকানদারের পেআউট নথিভুক্ত হয়েছে।'));
        fetchDbState();
      } else {
        showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
      }
    } catch (err) {
      showToast(t('Release split error', 'स्प्लिट जारी करने में त्रुटि', 'স্প্লিট ছাড়তে সমস্যা হয়েছে'), 'error');
    }
  };

  const fetchAvailablePartners = async (regionId) => {
    if (!regionId) return;
    try {
      const res = await fetch(`${API_BASE}/customer/available-partners?region_id=${regionId}`);
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setAvailablePartners(data);
      }
    } catch (err) {
      console.error('Failed to fetch available partners', err);
    }
  };

  useEffect(() => {
    if (showCustomerSignup && regRegion) {
      fetchAvailablePartners(regRegion);
    }
  }, [showCustomerSignup, regRegion]);

  const fetchCustomerProfileData = async () => {
    if (!currentUser || currentUser.role !== 'CUSTOMER') return;
    try {
      const res = await fetch(`${API_BASE}/customer/${currentUser.id}/profile`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token') || ''}` }
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setProfileName(data.user?.name || '');
        setProfileAddress(data.user?.address || '');
        setProfileWhatsappOptIn(Boolean(data.user?.whatsapp_opt_in));
        setCustomerBindings(data.bindings || null);
        setProfileAvailablePartners(data.available_partners || { cable: [], broadband: [] });

        if (data.bindings?.cable_partner_id) {
          setProfileCablePartnerId(data.bindings.cable_partner_id || '');
          setProfileNoCable(false);
        } else {
          setProfileCablePartnerId('');
          setProfileNoCable(true);
        }

        if (data.bindings?.broadband_partner_id) {
          setProfileHasBroadband(true);
          setProfileBroadbandPartnerId(data.bindings.broadband_partner_id || '');
          setProfileNoBroadband(false);
        } else {
          setProfileHasBroadband(false);
          setProfileBroadbandPartnerId('');
          setProfileNoBroadband(true);
        }

        setCustomerProfileSaved({
          name: data.user?.name || '',
          address: data.user?.address || '',
          whatsappOptIn: Boolean(data.user?.whatsapp_opt_in),
          cablePartnerId: data.bindings?.cable_partner_id || '',
          noCable: !data.bindings?.cable_partner_id,
          hasBroadband: Boolean(data.bindings?.broadband_partner_id),
          broadbandPartnerId: data.bindings?.broadband_partner_id || '',
          noBroadband: !data.bindings?.broadband_partner_id
        });
      }
    } catch (err) {
      console.error('Failed to fetch customer profile data', err);
    }
  };

  const [availableRewards, setAvailableRewards] = useState(null);
  const [customerRedemptions, setCustomerRedemptions] = useState([]);
  const [redemptionSuccessModal, setRedemptionSuccessModal] = useState(null);

  const fetchAvailableRewards = async () => {
    if (!currentUser || currentUser.role !== 'CUSTOMER') return;
    try {
      const res = await fetch(`${API_BASE}/customer/rewards/available/${currentUser.id}`);
      if (res.ok) {
        const data = await res.json().catch(() => ({}));
        setAvailableRewards(data);
      }
    } catch (err) {
      console.error('Failed to fetch available rewards', err);
    }
  };

  const fetchCustomerRedemptions = async () => {
    if (!currentUser || currentUser.role !== 'CUSTOMER') return;
    try {
      const res = await fetch(`${API_BASE}/customer/redemptions/${currentUser.id}`);
      if (res.ok) {
        const data = await res.json().catch(() => ({}));
        setCustomerRedemptions(data);
      }
    } catch (err) {
      console.error('Failed to fetch customer redemptions', err);
    }
  };

  useEffect(() => {
    if (currentUser && currentUser.role === 'CUSTOMER') {
      if (customerAppTab === 'profile' && isCustomerDirty) {
        return;
      }
      fetchCustomerProfileData();
    }
  }, [currentUser?.id, customerAppTab, isCustomerDirty]);

  useEffect(() => {
    if (currentUser && currentUser.role === 'CUSTOMER' && (customerAppTab === 'pointshop' || customerAppTab === 'rewards')) {
      fetchAvailableRewards();
      fetchCustomerRedemptions();
      const onFocus = () => {
        fetchAvailableRewards();
        fetchCustomerRedemptions();
      };
      window.addEventListener('focus', onFocus);
      return () => window.removeEventListener('focus', onFocus);
    }
  }, [currentUser?.id, customerAppTab]);

  const handleSaveProfile = async () => {
    if (!currentUser || currentUser.role !== 'CUSTOMER') return false;
    setProfileSaving(true);
    try {
      const pRes = await fetch(`${API_BASE}/customer/${currentUser.id}/profile`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ` },
        body: JSON.stringify({ name: profileName, address: profileAddress, whatsapp_opt_in: profileWhatsappOptIn })
      });
      const pData = await pRes.json().catch(() => ({}));

      const cableIdToSave = profileNoCable ? null : (profileCablePartnerId || null);
      const broadbandIdToSave = (profileHasBroadband && !profileNoBroadband) ? (profileBroadbandPartnerId || null) : null;

      const bRes = await fetch(`${API_BASE}/customer/partner-bindings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_user_id: currentUser.id,
          cable_partner_id: cableIdToSave,
          broadband_partner_id: broadbandIdToSave
        })
      });
      const bData = await bRes.json().catch(() => ({}));

      if (pRes.ok && bRes.ok) {
        showToast(t('Profile updated successfully', 'प्रोफाइल सफलतापूर्वक अपडेट किया गया', 'প্রোফাইল সফলভাবে আপডেট করা হয়েছে'));
        const updatedUser = { ...currentUser, name: profileName, address: profileAddress, whatsapp_opt_in: profileWhatsappOptIn };
        setCurrentUser(updatedUser);
        try { localStorage.setItem('currentUser', JSON.stringify(updatedUser)); } catch (e) {}
        setCustomerProfileSaved({
          name: profileName,
          address: profileAddress,
          whatsappOptIn: Boolean(profileWhatsappOptIn),
          cablePartnerId: cableIdToSave || '',
          noCable: Boolean(profileNoCable),
          hasBroadband: Boolean(profileHasBroadband),
          broadbandPartnerId: broadbandIdToSave || '',
          noBroadband: Boolean(profileNoBroadband)
        });
        fetchCustomerProfileData();
        return true;
      } else {
        const err = pData.error || bData.error || 'Failed to update profile';
        showToast(err, 'error');
        return false;
      }
    } catch (err) {
      showToast(t('Profile update error', 'प्रोफ़ाइल अपडेट करने में त्रुटि', 'প্রোফাইল আপডেট করতে সমস্যা হয়েছে'), 'error');
      return false;
    } finally {
      setProfileSaving(false);
    }
  };

  const handleDiscardProfile = () => {
    if (!customerProfileSaved) return;
    setProfileName(customerProfileSaved.name || '');
    setProfileAddress(customerProfileSaved.address || '');
    setProfileWhatsappOptIn(Boolean(customerProfileSaved.whatsappOptIn));
    setProfileCablePartnerId(customerProfileSaved.cablePartnerId || '');
    setProfileNoCable(Boolean(customerProfileSaved.noCable));
    setProfileHasBroadband(Boolean(customerProfileSaved.hasBroadband));
    setProfileBroadbandPartnerId(customerProfileSaved.broadbandPartnerId || '');
    setProfileNoBroadband(Boolean(customerProfileSaved.noBroadband));
  };

  const customerLeaveGuard = useLeaveGuard(isCustomerDirty, handleSaveProfile, handleDiscardProfile);

  const handleCustomerTabClick = (tab, cb) => {
    if (customerAppTab === 'profile' && isCustomerDirty && tab !== 'profile') {
      customerLeaveGuard.confirmLeave(() => {
        setCustomerAppTab(tab);
        if (cb) cb();
      });
      return;
    }
    setCustomerAppTab(tab);
    if (cb) cb();
  };

  // Sign-up phone check: inline error on the phone field + focus. Used by both register handlers.
  const validateSignupPhone = () => {
    if (/^[6-9]\d{9}$/.test(regPhone)) return true;
    setRegPhoneError(t('Enter a valid 10-digit mobile number', 'मान्य 10-अंकीय मोबाइल नंबर दर्ज करें', 'সঠিক ১০ অঙ্কের মোবাইল নম্বর লিখুন'));
    document.getElementById('signup-phone-input')?.focus();
    return false;
  };

  // Required sign-up fields that are still empty (keys of SIGNUP_FIELD_IDS).
  const stockistSignupMissing = () => [
    !regName.trim() && 'name', !regPhone && 'phone', !regEmail.trim() && 'email', !regShopName.trim() && 'shopName',
    !regRegion && 'region', !regKycType2 && 'kycType',
    (regKycType2 === 'Aadhaar' ? !aadhaarDigits : !regKycNumber2.trim()) && 'idNumber',
    !regDocPhoto && 'docPhoto', !regAddress.trim() && 'address',
  ].filter(Boolean);
  const customerSignupMissing = () => [
    !regPhone && 'phone', !regEmail.trim() && 'email', !regName.trim() && 'name', !regRegion && 'region',
    (!noCableProvider && !signupCablePartnerId) && 'cable', !hasBroadbandAnswered && 'broadband',
    (hasBroadbandAnswered && hasBroadband && !noBroadbandProvider && !signupBroadbandPartnerId) && 'broadbandProvider',
    !customerTermsAgreed && 'terms',
  ].filter(Boolean);
  // Any empty required field: one toast, mark every empty field, scroll to + focus the first on screen. Returns true if something is missing.
  const flagMissingSignupFields = (missing) => {
    if (missing.length === 0) return false;
    setSignupShowMissing(true);
    showToast(t('Fill all the details to confirm.', 'पुष्टि करने के लिए सभी विवरण भरें।', 'নিশ্চিত করতে সব তথ্য পূরণ করুন।'), 'error');
    const first = missing.map(k => document.getElementById(SIGNUP_FIELD_IDS[k])).filter(Boolean)
      .sort((a, b) => (a.compareDocumentPosition(b) & window.Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1))[0];
    if (first) { first.scrollIntoView({ behavior: 'smooth', block: 'center' }); first.focus({ preventScroll: true }); }
    return true;
  };

  // Customer registration
  const handleCustomerRegister = async () => {
    if (signupSubmitting) return;
    if (flagMissingSignupFields(customerSignupMissing())) return;
    if (!validateSignupPhone()) return;

    setSignupSubmitting(true);
    try {
      const payload = { phone: regPhone, email: regEmail, name: regName, regionId: regRegion, address: regAddress, termsAgreed: customerTermsAgreed, whatsapp_opt_in: customerWhatsappOptIn };
      if (signupCablePartnerId && !noCableProvider) {
        payload.cable_partner_id = signupCablePartnerId;
      }
      if (hasBroadband && signupBroadbandPartnerId && !noBroadbandProvider) {
        payload.broadband_partner_id = signupBroadbandPartnerId;
      }

      let endpoint = `${API_BASE}/auth/register-customer`;
      if (signupReferralCode && signupReferralCode.trim()) {
        payload.referral_code = signupReferralCode.trim();
        endpoint = `${API_BASE}/customer/register-with-referral`;
      }

      const res = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      const data = await res.json().catch(() => ({}));
      logApi('POST', endpoint.replace(API_BASE, ''), payload, res.status, data);
      if (res.ok) {
        if (!data.token) {
          showToast(t('Account created. Please sign in.', 'खाता बन गया। कृपया साइन इन करें।', 'অ্যাকাউন্ট তৈরি হয়েছে। দয়া করে সাইন ইন করুন।'), 'success', null, { keepOnScreenChange: true });
          setShowCustomerSignup(false);
          return;
        }
        persistSession(data.user, data.token);
        setSelectedRegionId(data.user.region_id);
        fetchCustomerProfileData();
        showToast(t(`Welcome, ${data.user.name}!`, `स्वागत, ${data.user.name}!`, `স্বাগতম, ${data.user.name}!`), 'success', null, { keepOnScreenChange: true });
        setShowCustomerSignup(false);
        resetAuthForm();
      } else {
        showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
      }
    } catch (err) { showToast(t('Registration error', 'पंजीकरण में त्रुटि', 'নিবন্ধনে সমস্যা হয়েছে'), 'error'); } finally { setSignupSubmitting(false); }
  };

  const handleAdminRefund = async (orderId) => {
    try {
      const res = await fetch(`${API_BASE}/admin/orders/${orderId}/refund`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        showToast(t('Refund processed successfully!', 'रिफंड सफलतापूर्वक पूरा हुआ!', 'রিফান্ড সফলভাবে সম্পন্ন হয়েছে!'), 'success');
        fetchDbState();
      } else {
        showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
      }
    } catch (err) {
      showToast(t('Network error processing refund', 'रिफंड करने में नेटवर्क त्रुटि', 'রিফান্ড করতে নেটওয়ার্ক সমস্যা'), 'error');
    }
  };

  // §I29: Admin dismiss anomaly
  const handleDismissAnomaly = async (anomalyId) => {
    const reason = dismissReason[anomalyId] || 'No reason provided';
    try {
      const res = await fetch(`${API_BASE}/admin/anomalies/${anomalyId}/dismiss`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        showToast(t('Flag dismissed and moved to audit history.', 'फ़्लैग खारिज कर ऑडिट इतिहास में भेजा गया।', 'ফ্ল্যাগ বাতিল করে অডিট ইতিহাসে পাঠানো হয়েছে।'));
        setDismissReason(prev => { const n = { ...prev }; delete n[anomalyId]; return n; });
        fetchDbState();
      } else {
        showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
      }
    } catch (err) {
      showToast(t('Dismiss error', 'खारिज करने में त्रुटि', 'বাতিল করতে সমস্যা হয়েছে'), 'error');
    }
  };

  // §I29: Mark investigated
  const handleInvestigateAnomaly = async (anomalyId) => {
    try {
      const res = await fetch(`${API_BASE}/admin/anomalies/${anomalyId}/investigate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        showToast(t('Anomaly marked as investigated.', 'विसंगति की जांच पूरी चिह्नित की गई।', 'অসঙ্গতিটি তদন্ত করা হয়েছে হিসেবে চিহ্নিত হয়েছে।'));
        fetchDbState();
      } else {
        showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
      }
    } catch (err) {
      showToast(t('Investigate error', 'जांच चिह्नित करने में त्रुटि', 'তদন্ত চিহ্নিত করতে সমস্যা হয়েছে'), 'error');
    }
  };



  const onAadhaarChange = (e) => {
    const digits = e.target.value.replace(/\D/g, '').slice(0, 12);
    setAadhaarDigits(digits);
    setAadhaarDisplay(formatAadhaar(digits));
    setAadhaarError(digits.length === 12 || digits.length === 0
      ? '' : 'Aadhaar must be exactly 12 digits');
  };

  const handleStockistRegister = async () => {
    if (signupSubmitting) return;
    if (flagMissingSignupFields(stockistSignupMissing())) return;
    if (!validateSignupPhone()) return;
    const isAadhaar = String(regKycType2 || '').toUpperCase().includes('AADHAAR') || String(regKycType2 || '').toUpperCase().includes('AADHAR');
    if (isAadhaar) {
      if (aadhaarDigits.length !== 12) {
        showToast(t('Aadhaar must be exactly 12 digits', 'आधार संख्या में ठीक 12 अंक होने चाहिए', 'আধার নম্বরটি ঠিক ১২ টি সংখ্যার হতে হবে'), 'error');
        return;
      }
    } else {
      const kycErr = validateKycId(regKycType2, regKycNumber2, t);
      if (kycErr) {
        showToast(kycErr, 'error');
        return;
      }
    }
    setSignupSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('phone', regPhone);
      formData.append('email', regEmail);
      formData.append('name', regName);
      formData.append('shopName', regShopName);
      formData.append('regionId', regRegion);
      formData.append('idType', regKycType2);
      formData.append('idNumber', isAadhaar ? aadhaarDigits : regKycNumber2);
      formData.append('address', regAddress);
      formData.append('documentPhoto', regDocPhoto);

      const res = await fetch(`${API_BASE}/auth/register-stockist`, { method: 'POST', body: formData });
      const data = await res.json().catch(() => ({}));
      logApi('POST', '/auth/register-stockist', { phone: regPhone, email: regEmail, name: regName, shopName: regShopName }, res.status, data);
      if (res.ok) {
        setStockistPendingUser(data.user);
        showToast(t('Registration submitted! Awaiting admin approval.', 'पंजीकरण सबमिट!', 'নিবন্ধন জমা হয়েছে!'), 'warning', null, { keepOnScreenChange: true });
        resetAuthForm();
      } else {
        showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
      }
    } catch (err) { showToast(t('Registration error', 'पंजीकरण में त्रुटि', 'নিবন্ধনে সমস্যা হয়েছে'), 'error'); } finally { setSignupSubmitting(false); }
  };

  const handleRedeemPoints = async () => {
    if (!redeemAmount || parseFloat(redeemAmount) <= 0) {
      showToast(t('Enter a valid points value', 'मान्य पॉइंट्स संख्या दर्ज करें', 'সঠিক পয়েন্টের সংখ্যা লিখুন'), 'error');
      return;
    }
    if (parseFloat(redeemAmount) > customerBalance) {
      showToast(t('Insufficient points balance', 'पर्याप्त पॉइंट्स नहीं हैं', 'পর্যাপ্ত পয়েন্ট নেই'), 'error');
      return;
    }
    setShowRedeemConfirmModal(true);
  };

  const executeRedeemPoints = async () => {
    setShowRedeemConfirmModal(false);
    try {
      const payload = { 
        customerId: currentUser.id, 
        amount: parseFloat(redeemAmount),
        redemptionType: 'BROADBAND_DISCOUNT'
      };
      const res = await fetch(`${API_BASE}/ledger/redeem`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json().catch(() => ({}));
      logApi('POST', '/ledger/redeem', payload, res.status, data);

      if (res.ok) {
        setDiscountApplied(prev => prev + parseFloat(redeemAmount));
        setRedeemAmount('');
        loadCustomerData();

        setRedeemSuccessModal(true);
      } else {
        showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
      }
    } catch (err) {
      showToast(t('Redemption service error', 'रिडेम्पशन सेवा में त्रुटि', 'রিডেম্পশন পরিষেবায় সমস্যা হয়েছে'), 'error');
    }
  };

  const handleSubmitFraudReport = async () => {
    if (!fraudSubject || !fraudSubject.trim()) {
      showToast(t('Please select a subject', 'कृपया एक विषय चुनें', 'দয়া করে একটি বিষয় নির্বাচন করুন'), 'error');
      return;
    }
    if (!fraudDescription || fraudDescription.trim().length < 20) {
      showToast(t('Description must be at least 20 characters long', 'विवरण कम से कम 20 अक्षरों का होना चाहिए', 'বিবরণ কমপক্ষে ২০ অক্ষরের হতে হবে'), 'error');
      return;
    }
    try {
      const payload = {
        customerId: currentUser.id,
        subject: fraudSubject,
        description: fraudDescription,
        linkedEntityType: fraudLinkedEntityType || null,
        linkedEntityId: fraudLinkedEntityId || null
      };
      const res = await fetch(`${API_BASE}/customer/fraud-reports`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        showToast(t('Report submitted. Our team will review it.', 'रिपोर्ट भेज दी गई। हमारी टीम इसकी जांच करेगी।', 'রিপোর্ট জমা হয়েছে। আমাদের টিম এটি খতিয়ে দেখবে।'), 'success');
        setShowFraudReportModal(false);
        setFraudDescription('');
        setFraudLinkedEntityType('');
        setFraudLinkedEntityId('');
        fetchDbState();
      } else {
        showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
      }
    } catch (err) {
      showToast(t('Error submitting report', 'रिपोर्ट भेजने में त्रुटि', 'রিপোর্ট পাঠাতে সমস্যা হয়েছে'), 'error');
    }
  };

  // Admin Handlers (R5 Customers)
  const handleSaveEditCustomer = async () => {
    if (!selectedCustomerDetail) return;
    try {
      const res = await fetch(`${API_BASE}/admin/customers/${selectedCustomerDetail.id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: editCustomerName, email: editCustomerEmail })
      });
      if (res.ok) {
        showToast(t('Customer updated', 'ग्राहक विवरण अपडेट हुआ', 'গ্রাহকের তথ্য আপডেট হয়েছে'), 'success');
        closeCustomerModals();
        fetchDbState();
      } else {
        const d = await res.json().catch(() => ({}));
        showToast(d.error || 'Update failed', 'error');
      }
    } catch (e) { showToast(t('Error updating customer', 'ग्राहक अपडेट करने में त्रुटि', 'গ্রাহক আপডেট করতে সমস্যা হয়েছে'), 'error'); }
  };

  const handleSendCurrentPhoneOtp = async () => {
    try {
      const res = await adminFetch(`/admin/customers/${selectedCustomerDetail.id}/phone-change/send-current`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ via: changePhoneMethod, phone: selectedCustomerDetail.phone })
      });
      if (res.ok) {
        showToast('OTP sent to current ' + (changePhoneMethod === 'email' ? 'email' : 'phone'), 'success');
      } else {
        const d = await res.json().catch(() => ({}));
        showToast(d.error || 'Failed to send OTP', 'error');
      }
    } catch (e) { showToast(t('Error sending OTP', 'OTP भेजने में त्रुटि', 'OTP পাঠাতে সমস্যা হয়েছে'), 'error'); }
  };

  const handleVerifyCurrentPhoneOtp = async () => {
    if (!changePhoneCurrentOtp || changePhoneCurrentOtp.length !== 6 || !/^\d{6}$/.test(changePhoneCurrentOtp)) {
      showToast(t('Enter a valid 6-digit OTP', 'मान्य 6-अंकीय ओटीपी दर्ज करें', 'সঠিক ৬ অঙ্কের ওটিপি লিখুন'), 'error');
      return;
    }
    try {
      const res = await adminFetch(`/admin/customers/${selectedCustomerDetail.id}/phone-change/verify-current`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ otp: changePhoneCurrentOtp })
      });
      if (res.ok) {
        showToast(t('Verified', 'सत्यापित', 'যাচাই সম্পন্ন'), 'success');
        setChangePhoneStep('new');
      } else {
        const d = await res.json().catch(() => ({}));
        showToast(d.error || 'Invalid OTP', 'error');
      }
    } catch (e) { showToast(t('Error verifying OTP', 'OTP सत्यापित करने में त्रुटि', 'OTP যাচাই করতে সমস্যা হয়েছে'), 'error'); }
  };

  const handleSendNewPhoneOtp = async () => {
    if (!changePhoneNewNumber || changePhoneNewNumber.length !== 10 || !/^[6-9]\d{9}$/.test(changePhoneNewNumber)) {
      showToast(t('Enter a valid 10-digit mobile number', 'मान्य 10-अंकीय मोबाइल नंबर दर्ज करें', 'সঠিক ১০ অঙ্কের মোবাইল নম্বর লিখুন'), 'error');
      return;
    }
    try {
      const res = await adminFetch(`/admin/customers/${selectedCustomerDetail.id}/phone-change/send-new`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ newPhone: changePhoneNewNumber })
      });
      if (res.ok) {
        showToast(t('OTP sent to new phone', 'नए फ़ोन पर OTP भेजा गया', 'নতুন ফোনে OTP পাঠানো হয়েছে'), 'success');
      } else {
        const d = await res.json().catch(() => ({}));
        showToast(d.error || 'Failed to send OTP', 'error');
      }
    } catch (e) { showToast(t('Error sending OTP', 'OTP भेजने में त्रुटि', 'OTP পাঠাতে সমস্যা হয়েছে'), 'error'); }
  };

  const handleVerifyNewPhoneOtp = async () => {
    if (!changePhoneNewNumber || changePhoneNewNumber.length !== 10 || !/^[6-9]\d{9}$/.test(changePhoneNewNumber)) {
      showToast(t('Enter a valid 10-digit mobile number', 'मान्य 10-अंकीय मोबाइल नंबर दर्ज करें', 'সঠিক ১০ অঙ্কের মোবাইল নম্বর লিখুন'), 'error');
      return;
    }
    if (!changePhoneNewOtp || changePhoneNewOtp.length !== 6 || !/^\d{6}$/.test(changePhoneNewOtp)) {
      showToast(t('Enter a valid 6-digit OTP', 'मान्य 6-अंकीय ओटीपी दर्ज करें', 'সঠিক ৬ অঙ্কের ওটিপি লিখুন'), 'error');
      return;
    }
    try {
      const res = await adminFetch(`/admin/customers/${selectedCustomerDetail.id}/phone-change/verify-new`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ otp: changePhoneNewOtp, newPhone: changePhoneNewNumber })
      });
      if (res.ok) {
        handleChangeCustomerPhone(); // Auto-save on verify success
      } else {
        const d = await res.json().catch(() => ({}));
        showToast(d.error || 'Invalid OTP', 'error');
      }
    } catch (e) { showToast(t('Error verifying OTP', 'OTP सत्यापित करने में त्रुटि', 'OTP যাচাই করতে সমস্যা হয়েছে'), 'error'); }
  };

  const handleChangeCustomerPhone = async () => {
    if (!selectedCustomerDetail) return;
    try {
      const res = await adminFetch(`/admin/customers/${selectedCustomerDetail.id}/phone-change`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ newPhone: changePhoneNewNumber })
      });
      if (res.ok) {
        showToast(t('Phone number updated successfully', 'फ़ोन नंबर सफलतापूर्वक अपडेट हुआ', 'ফোন নম্বর সফলভাবে আপডেট হয়েছে'), 'success');
        closeCustomerModals();
        fetchDbState();
      } else {
        const d = await res.json().catch(() => ({}));
        showToast(d.error || 'Phone change failed', 'error');
      }
    } catch (e) { showToast(t('Error changing phone', 'फ़ोन नंबर बदलने में त्रुटि', 'ফোন নম্বর পরিবর্তন করতে সমস্যা হয়েছে'), 'error'); }
  };

  const handleIssuePointsCredit = async () => {
    if (!selectedCustomerDetail) return;
    if (!pointsCreditAmount || parseFloat(pointsCreditAmount) <= 0) {
      showToast(t('Enter a positive points amount', 'शून्य से अधिक पॉइंट्स दर्ज करें', 'শূন্যের বেশি পয়েন্ট লিখুন'), 'error');
      return;
    }
    if (!pointsCreditReason || !pointsCreditReason.trim()) {
      showToast(t('Reason is required', 'कारण आवश्यक है', 'কারণ প্রয়োজন'), 'error');
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/admin/customers/${selectedCustomerDetail.id}/points-credit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: pointsCreditAmount, reason: pointsCreditReason })
      });
      if (res.ok) {
        showToast(t('Points credited successfully', 'पॉइंट्स सफलतापूर्वक जोड़े गए', 'পয়েন্ট সফলভাবে যোগ হয়েছে'), 'success');
        closeCustomerModals();
        fetchDbState();
      } else {
        const d = await res.json().catch(() => ({}));
        showToast(d.error || 'Points credit failed', 'error');
      }
    } catch (e) { showToast(t('Error crediting points', 'पॉइंट्स जोड़ने में त्रुटि', 'পয়েন্ট যোগ করতে সমস্যা হয়েছে'), 'error'); }
  };

  const handleToggleCustomerDeactivate = (cust) => {
    const doToggle = async () => {
      const endpoint = cust.is_active ? 'deactivate' : 'reactivate';
      try {
        const res = await fetch(`${API_BASE}/admin/customers/${cust.id}/${endpoint}`, { method: 'POST' });
        if (res.ok) {
          showToast(t(`Customer ${cust.is_active ? 'deactivated' : 'reactivated'}`, `ग्राहक ${cust.is_active ? 'निष्क्रिय किया गया' : 'पुनः सक्रिय किया गया'}`, `গ্রাহক ${cust.is_active ? 'নিষ্ক্রিয় করা হয়েছে' : 'পুনরায় সক্রিয় করা হয়েছে'}`), 'success');
          fetchDbState();
          fetchSetupProgress();
        } else {
          const d = await res.json().catch(() => ({}));
          showToast(d.error || 'Action failed', 'error');
        }
      } catch (e) { showToast(t('Error updating customer status', 'ग्राहक स्थिति अपडेट करने में त्रुटि', 'গ্রাহকের অবস্থা আপডেট করতে সমস্যা হয়েছে'), 'error'); }
    };

    if (cust.is_active !== false) {
      triggerConfirmModal(
        t('Deactivate customer?', 'ग्राहक को निष्क्रिय करें?', 'গ্রাহক নিষ্ক্রিয় করবেন?'),
        t(`Are you sure you want to deactivate ${cust.name || 'this customer'}? They won't be able to place new orders. You can reactivate them later.`, `क्या आप निश्चित रूप से ${cust.name || 'इस ग्राहक'} को निष्क्रिय करना चाहते हैं? वे नए ऑर्डर नहीं दे पाएंगे। आप उन्हें बाद में फिर से सक्रिय कर सकते हैं।`, `আপনি কি নিশ্চিত যে আপনি ${cust.name || 'এই গ্রাহক'} কে নিষ্ক্রিয় করতে চান? তারা নতুন অর্ডার দিতে পারবে না। আপনি পরে তাদের আবার সক্রিয় করতে পারেন।`),
        doToggle,
        true,
        t('Yes, deactivate', 'हाँ, निष्क्रिय करें', 'হ্যাঁ, নিষ্ক্রিয় করুন'),
        t('Cancel', 'रद्द करें', 'বাতিল করুন')
      );
    } else {
      doToggle();
    }
  };

  // Admin Handlers (R6 Stockists)
  const handleCreateStockist = async () => {
    if (!createStkName || !createStkPhone) {
      showToast(t('Name and phone are required', 'नाम और फ़ोन नंबर आवश्यक हैं', 'নাম ও ফোন নম্বর প্রয়োজন'), 'error');
      return;
    }
    if (!createStkRegion) {
      showToast(t('Choose a region', 'क्षेत्र चुनें', 'অঞ্চল নির্বাচন করুন'), 'error');
      return;
    }
    if (!createStkVendor) {
      showToast(t('Wholesaler is required', 'थोक विक्रेता आवश्यक है', 'হোলসেলার প্রয়োজন'), 'error');
      return;
    }
    if (!createStkPhone || createStkPhone.length !== 10 || !/^[6-9]\d{9}$/.test(createStkPhone)) {
      showToast(t('Enter a valid 10-digit mobile number', 'मान्य 10-अंकीय मोबाइल नंबर दर्ज करें', 'সঠিক ১০ অঙ্কের মোবাইল নম্বর লিখুন'), 'error');
      return;
    }
    const timeRegex = /^([01]\d|2[0-3]):[0-5]\d$/;
    if (createStkOpen && (createStkOpen === '24:00' || !timeRegex.test(createStkOpen))) {
      showToast(t('Opening time must be between 00:00 and 23:59', 'खुलने का समय 00:00 और 23:59 के बीच होना चाहिए', 'খোলার সময় 00:00 থেকে 23:59 এর মধ্যে হতে হবে'), 'error');
      return;
    }
    if (createStkClose && (createStkClose === '24:00' || !timeRegex.test(createStkClose))) {
      showToast(t('Closing time must be between 00:00 and 23:59', 'बंद होने का समय 00:00 और 23:59 के बीच होना चाहिए', 'বন্ধের সময় 00:00 থেকে 23:59 এর মধ্যে হতে হবে'), 'error');
      return;
    }
    try {
      const payload = {
        name: createStkName,
        region_id: createStkRegion,
        vendor_id: createStkVendor,
        phone: createStkPhone,
        delivery_radius_km: createStkRadius,
        opening_time: createStkOpen,
        closing_time: createStkClose,
        prep_eta_minutes: createStkEta,
        commission_rate: createStkRate
      };
      const res = await fetch(`${API_BASE}/admin/stockists`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        showToast(t('New stockist created successfully', 'नया दुकानदार सफलतापूर्वक जोड़ा गया', 'নতুন দোকানদার সফলভাবে তৈরি হয়েছে'), 'success');
        setShowCreateStockistModal(false);
        setCreateStkName(''); setCreateStkPhone(''); setCreateStkVendor('');
        fetchDbState();
        fetchSetupProgress();
      } else {
        const d = await res.json().catch(() => ({}));
        showToast(d.error || 'Failed to create stockist', 'error');
      }
    } catch (e) { showToast(t('Error creating stockist', 'दुकानदार बनाने में त्रुटि', 'দোকানদার তৈরি করতে সমস্যা হয়েছে'), 'error'); }
  };

  const handleEditStockist = async () => {
    if (!selectedStockistDetail) return;
    if (editStkPhone && (editStkPhone.length !== 10 || !/^[6-9]\d{9}$/.test(editStkPhone))) {
      showToast(t('Enter a valid 10-digit mobile number', 'मान्य 10-अंकीय मोबाइल नंबर दर्ज करें', 'সঠিক ১০ অঙ্কের মোবাইল নম্বর লিখুন'), 'error');
      return;
    }
    if (editStkIdNumber) {
      const kycErr = validateKycId(editStkIdType, editStkIdNumber, t);
      if (kycErr) {
        showToast(kycErr, 'error');
        return;
      }
    }
    const timeRegex = /^([01]\d|2[0-3]):[0-5]\d$/;
    if (!editStkName || editStkName.trim().length < 2) {
      showToast(t('Stockist name must be at least 2 characters', 'स्टॉकिस्ट का नाम कम से कम 2 अक्षरों का होना चाहिए', 'স্টকিস্টের নাম কমপক্ষে 2 অক্ষরের হতে হবে'), 'error');
      return;
    }
    if (!editStkRegion) {
      showToast(t('Choose a region', 'क्षेत्र चुनें', 'অঞ্চল নির্বাচন করুন'), 'error');
      return;
    }
    if (editStkOpen && (editStkOpen === '24:00' || !timeRegex.test(editStkOpen))) {
      showToast(t('Opening time must be between 00:00 and 23:59', 'खुलने का समय 00:00 और 23:59 के बीच होना चाहिए', 'খোলার সময় 00:00 থেকে 23:59 এর মধ্যে হতে হবে'), 'error');
      return;
    }
    if (editStkClose && (editStkClose === '24:00' || !timeRegex.test(editStkClose))) {
      showToast(t('Closing time must be between 00:00 and 23:59', 'बंद होने का समय 00:00 और 23:59 के बीच होना चाहिए', 'বন্ধের সময় 00:00 থেকে 23:59 এর মধ্যে হতে হবে'), 'error');
      return;
    }
    
    const doSave = async () => {
      try {
        const payload = {
          name: editStkName,
          address: editStkAddress,
          opening_time: editStkOpen,
          closing_time: editStkClose,
          prep_eta_minutes: editStkEta,
          delivery_radius_km: editStkRadius,
          region_id: editStkRegion,
          vendor_id: editStkVendor,
          keep_old_vendor: editStkKeepOldVendor,
          min_order_value: editStkMinOrder,
          kyc_id_type: editStkIdType,
          kyc_id_number: editStkIdNumber,
          user_name: editStkOwnerName,
          user_phone: editStkPhone,
          linked_account_id: editStkLinkedAccount
        };
        const res = await fetch(`${API_BASE}/admin/stockists/${selectedStockistDetail.id}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (res.ok) {
          showToast(t('Stockist details updated', 'दुकानदार विवरण अपडेट हुआ', 'দোকানদারের বিবরণ আপডেট হয়েছে'), 'success');
          setShowEditStockistModal(false);
          setEditStkKeepOldVendor(false);
          fetchDbState();
        } else {
          const d = await res.json().catch(() => ({}));
          showToast(d.error || 'Update failed', 'error');
        }
      } catch (e) { showToast(t('Error updating stockist', 'दुकानदार अपडेट करने में त्रुटि', 'দোকানদার আপডেট করতে সমস্যা হয়েছে'), 'error'); }
    };

    let kycStr = selectedStockistDetail.user?.kyc_details;
    if (typeof kycStr === 'string') try { kycStr = JSON.parse(kycStr) } catch(e){}
    const oldId = kycStr?.id_number || selectedStockistDetail.user?.kyc_id_number || '';
    const oldName = selectedStockistDetail.user?.name || '';
    const oldPhone = selectedStockistDetail.user?.phone || selectedStockistDetail.phone || '';

    if (
      (editStkIdNumber && editStkIdNumber !== oldId) || 
      (editStkOwnerName && editStkOwnerName !== oldName) || 
      (editStkPhone && editStkPhone !== oldPhone)
    ) {
      triggerConfirmModal(
        t('Identity Change', 'पहचान परिवर्तन', 'পরিচয় পরিবর্তন'),
        t("You're changing this stockist's identity fields (ID, Name, or Phone). This is logged and may require re-verification. Continue?", "आप इस स्टॉकिस्ट की पहचान बदल रहे हैं। यह लॉग किया जाएगा और पुनः सत्यापन की आवश्यकता हो सकती है। जारी रखें?", "আপনি এই স্টকিস্টের পরিচয় পরিবর্তন করছেন। এটি লগ করা হবে এবং পুনরায় যাচাইকরণের প্রয়োজন হতে পারে। চালিয়ে যাবেন?"),
        doSave,
        true
      );
    } else {
      doSave();
    }
  };

  const handlePreviewCommissionRate = async () => {
    if (commissionPreviewLoading) return;
    if (!selectedStockistDetail || newCommissionRate === '' || newCommissionRate === null || newCommissionRate === undefined) return;
    setCommissionPreviewLoading(true);
    setCommissionRatePreview(null);
    try {
      const res = await fetch(`${API_BASE}/admin/stockists/${selectedStockistDetail.id}/commission-rate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rate_percent: newCommissionRate })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setCommissionRatePreview(data);
      } else {
        showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
      }
    } catch (e) { showToast(t('Error fetching rate preview', 'दर पूर्वावलोकन लाने में त्रुटि', 'হারের প্রিভিউ আনতে সমস্যা হয়েছে'), 'error'); }
    finally { setCommissionPreviewLoading(false); }
  };

  const handleSubmitCommissionRate = async () => {
    setCommissionRateError('');
    if (commissionSubmitting) return;
    if (!selectedStockistDetail || newCommissionRate === '' || newCommissionRate === null || newCommissionRate === undefined) return;
    if (commissionTypedConfirm !== 'CONFIRM') {
      setCommissionRateError('Type CONFIRM to apply commission rate change');
      if (commissionConfirmRef.current) commissionConfirmRef.current.focus();
      showToast(t('Type CONFIRM to apply commission rate change', 'कमीशन दर बदलाव लागू करने के लिए CONFIRM लिखें', 'কমিশন হারের পরিবর্তন প্রয়োগ করতে CONFIRM লিখুন'), 'error');
      return;
    }
    setCommissionSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/admin/stockists/${selectedStockistDetail.id}/commission-rate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rate_percent: newCommissionRate, confirmationText: 'CONFIRM' })
      });
      if (res.ok) {
        showToast(t('Commission rate updated successfully', 'कमीशन दर सफलतापूर्वक अपडेट हुई', 'কমিশন হার সফলভাবে আপডেট হয়েছে'), 'success');
        setShowCommissionRateModal(false);
        setNewCommissionRate(''); setCommissionRatePreview(null); setCommissionTypedConfirm('');
        fetchDbState();
      } else {
        const d = await res.json().catch(() => ({}));
        showToast(d.error || 'Update failed', 'error');
      }
    } catch (e) { showToast(t('Error updating commission rate', 'कमीशन दर अपडेट करने में त्रुटि', 'কমিশন হার আপডেট করতে সমস্যা হয়েছে'), 'error'); }
    finally { setCommissionSubmitting(false); }
  };

  const handleChangeStockistRegion = async () => {
    if (!selectedStockistDetail) return;
    if (!newStockistRegion) {
      showToast(t('Choose a region', 'क्षेत्र चुनें', 'অঞ্চল নির্বাচন করুন'), 'error');
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/admin/stockists/${selectedStockistDetail.id}/region`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ region_id: newStockistRegion })
      });
      if (res.ok) {
        showToast(t('Stockist region changed successfully', 'दुकानदार का क्षेत्र सफलतापूर्वक बदला गया', 'দোকানদারের অঞ্চল সফলভাবে পরিবর্তন হয়েছে'), 'success');
        setShowStockistRegionModal(false);
        fetchDbState();
      } else {
        const d = await res.json().catch(() => ({}));
        showToast(d.error || 'Region change failed', 'error');
      }
    } catch (e) { showToast(t('Error changing region', 'क्षेत्र बदलने में त्रुटि', 'অঞ্চল পরিবর্তন করতে সমস্যা হয়েছে'), 'error'); }
  };

  const handleKycLookup = async () => {
    if (adminStockistSearchField !== 'KYC_ID' || adminStockistSearchText.length !== 12) return;
    setAdminStockistLookupLoading(true);
    setAdminStockistLookupResult(null);
    try {
      const res = await fetch(`${API_BASE}/admin/stockists/lookup-by-id?kyc_id=${adminStockistSearchText}`);
      if (res.ok) {
        setAdminStockistLookupResult(await res.json().catch(() => ({})));
      } else {
        setAdminStockistLookupResult('NOT_FOUND');
      }
    } catch (err) {
      console.error('Error looking up KYC ID:', err);
      setAdminStockistLookupResult('NOT_FOUND');
    } finally {
      setAdminStockistLookupLoading(false);
    }
  };

  const handleToggleStockistDeactivate = (stk) => {
    const doToggle = async () => {
      const endpoint = stk.is_active ? 'deactivate' : 'reactivate';
      try {
        const res = await fetch(`${API_BASE}/admin/stockists/${stk.id}/${endpoint}`, { method: 'POST' });
        if (res.ok) {
          showToast(t(`Stockist ${stk.is_active ? 'deactivated' : 'reactivated'}`, `दुकानदार ${stk.is_active ? 'निष्क्रिय किया गया' : 'पुनः सक्रिय किया गया'}`, `দোকানদার ${stk.is_active ? 'নিষ্ক্রিয় করা হয়েছে' : 'পুনরায় সক্রিয় করা হয়েছে'}`), 'success');
          fetchDbState();
        } else {
          const d = await res.json().catch(() => ({}));
          showToast(d.error || 'Action failed', 'error');
        }
      } catch (e) { showToast(t('Error updating stockist status', 'दुकानदार स्थिति अपडेट करने में त्रुटि', 'দোকানদারের অবস্থা আপডেট করতে সমস্যা হয়েছে'), 'error'); }
    };

    if (stk.is_active !== false) {
      triggerConfirmModal(
        t('Deactivate stockist?', 'स्टॉकिस्ट को निष्क्रिय करें?', 'স্টকিস্ট নিষ্ক্রিয় করবেন?'),
        t(`Are you sure you want to deactivate ${stk.name}? Their shop will be hidden from customers and they won't be able to take new orders. You can reactivate them later.`, `क्या आप निश्चित रूप से ${stk.name} को निष्क्रिय करना चाहते हैं? उनकी दुकान ग्राहकों से छिपी रहेगी और वे नए ऑर्डर नहीं ले पाएंगे। आप उन्हें बाद में फिर से सक्रिय कर सकते हैं।`, `আপনি কি নিশ্চিত যে আপনি ${stk.name} কে নিষ্ক্রিয় করতে চান? তাদের দোকান গ্রাহকদের থেকে লুকানো থাকবে এবং তারা নতুন অর্ডার নিতে পারবে না। আপনি পরে তাদের আবার সক্রিয় করতে পারেন।`),
        doToggle,
        true,
        t('Yes, deactivate', 'हाँ, निष्क्रिय करें', 'হ্যাঁ, নিষ্ক্রিয় করুন'),
        t('Cancel', 'रद्द करें', 'বাতিল করুন')
      );
    } else {
      doToggle();
    }
  };

  const handleDeleteStockist = (stk) => {
    const doDelete = async () => {
      try {
        const res = await fetch(`${API_BASE}/admin/stockists/${stk.id}`, { method: 'DELETE' });
        if (res.ok) {
          showToast(t('Stockist deleted', 'दुकानदार हटाया गया', 'দোকানদার মুছে ফেলা হয়েছে'), 'success');
          fetchDbState();
        } else {
          const d = await res.json().catch(() => ({}));
          showToast(d.error || 'Cannot delete: stockist has order history. Deactivate instead.', 'error');
        }
      } catch (e) { showToast(t('Error deleting stockist', 'दुकानदार हटाने में त्रुटि', 'দোকানদার মুছে ফেলতে সমস্যা হয়েছে'), 'error'); }
    };
    
    triggerConfirmModal(
      t('Delete stockist?', 'स्टॉकिस्ट हटाएं?', 'স্টকিস্ট মুছে ফেলবেন?'),
      t(`Are you sure you want to delete ${stk.name}? This permanently removes the stockist and their login account. This cannot be undone.`, `क्या आप निश्चित रूप से ${stk.name} को हटाना चाहते हैं? यह स्टॉकिस्ट और उनके लॉगिन खाते को स्थायी रूप से हटा देता है। इसे पूर्ववत नहीं किया जा सकता।`, `আপনি কি নিশ্চিত যে আপনি ${stk.name} কে মুছে ফেলতে চান? এটি স্থায়ীভাবে স্টকিস্ট এবং তাদের লগইন অ্যাকাউন্ট মুছে ফেলে। এটি পূর্বাবস্থায় ফেরানো যাবে না।`),
      doDelete,
      true,
      t('Yes, delete', 'हाँ, हटाएं', 'হ্যাঁ, মুছে ফেলুন'),
      t('Cancel', 'रद्द करें', 'বাতিল করুন')
    );
  };

  // Admin Handlers (R7 Partner Leads)
  const handleUpdateLeadStatus = async (leadId, status) => {
    try {
      const res = await fetch(`${API_BASE}/admin/partner-leads/${leadId}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        showToast(t(`Lead status updated to ${status}`, `लीड की स्थिति ${status} पर अपडेट हुई`, `লিডের অবস্থা ${status}-এ আপডেট হয়েছে`), 'success');
        fetchDbState();
      } else {
        const d = await res.json().catch(() => ({}));
        showToast(d.error || 'Status update failed', 'error');
      }
    } catch (e) { showToast(t('Error updating lead status', 'लीड स्थिति अपडेट करने में त्रुटि', 'লিডের অবস্থা আপডেট করতে সমস্যা হয়েছে'), 'error'); }
  };

  const handleAddLeadNote = async () => {
    if (!selectedLeadDetail || !newLeadNoteText || !newLeadNoteText.trim()) return;
    try {
      const res = await fetch(`${API_BASE}/admin/partner-leads/${selectedLeadDetail.id}/notes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: newLeadNoteText })
      });
      if (res.ok) {
        showToast(t('Note added', 'नोट जोड़ा गया', 'নোট যোগ করা হয়েছে'), 'success');
        setNewLeadNoteText('');
        setShowAddLeadNoteModal(false);
        fetchDbState();
      } else {
        const d = await res.json().catch(() => ({}));
        showToast(d.error || 'Failed to add note', 'error');
      }
    } catch (e) { showToast(t('Error adding note', 'नोट जोड़ने में त्रुटि', 'নোট যোগ করতে সমস্যা হয়েছে'), 'error'); }
  };

  const handleDeleteLead = async (leadId) => {
    try {
      const res = await fetch(`${API_BASE}/admin/partner-leads/${leadId}`, { method: 'DELETE' });
      if (res.ok) {
        showToast(t('Lead deleted', 'लीड हटाई गई', 'লিড মুছে ফেলা হয়েছে'), 'success');
        setSelectedLeadDetail(null);
        fetchDbState();
      } else {
        const d = await res.json().catch(() => ({}));
        showToast(d.error || 'Delete failed', 'error');
      }
    } catch (e) { showToast(t('Error deleting lead', 'लीड हटाने में त्रुटि', 'লিড মুছে ফেলতে সমস্যা হয়েছে'), 'error'); }
  };

  // Admin Handlers (R8 Fraud Reports)
  const handleUpdateFraudReportStatus = async (reportId, status, notes = '') => {
    if (['RESOLVED', 'DISMISSED'].includes(status) && (!notes || notes.trim().length < 10)) {
      showToast(t('Admin notes (at least 10 chars) are required to resolve or dismiss', 'निपटान या खारिज करने के लिए कम से कम 10 अक्षरों का एडमिन नोट आवश्यक है', 'সমাধান বা বাতিল করার জন্য কমপক্ষে ১০ অক্ষরের অ্যাডমিন নোট প্রয়োজন'), 'error');
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/admin/fraud-reports/${reportId}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, adminNotes: notes })
      });
      if (res.ok) {
        showToast(t(`Fraud report ${status.toLowerCase()}`, `धोखाधड़ी रिपोर्ट की स्थिति: ${status.toLowerCase()}`, `জালিয়াতি রিপোর্টের অবস্থা: ${status.toLowerCase()}`), 'success');
        setSelectedFraudReportDetail(null);
        setFraudReportAdminNotes('');
        fetchDbState();
      } else {
        const d = await res.json().catch(() => ({}));
        showToast(d.error || 'Status update failed', 'error');
      }
    } catch (e) { showToast(t('Error updating fraud report', 'धोखाधड़ी रिपोर्ट अपडेट करने में त्रुटि', 'জালিয়াতি রিপোর্ট আপডেট করতে সমস্যা হয়েছে'), 'error'); }
  };

  // ----------------------------------------------------
  // STOCKIST APP LOGIC
  // ----------------------------------------------------

  const loadStockistData = async () => {
    if (!currentUser) return;
    try {
      // 1. Fetch stockist profile details
      const pRes = await fetch(`${API_BASE}/stockists/by-user/${currentUser.id}`);
      if (!pRes.ok) {
        setStockistProfile(null);
        return;
      }
      const pData = await pRes.json().catch(() => ({}));
      setStockistProfile({
        ...pData,
        prep_eta_minutes: pData.prep_eta_minutes ?? 15,
        delivery_radius_km: pData.delivery_radius_km ?? 5.0,
        opening_time: pData.opening_time || '09:00',
        closing_time: pData.closing_time || '17:00'
      });

      // 2. Load stockist orders
      const oRes = await fetch(`${API_BASE}/orders?stockistId=${pData.id}`);
      const oData = await oRes.json().catch(() => ({}));
      if (oRes.ok && Array.isArray(oData)) setStockistOrders(oData);

      // 3. Load stockist inventory products
      const prRes = await fetch(`${API_BASE}/products?stockistId=${pData.id}`);
      const prData = await prRes.json().catch(() => ({}));
      if (prRes.ok && Array.isArray(prData)) setStockistProducts(prData);

      // 4. Load approved vendor list for this stockist (§12 many-to-many)
      const vRes = await fetch(`${API_BASE}/stockists/${pData.id}/vendors`);
      const vData = await vRes.json().catch(() => ({}));
      setStockistApprovedVendors(prev => asList(vRes, vData, prev || []));
      if (Array.isArray(vData) && vData.length > 0 && !selectedRestockVendorId) {
        setSelectedRestockVendorId(vData[0].id);
      }

      // Save all available vendors list too for selection
      const allVRes = await fetch(`${API_BASE}/stockists/${pData.id}/available-vendors`);
      const allVData = await allVRes.json().catch(() => ({}));
      setStockistAvailableVendors(prev => asList(allVRes, allVData, prev || []));

      // Fetch stockist stats
      const statsRes = await fetch(`${API_BASE}/stockists/${pData.id}/stats`);
      if (statsRes.ok) {
        const statsData = await statsRes.json().catch(() => ({}));
        setStockistAnalytics(statsData);
      }
    } catch (err) {
      console.error('Error loading stockist details:', err);
    }
  };

  const handleRejectOrder = (orderId) => {
    setRejectOrderModal(orderId);
  };

  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    if (offlineMode) {
      // Store in offline queue
      const updatedQueue = [...offlineQueue, { orderId, status: newStatus, timestamp: new Date().toLocaleTimeString() }];
      setOfflineQueue(updatedQueue);
      
      // Update local orders list instantly for visual feedback
      setStockistOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
      showToast(t(`Offline Mode: Action queued locally`, `ऑफ़लाइन मोड: कार्रवाई फ़ोन में सेव हो गई`, `অফলাইন মোড: কাজটি ফোনে জমা রাখা হয়েছে`), 'warning');
      return;
    }

    try {
      const payload = { status: newStatus };
      const res = await fetch(`${API_BASE}/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json().catch(() => ({}));
      logApi('PATCH', `/orders/${orderId}/status`, payload, res.status, data);

      if (res.ok) {
        showToast(t(`Order status updated to ${newStatus}`, `ऑर्डर की स्थिति ${newStatus} पर अपडेट हुई`, `অর্ডারের অবস্থা ${newStatus}-এ আপডেট হয়েছে`));
        loadStockistData();

      } else {
        showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
      }
    } catch (err) {
      showToast(t('Server update error', 'सर्वर अपडेट त्रुटि', 'সার্ভার আপডেট সমস্যা'), 'error');
    }
  };

  const handleSyncOfflineQueue = async () => {
    let queue = offlineQueue;
    if (!queue || queue.length === 0) {
      try {
        const saved = localStorage.getItem('beniffy_offline_queue') || localStorage.getItem('fastnet_offline_queue');
        if (saved) queue = JSON.parse(saved);
      } catch (e) {}
    }
    if (!queue || queue.length === 0) return;
    try {
      const payload = { updates: queue };
      const authToken = localStorage.getItem('token') || '';
      const headers = { 'Content-Type': 'application/json' };
      if (authToken) headers['Authorization'] = `Bearer ${authToken}`;
      const res = await fetch(`${API_BASE}/orders/sync`, {
        method: 'POST',
        headers,
        body: JSON.stringify(payload)
      });
      const data = await res.json().catch(() => ({}));
      logApi('POST', '/orders/sync', payload, res.status, data);

      if (res.ok) {
        if (data.failed_count > 0) {
          showToast(t(`Synced ${data.synced_count} offline actions; ${data.failed_count} could not be applied (${(data.results || []).filter(r => !r.ok).map(r => r.error).filter(Boolean)[0] || 'rejected'}).`, `${data.synced_count} ऑफ़लाइन काम सिंक हुए; ${data.failed_count} लागू नहीं हो सके (${(data.results || []).filter(r => !r.ok).map(r => r.error).filter(Boolean)[0] || 'अस्वीकृत'})।`, `${data.synced_count}টি অফলাইন কাজ সিঙ্ক হয়েছে; ${data.failed_count}টি প্রয়োগ করা যায়নি (${(data.results || []).filter(r => !r.ok).map(r => r.error).filter(Boolean)[0] || 'বাতিল'})।`), 'warning');
        } else {
          showToast(t(`Synced ${data.synced_count} offline actions successfully!`, `${data.synced_count} ऑफ़लाइन काम सफलतापूर्वक सिंक हो गए!`, `${data.synced_count}টি অফলাইন কাজ সফলভাবে সিঙ্ক হয়েছে!`));
        }
        setOfflineQueue([]);
        localStorage.removeItem('beniffy_offline_queue');
        localStorage.removeItem('fastnet_offline_queue');
        loadStockistData();

      } else {
        showToast(t('Sync failed', 'सिंक विफल रहा', 'সিঙ্ক ব্যর্থ হয়েছে'), 'error');
      }
    } catch (err) {
      showToast(t('Connection to server failed during sync', 'सिंक करते समय सर्वर से कनेक्शन टूट गया', 'সিঙ্ক করার সময় সার্ভারের সাথে সংযোগ বিচ্ছিন্ন হয়েছে'), 'error');
    }
  };

  syncOfflineQueueRef.current = handleSyncOfflineQueue;

  useEffect(() => {
    const handleOnline = () => {
      setOfflineMode(false);
      setTimeout(() => {
        if (syncOfflineQueueRef.current) {
          syncOfflineQueueRef.current();
        }
      }, 300);
    };
    const handleOffline = () => {
      setOfflineMode(true);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setOfflineMode(true);
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const handlePurchaseStock = async (productId, quantity, vendorId = null) => {
    if (!stockistProfile) return;
    try {
      const payload = {
        stockistId: stockistProfile.id,
        items: [{ productId, quantity: parseInt(quantity, 10) }],
        vendorId
      };
      const res = await fetch(`${API_BASE}/stockists/restock`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json().catch(() => ({}));
      logApi('POST', '/stockists/restock', payload, res.status, data);

      if (res.ok) {
        showToast(t('Stock purchased and added from Wholesaler!', 'थोक विक्रेता से स्टॉक खरीदकर जोड़ा गया!', 'পাইকারি বিক্রেতার থেকে স্টক কিনে যোগ করা হয়েছে!'));
        loadStockistData();
      } else {
        showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
      }
    } catch (err) {
      showToast(t('Network error on restock', 'स्टॉक जोड़ने में नेटवर्क त्रुटि', 'স্টক যোগ করতে নেটওয়ার্ক সমস্যা'), 'error');
    }
  };

  // ----------------------------------------------------
  // ADMIN DASHBOARD LOGIC
  // ----------------------------------------------------

  const handleRejectKyc = async (userId, reason) => {
    setKycActionError('');
    if (reason.length < 5) {
      setKycActionError('Rejection reason must be at least 5 characters');
      if (kycActionReasonRef.current) kycActionReasonRef.current.focus();
      showToast(t('Rejection reason must be at least 5 characters', 'अस्वीकृति का कारण कम से कम 5 अक्षरों का होना चाहिए', 'বাতিলের কারণ কমপক্ষে ৫ অক্ষরের হতে হবে'), 'error');
      return;
    }
    if (!reason) { showToast(t('Reason is required for rejection', 'अस्वीकृति के लिए कारण आवश्यक है', 'বাতিল করার কারণ প্রয়োজন'), 'error'); return; }
    try {
      const res = await fetch(`${API_BASE}/admin/kyc/${userId}/reject`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        showToast(t('KYC rejected', 'KYC अस्वीकृत', 'KYC বাতিল হয়েছে'));
        setShowKycActionModal(false);
        fetchDbState();
      } else {
        showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
      }
    } catch (e) { showToast(t('Server error rejecting KYC', 'KYC अस्वीकार करने में सर्वर त्रुटि', 'KYC বাতিল করতে সার্ভার সমস্যা'), 'error'); }
  };

  const handleBlacklistKycUser = async (userId, reason) => {
    setKycActionError('');
    if (!reason) { 
      setKycActionError('Reason is required for blacklisting');
      if (kycActionReasonRef.current) kycActionReasonRef.current.focus();
      showToast(t('Reason is required for blacklisting', 'ब्लैकलिस्ट करने के लिए कारण आवश्यक है', 'ব্ল্যাকলিস্ট করার কারণ প্রয়োজন'), 'error'); 
      return; 
    }
    try {
      const res = await fetch(`${API_BASE}/admin/kyc/${userId}/blacklist`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        showToast(t('User blacklisted', 'उपयोगकर्ता ब्लैकलिस्ट किया गया', 'ব্যবহারকারী ব্ল্যাকলিস্ট হয়েছেন'));
        setShowKycActionModal(false);
        fetchDbState();
      } else {
        showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
      }
    } catch (e) { showToast(t('Server error blacklisting user', 'उपयोगकर्ता ब्लैकलिस्ट करने में सर्वर त्रुटि', 'ব্যবহারকারী ব্ল্যাকলিস্ট করতে সার্ভার সমস্যা'), 'error'); }
  };

  const handleRestoreAccount = async (user) => {
    const isLead = user.source === 'LEAD';
    const userId = user.user_id || user.id;

    if (!userId) {
      showToast(t('No user ID found for this record', 'इस रिकॉर्ड के लिए कोई उपयोगकर्ता आईडी नहीं मिली', 'এই রেকর্ডের জন্য কোনো ব্যবহারকারী আইডি পাওয়া যায়নি'), 'error');
      return;
    }

    triggerConfirmModal(
      t('Restore Account?', 'खाता पुनर्स्थापित करें?', 'অ্যাকাউন্ট পুনরুদ্ধার করবেন?'),
      isLead 
        ? t(`Move ${user.name || 'this lead'} back to New leads? You can contact them again.`, `क्या ${user.name || 'इस लीड'} को वापस नए लीड में ले जाएं? आप उनसे फिर से संपर्क कर सकते हैं।`, `কী ${user.name || 'এই লিড'} কে আবার নতুন লিড এ নিয়ে যাবেন? আপনি তাদের সাথে আবার যোগাযোগ করতে পারেন।`)
        : t(`Restore account for ${user.name || 'this user'}? They will be able to log in and submit updated documents.`, `क्या ${user.name || 'इस उपयोगकर्ता'} का खाता पुनर्स्थापित करें? वे लॉग इन कर सकेंगे और अद्यतन दस्तावेज़ जमा कर सकेंगे।`, `${user.name || 'এই ব্যবহারকারী'} অ্যাকাউন্ট পুনরুদ্ধার করবেন? তারা লগ ইন করতে এবং আপডেট করা নথি জমা দিতে সক্ষম হবে।`),
      async () => {
        try {
          if (isLead) {
            const res = await fetch(`${API_BASE}/admin/partner-leads/${userId}/status`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ status: 'NEW', reason: 'Reconsidered' })
            });
            const data = await res.json().catch(() => ({}));
            if (res.ok) {
              showToast(t('Lead restored to NEW', 'लीड वापस नया की गई', 'লিড আবার নতুন করা হয়েছে'));
              fetchDbState();
              setBlacklistedUsers(prev => prev.filter(u => (u.user_id || u.id) !== userId));
            } else {
              showToast(data.message || data.error || `Restore failed (${res.status})`, 'error');
            }
          } else {
            const adminId = currentUser?.role === 'ADMIN' ? currentUser.id : 'u-admin1';
            const res = await fetch(`${API_BASE}/admin/blacklist/${userId}/restore`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token') || ''}`,
                'x-admin-user-id': adminId,
                'x-admin-id': adminId
              }
            });
            const data = await res.json().catch(() => ({}));
            if (res.ok) {
              showToast(t('Account restored to pending review', 'खाता वापस समीक्षा के लिए बहाल किया गया', 'অ্যাকাউন্ট আবার পর্যালোচনার জন্য ফেরানো হয়েছে'));
              fetchDbState();
              setBlacklistedUsers(prev => prev.filter(u => (u.user_id || u.id) !== userId));
            } else {
              showToast(data.message || data.error || `Restore failed (${res.status})`, 'error');
            }
          }
        } catch (e) { showToast(t('Server error restoring account', 'खाता बहाल करने में सर्वर त्रुटि', 'অ্যাকাউন্ট ফেরাতে সার্ভার সমস্যা'), 'error'); }
      },
      false,
      t('Yes, restore', 'हाँ, पुनर्स्थापित करें', 'হ্যাঁ, পুনরুদ্ধার করুন'),
      t('Cancel', 'रद्द करें', 'বাতিল করুন')
    );
  };


  const handleRemoveAccountRequest = async (user) => {
    const isLead = user.source === 'LEAD';
    const userId = user.user_id || user.id;

    if (!userId) {
      showToast(t('No user ID found for this record', 'इस रिकॉर्ड के लिए कोई उपयोगकर्ता आईडी नहीं मिली', 'এই রেকর্ডের জন্য কোনো ব্যবহারকারী আইডি পাওয়া যায়নি'), 'error');
      return;
    }

    if (isLead) {
      triggerConfirmModal(
        t('Remove Account', 'खाता निकालें', 'অ্যাকাউন্ট সরান'),
        t(`Permanently delete the lead ${user.name || 'this lead'}? This cannot be undone.`, `क्या ${user.name || 'इस लीड'} को स्थायी रूप से हटा दें? इसे पूर्ववत नहीं किया जा सकता।`, `স্থায়ীভাবে লিড ${user.name || 'এই লিড'} মুছে ফেলবেন? এটি পূর্বাবস্থায় ফেরানো যাবে না।`),
        async () => {
          try {
            const res = await fetch(`${API_BASE}/admin/partner-leads/${userId}`, { method: 'DELETE' });
            const data = await res.json().catch(() => ({}));
            if (res.ok) {
              showToast(t('Lead deleted', 'लीड हटाई गई', 'লিড মুছে ফেলা হয়েছে'));
              fetchDbState();
              setBlacklistedUsers(prev => prev.filter(u => (u.user_id || u.id) !== userId));
            } else {
              showToast(data.message || data.error || `Delete failed (${res.status})`, 'error');
            }
          } catch (e) { showToast(t('Server error deleting lead', 'लीड हटाने में सर्वर त्रुटि', 'লিড মুছতে সার্ভার সমস্যা'), 'error'); }
        },
        true,
        t('Yes, delete', 'हाँ, हटाएं', 'হ্যাঁ, মুছে ফেলুন'),
        t('Cancel', 'रद्द करें', 'বাতিল করুন')
      );
      return;
    }

    try {
      const adminId = currentUser?.role === 'ADMIN' ? currentUser.id : 'u-admin1';
      const res = await fetch(`${API_BASE}/admin/users/${userId}/references`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token') || ''}`,
          'x-admin-user-id': adminId,
          'x-admin-id': adminId
        }
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        const refs = data.reference_count || 0;
        let msg = null;
        if (refs === 0) {
          msg = (
            <span>
              {t('Permanently delete', 'क्या आप स्थायी रूप से हटाना चाहते हैं:', 'স্থায়ীভাবে মুছে ফেলতে চান:')} <strong>{user.name || t('this user', 'यह उपयोगकर्ता', 'এই ব্যবহারকারী')}</strong>? {t('They have no orders, points or products. This cannot be undone.', 'इनका कोई ऑर्डर, पॉइंट या उत्पाद नहीं है। इसे वापस नहीं लिया जा सकता।', 'তাঁর কোনো অর্ডার, পয়েন্ট বা পণ্য নেই। এটি আর ফেরত আনা যাবে না।')}
            </span>
          );
        } else {
          const orderCount = data.references_by_table?.orders || 0;
          const pointsCount = data.references_by_table?.points_ledger || 0;
          msg = (
            <span>
              <strong>{user.name || t('this user', 'यह उपयोगकर्ता', 'এই ব্যবহারকারী')}</strong> {t('has', 'के पास', 'এর')} {orderCount} {t(plural(orderCount, 'order', 'orders'), 'ऑर्डर', 'টি অর্ডার')}, {pointsCount} {t(plural(pointsCount, 'points entry', 'points entries'), 'पॉइंट्स एंट्री', 'টি পয়েন্ট এন্ট্রি')} {t('and other records. Their account will be released rather than deleted. Their history is kept, and they can register again from scratch with the same phone number.', 'और अन्य रिकॉर्ड हैं। इनका खाता हटाने के बजाय मुक्त कर दिया जाएगा। पुराना रिकॉर्ड बना रहेगा, और वे इसी फ़ोन नंबर से फिर से नया पंजीकरण कर सकते हैं।', 'এবং অন্যান্য রেকর্ড আছে। তাঁর অ্যাকাউন্ট মুছে ফেলার বদলে মুক্ত করা হবে। পুরনো ইতিহাস থাকবে, এবং তিনি একই ফোন নম্বরে নতুন করে রেজিস্ট্রেশন করতে পারবেন।')}
            </span>
          );
        }
        
        triggerConfirmModal(
          t('Remove Account', 'खाता हटाएं', 'অ্যাকাউন্ট সরান'),
          msg,
          async () => {
            let delRes, delData;
            try {
              delRes = await fetch(`${API_BASE}/admin/users/${userId}/account`, {
                method: 'DELETE',
                headers: {
                  'Authorization': `Bearer ${localStorage.getItem('token') || ''}`,
                  'x-admin-user-id': adminId,
                  'x-admin-id': adminId
                }
              });
              delData = await delRes.json().catch(() => ({}));
            } catch (e) {
              console.error(e);
              showToast(t('Server error removing account', 'खाता हटाने में सर्वर त्रुटि', 'অ্যাকাউন্ট সরাতে সার্ভার সমস্যা'), 'error');
              return;
            }

            if (delRes.ok) {
              showToast(t('Account removed. This number can register again.', 'खाता हटा दिया गया। यह नंबर फिर से पंजीकरण कर सकता है।', 'অ্যাকাউন্ট সরানো হয়েছে। এই নম্বরটি আবার নিবন্ধন করতে পারে।'));
              fetchDbState();
              setBlacklistedUsers(prev => prev.filter(u => (u.user_id || u.id) !== userId));
            } else {
              showToast(delData.error || 'Failed to remove account', 'error');
            }
          }
        );
      } else {
        showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
      }
    } catch (e) {
      showToast(t('Server error checking account references', 'खाते के रिकॉर्ड जांचने में सर्वर त्रुटि', 'অ্যাকাউন্টের রেকর্ড যাচাই করতে সার্ভার সমস্যা'), 'error');
    }
  };

  const handlePatchStockistAction = async (stockistId, action, reason, days) => {
    try {
      const res = await fetch(`${API_BASE}/admin/stockists/${stockistId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, reason, days })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        showToast(t(`Stockist status updated: ${action}`, `दुकानदार की स्थिति अपडेट हुई: ${action}`, `দোকানদারের অবস্থা আপডেট হয়েছে: ${action}`));
        fetchDbState();
      } else {
        showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
      }
    } catch (e) { showToast(t('Error updating stockist', 'दुकानदार अपडेट करने में त्रुटि', 'দোকানদার আপডেট করতে সমস্যা হয়েছে'), 'error'); }
  };

  const handleFetchStockistCodCommission = async (stockistId) => {
    try {
      const res = await fetch(`${API_BASE}/admin/stockists/${stockistId}/cod-commission`);
      if (res.ok) {
        const data = await res.json().catch(() => ({}));
        setStockistCodData(data);
      }
    } catch (e) { console.error('Error fetching COD commission:', e); }
  };

  const handleMarkCodCommissionPaid = async (stockistId, date) => {
    try {
      const res = await fetch(`${API_BASE}/admin/stockists/${stockistId}/cod-commission/mark-paid`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ date })
      });
      if (res.ok) {
        showToast(t('COD Commission marked as paid!', 'COD कमीशन पेड चिह्नित किया गया!', 'COD কমিশন পরিশোধিত চিহ্নিত হয়েছে!'));
        handleFetchStockistCodCommission(stockistId);
      }
    } catch (e) { showToast(t('Error marking COD paid', 'COD पेड चिह्नित करने में त्रुटि', 'COD পরিশোধিত চিহ্নিত করতে সমস্যা হয়েছে'), 'error'); }
  };

  
  const openKycApproveModal = async (user, highFlags = []) => {
    setKycApproveUser(user);
    setKycApproveHighFlags(highFlags);
    setKycApproveVendors(null);
    setShowKycApproveModal(true);
    
    try {
      const res = await fetch(`${API_BASE}/admin/vendors/load?region_id=${user.region_id}`, { headers: { 'X-Admin-Action': 'true' } });
      if (res.ok) {
        let data = await res.json().catch(() => ({}));
        data.sort((a, b) => a.stockist_count - b.stockist_count);
        setKycApproveVendors(data);
        if (data.length > 0) {
          setKycApproveSelectedVendor(data[0].id);
        } else {
          setKycApproveSelectedVendor('');
        }
      } else {
        setKycApproveVendors([]);
      }
    } catch (e) {
      showToast(t('Failed to load vendors', 'थोक विक्रेता लोड नहीं हो सके', 'পাইকারি বিক্রেতা লোড করা যায়নি'), 'error');
      setKycApproveVendors([]);
    }
  };

  const handleApproveKyc = async (userId, vendorId) => {
    // Select vendor corresponding to the user's region
    const userToApprove = pendingKyc.find(u => u.id === userId);
    if (!userToApprove) return;

    try {
      const payload = {
        userId,
        vendorId,
        deliveryRadius: userToApprove.region_id === 'r2' ? 6.0 : 3.0,
        minOrderValue: userToApprove.region_id === 'r2' ? 100 : 200
      };
      
      const res = await fetch(`${API_BASE}/admin/approve-kyc`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json().catch(() => ({}));
      logApi('POST', '/admin/approve-kyc', payload, res.status, data);

      if (res.ok) {
        showToast(t('Approved stockist successfully!', 'दुकानदार सफलतापूर्वक स्वीकृत हुआ!', 'দোকানদার সফলভাবে অনুমোদিত হয়েছেন!'));
        fetchDbState();
        fetchAnalytics();
        fetchSetupProgress();
      } else {
        showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
      }
    } catch (err) {
      showToast(t('Admin server error', 'एडमिन सर्वर त्रुटि', 'অ্যাডমিন সার্ভার সমস্যা'), 'error');
    }
  };

  const handleShowUnmaskedId = async (userId) => {
    try {
      const adminId = (currentUser && currentUser.role === 'ADMIN') ? currentUser.id : (currentUser?.id || '');
      const res = await fetch(`${API_BASE}/admin/kyc/${userId}/document`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token') || ''}`,
          'x-admin-user-id': adminId,
          'x-admin-id': adminId
        }
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.id_number) {
        setRevealedIds(prev => ({ ...prev, [userId]: data.id_number }));
      } else {
        showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
      }
    } catch (err) {
      showToast(t('Network error revealing ID', 'आईडी देखने में नेटवर्क त्रुटि', 'আইডি দেখতে নেটওয়ার্ক সমস্যা'), 'error');
    }
  };

  const handleHideUnmaskedId = (userId) => {
    setRevealedIds(prev => {
      const updated = { ...prev };
      delete updated[userId];
      return updated;
    });
  };

  const handleViewDocument = async (u) => {
    try {
      const adminId = (currentUser && currentUser.role === 'ADMIN') ? currentUser.id : (currentUser?.id || '');
      const res = await fetch(`${API_BASE}/admin/kyc/${u.id}/document`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token') || ''}`,
          'x-admin-user-id': adminId,
          'x-admin-id': adminId
        }
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        let docUrl = data.document_photo_url;
        if (!docUrl) {
          let kyc = u.kyc_details || {};
          if (typeof kyc === 'string') {
            try { kyc = JSON.parse(kyc); } catch (e) { kyc = {}; }
          }
          docUrl = kyc.document_photo_url || u.document_photo_url;
        }
        if (!docUrl) {
          showToast(t('No document uploaded for this stockist', 'इस दुकानदार का कोई दस्तावेज़ अपलोड नहीं है', 'এই দোকানদারের কোনো নথি আপলোড করা হয়নি'), 'error');
          return;
        }
        const resolvedUrl = resolveImageUrl(docUrl);
        setSelectedKycDocument({
          url: resolvedUrl,
          userName: u.name,
          idType: data.id_type || u.kyc_id_type || 'ID',
          idNumber: data.id_number || u.kyc_id_number || ''
        });
        setShowKycDocumentModal(true);
      } else {
        showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
      }
    } catch (err) {
      showToast(t('Network error fetching document', 'दस्तावेज़ लाने में नेटवर्क त्रुटि', 'নথি আনতে নেটওয়ার্ক সমস্যা'), 'error');
    }
  };

  const handleSaveCommissionRate = async () => {
    if (!configRegion) {
      showToast(t('Choose a region', 'क्षेत्र चुनें', 'অঞ্চল নির্বাচন করুন'), 'error');
      return;
    }
    try {
      const payload = {
        category: configCategory,
        ratePercent: parseFloat(configRate),
        regionId: configRegion
      };
      const res = await fetch(`${API_BASE}/admin/commission-rates`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json().catch(() => ({}));
      logApi('POST', '/admin/commission-rates', payload, res.status, data);

      if (res.ok) {
        showToast(t('Commission rate updated!', 'कमीशन दर अपडेट हुई!', 'কমিশন হার আপডেট হয়েছে!'));
        fetchDbState();
      } else {
        showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
      }
    } catch (err) {
      showToast(t('Network error', 'नेटवर्क त्रुटि', 'নেটওয়ার্ক সমস্যা'), 'error');
    }
  };

  const handleCompleteRedemption = async (ledgerId) => {
    try {
      const payload = { ledgerId };
      const res = await fetch(`${API_BASE}/admin/complete-redemption`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json().catch(() => ({}));
      logApi('POST', '/admin/complete-redemption', payload, res.status, data);

      if (res.ok) {
        showToast(t('Redemption sync logged in billing system successfully!', 'बिलिंग सिस्टम में रिडेम्पशन सिंक दर्ज हो गया!', 'বিলিং সিস্টেমে রিডেম্পশন সিঙ্ক নথিভুক্ত হয়েছে!'));
        fetchDbState();

      } else {
        showToast(t('Failed to complete', 'पूरा करने में विफल', 'সম্পন্ন করা যায়নি'), 'error');
      }
    } catch (err) {
      showToast(t('Network error', 'नेटवर्क त्रुटि', 'নেটওয়ার্ক সমস্যা'), 'error');
    }
  };

  const handleCreateVendor = () => {
    const name = adminNewVendor.trim();
    if (name.length < 2) {
      showToast(t('Wholesaler name must be at least 2 characters.', 'थोक विक्रेता का नाम कम से कम 2 अक्षरों का होना चाहिए।', 'পাইকারি বিক্রেতার নাম কমপক্ষে ২ অক্ষরের হতে হবে।'), 'error');
      return;
    }
    if (!selectedRegionId) {
      showToast(t('Region is required.', 'क्षेत्र आवश्यक है।', 'অঞ্চল প্রয়োজন।'), 'error');
      return;
    }
    const regionName = regions.find(r => r.id === selectedRegionId)?.name || selectedRegionId;

    triggerConfirmModal(
      t('Confirm Registration', 'पंजीकरण की पुष्टि करें', 'নিবন্ধন নিশ্চিত করুন'),
      <>{t('Register wholesaler', 'थोक विक्रेता पंजीकृत करें:', 'পাইকারি বিক্রেতা নিবন্ধন করবেন:')} <strong>{name}</strong> {t('in region', 'क्षेत्र में:', 'অঞ্চলে:')} <strong>{regionName}</strong>?</>,
      async () => {
        try {
          const payload = { name, regionId: selectedRegionId };
          const res = await adminFetch('/admin/vendors', {
            method: 'POST',
            body: JSON.stringify(payload)
          });
          const data = await res.json().catch(() => ({}));
          logApi('POST', '/admin/vendors', payload, res.status, data);

          if (res.ok) {
            showToast(t(`Wholesaler ${name} registered!`, `थोक विक्रेता ${name} पंजीकृत हो गए!`, `পাইকারি বিক্রেতা ${name} নিবন্ধিত হয়েছেন!`));
            setAdminNewVendor('');
            fetchAdminVendors(showInactiveVendorsRef.current);
            fetchDbState();
            fetchSetupProgress();
          } else {
            showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
          }
        } catch (err) {
          showToast(t('Network error', 'नेटवर्क त्रुटि', 'নেটওয়ার্ক সমস্যা'), 'error');
        }
      },
      false,
      'Yes, Register',
      'No'
    );
  };

  const handleDeactivateVendor = async (vendor) => {
    try {
      const refRes = await adminFetch(`/admin/vendors/${vendor.id}/references`);
      const { reference_count } = await refRes.json().catch(() => ({}));

      let message;
      if (reference_count === 0) {
        message = t(
          `Deactivate ${vendor.name}? It will no longer appear when assigning a wholesaler to shopkeepers. You can reactivate it any time.`,
          `क्या आप ${vendor.name} को निष्क्रिय करना चाहते हैं? दुकानदारों को थोक व्यापारी सौंपते समय यह अब दिखाई नहीं देगा। आप इसे किसी भी समय पुनः सक्रिय कर सकते हैं।`,
          `${vendor.name} কে নিষ্ক্রিয় করবেন? দোকানদারদের কাছে পাইকারি বিক্রেতা বরাদ্দ করার সময় এটি আর প্রদর্শিত হবে না। আপনি যে কোনো সময় এটি পুনরায় সক্রিয় করতে পারেন।`
        );
      } else {
        message = t(
          `Deactivate ${vendor.name}? ${reference_count} ${plural(reference_count, 'shopkeeper', 'shopkeepers')} keep this supplier, but it cannot be assigned to anyone new. You can reactivate it any time.`,
          `क्या आप ${vendor.name} को निष्क्रिय करना चाहते हैं? ${reference_count} दुकानदार इस आपूर्तिकर्ता को रखते हैं, लेकिन इसे किसी नए को सौंपा नहीं जा सकता है। आप इसे किसी भी समय पुनः सक्रिय कर सकते हैं।`,
          `${vendor.name} কে নিষ্ক্রিয় করবেন? ${reference_count} জন দোকানদার এই সরবরাহকারী রাখেন, তবে এটি নতুন কাউকে বরাদ্দ করা যাবে না। আপনি যে কোনো সময় এটি পুনরায় সক্রিয় করতে পারেন।`
        );
      }

      triggerConfirmModal(
        t('Confirm Deactivation', 'निष्क्रिय करने की पुष्टि करें', 'নিষ্ক্রিয়করণ নিশ্চিত করুন'),
        message,
        async () => {
          try {
            const res = await adminFetch(`/admin/vendors/${vendor.id}`, {
              method: 'PATCH',
              body: JSON.stringify({ is_active: false })
            });
            const data = await res.json().catch(() => ({}));
            if (res.ok) {
              if (!showInactiveVendors) {
                showToast(t(
                  `${vendor.name} deactivated. Tick Show inactive to see it`,
                  `${vendor.name} निष्क्रिय। इसे देखने के लिए निष्क्रिय दिखाएं पर टिक करें`,
                  `${vendor.name} নিষ্ক্রিয় করা হয়েছে। এটি দেখতে নিষ্ক্রিয় দেখান টিক দিন`
                ));
              } else {
                showToast(t(`${vendor.name} deactivated.`, `${vendor.name} निष्क्रिय।`, `${vendor.name} নিষ্ক্রিয় করা হয়েছে।`));
              }
              fetchAdminVendors(showInactiveVendorsRef.current);
              fetchDbState();
              fetchSetupProgress();
            } else {
              showToast(data.message || data.error || `Request failed (${res.status})`, 'error');
            }
          } catch (err) {
            showToast(t('Network error', 'नेटवर्क त्रुटि', 'নেটওয়ার্ক সমস্যা'), 'error');
          }
        },
        false,
        t('Yes, deactivate', 'हाँ, निष्क्रिय करें', 'হ্যাঁ, নিষ্ক্রিয় করুন'),
        t('Cancel', 'रद्द करें', 'বাতিল করুন')
      );
    } catch (e) { showToast(t('Error checking references', 'रिकॉर्ड जांचने में त्रुटि', 'রেকর্ড যাচাই করতে সমস্যা হয়েছে'), 'error'); }
  };

  const handleRemoveVendor = async (vendor) => {
    try {
      const refRes = await adminFetch(`/admin/vendors/${vendor.id}/references`);
      const { reference_count } = await refRes.json().catch(() => ({}));

      if (reference_count === 0) {
        const message = t(
          `Are you sure you want to delete ${vendor.name}? This permanently deletes it and cannot be undone.`,
          `क्या आप निश्चित रूप से ${vendor.name} को हटाना चाहते हैं? यह इसे स्थायी रूप से हटा देता है और इसे पूर्ववत नहीं किया जा सकता है।`,
          `আপনি কি নিশ্চিত যে আপনি ${vendor.name} কে মুছে ফেলতে চান? এটি স্থায়ীভাবে এটি মুছে ফেলে এবং পূর্বাবস্থায় ফেরানো যাবে না।`
        );
        triggerConfirmModal(
          t('Confirm Deletion', 'हटाने की पुष्टि करें', 'মুছে ফেলা নিশ্চিত করুন'),
          message,
          async () => {
            try {
              const res = await adminFetch(`/admin/vendors/${vendor.id}`, { method: 'DELETE' });
              if (res.ok) {
                showToast(t('Wholesaler deleted', 'थोक व्यापारी हटा दिया गया', 'পাইকারি বিক্রেতা মুছে ফেলা হয়েছে'));
                fetchAdminVendors(showInactiveVendorsRef.current);
                fetchSetupProgress();
              } else {
                const data = await res.json().catch(() => ({}));
                showToast(data.message || data.error || 'Delete failed', 'error');
              }
            } catch (err) {
              showToast(t('Network error', 'नेटवर्क त्रुटि', 'নেটওয়ার্ক সমস্যা'), 'error');
            }
          },
          true,
          t('Yes, delete', 'हाँ, हटाएं', 'হ্যাঁ, মুছে ফেলুন'),
          t('Cancel', 'रद्द करें', 'বাতিল করুন')
        );
      } else {
        const message = t(
          `${vendor.name} is used by ${reference_count} ${plural(reference_count, 'shopkeeper', 'shopkeepers')} and cannot be deleted. Deactivate it instead.`,
          `${vendor.name} का उपयोग ${reference_count} दुकानदार(ओं) द्वारा किया जाता है और इसे हटाया नहीं जा सकता है। इसके बजाय इसे निष्क्रिय करें।`,
          `${vendor.name} ${reference_count} জন দোকানদার ব্যবহার করেন এবং এটি মুছে ফেলা যাবে না। পরিবর্তে এটি নিষ্ক্রিয় করুন।`
        );
        triggerConfirmModal(
          t('Cannot Delete', 'हटा नहीं सकते', 'মুছে ফেলা যাবে না'),
          message,
          () => {},
          false,
          t('OK', 'ठीक है', 'ঠিক আছে'),
          null
        );
      }
    } catch (e) { showToast(t('Error checking references', 'रिकॉर्ड जांचने में त्रुटि', 'রেকর্ড যাচাই করতে সমস্যা হয়েছে'), 'error'); }
  };

  const handleReactivateVendor = async (vendor) => {
    triggerConfirmModal(
      t('Confirm Reactivation', 'पुनः सक्रिय करने की पुष्टि करें', 'পুনরায় সক্রিয়করণ নিশ্চিত করুন'),
      t(
        `Are you sure you want to reactivate ${vendor.name}?`,
        `क्या आप निश्चित रूप से ${vendor.name} को पुनः सक्रिय करना चाहते हैं?`,
        `আপনি কি নিশ্চিত যে আপনি ${vendor.name} কে পুনরায় সক্রিয় করতে চান?`
      ),
      async () => {
        try {
          const res = await adminFetch(`/admin/vendors/${vendor.id}`, {
            method: 'PATCH',
            body: JSON.stringify({ is_active: true })
          });
          const data = await res.json().catch(() => ({}));
          if (res.ok) {
            showToast(t(`Wholesaler ${vendor.name} reactivated.`, `थोक व्यापारी ${vendor.name} पुनः सक्रिय हो गया।`, `পাইকারি বিক্রেতা ${vendor.name} পুনরায় সক্রিয় করা হয়েছে।`));
            fetchAdminVendors(showInactiveVendorsRef.current);
            fetchDbState();
            fetchSetupProgress();
          } else {
            showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
          }
        } catch (err) {
          showToast(t('Network error', 'नेटवर्क त्रुटि', 'নেটওয়ার্ক সমস্যা'), 'error');
        }
      },
      false,
      t('Yes, reactivate', 'हाँ, पुनः सक्रिय करें', 'হ্যাঁ, পুনরায় সক্রিয় করুন'),
      t('Cancel', 'रद्द करें', 'বাতিল করুন')
    );
  };

  const handleEditVendorSave = async () => {
    if (editingVendorName.trim().length < 2) {
      showToast(t('Wholesaler name must be at least 2 characters.', 'थोक विक्रेता का नाम कम से कम 2 अक्षरों का होना चाहिए।', 'পাইকারি বিক্রেতার নাম কমপক্ষে ২ অক্ষরের হতে হবে।'), 'error');
      return;
    }
    if (!editingVendorRegionId) {
      showToast(t('Choose a region', 'क्षेत्र चुनें', 'অঞ্চল নির্বাচন করুন'), 'error');
      return;
    }
    const executeSave = async () => {
      try {
        const payload = {};
        if (editingVendorName.trim() !== editingVendor.name) {
          payload.name = editingVendorName.trim();
        }
        if (editingVendorRegionId !== editingVendor.region_id) {
          payload.region_id = editingVendorRegionId;
        }

        if (Object.keys(payload).length === 0) {
          setEditingVendor(null);
          return;
        }

        const res = await adminFetch(`/admin/vendors/${editingVendor.id}`, {
          method: 'PATCH',
          body: JSON.stringify(payload)
        });
        const data = await res.json().catch(() => ({}));
        if (res.ok) {
          showToast(t('Wholesaler updated successfully.', 'थोक विक्रेता विवरण सफलतापूर्वक अपडेट हुआ।', 'পাইকারি বিক্রেতার তথ্য সফলভাবে আপডেট হয়েছে।'));
          setEditingVendor(null);
          fetchAdminVendors(showInactiveVendorsRef.current);
          fetchDbState();
          fetchSetupProgress();
        } else {
          showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
        }
      } catch (err) {
        showToast(t('Network error', 'नेटवर्क त्रुटि', 'নেটওয়ার্ক সমস্যা'), 'error');
      }
    };

    if (editingVendorRegionId !== editingVendor.region_id) {
      try {
        const refRes = await adminFetch(`/admin/vendors/${editingVendor.id}/references`);
        const { reference_count } = await refRes.json().catch(() => ({}));
        if (reference_count > 0) {
          triggerConfirmModal(
            t('Confirm Region Change', 'क्षेत्र बदलने की पुष्टि करें', 'অঞ্চল পরিবর্তন নিশ্চিত করুন'),
            <><strong>{editingVendor.name}</strong> {t('is assigned to', 'जुड़ा हुआ है', 'যুক্ত আছে')} <strong>{reference_count}</strong> {t(plural(reference_count, 'stockist', 'stockists'), 'दुकानों से', 'টি দোকানের সাথে')}. {t('Are you sure you want to change its region?', 'क्या आप वाकई इसका क्षेत्र बदलना चाहते हैं?', 'আপনি কি সত্যিই এর অঞ্চল পরিবর্তন করতে চান?')}</>,
            executeSave,
            false,
            t('Yes, Change Region', 'हाँ, क्षेत्र बदलें', 'হ্যাঁ, অঞ্চল বদলান'),
            t('Cancel', 'रद्द करें', 'বাতিল করুন')
          );
          return;
        }
      } catch (err) {
        showToast(t('Error checking references', 'रिकॉर्ड जांचने में त्रुटि', 'রেকর্ড যাচাই করতে সমস্যা হয়েছে'), 'error');
        return;
      }
    }
    
    await executeSave();
  };

  const handleSaveStockistCommission = async (stockistId, ratePercent) => {
    try {
      const payload = { stockistId, ratePercent: parseFloat(ratePercent) };
      const res = await fetch(`${API_BASE}/admin/stockist-commission-rates`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json().catch(() => ({}));
      logApi('POST', '/admin/stockist-commission-rates', payload, res.status, data);
      if (res.ok) {
        showToast(t('Shop commission override updated successfully!', 'दुकान कमीशन ओवरराइड सफलतापूर्वक अपडेट हुआ!', 'দোকানের কমিশন ওভাররাইড সফলভাবে আপডেট হয়েছে!'));
        fetchDbState();
      } else {
        showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
      }
    } catch (err) {
      showToast(t('Network error saving override', 'ओवरराइड सहेजने में नेटवर्क त्रुटि', 'ওভাররাইড সংরক্ষণে নেটওয়ার্ক সমস্যা'), 'error');
    }
  };

  const handleSavePointsEarnConfig = async (regionId, stockistId, earnRatePercent) => {
    try {
      const payload = { regionId, stockistId: stockistId || null, earnRatePercent: parseFloat(earnRatePercent) };
      const res = await fetch(`${API_BASE}/admin/points-earn-config`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json().catch(() => ({}));
      logApi('POST', '/admin/points-earn-config', payload, res.status, data);
      if (res.ok) {
        showToast(t('Points earn config updated successfully!', 'पॉइंट्स कमाई सेटिंग सफलतापूर्वक अपडेट हुई!', 'পয়েন্ট আয়ের সেটিং সফলভাবে আপডেট হয়েছে!'));
        fetchDbState();
      } else {
        showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
      }
    } catch (err) {
      showToast(t('Network error saving points config', 'पॉइंट्स सेटिंग सहेजने में नेटवर्क त्रुटि', 'পয়েন্ট সেটিং সংরক্ষণে নেটওয়ার্ক সমস্যা'), 'error');
    }
  };

  const handleAssignVendorToStockist = async (stockistId, vendorId) => {
    try {
      const payload = { stockistId, vendorId };
      const res = await fetch(`${API_BASE}/admin/stockist-vendors`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json().catch(() => ({}));
      logApi('POST', '/admin/stockist-vendors', payload, res.status, data);
      if (res.ok) {
        showToast(t('Wholesaler approved and assigned to shop!', 'थोक विक्रेता स्वीकृत होकर दुकान से जुड़ गए!', 'পাইকারি বিক্রেতা অনুমোদিত হয়ে দোকানের সাথে যুক্ত হয়েছেন!'));
        fetchDbState();
      } else {
        showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
      }
    } catch (err) {
      showToast(t('Network error assigning wholesaler', 'थोक विक्रेता जोड़ने में नेटवर्क त्रुटि', 'পাইকারি বিক্রেতা যুক্ত করতে নেটওয়ার্ক সমস্যা'), 'error');
    }
  };

  const handleFlagAnomaly = async (anomalyId) => {
    try {
      const res = await fetch(`${API_BASE}/admin/anomalies/${anomalyId}/flag`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      const data = await res.json().catch(() => ({}));
      logApi('POST', `/admin/anomalies/${anomalyId}/flag`, null, res.status, data);
      if (res.ok) {
        showToast(t('Stockist account flagged for review.', 'दुकानदार खाता समीक्षा के लिए चिह्नित किया गया।', 'দোকানদারের অ্যাকাউন্ট পর্যালোচনার জন্য চিহ্নিত হয়েছে।'));
        fetchDbState();
      } else {
        showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
      }
    } catch (err) {
      showToast(t('Network error flagging anomaly', 'विसंगति चिह्नित करने में नेटवर्क त्रुटि', 'অসঙ্গতি চিহ্নিত করতে নেটওয়ার্ক সমস্যা'), 'error');
    }
  };

  const handleSwitchToDelivery = async (orderId) => {
    try {
      const res = await fetch(`${API_BASE}/orders/${orderId}/fulfillment`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fulfillmentType: 'DELIVERY' })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        showToast(t('Switched to delivery! Payouts updated.', 'डिलीवरी में बदला गया! भुगतान अपडेट हो गए।', 'ডেলিভারিতে পরিবর্তন করা হয়েছে! পেআউট আপডেট হয়েছে।'));
        if (checkoutResult) {
          setCheckoutResult(prev => {
            const updatedOrders = prev.orders.map(o => o.id === orderId ? data.order : o);
            return { ...prev, orders: updatedOrders };
          });
        }
        loadCustomerData();
      } else {
        showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
      }
    } catch (err) {
      showToast(t('Fulfillment service error', 'पूर्ति सेवा में त्रुटि', 'ডেলিভারি পরিষেবায় সমস্যা হয়েছে'), 'error');
    }
  };

  const handleSavePickupSlot = async (orderId, slot) => {
    try {
      const res = await fetch(`${API_BASE}/orders/${orderId}/fulfillment`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pickupSlot: slot })
      });
      if (res.ok) {
        showToast(t('Pickup slot confirmed!', 'पिकअप समय की पुष्टि हो गई!', 'পিকআপের সময় নিশ্চিত হয়েছে!'));
        if (checkoutResult) {
          const data = await res.json().catch(() => ({}));
          setCheckoutResult(prev => {
            const updatedOrders = prev.orders.map(o => o.id === orderId ? data.order : o);
            return { ...prev, orders: updatedOrders };
          });
        }
        loadCustomerData();
      } else {
        const data = await res.json().catch(() => ({}));
        showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
      }
    } catch (err) {
      showToast(t('Fulfillment service error', 'पूर्ति सेवा में त्रुटि', 'ডেলিভারি পরিষেবায় সমস্যা হয়েছে'), 'error');
    }
  };

  const handleSaveFeedback = async (role) => {
    if (!submittingFeedbackOrder) return;
    try {
      const payload = {
        orderId: submittingFeedbackOrder.id,
        rating: feedbackRating,
        reason: feedbackReason,
        reportFlag: reportFlag,
        targetId: role === 'CUSTOMER' ? submittingFeedbackOrder.stockist_id : submittingFeedbackOrder.customer_id,
        targetRole: role === 'CUSTOMER' ? 'STOCKIST' : 'CUSTOMER',
        targetName: role === 'CUSTOMER'
          ? (submittingFeedbackOrder.stockist_name || 'Stockist')
          : (submittingFeedbackOrder.customer_name || t('Customer', 'ग्राहक', 'ক্রেতা'))
      };
      const res = await fetch(`${API_BASE}/feedback`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
        },
        body: JSON.stringify(payload)
      });
      const data = await res.json().catch(() => ({}));
      logApi('POST', '/feedback', payload, res.status, data);
      if (res.ok) {
        showToast(t('Feedback submitted', 'प्रतिक्रिया जमा की गई', 'মতামত জমা দেওয়া হয়েছে'));
        setSubmittingFeedbackOrder(null);
        setFeedbackRating(5);
        setFeedbackReason('');
        setReportFlag(false);
        loadCustomerData();
        loadStockistData();
        fetchDbState();
      } else {
        showToast(data.error || data.message || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
      }
    } catch (err) {
      showToast(t('Network error submitting feedback', 'प्रतिक्रिया भेजने में नेटवर्क त्रुटि', 'মতামত পাঠাতে নেটওয়ার্ক সমস্যা'), 'error');
    }
  };

  const handleReorder = async (order) => {
    try {
      const targetStockist = customerStockists.find(s => s.id === order.stockist_id);
      if (!targetStockist) {
        showToast(t('Store is no longer active in your area', 'यह दुकान अब आपके क्षेत्र में सक्रिय नहीं है', 'এই দোকানটি এখন আর আপনার এলাকায় সক্রিয় নেই'), 'error');
        return;
      }
      setSelectedStockist(targetStockist);
      
      const res = await fetch(`${API_BASE}/products?regionId=${currentUser.region_id}&stockistId=${targetStockist.id}&customer=true`);
      if (!res.ok) {
        showToast(t('Failed to load store products', 'दुकान का सामान लोड नहीं हो सका', 'দোকানের পণ্য লোড করা যায়নি'), 'error');
        return;
      }
      const currentProds = await res.json().catch(() => ({}));
      
      const newCart = [];
      let omittedCount = 0;
      
      order.items.forEach(pastItem => {
        const currentProd = currentProds.find(p => p.id === pastItem.product_id);
        if (currentProd && currentProd.stock_qty > 0) {
          const qty = Math.min(pastItem.quantity, currentProd.stock_qty);
          newCart.push({
            product: currentProd,
            quantity: qty,
            stockistId: targetStockist.id,
            stockistName: targetStockist.name
          });
          if (qty < pastItem.quantity) {
            omittedCount++;
          }
        } else {
          omittedCount++;
        }
      });
      
      if (newCart.length === 0) {
        showToast(t('All items from this past order are out of stock', 'इस पुराने ऑर्डर का सारा सामान अभी खत्म है', 'এই পুরনো অর্ডারের সব জিনিস এখন শেষ'), 'error');
        return;
      }
      
      setCustomerCarts(prev => {
        const sid = targetStockist.id;
        const cart = prev[sid] || { stockistId: sid, stockistName: targetStockist.name, items: [], createdAt: Date.now() };
        const next = { ...prev, [sid]: { ...cart, items: newCart } };
        return enforceCartLimit(next, sid);
      });
      setCustomerAppTab('store');
      if (omittedCount > 0) {
        showToast(t(`Cart refilled! Omitted ${omittedCount} out-of-stock items.`, `कार्ट फिर से भर गया! स्टॉक से बाहर ${omittedCount} आइटम छोड़े गए।`, `কার্ট আবার ভরা হয়েছে! স্টকে না থাকা ${omittedCount}টি জিনিস বাদ দেওয়া হয়েছে।`), 'warning');
      } else {
        showToast(t('Cart refilled with past order items!', 'पुराने ऑर्डर का सामान कार्ट में जुड़ गया!', 'পুরনো অর্ডারের জিনিস কার্টে যোগ হয়েছে!'), 'success');
      }
    } catch (err) {
      showToast(t('Reorder failed', 'दोबारा ऑर्डर नहीं हो सका', 'পুনরায় অর্ডার করা যায়নি'), 'error');
    }
  };

  const handleAddNewProduct = async () => {
    if (!newProdName || newProdName.trim().length < 2) {
      showToast(t('Product name must be at least 2 characters', 'उत्पाद का नाम कम से कम 2 अक्षरों का होना चाहिए', 'পণ্যের নাম কমপক্ষে 2 অক্ষরের হতে হবে'), 'error');
      return;
    }
    if (!newProdPrice || !newProdInitialStock) {
      showToast(t('Please fill all required product fields', 'कृपया उत्पाद के सभी ज़रूरी विवरण भरें', 'দয়া করে পণ্যের সব প্রয়োজনীয় তথ্য দিন'), 'error');
      return;
    }
    if (!newProdBillFile) {
      showToast(t("New SKUs require a bill photo. Please select a photo.", "नए उत्पाद के लिए बिल फोटो ज़रूरी है। कृपया फोटो चुनें।", "নতুন পণ্যের জন্য বিলের ছবি প্রয়োজন। দয়া করে ছবি বেছে নিন।"), 'error');
      return;
    }
    if (newProdBillFile.size > 8 * 1024 * 1024) {
      showToast(t("Bill photo exceeds 8 MB limit.", "बिल फोटो 8 MB सीमा से बड़ी है।", "বিলের ছবি ৮ MB সীমার বেশি।"), 'error');
      return;
    }

    try {
      const formData = new FormData();
      formData.append('bill_photo', newProdBillFile);
      if (newProdImageFile) {
        formData.append('imageFile', newProdImageFile);
      }
      formData.append('name', newProdName);
      formData.append('description', newProdDescription || '');
      formData.append('price', parseFloat(newProdPrice));
      formData.append('costPrice', newProdCostPrice ? parseFloat(newProdCostPrice) : parseFloat(newProdPrice) * 0.75);
      formData.append('category', newProdCategory);
      formData.append('initialStock', parseInt(newProdInitialStock, 10));
      formData.append('stockistId', stockistProfile.id);
      formData.append('regionId', currentUser.region_id);

      const res = await fetch(`${API_BASE}/products`, {
        method: 'POST',
        body: formData
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        if (data.bill_photo && data.bill_photo.public_url) {
          setUploadedBillPreviewUrl(data.bill_photo.public_url);
        }
        if (data.product) {
          setStockistProducts(prev => [data.product, ...prev]);
        }
        setStockistProductSearch('');
        setStockistActiveTab('inventory');
        setShowAddProductModal(false);
        setNewProdName('');
        setNewProdDescription('');
        setNewProdPrice('');
        setNewProdCostPrice('');
        setNewProdCategory('groceries');
        setNewProdInitialStock('10');
        setNewProdBillFile(null);
        setNewProdImageFile(null);
        setNewProdImagePreview(null);
        
        const newProductId = data.product ? data.product.id : null;
        if (newProductId) {
          setHighlightedProductId(newProductId);
          setTimeout(() => setHighlightedProductId(null), 3000);
        }
        
        const doRefresh = () => {
          fetch(`${API_BASE}/products?stockistId=${stockistProfile.id}`)
            .then(prRes => {
              if (!prRes.ok) throw new Error('Refresh failed');
              return prRes.json();
            })
            .then(prData => {
              if (Array.isArray(prData)) {
                setStockistProducts(prev => {
                  const newMap = new Map(prData.map(p => [p.id, p]));
                  const merged = [...prev];
                  for (let i = 0; i < merged.length; i++) {
                    if (newMap.has(merged[i].id)) {
                      merged[i] = newMap.get(merged[i].id);
                      newMap.delete(merged[i].id);
                    }
                  }
                  return [...merged, ...Array.from(newMap.values())];
                });
                showToast(t('Added and live for customers', 'जोड़ा गया और ग्राहकों के लिए लाइव', 'যোগ করা হয়েছে এবং গ্রাহকদের জন্য লাইভ'), 'success');
              } else {
                throw new Error('Not an array');
              }
            })
            .catch(err => {
              showToast(t('Product saved, but the list could not refresh. Pull to refresh.', 'उत्पाद सहेजा गया, लेकिन सूची रीफ़्रेश नहीं हुई। नीचे खींचकर रीफ़्रेश करें।', 'পণ্য সংরক্ষিত হয়েছে, কিন্তু তালিকা আপডেট হয়নি। নিচে টেনে রিফ্রেশ করুন।'), 'warning', {
                label: 'Retry',
                onClick: doRefresh
              });
            });
        };
        doRefresh();
      } else {
        showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
      }
    } catch (err) {
      showToast(t('Error adding product', 'उत्पाद जोड़ने में त्रुटि', 'পণ্য যোগ করতে সমস্যা হয়েছে'), 'error');
    }
  };

  const handleDeleteProduct = (prod) => {
    const msg = prod.stock_qty > 0 
      ? t(`Delete ${prod.name}? It will be removed from your inventory and customers will no longer see it. Past orders are not affected. This cannot be undone.\n${prod.stock_qty} in stock will no longer be sold.`, `${prod.name} को हटाएं? इसे आपकी इन्वेंट्री से हटा दिया जाएगा और ग्राहक इसे नहीं देख पाएंगे। पिछले आदेश प्रभावित नहीं होंगे। इसे पूर्ववत नहीं किया जा सकता।\nस्टॉक में ${prod.stock_qty} अब नहीं बेचे जाएंगे।`, `${prod.name} মুছে ফেলবেন? এটি আপনার ইনভেন্টরি থেকে মুছে ফেলা হবে এবং গ্রাহকরা আর এটি দেখতে পাবেন না। অতীত অর্ডারগুলি প্রভাবিত হবে না। এটি পূর্বাবস্থায় ফেরানো যাবে না।\nস্টকে থাকা ${prod.stock_qty} আর বিক্রি হবে না।`)
      : t(`Delete ${prod.name}? It will be removed from your inventory and customers will no longer see it. Past orders are not affected. This cannot be undone.`, `${prod.name} को हटाएं? इसे आपकी इन्वेंट्री से हटा दिया जाएगा और ग्राहक इसे नहीं देख पाएंगे। पिछले आदेश प्रभावित नहीं होंगे। इसे पूर्ववत नहीं किया जा सकता।`, `${prod.name} মুছে ফেলবেন? এটি আপনার ইনভেন্টরি থেকে মুছে ফেলা হবে এবং গ্রাহকরা আর এটি দেখতে পাবেন না। অতীত অর্ডারগুলি প্রভাবিত হবে না। এটি পূর্বাবস্থায় ফেরানো যাবে না।`);

    triggerConfirmModal(
      t('Delete product?', 'उत्पाद हटाएं?', 'পণ্য মুছে ফেলবেন?'),
      msg,
      async () => {
        try {
          const res = await fetch(`${API_BASE}/products/${prod.id}`, {
            method: 'DELETE',
            headers: {
              'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
            }
          });
          const data = await res.json().catch(() => ({}));
          if (res.ok) {
            showToast(t(`${prod.name} deleted`, `${prod.name} हटा दिया गया`, `${prod.name} মুছে ফেলা হয়েছে`));
            loadStockistProducts();
            fetchDbState();
          } else {
            if (res.status === 403 || res.status === 404) {
              showToast(data.message || data.error, 'error');
            } else {
              showToast(data.message || data.error || 'Failed to delete product', 'error');
            }
          }
        } catch (e) {
          showToast(t('Server error deleting product', 'उत्पाद हटाने में सर्वर त्रुटि', 'পণ্য মুছতে সার্ভার সমস্যা'), 'error');
        }
      },
      true,
      t('Yes, delete', 'हाँ, हटाएं', 'হ্যাঁ, মুছে ফেলুন'),
      t('Cancel', 'रद्द करें', 'বাতিল করুন')
    );
  };

  const handleStartEditProduct = (prod) => {
    setEditingProduct(prod);
    setEditProdName(prod.name);
    setEditProdDescription(prod.description || '');
    setEditProdPrice(prod.price.toString());
    setEditProdCostPrice((prod.cost_price !== undefined && prod.cost_price !== null ? prod.cost_price : prod.price * 0.75).toString());
    setEditProdBillFile(null);
    setEditProdImageFile(null);
    setEditProdImagePreview(prod.image_url || null);
  };

  const handleSaveEditProduct = async () => {
    if (!editProdName.trim() || !editProdPrice.trim() || !editProdCostPrice.trim()) {
      showToast(t('All fields are required', 'सभी फ़ील्ड आवश्यक हैं', 'সব ঘর পূরণ করা প্রয়োজন'), 'error');
      return;
    }
    const priceNum = parseFloat(editProdPrice);
    const costNum = parseFloat(editProdCostPrice);
    if (priceNum <= 0) {
      showToast(t('Price must be greater than 0', 'कीमत 0 से अधिक होनी चाहिए', 'দাম ০-এর বেশি হতে হবে'), 'error');
      return;
    }
    if (costNum < 0 || costNum > priceNum) {
      showToast(t('Cost price must be between 0 and selling price', 'लागत मूल्य 0 और विक्रय मूल्य के बीच होना चाहिए', 'ক্রয়মূল্য ০ ও বিক্রয়মূল্যের মধ্যে হতে হবে'), 'error');
      return;
    }

    const priceChanged = Math.abs(priceNum - editingProduct.price) > 0.001 || Math.abs(costNum - editingProduct.cost_price) > 0.001;
    if (priceChanged && !editProdBillFile) {
      showToast(t('Price change detected. A new bill photo is required.', 'कीमत में बदलाव मिला। नया बिल फोटो ज़रूरी है।', 'দামের পরিবর্তন হয়েছে। নতুন বিলের ছবি প্রয়োজন।'), 'error');
      return;
    }
    if (editProdBillFile && editProdBillFile.size > 8 * 1024 * 1024) {
      showToast(t('Bill photo exceeds 8 MB limit.', 'बिल फोटो 8 MB सीमा से बड़ी है।', 'বিলের ছবি ৮ MB সীমার বেশি।'), 'error');
      return;
    }

    try {
      const formData = new FormData();
      if (editProdBillFile) formData.append('bill_photo', editProdBillFile);
      if (editProdImageFile) formData.append('imageFile', editProdImageFile);
      formData.append('name', editProdName);
      formData.append('description', editProdDescription || '');
      formData.append('price', priceNum);
      formData.append('costPrice', costNum);
      formData.append('stockistId', stockistProfile.id);

      const res = await fetch(`${API_BASE}/products/${editingProduct.id}`, {
        method: 'PATCH',
        body: formData
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        showToast(t('Product updated successfully!', 'उत्पाद सफलतापूर्वक अपडेट हुआ!', 'পণ্য সফলভাবে আপডেট হয়েছে!'), 'success');
        setEditingProduct(null);
        setEditProdBillFile(null);
        setEditProdImageFile(null);
        setEditProdImagePreview(null);
        loadStockistData();
        fetchDbState();
      } else {
        showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
      }
    } catch (err) {
      showToast(t('Network error updating product', 'उत्पाद अपडेट करने में नेटवर्क त्रुटि', 'পণ্য আপডেট করতে নেটওয়ার্ক সমস্যা'), 'error');
    }
  };

  const handleVerifyBill = async (bill) => {
    if (!currentUser?.id) {
      showToast(t('Admin session invalid', 'एडमिन सत्र अमान्य है', 'অ্যাডমিন সেশন অবৈধ'), 'error');
      return;
    }
    
    let res, data;
    try {
      res = await fetch(`${API_BASE}/admin/bill-photos/${bill.id}/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ admin_id: currentUser.id })
      });
      data = await res.json().catch(() => ({}));
    } catch (e) {
      console.error(e);
      showToast(t('Network error verifying bill', 'बिल सत्यापित करने में नेटवर्क त्रुटि', 'বিল যাচাই করতে নেটওয়ার্ক সমস্যা'), 'error');
      return;
    }

    if (res.ok) {
      showToast(t('Bill verified successfully', 'बिल सफलतापूर्वक सत्यापित हुआ', 'বিল সফলভাবে যাচাই হয়েছে'), 'success');
      fetchDbState();
    } else {
      showToast(data.error || `Verify failed (${res.status})`, 'error');
    }
  };

  const handleRejectBill = async () => {
    if (!rejectingBill) return;
    if (!currentUser?.id) {
      showToast(t('Admin session invalid', 'एडमिन सत्र अमान्य है', 'অ্যাডমিন সেশন অবৈধ'), 'error');
      return;
    }
    if (!rejectReasonText || rejectReasonText.trim().length < 5) {
      showToast(t('Reason must be at least 5 characters', 'कारण कम से कम 5 अक्षरों का होना चाहिए', 'কারণ কমপক্ষে ৫ অক্ষরের হতে হবে'), 'error');
      return;
    }

    let res, data;
    try {
      res = await fetch(`${API_BASE}/admin/bill-photos/${rejectingBill.id}/reject`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ admin_id: currentUser.id, reason: rejectReasonText.trim() })
      });
      data = await res.json().catch(() => ({}));
    } catch (e) {
      console.error(e);
      showToast(t('Network error rejecting bill', 'बिल अस्वीकार करने में नेटवर्क त्रुटि', 'বিল বাতিল করতে নেটওয়ার্ক সমস্যা'), 'error');
      return;
    }

    if (res.ok) {
      showToast(t('Bill rejected successfully', 'बिल सफलतापूर्वक अस्वीकृत हुआ', 'বিল সফলভাবে বাতিল হয়েছে'), 'success');
      setShowRejectBillModal(false);
      setRejectingBill(null);
      setRejectReasonText('');
      fetchDbState();
    } else {
      showToast(data.error || `Reject failed (${res.status})`, 'error');
    }
  };



  const handleViewSignedUrl = async (billTarget) => {
    const photoObj = typeof billTarget === 'object' ? billTarget : null;
    const billId = typeof billTarget === 'string' ? billTarget : photoObj?.id;
    if (photoObj?.public_url) {
      window.open(resolveImageUrl(photoObj.public_url), '_blank');
      return;
    }
    const key = photoObj?.r2_key;
    if (key) {
      window.open(resolveImageUrl(`/api/bills/${key}`), '_blank');
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/admin/bill-photos/${billId}/signed-url`, {
        method: 'POST'
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && (data.signed_url || data.public_url)) {
        window.open(resolveImageUrl(data.signed_url || data.public_url), '_blank');
      } else {
        showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
      }
    } catch (err) {
      showToast(t('Error fetching signed URL', 'फोटो लिंक लाने में त्रुटि', 'ছবির লিঙ্ক আনতে সমস্যা হয়েছে'), 'error');
    }
  };

  const handleVerifyPickupPIN = async (orderId) => {
    const pin = enteredPins[orderId];
    if (!pin || pin.length !== 4 || !/^\d{4}$/.test(pin)) {
      showToast(t('Please enter the 4-digit verification PIN', 'कृपया 4-अंकीय सत्यापन पिन दर्ज करें', 'অনুগ্রহ করে ৪ অঙ্কের যাচাইকরণ পিন লিখুন'), 'error');
      return;
    }
    const paymentMethod = handoverPaymentMethods[orderId];
    if (!paymentMethod) {
      showToast(t('Please select payment method (Cash or UPI)', 'कृपया भुगतान विधि (नकद या UPI) चुनें', 'অনুগ্রহ করে পেমেন্ট পদ্ধতি (নগদ বা UPI) নির্বাচন করুন'), 'error');
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/orders/${orderId}/verify-pickup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin, payment_received_method: paymentMethod })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        showToast(t('Pickup PIN verified! Order completed.', 'पिकअप PIN सत्यापित! ऑर्डर पूरा हुआ।', 'পিকআপ PIN যাচাই হয়েছে! অর্ডার সম্পন্ন হয়েছে।'), 'success');
        setEnteredPins(prev => ({ ...prev, [orderId]: '' }));
        setHandoverPaymentMethods(prev => {
          const next = { ...prev };
          delete next[orderId];
          return next;
        });
        loadStockistData();
        fetchDbState();
        const justDelivered = (stockistOrders || []).find(o => o.id === orderId);
        if (justDelivered) {
          setSubmittingFeedbackOrder({ ...justDelivered, status: 'DELIVERED' });
          setFeedbackRating(5);
          setFeedbackReason('');
          setReportFlag(false);
        }
      } else {
        showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
      }
    } catch (err) {
      showToast(t('PIN verification error', 'PIN सत्यापन त्रुटि', 'PIN যাচাইয়ে সমস্যা হয়েছে'), 'error');
    }
  };

  const handleResetDb = () => {
    setConfirmTypedText('');
    setConfirmModal({
      isOpen: true,
      title: t('Reset Database', 'डेटाबेस रीसेट करें', 'ডাটাবেস রিসেট করুন'),
      message: t('Are you sure you want to reset all demo data and restore defaults? This will clear all orders.', 'क्या आप सभी डेमो डेटा को रीसेट करना चाहते हैं और डिफ़ॉल्ट बहाल करना चाहते हैं? इससे सभी ऑर्डर साफ़ हो जाएंगे।', 'আপনি কি নিশ্চিত যে আপনি সমস্ত ডেমো ডাটা রিসেট করতে চান? এর ফলে সমস্ত অর্ডার মুছে যাবে।'),
      danger: true,
      requireTypedConfirmation: 'RESET',
      yesLabel: t('Yes, Reset', 'हाँ, रीसेट करें', 'হ্যাঁ, রিসেট করুন'),
      noLabel: t('Cancel', 'रद्द करें', 'বাতিল করুন'),
      onConfirm: () => performReset()
    });
  };

  // CSV Exporter for billing sync
  const exportRedemptionsCsv = () => {
    if (pendingRedemptions.length === 0) {
      showToast(t('No redemptions to export', 'एक्सपोर्ट करने के लिए कोई रिडेम्पशन नहीं है', 'এক্সপোর্ট করার জন্য কোনো রিডেম্পশন নেই'), 'error');
      return;
    }
    const headers = 'ID,Timestamp,Customer Name,Customer Phone,Amount,Status,Redemption Type\n';
    const rows = pendingRedemptions.map(r => 
      `"${r.id}","${r.created_at}","${r.customer_name}","${r.customer_phone}",${Math.abs(r.amount)},"${r.billing_sync_status}","${r.description || ''}"`
    ).join('\n');
    
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.setAttribute('href', url);
    a.setAttribute('download', `ISP_Redemptions_${new Date().toISOString().substring(0,10)}.csv`);
    a.click();
    showToast(t('CSV export downloaded!', 'CSV फ़ाइल डाउनलोड हो गई!', 'CSV ফাইল ডাউনলোড হয়েছে!'));
  };

  // Toggle offline simulator
  const toggleOfflineMode = () => {
    if (offlineMode) {
      // Sync queue when coming back online
      setOfflineMode(false);
      showToast(t('Connected to network. Syncing queued tasks...', 'नेटवर्क जुड़ गया। कतार में रखे काम सिंक हो रहे हैं...', 'নেটওয়ার্ক যুক্ত হয়েছে। জমা রাখা কাজ সিঙ্ক হচ্ছে...'), 'info');
      setTimeout(() => {
        handleSyncOfflineQueue();
      }, 800);
    } else {
      setOfflineMode(true);
      showToast(t('Disconnected from network. Actions will be queued.', 'नेटवर्क टूट गया। काम फ़ोन में सेव होते रहेंगे।', 'নেটওয়ার্ক বিচ্ছিন্ন হয়েছে। কাজগুলি ফোনে জমা থাকবে।'), 'warning');
    }
  };

  // ----------------------------------------------------
  // UI RENDERERS
  // ----------------------------------------------------

  const renderAddEmailScreen = () => {
    return (
      <div className="login-content-container" style={{ padding: '2.5rem 1.5rem 1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem', flex: 1 }}>
        <div style={{ textAlign: 'left', marginBottom: '0.5rem' }}>
          <h2 className="login-heading" style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{t('Add Your Email', 'अपना ईमेल जोड़ें', 'আপনার ইমেল যোগ করুন')}</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{t('An email address is required to continue using your account.', 'अपने खाते का उपयोग जारी रखने के लिए एक ईमेल पता आवश्यक है।', 'আপনার অ্যাকাউন্ট ব্যবহার চালিয়ে যেতে একটি ইমেল ঠিকানা প্রয়োজন।')}</p>
        </div>
        <div className="input-group">
          <label className="input-label">{t('Email Address', 'ईमेल पता', 'ইমেল ঠিকানা')}</label>
          <input 
            type="email" 
            // i18n-ignore: Email format placeholder
            placeholder="example@beniffy.com"  
            className="text-input" 
            value={addEmailInput}
            onChange={e => setAddEmailInput(e.target.value.trim().toLowerCase())}
          />
        </div>
        <button 
          className="btn" 
          onClick={async () => {
            if (!addEmailInput) {
              showToast(t('Please enter a valid email address', 'कृपया सही ईमेल पता दर्ज करें', 'দয়া করে সঠিক ইমেল ঠিকানা লিখুন'), 'error');
              return;
            }
            try {
              const res = await fetch(`${API_BASE}/users/${currentUser.id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem('token') || ''}` },
                body: JSON.stringify({ email: addEmailInput })
              });
              const data = await res.json();
              if (res.ok) {
                showToast(t('Email updated successfully!', 'ईमेल सफलतापूर्वक अपडेट हुआ!', 'ইমেল সফলভাবে আপডেট হয়েছে!'));
                setCurrentUser({ ...currentUser, email: addEmailInput });
                localStorage.setItem('currentUser', JSON.stringify({ ...currentUser, email: addEmailInput }));
              } else {
                showToast(data.error || 'Failed to update email', 'error');
              }
            } catch (err) {
              showToast(t('Network error while updating email', 'ईमेल अपडेट करने में नेटवर्क त्रुटि', 'ইমেল আপডেট করতে নেটওয়ার্ক সমস্যা'), 'error');
            }
          }}
        >
          {t('Save and Continue', 'सहेजें और जारी रखें', 'সংরক্ষণ করুন এবং চালিয়ে যান')}
        </button>
      </div>
    );
  };

  const renderAuthForm = (appRole = activeRole) => <AuthForm appRole={appRole} />;

  const handlePartnerSubmit = async () => {
    if (!partnerName.trim() || !partnerPhone.trim()) {
      showToast(t('Name and phone are required', 'नाम और फ़ोन नंबर आवश्यक हैं', 'নাম ও ফোন নম্বর প্রয়োজন'), 'error');
      return;
    }
    if (!partnerPhone || partnerPhone.length !== 10 || !/^[6-9]\d{9}$/.test(partnerPhone)) {
      showToast(t('Enter a valid 10-digit mobile number', 'मान्य 10-अंकीय मोबाइल नंबर दर्ज करें', 'সঠিক ১০ অঙ্কের মোবাইল নম্বর লিখুন'), 'error');
      return;
    }
    if (!partnerServiceTypes || partnerServiceTypes.length === 0) {
      showToast(t('At least one service type is required', 'कम से कम एक सेवा प्रकार चुनना आवश्यक है', 'কমপক্ষে একটি পরিষেবার ধরন নির্বাচন করা প্রয়োজন'), 'error');
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/partner-leads`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: partnerName,
          contact_name: partnerContactName,
          phone: partnerPhone,
          email: partnerEmail,
          service_type: partnerServiceTypes[0] || 'CABLE',
          service_types: partnerServiceTypes,
          region_id: partnerRegionId
        })
      });
      if (res.ok) {
        showToast(t("Thanks. We'll contact you soon.", "धन्यवाद। हम जल्द आपसे संपर्क करेंगे।", "ধন্যবাদ। আমরা শীঘ্রই আপনার সাথে যোগাযোগ করব।"), "success");
        setPartnerName('');
        setPartnerContactName('');
        setPartnerPhone('');
        setPartnerEmail('');
        setPartnerServiceTypes(['CABLE']);
        setPartnerRegionId('');
        setShowPartnerApply(false);
        fetchDbState();
      } else {
        const errData = await res.json().catch(() => ({}));
        showToast(errData.error || 'Failed to submit details', 'error');
      }
    } catch (e) {
      showToast(t('Network error submitting details', 'विवरण भेजने में नेटवर्क त्रुटि', 'তথ্য পাঠাতে নেটওয়ার্ক সমস্যা'), 'error');
    }
  };

  // ----------------------------------------------------
  // PARTNER APP HANDLERS & HELPERS (ROUND P4b)
  // ----------------------------------------------------
  const fetchPartnerDashboard = async (tokenOverride) => {
    const token = tokenOverride || partnerSessionToken || localStorage.getItem('beniffy_partner_session') || localStorage.getItem('fastnet_partner_session');
    if (!token) return;
    try {
      const res = await fetch(`${API_BASE}/partner/dashboard`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.status === 401) {
        handlePartnerLogout();
        return;
      }
      if (res.ok) {
        const data = await res.json().catch(() => ({}));
        setPartnerDashData(data);
      }
    } catch (err) {
      console.error('Error fetching partner dashboard:', err);
    }
  };

  const fetchPartnerQueue = async (tokenOverride) => {
    const token = tokenOverride || partnerSessionToken || localStorage.getItem('beniffy_partner_session') || localStorage.getItem('fastnet_partner_session');
    if (!token) return;
    try {
      const res = await fetch(`${API_BASE}/partner/redemption-queue`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json().catch(() => ({}));
        setPartnerQueueList(data);
      }
      const histRes = await fetch(`${API_BASE}/partner/redemption-history`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (histRes.ok) {
        const histData = await histRes.json().catch(() => ({}));
        setPartnerDisputesList(histData.filter(item => item.status === 'DISPUTED'));
        setFbFulfilledRedemptions(histData.filter(item => item.status === 'FULFILLED'));
      }
    } catch (err) {
      console.error('Error fetching partner queue:', err);
    }
  };

  const fetchPartnerPackages = async (tokenOverride) => {
    const token = tokenOverride || partnerSessionToken || localStorage.getItem('beniffy_partner_session') || localStorage.getItem('fastnet_partner_session');
    if (!token) return;
    try {
      const res = await fetch(`${API_BASE}/partner/me`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json().catch(() => ({}));
        setPartnerPackagesList(data.packages || []);
      }
    } catch (err) {
      console.error('Error fetching partner packages:', err);
    }
  };

  const fetchPartnerRegions = async (tokenOverride) => {
    const token = tokenOverride || partnerSessionToken || localStorage.getItem('beniffy_partner_session') || localStorage.getItem('fastnet_partner_session');
    if (!token) return;
    try {
      const res = await fetch(`${API_BASE}/partner/regions`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json().catch(() => ({}));
        setPartnerRegionsList(data);
      }
      const regRes = await fetch(`${API_BASE}/regions`);
      if (regRes.ok) {
        const regData = await regRes.json().catch(() => ({}));
        setAllSystemRegions(regData);
      } else {
        setAllSystemRegions([]);
      }
    } catch (err) {
      console.error('Error fetching partner regions:', err);
    }
  };

  const fetchPartnerFeedback = async (tokenOverride) => {
    const token = tokenOverride || partnerSessionToken || localStorage.getItem('beniffy_partner_session') || localStorage.getItem('fastnet_partner_session');
    if (!token) return;
    try {
      const res = await fetch(`${API_BASE}/partner/feedback`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json().catch(() => ({}));
        setPartnerFeedbackList(data);
      }
    } catch (err) {
      console.error('Error fetching partner feedback:', err);
    }
  };

  const fetchPartnerProfile = async (tokenOverride) => {
    const token = tokenOverride || partnerSessionToken || localStorage.getItem('beniffy_partner_session') || localStorage.getItem('fastnet_partner_session');
    if (!token) return;
    try {
      const res = await fetch(`${API_BASE}/partner/me`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json().catch(() => ({}));
        setPartnerData(data.partner);
        setPProfDisplayName(data.partner.display_name || '');
        setPProfContactPhone(data.partner.contact_phone || data.user.phone || '');
        setInitialContactPhone(data.partner.contact_phone || data.user.phone || '');
        setPProfContactEmail(data.partner.contact_email || '');
        setPProfAddress(data.partner.address || '');
        setPProfPayoutUpiId(data.partner.payout_upi_id || '');
        setPProfPayoutBankAccount(data.partner.payout_bank_account || '');
        setPProfPayoutBankIfsc(data.partner.payout_bank_ifsc || '');
        setPProfPayoutAccountName(data.partner.payout_account_name || '');
        setPProfCounts(data.counts || { bound_customers: 0, redemptions_all_time: 0, disputes_open: 0 });
        setPartnerProfileSaved({
          displayName: data.partner.display_name || '',
          contactPhone: data.partner.contact_phone || data.user.phone || '',
          contactEmail: data.partner.contact_email || '',
          address: data.partner.address || '',
          payoutUpiId: data.partner.payout_upi_id || '',
          payoutBankAccount: data.partner.payout_bank_account || '',
          payoutBankIfsc: data.partner.payout_bank_ifsc || '',
          payoutAccountName: data.partner.payout_account_name || ''
        });
      }
    } catch (err) {
      console.error('Error fetching partner profile:', err);
    }
  };

  const fetchPartnerNotifications = async (tokenOverride) => {
    const token = tokenOverride || partnerSessionToken || localStorage.getItem('beniffy_partner_session') || localStorage.getItem('fastnet_partner_session');
    if (!token) return;
    try {
      const res = await fetch(`${API_BASE}/partner/notifications?unread_only=true`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json().catch(() => ({}));
        setPartnerNotifList(prev => JSON.stringify(prev) === JSON.stringify(data) ? prev : data);
        const unread = Array.isArray(data) ? data.filter(n => !n.is_read).length : 0;
        setUnreadNotifCount(prev => prev === unread ? prev : unread);
      }
    } catch (err) {
      console.error('Error fetching partner notifications:', err);
    }
  };

  const loadPartnerAppData = (token) => {
    fetchPartnerDashboard(token);
    fetchPartnerQueue(token);
    fetchPartnerPackages(token);
    fetchPartnerRegions(token);
    fetchPartnerFeedback(token);
    fetchPartnerProfile(token);
    fetchPartnerNotifications(token);
  };

  const handlePartnerEmailLogin = async () => {
    if (!partnerLoginEmail || !partnerLoginPassword) {
      showToast(t('Email and password required', 'ईमेल और पासवर्ड आवश्यक हैं', 'ইমেল ও পাসওয়ার্ড প্রয়োজন'), 'error');
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/partner/auth/login-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: partnerLoginEmail, password: partnerLoginPassword })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        localStorage.setItem('beniffy_partner_session', data.session_token);
        try { localStorage.removeItem('fastnet_partner_session'); } catch {}
        setPartnerSessionToken(data.session_token);
        persistSession(data.user, data.session_token);
        setPartnerData(data.partner);
        setActiveRole('partner');
        setPartnerAppTab('dashboard');
        loadPartnerAppData(data.session_token);
        showToast(t('Logged in successfully!', 'सफलतापूर्वक लॉग इन हो गए!', 'সফলভাবে লগ ইন হয়েছে!'), 'success');
      } else {
        showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
      }
    } catch (err) {
      showToast(t('Network error during login', 'लॉगिन के दौरान नेटवर्क त्रुटि', 'লগইনের সময় নেটওয়ার্ক সমস্যা'), 'error');
    }
  };

  const handlePartnerForgotPassword = async () => {
    if (!partnerForgotEmail) {
      showToast(t('Please enter your email', 'कृपया अपना ईमेल दर्ज करें', 'দয়া করে আপনার ইমেল লিখুন'), 'error');
      return;
    }
    try {
      await fetch(`${API_BASE}/partner/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: partnerForgotEmail })
      });
      showToast(t('If your email is registered, a reset link has been sent.', 'यदि आपका ईमेल पंजीकृत है, तो रीसेट लिंक भेज दिया गया है।', 'আপনার ইমেল নিবন্ধিত থাকলে, রিসেট লিঙ্ক পাঠানো হয়েছে।'), 'success');
      setShowPartnerForgotForm(false);
    } catch (err) {
      showToast(t('Error requesting password reset', 'पासवर्ड रीसेट अनुरोध में त्रुटि', 'পাসওয়ার্ড রিসেটের অনুরোধে সমস্যা হয়েছে'), 'error');
    }
  };

  const handlePartnerSendOtp = async () => {
    if (!partnerLoginPhone || partnerLoginPhone.length !== 10 || !/^[6-9]\d{9}$/.test(partnerLoginPhone)) {
      showToast(t('Enter a valid 10-digit mobile number', 'मान्य 10-अंकीय मोबाइल नंबर दर्ज करें', 'সঠিক ১০ অঙ্কের মোবাইল নম্বর লিখুন'), 'error');
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/partner/auth/login-otp-request`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: partnerLoginPhone })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setPartnerOtpSent(true);
        showToast(demoOtpMode ? t('OTP sent (demo code 123456)', 'OTP भेजा गया (डेमो कोड 123456)', 'OTP পাঠানো হয়েছে (ডেমো কোড 123456)') : t('OTP sent to ' + partnerLoginPhone, `${partnerLoginPhone} पर OTP भेजा गया`, `${partnerLoginPhone} নম্বরে OTP পাঠানো হয়েছে`), 'info');
      } else {
        showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
      }
    } catch (err) {
      showToast(t('Network error sending OTP', 'OTP भेजने में नेटवर्क त्रुटि', 'OTP পাঠাতে নেটওয়ার্ক সমস্যা'), 'error');
    }
  };

  const handlePartnerVerifyOtp = async () => {
    if (!partnerLoginOtp || partnerLoginOtp.length !== 6 || !/^\d{6}$/.test(partnerLoginOtp)) {
      showToast(t('Enter a valid 6-digit OTP', 'मान्य 6-अंकीय ओटीपी दर्ज करें', 'সঠিক ৬ অঙ্কের ওটিপি লিখুন'), 'error');
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/partner/auth/login-otp-verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: partnerLoginPhone, otp: partnerLoginOtp })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        if (data.setup_required && data.setup_token) {
          setPartnerSetupToken(data.setup_token);
          setSetupStep(1);
          setSetupEmail('');
          setSetupPassword('');
          setSetupConfirmPassword('');
          setShowFirstTimeSetupFlow(true);
          showToast(t('Please complete account setup', 'कृपया खाता सेटअप पूरा करें', 'দয়া করে অ্যাকাউন্ট সেটআপ সম্পূর্ণ করুন'), 'info');
        } else if (data.session_token || data.token) {
          const sToken = data.session_token || data.token;
          localStorage.setItem('beniffy_partner_session', sToken);
          localStorage.setItem('beniffy_partner_setup_completed', 'true');
          try {
            localStorage.removeItem('fastnet_partner_session');
            localStorage.removeItem('fastnet_partner_setup_completed');
          } catch {}
          setPartnerSetupCompleted(true);
          setPartnerSessionToken(sToken);
          if (data.user) persistSession(data.user, sToken);
          if (data.partner) setPartnerData(data.partner);
          setActiveRole('partner');
          setPartnerAppTab('dashboard');
          loadPartnerAppData(sToken);
          showToast(t('Logged in successfully!', 'सफलतापूर्वक लॉग इन हो गए!', 'সফলভাবে লগ ইন হয়েছে!'), 'success');
        }
      } else {
        const errText = data.error || data.message || '';
        const isNoAccount = res.status === 404 || res.status === 401 ||
          errText === 'No account found' ||
          errText === 'Invalid credentials or OTP';

        if (isNoAccount) {
          showToast(
            t('No partner account with this number. Want to partner with Beniffy? Apply here.', 'इस नंबर से कोई पार्टनर खाता नहीं है। Beniffy के साथ जुड़ना चाहते हैं? यहाँ आवेदन करें।', 'এই নম্বরে কোনো পার্টনার অ্যাকাউন্ট নেই। Beniffy-র সাথে যুক্ত হতে চান? এখানে আবেদন করুন।'),
            'error',
            {
              label: t('Apply', 'आवेदन करें', 'আবেদন করুন'),
              onClick: () => {
                setPartnerOtpSent(false);
                setPartnerLoginOtp('');
                if (partnerLoginPhone.includes('@')) {
                  setPartnerEmail(partnerLoginPhone.trim().toLowerCase());
                } else {
                  setPartnerPhone(partnerLoginPhone);
                }
                setShowPartnerApply(true);
              }
            }
          );
        } else {
          showToast(errText || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
        }
      }
    } catch (err) {
      showToast(t('Network error verifying OTP', 'OTP सत्यापित करने में नेटवर्क त्रुटि', 'OTP যাচাই করতে নেটওয়ার্ক সমস্যা'), 'error');
    }
  };

  const handlePartnerSetupComplete = async () => {
    if (setupStep === 1) {
      if (!setupEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(setupEmail.trim())) {
        showToast(t('Please enter a valid email address', 'कृपया एक मान्य ईमेल पता दर्ज करें', 'অনুগ্রহ করে একটি বৈধ ইমেল ঠিকানা দিন'), 'error');
        return;
      }
      setSetupStep(2);
      return;
    }

    if (setupStep === 2) {
      if (!setupPassword || setupPassword.length < 8) {
        showToast(t('Password must be at least 8 characters long', 'पासवर्ड कम से कम 8 वर्णों का होना चाहिए', 'পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে'), 'error');
        return;
      }
      if (setupPassword !== setupConfirmPassword) {
        showToast(t('Passwords do not match', 'पासवर्ड मेल नहीं खाते', 'পাসওয়ার্ড মিলছে না'), 'error');
        return;
      }
      try {
        const res = await fetch(`${API_BASE}/partner/auth/setup-complete`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${partnerSetupToken}`
          },
          body: JSON.stringify({ email: setupEmail, password: setupPassword })
        });
        const data = await res.json().catch(() => ({}));
        if (res.ok) {
          const sToken = data.session_token || data.token;
          localStorage.setItem('beniffy_partner_session', sToken);
          localStorage.setItem('beniffy_partner_setup_completed', 'true');
          try {
            localStorage.removeItem('fastnet_partner_session');
            localStorage.removeItem('fastnet_partner_setup_completed');
          } catch {}
          setPartnerSetupCompleted(true);
          setPartnerSessionToken(sToken);
          if (data.user) persistSession(data.user, sToken);
          if (data.partner) setPartnerData(data.partner);
          setShowFirstTimeSetupFlow(false);
          setActiveRole('partner');
          setPartnerAppTab('dashboard');
          loadPartnerAppData(sToken);
          showToast(t('Account setup completed successfully!', 'खाता सेटअप सफलतापूर्वक पूरा हुआ!', 'অ্যাকাউন্ট সেটআপ সফলভাবে সম্পন্ন হয়েছে!'), 'success');
        } else {
          showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
        }
      } catch (err) {
        showToast(t('Network error during setup', 'सेटअप के दौरान नेटवर्क त्रुटि', 'সেটআপের সময় নেটওয়ার্ক ত্রুটি'), 'error');
      }
    }
  };


  const handlePartnerResetPasswordLanding = async () => {
    if (!partnerNewPasswordLanding) {
      showToast(t('Please enter a new password', 'कृपया नया पासवर्ड दर्ज करें', 'দয়া করে নতুন পাসওয়ার্ড লিখুন'), 'error');
      return;
    }
    if (partnerNewPasswordLanding !== partnerConfirmPasswordLanding) {
      showToast(t('Passwords do not match', 'पासवर्ड मेल नहीं खाते', 'পাসওয়ার্ড মিলছে না'), 'error');
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/partner/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: partnerResetToken, new_password: partnerNewPasswordLanding })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        showToast(t('Password reset successfully. Please log in.', 'पासवर्ड सफलतापूर्वक बदल गया। कृपया लॉग इन करें।', 'পাসওয়ার্ড সফলভাবে পরিবর্তন হয়েছে। দয়া করে লগ ইন করুন।'), 'success');
        setPartnerResetToken('');
        setShowPartnerLogin(true);
      } else {
        showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
      }
    } catch (err) {
      showToast(t('Error resetting password', 'पासवर्ड रीसेट करने में त्रुटि', 'পাসওয়ার্ড রিসেট করতে সমস্যা হয়েছে'), 'error');
    }
  };

  const rawHandlePartnerLogout = () => {
    localStorage.removeItem('beniffy_partner_session');
    try { localStorage.removeItem('fastnet_partner_session'); } catch {}
    setPartnerSessionToken('');
    clearSession();
    setPartnerData(null);
    setActiveRole('marketing');
    showToast(t('Logged out of partner account.', 'पार्टनर खाते से लॉग आउट हो गए।', 'পার্টনার অ্যাকাউন্ট থেকে লগ আউট হয়েছে।'), 'info');
  };

  const handlePartnerLogout = () => {
    if (partnerAppTab === 'profile' && isPartnerDirty) {
      partnerLeaveGuard.confirmLeave(() => rawHandlePartnerLogout());
      return;
    }
    rawHandlePartnerLogout();
  };

  const handleFulfillRedemption = async () => {
    if (!selectedFulfillItem) return;
    try {
      const res = await fetch(`${API_BASE}/partner/redemption-approvals/${selectedFulfillItem.id}/fulfill`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${partnerSessionToken}`
        },
        body: JSON.stringify({ partner_notes: fulfillNotes })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        showToast(t(`Redemption for ${selectedFulfillItem.customer_name} marked as fulfilled!`, `${selectedFulfillItem.customer_name} का रिडेम्पशन पूरा चिह्नित किया गया!`, `${selectedFulfillItem.customer_name}-এর রিডেম্পশন সম্পন্ন চিহ্নিত হয়েছে!`), 'success');
        setShowFulfillModal(false);
        setSelectedFulfillItem(null);
        setFulfillNotes('');
        fetchPartnerQueue();
        fetchPartnerDashboard();
        fetchPartnerNotifications();
      } else {
        showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
      }
    } catch (err) {
      showToast(t('Network error fulfilling redemption', 'रिडेम्पशन पूरा करने में नेटवर्क त्रुटि', 'রিডেম্পশন সম্পন্ন করতে নেটওয়ার্ক সমস্যা'), 'error');
    }
  };

  const handleDisputeRedemption = async () => {
    if (!selectedDisputeItem) return;
    if (!disputeReasonText || disputeReasonText.trim().length < 10) {
      showToast(t('Dispute reason must be at least 10 characters', 'विवाद का कारण कम से कम 10 अक्षरों का होना चाहिए', 'বিরোধের কারণ কমপক্ষে ১০ অক্ষরের হতে হবে'), 'error');
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/partner/redemption-approvals/${selectedDisputeItem.id}/dispute`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${partnerSessionToken}`
        },
        body: JSON.stringify({ reason: disputeReasonText })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        showToast(t('Dispute submitted to admin.', 'विवाद एडमिन को भेज दिया गया।', 'বিরোধ অ্যাডমিনের কাছে পাঠানো হয়েছে।'), 'success');
        setShowDisputeModal(false);
        setSelectedDisputeItem(null);
        setDisputeReasonText('');
        fetchPartnerQueue();
        fetchPartnerDashboard();
        setPartnerQueueSubTab('disputes');
      } else {
        showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
      }
    } catch (err) {
      showToast(t('Network error submitting dispute', 'विवाद भेजने में नेटवर्क त्रुटि', 'বিরোধ পাঠাতে নেটওয়ার্ক সমস্যা'), 'error');
    }
  };

  const openAddPackageModal = () => {
    setEditingPkg(null);
    setPkgName('');
    setPkgDesc('');
    setPkgServiceType((partnerData?.service_types || ['CABLE'])[0]);
    setPkgFaceValue('');
    setPkgCostToPartner('');
    setPkgPointCost('');
    setPkgPointCostEdited(false);
    setPkgCostTouched(false);
    setPkgSubmitted(false);
    setPkgActiveRegions((partnerRegionsList || []).map(r => r.region_id));
    setPkgDurationDays('30');
    setPkgDurationMode('preset');
    setShowPkgModal(true);
  };

  const openEditPackageModal = (pkg) => {
    setEditingPkg(pkg);
    setPkgName(pkg.name || '');
    setPkgDesc(pkg.description || '');
    setPkgServiceType(pkg.service_type || 'CABLE');
    setPkgFaceValue(pkg.face_value_rupees || '');
    setPkgCostToPartner(pkg.cost_to_partner_rupees !== undefined && pkg.cost_to_partner_rupees !== null ? pkg.cost_to_partner_rupees : '');
    setPkgPointCost(pkg.point_cost !== undefined && pkg.point_cost !== null ? pkg.point_cost : '');
    setPkgPointCostEdited(true);
    setPkgCostTouched(false);
    setPkgSubmitted(false);
    setPkgActiveRegions(pkg.active_regions || []);
    const presets = ['30', '90', '180', '365'];
    const dur = pkg.duration_days ? String(pkg.duration_days) : '30';
    setPkgDurationDays(dur);
    setPkgDurationMode(!presets.includes(dur) ? 'custom' : 'preset');
    setShowPkgModal(true);
  };

  const handleFaceValueChange = (e) => {
    const val = e.target.value;
    setPkgFaceValue(val);
    if (!pkgPointCostEdited) {
      setPkgPointCost(val);
    }
  };

  const handleCostToPartnerChange = (e) => {
    setPkgCostToPartner(e.target.value);
  };

  const handlePointCostChange = (e) => {
    setPkgPointCostEdited(true);
    setPkgPointCost(e.target.value);
  };

  const costError = (() => {
    if (pkgCostToPartner !== '' && pkgFaceValue !== '' && Number(pkgCostToPartner) >= Number(pkgFaceValue)) {
      return 'Cost to Partner must be less than Face Value';
    }
    if ((pkgSubmitted || pkgCostTouched) && (pkgCostToPartner === '' || pkgCostToPartner === undefined || pkgCostToPartner === null)) {
      return 'Cost to Partner is required';
    }
    return '';
  })();

  const handleSavePackage = async () => {
    setPkgSubmitted(true);
    if (!pkgName.trim() || !pkgFaceValue) {
      showToast(t('Package name and face value are required', 'पैकेज का नाम और अंकित मूल्य आवश्यक हैं', 'প্যাকেজের নাম ও ফেস ভ্যালু প্রয়োজন'), 'error');
      return;
    }
    if (pkgCostToPartner === '' || pkgCostToPartner === undefined || pkgCostToPartner === null) {
      showToast(t('Cost to Partner is required', 'पार्टनर लागत आवश्यक है', 'পার্টনারের খরচ প্রয়োজন'), 'error');
      return;
    }
    if (Number(pkgCostToPartner) >= Number(pkgFaceValue)) {
      showToast(t('Cost to Partner must be less than Face Value', 'पार्टनर लागत अंकित मूल्य से कम होनी चाहिए', 'পার্টনারের খরচ ফেস ভ্যালুর চেয়ে কম হতে হবে'), 'error');
      return;
    }
    if (!pkgDurationDays || Number(pkgDurationDays) <= 0) {
      showToast(t('Duration is required (minimum 1 day)', 'अवधि आवश्यक है (कम से कम 1 दिन)', 'সময়কাল প্রয়োজন (কমপক্ষে ১ দিন)'), 'error');
      return;
    }
    const payload = {
      name: pkgName,
      description: pkgDesc,
      service_type: pkgServiceType,
      face_value_rupees: Number(pkgFaceValue),
      cost_to_partner_rupees: Number(pkgCostToPartner),
      point_cost: Number(pkgPointCost || pkgFaceValue),
      active_regions: pkgActiveRegions,
      duration_days: Number(pkgDurationDays),
      is_timed: true
    };
    try {
      const url = editingPkg
        ? `${API_BASE}/partner/packages/${editingPkg.id}`
        : `${API_BASE}/partner/packages`;
      const method = editingPkg ? 'PATCH' : 'POST';
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${partnerSessionToken}`
        },
        body: JSON.stringify(payload)
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        showToast(editingPkg ? 'Package updated!' : 'Package created!', 'success');
        setShowPkgModal(false);
        fetchPartnerPackages();
      } else {
        showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
      }
    } catch (err) {
      showToast(t('Network error saving package', 'पैकेज सहेजने में नेटवर्क त्रुटि', 'প্যাকেজ সংরক্ষণে নেটওয়ার্ক সমস্যা'), 'error');
    }
  };

  const handleTogglePackageActive = async (pkg) => {
    const endpoint = pkg.is_active ? 'deactivate' : 'reactivate';
    try {
      const res = await fetch(`${API_BASE}/partner/packages/${pkg.id}/${endpoint}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${partnerSessionToken}` }
      });
      if (res.ok) {
        showToast(t(`Package ${pkg.is_active ? 'deactivated' : 'reactivated'}!`, `पैकेज ${pkg.is_active ? 'निष्क्रिय हुआ' : 'पुनः सक्रिय हुआ'}!`, `প্যাকেজ ${pkg.is_active ? 'নিষ্ক্রিয় হয়েছে' : 'পুনরায় সক্রিয় হয়েছে'}!`), 'success');
        fetchPartnerPackages();
      } else {
        const data = await res.json().catch(() => ({}));
        showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
      }
    } catch (err) {
      showToast(t('Error updating package status', 'पैकेज स्थिति अपडेट करने में त्रुटि', 'প্যাকেজের অবস্থা আপডেট করতে সমস্যা হয়েছে'), 'error');
    }
  };

  const handleAddRegion = async () => {
    if (!newRegionId) {
      showToast(t('Choose a region', 'क्षेत्र चुनें', 'অঞ্চল নির্বাচন করুন'), 'error');
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/partner/regions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${partnerSessionToken}`
        },
        body: JSON.stringify({ region_id: newRegionId, service_types: newRegionServiceTypes })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        const createdCount = data.created ? data.created.length : (data.id ? 1 : 0);
        const skippedCount = data.skipped ? data.skipped.length : 0;
        let msg = `Added ${createdCount} services for ${newRegionId}`;
        if (skippedCount > 0) msg += ` (${skippedCount} already existed)`;
        showToast(msg, 'success');
        setShowAddRegionModal(false);
        fetchPartnerRegions();
      } else {
        showToast(data.message || data.error || `Request failed (${res.status})`, 'error');
      }
    } catch (err) {
      showToast(t('Network error adding region', 'क्षेत्र जोड़ने में नेटवर्क त्रुटि', 'অঞ্চল যোগ করতে নেটওয়ার্ক সমস্যা'), 'error');
    }
  };

  const handleDeactivateRegion = async (row, confirm = false) => {
    try {
      const res = await fetch(`${API_BASE}/partner/regions/${row.id}/deactivate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${partnerSessionToken}`
        },
        body: JSON.stringify({ confirm })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        showToast(t('Region deactivated!', 'क्षेत्र निष्क्रिय किया गया!', 'অঞ্চল নিষ্ক্রিয় হয়েছে!'), 'success');
        setDeactWarnModal(false);
        fetchPartnerRegions();
      } else if (res.status === 400 && data.requires_confirmation) {
        setDeactWarnRowId(row.id);
        setDeactWarnPackages(data.affected_packages || []);
        setDeactWarnModal(true);
      } else {
        showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
      }
    } catch (err) {
      showToast(t('Network error deactivating region', 'क्षेत्र निष्क्रिय करने में नेटवर्क त्रुटि', 'অঞ্চল নিষ্ক্রিয় করতে নেটওয়ার্ক সমস্যা'), 'error');
    }
  };

  const handleReactivateRegion = async (row) => {
    try {
      const res = await fetch(`${API_BASE}/partner/regions/${row.id}/reactivate`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${partnerSessionToken}` }
      });
      if (res.ok) {
        showToast(t('Region reactivated!', 'क्षेत्र पुनः सक्रिय किया गया!', 'অঞ্চল পুনরায় সক্রিয় হয়েছে!'), 'success');
        fetchPartnerRegions();
      } else {
        const data = await res.json().catch(() => ({}));
        showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
      }
    } catch (err) {
      showToast(t('Network error reactivating region', 'क्षेत्र पुनः सक्रिय करने में नेटवर्क त्रुटि', 'অঞ্চল পুনরায় সক্রিয় করতে নেটওয়ার্ক সমস্যা'), 'error');
    }
  };

  const handleDeleteRegion = async (row) => {
    try {
      const res = await fetch(`${API_BASE}/partner/regions/${row.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${partnerSessionToken}` }
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        showToast(t('Region removed!', 'क्षेत्र हटाया गया!', 'অঞ্চল সরানো হয়েছে!'), 'success');
        fetchPartnerRegions();
      } else {
        showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
      }
    } catch (err) {
      showToast(t('Network error deleting region', 'क्षेत्र हटाने में नेटवर्क त्रुटि', 'অঞ্চল সরাতে নেটওয়ার্ক সমস্যা'), 'error');
    }
  };

  const handleSavePartnerFeedback = async () => {
    if (!fbSubject.trim() || !fbDescription.trim()) {
      showToast(t('Subject and description are required', 'विषय और विवरण आवश्यक हैं', 'বিষয় ও বিবরণ প্রয়োজন'), 'error');
      return;
    }
    if (fbDescription.trim().length < 20) {
      showToast(t('Description must be at least 20 characters', 'विवरण कम से कम 20 अक्षरों का होना चाहिए', 'বিবরণ কমপক্ষে ২০ অক্ষরের হতে হবে'), 'error');
      return;
    }
    const payload = {
      feedback_type: fbTypeRadio,
      redemption_approval_id: fbTypeRadio === 'REDEMPTION' ? fbRedemptionId : undefined,
      category: fbCategory,
      subject: fbSubject,
      description: fbDescription
    };
    try {
      const res = await fetch(`${API_BASE}/partner/feedback`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${partnerSessionToken}`
        },
        body: JSON.stringify(payload)
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        showToast(t('Feedback submitted to admin!', 'प्रतिक्रिया एडमिन को भेज दी गई!', 'মতামত অ্যাডমিনের কাছে পাঠানো হয়েছে!'), 'success');
        setShowNewFeedbackModal(false);
        setFbSubject('');
        setFbDescription('');
        fetchPartnerFeedback();
      } else {
        showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
      }
    } catch (err) {
      showToast(t('Network error submitting feedback', 'प्रतिक्रिया भेजने में नेटवर्क त्रुटि', 'মতামত পাঠাতে নেটওয়ার্ক সমস্যা'), 'error');
    }
  };

  const handleSavePartnerProfile = async () => {
    const isPhoneChanged = pProfContactPhone !== initialContactPhone;
    if (isPhoneChanged && !confirmPhoneChangeCheck) {
      showToast(t('Please confirm phone number change by checking the checkbox', 'कृपया चेकबॉक्स को चेक करके फ़ोन नंबर बदलने की पुष्टि करें', 'অনুগ্রহ করে চেকবক্সে টিক দিয়ে ফোন নম্বর পরিবর্তনের বিষয়টি নিশ্চিত করুন'), 'warning');
      return false;
    }

    const tDisplayName = pProfDisplayName ? pProfDisplayName.trim() : '';
    const tAddress = pProfAddress ? pProfAddress.trim() : '';
    const tUpi = pProfPayoutUpiId ? pProfPayoutUpiId.trim() : '';
    const tIfsc = pProfPayoutBankIfsc ? pProfPayoutBankIfsc.trim().toUpperCase() : '';
    const tAccount = pProfPayoutBankAccount ? pProfPayoutBankAccount.trim() : '';
    const tName = pProfPayoutAccountName ? pProfPayoutAccountName.trim() : '';

    if (pProfContactPhone && (pProfContactPhone.length !== 10 || !/^[6-9]\d{9}$/.test(pProfContactPhone))) {
      showToast(t('Enter a valid 10-digit mobile number', 'मान्य 10-अंकीय मोबाइल नंबर दर्ज करें', 'সঠিক ১০ অঙ্কের মোবাইল নম্বর লিখুন'), 'error');
      return false;
    }

    if (tDisplayName.length > 100) {
      showToast(t("Display name cannot exceed 100 characters.", "प्रदर्शन नाम 100 वर्णों से अधिक नहीं हो सकता।", "প্রদর্শন নাম 100 অক্ষরের বেশি হতে পারে না।"), 'error');
      return false;
    }
    if (tAddress.length > 300) {
      showToast(t("Address cannot exceed 300 characters.", "पता 300 वर्णों से अधिक नहीं हो सकता।", "ঠিকানা 300 অক্ষরের বেশি হতে পারে না।"), 'error');
      return false;
    }
    if (tUpi && !/^[a-z0-9.\-_]{2,}@[a-z]{2,}$/i.test(tUpi)) {
      showToast(t("Enter a valid UPI ID like name@bank.", "name@bank की तरह एक मान्य UPI ID दर्ज करें।", "name@bank এর মত একটি বৈধ UPI ID লিখুন।"), 'error');
      return false;
    }
    if (tIfsc && !/^[A-Z]{4}0[A-Z0-9]{6}$/.test(tIfsc)) {
      showToast(t("IFSC must be 11 characters, like SBIN0000300.", "IFSC 11 वर्णों का होना चाहिए, जैसे SBIN0000300।", "IFSC অবশ্যই 11 অক্ষরের হতে হবে, যেমন SBIN0000300।"), 'error');
      return false;
    }
    if (tAccount && !/^\d{9,18}$/.test(tAccount)) {
      showToast(t("Bank account number must be 9 to 18 digits.", "बैंक खाता संख्या 9 से 18 अंकों की होनी चाहिए।", "ব্যাঙ্ক অ্যাকাউন্ট নম্বর 9 থেকে 18 অঙ্কের হতে হবে।"), 'error');
      return false;
    }
    if (tName && !/^[A-Za-z\s.-]{2,80}$/.test(tName)) {
      showToast(t("Enter the account holder's name.", "खाताधारक का नाम दर्ज करें।", "অ্যাকাউন্ট হোল্ডারের নাম লিখুন।"), 'error');
      return false;
    }

    const payload = {
      display_name: tDisplayName,
      contact_phone: pProfContactPhone,
      contact_email: pProfContactEmail,
      address: tAddress,
      payout_upi_id: tUpi,
      payout_bank_account: tAccount,
      payout_bank_ifsc: tIfsc,
      payout_account_name: tName,
      confirm_phone_change: isPhoneChanged ? confirmPhoneChangeCheck : false
    };
    setSavingPartnerProfile(true);
    try {
      const res = await fetch(`${API_BASE}/partner/me`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${partnerSessionToken}`
        },
        body: JSON.stringify(payload)
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        showToast(t('Partner profile updated successfully!', 'पार्टनर प्रोफ़ाइल सफलतापूर्वक अपडेट की गई!', 'অংশীদার প্রোফাইল সফলভাবে আপডেট করা হয়েছে!'), 'success');
        
        // Re-read values from response
        if (data.partner) {
          setPProfDisplayName(data.partner.display_name || '');
          setPProfContactPhone(data.partner.contact_phone || '');
          setPProfContactEmail(data.partner.contact_email || '');
          setPProfAddress(data.partner.address || '');
          setPProfPayoutUpiId(data.partner.payout_upi_id || '');
          setPProfPayoutBankAccount(data.partner.payout_bank_account || '');
          setPProfPayoutBankIfsc(data.partner.payout_bank_ifsc || '');
          setPProfPayoutAccountName(data.partner.payout_account_name || '');
          setInitialContactPhone(data.partner.contact_phone || '');
          setConfirmPhoneChangeCheck(false);
          setPartnerProfileSaved({
            displayName: data.partner.display_name || '',
            contactPhone: data.partner.contact_phone || '',
            contactEmail: data.partner.contact_email || '',
            address: data.partner.address || '',
            payoutUpiId: data.partner.payout_upi_id || '',
            payoutBankAccount: data.partner.payout_bank_account || '',
            payoutBankIfsc: data.partner.payout_bank_ifsc || '',
            payoutAccountName: data.partner.payout_account_name || ''
          });
        }
        return true;
      } else {
        showToast(data.error || data.message || t('Something went wrong', 'कुछ गलत हो गया', 'কিছু একটা ভুল হয়েছে'), 'error');
        return false;
      }
    } catch (err) {
      showToast(t('Network error updating profile', 'प्रोफ़ाइल अपडेट करने में नेटवर्क त्रुटि', 'প্রোফাইল আপডেট করার সময় নেটওয়ার্ক ত্রুটি'), 'error');
      return false;
    } finally {
      setSavingPartnerProfile(false);
    }
  };

  const handleDiscardPartnerProfile = () => {
    if (!partnerProfileSaved) return;
    setPProfDisplayName(partnerProfileSaved.displayName || '');
    setPProfContactPhone(partnerProfileSaved.contactPhone || '');
    setPProfContactEmail(partnerProfileSaved.contactEmail || '');
    setPProfAddress(partnerProfileSaved.address || '');
    setPProfPayoutUpiId(partnerProfileSaved.payoutUpiId || '');
    setPProfPayoutBankAccount(partnerProfileSaved.payoutBankAccount || '');
    setPProfPayoutBankIfsc(partnerProfileSaved.payoutBankIfsc || '');
    setPProfPayoutAccountName(partnerProfileSaved.payoutAccountName || '');
    setConfirmPhoneChangeCheck(false);
  };

  const partnerLeaveGuard = useLeaveGuard(isPartnerDirty, handleSavePartnerProfile, handleDiscardPartnerProfile);

  const handlePartnerTabClick = (tab, cb) => {
    if (partnerAppTab === 'profile' && isPartnerDirty && tab !== 'profile') {
      partnerLeaveGuard.confirmLeave(() => {
        setPartnerAppTab(tab);
        if (cb) cb();
      });
      return;
    }
    setPartnerAppTab(tab);
    if (tab === 'profile' && isPartnerDirty) {
      return;
    }
    if (cb) cb();
  };

  const handleChangePartnerPassword = async () => {
    if (!pProfCurrentPass || !pProfNewPass) {
      showToast(t('Current and new password are required', 'मौजूदा और नया पासवर्ड आवश्यक हैं', 'বর্তমান ও নতুন পাসওয়ার্ড প্রয়োজন'), 'error');
      return;
    }
    if (pProfNewPass !== pProfConfirmNewPass) {
      showToast(t('New passwords do not match', 'नए पासवर्ड मेल नहीं खाते', 'নতুন পাসওয়ার্ড মিলছে না'), 'error');
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/partner/auth/set-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${partnerSessionToken}`
        },
        body: JSON.stringify({ current_password: pProfCurrentPass, new_password: pProfNewPass })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        showToast(t('Password changed successfully!', 'पासवर्ड सफलतापूर्वक बदल गया!', 'পাসওয়ার্ড সফলভাবে পরিবর্তন হয়েছে!'), 'success');
        setShowChangePasswordForm(false);
        setPProfCurrentPass('');
        setPProfNewPass('');
        setPProfConfirmNewPass('');
      } else {
        showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
      }
    } catch (err) {
      showToast(t('Network error changing password', 'पासवर्ड बदलने में नेटवर्क त्रुटि', 'পাসওয়ার্ড পরিবর্তনে নেটওয়ার্ক সমস্যা'), 'error');
    }
  };

  const handleMarkNotificationsRead = async (notification_ids, mark_all = false) => {
    try {
      const payload = mark_all ? { mark_all: true } : { notification_ids };
      const res = await fetch(`${API_BASE}/partner/notifications/mark-read`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${partnerSessionToken}`
        },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        fetchPartnerNotifications();
      }
    } catch (err) {
      console.error('Error marking notifications read:', err);
    }
  };

  const handleNotificationClick = (notif) => {
    handleMarkNotificationsRead([notif.id]);
    setShowNotifDropdown(false);
    if (notif.kind === 'REDEMPTION_APPROVED') {
      setPartnerAppTab('queue');
      setPartnerQueueSubTab('to_fulfill');
    } else if (notif.kind === 'DISPUTE_RESOLVED') {
      setPartnerAppTab('queue');
      setPartnerQueueSubTab('disputes');
    }
  };


  const renderPartnerView = () => <PartnerView />;

  // ----------------------------------------------------
  // 1. MARKETING / ONBOARDING LANDING PAGE
  // ----------------------------------------------------
  const renderMarketingView = () => <MarketingView />;

  const handleStartNewOrder = async (targetShopId, productName) => {
    try {
      const targetStockist = customerStockists.find(s => s.id === targetShopId);
      if (!targetStockist) return;
      setSelectedStockist(targetStockist);
      
      const res = await fetch(`${API_BASE}/products?regionId=${currentUser.region_id}&stockistId=${targetStockist.id}&customer=true`);
      if (!res.ok) return;
      const currentProds = await res.json().catch(() => ({}));
      
      const targetProd = currentProds.find(p => p.name.toLowerCase().includes(productName.toLowerCase()));
      if (targetProd && targetProd.stock_qty > 0) {
        setCustomerCarts(prev => {
          const sid = targetStockist.id;
          const cart = prev[sid] || { stockistId: sid, stockistName: targetStockist.name, items: [], createdAt: Date.now() };
          const items = [{ product: targetProd, quantity: 1, stockistId: sid, stockistName: targetStockist.name }];
          const next = { ...prev, [sid]: { ...cart, items } };
          return enforceCartLimit(next, sid);
        });
        showToast(t(`Started new order at ${targetStockist.name} with ${targetProd.name}!`, `${targetStockist.name} पर ${targetProd.name} के साथ नया ऑर्डर शुरू हुआ!`, `${targetStockist.name}-এ ${targetProd.name} দিয়ে নতুন অর্ডার শুরু হয়েছে!`), 'success');
      } else {
        showToast(t(`Item is currently out of stock at ${targetStockist.name}`, `यह आइटम अभी ${targetStockist.name} पर उपलब्ध नहीं है`, `এই জিনিসটি এখন ${targetStockist.name}-এ স্টকে নেই`), 'warning');
      }
    } catch (err) {
      console.error(err);
    }
  };

  // ----------------------------------------------------
  // 2. CUSTOMER MOBILE APP SIMULATOR
  // ----------------------------------------------------
  const renderCustomerView = () => <CustomerView />;

  // ----------------------------------------------------
  // 3. STOCKIST MOBILE APP SIMULATOR
  // ----------------------------------------------------
  const renderStockistView = () => <StockistView />;

  const renderAdminView = () => <AdminView />;

  // ----------------------------------------------------
  // 5. SYSTEM INSPECTOR (Live SQLite schema view)
  // ----------------------------------------------------
  const renderDbInspector = () => <DbInspector />;

  if (needsSetup) {
    return (
      <ModalLayerContext.Provider value={modalLayerValue}>
        <div className="simulator-shell" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: `calc(100vh / var(--ui-scale))`, padding: '1.5rem', background: 'var(--bg-main)' }}>
        <div className="glass-card" style={{ width: '100%', maxWidth: '440px', padding: '2rem', borderRadius: '16px', border: '1px solid var(--border-color)', background: 'var(--bg-surface-elevated)', backdropFilter: 'blur(16px)', position: 'relative' }}>
          <div style={{ position: 'absolute', top: '1rem', right: '1rem' }}>
            <ThemeToggle theme={resolve(themes.admin)} appName="Setup" onToggle={(e) => toggleTheme('admin', e)} />
          </div>
          {setupSuccessAdmin ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', textAlign: 'center' }}>
              <div style={{ width: '56px', height: '56px', borderRadius: '50%', background: 'var(--success-glow)', color: 'var(--success-text)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto' }}>
                <CheckCircle2 size={32} />
              </div>
              <div>
                <h2 style={{ fontSize: '1.4rem', fontWeight: 'bold', color: 'var(--text-main)', margin: 0 }}>
                  {t('Setup Complete!', 'सेटअप पूरा हुआ!', 'সেটআপ সম্পন্ন হয়েছে!')}
                </h2>
                <div style={{ marginTop: '0.75rem', padding: '0.75rem', borderRadius: '8px', background: 'var(--surface-overlay)', border: '1px solid var(--border-color)', textAlign: 'left', fontSize: '0.8rem', color: 'var(--text-main)' }}>
                  <div style={{ fontWeight: '600', marginBottom: '0.25rem' }}>
                    {t('Summary of setup:', 'सेटअप का सारांश:', 'সেটআপের বিবরণ:')}
                  </div>
                  <div style={{ color: 'var(--text-muted)' }}>
                    • {t(`Administrator account created (${setupSuccessAdmin.phone})`, `प्रशासक खाता बनाया गया (${setupSuccessAdmin.phone})`, `অ্যাডমিনিস্ট্রেটর অ্যাকাউন্ট তৈরি করা হয়েছে (${setupSuccessAdmin.phone})`)}
                  </div>
                  <div style={{ color: 'var(--text-muted)' }}>
                    • {t('Initial platform settings and commission structure initialized', 'प्रारंभिक प्लेटफ़ॉर्म सेटिंग्स और कमीशन संरचना आरंभ की गई', 'প্রাথমিক প্ল্যাটফর্ম সেটিংস এবং কমিশন কাঠামো শুরু করা হয়েছে')}
                  </div>
                </div>
              </div>
              <button
                className="btn btn-accent"
                style={{ width: '100%', padding: '0.75rem', fontSize: '0.9rem', fontWeight: 'bold' }}
                onClick={() => {
                  setNeedsSetup(false);
                  setActiveRole('admin');
                  setAdminTab('analytics');
                  if (setupSuccessAdmin.user && setupSuccessAdmin.token) {
                    persistSession(setupSuccessAdmin.user, setupSuccessAdmin.token);
                  } else {
                    setLoginPhone(setupSuccessAdmin.phone);
                  }
                  setShowCustomerSignup(false);
                  setShowStockistSignup(false);
                  showToast(t('Welcome to Admin Dashboard', 'एडमिन डैशबोर्ड में आपका स्वागत है', 'অ্যাডমিন ড্যাশবোর্ডে স্বাগতম'), 'success');
                }}
              >
                {t('Go to dashboard', 'डैशबोर्ड पर जाएं', 'ড্যাশবোর্ডে যান')} →
              </button>
            </div>
          ) : (
            <form onSubmit={handleCreateAdminSetup} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div style={{ textAlign: 'center' }}>
                <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--text-main)', margin: 0, marginBottom: '0.35rem' }}>
                  {t('Welcome to Beniffy', 'Beniffy में आपका स्वागत है', 'Beniffy-তে স্বাগতম')}
                </h2>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0 }}>
                  {t('No accounts exist yet. Create the administrator account to get started.', 'अभी कोई खाता नहीं है। शुरू करने के लिए एडमिन खाता बनाएं।', 'এখনো কোনো অ্যাকাউন্ট নেই। শুরু করতে অ্যাডমিন অ্যাকাউন্ট তৈরি করুন।')}
                </p>
              </div>

              {setupError && (
                <div style={{ background: 'var(--danger-bg)', border: '1px solid rgba(239, 68, 68, 0.4)', color: 'var(--danger-text)', padding: '0.75rem', borderRadius: '8px', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <AlertCircle size={16} />
                  <span>{setupError}</span>
                </div>
              )}

              <div className="input-group">
                <label className="input-label" style={{ fontSize: '0.8rem', fontWeight: '600', color: 'var(--text-main)' }}>
                  {t('Administrator Name', 'प्रशासक का नाम', 'অ্যাডমিনিস্ট্রেটরের নাম')}
                </label>
                <input
                  type="text"
                  className="text-input"
                  placeholder={t('e.g. System Administrator', 'जैसे: सिस्टम एडमिन', 'যেমন: সিস্টেম অ্যাডমিন')}
                  value={setupName}
                  onChange={e => setSetupName(e.target.value)}
                  style={{ width: '100%', padding: '0.65rem 0.85rem', fontSize: '0.85rem' }}
                />
              </div>

              <div className="input-group">
                <label className="input-label" style={{ fontSize: '0.8rem', fontWeight: '600', color: 'var(--text-main)' }}>
                  {t('Phone Number (10 digits)', 'फ़ोन नंबर (10 अंक)', 'ফোন নম্বর (১০ সংখ্যা)')}
                </label>
                <PhoneInput
                  className="text-input" placeholder="9876543210" value={setupPhone} onChange={e => setSetupPhone(e.target.value)}
                  style={{ width: '100%', padding: '0.65rem 0.85rem', fontSize: '0.85rem' }}
                />
              </div>

              <div className="input-group">
                <label className="input-label" style={{ fontSize: '0.8rem', fontWeight: '600', color: 'var(--text-main)' }}>
                  {t('Email', 'ईमेल', 'ইমেইল')}
                </label>
                <input
                  type="email"
                  className="text-input"
                  // i18n-ignore: Email format placeholder
                  placeholder="you@example.com"
                  value={adminSetupEmail}
                  onChange={e => setAdminSetupEmail(e.target.value)}
                  style={{ width: '100%', padding: '0.65rem 0.85rem', fontSize: '0.85rem' }}
                />
              </div>

              <button
                type="submit"
                className="btn btn-accent"
                disabled={isSubmittingSetup}
                style={{ width: '100%', padding: '0.75rem', fontSize: '0.9rem', fontWeight: 'bold', marginTop: '0.25rem' }}
              >
                {isSubmittingSetup ? t('Creating...', 'बनाया जा रहा है...', 'তৈরি করা হচ্ছে...') : t('Create Administrator Account', 'प्रशासक खाता बनाएं', 'অ্যাডমিনিস্ট্রেটর অ্যাকাউন্ট তৈরি করুন')}
              </button>

              <div style={{ textAlign: 'center', fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '-0.25rem' }}>
                {t("You'll log in with this phone number or email and an OTP.", "आप इस फ़ोन नंबर या ईमेल और ओटीपी से लॉग इन करेंगे।", "আপনি এই ফোন নম্বর বা ইমেল এবং একটি ওটিপি দিয়ে লগ ইন করবেন।")}
              </div>
            </form>
          )}
        </div>
      </div>
      </ModalLayerContext.Provider>
    );
  }

  const getTabRows = (tab) => {
    switch (tab) {
      case 'leads': return partnerLeads;
      case 'vendors': return vendors;
      case 'regions': return adminRegionsList;
      case 'bill_photos': return adminBillPhotos;
      case 'audit_log': return adminAuditLogs;
      case 'feedback': return allFeedbackReports;
      case 'anomalies': return anomalies;
      case 'redemptions': return pendingRedemptions;
      default: return [];
    }
  };

  const isUnread = (tab) => {
    if (currentUser?.role !== 'ADMIN') return false;
    if (tab === 'analytics' || tab === 'health' || tab === 'audit_log') return false;
    const rows = getTabRows(tab);
    const newest = newestTs(rows, 'created_at');
    if (!newest) return false;
    const seen = Date.parse(tabLastSeen[tab] || '') || 0;
    return newest > seen;
  };

  const advancedHasUnread = ADVANCED_TABS.some(t => isUnread(t));

  const priceChanged = editingProduct ? (Math.abs(parseFloat(editProdPrice || 0) - editingProduct.price) > 0.001 || Math.abs(parseFloat(editProdCostPrice || 0) - editingProduct.cost_price) > 0.001) : false;

  const appCtx = {
    FormData, UNRESOLVED_LEAD_STATUSES, aadhaarDisplay, aadhaarError, activeRole, activeStripIndex, addToCart, adminAuditLogs, adminBillPhotos, adminContentRef, adminCustomerSearch, adminCustomers, adminFetch, adminFraudReports, adminGenericRewards, adminIncludeInactiveCustomers, adminIncludeInactiveStockists, adminNewVendor, adminOutboxList, adminPartnerFeedback, adminPartnerPayouts, adminPartners, adminPayoutChanges, adminPayouts, adminRedemptionApprovals, adminRegionFilter, adminRegionsList, adminSettingsSubTab, adminSetupConfirmed, adminSetupDismissed, adminSetupSummary, adminStockistLookupLoading, adminStockistLookupResult, adminStockistSearchField, adminStockistSearchText, adminStockists, adminSupportEmail, adminSupportHours, adminSupportPhone, adminSupportWhatsapp, adminTab, adminUnreadPayoutChangesCount, advancedHasUnread, allFeedbackReports, allSystemRegions, analyticsData, analyticsError, analyticsLoading, analyticsRange, anomalies, appliedCouponId, approveNotes, auditFilterAction, auditFilterAdmin, auditFilterEntityType, availablePartners, availableRewards, billHistoryData, billHistoryProduct, billImgErrors, billPhotoDateFrom, billPhotoDateTo, billPhotoStockistFilter, blacklistFilter, blacklistSearch, blacklistedUsers, calcBill, calcConfig, calcCustomers, calcMarketplace, calculatorCollapsed, cartDeliveryFee, cartFulfillment, cartPickupSlots, cartSubtotal, cartTotal, changePhoneCurrentOtp, changePhoneMethod, changePhoneNewNumber, changePhoneNewOtp, changePhoneStep, changingSlotOrderId, checkoutPaymentMethod, checkoutResult, clearAdminOutbox, closeCustomerModals, closedUntilDraft, closedUntilPreset, commissionConfigs, commissionConfirmRef, commissionPreviewLoading, commissionRateError, commissionRatePreview, commissionSubmitting, commissionTypedConfirm, confirmModal, confirmPhoneChangeCheck, confirmTypedText, cookieBannerRef, costError, couponDiscount, couponsExpanded, createStkClose, createStkEta, createStkName, createStkOpen, createStkPhone, createStkRadius, createStkRate, createStkRegion, createStkVendor, currentCart, currentUser, customerAppTab, customerBalance, customerBindings, customerCarts, customerHeldBalance, customerLeaveGuard, customerLedger, customerOrders, customerProducts, customerRedemptions, customerSearch, customerSignupMissing, customerStockists, customerTermsAgreed, customerWhatsappOptIn, dbResetStatus, dbState, dbTab, deactWarnModal, deactWarnPackages, deactWarnRowId, deliveredComment, deliveredModalOrder, deliveredRating, deliveryAddress, deliverySwitchConfirm, demoOtpMode, devToolsEnabled, dismissReason, disputeReasonText, editCustomerEmail, editCustomerName, editProdBillFile, editProdCostPrice, editProdDescription, editProdImagePreview, editProdName, editProdPrice, editStkAddress, editStkClose, editStkEta, editStkIdNumber, editStkIdType, editStkKeepOldVendor, editStkLinkedAccount, editStkMinOrder, editStkName, editStkOpen, editStkOwnerName, editStkPhone, editStkRadius, editStkRegion, editStkVendor, editingGenericReward, editingPkg, editingProduct, editingRegion, editingVendor, editingVendorName, editingVendorRegionId, enablePushAlerts, enteredPins, estimatedEarnPoints, executeRedeemPoints, expandedBreakdownOrders, expandedKycRow, exportRedemptionsCsv, fbCategory, fbDescription, fbFulfilledRedemptions, fbRedemptionId, fbSubject, fbTypeRadio, feedbackRating, feedbackReason, feedbackSubTab, fetchAdminBillPhotos, fetchAdminGenericRewards, fetchAdminIntegrations, fetchAdminOutbox, fetchAdminPartners, fetchAdminPayoutChanges, fetchAdminPayouts, fetchAdminRegions, fetchAdminVendors, fetchAnalytics, fetchAvailableRewards, fetchDbState, fetchHealthData, fetchPartnerDashboard, fetchPartnerFeedback, fetchPartnerPackages, fetchPartnerProfile, fetchPartnerQueue, fetchPartnerRegions, fetchRedemptionApprovals, flagClearData, flagClearError, flagClearNote, formatAadhaar, formatBillDate, formatBillPrice, formatFulfillmentPayment, formatOrderStatusDisplay, formatPickupSlotDisplay, formatPoints, fraudDescription, fraudLinkedEntityId, fraudReportAdminNotes, fraudReportTab, fraudSubject, fulfillNotes, fulfilledSearchText, genericRewardActive, genericRewardCooldownDays, genericRewardCooldownMode, genericRewardErrors, genericRewardValidUntil, getAvailableSlots, getOrderAmountToPay, getShopUpiUri, globalConfigDirty, globalCutPct, globalPointsPct, globalReinvestPct, goToAdminTab, groupedPartnerRegions, handleAddLeadNote, handleAddNewProduct, handleAddRegion, handleAdminRefund, handleApproveKyc, handleApproveRedemption, handleAssignVendorToStockist, handleBlacklistKycUser, handleChangePartnerPassword, handleChangeStockistRegion, handleCheckout, handleClearFlag, handleClearRateLimits, handleCompleteAdminSetup, handleCompleteRedemption, handleCostToPartnerChange, handleCreateStockist, handleCreateVendor, handleCustomerRegister, handleCustomerTabClick, handleDeactivateRegion, handleDeactivateVendor, handleDeleteAdminRegion, handleDeleteProduct, handleDeleteRegion, handleDeleteStockist, handleDeliveredSkipReview, handleDeliveredSubmitReview, handleDiscardPartnerProfile, handleDiscardProfile, handleDiscardSettings, handleDismissAnomaly, handleDisputeRedemption, handleEditStockist, handleEditVendorSave, handleFaceValueChange, handleFlagAnomaly, handleFulfillRedemption, handleHideUnmaskedId, handleInvestigateAnomaly, handleIssuePointsCredit, handleKycLookup, handleLogout, handleMarkAllNotificationsRead, handleMarkNotificationRead, handleMarkNotificationsRead, handleMarkPartnerPayoutPaid, handleMarkPayoutsPaid, handleNoShowAction, handleNotificationClick, handleOpenCustomerSignup, handleOpenNotificationLink, handleOpenStockistSignup, handlePartnerEmailLogin, handlePartnerForgotPassword, handlePartnerLogout, handlePartnerResetPasswordLanding, handlePartnerSendOtp, handlePartnerSetupComplete, handlePartnerSubmit, handlePartnerTabClick, handlePartnerVerifyOtp, handlePointCostChange, handlePreviewCommissionRate, handlePromoteLeadSubmit, handlePurchaseStock, handleReactivateRegion, handleReactivateVendor, handleReconsiderLead, handleRejectBill, handleRejectKyc, handleRejectLeadSubmit, handleRejectOrder, handleRejectRedemption, handleReleaseSplit, handleRemoveAccountRequest, handleRemoveStoreOverride, handleRemoveVendor, handleReorder, handleResetDb, handleResolveDispute, handleRestoreAccount, handleSaveAdminRegion, handleSaveEditCustomer, handleSaveEditProduct, handleSaveFeedback, handleSaveGlobalConfig, handleSavePackage, handleSavePartnerFeedback, handleSavePartnerProfile, handleSavePickupSlot, handleSaveProfile, handleSaveSettings, handleSaveStoreOverride, handleSaveSupportSettings, handleSendCurrentPhoneOtp, handleSendNewPhoneOtp, handleSendOtp, handleSetAdminTab, handleShowUnmaskedId, handleStartEditProduct, handleStartNewOrder, handleStockistRegister, handleStockistTabClick, handleSubmitCommissionRate, handleSubmitFraudReport, handleSwitchToDelivery, handleSwitchToDeliveryConfirmed, handleSyncOfflineQueue, handleToastPointerEnter, handleToastPointerLeave, handleToggleCustomerDeactivate, handleTogglePackageActive, handleToggleStockistDeactivate, handleUpdateFraudReportStatus, handleUpdateOrderStatus, handleUpdatePartnerFeedback, handleVerifyBill, handleVerifyCurrentPhoneOtp, handleVerifyNewPhoneOtp, handleVerifyOtp, handleVerifyPickupPIN, handleViewDocument, handleViewSignedUrl, handoverPaymentMethods, hasBroadband, hasBroadbandAnswered, hasSeenSwipeHint, healthData, highlightedProductId, initialContactPhone, integrationsList, isCompletingSetup, isCustomerDirty, isDevMode, isPartnerDirty, isPickupSlotPassed, isSettingsDirty, isUnread, kycActionError, kycActionReason, kycActionReasonRef, kycActionType, kycActionUserId, kycApproveHighFlags, kycApproveSelectedVendor, kycApproveUser, kycApproveVendors, lang, ledgerAmountColor, loadCustomerData, loadStockistData, loadingOutbox, loginErrorMessage, loginOtp, loginPhone, lowStockThreshold, markingPartnerId, maskAadhaar, newCommissionRate, newLeadNoteText, newProdBillFile, newProdCategory, newProdCostPrice, newProdDescription, newProdImagePreview, newProdInitialStock, newProdName, newProdPrice, newRegionId, newRegionServiceTypes, newStockistRegion, noBroadbandProvider, noCableProvider, noShowAlert, notifications, nowTick, offlineMode, offlineQueue, onAadhaarChange, openAddPackageModal, openEditPackageModal, openKycApproveModal, openPromoteLeadModal, otpDeliveryInfo, otpSent, outboxChannelFilter, overrideCutPct, overridePointsPct, overrideReinvestPct, overrideStockistId, overrideToDelete, pProfAddress, pProfConfirmNewPass, pProfContactEmail, pProfContactPhone, pProfCounts, pProfCurrentPass, pProfDisplayName, pProfNewPass, pProfPayoutAccountName, pProfPayoutBankAccount, pProfPayoutBankIfsc, pProfPayoutUpiId, partnerActiveFilter, partnerAppTab, partnerConfirmPasswordLanding, partnerContactName, partnerDashData, partnerData, partnerDisputesList, partnerEmail, partnerFeedbackList, partnerFeedbackNotes, partnerFeedbackStatus, partnerFeedbackSubmitting, partnerForgotEmail, partnerLeads, partnerLeaveGuard, partnerLoginEmail, partnerLoginOtp, partnerLoginPassword, partnerLoginPhone, partnerLoginTab, partnerName, partnerNewPasswordLanding, partnerNotifList, partnerOtpSent, partnerPackagesList, partnerPhone, partnerQueueList, partnerQueueSubTab, partnerRegionFilter, partnerRegionId, partnerRegionsList, partnerResetToken, partnerServiceFilter, partnerServiceTypes, partnerSubTab, paymentRefModalOpen, paymentRefValue, paymentsMode, pendingKyc, pendingRedemptions, pkgActiveRegions, pkgCostToPartner, pkgDesc, pkgDurationDays, pkgDurationMode, pkgFaceValue, pkgName, pkgPointCost, pkgServiceType, pointsCreditAmount, pointsCreditReason, pointsToRupees, prepElapsedOrders, previousStockistId, priceChanged, profileAddress, profileAvailablePartners, profileBroadbandPartnerId, profileCablePartnerId, profileHasBroadband, profileName, profileNoBroadband, profileNoCable, profileRegion, profileSaving, profileWhatsappOptIn, promoteDisplayName, promoteRegionId, promoteServiceTypes, redeemAmount, redemptionApprovalSubTab, redemptionSuccessModal, regAddress, regDocPhoto, regEmail, regKycNumber2, regKycType2, regName, regPhone, regPhoneError, regRegion, regShopName, regionCardOpenState, regionCode, regionCodeUserEdited, regionDeliveryFee, regionModalError, regionName, regions, rejectLeadReason, rejectOrderModal, rejectReason, rejectReasonText, rejectingBill, renderAuthForm, renderCancelButtonOrClosed, renderCustomerPaymentBadge, renderCustomerPaymentText, renderKycStatusBadge, renderSetupSummaryText, reportFlag, rescheduleSlot, resetAuthForm, resolve, resolveNotes, resolveOutcome, restockQuantities, revealedIds, savingGenericReward, savingPartnerProfile, savingSettings, savingSupportSettings, selectedCustomerDetail, selectedDisputeItem, selectedFeedbackDetail, selectedFraudReportDetail, selectedFulfillItem, selectedKycDocument, selectedLeadDetail, selectedLeadToPromote, selectedPartnerDetail, selectedPartnerFeedback, selectedRedemptionDetail, selectedRedemptionToApprove, selectedRedemptionToReject, selectedRedemptionToResolve, selectedRegionId, selectedRestockVendorId, selectedStockist, selectedStockistDetail, selfServiceLoading, selfServiceNewOtp, selfServiceNewPhone, selfServiceOtp, selfServiceOtpSent, setAadhaarDigits, setAadhaarDisplay, setAadhaarError, setActiveRole, setActiveStripIndex, setAdminCustomerSearch, setAdminIncludeInactiveCustomers, setAdminIncludeInactiveStockists, setAdminNewVendor, setAdminRegionFilter, setAdminSettingsSubTab, setAdminSetupDismissed, setAdminStockistLookupResult, setAdminStockistSearchField, setAdminStockistSearchText, setAdminSupportEmail, setAdminSupportHours, setAdminSupportPhone, setAdminSupportWhatsapp, setAdminTab, setAnalyticsRange, setAppliedCouponId, setApproveNotes, setAuditFilterAction, setAuditFilterAdmin, setAuditFilterEntityType, setBillHistoryData, setBillHistoryProduct, setBillImgErrors, setBillPhotoDateFrom, setBillPhotoDateTo, setBillPhotoStockistFilter, setBlacklistFilter, setBlacklistSearch, setCalcBill, setCalcCustomers, setCalcMarketplace, setCalculatorCollapsed, setCartFulfillment, setCartPickupSlots, setChangePhoneCurrentOtp, setChangePhoneMethod, setChangePhoneNewNumber, setChangePhoneNewOtp, setChangePhoneStep, setChangingSlotOrderId, setCheckoutPaymentMethod, setCheckoutResult, setClosedUntilDraft, setClosedUntilPreset, setCommissionPreviewLoading, setCommissionRateError, setCommissionRatePreview, setCommissionSubmitting, setCommissionTypedConfirm, setConfirmModal, setConfirmPhoneChangeCheck, setConfirmTypedText, setCookieConsent, setCouponsExpanded, setCreateStkClose, setCreateStkEta, setCreateStkName, setCreateStkOpen, setCreateStkPhone, setCreateStkRadius, setCreateStkRate, setCreateStkRegion, setCreateStkVendor, setCustomerAppTab, setCustomerCarts, setCustomerSearch, setCustomerTermsAgreed, setCustomerWhatsappOptIn, setDbTab, setDeactWarnModal, setDeliveredComment, setDeliveredModalOrder, setDeliveredRating, setDeliveryAddress, setDeliverySwitchConfirm, setDismissReason, setDisputeReasonText, setEditCustomerEmail, setEditCustomerName, setEditProdBillFile, setEditProdCostPrice, setEditProdDescription, setEditProdImageFile, setEditProdImagePreview, setEditProdName, setEditProdPrice, setEditStkAddress, setEditStkClose, setEditStkEta, setEditStkIdNumber, setEditStkIdType, setEditStkKeepOldVendor, setEditStkLinkedAccount, setEditStkMinOrder, setEditStkName, setEditStkOpen, setEditStkOwnerName, setEditStkPhone, setEditStkRadius, setEditStkRegion, setEditStkVendor, setEditingGenericReward, setEditingProduct, setEditingRegion, setEditingVendor, setEditingVendorName, setEditingVendorRegionId, setEnteredPins, setExpandedKycRow, setFbCategory, setFbDescription, setFbRedemptionId, setFbSubject, setFbTypeRadio, setFeedbackRating, setFeedbackReason, setFeedbackSubTab, setFlagClearData, setFlagClearError, setFlagClearNote, setFraudDescription, setFraudLinkedEntityId, setFraudLinkedEntityType, setFraudReportAdminNotes, setFraudReportTab, setFraudSubject, setFulfillNotes, setFulfilledSearchText, setGenericRewardActive, setGenericRewardCooldownDays, setGenericRewardCooldownMode, setGenericRewardErrors, setGenericRewardMinOrder, setGenericRewardValidUntil, setGlobalConfigDirty, setGlobalCutPct, setGlobalPointsPct, setGlobalReinvestPct, setHandoverPaymentMethods, setHasBroadband, setHasBroadbandAnswered, setHasSeenSwipeHint, setKycActionError, setKycActionReason, setKycActionType, setKycActionUserId, setKycApproveSelectedVendor, setLang, setLoginErrorMessage, setLoginOtp, setLoginPhone, setLowStockThreshold, setMarkingPartnerId, setNewCommissionRate, setNewLeadNoteText, setNewProdBillFile, setNewProdCategory, setNewProdCostPrice, setNewProdDescription, setNewProdImageFile, setNewProdImagePreview, setNewProdInitialStock, setNewProdName, setNewProdPrice, setNewRegionId, setNewRegionServiceTypes, setNewStockistRegion, setNoBroadbandProvider, setNoCableProvider, setNoShowAlert, setOtpSent, setOutboxChannelFilter, setOverrideCutPct, setOverridePointsPct, setOverrideReinvestPct, setOverrideStockistId, setOverrideToDelete, setPProfAddress, setPProfConfirmNewPass, setPProfContactEmail, setPProfContactPhone, setPProfCurrentPass, setPProfDisplayName, setPProfNewPass, setPProfPayoutAccountName, setPProfPayoutBankAccount, setPProfPayoutBankIfsc, setPProfPayoutUpiId, setPartnerActiveFilter, setPartnerAppTab, setPartnerConfirmPasswordLanding, setPartnerContactName, setPartnerEmail, setPartnerFeedbackNotes, setPartnerFeedbackStatus, setPartnerFeedbackSubmitting, setPartnerForgotEmail, setPartnerLoginEmail, setPartnerLoginOtp, setPartnerLoginPassword, setPartnerLoginPhone, setPartnerLoginTab, setPartnerName, setPartnerNewPasswordLanding, setPartnerOtpSent, setPartnerPhone, setPartnerQueueSubTab, setPartnerRegionFilter, setPartnerRegionId, setPartnerServiceFilter, setPartnerServiceTypes, setPartnerSubTab, setPaymentRefModalOpen, setPaymentRefValue, setPhoneEl, setPkgActiveRegions, setPkgCostTouched, setPkgDesc, setPkgDurationDays, setPkgDurationMode, setPkgName, setPkgServiceType, setPointsCreditAmount, setPointsCreditReason, setPreviousStockistId, setProfileAddress, setProfileBroadbandPartnerId, setProfileCablePartnerId, setProfileHasBroadband, setProfileName, setProfileNoBroadband, setProfileNoCable, setProfileRegion, setProfileWhatsappOptIn, setPromoteDisplayName, setPromoteRegionId, setPromoteServiceTypes, setRedeemSuccessModal, setRedemptionApprovalSubTab, setRedemptionSuccessModal, setRegAddress, setRegDocPhoto, setRegEmail, setRegKycNumber2, setRegKycType2, setRegName, setRegPhone, setRegPhoneError, setRegRegion, setRegShopName, setRegionCode, setRegionCodeUserEdited, setRegionDeliveryFee, setRegionModalError, setRegionName, setRejectLeadId, setRejectLeadReason, setRejectOrderModal, setRejectReason, setRejectReasonText, setRejectingBill, setReportFlag, setRescheduleSlot, setResolveNotes, setResolveOutcome, setRestockQuantities, setRevealedIds, setSavingGenericReward, setSelectedCustomerDetail, setSelectedDisputeItem, setSelectedFeedbackDetail, setSelectedFraudReportDetail, setSelectedFulfillItem, setSelectedLeadDetail, setSelectedPartnerDetail, setSelectedPartnerFeedback, setSelectedPayoutIds, setSelectedRedemptionDetail, setSelectedRedemptionToApprove, setSelectedRedemptionToReject, setSelectedRedemptionToResolve, setSelectedRegionId, setSelectedRestockVendorId, setSelectedStockist, setSelectedStockistDetail, setSelfServiceLoading, setSelfServiceNewOtp, setSelfServiceNewPhone, setSelfServiceOtp, setSelfServiceOtpSent, setSettingsDraft, setSettingsErrors, setSetupConfirmPassword, setSetupEmail, setSetupPassword, setSetupStep, setShopSearchQuery, setShowAddProductModal, setShowAddRegionModal, setShowAdvanced, setShowApproveRedemptionModal, setShowBillHistoryModal, setShowCartsSheet, setShowChangePasswordForm, setShowChangePhoneModal, setShowCommissionRateModal, setShowCookiesPolicyModal, setShowCreateStockistModal, setShowCustomDate, setShowCustomerDetailModal, setShowDevSettings, setShowDisputeModal, setShowEditCustomerModal, setShowEditStockistModal, setShowFeedbackDetailModal, setShowFraudReportModal, setShowFulfillModal, setShowGenericRewardModal, setShowInactiveVendors, setShowKycActionModal, setShowKycApproveModal, setShowKycDocumentModal, setShowNewFeedbackModal, setShowNotifDropdown, setShowNotificationPanel, setShowPartnerApply, setShowPartnerFeedbackModal, setShowPartnerForgotForm, setShowPersonalDetails, setShowPkgModal, setShowPointsCreditModal, setShowPrivacyPolicyModal, setShowPromoteLeadModal, setShowRedeemConfirmModal, setShowRefundPolicyModal, setShowRegionModal, setShowRejectBillModal, setShowRejectLeadModal, setShowRejectRedemptionModal, setShowRejectedLeads, setShowRemoveOverrideConfirmModal, setShowResolveDisputeModal, setShowSelfServicePhoneModal, setShowStockistDetailModal, setShowStockistRegionModal, setShowStoreOverrideModal, setShowTermsModal, setSignupBroadbandPartnerId, setSignupCablePartnerId, setSignupReferralCode, setSimulatedWaMessage, setSlotError, setSplash, setStockistActiveTab, setStockistBindingsCount, setStockistListModal, setStockistModalSearch, setStockistProductSearch, setStockistProfile, setSubmittingFeedbackOrder, setSupportSettingsDirty, setSwipeStartX, setSwipeStartY, setToast, setToastPaused, setTrackingOrder, setTransactionsSubTab, setVendorAdminStockistId, setVendorAdminVendorId, setViewingBillModal, settingsDraft, settingsErrors, setupCompleteError, setupConfirmPassword, setupEmail, setupPassword, setupProgress, setupStep, shopSearchQuery, showAddProductModal, showAddRegionModal, showAdvanced, showCartsSheet, showChangePasswordForm, showCustomDate, showCustomerSignup, showDevSettings, showDisputeModal, showFeedbackDetailModal, showFirstTimeSetupFlow, showFulfillModal, showInactiveVendors, showInactiveVendorsRef, showNewFeedbackModal, showNotifDropdown, showNotificationPanel, showPartnerApply, showPartnerFeedbackModal, showPartnerForgotForm, showPersonalDetails, showPkgModal, showRejectedLeads, showStockistSignup, showToast, signupBroadbandPartnerId, signupCablePartnerId, signupIdentifierType, signupReferralCode, signupShowMissing, signupSubmitting, simulatedWaMessage, slotError, smsMode, splash, stockistActiveTab, stockistAnalytics, stockistApprovedVendors, stockistAvailableVendors, stockistBindingsCount, stockistLeaveGuard, stockistListModal, stockistModalSearch, stockistOrders, stockistProductSearch, stockistProducts, stockistProfile, stockistSignupMissing, stripScrollRef, submittingFeedbackOrder, supportEmail, supportHours, supportPhone, supportSettingsDirty, supportSettingsError, supportSettingsSuccess, swipeStartX, swipeStartY, switchViewToRole, t, themes, toast, toastPaused, toastTimerRef, toggleBreakdown, toggleOfflineMode, togglePhoneTheme, toggleRegionCard, toggleTheme, trackingOrder, transactionsSubTab, triggerConfirmModal, triggerInfoModal, unreadNotifCount, unreadNotificationsCount, unresolvedLeads, updateCartQty, vendorAdminStockistId, vendorAdminVendorId, vendors, viewingBillModal
  };

  return (
    <AppContext.Provider value={appCtx}>
    <ModalLayerContext.Provider value={modalLayerValue}>
      <div className="simulator-shell">
      
      {/* Toast popup */}
      {toast && <ToastLayer />}
      {/* Global Confirm Modal */}
      {confirmModal && <ConfirmModal />}

      {/* Delivered Celebratory Popup (Swiggy Pattern) */}
      {deliveredModalOrder && <DeliveredModal />}

      {/* Simulator Workspace Header */}
      <SimulatorHeader />

      {/* Workspace Area */}
      <div className="workspace-content">
        <main className="main-viewport">
          {currentUser && currentUser.email && currentUser.email.includes('fastnet.invalid') ? (
            <PanelErrorBoundary key="add-email" t={t}>
              <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', width: '100%', padding: '2rem' }}>
                <div className="glass-card" style={{ width: '450px', maxWidth: '100%', borderRadius: '16px', overflow: 'hidden', background: 'var(--bg-surface)', padding: 0 }}>
                  {renderAddEmailScreen()}
                </div>
              </div>
            </PanelErrorBoundary>
          ) : (
            <>
              {activeRole === 'marketing' && <PanelErrorBoundary key={activeRole} t={t}>{renderMarketingView()}</PanelErrorBoundary>}
              {activeRole === 'customer' && <PanelErrorBoundary key={activeRole} t={t}>{renderCustomerView()}</PanelErrorBoundary>}
              {activeRole === 'stockist' && <PanelErrorBoundary key={activeRole} t={t}>{renderStockistView()}</PanelErrorBoundary>}
              {activeRole === 'partner' && <PanelErrorBoundary key={activeRole} t={t}>{renderPartnerView()}</PanelErrorBoundary>}
              {activeRole === 'admin' && <PanelErrorBoundary key={activeRole} t={t}>{renderAdminView()}</PanelErrorBoundary>}
              {activeRole === 'db' && <PanelErrorBoundary key={activeRole} t={t}>{renderDbInspector()}</PanelErrorBoundary>}
            </>
          )}

          {/* Redemption Detail Modal Overlay */}
          {selectedRedemptionDetail && (
            <ModalLayer>
            <div className="modal-overlay">
              <div className="modal-content glass-card" style={{ maxWidth: '500px' }}>
                <PanelErrorBoundary t={t}>
                {/* Modal content implementation would go here */}
                </PanelErrorBoundary>
              </div>
            </div>
            </ModalLayer>
          )}
        </main>

        {/* Left Side API Request Log stream */}
        {devToolsEnabled && showDevSettings && activeRole !== 'db' && (
          <aside className="inspector-panel">
            <div className="inspector-header">
              <span style={{ fontWeight: 'bold', fontSize: '0.8rem', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                {/* i18n-ignore: Dev-only gateway log stream */}
                <Database size={14} style={{ color: 'var(--primary)' }} /> Live Gateway Request Logs
              </span>
              <button 
                onClick={() => setApiLogs([])} 
                style={{ background: 'none', border: 'none', color: 'var(--text-muted)', fontSize: '0.7rem', cursor: 'pointer' }}
              >
                {/* i18n-ignore: Dev-only gateway log stream */}
                Clear Logs
              </button>
            </div>
            
            <div className="inspector-body">
              {apiLogs.map(log => (
                <div key={log.id} className="log-line" style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.15rem' }}>
                    <span style={{ color: 'var(--text-muted)' }}>[{log.timestamp}]</span>
                    <span style={{ 
                      fontWeight: 'bold', 
                      color: log.status >= 200 && log.status < 300 ? 'var(--accent)' : 'var(--danger)' 
                    }}>
                      {log.method} {log.status}
                    </span>
                  </div>
                  <div style={{ color: 'var(--text-main)', wordBreak: 'break-all' }}>{log.url}</div>
                  {log.payload && (
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.65rem', marginTop: '0.1rem' }}>
                      {/* i18n-ignore: Dev-only gateway log stream */}
                      Payload: <span style={{ color: 'var(--secondary)' }}>{log.payload}</span>
                    </div>
                  )}
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.65rem' }}>
                    {/* i18n-ignore: Dev-only gateway log stream */}
                    Resp: <span style={{ color: 'var(--success-text)' }}>{log.response}</span>
                  </div>
                </div>
              ))}
              {apiLogs.length === 0 && (
                <div style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2rem' }}>
                  {/* i18n-ignore: Dev-only gateway log stream */}
                  No requests logged yet. Interact with the simulators to view system logs.
                </div>
              )}
            </div>
          </aside>
        )}
      </div>

      {/* R3 Confirmation Modal */}
      {showRedeemConfirmModal && <RedeemConfirmModal />}

      {/* Generic Reward Modal */}
      {showGenericRewardModal && <GenericRewardModal />}


      {/* R3 Success Modal */}
      {redeemSuccessModal && <RedeemSuccessModal />}

      {/* R4 Customer Fraud Report Modal */}
      {showFraudReportModal && <FraudReportModal />}

      {/* R5 Edit Customer Contact Modal */}
      {showEditCustomerModal && selectedCustomerDetail && <EditCustomerModal />}

      {/* R5 Change Customer Phone Modal */}
      {showChangePhoneModal && selectedCustomerDetail && <ChangePhoneModal />}

      {/* BF5b Add/Edit Region Modal */}
      {showRegionModal && <RegionModal />}

      {/* R5 Manual Points Credit Modal */}
      {showPointsCreditModal && selectedCustomerDetail && <PointsCreditModal />}

      {/* R5 Customer Detail Modal */}
      {showCustomerDetailModal && selectedCustomerDetail && <CustomerDetailModal />}

      {/* R6 Create Stockist Modal */}
      {showCreateStockistModal && <CreateStockistModal />}

      {/* R6 Edit Stockist Details Modal */}
      {showEditStockistModal && selectedStockistDetail && <EditStockistModal />}

      {/* R6 Commission Rate Change Modal with 30d Preview & CONFIRM Requirement */}
      {showCommissionRateModal && selectedStockistDetail && <CommissionRateModal />}

      {/* R6 Change Stockist Region Modal with Binding Count Warning */}
      {showStockistRegionModal && selectedStockistDetail && <StockistRegionModal />}

      {/* R7 Partner Lead Detail & Notes Modal */}
      {selectedLeadDetail && <LeadDetailModal />}

      {/* R8 Fraud Report Admin Review Modal */}
      {selectedFraudReportDetail && <FraudReportDetailModal />}

      {/* Round S Store Override Modal */}
      {showStoreOverrideModal && <StoreOverrideModal />}

      {/* Round S Remove Override Confirmation Modal */}
      {showRemoveOverrideConfirmModal && overrideToDelete && <RemoveOverrideConfirmModal />}

      {/* P2 Promote Lead to Partner Modal */}
      {showPromoteLeadModal && selectedLeadToPromote && <PromoteLeadModal />}

      {showRejectLeadModal && <RejectLeadModal />}

      {/* P2 Approve Redemption Modal */}
      {showApproveRedemptionModal && selectedRedemptionToApprove && <ApproveRedemptionModal />}

      {/* P2 Reject Redemption Modal */}
      {showRejectRedemptionModal && selectedRedemptionToReject && <RejectRedemptionModal />}

      {/* P2 Resolve Dispute Modal */}
      {showResolveDisputeModal && selectedRedemptionToResolve && <ResolveDisputeModal />}

      {/* P2 Onboarded Partner Detail Modal */}
      {selectedPartnerDetail && <PartnerDetailModal />}

      {/* Redemption Detail Modal Overlay */}
      {selectedRedemptionDetail && <RedemptionDetailModal />}

      {/* Developer Settings Toggle Switcher Footer */}
      {devToolsEnabled && <DevToolsFooter />}

      {/* Bill History Modal */}
      {showBillHistoryModal && <BillHistoryModal />}
      {/* Viewing Bill Image Modal */}
      {viewingBillModal && <ViewingBillModal />}

      {/* Reject Bill Modal */}
      {showRejectBillModal && rejectingBill && <RejectBillModal />}

      {/* Stockist Detail Modal Overlay */}
      {showStockistDetailModal && selectedStockistDetail && <StockistDetailModal />}

      {/* Self-Service Phone Change Modal Overlay */}
      {showSelfServicePhoneModal && <SelfServicePhoneModal />}

      {/* Cookie Consent Banner (Part 2 Item 9) */}
      {!cookieConsent && <CookieBanner />}

      {/* Footer with Business Details (Part 2 Items 17, 18) */}
      <AppFooter />

      {/* Privacy Policy Modal (Part 2 Item 6) */}
      {showPrivacyPolicyModal && <PrivacyPolicyModal />}

      {/* Terms & Conditions Modal (Part 2 Item 7) */}
      {showTermsModal && <TermsModal />}

      {/* Refund Policy Modal (Part 2 Item 8) */}
      {showRefundPolicyModal && <RefundPolicyModal />}

      {/* Cookies Policy Modal (Part 2 Item 9) */}
      {showCookiesPolicyModal && <CookiesPolicyModal />}

      
      {/* KYC Approve Modal */}
      {showKycApproveModal && kycApproveUser && <KycApproveModal />}


      {/* KYC Action Modal (Reject / Blacklist) */}
      {showKycActionModal && <KycActionModal />}

      {/* KYC Document Viewing Modal */}
      {showKycDocumentModal && selectedKycDocument && <KycDocumentModal />}
      {stockistListModal && <StockistListModal />}

      {/* Reject Order Modal */}
      {rejectOrderModal && <RejectOrderModal />}
    </div>
    </ModalLayerContext.Provider>
    </AppContext.Provider>
  );
}



