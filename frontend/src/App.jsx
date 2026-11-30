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
        showToast('Push alerts aren\'t supported on this browser', 'error');
        return;
      }
      const perm = await Notification.requestPermission();
      if (perm !== 'granted') {
        showToast('Notification permission denied. Enable it in browser settings', 'error');
        return;
      }
      const reg = await navigator.serviceWorker.register('/sw.js');
      await navigator.serviceWorker.ready;
      const vapidRes = await fetch(`${API_BASE}/config/vapid`);
      const { publicKey } = await vapidRes.json();
      if (!publicKey) { showToast('Push not configured on server', 'error'); return; }
      const subscription = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(publicKey)
      });
      const res = await fetch(`${API_BASE}/stockist/push-subscription`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-User-Id': currentUser.id },
        body: JSON.stringify({ subscription })
      });
      if (res.ok) showToast('Order alerts enabled on this device', 'success');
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
      showToast('Your session expired. Please log in again.', 'error');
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
      showToast('Admin notes must be at least 10 characters for this status.', 'error');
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
        showToast('Feedback updated successfully!');
        setShowPartnerFeedbackModal(false);
        fetchAdminPartnerFeedback();
      } else {
        const err = await res.json().catch(() => ({}));
        showToast(err.error || 'Failed to update feedback', 'error');
      }
    } catch (e) {
      console.error(e);
      showToast('Network error', 'error');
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
      return <span className="badge badge-success" style={{ whiteSpace: 'nowrap', minWidth: '52px', display: 'inline-flex', justifyContent: 'center' }}>ACTIVE</span>;
    }
    if (st === 'DEACTIVATED' || isActive === false) {
      return <span className="badge badge-inactive" style={{ whiteSpace: 'nowrap', minWidth: '52px', display: 'inline-flex', justifyContent: 'center' }}>INACTIVE</span>;
    }
    if (st === 'PENDING') {
      return <span className="badge badge-warning" style={{ whiteSpace: 'nowrap', minWidth: '52px', display: 'inline-flex', justifyContent: 'center' }}>PENDING</span>;
    }
    if (st === 'REJECTED') {
      return <span className="badge badge-danger" style={{ whiteSpace: 'nowrap', minWidth: '52px', display: 'inline-flex', justifyContent: 'center' }}>REJECTED</span>;
    }
    if (st === 'BLACKLISTED') {
      return <span className="badge badge-danger" style={{ whiteSpace: 'nowrap', minWidth: '52px', display: 'inline-flex', justifyContent: 'center' }}>BLACKLISTED</span>;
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
      showToast('Network error submitting feedback', 'error');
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
          showToast('Network error clearing rate limits', 'error');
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
      showToast('Error clearing flag', 'error');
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
      showToast('Payment reference must be at least 4 characters', 'error');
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
        showToast(`Successfully marked ${payloads.length} payouts as paid!`);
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
      showToast('Payment reference must be at least 4 characters', 'error');
      return;
    }
    try {
      const res = await adminFetch(`/admin/partner-payouts/${markingPartnerId}/mark-paid`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ payment_reference: paymentRefValue })
      });
      if (res.ok) {
        showToast('Successfully marked partner payout as paid!');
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
          showToast('Region deleted successfully', 'success');
          fetchAdminRegions();
          fetchDbState();
          fetchSetupProgress();
        } catch (err) {
          showToast('Error deleting region', 'error');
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
      showToast('Rejection reason must be at least 5 characters', 'error');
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
        showToast('Lead marked as Do Not Onboard (Rejected)', 'success');
        setShowRejectLeadModal(false);
        setRejectLeadReason('');
        setRejectLeadId(null);
        fetchAdminPartners();
      } else {
        showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
      }
    } catch (err) {
      showToast('Error rejecting lead', 'error');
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
        showToast('Lead status returned to NEW', 'success');
        fetchAdminPartners();
      } else {
        showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
      }
    } catch (err) {
      showToast('Error reconsidering lead', 'error');
    }
  };

  const handlePromoteLeadSubmit = async () => {
    if (!selectedLeadToPromote) return;
    if (!currentUser?.id) {
      showToast('Admin session invalid', 'error');
      return;
    }
    if (!promoteDisplayName.trim()) {
      showToast('Display name is required', 'error');
      return;
    }
    if (!promoteServiceTypes || promoteServiceTypes.length === 0) {
      showToast('At least one service type is required', 'error');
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
        showToast(`Lead promoted to partner successfully! Partner login phone: ${partnerPhone}`, 'success');
        setShowPromoteLeadModal(false);
        fetchDbState();
        fetchAdminPartners();
      } else {
        showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
      }
    } catch (err) {
      showToast('Network error promoting lead', 'error');
    }
  };

  const handleApproveRedemption = async (id, notes) => {
    if (!currentUser?.id) {
      showToast('Admin session invalid', 'error');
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
        showToast('Redemption approval approved successfully');
        setShowApproveRedemptionModal(false);
        fetchRedemptionApprovals();
        fetchAnalytics();
      } else {
        showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
      }
    } catch (err) {
      showToast('Network error approving redemption', 'error');
    }
  };

  const handleRejectRedemption = async (id, reason) => {
    if (!currentUser?.id) {
      showToast('Admin session invalid', 'error');
      return;
    }
    if (!reason || reason.trim().length < 10) {
      showToast('Reason must be at least 10 characters long', 'error');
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
        showToast(`Refund of ${data.points_deducted} ${plural(data.points_deducted, 'point', 'points')} appended to customer's ledger`);
        setShowRejectRedemptionModal(false);
        fetchRedemptionApprovals();
        fetchAnalytics();
      } else {
        showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
      }
    } catch (err) {
      showToast('Network error rejecting redemption', 'error');
    }
  };

  const handleResolveDispute = async (id, outcome, notes) => {
    if (!currentUser?.id) {
      showToast('Admin session invalid', 'error');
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
      showToast('Network error resolving dispute', 'error');
    }
  };

  const handleSaveGlobalConfig = async () => {
    const reinvest = parseFloat(globalReinvestPct);
    const points = parseFloat(globalPointsPct);
    const cut = parseFloat(globalCutPct);
    if (isNaN(reinvest) || reinvest < 0 || reinvest > 100 ||
        isNaN(points) || points < 0 || points > 100 ||
        isNaN(cut) || cut < 0 || cut > 100) {
      showToast('Values must be valid numbers between 0 and 100', 'error');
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
        showToast('Global commission config saved!');
        setGlobalConfigDirty(false);
        fetchDbState();
      } else {
        showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
      }
    } catch (err) {
      showToast('Network error saving global config', 'error');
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
      showToast('Network error saving support settings.', 'error');
    } finally {
      setSavingSupportSettings(false);
    }
  };

  const handleSaveStoreOverride = async () => {
    if (!overrideStockistId) {
      showToast('Select a stockist first', 'error');
      return;
    }
    const reinvest = parseFloat(overrideReinvestPct);
    const points = parseFloat(overridePointsPct);
    const cut = parseFloat(overrideCutPct);
    if (isNaN(reinvest) || reinvest < 0 || reinvest > 100 ||
        isNaN(points) || points < 0 || points > 100 ||
        isNaN(cut) || cut < 0 || cut > 100) {
      showToast('Values must be valid numbers between 0 and 100', 'error');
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
        showToast('Store commission override saved!');
        setShowStoreOverrideModal(false);
        setOverrideStockistId('');
        fetchDbState();
      } else {
        showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
      }
    } catch (err) {
      showToast('Network error saving store override', 'error');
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
            showToast('Store override removed!');
            fetchDbState();
          } else {
            showToast('Failed to remove override', 'error');
          }
        } catch (e) {
          showToast('Error removing override', 'error');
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
                showToast(`Order #${newO.id.substring(2).toUpperCase()} status updated to ${formatOrderStatusDisplay(newO.status, newO.fulfillment_type)}!`, 'info');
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
      showToast('Backend connection error', 'error');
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
          showToast('Verification successful. Please register.');
        } else {
          persistSession(data.user, data.token);
          setSelectedRegionId(data.user.region_id);
          showToast(`Welcome back, ${data.user.name}!`);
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
      showToast('Authentication service error', 'error');
    }
  };

  const handleRegister = async () => {
    if (!regName) {
      showToast('Name is required', 'error');
      return;
    }
    try {
      let res, data;
      if (regIsStockist) {
        if (!regKycNumber || !regAddress) {
          showToast('KYC details and Address are required', 'error');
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
          showToast('KYC submitted! Awaiting Admin Approval.', 'warning');
          // Clear states
          setOtpSent(false);
          setRegName('');
          setRegKycNumber('');
          setRegAddress('');
        } else {
          persistSession(data.user, data.token);
          setSelectedRegionId(data.user.region_id);
          showToast(`Account created for ${data.user.name}!`);
          setOtpSent(false);
          setRegName('');
        }
      } else {
        showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
      }
    } catch (err) {
      showToast('Registration error', 'error');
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
    showToast('Logged out successfully.');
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
      showToast('Network error', 'error');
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
    showToast(`Added ${product.name} to cart`);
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
      showToast('Checkout service error', 'error');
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
      showToast('Cancel request error', 'error');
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
      showToast('No-show action error', 'error');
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
      showToast('Fulfillment service error', 'error');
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
        showToast('Split released! Stockist payout recorded.');
        fetchDbState();
      } else {
        showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
      }
    } catch (err) {
      showToast('Release split error', 'error');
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
      showToast('Profile update error', 'error');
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
          showToast('Account created. Please sign in.', 'success', null, { keepOnScreenChange: true });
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
    } catch (err) { showToast('Registration error', 'error'); } finally { setSignupSubmitting(false); }
  };

  const handleAdminRefund = async (orderId) => {
    try {
      const res = await fetch(`${API_BASE}/admin/orders/${orderId}/refund`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        showToast('Refund processed successfully!', 'success');
        fetchDbState();
      } else {
        showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
      }
    } catch (err) {
      showToast('Network error processing refund', 'error');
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
        showToast('Flag dismissed and moved to audit history.');
        setDismissReason(prev => { const n = { ...prev }; delete n[anomalyId]; return n; });
        fetchDbState();
      } else {
        showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
      }
    } catch (err) {
      showToast('Dismiss error', 'error');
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
        showToast('Anomaly marked as investigated.');
        fetchDbState();
      } else {
        showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
      }
    } catch (err) {
      showToast('Investigate error', 'error');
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
    } catch (err) { showToast('Registration error', 'error'); } finally { setSignupSubmitting(false); }
  };

  const handleRedeemPoints = async () => {
    if (!redeemAmount || parseFloat(redeemAmount) <= 0) {
      showToast('Enter a valid points value', 'error');
      return;
    }
    if (parseFloat(redeemAmount) > customerBalance) {
      showToast('Insufficient points balance', 'error');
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
      showToast('Redemption service error', 'error');
    }
  };

  const handleSubmitFraudReport = async () => {
    if (!fraudSubject || !fraudSubject.trim()) {
      showToast('Please select a subject', 'error');
      return;
    }
    if (!fraudDescription || fraudDescription.trim().length < 20) {
      showToast('Description must be at least 20 characters long', 'error');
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
        showToast('Report submitted. Our team will review it.', 'success');
        setShowFraudReportModal(false);
        setFraudDescription('');
        setFraudLinkedEntityType('');
        setFraudLinkedEntityId('');
        fetchDbState();
      } else {
        showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
      }
    } catch (err) {
      showToast('Error submitting report', 'error');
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
        showToast('Customer updated', 'success');
        closeCustomerModals();
        fetchDbState();
      } else {
        const d = await res.json().catch(() => ({}));
        showToast(d.error || 'Update failed', 'error');
      }
    } catch (e) { showToast('Error updating customer', 'error'); }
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
    } catch (e) { showToast('Error sending OTP', 'error'); }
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
        showToast('Verified', 'success');
        setChangePhoneStep('new');
      } else {
        const d = await res.json().catch(() => ({}));
        showToast(d.error || 'Invalid OTP', 'error');
      }
    } catch (e) { showToast('Error verifying OTP', 'error'); }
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
        showToast('OTP sent to new phone', 'success');
      } else {
        const d = await res.json().catch(() => ({}));
        showToast(d.error || 'Failed to send OTP', 'error');
      }
    } catch (e) { showToast('Error sending OTP', 'error'); }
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
    } catch (e) { showToast('Error verifying OTP', 'error'); }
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
        showToast('Phone number updated successfully', 'success');
        closeCustomerModals();
        fetchDbState();
      } else {
        const d = await res.json().catch(() => ({}));
        showToast(d.error || 'Phone change failed', 'error');
      }
    } catch (e) { showToast('Error changing phone', 'error'); }
  };

  const handleIssuePointsCredit = async () => {
    if (!selectedCustomerDetail) return;
    if (!pointsCreditAmount || parseFloat(pointsCreditAmount) <= 0) {
      showToast('Enter a positive points amount', 'error');
      return;
    }
    if (!pointsCreditReason || !pointsCreditReason.trim()) {
      showToast('Reason is required', 'error');
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/admin/customers/${selectedCustomerDetail.id}/points-credit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: pointsCreditAmount, reason: pointsCreditReason })
      });
      if (res.ok) {
        showToast('Points credited successfully', 'success');
        closeCustomerModals();
        fetchDbState();
      } else {
        const d = await res.json().catch(() => ({}));
        showToast(d.error || 'Points credit failed', 'error');
      }
    } catch (e) { showToast('Error crediting points', 'error'); }
  };

  const handleToggleCustomerDeactivate = (cust) => {
    const doToggle = async () => {
      const endpoint = cust.is_active ? 'deactivate' : 'reactivate';
      try {
        const res = await fetch(`${API_BASE}/admin/customers/${cust.id}/${endpoint}`, { method: 'POST' });
        if (res.ok) {
          showToast(`Customer ${cust.is_active ? 'deactivated' : 'reactivated'}`, 'success');
          fetchDbState();
          fetchSetupProgress();
        } else {
          const d = await res.json().catch(() => ({}));
          showToast(d.error || 'Action failed', 'error');
        }
      } catch (e) { showToast('Error updating customer status', 'error'); }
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
      showToast('Name and phone are required', 'error');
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
        showToast('New stockist created successfully', 'success');
        setShowCreateStockistModal(false);
        setCreateStkName(''); setCreateStkPhone(''); setCreateStkVendor('');
        fetchDbState();
        fetchSetupProgress();
      } else {
        const d = await res.json().catch(() => ({}));
        showToast(d.error || 'Failed to create stockist', 'error');
      }
    } catch (e) { showToast('Error creating stockist', 'error'); }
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
          showToast('Stockist details updated', 'success');
          setShowEditStockistModal(false);
          setEditStkKeepOldVendor(false);
          fetchDbState();
        } else {
          const d = await res.json().catch(() => ({}));
          showToast(d.error || 'Update failed', 'error');
        }
      } catch (e) { showToast('Error updating stockist', 'error'); }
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
    } catch (e) { showToast('Error fetching rate preview', 'error'); }
    finally { setCommissionPreviewLoading(false); }
  };

  const handleSubmitCommissionRate = async () => {
    setCommissionRateError('');
    if (commissionSubmitting) return;
    if (!selectedStockistDetail || newCommissionRate === '' || newCommissionRate === null || newCommissionRate === undefined) return;
    if (commissionTypedConfirm !== 'CONFIRM') {
      setCommissionRateError('Type CONFIRM to apply commission rate change');
      if (commissionConfirmRef.current) commissionConfirmRef.current.focus();
      showToast('Type CONFIRM to apply commission rate change', 'error');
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
        showToast('Commission rate updated successfully', 'success');
        setShowCommissionRateModal(false);
        setNewCommissionRate(''); setCommissionRatePreview(null); setCommissionTypedConfirm('');
        fetchDbState();
      } else {
        const d = await res.json().catch(() => ({}));
        showToast(d.error || 'Update failed', 'error');
      }
    } catch (e) { showToast('Error updating commission rate', 'error'); }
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
        showToast('Stockist region changed successfully', 'success');
        setShowStockistRegionModal(false);
        fetchDbState();
      } else {
        const d = await res.json().catch(() => ({}));
        showToast(d.error || 'Region change failed', 'error');
      }
    } catch (e) { showToast('Error changing region', 'error'); }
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
          showToast(`Stockist ${stk.is_active ? 'deactivated' : 'reactivated'}`, 'success');
          fetchDbState();
        } else {
          const d = await res.json().catch(() => ({}));
          showToast(d.error || 'Action failed', 'error');
        }
      } catch (e) { showToast('Error updating stockist status', 'error'); }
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
          showToast('Stockist deleted', 'success');
          fetchDbState();
        } else {
          const d = await res.json().catch(() => ({}));
          showToast(d.error || 'Cannot delete: stockist has order history. Deactivate instead.', 'error');
        }
      } catch (e) { showToast('Error deleting stockist', 'error'); }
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
        showToast(`Lead status updated to ${status}`, 'success');
        fetchDbState();
      } else {
        const d = await res.json().catch(() => ({}));
        showToast(d.error || 'Status update failed', 'error');
      }
    } catch (e) { showToast('Error updating lead status', 'error'); }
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
        showToast('Note added', 'success');
        setNewLeadNoteText('');
        setShowAddLeadNoteModal(false);
        fetchDbState();
      } else {
        const d = await res.json().catch(() => ({}));
        showToast(d.error || 'Failed to add note', 'error');
      }
    } catch (e) { showToast('Error adding note', 'error'); }
  };

  const handleDeleteLead = async (leadId) => {
    try {
      const res = await fetch(`${API_BASE}/admin/partner-leads/${leadId}`, { method: 'DELETE' });
      if (res.ok) {
        showToast('Lead deleted', 'success');
        setSelectedLeadDetail(null);
        fetchDbState();
      } else {
        const d = await res.json().catch(() => ({}));
        showToast(d.error || 'Delete failed', 'error');
      }
    } catch (e) { showToast('Error deleting lead', 'error'); }
  };

  // Admin Handlers (R8 Fraud Reports)
  const handleUpdateFraudReportStatus = async (reportId, status, notes = '') => {
    if (['RESOLVED', 'DISMISSED'].includes(status) && (!notes || notes.trim().length < 10)) {
      showToast('Admin notes (at least 10 chars) are required to resolve or dismiss', 'error');
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/admin/fraud-reports/${reportId}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, adminNotes: notes })
      });
      if (res.ok) {
        showToast(`Fraud report ${status.toLowerCase()}`, 'success');
        setSelectedFraudReportDetail(null);
        setFraudReportAdminNotes('');
        fetchDbState();
      } else {
        const d = await res.json().catch(() => ({}));
        showToast(d.error || 'Status update failed', 'error');
      }
    } catch (e) { showToast('Error updating fraud report', 'error'); }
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
      showToast(`Offline Mode: Action queued locally`, 'warning');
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
        showToast(`Order status updated to ${newStatus}`);
        loadStockistData();

      } else {
        showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
      }
    } catch (err) {
      showToast('Server update error', 'error');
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
          showToast(`Synced ${data.synced_count} offline actions; ${data.failed_count} could not be applied (${(data.results || []).filter(r => !r.ok).map(r => r.error).filter(Boolean)[0] || 'rejected'}).`, 'warning');
        } else {
          showToast(`Synced ${data.synced_count} offline actions successfully!`);
        }
        setOfflineQueue([]);
        localStorage.removeItem('beniffy_offline_queue');
        localStorage.removeItem('fastnet_offline_queue');
        loadStockistData();

      } else {
        showToast('Sync failed', 'error');
      }
    } catch (err) {
      showToast('Connection to server failed during sync', 'error');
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
        showToast('Stock purchased and added from Wholesaler!');
        loadStockistData();
      } else {
        showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
      }
    } catch (err) {
      showToast('Network error on restock', 'error');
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
      showToast('Rejection reason must be at least 5 characters', 'error');
      return;
    }
    if (!reason) { showToast('Reason is required for rejection', 'error'); return; }
    try {
      const res = await fetch(`${API_BASE}/admin/kyc/${userId}/reject`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        showToast('KYC rejected');
        setShowKycActionModal(false);
        fetchDbState();
      } else {
        showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
      }
    } catch (e) { showToast('Server error rejecting KYC', 'error'); }
  };

  const handleBlacklistKycUser = async (userId, reason) => {
    setKycActionError('');
    if (!reason) { 
      setKycActionError('Reason is required for blacklisting');
      if (kycActionReasonRef.current) kycActionReasonRef.current.focus();
      showToast('Reason is required for blacklisting', 'error'); 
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
        showToast('User blacklisted');
        setShowKycActionModal(false);
        fetchDbState();
      } else {
        showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
      }
    } catch (e) { showToast('Server error blacklisting user', 'error'); }
  };

  const handleRestoreAccount = async (user) => {
    const isLead = user.source === 'LEAD';
    const userId = user.user_id || user.id;

    if (!userId) {
      showToast('No user ID found for this record', 'error');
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
              showToast('Lead restored to NEW');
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
              showToast('Account restored to pending review');
              fetchDbState();
              setBlacklistedUsers(prev => prev.filter(u => (u.user_id || u.id) !== userId));
            } else {
              showToast(data.message || data.error || `Restore failed (${res.status})`, 'error');
            }
          }
        } catch (e) { showToast('Server error restoring account', 'error'); }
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
      showToast('No user ID found for this record', 'error');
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
              showToast('Lead deleted');
              fetchDbState();
              setBlacklistedUsers(prev => prev.filter(u => (u.user_id || u.id) !== userId));
            } else {
              showToast(data.message || data.error || `Delete failed (${res.status})`, 'error');
            }
          } catch (e) { showToast('Server error deleting lead', 'error'); }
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
              Permanently delete <strong>{user.name || 'this user'}</strong>? They have no orders, points or products. This cannot be undone.
            </span>
          );
        } else {
          const orderCount = data.references_by_table?.orders || 0;
          const pointsCount = data.references_by_table?.points_ledger || 0;
          msg = (
            <span>
              <strong>{user.name || 'this user'}</strong> has {orderCount} {plural(orderCount, 'order', 'orders')}, {pointsCount} {plural(pointsCount, 'points entry', 'points entries')} and other records. Their account will be released rather than deleted. Their history is kept, and they can register again from scratch with the same phone number.
            </span>
          );
        }
        
        triggerConfirmModal(
          'Remove Account',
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
              showToast('Server error removing account', 'error');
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
      showToast('Server error checking account references', 'error');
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
        showToast(`Stockist status updated: ${action}`);
        fetchDbState();
      } else {
        showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
      }
    } catch (e) { showToast('Error updating stockist', 'error'); }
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
        showToast('COD Commission marked as paid!');
        handleFetchStockistCodCommission(stockistId);
      }
    } catch (e) { showToast('Error marking COD paid', 'error'); }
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
      showToast('Failed to load vendors', 'error');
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
        showToast('Approved stockist successfully!');
        fetchDbState();
        fetchAnalytics();
        fetchSetupProgress();
      } else {
        showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
      }
    } catch (err) {
      showToast('Admin server error', 'error');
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
      showToast('Network error revealing ID', 'error');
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
          showToast('No document uploaded for this stockist', 'error');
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
      showToast('Network error fetching document', 'error');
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
        showToast('Commission rate updated!');
        fetchDbState();
      } else {
        showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
      }
    } catch (err) {
      showToast('Network error', 'error');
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
        showToast('Redemption sync logged in billing system successfully!');
        fetchDbState();

      } else {
        showToast('Failed to complete', 'error');
      }
    } catch (err) {
      showToast('Network error', 'error');
    }
  };

  const handleCreateVendor = () => {
    const name = adminNewVendor.trim();
    if (name.length < 2) {
      showToast('Wholesaler name must be at least 2 characters.', 'error');
      return;
    }
    if (!selectedRegionId) {
      showToast('Region is required.', 'error');
      return;
    }
    const regionName = regions.find(r => r.id === selectedRegionId)?.name || selectedRegionId;

    triggerConfirmModal(
      'Confirm Registration',
      <>Register wholesaler <strong>{name}</strong> in region <strong>{regionName}</strong>?</>,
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
            showToast(`Wholesaler ${name} registered!`);
            setAdminNewVendor('');
            fetchAdminVendors(showInactiveVendorsRef.current);
            fetchDbState();
            fetchSetupProgress();
          } else {
            showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
          }
        } catch (err) {
          showToast('Network error', 'error');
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
            showToast('Network error', 'error');
          }
        },
        false,
        t('Yes, deactivate', 'हाँ, निष्क्रिय करें', 'হ্যাঁ, নিষ্ক্রিয় করুন'),
        t('Cancel', 'रद्द करें', 'বাতিল করুন')
      );
    } catch (e) { showToast('Error checking references', 'error'); }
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
              showToast('Network error', 'error');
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
    } catch (e) { showToast('Error checking references', 'error'); }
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
          showToast('Network error', 'error');
        }
      },
      false,
      t('Yes, reactivate', 'हाँ, पुनः सक्रिय करें', 'হ্যাঁ, পুনরায় সক্রিয় করুন'),
      t('Cancel', 'रद्द करें', 'বাতিল করুন')
    );
  };

  const handleEditVendorSave = async () => {
    if (editingVendorName.trim().length < 2) {
      showToast('Wholesaler name must be at least 2 characters.', 'error');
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
          showToast('Wholesaler updated successfully.');
          setEditingVendor(null);
          fetchAdminVendors(showInactiveVendorsRef.current);
          fetchDbState();
          fetchSetupProgress();
        } else {
          showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
        }
      } catch (err) {
        showToast('Network error', 'error');
      }
    };

    if (editingVendorRegionId !== editingVendor.region_id) {
      try {
        const refRes = await adminFetch(`/admin/vendors/${editingVendor.id}/references`);
        const { reference_count } = await refRes.json().catch(() => ({}));
        if (reference_count > 0) {
          triggerConfirmModal(
            'Confirm Region Change',
            <><strong>{editingVendor.name}</strong> is assigned to <strong>{reference_count}</strong> {plural(reference_count, 'stockist', 'stockists')}. Are you sure you want to change its region?</>,
            executeSave,
            false,
            'Yes, Change Region',
            'Cancel'
          );
          return;
        }
      } catch (err) {
        showToast('Error checking references', 'error');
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
        showToast('Shop commission override updated successfully!');
        fetchDbState();
      } else {
        showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
      }
    } catch (err) {
      showToast('Network error saving override', 'error');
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
        showToast('Points earn config updated successfully!');
        fetchDbState();
      } else {
        showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
      }
    } catch (err) {
      showToast('Network error saving points config', 'error');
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
        showToast('Wholesaler approved and assigned to shop!');
        fetchDbState();
      } else {
        showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
      }
    } catch (err) {
      showToast('Network error assigning wholesaler', 'error');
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
        showToast('Stockist account flagged for review.');
        fetchDbState();
      } else {
        showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
      }
    } catch (err) {
      showToast('Network error flagging anomaly', 'error');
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
        showToast('Switched to delivery! Payouts updated.');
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
      showToast('Fulfillment service error', 'error');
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
        showToast('Pickup slot confirmed!');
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
      showToast('Fulfillment service error', 'error');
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
      showToast('Network error submitting feedback', 'error');
    }
  };

  const handleReorder = async (order) => {
    try {
      const targetStockist = customerStockists.find(s => s.id === order.stockist_id);
      if (!targetStockist) {
        showToast('Store is no longer active in your area', 'error');
        return;
      }
      setSelectedStockist(targetStockist);
      
      const res = await fetch(`${API_BASE}/products?regionId=${currentUser.region_id}&stockistId=${targetStockist.id}&customer=true`);
      if (!res.ok) {
        showToast('Failed to load store products', 'error');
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
        showToast('All items from this past order are out of stock', 'error');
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
        showToast(`Cart refilled! Omitted ${omittedCount} out-of-stock items.`, 'warning');
      } else {
        showToast('Cart refilled with past order items!', 'success');
      }
    } catch (err) {
      showToast('Reorder failed', 'error');
    }
  };

  const handleAddNewProduct = async () => {
    if (!newProdName || newProdName.trim().length < 2) {
      showToast(t('Product name must be at least 2 characters', 'उत्पाद का नाम कम से कम 2 अक्षरों का होना चाहिए', 'পণ্যের নাম কমপক্ষে 2 অক্ষরের হতে হবে'), 'error');
      return;
    }
    if (!newProdPrice || !newProdInitialStock) {
      showToast('Please fill all required product fields', 'error');
      return;
    }
    if (!newProdBillFile) {
      showToast("New SKUs require a bill photo. Please select a photo.", 'error');
      return;
    }
    if (newProdBillFile.size > 8 * 1024 * 1024) {
      showToast("Bill photo exceeds 8 MB limit.", 'error');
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
              showToast('Product saved, but the list could not refresh. Pull to refresh.', 'warning', {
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
      showToast('Error adding product', 'error');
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
          showToast('Server error deleting product', 'error');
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
      showToast('All fields are required', 'error');
      return;
    }
    const priceNum = parseFloat(editProdPrice);
    const costNum = parseFloat(editProdCostPrice);
    if (priceNum <= 0) {
      showToast('Price must be greater than 0', 'error');
      return;
    }
    if (costNum < 0 || costNum > priceNum) {
      showToast('Cost price must be between 0 and selling price', 'error');
      return;
    }

    const priceChanged = Math.abs(priceNum - editingProduct.price) > 0.001 || Math.abs(costNum - editingProduct.cost_price) > 0.001;
    if (priceChanged && !editProdBillFile) {
      showToast('Price change detected. A new bill photo is required.', 'error');
      return;
    }
    if (editProdBillFile && editProdBillFile.size > 8 * 1024 * 1024) {
      showToast('Bill photo exceeds 8 MB limit.', 'error');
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
        showToast('Product updated successfully!', 'success');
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
      showToast('Network error updating product', 'error');
    }
  };

  const handleVerifyBill = async (bill) => {
    if (!currentUser?.id) {
      showToast('Admin session invalid', 'error');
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
      showToast('Network error verifying bill', 'error');
      return;
    }

    if (res.ok) {
      showToast('Bill verified successfully', 'success');
      fetchDbState();
    } else {
      showToast(data.error || `Verify failed (${res.status})`, 'error');
    }
  };

  const handleRejectBill = async () => {
    if (!rejectingBill) return;
    if (!currentUser?.id) {
      showToast('Admin session invalid', 'error');
      return;
    }
    if (!rejectReasonText || rejectReasonText.trim().length < 5) {
      showToast('Reason must be at least 5 characters', 'error');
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
      showToast('Network error rejecting bill', 'error');
      return;
    }

    if (res.ok) {
      showToast('Bill rejected successfully', 'success');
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
      showToast('Error fetching signed URL', 'error');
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
        showToast('Pickup PIN verified! Order completed.', 'success');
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
      showToast('PIN verification error', 'error');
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
      showToast('No redemptions to export', 'error');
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
    showToast('CSV export downloaded!');
  };

  // Toggle offline simulator
  const toggleOfflineMode = () => {
    if (offlineMode) {
      // Sync queue when coming back online
      setOfflineMode(false);
      showToast('Connected to network. Syncing queued tasks...', 'info');
      setTimeout(() => {
        handleSyncOfflineQueue();
      }, 800);
    } else {
      setOfflineMode(true);
      showToast('Disconnected from network. Actions will be queued.', 'warning');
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
              showToast('Please enter a valid email address', 'error');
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
                showToast('Email updated successfully!');
                setCurrentUser({ ...currentUser, email: addEmailInput });
                localStorage.setItem('currentUser', JSON.stringify({ ...currentUser, email: addEmailInput }));
              } else {
                showToast(data.error || 'Failed to update email', 'error');
              }
            } catch (err) {
              showToast('Network error while updating email', 'error');
            }
          }}
        >
          {t('Save and Continue', 'सहेजें और जारी रखें', 'সংরক্ষণ করুন এবং চালিয়ে যান')}
        </button>
      </div>
    );
  };

  const renderAuthForm = (appRole = activeRole) => {
    const isCustomerApp = appRole === 'customer';
    const isStockistApp = appRole === 'stockist';
    const isAdminApp = appRole === 'admin';

    const loginTitle = isStockistApp
      ? t('Shopkeeper Login', 'दुकानदार लॉगिन', 'দোকানদার লগইন')
      : isAdminApp
      ? t('Admin Login', 'प्रशासक लॉगिन', 'অ্যাডমিন লগইন')
      : t('Customer Login', 'ग्राहक लॉगिन', 'ক্রেতা লগইন');

    const loginSubtitle = isStockistApp
      ? t('Stockist & Store Manager Login', 'स्टॉकिस्ट और स्टोर प्रबंधक लॉगिन', 'স্টকিস্ট ও স্টোর ম্যানেজার লগইন')
      : isAdminApp
      ? t('Platform Administrator Operations', 'प्लेटफ़ॉर्म प्रशासक संचालन', 'প্ল্যাটফর্ম অ্যাডমিনিস্ট্রেটর অপারেশনস')
      : null;

    const renderCustomerSignupBtn = () => (
      <button className="btn btn-secondary" style={{ width: '100%', fontSize: '0.7rem', padding: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.3rem' }}
        onClick={handleOpenCustomerSignup}>
        <UserPlus size={12} /> {t("Sign Up (Customer)", "साइन अप (ग्राहक)", "সাইন আপ (ক্রেতা)")}
      </button>
    );

    const renderStockistSignupBtn = () => (
      <button className="btn btn-secondary" style={{ width: '100%', fontSize: '0.7rem', padding: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.3rem' }}
        onClick={handleOpenStockistSignup}>
        <Store size={12} /> {t("Open a Shop", "दुकान खोलें", "দোকান খুলুন")}
      </button>
    );

    // Sign-up identifier fields (customer + stockist). The login identifier's field renders first, the other below the name.
    const signupIdentifierValue = signupIdentifierType === 'email' ? regEmail : (/^\d{10}$/.test(regPhone) ? regPhone : '');
    // Empty required fields after a failed submit; a field's mark clears as soon as it has a value.
    const signupMissing = !signupShowMissing ? [] : showStockistSignup ? stockistSignupMissing() : customerSignupMissing();
    const missingBorder = (key) => (signupMissing.includes(key) ? { borderColor: 'var(--danger-text)' } : undefined);
    const renderMissing = (key) => (signupMissing.includes(key) ? (
      <div className="field-error-text" style={{ color: 'var(--danger-text)' }}><AlertCircle size={12} /> {t('Required', 'आवश्यक', 'আবশ্যক')}</div>
    ) : null);
    const signupSubmitLabel = (label) => (signupSubmitting ? t('Submitting…', 'सबमिट हो रहा है…', 'জমা দেওয়া হচ্ছে…') : label);
    const renderSignupPhoneField = () => (
      <div className="input-group">
        <label className="input-label" htmlFor="signup-phone-input">{t('Phone Number (10 digits)', 'फ़ोन नंबर (10 अंक)', 'ফোন নম্বর (১০ সংখ্যা)')}</label>
        <PhoneInput
          id="signup-phone-input"
          className={regPhoneError ? 'input-error' : ''}
          style={missingBorder('phone')}
          placeholder="e.g. 9876543210"
          required
          aria-invalid={regPhoneError ? 'true' : undefined}
          value={regPhone}
          onChange={e => { setRegPhone(e.target.value); setRegPhoneError(''); }}
        />
        <FieldError error={regPhoneError} />
        {renderMissing('phone')}
      </div>
    );
    const renderSignupEmailField = () => (
      <div className="input-group">
        <label className="input-label" htmlFor="signup-email-input">{t('Email Address', 'ईमेल पता', 'ইমেল ঠিকানা')}</label>
        <input id="signup-email-input" type="email" required placeholder="example@beniffy.com" className="text-input" style={missingBorder('email')} value={regEmail} onChange={e => setRegEmail(e.target.value.trim().toLowerCase())} />
        {renderMissing('email')}
      </div>
    );

    return (
      <div className="login-content-container" style={{ padding: isAdminApp ? '1.5rem' : '2.5rem 1.5rem 1.5rem', display: 'flex', flexDirection: 'column', gap: (isCustomerApp || isStockistApp) ? 0 : '1.25rem', justifyContent: 'flex-start', minHeight: '100%', overflowY: 'auto' }}>
        <div style={{ textAlign: 'center', marginBottom: (isCustomerApp || isStockistApp) ? '28px' : '1rem', paddingTop: isAdminApp ? '1rem' : 0 }}>
          <div style={{ marginBottom: (isCustomerApp || isStockistApp) ? '12px' : '1rem', display: 'flex', justifyContent: 'center' }}>
            {isStockistApp ? <BeniffyWordmark size={40} role="STOCKIST" /> : <BeniffyWordmark size={40} />}
          </div>
          <h2 className="login-heading" style={{ fontSize: '1.5rem', fontWeight: 'bold', margin: 0 }}>{loginTitle}</h2>
          {loginSubtitle && (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: '4px', marginBottom: 0 }}>{loginSubtitle}</p>
          )}
        </div>

        {(!showCustomerSignup && !showStockistSignup && !otpSent) ? (
          <>
            <div className="input-group">
              <label className="input-label">{t('Phone Number or Email', 'फ़ोन नंबर या ईमेल', 'ফোন নম্বর বা ইমেল')}</label>
              <input 
                type="text" 
                placeholder={t('Enter 10-digit mobile or email', '10-अंकीय मोबाइल या ईमेल दर्ज करें', '10-অঙ্কের মোবাইল বা ইমেল লিখুন')} 
                className="text-input" 
                value={loginPhone}
                autoComplete="username"
                onChange={e => { const raw = e.target.value; const looksLikeEmail = /[a-z@]/i.test(raw); setLoginPhone(looksLikeEmail ? raw.trim().toLowerCase().slice(0, 254) : normalizeFrontendPhone(raw)); setLoginErrorMessage(''); }}
              />
            </div>
            {loginErrorMessage && (
              <div style={{ color: 'var(--danger-text)', fontSize: '0.8rem', marginBottom: '0.75rem', background: 'var(--danger-bg)', padding: '0.6rem', borderRadius: '6px', border: '1px solid var(--danger)', lineHeight: 1.4 }}>
                {loginErrorMessage}
              </div>
            )}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: (isCustomerApp || isStockistApp) ? '1rem' : 0 }}>
              <button className="btn" onClick={() => handleSendOtp('sms')} data-testid="send-otp-btn">
                {t('Send One-Time Password', 'वन-टाइम पासवर्ड भेजें', 'এককালীন পাসওয়ার্ড পাঠান')}
              </button>
              {smsMode !== 'live' ? (
                <button
                  type="button"
                  className="btn btn-secondary"
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem', fontSize: '0.85rem' }}
                  onClick={() => handleSendOtp('email')}
                  data-testid="send-code-by-email-btn"
                >
                  <Mail size={15} />
                  {t('Send code by email', 'ईमेल द्वारा कोड भेजें', 'ইমেলের মাধ্যমে কোড পাঠান')}
                </button>
              ) : (
                <button
                  type="button"
                  className="btn"
                  style={{ background: 'none', border: 'none', color: 'var(--primary)', fontSize: '0.8rem', cursor: 'pointer', textAlign: 'center', padding: '0.2rem' }}
                  onClick={() => handleSendOtp('email')}
                  data-testid="send-code-by-email-btn"
                >
                  {t('Send code by email instead', 'इसके बजाय ईमेल द्वारा कोड भेजें', 'এর পরিবর্তে ইমেলের মাধ্যমে কোড পাঠান')}
                </button>
              )}
            </div>
            
            {isDevMode && (
              <div style={{ background: 'var(--surface-overlay)', padding: '0.75rem', borderRadius: '6px', fontSize: '0.7rem', border: '1px dashed var(--border-color)', color: 'var(--text-muted)', marginBottom: (isCustomerApp || isStockistApp) ? '1rem' : 0 }}>
                <strong>Demo Phone Options:</strong>
                {isCustomerApp && (
                  <>
                    <div style={{ marginTop: '0.25rem' }}>• 9876543210 (Amit Sen: Customer Garia)</div>
                    <div>• 8765432109 (Radha Roy: Customer Bishnupur)</div>
                  </>
                )}
                {isStockistApp && (
                  <>
                    <div style={{ marginTop: '0.25rem' }}>• 7654321098 (Madan Shaw: Stockist Garia, Approved)</div>
                    <div>• 9432109876 (Soumik Banerjee: Stockist Garia, Approved)</div>
                    <div>• 6543210987 (Prabhat Sarkar: Stockist Bishnupur, Approved)</div>
                    <div>• 8432109876 (Gopal Joy: Stockist Bishnupur, Pending KYC)</div>
                    <div>• 8432109999 (Ramesh Kumar: Stockist Garia, Pending KYC)</div>
                  </>
                )}
                {isAdminApp && (
                  <>
                    <div style={{ marginTop: '0.25rem' }}>• 9999999999 (Super Admin)</div>
                  </>
                )}
                {!isCustomerApp && !isStockistApp && !isAdminApp && (
                  <>
                    <div style={{ marginTop: '0.25rem' }}>• 9876543210 (Customer Garia)</div>
                    <div>• 7654321098 (Stockist Garia)</div>
                  </>
                )}
              </div>
            )}

            {/* New account? signup links role-gated */}
            {isCustomerApp && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
                <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textAlign: 'center' }}>
                  {t('New here? Create an account', 'नए हैं? खाता बनाएं', 'নতুন? অ্যাকাউন্ট তৈরি করুন')}
                </p>
                {renderCustomerSignupBtn()}
              </div>
            )}
            {isCustomerApp && (
              <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.25rem', marginTop: '0.75rem' }}>
                <button
                  type="button"
                  onClick={() => setLang('en')}
                  aria-pressed={lang === 'en'}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: lang === 'en' ? 'var(--primary)' : 'var(--text-muted)',
                    fontWeight: lang === 'en' ? 700 : 400,
                    minHeight: '44px',
                    padding: '0 0.5rem',
                    cursor: 'pointer',
                    fontSize: '0.85rem'
                  }}
                >
                  English
                </button>
                <span style={{ color: 'var(--text-muted)' }}>·</span>
                <button
                  type="button"
                  onClick={() => setLang('hi')}
                  aria-pressed={lang === 'hi'}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: lang === 'hi' ? 'var(--primary)' : 'var(--text-muted)',
                    fontWeight: lang === 'hi' ? 700 : 400,
                    minHeight: '44px',
                    padding: '0 0.5rem',
                    cursor: 'pointer',
                    fontSize: '0.85rem'
                  }}
                >
                  हिंदी
                </button>
                <span style={{ color: 'var(--text-muted)' }}>·</span>
                <button
                  type="button"
                  onClick={() => setLang('bn')}
                  aria-pressed={lang === 'bn'}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: lang === 'bn' ? 'var(--primary)' : 'var(--text-muted)',
                    fontWeight: lang === 'bn' ? 700 : 400,
                    minHeight: '44px',
                    padding: '0 0.5rem',
                    cursor: 'pointer',
                    fontSize: '0.85rem'
                  }}
                >
                  বাংলা
                </button>
              </div>
            )}
            {isStockistApp && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
                <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textAlign: 'center' }}>
                  {t('Want to sell on Beniffy? Register your shop', 'बेनिफ़ी पर बेचना चाहते हैं? अपनी दुकान पंजीकृत करें', 'বেনিফিে বিক্রি করতে চান? আপনার দোকান নিবন্ধন করুন')}
                </p>
                {renderStockistSignupBtn()}
              </div>
            )}
          </>
        ) : (isCustomerApp && showCustomerSignup) ? (
          /* Customer Sign Up Flow */
          <>
            <div style={{ background: 'var(--primary-glow)', padding: '0.75rem', borderRadius: '6px', border: '1px solid var(--border-color)', fontSize: '0.75rem', textAlign: 'center' }}>
              <UserPlus size={14} style={{ color: 'var(--primary)', marginRight: '0.35rem', verticalAlign: 'middle' }} />
              {t('New Customer Registration', 'नया ग्राहक पंजीकरण', 'নতুন ক্রেতা নিবন্ধন')}{signupIdentifierValue ? `: ${signupIdentifierValue}` : ''}
            </div>
            {signupIdentifierType === 'email' ? renderSignupEmailField() : renderSignupPhoneField()}
            <div className="input-group">
              <label className="input-label">{t('Full Name', 'पूरा नाम', 'পুরো নাম')}</label>
              <input id="signup-name-input" type="text" placeholder="e.g. Joy Dev" className="text-input" style={missingBorder('name')} value={regName} onChange={e => setRegName(e.target.value)} />
              {renderMissing('name')}
            </div>
            {signupIdentifierType === 'email' ? renderSignupPhoneField() : renderSignupEmailField()}
            <div className="input-group">
              <label className="input-label">{t('Select Region', 'क्षेत्र चुनें', 'অঞ্চল নির্বাচন করুন')}</label>
              <select id="signup-region-select" className="text-input" style={missingBorder('region')} value={regRegion} onChange={e => setRegRegion(e.target.value)}>
                <option value="">{t('Select Region', 'क्षेत्र चुनें', 'অঞ্চল নির্বাচন করুন')}</option>
                {regions.map(r => (
                  <option key={r.id} value={r.id}>{r.name}</option>
                ))}
              </select>
              {renderMissing('region')}
              {regions.length === 0 && (
                <p style={{ fontSize: '0.75rem', marginTop: '0.25rem' }}>
                  {t('No service areas are available yet. Please check back soon.', 'कोई सेवा क्षेत्र अभी उपलब्ध नहीं है। कृपया जल्द ही पुनः प्रयास करें।', 'এখনও কোনো পরিষেবা ক্ষেত্র উপলব্ধ নেই। দয়া করে শীঘ্রই আবার পরীক্ষা করুন।')}
                </p>
              )}
            </div>

            {/* Step A: Choose your local cable operator */}
            <div className="input-group">
              <label className="input-label" style={{ fontWeight: 'bold', color: 'var(--primary)' }}>
                {t('CHOOSE YOUR LOCAL CABLE OPERATOR', 'अपने स्थानीय केबल ऑपरेटर को चुनें', 'আপনার স্থানীয় কেবল অপারেটর বাছুন')}
              </label>
              <select id="signup-cable-select" className="text-input" style={missingBorder('cable')}
                value={noCableProvider ? 'NOT_LISTED' : signupCablePartnerId}
                onChange={e => {
                  const val = e.target.value;
                  if (val === 'NOT_LISTED') {
                    setNoCableProvider(true);
                    setSignupCablePartnerId('');
                  } else {
                    setNoCableProvider(false);
                    setSignupCablePartnerId(val);
                  }
                }}
              >
                <option value="">{t('Select', 'चुनें', 'নির্বাচন করুন')}</option>
                {(availablePartners.cable || []).map(p => (
                  <option key={p.id} value={p.id}>{p.display_name}</option>
                ))}
                <option value="NOT_LISTED">
                  {t("My provider isn't listed yet", "मेरा प्रदाता अभी सूचीबद्ध नहीं है", "আমার প্রদানকারী এখনও তালিকাভুক্ত নয়")}
                </option>
              </select>
              {renderMissing('cable')}
              {noCableProvider && (
                <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.25rem', fontStyle: 'italic' }}>
                  {t(
                    "You'll earn points and redeem stockist rewards. Cable recharge rewards will unlock when your provider joins.",
                    "आप अंक अर्जित करेंगे और स्टॉकिस्ट पुरस्कार रिडीम करेंगे। आपके प्रदाता के शामिल होने पर केबल रीचार्ज पुरस्कार अनलॉक हो जाएंगे।",
                    "আপনি পয়েন্ট অর্জন করবেন এবং স্টকিস্ট পুরস্কার রিডিম করবেন। আপনার প্রদানকারী যোগ দিলে কেবল রিচার্জ পুরষ্কার আনলক হবে।"
                  )}
                </p>
              )}
            </div>

            {/* Step B: Do you have a local internet/wi-fi provider? */}
            <div className="input-group">
              <label className="input-label" style={{ fontWeight: 'bold' }}>
                {t('Do you have a local internet/wi-fi provider?', 'क्या आपके पास स्थानीय इंटरनेट/वाई-फाई प्रदाता है?', 'আপনার কি কোনো স্থানীয় ইন্টারনেট/ওয়াই-ফাই প্রদানকারী আছে?')}
              </label>
              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.35rem', ...(signupMissing.includes('broadband') ? { outline: '1px solid var(--danger-text)', outlineOffset: '2px', borderRadius: '6px' } : {}) }}>
                <button
                  id="signup-broadband-yes"
                  type="button"
                  className="btn"
                  aria-pressed={hasBroadbandAnswered && hasBroadband}
                  style={{
                    flex: 1,
                    background: (hasBroadbandAnswered && hasBroadband) ? 'var(--primary)' : 'var(--bg-surface-elevated)',
                    color: (hasBroadbandAnswered && hasBroadband) ? 'var(--on-primary)' : 'var(--text-main)',
                    border: `1px solid ${(hasBroadbandAnswered && hasBroadband) ? 'var(--primary)' : 'var(--border-color)'}`,
                    fontWeight: (hasBroadbandAnswered && hasBroadband) ? 700 : 500
                  }}
                  onClick={() => {
                    setHasBroadbandAnswered(true);
                    setHasBroadband(true);
                  }}
                >
                  {t('Yes', 'हाँ', 'হ্যাঁ')}
                </button>
                <button
                  type="button"
                  className="btn"
                  aria-pressed={hasBroadbandAnswered && !hasBroadband}
                  style={{
                    flex: 1,
                    background: (hasBroadbandAnswered && !hasBroadband) ? 'var(--primary)' : 'var(--bg-surface-elevated)',
                    color: (hasBroadbandAnswered && !hasBroadband) ? 'var(--on-primary)' : 'var(--text-main)',
                    border: `1px solid ${(hasBroadbandAnswered && !hasBroadband) ? 'var(--primary)' : 'var(--border-color)'}`,
                    fontWeight: (hasBroadbandAnswered && !hasBroadband) ? 700 : 500
                  }}
                  onClick={() => {
                    setHasBroadbandAnswered(true);
                    setHasBroadband(false);
                    setSignupBroadbandPartnerId('');
                    setNoBroadbandProvider(false);
                  }}
                >
                  {t('No', 'नहीं', 'না')}
                </button>
              </div>
              {renderMissing('broadband')}

              {hasBroadbandAnswered && hasBroadband && (
                <div style={{ marginTop: '0.5rem' }}>
                  <select id="signup-broadband-select" className="text-input" style={missingBorder('broadbandProvider')}
                    value={noBroadbandProvider ? 'NOT_LISTED' : signupBroadbandPartnerId}
                    onChange={e => {
                      const val = e.target.value;
                      if (val === 'NOT_LISTED') {
                        setNoBroadbandProvider(true);
                        setSignupBroadbandPartnerId('');
                      } else {
                        setNoBroadbandProvider(false);
                        setSignupBroadbandPartnerId(val);
                      }
                    }}
                  >
                    <option value="">{t('Select', 'चुनें', 'নির্বাচন করুন')}</option>
                    {(availablePartners.broadband || []).map(p => (
                      <option key={p.id} value={p.id}>{p.display_name}</option>
                    ))}
                    <option value="NOT_LISTED">
                      {t("My provider isn't listed yet", "मेरा प्रदाता अभी सूचीबद्ध नहीं है", "আমার প্রদানকারী এখনও তালিকাভুক্ত নয়")}
                    </option>
                  </select>
                  {renderMissing('broadbandProvider')}
                </div>
              )}
            </div>
            <div className="input-group">
              <label className="input-label">{t('Delivery Address (optional, you can add this at checkout)', 'डिलीवरी का पता (वैकल्पिक, आप इसे चेकआउट पर जोड़ सकते हैं)', 'ডেলিভারি ঠিকানা (ঐচ্ছিক, আপনি চেকআউটে এটি যোগ করতে পারেন)')}</label>
              <input type="text" placeholder="e.g. 12 Main Road, Garia" className="text-input" value={regAddress} onChange={e => setRegAddress(e.target.value)} />
            </div>
            <div className="input-group">
              <label className="input-label">{t('Referral Code (Optional)', 'रेफरल कोड (वैकल्पिक)', 'রেফারেল কোড (ঐচ্ছিক)')}</label>
              <input type="text" placeholder="e.g. ABC123" className="text-input" value={signupReferralCode} onChange={e => setSignupReferralCode(e.target.value.toUpperCase())} />
            </div>

            <div className="input-group" style={{ flexDirection: 'row', alignItems: 'center', gap: '0.5rem', marginTop: '0.5rem' }}>
              <input 
                type="checkbox" 
                id="customer-terms-checkbox"
                checked={customerTermsAgreed} 
                onChange={(e) => setCustomerTermsAgreed(e.target.checked)} 
                style={{ width: '1.2rem', height: '1.2rem', cursor: 'pointer', ...(signupMissing.includes('terms') ? { outline: '2px solid var(--danger-text)', outlineOffset: '1px' } : {}) }}
              />
              <label htmlFor="customer-terms-checkbox" style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                {t('I agree to the ', 'मैं ', 'আমি ')}
                <span onClick={(e) => { e.preventDefault(); e.stopPropagation(); setShowTermsModal(true); }} style={{ color: 'var(--primary)', cursor: 'pointer', textDecoration: 'underline' }}>{t('Terms & Conditions', 'नियम और शर्तें', 'নিয়ম ও শর্তাবলী')}</span>
                {t(' and ', ' और ', ' এবং ')}
                <span onClick={(e) => { e.preventDefault(); e.stopPropagation(); setShowPrivacyPolicyModal(true); }} style={{ color: 'var(--primary)', cursor: 'pointer', textDecoration: 'underline' }}>{t('Privacy Policy', 'गोपनीयता नीति', 'গোপনীয়তা নীতি')}</span>
                {t('', ' से सहमत हूँ।', ' তে সম্মত।')}
              </label>
            </div>
            {renderMissing('terms')}

            <div className="input-group" style={{ flexDirection: 'row', alignItems: 'center', gap: '0.5rem', marginTop: '0.5rem' }}>
              <input 
                type="checkbox" 
                id="customer-whatsapp-optin-checkbox"
                data-testid="customer-whatsapp-optin-checkbox"
                checked={customerWhatsappOptIn} 
                onChange={(e) => setCustomerWhatsappOptIn(e.target.checked)} 
                style={{ width: '1.2rem', height: '1.2rem', cursor: 'pointer' }}
              />
              <label htmlFor="customer-whatsapp-optin-checkbox" style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                {t('Send order updates on WhatsApp', 'व्हाट्सएप पर ऑर्डर अपडेट प्राप्त करें', 'হোয়াটসঅ্যাপে অর্ডার আপডেট পান')}
              </label>
            </div>

            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
              <button className="btn btn-secondary" style={{ flex: 1 }} onClick={resetAuthForm}>← {t('Back', 'वापस', 'ফিরে')}</button>
              <div style={{ flex: 2, position: 'relative' }}>
                <button 
                  id="signup-customer-submit-btn"
                  className="btn btn-accent" 
                  onClick={handleCustomerRegister}
                  disabled={signupSubmitting}
                  style={{ width: '100%', height: '100%' }}
                >
                  {signupSubmitLabel(t('Create Account', 'खाता बनाएं', 'অ্যাকাউন্ট তৈরি'))}
                </button>
              </div>
            </div>
          </>
        ) : (isStockistApp && showStockistSignup) ? (
          /* Stockist Sign Up Flow */
          <>
            <div style={{ background: 'var(--warning-glow)', padding: '0.75rem', borderRadius: '6px', border: '1px solid rgba(245,158,11,0.2)', fontSize: '0.75rem', textAlign: 'center' }}>
              <Store size={14} style={{ color: 'var(--warning-text)', marginRight: '0.35rem', verticalAlign: 'middle' }} />
              {t('Register Local Shop (KYC Required)', 'स्थानीय दुकान पंजीकरण (KYC आवश्यक)', 'স্থানীয় দোকান নিবন্ধন (KYC প্রয়োজন)')}{signupIdentifierValue ? `: ${signupIdentifierValue}` : ''}
            </div>
            {signupIdentifierType === 'email' ? renderSignupEmailField() : renderSignupPhoneField()}
            <div className="input-group">
              <label className="input-label">{t('Owner Name', 'मालिक का नाम', 'মালিকের নাম')}</label>
              <input id="signup-name-input" type="text" placeholder="e.g. Rafiq Ahmed" className="text-input" style={missingBorder('name')} value={regName} onChange={e => setRegName(e.target.value)} />
              {renderMissing('name')}
            </div>
            {signupIdentifierType === 'email' ? renderSignupPhoneField() : renderSignupEmailField()}
            <div className="input-group">
              <label className="input-label">{t('Shop Name', 'दुकान का नाम', 'দোকানের নাম')}</label>
              <input id="signup-shop-name-input" type="text" placeholder="e.g. Ahmed General Store" className="text-input" style={missingBorder('shopName')} value={regShopName} onChange={e => setRegShopName(e.target.value)} />
              {renderMissing('shopName')}
            </div>
            <div className="input-group">
              <label className="input-label">{t('Region', 'क्षेत्र', 'অঞ্চল')}</label>
              <select id="signup-region-select" className="text-input" style={missingBorder('region')} value={regRegion} onChange={e => setRegRegion(e.target.value)}>
                <option value="">{t('Select Region', 'क्षेत्र चुनें', 'অঞ্চল নির্বাচন করুন')}</option>
                {regions.map(r => (
                  <option key={r.id} value={r.id}>{r.name}</option>
                ))}
              </select>
              {renderMissing('region')}
              {regions.length === 0 && (
                <p style={{ fontSize: '0.75rem', marginTop: '0.25rem' }}>
                  {t('No service areas are available yet. Please check back soon.', 'कोई सेवा क्षेत्र अभी उपलब्ध नहीं है। कृपया जल्द ही पुनः प्रयास करें।', 'এখনও কোনো পরিষেবা ক্ষেত্র উপলব্ধ নেই। দয়া করে শীঘ্রই আবার পরীক্ষা করুন।')}
                </p>
              )}
            </div>
            <div className="input-group">
              <label className="input-label">{t('KYC Document Type', 'KYC दस्तावेज़ प्रकार', 'KYC ডকুমেন্ট ধরন')} *</label>
              <select id="signup-kyc-type-select" className="text-input" style={missingBorder('kycType')} value={regKycType2} onChange={e => { setRegKycType2(e.target.value); setAadhaarDigits(''); setAadhaarDisplay(''); setAadhaarError(''); setRegKycNumber2(''); }}>
                <option value="Aadhaar">Aadhaar Card</option>
                <option value="Voter ID">Voter ID</option>
                <option value="Trade License">Trade License</option>
              </select>
              {renderMissing('kycType')}
            </div>
            {regKycType2 === 'Aadhaar' ? (
              <div className="input-group">
                <label className="input-label">{t('Aadhaar Number', 'आधार नंबर', 'আধার নম্বর')} *</label>
                <input 
                  id="signup-id-number-input"
                  type="text" 
                  placeholder="1234-5678-9012" 
                  className="text-input" 
                  style={missingBorder('idNumber')}
                  value={aadhaarDisplay} 
                  onChange={onAadhaarChange} 
                  maxLength={14}
                />
                {renderMissing('idNumber')}
                {aadhaarError && <p style={{ fontSize: '0.75rem', marginTop: '0.25rem' }}>{aadhaarError}</p>}
              </div>
            ) : (
              <div className="input-group">
                <label className="input-label">{t('Document ID Number', 'दस्तावेज़ नंबर', 'ডকুমেন্ট নম্বর')} *</label>
                <input 
                  id="signup-id-number-input"
                  type="text" 
                  placeholder={t('Enter ID Number', 'आईडी दर्ज करें', 'আইডি লিখুন')} 
                  className="text-input" 
                  style={missingBorder('idNumber')}
                  value={regKycNumber2} 
                  maxLength={regKycType2 === 'PAN' || regKycType2 === 'Voter ID' ? 10 : regKycType2 === 'Driving Licence' ? 16 : 20} 
                  onChange={e => {
                    const norm = String(regKycType2 || '').toUpperCase();
                    let val = e.target.value.trim();
                    if (norm.includes('PAN') || norm.includes('VOTER') || norm.includes('DRIV')) {
                      val = val.toUpperCase();
                    }
                    setRegKycNumber2(val);
                  }} 
                />
                {renderMissing('idNumber')}
              </div>
            )}
            <div className="input-group">
              <label className="input-label">{t('Document Photo', 'दस्तावेज़ फोटो', 'ডকুমেন্ট ফটো')} *</label>
              <input 
                id="signup-doc-photo-input"
                type="file" 
                accept="image/*" 
                className="text-input" 
                style={missingBorder('docPhoto')}
                onChange={e => setRegDocPhoto(e.target.files ? e.target.files[0] : null)} 
              />
              {renderMissing('docPhoto')}
              {!regDocPhoto && (
                <p style={{ color: 'var(--text-muted)', fontSize: '0.7rem', marginTop: '0.25rem' }}>
                  {t('Photo upload is required for verification', 'सत्यापन के लिए फोटो अपलोड आवश्यक है', 'যাচাইয়ের জন্য ছবি আপলোড বাধ্যতামূলক')}
                </p>
              )}
            </div>
            <div className="input-group">
              <label className="input-label">{t('Shop Address', 'दुकान का पता', 'দোকানের ঠিকানা')} *</label>
              <input id="signup-address-input" type="text" placeholder="e.g. Shop 5, Market Road" className="text-input" style={missingBorder('address')} value={regAddress} onChange={e => setRegAddress(e.target.value)} />
              {renderMissing('address')}
            </div>
            <div style={{ fontSize: '0.7rem', color: 'var(--accent)', background: 'var(--success-glow)', border: '1px solid var(--border-color)', borderRadius: '6px', padding: '0.5rem', margin: '0.5rem 0' }}>
              {t(
                'Please enter these details carefully. You cannot change them yourself later. To correct any detail, you\'ll need to contact Beniffy support.',
                'कृपया ये विवरण सावधानी से भरें। आप इन्हें बाद में स्वयं नहीं बदल सकते। किसी भी विवरण को ठीक करने के लिए आपको Beniffy सहायता से संपर्क करना होगा।',
                'অনুগ্রহ করে এই বিবরণগুলি সাবধানে লিখুন। আপনি পরে নিজে এগুলি পরিবর্তন করতে পারবেন না। কোনো বিবরণ সংশোধন করতে Beniffy সহায়তার সাথে যোগাযোগ করতে হবে।'
              ).replace('পঞ্চাশ', 'পারবেন না')}
            </div>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button className="btn btn-secondary" style={{ flex: 1 }} onClick={resetAuthForm}>← {t('Back', 'वापस', 'ফিরে')}</button>
              <button 
                id="signup-stockist-submit-btn"
                className="btn btn-accent" 
                style={{ flex: 2 }} 
                onClick={handleStockistRegister}
                disabled={signupSubmitting}
              >
                {signupSubmitLabel(t('Submit for KYC Review', 'KYC समीक्षा सबमिट', 'KYC পর্যালোচনায় জমা'))}
              </button>
            </div>
          </>
        ) : (
          <>
            <div style={{ background: 'var(--primary-glow)', padding: '0.6rem 0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', fontSize: '0.8rem', textAlign: 'center', color: 'var(--text-main)', marginBottom: '1rem' }} data-testid="otp-sent-banner">
              {otpDeliveryInfo?.channel === 'email' ? (
                <>
                  {t('OTP sent by email to', 'ईमेल द्वारा OTP भेजा गया', 'ইমেলের মাধ্যমে OTP পাঠানো হয়েছে')}{' '}
                  <strong>{otpDeliveryInfo?.destination || loginPhone}</strong>
                </>
              ) : (
                <>
                  {t('OTP sent via SMS to', 'एसएमएस द्वारा OTP भेजा गया', 'এসএমএসের মাধ্যমে OTP পাঠানো হয়েছে')}{' '}
                  <strong>{otpDeliveryInfo?.destination || loginPhone}</strong>
                </>
              )}
              {demoOtpMode && <span> · {t('Demo code', 'डेमो कोड', 'ডেমো কোড')}: <strong>123456</strong></span>}
            </div>
            <div className="input-group">
              <label className="input-label">{t('Enter 6-Digit OTP', '6-अंकीय OTP दर्ज करें', '৬ অঙ্কের OTP লিখুন')}</label>
              <OtpInput 
                length={6}
                placeholder={t('Enter 6-digit OTP', '6-अंकीय OTP दर्ज करें', '৬ অঙ্কের OTP লিখুন')} 
                className="text-input otp-input" 
                value={loginOtp}
                onChange={e => setLoginOtp(e.target.value)}
                style={{ textAlign: 'center', letterSpacing: '0.5em', fontSize: '1.2rem', fontWeight: 'bold' }}
              />
            </div>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setOtpSent(false)}>{t('Back', 'वापस', 'ফিরে')}</button>
              <button className="btn" style={{ flex: 2 }} onClick={handleVerifyOtp}>{t('Verify & Login', 'सत्यापित करें और लॉगिन करें', 'যাচাই করুন এবং লগইন করুন')}</button>
            </div>
            <div style={{ textAlign: 'center', marginTop: '0.5rem' }}>
              {otpDeliveryInfo?.channel === 'email' ? (
                <button
                  type="button"
                  style={{ background: 'none', border: 'none', color: 'var(--primary)', fontSize: '0.75rem', cursor: 'pointer', padding: '0.2rem' }}
                  onClick={() => handleSendOtp('sms')}
                  data-testid="resend-otp-by-sms-btn"
                >
                  {t('Send code via SMS instead', 'इसके बजाय एसएमएस द्वारा कोड भेजें', 'এর পরিবর্তে এসএমএসের মাধ্যমে কোড পাঠান')}
                </button>
              ) : (
                <button
                  type="button"
                  style={{ background: 'none', border: 'none', color: 'var(--primary)', fontSize: '0.75rem', cursor: 'pointer', padding: '0.2rem' }}
                  onClick={() => handleSendOtp('email')}
                  data-testid="resend-otp-by-email-btn"
                >
                  {t('Send code by email instead', 'इसके बजाय ईमेल द्वारा कोड भेजें', 'এর পরিবর্তে ইমেলের মাধ্যমে কোড পাঠান')}
                </button>
              )}
            </div>

            {/* Don't have an account? */}
            {!isAdminApp && (
              <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1rem', marginTop: '0.5rem' }}>
                <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textAlign: 'center', marginBottom: '0.5rem' }}>
                  {t("Don't have an account?", "खाता नहीं है?", "অ্যাকাউন্ট নেই?")}
                </p>
                {isCustomerApp && renderCustomerSignupBtn()}
                {isStockistApp && renderStockistSignupBtn()}
              </div>
            )}
          </>
        )}
      </div>
    );
  };

  const handlePartnerSubmit = async () => {
    if (!partnerName.trim() || !partnerPhone.trim()) {
      showToast('Name and phone are required', 'error');
      return;
    }
    if (!partnerPhone || partnerPhone.length !== 10 || !/^[6-9]\d{9}$/.test(partnerPhone)) {
      showToast(t('Enter a valid 10-digit mobile number', 'मान्य 10-अंकीय मोबाइल नंबर दर्ज करें', 'সঠিক ১০ অঙ্কের মোবাইল নম্বর লিখুন'), 'error');
      return;
    }
    if (!partnerServiceTypes || partnerServiceTypes.length === 0) {
      showToast('At least one service type is required', 'error');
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
        showToast("Thanks. We'll contact you soon.", "success");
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
      showToast('Network error submitting details', 'error');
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
      showToast('Email and password required', 'error');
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
        showToast('Logged in successfully!', 'success');
      } else {
        showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
      }
    } catch (err) {
      showToast('Network error during login', 'error');
    }
  };

  const handlePartnerForgotPassword = async () => {
    if (!partnerForgotEmail) {
      showToast('Please enter your email', 'error');
      return;
    }
    try {
      await fetch(`${API_BASE}/partner/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: partnerForgotEmail })
      });
      showToast('If your email is registered, a reset link has been sent.', 'success');
      setShowPartnerForgotForm(false);
    } catch (err) {
      showToast('Error requesting password reset', 'error');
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
      showToast('Network error sending OTP', 'error');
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
          showToast('Please complete account setup', 'info');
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
          showToast('Logged in successfully!', 'success');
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
      showToast('Network error verifying OTP', 'error');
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
      showToast('Please enter a new password', 'error');
      return;
    }
    if (partnerNewPasswordLanding !== partnerConfirmPasswordLanding) {
      showToast('Passwords do not match', 'error');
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
        showToast('Password reset successfully. Please log in.', 'success');
        setPartnerResetToken('');
        setShowPartnerLogin(true);
      } else {
        showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
      }
    } catch (err) {
      showToast('Error resetting password', 'error');
    }
  };

  const rawHandlePartnerLogout = () => {
    localStorage.removeItem('beniffy_partner_session');
    try { localStorage.removeItem('fastnet_partner_session'); } catch {}
    setPartnerSessionToken('');
    clearSession();
    setPartnerData(null);
    setActiveRole('marketing');
    showToast('Logged out of partner account.', 'info');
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
        showToast(`Redemption for ${selectedFulfillItem.customer_name} marked as fulfilled!`, 'success');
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
      showToast('Network error fulfilling redemption', 'error');
    }
  };

  const handleDisputeRedemption = async () => {
    if (!selectedDisputeItem) return;
    if (!disputeReasonText || disputeReasonText.trim().length < 10) {
      showToast('Dispute reason must be at least 10 characters', 'error');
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
        showToast('Dispute submitted to admin.', 'success');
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
      showToast('Network error submitting dispute', 'error');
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
      showToast('Package name and face value are required', 'error');
      return;
    }
    if (pkgCostToPartner === '' || pkgCostToPartner === undefined || pkgCostToPartner === null) {
      showToast('Cost to Partner is required', 'error');
      return;
    }
    if (Number(pkgCostToPartner) >= Number(pkgFaceValue)) {
      showToast('Cost to Partner must be less than Face Value', 'error');
      return;
    }
    if (!pkgDurationDays || Number(pkgDurationDays) <= 0) {
      showToast('Duration is required (minimum 1 day)', 'error');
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
      showToast('Network error saving package', 'error');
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
        showToast(`Package ${pkg.is_active ? 'deactivated' : 'reactivated'}!`, 'success');
        fetchPartnerPackages();
      } else {
        const data = await res.json().catch(() => ({}));
        showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
      }
    } catch (err) {
      showToast('Error updating package status', 'error');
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
      showToast('Network error adding region', 'error');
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
        showToast('Region deactivated!', 'success');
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
      showToast('Network error deactivating region', 'error');
    }
  };

  const handleReactivateRegion = async (row) => {
    try {
      const res = await fetch(`${API_BASE}/partner/regions/${row.id}/reactivate`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${partnerSessionToken}` }
      });
      if (res.ok) {
        showToast('Region reactivated!', 'success');
        fetchPartnerRegions();
      } else {
        const data = await res.json().catch(() => ({}));
        showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
      }
    } catch (err) {
      showToast('Network error reactivating region', 'error');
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
        showToast('Region removed!', 'success');
        fetchPartnerRegions();
      } else {
        showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
      }
    } catch (err) {
      showToast('Network error deleting region', 'error');
    }
  };

  const handleSavePartnerFeedback = async () => {
    if (!fbSubject.trim() || !fbDescription.trim()) {
      showToast('Subject and description are required', 'error');
      return;
    }
    if (fbDescription.trim().length < 20) {
      showToast('Description must be at least 20 characters', 'error');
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
        showToast('Feedback submitted to admin!', 'success');
        setShowNewFeedbackModal(false);
        setFbSubject('');
        setFbDescription('');
        fetchPartnerFeedback();
      } else {
        showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
      }
    } catch (err) {
      showToast('Network error submitting feedback', 'error');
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
      showToast('Current and new password are required', 'error');
      return;
    }
    if (pProfNewPass !== pProfConfirmNewPass) {
      showToast('New passwords do not match', 'error');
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
        showToast('Password changed successfully!', 'success');
        setShowChangePasswordForm(false);
        setPProfCurrentPass('');
        setPProfNewPass('');
        setPProfConfirmNewPass('');
      } else {
        showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
      }
    } catch (err) {
      showToast('Network error changing password', 'error');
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

  const renderPartnerAuthForm = () => {
    if (partnerResetToken) {
      return (
        <div style={{ padding: '1.5rem 1.25rem' }}>
          <h3>Set New Password</h3>
          <div className="input-group" style={{ marginTop: '1rem' }}>
            <label className="input-label">New Password</label>
            <input type="password" className="text-input" value={partnerNewPasswordLanding} onChange={e => setPartnerNewPasswordLanding(e.target.value)} />
          </div>
          <div className="input-group" style={{ marginTop: '0.75rem' }}>
            <label className="input-label">Confirm New Password</label>
            <input type="password" className="text-input" value={partnerConfirmPasswordLanding} onChange={e => setPartnerConfirmPasswordLanding(e.target.value)} />
          </div>
          <button className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }} onClick={handlePartnerResetPasswordLanding}>Set New Password</button>
        </div>
      );
    }

    if (showPartnerApply) {
      return (
        <div style={{ padding: '1.25rem 1rem', position: 'relative' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <button 
              type="button"
              className="btn btn-secondary" 
              style={{ fontSize: '0.75rem', padding: '0.35rem 0.6rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }} 
              onClick={() => setShowPartnerApply(false)}
            >
              <ArrowLeft size={14} /> {t('Back', 'पीछे', 'পেছনে')}
            </button>
            <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>
              {t('Partner Application', 'पार्टनर आवेदन', 'পার্টনার আবেদন')}
            </span>
          </div>
          <div style={{ textAlign: 'center', marginBottom: '1.25rem' }}>
            <BeniffyWordmark size={36} role="PARTNER" />
            <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginTop: '0.75rem', marginBottom: '0.35rem' }}>
              {t('Partner with Beniffy', 'Beniffy के साथ पार्टनर बनें', 'Beniffy-র সাথে পার্টনার হন')}
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', margin: 0 }}>
              {t("Turn your subscriber base into a local marketplace. Leave your details and we'll get in touch.",
                "अपने ग्राहक आधार को एक स्थानीय बाज़ार में बदलें। अपना विवरण छोड़ें और हम आपसे संपर्क करेंगे।",
                "আপনার গ্রাহক ভিত্তিকে একটি স্থানীয় বাজারে রূপান্তর করুন। আপনার বিবরণ দিন এবং আমরা যোগাযোগ করব।")}
            </p>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div className="input-group">
              <label className="input-label">{t('Operator / Company Name', 'ऑपरेटर / कंपनी का नाम', 'অপারেটর / কোম্পানির নাম')} *</label>
              <input 
                type="text" 
                placeholder={t('e.g. Metro Cable Network', 'उदा. मेट्रो केबल नेटवर्क', 'যেমন মেট্রো কেবল নেটওয়ার্ক')} 
                className="text-input" 
                value={partnerName}
                onChange={(e) => setPartnerName(e.target.value)}
              />
            </div>
            <div className="input-group">
              <label className="input-label">{t('Contact Person Name', 'संपर्क व्यक्ति का नाम', 'যোগাযোগের ব্যক্তির নাম')}</label>
              <input 
                type="text" 
                placeholder={t('e.g. Ramesh Kumar', 'उदा. रमेश कुमार', 'যেমন রমেশ কুমার')} 
                className="text-input" 
                value={partnerContactName}
                onChange={(e) => setPartnerContactName(e.target.value)}
              />
            </div>
            <div className="input-group">
              <label className="input-label">{t('Phone Number (10 digits)', 'फ़ोन नंबर (10 अंक)', 'ফোন নম্বর (১০ সংখ্যা)')} *</label>
              <PhoneInput 
                placeholder="10-digit mobile number" 
                className="text-input" 
                value={partnerPhone} 
                onChange={(e) => setPartnerPhone(e.target.value)} 
              />
            </div>
            <div className="input-group">
              <label className="input-label">{t('Email Address (Optional)', 'ईमेल पता (वैकल्पिक)', 'ইমেল ঠিকানা (ঐচ্ছিক)')}</label>
              <input 
                type="email" 
                placeholder="partner@example.com" 
                className="text-input" 
                value={partnerEmail}
                onChange={(e) => setPartnerEmail(e.target.value)}
              />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', margin: '0.25rem 0' }}>
              <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)' }}>
                {t('Services Offered:', 'दी जाने वाली सेवाएं:', 'প্রদত্ত পরিষেবা:')}
              </label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
                {SERVICE_TYPES.map(st => (
                  <label key={st.value} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', cursor: 'pointer', fontSize: '0.8rem' }}>
                    <input
                      type="checkbox"
                      value={st.value}
                      checked={partnerServiceTypes.includes(st.value)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setPartnerServiceTypes([...partnerServiceTypes, st.value]);
                        } else {
                          setPartnerServiceTypes(partnerServiceTypes.filter(s => s !== st.value));
                        }
                      }}
                    />
                    {st.label}
                  </label>
                ))}
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">{t('Region', 'क्षेत्र', 'অঞ্চল')}</label>
              <select className="text-input"
                value={partnerRegionId}
                onChange={(e) => setPartnerRegionId(e.target.value)}
              >
                <option value="">{t('Select Region', 'क्षेत्र चुनें', 'অঞ্চল নির্বাচন করুন')}</option>
                {regions.map(r => (
                  <option key={r.id} value={r.id}>{r.name}</option>
                ))}
              </select>
            </div>
            <button className="btn btn-primary" style={{ width: '100%', marginTop: '0.5rem' }} onClick={handlePartnerSubmit} disabled={partnerPhone.length !== 10}>
              {t('Get in touch', 'संपर्क करें', 'যোগাযোগ করুন')}
            </button>
            <button className="btn btn-secondary" style={{ width: '100%', fontSize: '0.75rem' }} onClick={() => setShowPartnerApply(false)}>
              {t('Back to Login', 'लॉगिन पर वापस जाएं', 'লগইনে ফিরে যান')}
            </button>
          </div>
        </div>
      );
    }

    return (
      <div style={{ padding: '1.5rem 1.25rem', position: 'relative' }}>
        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <BeniffyWordmark size={40} role="PARTNER" />
          <h2 style={{ fontSize: '1.4rem', fontWeight: 'bold', marginTop: '1rem' }}>Partner Login</h2>
        </div>

        {partnerLoginTab === 'password' ? (
          <>
            <div className="input-group">
              <label className="input-label">Partner Email</label>
              <input type="email" placeholder="partner@example.com" className="text-input" value={partnerLoginEmail} onChange={e => setPartnerLoginEmail(e.target.value)} />
            </div>
            <div className="input-group" style={{ marginTop: '0.75rem' }}>
              <label className="input-label">Password</label>
              <input type="password" placeholder="••••••••" className="text-input" value={partnerLoginPassword} onChange={e => setPartnerLoginPassword(e.target.value)} />
            </div>
            <button className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }} onClick={handlePartnerEmailLogin}>
              Log in
            </button>

            <div style={{ textAlign: 'center', marginTop: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.5rem', alignItems: 'center' }}>
              <button style={{ background: 'none', border: 'none', color: 'var(--primary)', fontSize: '0.75rem', cursor: 'pointer', textDecoration: 'underline' }} onClick={() => setShowPartnerForgotForm(!showPartnerForgotForm)}>
                Forgot password?
              </button>
              <button style={{ background: 'none', border: 'none', color: 'var(--primary)', fontSize: '0.75rem', cursor: 'pointer', textDecoration: 'underline' }} onClick={() => setPartnerLoginTab('otp')}>
                {t("Back to phone login", "फ़ोन लॉगिन पर वापस जाएं", "ফোন লগইনে ফিরে যান")}
              </button>
            </div>

            {showPartnerForgotForm && (
              <div style={{ marginTop: '1rem', padding: '0.75rem', background: 'var(--surface-overlay)', borderRadius: '6px', border: '1px dashed var(--border-color)' }}>
                <label className="input-label" style={{ fontSize: '0.75rem' }}>Registered Email</label>
                <input type="email" placeholder="Enter email for reset link" className="text-input" style={{ fontSize: '0.75rem', margin: '0.35rem 0' }} value={partnerForgotEmail} onChange={e => setPartnerForgotEmail(e.target.value)} />
                <button className="btn btn-secondary" style={{ width: '100%', fontSize: '0.75rem' }} onClick={handlePartnerForgotPassword}>
                  Send reset link
                </button>
              </div>
            )}
          </>
        ) : (
          <>
            {!partnerOtpSent ? (
              <>
                <div className="input-group">
                  <label className="input-label">Registered Phone Number</label>
                  <PhoneInput placeholder="10-digit mobile number" className="text-input" value={partnerLoginPhone} onChange={e => setPartnerLoginPhone(e.target.value)} />
                </div>
                <button className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }} onClick={handlePartnerSendOtp}>
                  Send One-Time Password
                </button>
                <div style={{ textAlign: 'center', marginTop: '1rem' }}>
                  <button 
                    style={{ background: 'none', border: 'none', color: 'var(--primary)', fontSize: '0.75rem', cursor: 'pointer', textDecoration: 'underline' }} 
                    onClick={() => setPartnerLoginTab('password')}
                  >
                    {t("Already set up email login? Sign in with email", "क्या पहले से ईमेल लॉगिन सेट किया है? ईमेल से साइन इन करें", "ইতিমধ্যে ইমেল লগইন সেট করেছেন? ইমেল দিয়ে সাইন ইন করুন")}
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="input-group">
                  <label className="input-label">{demoOtpMode ? 'Enter OTP (Demo: 123456)' : 'Enter OTP'}</label>
                  <OtpInput length={6} placeholder={t('Enter 6-digit OTP', '6-अंकीय OTP दर्ज करें', '৬ অঙ্কের OTP লিখুন')} className="text-input otp-input" value={partnerLoginOtp} onChange={e => setPartnerLoginOtp(e.target.value)} />
                </div>
                <button className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }} onClick={handlePartnerVerifyOtp}>
                  Verify
                </button>
                <button className="btn btn-secondary" style={{ width: '100%', marginTop: '0.5rem', fontSize: '0.75rem' }} onClick={() => setPartnerOtpSent(false)}>
                  Back
                </button>
              </>
            )}
          </>
        )}

        {showFirstTimeSetupFlow && (
          <ModalLayer>
            <div className="modal-overlay">
              <div className="modal-content" style={{ maxWidth: '450px', width: '100%' }}>
                <PanelErrorBoundary t={t}>
                  <h3 style={{ marginTop: 0, marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Key size={20} style={{ color: 'var(--primary)' }} />
                    {t('Set up your partner account', 'अपना पार्टनर खाता सेट करें', 'আপনার পার্টনার অ্যাকাউন্ট সেট আপ করুন')}
                  </h3>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
                    {setupStep === 1
                      ? `${t('Step 1 of 2', 'चरण 1 का 2', 'ধাপ ১ এর ২')}: ${t('Set account email', 'खाता ईमेल सेट करें', 'অ্যাকাউন্ট ইমেল সেট করুন')}`
                      : `${t('Step 2 of 2', 'चरण 2 का 2', 'ধাপ ২ এর ২')}: ${t('Set account password', 'खाता पासवर्ड सेट करें', 'অ্যাকাউন্ট পাসওয়ার্ড সেট করুন')}`}
                  </p>

                  {setupStep === 1 ? (
                    <div className="setup-step-1">
                      <div className="input-group">
                        <label className="input-label">{t('Email address', 'ईमेल पता', 'ইমেল ঠিকানা')}</label>
                        <input 
                          type="email" 
                          placeholder="partner@example.com" 
                          className="text-input" 
                          value={setupEmail} 
                          onChange={e => setSetupEmail(e.target.value)} 
                        />
                      </div>
                      <button className="btn btn-primary" style={{ width: '100%', marginTop: '1.25rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.35rem' }} onClick={handlePartnerSetupComplete}>
                        {t('Next', 'आगे', 'পরবর্তী')} <ArrowRight size={16} />
                      </button>
                    </div>
                  ) : (
                    <div className="setup-step-2">
                      <div className="input-group">
                        <label className="input-label">{t('Password (min 8 characters)', 'पासवर्ड (न्यूनतम 8 वर्ण)', 'পাসওয়ার্ড (কমপক্ষে ৮টি অক্ষর)')}</label>
                        <input 
                          type="password" 
                          placeholder="••••••••" 
                          className="text-input" 
                          value={setupPassword} 
                          onChange={e => setSetupPassword(e.target.value)} 
                        />
                      </div>
                      <div className="input-group" style={{ marginTop: '0.75rem' }}>
                        <label className="input-label">{t('Confirm password', 'पासवर्ड की पुष्टि करें', 'পাসওয়ার্ড নিশ্চিত করুন')}</label>
                        <input 
                          type="password" 
                          placeholder="••••••••" 
                          className="text-input" 
                          value={setupConfirmPassword} 
                          onChange={e => setSetupConfirmPassword(e.target.value)} 
                        />
                      </div>
                      <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1.25rem' }}>
                        <button className="btn btn-secondary" style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.35rem' }} onClick={() => setSetupStep(1)}>
                          <ArrowLeft size={16} /> {t('Back', 'पीछे', 'পেছনে')}
                        </button>
                        <button className="btn btn-primary" style={{ flex: 2 }} onClick={handlePartnerSetupComplete}>
                          {t('Complete Setup', 'सेटअप पूरा करें', 'সেটআপ সম্পন্ন করুন')}
                        </button>
                      </div>
                    </div>
                  )}
                </PanelErrorBoundary>
              </div>
            </div>
          </ModalLayer>
        )}


        {isDevMode && (
          <div style={{ marginTop: '1rem', background: 'var(--surface-overlay)', padding: '0.75rem', borderRadius: '6px', fontSize: '0.7rem', border: '1px dashed var(--border-color)', color: 'var(--text-muted)' }}>
            <strong>Demo Partner Accounts:</strong>
            <div style={{ marginTop: '0.25rem' }}>• 9876500000 (Adhya Cable: Phone + OTP)</div>
            <div>• 9876500001 (Jio Broadband: Phone + OTP)</div>
          </div>
        )}

        <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1rem', marginTop: '1.25rem', textAlign: 'center' }}>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.35rem' }}>
            {t("Are you a cable or broadband operator?", "क्या आप केबल या ब्रॉडबैंड ऑपरेटर हैं?", "আপনি কি কেবল বা ব্রডব্যান্ড অপারেটর?")}{' '}
            <button 
              style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', textDecoration: 'underline', padding: 0, fontSize: '0.75rem', fontWeight: 'bold' }}
              onClick={() => {
                if (partnerLoginPhone.includes('@')) {
                  setPartnerEmail(partnerLoginPhone.trim().toLowerCase());
                } else {
                  setPartnerPhone(partnerLoginPhone);
                }
                setShowPartnerApply(true);
              }}
            >
              {t("Apply to partner with us", "हमारे साथ पार्टनर बनने के लिए आवेदन करें", "আমাদের সাথে পার্টনার হওয়ার জন্য আবেদন করুন")}
            </button>
          </p>
          <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', margin: 0 }}>
            {t("Partner accounts are created by Beniffy after your application is approved.", "आपकी अर्ज़ी मंज़ूर होने के बाद बेनिफ़ी द्वारा पार्टनर खाते बनाए जाते हैं।", "আপনার আবেদন অনুমোদিত হওয়ার পর বেনিফি দ্বারা পার্টনার অ্যাকাউন্ট তৈরি করা হয়।")}
          </p>
        </div>
      </div>
    );
  };

  const renderPartnerView = () => {
    if (!currentUser || currentUser.role !== 'PARTNER_ADMIN') {
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem', width: '100%' }}>
          <div className="perspective-banner"><span>Partner Hub: Not logged in</span></div>
          <div className="phone-mockup" ref={setPhoneEl} data-theme={resolve(themes.partner)}>
            <div className="phone-screen">
              {splash.app === 'partner' && <AppSplash theme={resolve(themes.partner)} key={splash.key} role="PARTNER" onDone={() => setSplash(s => ({ ...s, app: null }))} />}
              {renderPartnerAuthForm()}
            </div>
          </div>
        </div>
      );
    }

    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem', width: '100%' }}>
        {/* Perspective Banner */}
        <div className="perspective-banner">
          <span><Store size={14} style={{ display: 'inline', marginRight: '0.25rem', verticalAlign: 'middle' }} /> Partner Hub: {partnerData?.display_name || partnerData?.name || 'Partner Account'}</span>
        </div>

        <div className="phone-mockup" ref={setPhoneEl} data-theme={resolve(themes.partner)}>
          <div className="phone-screen" style={{ minHeight: '550px', display: 'flex', flexDirection: 'column' }}>
            
            {/* Header */}
            <div style={{ padding: '0.75rem 1rem', background: 'var(--surface-overlay)', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h3 style={{ fontSize: '0.95rem', margin: 0 }}>Welcome, {partnerData?.display_name || partnerData?.name}</h3>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{partnerData?.contact_email || partnerData?.contact_phone}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                {/* Notifications Bell */}
                <div style={{ position: 'relative', cursor: 'pointer' }} onClick={() => setShowNotifDropdown(!showNotifDropdown)}>
                  <Bell size={20} style={{ color: unreadNotifCount > 0 ? 'var(--primary)' : 'var(--text-muted)' }} />
                  {unreadNotifCount > 0 && (
                    <span style={{ position: 'absolute', top: '-4px', right: '-6px', background: 'var(--danger-bg)', color: 'var(--danger-text)', borderRadius: '50%', padding: '0.1rem 0.35rem', fontSize: '0.6rem', fontWeight: 'bold' }}>
                      {unreadNotifCount}
                    </span>
                  )}
                </div>
                <button className="btn btn-secondary" style={{ padding: '0.25rem 0.5rem', fontSize: '0.7rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }} onClick={handlePartnerLogout}>
                  <LogOut size={12} /> Log out
                </button>
              </div>
            </div>

            {/* Notifications Dropdown Modal / Popup */}
            {showNotifDropdown && (
              <div style={{ padding: '0.75rem', background: 'var(--bg-surface-elevated)', borderBottom: '2px solid var(--primary)', fontSize: '0.8rem', position: 'relative', zIndex: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <strong>Notifications ({partnerNotifList.length})</strong>
                  <button className="btn btn-secondary" style={{ fontSize: '0.65rem', padding: '0.2rem 0.4rem' }} onClick={() => handleMarkNotificationsRead([], true)}>
                    Mark all as read
                  </button>
                </div>
                <div style={{ maxHeight: '200px', overflowY: 'auto' }}>
                  {partnerNotifList.map(n => (
                    <div 
                      key={n.id} 
                      onClick={() => handleNotificationClick(n)}
                      style={{ padding: '0.4rem', borderBottom: '1px dashed var(--border-color)', cursor: 'pointer', background: n.is_read ? 'transparent' : 'var(--primary-glow)' }}
                    >
                      <div style={{ fontWeight: 'bold', fontSize: '0.75rem' }}>{n.title} {!n.is_read && <span style={{ color: 'var(--danger-text)' }}>●</span>}</div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                        {n.body}
                        {(n.customer_phone || n.phone) && (
                          <div style={{ marginTop: '0.25rem' }}>
                            <a href={`tel:${n.customer_phone || n.phone}`} className="btn btn-secondary" style={{ fontSize: '0.6rem', padding: '0.15rem 0.4rem', textDecoration: 'none' }} onClick={e => e.stopPropagation()}>
                              📞 Call
                            </a>
                          </div>
                        )}
                      </div>
                      <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)', textAlign: 'right' }}>{new Date(n.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                    </div>
                  ))}
                  {partnerNotifList.length === 0 && <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'center', padding: '0.5rem' }}>No notifications.</div>}
                </div>
              </div>
            )}

            {/* Main Content Area */}
            <div style={{ flex: 1, padding: '1rem', overflowY: 'auto' }}>
              
              {/* TAB 1: DASHBOARD */}
              {partnerAppTab === 'dashboard' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h4 style={{ margin: 0, fontSize: '0.9rem' }}>{t('Dashboard Overview', 'डैशबोर्ड अवलोकन', 'ড্যাশবোর্ড ওভারভিউ')}</h4>
                    <button className="btn btn-secondary" style={{ fontSize: '0.7rem', padding: '0.2rem 0.5rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }} onClick={() => fetchPartnerDashboard()}>
                      <RefreshCw size={12} /> {t('Refresh', 'रिफ्रेश', 'রিফ্রেশ')}
                    </button>
                  </div>

                  {/* Hero Card: Waiting Redemptions */}
                  <button 
                    type="button"
                    onClick={() => { setPartnerAppTab('queue'); setPartnerQueueSubTab('to_fulfill'); }}
                    style={{ width: '100%', font: 'inherit', background: 'var(--primary-glow)', border: '1px solid var(--primary)', borderRadius: '8px', padding: '1.25rem', textAlign: 'center', cursor: 'pointer', color: 'var(--text-main)' }}
                  >
                    <div style={{ fontSize: '2.2rem', fontWeight: 'bold', color: 'var(--primary)' }}>
                      {partnerQueueList.length}
                    </div>
                    <div style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-main)', marginTop: '0.25rem' }}>
                      {t('redemptions waiting for activation', 'सक्रियकरण के लिए लंबित रिडीम', 'সক্রিয়করণের অপেক্ষায় থাকা রিডিম')}
                    </div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                      {t('Redemptions approved by Beniffy ready for service setup', 'बेनिफ़ी द्वारा अनुमोदित रिडीम सेवा सेटअप के लिए तैयार हैं', 'বেনিফি দ্বারা অনুমোদিত রিডিম সেবা সেটআপের জন্য প্রস্তুত')}
                    </div>
                  </button>

                  {/* Empty State Banner if 0 waiting */}
                  {partnerQueueList.length === 0 && (
                    <div style={{ background: 'var(--success-glow)', border: '1px solid var(--success)', padding: '0.75rem', borderRadius: '6px', textAlign: 'center', fontSize: '0.8rem', color: 'var(--success-text)' }}>
                      {t("Nothing waiting. You're up to date.", "कुछ भी लंबित नहीं है। आप अपडेट हैं।", "কোনো কিছু অপেক্ষায় নেই। আপনি আপ-টু-ডেট।")}
                    </div>
                  )}

                  {/* Month Summary Row */}
                  <div>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 'bold' }}>
                      {t('This Month', 'इस महीने', 'এই মাসে')}
                    </span>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.5rem', marginTop: '0.35rem' }}>
                      <div style={{ background: 'var(--surface-overlay)', padding: '0.6rem', borderRadius: '6px', border: '1px solid var(--border-color)', textAlign: 'center' }}>
                        <div style={{ fontSize: '1.1rem', fontWeight: 'bold', color: 'var(--success-text)' }}>{partnerDashData?.month?.fulfilled_count || 0}</div>
                        <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>{t('Fulfilled this month', 'इस महीने पूरे किए गए', 'এই মাসে সম্পন্ন')}</div>
                      </div>
                      <div style={{ background: 'var(--surface-overlay)', padding: '0.6rem', borderRadius: '6px', border: '1px solid var(--border-color)', textAlign: 'center' }}>
                        <div style={{ fontSize: '1.1rem', fontWeight: 'bold', color: 'var(--primary)' }}>₹{partnerDashData?.month?.face_value_total_rupees || 0}</div>
                        <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>{t('Total face value', 'कुल अंकित मूल्य', 'মোট মূল্য')}</div>
                      </div>
                      <div style={{ background: 'var(--surface-overlay)', padding: '0.6rem', borderRadius: '6px', border: '1px solid var(--border-color)', textAlign: 'center' }}>
                        <div style={{ fontSize: '1.1rem', fontWeight: 'bold', color: 'var(--accent)' }}>₹{partnerDashData?.month?.expected_payout_rupees || 0}</div>
                        <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>{t("You'll receive", "आप पाएंगे", "আপনি পাবেন")}</div>
                      </div>
                    </div>
                  </div>

                  {/* Open Disputes */}
                  {(partnerDashData?.disputes?.open_count || 0) > 0 && (
                    <div 
                      onClick={() => { setPartnerAppTab('queue'); setPartnerQueueSubTab('disputes'); }}
                      style={{ background: 'var(--danger-bg)', border: '1px solid rgba(239,68,68,0.3)', padding: '0.75rem', borderRadius: '6px', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                    >
                      <div>
                        <div style={{ fontWeight: 'bold', fontSize: '0.85rem', color: 'var(--danger-text)' }}>{t('Open Disputes', 'खुले विवाद', 'খোলা বিরোধ')}</div>
                        <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{t('Redemptions waiting on admin resolution', 'एडमिन समाधान की प्रतीक्षा में रिडीम', 'অ্যাডমিন সমাধানের অপেক্ষায় থাকা রিডিম')}</div>
                      </div>
                      <div style={{ fontSize: '1.3rem', fontWeight: 'bold', color: 'var(--danger-text)' }}>{partnerDashData?.disputes?.open_count || 0}</div>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 2: QUEUE */}
              {partnerAppTab === 'queue' && (
                <div>
                  <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
                    <button className={`btn ${partnerQueueSubTab === 'to_fulfill' ? 'btn-primary' : 'btn-secondary'}`} style={{ flex: 1, fontSize: '0.75rem' }} onClick={() => setPartnerQueueSubTab('to_fulfill')}>
                      {t('To Activate', 'सक्रिय करने के लिए', 'সক্রিয় করতে হবে')} ({partnerQueueList.length})
                    </button>
                    <button className={`btn ${partnerQueueSubTab === 'disputes' ? 'btn-primary' : 'btn-secondary'}`} style={{ flex: 1, fontSize: '0.75rem' }} onClick={() => setPartnerQueueSubTab('disputes')}>
                      {t('Disputes', 'विवाद', 'বিরোধ')} ({partnerDisputesList.length})
                    </button>
                  </div>

                  {partnerQueueSubTab === 'to_fulfill' ? (
                    <div>
                      <div style={{ overflowX: 'auto' }}>
<table style={{ width: '100%', fontSize: '0.75rem', borderCollapse: 'collapse' }}>
                        <thead>
                          <tr style={{ borderBottom: '1px solid var(--border-color)', textAlign: 'left', color: 'var(--text-muted)' }}>
                            <th style={{ padding: '0.4rem' }}>{t('Customer', 'ग्राहक', 'গ্রাহক')}</th>
                            <th style={{ padding: '0.4rem' }}>{t('Package', 'पैकेज', 'প্যাকেজ')}</th>
                            <th style={{ padding: '0.4rem' }}>{t('Face Value', 'अंकित मूल्य', 'মূল্য')}</th>
                            <th style={{ padding: '0.4rem' }}>{t('Actions', 'कार्रवाई', 'ব্যবস্থা')}</th>
                          </tr>
                        </thead>
                        <tbody>
                          {partnerQueueList.map(row => (
                            <tr key={row.id} style={{ borderBottom: '1px dashed var(--border-color)' }}>
                              <td style={{ padding: '0.4rem' }}>
                                <div style={{ fontWeight: 'bold' }}>{row.customer_name}</div>
                                <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>{row.customer_phone}</div>
                                <a href={`tel:${row.customer_phone}`} className="btn btn-secondary" style={{ padding: '0.15rem 0.4rem', fontSize: '0.6rem', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }} onClick={e => e.stopPropagation()}>
                                  <Phone size={10} /> {t('Call customer', 'ग्राहक को कॉल करें', 'গ্রাহককে কল করুন')}
                                </a>
                              </td>
                              <td style={{ padding: '0.4rem' }}>
                                <div style={{ fontWeight: 'bold' }}>{row.package_name}</div>
                                <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>{new Date(row.created_at || Date.now()).toLocaleDateString()}</div>
                              </td>
                              <td style={{ padding: '0.4rem', fontWeight: 'bold' }}>₹{row.face_value_rupees}</td>
                              <td style={{ padding: '0.4rem' }}>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                                  <button className="btn btn-primary" style={{ padding: '0.2rem 0.4rem', fontSize: '0.65rem' }} onClick={() => { setSelectedFulfillItem(row); setShowFulfillModal(true); }}>
                                    {t('Mark as activated', 'सक्रिय चिह्नित करें', 'সক্রিয় হিসাবে চিহ্নিত করুন')}
                                  </button>
                                  <button className="btn btn-warning" style={{ padding: '0.2rem 0.4rem', fontSize: '0.65rem' }} onClick={() => { setSelectedDisputeItem(row); setShowDisputeModal(true); }}>
                                    {t('Report a problem', 'समस्या की रिपोर्ट करें', 'সমস্যার রিপোর্ট করুন')}
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                          {partnerQueueList.length === 0 && (
                            <tr><td colSpan="4" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '1.5rem' }}>
                              {t("No redemptions waiting. New ones appear here when Beniffy approves them.", "कोई रिडीम लंबित नहीं है। बेनिफ़ी के अनुमोदन पर नए यहां दिखाई देंगे।", "কোনো রিডিম অপেক্ষায় নেই। বেনিফি অনুমোদন করলে নতুনগুলো এখানে দেখাবে।")}
                            </td></tr>
                          )}
                        </tbody>
                      </table>
</div>
                    </div>
                  ) : (
                    <div>
                      <div style={{ background: 'var(--surface-overlay)', padding: '0.5rem 0.75rem', borderRadius: '4px', fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
                        <em>{t('Waiting on admin to resolve dispute', 'विवाद समाधान के लिए एडमिन की प्रतीक्षा में', 'বিরোধ সমাধানের জন্য অ্যাডমিনের অপেক্ষায়')}</em>
                      </div>
                      <div style={{ overflowX: 'auto' }}>
<table style={{ width: '100%', fontSize: '0.75rem', borderCollapse: 'collapse' }}>
                        <thead>
                          <tr style={{ borderBottom: '1px solid var(--border-color)', textAlign: 'left', color: 'var(--text-muted)' }}>
                            <th style={{ padding: '0.4rem' }}>{t('Customer', 'ग्राहक', 'গ্রাহক')}</th>
                            <th style={{ padding: '0.4rem' }}>{t('Package', 'पैकेज', 'প্যাকেজ')}</th>
                            <th style={{ padding: '0.4rem' }}>{t('Reason', 'कारण', 'কারণ')}</th>
                            <th style={{ padding: '0.4rem' }}>{t('Status', 'स्थिति', 'স্ট্যাটাস')}</th>
                          </tr>
                        </thead>
                        <tbody>
                          {partnerDisputesList.map(row => (
                            <tr key={row.id} style={{ borderBottom: '1px dashed var(--border-color)' }}>
                              <td style={{ padding: '0.4rem' }}>{row.customer_name}</td>
                              <td style={{ padding: '0.4rem' }}>{row.package_name}</td>
                              <td style={{ padding: '0.4rem', fontSize: '0.65rem' }}>{row.disputed_reason}</td>
                              <td style={{ padding: '0.4rem' }}><span className="badge badge-warning">{t('Disputed', 'विवादित', 'বিতর্কিত')}</span></td>
                            </tr>
                          ))}
                          {partnerDisputesList.length === 0 && (
                            <tr><td colSpan="4" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '1.5rem' }}>
                              {t('No open disputes.', 'कोई खुला विवाद नहीं है।', 'কোনো খোলা বিরোধ নেই।')}
                            </td></tr>
                          )}
                        </tbody>
                      </table>
</div>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 3: PACKAGES */}
              {partnerAppTab === 'packages' && (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                    <h4 style={{ margin: 0, fontSize: '0.9rem' }}>{t('My Packages', 'मेरे पैकेज', 'আমার প্যাকেজ')}</h4>
                    <button className="btn btn-primary" style={{ fontSize: '0.7rem', padding: '0.3rem 0.6rem' }} onClick={openAddPackageModal}>
                      + {t('Add Package', 'पैकेज जोड़ें', 'প্যাকেজ যোগ করুন')}
                    </button>
                  </div>
                  <div style={{ overflowX: 'auto' }}>
<table style={{ width: '100%', fontSize: '0.75rem', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid var(--border-color)', textAlign: 'left', color: 'var(--text-muted)' }}>
                        <th style={{ padding: '0.4rem' }}>{t('Name', 'नाम', 'নাম')}</th>
                        <th style={{ padding: '0.4rem' }}>{t('Type', 'प्रकार', 'ধরন')}</th>
                        <th style={{ padding: '0.4rem' }}>{t('Duration', 'अवधि', 'সময়কাল')}</th>
                        <th style={{ padding: '0.4rem' }}>{t('Value', 'मूल्य', 'মূল্য')}</th>
                        <th style={{ padding: '0.4rem' }}>{t('Points', 'अंक', 'পয়েন্ট')}</th>
                        <th style={{ padding: '0.4rem' }}>{t('Status', 'स्थिति', 'স্ট্যাটাস')}</th>
                        <th style={{ padding: '0.4rem' }}>{t('Actions', 'कार्रवाई', 'ব্যবস্থা')}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {partnerPackagesList.map(pkg => (
                        <tr key={pkg.id} style={{ borderBottom: '1px dashed var(--border-color)' }}>
                          <td style={{ padding: '0.4rem', fontWeight: 'bold' }}>{pkg.name}</td>
                          <td style={{ padding: '0.4rem' }}><span className="badge badge-secondary">{getServiceTypeLabel(pkg.service_type)}</span></td>
                          <td style={{ padding: '0.4rem' }}>{pkg.duration_days ? `${pkg.duration_days} ${t('days','दिन','দিন')}` : t('One-time','एक बार','একবার')}</td>
                          <td style={{ padding: '0.4rem' }}>₹{pkg.face_value_rupees}</td>
                          <td style={{ padding: '0.4rem' }}>{pkg.point_cost} {plural(pkg.point_cost, 'pt', 'pts')}</td>
                          <td style={{ padding: '0.4rem' }}>
                            <span className={`badge ${pkg.is_active ? 'badge-success' : 'badge-danger'}`}>
                              {pkg.is_active ? t('Live', 'लाइव', 'লাইভ') : t('Inactive', 'निष्क्रिय', 'নিষ্ক্রিয়')}
                            </span>
                          </td>
                          <td style={{ padding: '0.4rem' }}>
                            <div style={{ display: 'flex', gap: '0.25rem', flexWrap: 'wrap' }}>
                              <button className="btn btn-secondary" style={{ padding: '0.15rem 0.35rem', fontSize: '0.65rem' }} onClick={() => openEditPackageModal(pkg)}>
                                {t('Edit', 'संपादित करें', 'সম্পাদনা')}
                              </button>
                              <button className="btn btn-secondary" style={{ padding: '0.15rem 0.35rem', fontSize: '0.65rem' }} onClick={() => handleTogglePackageActive(pkg)}>
                                {pkg.is_active ? t('Deactivate', 'निष्क्रिय करें', 'নিষ্ক্রিয় করুন') : t('Reactivate', 'पुनः सक्रिय करें', 'পুনরায় সক্রিয় করুন')}
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                      {partnerPackagesList.length === 0 && (
                        <tr><td colSpan="7" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '1.5rem' }}>
                          <p style={{ margin: '0 0 0.75rem 0' }}>
                            {t("You haven't added any packages yet. Customers can only redeem what you list here.", "आपने अभी तक कोई पैकेज नहीं जोड़ा है। ग्राहक केवल वही रिडीम कर सकते हैं जो आप सूचीबद्ध करते हैं।", "আপনি এখনো কোনো প্যাকেজ যোগ করেননি। গ্রাহকরা কেবল আপনার তালিকাবদ্ধ অফারই রিডিম করতে পারবে।")}
                          </p>
                          <button className="btn btn-primary" style={{ fontSize: '0.75rem' }} onClick={openAddPackageModal}>
                            + {t('Add Package', 'पैकेज जोड़ें', 'প্যাকেজ যোগ করুন')}
                          </button>
                        </td></tr>
                      )}
                    </tbody>
                  </table>
</div>
                </div>
              )}

              {/* TAB 4: REGIONS */}
              {partnerAppTab === 'regions' && (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                    <h4 style={{ margin: 0, fontSize: '0.9rem' }}>{t('Service Regions', 'सेवा क्षेत्र', 'সেবা এলাকা')}</h4>
                    <button className="btn btn-primary" style={{ fontSize: '0.7rem', padding: '0.3rem 0.6rem' }} onClick={() => { setNewRegionServiceTypes(partnerData?.service_types || []); setShowAddRegionModal(true); }}>
                      + {t('Add Region', 'क्षेत्र जोड़ें', 'এলাকা যোগ করুন')}
                    </button>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {groupedPartnerRegions.map(group => {
                      const total = group.services.length;
                      const live = group.services.filter(s => s.is_active).length;
                      const isAutoOpen = groupedPartnerRegions.length <= 3;
                      const isOpen = regionCardOpenState[group.region_id] !== undefined ? regionCardOpenState[group.region_id] : isAutoOpen;
                      
                      return (
                        <div key={group.region_id} style={{ background: 'var(--bg-surface-elevated)', border: '1px solid var(--border-color)', borderRadius: '8px', overflow: 'hidden' }}>
                          <div 
                            onClick={() => toggleRegionCard(group.region_id)}
                            style={{ padding: '0.75rem 1rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: isOpen ? '1px solid var(--border-color)' : 'none' }}
                          >
                            <div style={{ flex: 1, minWidth: 0 }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                                <div style={{ fontWeight: 'bold', fontSize: '0.9rem' }}>{group.region_name}</div>
                                <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>{group.region_code}</div>
                              </div>
                              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: '0.4rem' }}>
                                {t(`${live} of ${total} live`, `${total} में से ${live} चालू`, `${total} টির মধ্যে ${live} টি লাইভ`)}
                              </div>
                              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                                {group.services.map(s => (
                                  <span key={s.id} className={`badge ${s.is_active ? 'badge-success' : ''}`} style={s.is_active ? {} : { background: 'var(--surface-overlay)', color: 'var(--text-muted)' }}>
                                    {getServiceTypeLabel(s.service_type)}
                                  </span>
                                ))}
                              </div>
                            </div>
                            <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', paddingLeft: '0.5rem' }}>
                              {isOpen ? '▼' : '▶'}
                            </div>
                          </div>
                          
                          {isOpen && (
                            <div style={{ padding: '0 1rem' }}>
                              {group.services.map((r, i) => (
                                <div key={r.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem 0', borderBottom: i < group.services.length - 1 ? '1px dashed var(--border-color)' : 'none' }}>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                    <span className="badge badge-secondary" style={{ fontSize: '0.7rem', background: 'var(--surface-overlay)', color: 'var(--text-muted)' }}>{getServiceTypeLabel(r.service_type)}</span>
                                    <span className={`badge ${r.is_active ? 'badge-success' : 'badge-danger'}`} style={{ fontSize: '0.65rem' }}>
                                      {r.is_active ? t('Live', 'लाइव', 'লাইভ') : t('Inactive', 'निष्क्रिय', 'নিষ্ক্রিয়')}
                                    </span>
                                  </div>
                                  <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                                    {r.is_active ? (
                                      <button className="btn btn-secondary" style={{ padding: '0.2rem 0.4rem', fontSize: '0.65rem' }} onClick={(e) => { e.stopPropagation(); handleDeactivateRegion(r, false); }}>
                                        {t('Deactivate', 'निष्क्रिय करें', 'নিষ্ক্রিয় করুন')}
                                      </button>
                                    ) : (
                                      <button className="btn btn-secondary" style={{ padding: '0.2rem 0.4rem', fontSize: '0.65rem' }} onClick={(e) => { e.stopPropagation(); handleReactivateRegion(r); }}>
                                        {t('Reactivate', 'पुनः सक्रिय करें', 'পুনরায় সক্রিয় করুন')}
                                      </button>
                                    )}
                                    <button className="btn btn-danger" style={{ padding: '0.2rem 0.4rem', fontSize: '0.65rem' }} onClick={(e) => { e.stopPropagation(); handleDeleteRegion(r); }}>
                                      {t('Delete', 'हटाएं', 'মুছুন')}
                                    </button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                    {groupedPartnerRegions.length === 0 && (
                      <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem 1rem', border: '1px dashed var(--border-color)', borderRadius: '8px' }}>
                        {t("No service regions added yet. Add regions to allow local subscribers to see your packages.", "अभी तक कोई सेवा क्षेत्र नहीं जोड़ा गया है। स्थानीय ग्राहकों को आपके पैकेज देखने की अनुमति देने के लिए क्षेत्र जोड़ें।", "কোনো সেবা এলাকা যোগ করা হয়নি। গ্রাহকদের আপনার প্যাকেজ দেখাতে এলাকা যোগ করুন।")}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 5: FEEDBACK */}
              {partnerAppTab === 'feedback' && (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                    <h4 style={{ margin: 0, fontSize: '0.9rem' }}>{t('Feedback & Issues', 'प्रतिक्रिया और मुद्दे', 'ফিডব্যাক ও সমস্যা')}</h4>
                    <button className="btn btn-primary" style={{ fontSize: '0.7rem', padding: '0.3rem 0.6rem' }} onClick={() => setShowNewFeedbackModal(true)}>
                      + {t('New Feedback', 'नई प्रतिक्रिया', 'নতুন ফিডব্যাক')}
                    </button>
                  </div>
                  <div style={{ overflowX: 'auto' }}>
<table style={{ width: '100%', fontSize: '0.75rem', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid var(--border-color)', textAlign: 'left', color: 'var(--text-muted)' }}>
                        <th style={{ padding: '0.4rem' }}>{t('Date', 'दिनांक', 'তারিখ')}</th>
                        <th style={{ padding: '0.4rem' }}>{t('Category', 'श्रेणी', 'শ্রেণী')}</th>
                        <th style={{ padding: '0.4rem' }}>{t('Subject', 'विषय', 'বিষয়')}</th>
                        <th style={{ padding: '0.4rem' }}>{t('Status', 'स्थिति', 'স্ট্যাটাস')}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {partnerFeedbackList.map(fb => (
                        <tr key={fb.id} style={{ borderBottom: '1px dashed var(--border-color)', cursor: 'pointer' }} onClick={() => { setSelectedFeedbackDetail(fb); setShowFeedbackDetailModal(true); }}>
                          <td style={{ padding: '0.4rem', fontSize: '0.65rem' }}>{new Date(fb.created_at).toLocaleDateString()}</td>
                          <td style={{ padding: '0.4rem' }}><span className="badge badge-secondary">{fb.category}</span></td>
                          <td style={{ padding: '0.4rem', fontWeight: 'bold' }}>{fb.subject}</td>
                          <td style={{ padding: '0.4rem' }}>
                            <span className={`badge ${fb.status === 'RESOLVED' ? 'badge-success' : 'badge-warning'}`}>
                              {fb.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                      {partnerFeedbackList.length === 0 && (
                        <tr><td colSpan="4" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '1.5rem' }}>
                          {t("No feedback or issues reported yet.", "अभी तक कोई प्रतिक्रिया या समस्या दर्ज नहीं की गई है।", "কোনো ফিডব্যাক বা সমস্যা এখনো রিপোর্ট করা হয়নি।")}
                        </td></tr>
                      )}
                    </tbody>
                  </table>
</div>
                </div>
              )}

              {/* TAB 6: PROFILE */}
              {partnerAppTab === 'profile' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', paddingBottom: '6rem' }}>
                  <h4 style={{ margin: 0, fontSize: '0.9rem' }}>{t('Partner Profile', 'साझेदार प्रोफ़ाइल', 'পার্টনার প্রোফাইল')}</h4>

                  <div style={{ background: 'var(--surface-overlay)', padding: '0.75rem', borderRadius: '6px', border: '1px solid var(--border-color)', fontSize: '0.75rem' }}>
                    <div><strong>{t('Legal Name', 'कानूनी नाम', 'আইনি নাম')}:</strong> {partnerData?.legal_name || '-'}</div>
                    <div><strong>{t('GST Number', 'जीएसटी नंबर', 'জিএসটি নম্বর')}:</strong> {partnerData?.gst_number || 'N/A'}</div>
                    <div><strong>{t('Services Offered', 'पेश की जाने वाली सेवाएं', 'প্রদত্ত সেবা সমূহ')}:</strong> {(partnerData?.service_types || []).join(', ')}</div>
                  </div>

                  {!partnerData && (
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', textAlign: 'center', padding: '1rem' }}>
                      {t("No additional profile details saved yet.", "अभी तक कोई अतिरिक्त प्रोफ़ाइल विवरण सहेजा नहीं गया है।", "কোনো অতিরিক্ত প্রোফাইল বিবরণ এখনো সংরক্ষিত হয়নি।")}
                    </div>
                  )}

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    <div className="input-group">
                      <label className="input-label">{t('Display Name', 'प्रदर्शन नाम', 'প্রদর্শিত নাম')}</label>
                      <input type="text" className="text-input" value={pProfDisplayName} onChange={e => setPProfDisplayName(e.target.value)} />
                    </div>
                    <div className="input-group">
                      <label className="input-label">{t('Contact Phone', 'संपर्क फोन', 'যোগাযোগ ফোন')}</label>
                      <PhoneInput className="text-input" value={pProfContactPhone} onChange={e => setPProfContactPhone(e.target.value)} />
                      {pProfContactPhone !== initialContactPhone && (
                        <div style={{ marginTop: '0.35rem', fontSize: '0.7rem' }}>
                          <label style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                            <input type="checkbox" checked={confirmPhoneChangeCheck} onChange={e => setConfirmPhoneChangeCheck(e.target.checked)} />
                            {t('Yes, I want to change my login phone number', 'हां, मैं अपना लॉगिन फोन नंबर बदलना चाहता हूं', 'হ্যাঁ, আমি আমার লগইন ফোন নম্বর পরিবর্তন করতে চাই')}
                          </label>
                        </div>
                      )}
                    </div>
                    <div className="input-group">
                      <label className="input-label">Contact Email</label>
                      <input type="email" className="text-input" value={pProfContactEmail} onChange={e => setPProfContactEmail(e.target.value)} />
                    </div>
                    <div className="input-group">
                      <label className="input-label">Operating Address</label>
                      <input type="text" className="text-input" value={pProfAddress} onChange={e => setPProfAddress(e.target.value)} />
                    </div>

                    <h5 style={{ margin: '1rem 0 0.5rem 0', fontSize: '0.85rem' }}>{t('Payout Details', 'पेआउट विवरण', 'পেআউট বিবরণ')}</h5>
                    <div className="input-group">
                      <label className="input-label">{t('UPI ID', 'यूपीआई आईडी', 'ইউপিআই আইডি')}</label>
                      <input type="text" className="text-input" placeholder="name@bank" maxLength={50} value={pProfPayoutUpiId} onChange={e => setPProfPayoutUpiId(e.target.value.toLowerCase().replace(/[^a-z0-9.\-_@]/g, ''))} />
                    </div>
                    <div className="input-group">
                      <label className="input-label">{t('Bank Account Number', 'बैंक खाता संख्या', 'ব্যাংক অ্যাকাউন্ট নম্বর')}</label>
                      <input type="text" className="text-input" value={pProfPayoutBankAccount} onChange={e => setPProfPayoutBankAccount(e.target.value.replace(/\D/g, '').slice(0, 18))} maxLength={18} inputMode="numeric" />
                    </div>
                    <div className="input-group">
                      <label className="input-label">{t('IFSC Code', 'आईएफएससी कोड', 'আইএফএসসি কোড')}</label>
                      <input type="text" className="text-input" maxLength={11} value={pProfPayoutBankIfsc} onChange={e => setPProfPayoutBankIfsc(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 11))} />
                    </div>
                    <div className="input-group">
                      <label className="input-label">{t('Account Holder Name', 'खाता धारक का नाम', 'অ্যাকাউন্ট হোল্ডারের নাম')}</label>
                      <input type="text" className="text-input" value={pProfPayoutAccountName} onChange={e => setPProfPayoutAccountName(e.target.value)} />
                    </div>

                    <button className="btn btn-primary" onClick={handleSavePartnerProfile}>
                      Save Profile Changes
                    </button>
                  </div>

                  {/* Counts Panel */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.5rem', background: 'var(--surface-overlay)', padding: '0.75rem', borderRadius: '6px', border: '1px dashed var(--border-color)', textAlign: 'center' }}>
                    <div>
                      <div style={{ fontSize: '1rem', fontWeight: 'bold' }}>{pProfCounts?.bound_customers || 0}</div>
                      <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Bound Customers</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '1rem', fontWeight: 'bold' }}>{pProfCounts?.redemptions_all_time || 0}</div>
                      <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>All-Time Redemptions</div>
                    </div>
                    <div>
                      <div style={{ fontSize: '1rem', fontWeight: 'bold', color: 'var(--warning-text)' }}>{pProfCounts?.disputes_open || 0}</div>
                      <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Open Disputes</div>
                    </div>
                  </div>

                  {/* Change Password Section */}
                  <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
                    {!showChangePasswordForm ? (
                      <button className="btn btn-secondary" style={{ fontSize: '0.75rem' }} onClick={() => setShowChangePasswordForm(true)}>
                        Change Password
                      </button>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', background: 'var(--surface-overlay)', padding: '0.75rem', borderRadius: '6px' }}>
                        <h5 style={{ margin: 0 }}>Change Password</h5>
                        <div className="input-group">
                          <label className="input-label">Current Password</label>
                          <input type="password" className="text-input" value={pProfCurrentPass} onChange={e => setPProfCurrentPass(e.target.value)} />
                        </div>
                        <div className="input-group">
                          <label className="input-label">New Password</label>
                          <input type="password" className="text-input" value={pProfNewPass} onChange={e => setPProfNewPass(e.target.value)} />
                        </div>
                        <div className="input-group">
                          <label className="input-label">Confirm New Password</label>
                          <input type="password" className="text-input" value={pProfConfirmNewPass} onChange={e => setPProfConfirmNewPass(e.target.value)} />
                        </div>
                        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                          <button className="btn btn-primary" style={{ flex: 1 }} onClick={handleChangePartnerPassword}>Set Password</button>
                          <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setShowChangePasswordForm(false)}>Cancel</button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Appearance Settings */}
                  <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1rem', marginTop: '1rem' }}>
                    <h5 style={{ margin: 0, marginBottom: '0.75rem', color: 'var(--text-main)' }}>{t('Appearance', 'दिखावट', 'চেহারা')}</h5>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{t('Theme', 'थीम', 'থিম')}</span>
                                            <div style={{ display: 'flex', gap: '0' }}>
                        <button
                          type="button"
                          aria-pressed={themes.partner === 'system' || !themes.partner}
                          onClick={(e) => themes.partner !== 'system' && togglePhoneTheme('partner', 'system', e)}
                          style={{
                            padding: '0.3rem 0.6rem', fontSize: '0.7rem',
                            border: '1px solid var(--border-color)',
                            background: themes.partner === 'system' || !themes.partner ? 'var(--primary)' : 'var(--bg-surface)',
                            color: themes.partner === 'system' || !themes.partner ? 'var(--on-primary)' : 'var(--text-main)',
                            borderRadius: '8px 0 0 8px',
                            cursor: 'pointer'
                          }}
                        >
                          {t('System', 'सिस्टम', 'সিস্টেম')}
                        </button>
                        <button
                          type="button"
                          aria-pressed={themes.partner === 'light'}
                          onClick={(e) => themes.partner !== 'light' && togglePhoneTheme('partner', 'light', e)}
                          style={{
                            padding: '0.3rem 0.6rem', fontSize: '0.7rem',
                            border: '1px solid var(--border-color)',
                            borderLeft: 'none',
                            background: themes.partner === 'light' ? 'var(--primary)' : 'var(--bg-surface)',
                            color: themes.partner === 'light' ? 'var(--on-primary)' : 'var(--text-main)',
                            borderRadius: '0',
                            cursor: 'pointer'
                          }}
                        >
                          {t('Light', 'रोशनी', 'হালকা')}
                        </button>
                        <button
                          type="button"
                          aria-pressed={themes.partner === 'dark'}
                          onClick={(e) => themes.partner !== 'dark' && togglePhoneTheme('partner', 'dark', e)}
                          style={{
                            padding: '0.3rem 0.6rem', fontSize: '0.7rem',
                            border: '1px solid var(--border-color)',
                            borderLeft: 'none',
                            background: themes.partner === 'dark' ? 'var(--primary)' : 'var(--bg-surface)',
                            color: themes.partner === 'dark' ? 'var(--on-primary)' : 'var(--text-main)',
                            borderRadius: '0 8px 8px 0',
                            cursor: 'pointer'
                          }}
                        >
                          {t('Dark', 'अंधेरा', 'অন্ধকার')}
                        </button>
                      </div>
                    </div>
                  </div>

                </div>
              )}
            </div>

            {/* Bottom Nav Bar (6 Tabs) */}
            <div className="phone-footer phone-bottom-nav" style={{ background: 'var(--bg-surface-elevated)', borderTop: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-around', padding: '0.5rem 0' }}>
              <button className={`phone-nav-btn ${partnerAppTab === 'dashboard' ? 'active' : ''}`} onClick={() => handlePartnerTabClick('dashboard', fetchPartnerDashboard)}>
                <BarChart2 size={16} />
                <span style={{ fontSize: '0.65rem' }}>Dashboard</span>
              </button>
              <button className={`phone-nav-btn ${partnerAppTab === 'queue' ? 'active' : ''}`} onClick={() => handlePartnerTabClick('queue', fetchPartnerQueue)}>
                <Clock size={16} />
                <span style={{ fontSize: '0.65rem' }}>Queue</span>
              </button>
              <button className={`phone-nav-btn ${partnerAppTab === 'packages' ? 'active' : ''}`} onClick={() => handlePartnerTabClick('packages', fetchPartnerPackages)}>
                <Package size={16} />
                <span style={{ fontSize: '0.65rem' }}>Packages</span>
              </button>
              <button className={`phone-nav-btn ${partnerAppTab === 'regions' ? 'active' : ''}`} onClick={() => handlePartnerTabClick('regions', fetchPartnerRegions)}>
                <MapPin size={16} />
                <span style={{ fontSize: '0.65rem' }}>Regions</span>
              </button>
              <button className={`phone-nav-btn ${partnerAppTab === 'feedback' ? 'active' : ''}`} onClick={() => handlePartnerTabClick('feedback', fetchPartnerFeedback)}>
                <MessageSquare size={16} />
                <span style={{ fontSize: '0.65rem' }}>Feedback</span>
              </button>
              <button className={`phone-nav-btn ${partnerAppTab === 'profile' ? 'active' : ''}`} onClick={() => handlePartnerTabClick('profile', fetchPartnerProfile)}>
                <User size={16} />
                <span style={{ fontSize: '0.65rem' }}>Profile</span>
              </button>
            </div>

          </div>

          {/* Unsaved changes bar */}
          <UnsavedChangesBar
            isDirty={partnerAppTab === 'profile' && isPartnerDirty}
            saving={savingPartnerProfile}
            onSave={handleSavePartnerProfile}
            onDiscard={handleDiscardPartnerProfile}
            t={t}
          />

          {/* Leave Guard Modal */}
          <LeaveGuardModal
            show={partnerLeaveGuard.showModal}
            onAction={partnerLeaveGuard.handleAction}
            saving={savingPartnerProfile}
            t={t}
          />
        </div>

        {/* FULFILL MODAL */}
        {showFulfillModal && selectedFulfillItem && (
          <ModalLayer>
          <div className="modal-overlay">
            <div className="modal-content" style={{ maxWidth: '400px' }}>
              <PanelErrorBoundary t={t}>
              <h4>{t('Confirm Activation', 'सक्रियकरण की पुष्टि करें', 'সক্রিয়করণ নিশ্চিত করুন')}</h4>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                {t('Confirm you\'ve activated the package for customer', 'पुष्टि करें कि आपने पैकेज सक्रिय कर दिया है', 'প্যাকেজ সক্রিয় নিশ্চিত করুন')} <strong>{selectedFulfillItem.package_name}</strong> {t('for', 'के लिए', 'জন্য')} <strong>{selectedFulfillItem.customer_name}</strong> ({selectedFulfillItem.customer_phone})?
              </p>
              <div className="input-group">
                <label className="input-label">{t('Optional Partner Notes', 'वैकल्पिक पार्टनर नोट्स', 'ঐচ্ছিক পার্টনার নোট')}</label>
                <textarea className="text-input" placeholder="e.g. Account activated for July" value={fulfillNotes} onChange={e => setFulfillNotes(e.target.value)} />
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                <button className="btn btn-primary" style={{ flex: 1 }} onClick={handleFulfillRedemption}>
                  {t('Mark as activated', 'सक्रिय चिह्नित करें', 'সক্রিয় হিসাবে চিহ্নিত করুন')}
                </button>
                <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setShowFulfillModal(false)}>
                  {t('Cancel', 'रद्द करें', 'বাতিল')}
                </button>
              </div>
              </PanelErrorBoundary>
            </div>
          </div>
          </ModalLayer>
        )}

        {/* DISPUTE MODAL */}
        {showDisputeModal && selectedDisputeItem && (
          <ModalLayer>
          <div className="modal-overlay">
            <div className="modal-content" style={{ maxWidth: '400px' }}>
              <PanelErrorBoundary t={t}>
              <h4>{t('Report a problem', 'समस्या की रिपोर्ट करें', 'সমস্যার রিপোর্ট করুন')}</h4>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                {t('Reporting problem for redemption by', 'के द्वारा रिडीम की गई समस्या की रिपोर्ट कर रहे हैं', 'দ্বারা রিডিম করা সমস্যার রিপোর্ট করছেন')} <strong>{selectedDisputeItem.customer_name}</strong>. {t('Provide a reason for admin review (min 10 chars):', 'एडमिन समीक्षा के लिए कारण बताएं (न्यूनतम 10 अक्षर):', 'অ্যাডমিন পর্যালোচনার জন্য কারণ দিন (কমপক্ষে ১০ টি অক্ষর):')}
              </p>
              <div className="input-group">
                <label className="input-label">{t('Dispute Reason *', 'विवाद का कारण *', 'বিরোধের কারণ *')}</label>
                <textarea className="text-input" placeholder="Reason for dispute (min 10 chars)..." value={disputeReasonText} onChange={e => setDisputeReasonText(e.target.value)} />
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                <button className="btn btn-warning" style={{ flex: 1 }} onClick={handleDisputeRedemption}>
                  {t('Submit Dispute', 'विवाद जमा करें', 'বিরোধ জমা দিন')}
                </button>
                <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setShowDisputeModal(false)}>
                  {t('Cancel', 'रद्द करें', 'বাতিল')}
                </button>
              </div>
              </PanelErrorBoundary>
            </div>
          </div>
          </ModalLayer>
        )}

        {/* PACKAGE MODAL */}
        {showPkgModal && (
          <ModalLayer>
          <div className="modal-overlay">
            <div className="modal-content" style={{ maxWidth: '480px' }}>
              <PanelErrorBoundary t={t}>
              <h4>{editingPkg ? 'Edit Package' : 'Add Package'}</h4>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: '0.25rem', marginBottom: '0.75rem' }}>
                Packages are the rewards your customers can redeem with their loyalty points. Customers bound to you will see these in the app's Rewards section.
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginTop: '0.5rem' }}>
                <div className="input-group">
                  <label className="input-label">Package Name *</label>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem', marginTop: '-0.25rem', marginBottom: '0.5rem' }}>What customers will see. Example: '₹250 Cable Basic Monthly'.</div>
                  <input type="text" className="text-input" value={pkgName} onChange={e => setPkgName(e.target.value)} />
                </div>
                <div className="input-group">
                  <label className="input-label">Description</label>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem', marginTop: '-0.25rem', marginBottom: '0.5rem' }}>A short line about what's included. Optional.</div>
                  <textarea className="text-input" value={pkgDesc} onChange={e => setPkgDesc(e.target.value)} />
                </div>
                <div className="input-group">
                  <label className="input-label">Service Type</label>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem', marginTop: '-0.25rem', marginBottom: '0.5rem' }}>Which of your services this package delivers.</div>
                  <select className="text-input" value={pkgServiceType} onChange={e => setPkgServiceType(e.target.value)}>
                    {(partnerData?.service_types || ['CABLE', 'BROADBAND']).map(st => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', alignItems: 'start' }}>
                  <div className="input-group">
                    <label className="input-label" style={{ whiteSpace: 'nowrap' }}>Face Value ₹ *</label>
                    <input 
                      type="number" 
                      inputMode="numeric" 
                      min="1" 
                      max="100000" 
                      step="1" 
                      onKeyDown={e => { if (['e', 'E', '+', '-', '.'].includes(e.key)) e.preventDefault(); }} 
                      className="text-input" 
                      value={pkgFaceValue} 
                      onChange={handleFaceValueChange} 
                    />
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem', marginTop: '0.25rem' }}>The rupee value the customer perceives. What you'd normally charge them for this.</div>
                  </div>
                  <div className="input-group">
                    <label className="input-label" style={{ whiteSpace: 'nowrap' }}>Cost to Partner ₹ *</label>
                    <input 
                      type="number" 
                      inputMode="numeric" 
                      min="0" 
                      max="100000" 
                      step="1" 
                      onKeyDown={e => { if (['e', 'E', '+', '-', '.'].includes(e.key)) e.preventDefault(); }} 
                      className="text-input" 
                      value={pkgCostToPartner} 
                      onChange={handleCostToPartnerChange}
                      onBlur={() => setPkgCostTouched(true)}
                    />
                    {costError && (
                      <div id="pkg-cost-error" className="field-error-text inline-error" style={{ color: 'var(--danger-text)', fontSize: '0.72rem', marginTop: '0.25rem' }}>
                        {costError}
                      </div>
                    )}
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem', marginTop: '0.25rem' }}>What it costs you to provide this. Must be less than the face value.</div>
                  </div>
                </div>
                <div className="input-group">
                  <label className="input-label">Point Cost *</label>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem', marginTop: '-0.25rem', marginBottom: '0.5rem' }}>How many loyalty points a customer must spend to redeem this. Usually 1 point = ₹1, so equal to Face Value.</div>
                  <input 
                    type="number" 
                    inputMode="numeric" 
                    min="1" 
                    max="100000" 
                    step="1" 
                    onKeyDown={e => { if (['e', 'E', '+', '-', '.'].includes(e.key)) e.preventDefault(); }} 
                    className="text-input" 
                    value={pkgPointCost} 
                    onChange={handlePointCostChange} 
                  />
                </div>
                
                <div className="input-group">
                  <label className="input-label">{t('Subscription Duration', 'सदस्यता अवधि', 'সাবস্ক্রিপশন সময়কাল')}</label>
                  <select className="text-input"
                    value={pkgDurationMode === 'custom' ? 'custom' : pkgDurationDays}
                    onChange={e => {
                      if (e.target.value === 'custom') {
                        setPkgDurationMode('custom');
                      } else {
                        setPkgDurationMode('preset');
                        setPkgDurationDays(e.target.value);
                      }
                    }}
                  >
                    <option value="30">{t('1 month (30 days)', '1 महीना (30 दिन)', '1 মাস (30 দিন)')}</option>
                    <option value="90">{t('3 months (90 days)', '3 महीने (90 दिन)', '3 মাস (90 দিন)')}</option>
                    <option value="180">{t('6 months (180 days)', '6 महीने (180 दिन)', '6 মাস (180 দিন)')}</option>
                    <option value="365">{t('1 year (365 days)', '1 साल (365 दिन)', '1 বছর (365 দিন)')}</option>
                    <option value="custom">{t('Custom…', 'कस्टम…', 'কাস্টম…')}</option>
                  </select>
                  {pkgDurationMode === 'custom' && (
                    <div style={{ marginTop: '0.4rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <input
                        type="number"
                        className="text-input"
                        style={{ width: '90px' }}
                        min="1" max="3650"
                        step="1"
                        onKeyDown={e => { if (['e', 'E', '+', '-', '.'].includes(e.key)) e.preventDefault(); }}
                        placeholder={t('Days', 'दिन', 'দিন')}
                        value={pkgDurationDays}
                        onChange={e => setPkgDurationDays(e.target.value)}
                      />
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{t('days', 'दिन', 'দিন')}</span>
                    </div>
                  )}
                  <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>
                    {t('Customers can\'t redeem this package again until the duration ends.',
                       'ग्राहक अवधि समाप्त होने तक इस पैकेज को दोबारा रिडीम नहीं कर सकते।',
                       'সময়কাল শেষ না হওয়া পর্যন্ত গ্রাহকরা এই প্যাকেজটি পুনরায় রিডিম করতে পারবেন না।')}
                  </div>
                </div>
                <div className="input-group">
                  <label className="input-label">Active Regions</label>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem', marginTop: '-0.25rem', marginBottom: '0.5rem' }}>Tick the regions where you'll fulfill this package. Customers outside these regions won't see it.</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', marginTop: '0.25rem' }}>
                    {(partnerRegionsList || []).filter(r => r.service_type === pkgServiceType).map(r => {
                      const rCode = r.region_id;
                      const checked = pkgActiveRegions.includes(rCode);
                      return (
                        <label key={r.id} style={{ fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                          <input 
                            type="checkbox" 
                            checked={checked} 
                            onChange={e => {
                              if (e.target.checked) setPkgActiveRegions(prev => [...prev, rCode]);
                              else setPkgActiveRegions(prev => prev.filter(c => c !== rCode));
                            }} 
                          />
                          {r.region_name || r.region_code || rCode} ({rCode})
                        </label>
                      );
                    })}
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                <button className="btn btn-primary" style={{ flex: 1 }} onClick={handleSavePackage}>Save Package</button>
                <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setShowPkgModal(false)}>Cancel</button>
              </div>
              </PanelErrorBoundary>
            </div>
          </div>
          </ModalLayer>
        )}

        {/* ADD REGION MODAL */}
        {showAddRegionModal && (
          <ModalLayer>
          <div className="modal-overlay">
            <div className="modal-content" style={{ maxWidth: '400px' }}>
              <PanelErrorBoundary t={t}>
              <h4>Add Service Region</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '0.5rem' }}>
                <div className="input-group">
                  <label className="input-label">Region</label>
                  <select className="text-input" value={newRegionId} onChange={e => setNewRegionId(e.target.value)}>
                    <option value="">{t('Choose a region', 'क्षेत्र चुनें', 'অঞ্চল নির্বাচন করুন')}</option>
                    {allSystemRegions.map(r => (
                      <option key={r.id} value={r.id}>{r.name || r.id} ({r.code || r.id})</option>
                    ))}
                  </select>
                </div>
                <div className="input-group">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <label className="input-label" style={{ marginBottom: 0 }}>Service Type</label>
                    <div style={{ fontSize: '0.7rem' }}>
                      <a href="#" style={{ color: 'var(--primary)' }} onClick={(e) => { e.preventDefault(); setNewRegionServiceTypes(partnerData?.service_types || []); }}>Select all</a> | <a href="#" style={{ color: 'var(--primary)' }} onClick={(e) => { e.preventDefault(); setNewRegionServiceTypes([]); }}>Clear</a>
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', marginTop: '0.5rem' }}>
                    {(partnerData?.service_types || ['CABLE', 'BROADBAND']).map(st => {
                      const isAlreadyAdded = (partnerRegionsList || []).some(pr => pr.region_id === newRegionId && pr.service_type === st);
                      return (
                        <label key={st} style={{ fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.35rem', color: isAlreadyAdded ? 'var(--text-muted)' : 'inherit' }}>
                          <input 
                            type="checkbox"
                            disabled={isAlreadyAdded}
                            checked={isAlreadyAdded ? false : newRegionServiceTypes.includes(st)}
                            onChange={(e) => {
                              if (e.target.checked) setNewRegionServiceTypes(prev => [...prev, st]);
                              else setNewRegionServiceTypes(prev => prev.filter(v => v !== st));
                            }}
                          />
                          {getServiceTypeLabel(st)}
                          {isAlreadyAdded && <span style={{ fontSize: '0.65rem', marginLeft: 'auto' }}>(Already added)</span>}
                        </label>
                      );
                    })}
                  </div>
                  {((partnerData?.service_types || []).every(st => (partnerRegionsList || []).some(pr => pr.region_id === newRegionId && pr.service_type === st)) && (partnerData?.service_types || []).length > 0) && (
                    <div style={{ fontSize: '0.7rem', color: 'var(--warning-text)', marginTop: '0.75rem', textAlign: 'center' }}>
                      All your services are already added for this region.
                    </div>
                  )}
                </div>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                <button 
                  className="btn btn-primary" 
                  style={{ flex: 1 }} 
                  onClick={handleAddRegion}
                  disabled={
                    (partnerData?.service_types || []).every(st => (partnerRegionsList || []).some(pr => pr.region_id === newRegionId && pr.service_type === st)) ||
                    newRegionServiceTypes.filter(st => !(partnerRegionsList || []).some(pr => pr.region_id === newRegionId && pr.service_type === st)).length === 0
                  }
                >
                  Add {newRegionServiceTypes.filter(st => !(partnerRegionsList || []).some(pr => pr.region_id === newRegionId && pr.service_type === st)).length} services
                </button>
                <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setShowAddRegionModal(false)}>Cancel</button>
              </div>
              </PanelErrorBoundary>
            </div>
          </div>
          </ModalLayer>
        )}

        {/* REGION DEACTIVATION WARNING MODAL */}
        {deactWarnModal && (
          <ModalLayer>
          <div className="modal-overlay">
            <div className="modal-content" style={{ maxWidth: '400px' }}>
              <PanelErrorBoundary t={t}>
              <h4 style={{ color: 'var(--warning-text)' }}>Region Referenced in Packages</h4>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Deactivating this region will also deactivate or update the following active packages:
              </p>
              <ul style={{ fontSize: '0.75rem', color: 'var(--text-main)', paddingLeft: '1.25rem' }}>
                {deactWarnPackages.map(p => <li key={p.id}>{p.name}</li>)}
              </ul>
              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                <button className="btn btn-warning" style={{ flex: 1 }} onClick={() => handleDeactivateRegion({ id: deactWarnRowId }, true)}>
                  Confirm Deactivation
                </button>
                <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setDeactWarnModal(false)}>
                  Cancel
                </button>
              </div>
              </PanelErrorBoundary>
            </div>
          </div>
          </ModalLayer>
        )}

        {/* NEW FEEDBACK MODAL */}
        {showNewFeedbackModal && (
          <ModalLayer>
          <div className="modal-overlay">
            <div className="modal-content" style={{ maxWidth: '450px' }}>
              <PanelErrorBoundary t={t}>
              <h4>Submit Feedback / Issue</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '0.5rem' }}>
                <div className="input-group">
                  <label className="input-label">Type</label>
                  <div style={{ display: 'flex', gap: '1rem', fontSize: '0.8rem' }}>
                    <label><input type="radio" name="fbType" value="GENERAL" checked={fbTypeRadio === 'GENERAL'} onChange={() => setFbTypeRadio('GENERAL')} /> General</label>
                    <label><input type="radio" name="fbType" value="REDEMPTION" checked={fbTypeRadio === 'REDEMPTION'} onChange={() => setFbTypeRadio('REDEMPTION')} /> About a Redemption</label>
                  </div>
                </div>
                {fbTypeRadio === 'REDEMPTION' && (
                  <div className="input-group">
                    <label className="input-label">Select Fulfilled Redemption</label>
                    <select className="text-input" value={fbRedemptionId} onChange={e => setFbRedemptionId(e.target.value)}>
                      <option value="">-- Select Redemption --</option>
                      {fbFulfilledRedemptions.map(r => (
                        <option key={r.id} value={r.id}>{r.customer_name}: {r.package_name} (₹{r.face_value_rupees})</option>
                      ))}
                    </select>
                  </div>
                )}
                <div className="input-group">
                  <label className="input-label">Category</label>
                  <select className="text-input" value={fbCategory} onChange={e => setFbCategory(e.target.value)}>
                    <option value="GENERAL">GENERAL</option>
                    <option value="CUSTOMER_ISSUE">CUSTOMER_ISSUE</option>
                    <option value="TECHNICAL">TECHNICAL</option>
                    <option value="PAYMENT">PAYMENT</option>
                  </select>
                </div>
                <div className="input-group">
                  <label className="input-label">Subject *</label>
                  <input type="text" className="text-input" value={fbSubject} onChange={e => setFbSubject(e.target.value)} />
                </div>
                <div className="input-group">
                  <label className="input-label">Description (min 20 chars) *</label>
                  <textarea className="text-input" value={fbDescription} onChange={e => setFbDescription(e.target.value)} placeholder="Describe your feedback or issue..." />
                  <div style={{ fontSize: '0.65rem', textAlign: 'right' }}>
                    {fbDescription.length} / 20 chars min
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                <button className="btn btn-primary" style={{ flex: 1 }} onClick={handleSavePartnerFeedback}>Submit Feedback</button>
                <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setShowNewFeedbackModal(false)}>Cancel</button>
              </div>
              </PanelErrorBoundary>
            </div>
          </div>
          </ModalLayer>
        )}

        {/* FEEDBACK DETAIL MODAL */}
        {showFeedbackDetailModal && selectedFeedbackDetail && (
          <ModalLayer>
          <div className="modal-overlay">
            <div className="modal-content" style={{ maxWidth: '450px' }}>
              <PanelErrorBoundary t={t}>
              <h4>Feedback Details</h4>
              <div style={{ fontSize: '0.8rem', display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.5rem' }}>
                <div><strong>Subject:</strong> {selectedFeedbackDetail.subject}</div>
                <div><strong>Category:</strong> <span className="badge badge-secondary">{selectedFeedbackDetail.category}</span></div>
                <div><strong>Status:</strong> <span className={`badge ${selectedFeedbackDetail.status === 'RESOLVED' ? 'badge-success' : 'badge-warning'}`}>{selectedFeedbackDetail.status}</span></div>
                <div><strong>Description:</strong></div>
                <div style={{ background: 'var(--surface-overlay)', padding: '0.5rem', borderRadius: '4px', border: '1px solid var(--border-color)' }}>{selectedFeedbackDetail.description}</div>
                {selectedFeedbackDetail.admin_notes && (
                  <>
                    <div><strong>Admin Notes:</strong></div>
                    <div style={{ background: 'var(--badge-primary-bg)', padding: '0.5rem', borderRadius: '4px', border: '1px solid var(--primary)' }}>{selectedFeedbackDetail.admin_notes}</div>
                  </>
                )}
              </div>
              <button className="btn btn-secondary" style={{ width: '100%', marginTop: '1rem' }} onClick={() => setShowFeedbackDetailModal(false)}>Close</button>
              </PanelErrorBoundary>
            </div>
          </div>
          </ModalLayer>
        )}

      </div>
    );
  };

  // ----------------------------------------------------
  // 1. MARKETING / ONBOARDING LANDING PAGE
  // ----------------------------------------------------
  const renderMarketingView = () => {
    return (
      <div className="marketing-container">
        <div style={{ display: 'flex', justifyContent: 'flex-end', padding: '1rem 1rem 0' }}>
          <ThemeToggle theme={resolve(themes.marketing)} appName="B2B Site" onToggle={(e) => toggleTheme('marketing', e)} />
        </div>
        <div className="marketing-hero">
          <div className="badge badge-primary" style={{ alignSelf: 'center', fontSize: '0.8rem', padding: '0.4rem 0.8rem' }}>
            Hyperlocal Supermarket Network
          </div>
          <h1>Your Neighborhood Grocery Shop, <span className="gradient-text">Subsidized by Beniffy</span></h1>
          <p>
            Welcome to the Beniffy! Shop for fresh produce and daily essentials from your favorite local grocery stores. Every purchase automatically earns points that discount your broadband or cable TV bill.
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', marginTop: '1rem' }}>
            <button className="btn" onClick={() => switchViewToRole('customer')}>Shop Groceries Now</button>
          </div>
        </div>

        <div className="marketing-grid">
          <div className="glass-card" style={{ padding: '1.5rem' }}>
            <ShoppingBag size={24} style={{ color: 'var(--primary)', marginBottom: '1rem' }} />
            <h3 style={{ marginBottom: '0.5rem', fontSize: '1.2rem' }}>Support Local Stores</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Buy fresh groceries, vegetables, and daily staples from approved local shopkeepers in your immediate neighborhood.
            </p>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="glass-card" style={{ padding: '1.5rem', flex: 1 }}>
              <Sparkles size={24} style={{ color: 'var(--secondary)', marginBottom: '1rem' }} />
              <h3 style={{ marginBottom: '0.5rem', fontSize: '1.2rem' }}>ISP loyalty bonus</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                Your local shopping commission converts into loyalty points. Use them to redeem WiFi boosters, speed upgrades, or cable channel packs!
              </p>
            </div>
          </div>
          <div className="glass-card" style={{ padding: '1.5rem' }}>
            <ShieldAlert size={24} style={{ color: 'var(--accent)', marginBottom: '1rem' }} />
            <h3 style={{ marginBottom: '0.5rem', fontSize: '1.2rem' }}>Offline Tolerance</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Built specifically for semi-urban or rural connectivity. Place orders and manage store inventory offline; changes sync when the signal returns.
            </p>
          </div>
        </div>

        {/* Collapsible B2B Retention Calculator (De-emphasized for the pilot stockist/wholesaler audience) */}
        {calcConfig && (
        <div className="glass-card" style={{ background: 'var(--bg-surface)', padding: '1.5rem', border: '1px solid var(--border-color)', borderRadius: '1rem' }}>
          <div 
            onClick={() => setCalculatorCollapsed(!calculatorCollapsed)} 
            style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <Calculator size={22} style={{ color: 'var(--primary)' }} />
              <div style={{ textAlign: 'left' }}>
                <h3 style={{ fontSize: '1.15rem', color: 'var(--text-main)', margin: 0 }}>Business Retention Calculator</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', margin: 0 }}>Churn reduction & commission estimate tool for ISP Operators</p>
              </div>
            </div>
            <button className="badge badge-primary" style={{ border: 'none', cursor: 'pointer', padding: '0.4rem 0.8rem', textTransform: 'none', borderRadius: '8px' }}>
              {calculatorCollapsed ? "Expand Calculator +" : "Collapse Calculator -"}
            </button>
          </div>

          {!calculatorCollapsed && (
            <div className="calc-section" style={{ marginTop: '1.5rem', border: 'none', background: 'transparent', padding: 0 }}>
              <div className="calc-inputs">
                <h2 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>Calculate Retention Benefits</h2>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
                  See how opening a hyperlocal daily-needs grocery channel increases operator profitability and loyalty.
                </p>
                
                <div className="input-group">
                  <div style={{ display: 'flex', justifyContent: 'between' }}>
                    <span className="input-label">Active ISP Customers</span>
                    <span style={{ fontSize: '0.8rem', color: 'var(--primary)', fontWeight: 'bold', marginLeft: 'auto' }}>{calcCustomers.toLocaleString()}</span>
                  </div>
                  <input type="range" min={5000} max={100000} step={5000} value={calcCustomers} onChange={e => setCalcCustomers(parseInt(e.target.value))} />
                </div>

                <div className="input-group">
                  <div style={{ display: 'flex', justifyContent: 'between' }}>
                    <span className="input-label">Avg. {t('Monthly', 'मासिक', 'মাসিক')} Broadband Bill</span>
                    <span style={{ fontSize: '0.8rem', color: 'var(--primary)', fontWeight: 'bold', marginLeft: 'auto' }}>₹{calcBill}</span>
                  </div>
                  <input type="range" min={300} max={1500} step={50} value={calcBill} onChange={e => setCalcBill(parseInt(e.target.value))} />
                </div>

                <div className="input-group">
                  <div style={{ display: 'flex', justifyContent: 'between' }}>
                    <span className="input-label">Avg. Marketplace Spend / Customer</span>
                    <span style={{ fontSize: '0.8rem', color: 'var(--primary)', fontWeight: 'bold', marginLeft: 'auto' }}>₹{calcMarketplace}</span>
                  </div>
                  <input type="range" min={500} max={5000} step={100} value={calcMarketplace} onChange={e => setCalcMarketplace(parseInt(e.target.value))} />
                </div>
              </div>

              <div className="calc-outputs">
                {(() => {
                  if (!calcConfig) {
                    return (
                      <>
                        <div>
                          <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{t('Platform Commissions Retained', 'प्लेटफ़ॉर्म कमीशन बरकरार', 'প্ল্যাটফর্ম কমিশন ধরে রাখা হয়েছে')}</p>
                          <div className="calc-val">-</div>
                          <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>{t('Per month, assuming {margin}% average product margin', 'प्रति माह, {margin}% औसत उत्पाद मार्जिन मानते हुए', 'প্রতি মাসে, {margin}% গড় পণ্য মার্জিন ধরে').replace('{margin}', CALC_AVG_MARGIN_PCT)}</p>
                        </div>
                        <hr style={{ borderColor: 'var(--border-color)' }} />
                        <div>
                          <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Total Loyalty Points Credited</p>
                          <div className="calc-val" style={{ color: 'var(--primary)' }}>-</div>
                          <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Directly subsidizing customer broadband bills monthly</p>
                        </div>
                        <hr style={{ borderColor: 'var(--border-color)' }} />
                        <div>
                          <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{t('Avg. broadband discount per customer / month', 'प्रति ग्राहक / माह औसत ब्रॉडबैंड छूट', 'প্রতি গ্রাহক / মাসে গড় ব্রডব্যান্ড ডিসকাউন্ট')}</p>
                          <div className="calc-val" style={{ color: 'var(--primary)' }}>-</div>
                          <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>-</p>
                        </div>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.65rem', textAlign: 'center', marginTop: '1rem' }}>-</p>
                      </>
                    );
                  }

                  const totalSpend = calcCustomers * calcMarketplace;
                  const margin = totalSpend * CALC_AVG_MARGIN_PCT / 100;
                  const platformPot = margin * (1 - calcConfig.stockist_reinvest_pct / 100);
                  const points = platformPot * calcConfig.points_from_pot_pct / 100;
                  const commission = platformPot - points;
                  
                  const pointsPerCustomer = calcCustomers > 0 ? points / calcCustomers : 0;
                  const pct = calcBill > 0 ? Math.round(100 * pointsPerCustomer / calcBill) : 0;

                  return (
                    <>
                      <div>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{t('Platform Commissions Retained', 'प्लेटफ़ॉर्म कमीशन बरकरार', 'প্ল্যাটফর্ম কমিশন ধরে রাখা হয়েছে')}</p>
                        <div className="calc-val">₹{commission.toLocaleString(undefined, {maximumFractionDigits: 0})}</div>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>{t('Per month, assuming {margin}% average product margin', 'प्रति माह, {margin}% औसत उत्पाद मार्जिन मानते हुए', 'প্রতি মাসে, {margin}% গড় পণ্য মার্জিন ধরে').replace('{margin}', CALC_AVG_MARGIN_PCT)}</p>
                      </div>
                      <hr style={{ borderColor: 'var(--border-color)' }} />
                      <div>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Total Loyalty Points Credited</p>
                        <div className="calc-val" style={{ color: 'var(--primary)' }}>{points.toLocaleString(undefined, {maximumFractionDigits: 0})} pts</div>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Directly subsidizing customer broadband bills monthly</p>
                      </div>
                      <hr style={{ borderColor: 'var(--border-color)' }} />
                      <div>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{t('Avg. broadband discount per customer / month', 'प्रति ग्राहक / माह औसत ब्रॉडबैंड छूट', 'প্রতি গ্রাহক / মাসে গড় ব্রডব্যান্ড ডিসকাউন্ট')}</p>
                        <div className="calc-val" style={{ color: 'var(--primary)' }}>₹{Math.round(pointsPerCustomer).toLocaleString(undefined, {maximumFractionDigits: 0})}</div>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>{t('= {pct}% of the average monthly broadband bill', '= औसत मासिक ब्रॉडबैंड बिल का {pct}%', '= গড় মাসিক ব্রডব্যান্ড বিলের {pct}%').replace('{pct}', pct)}</p>
                      </div>
                      <p style={{ color: 'var(--text-muted)', fontSize: '0.65rem', textAlign: 'center', marginTop: '1rem' }}>
                        {t('Based on {reinvest}% of product profit to the shop and {points}% of the platform share credited as points.', 'दुकान को उत्पाद लाभ के {reinvest}% और अंक के रूप में प्लेटफ़ॉर्म शेयर के {points}% पर आधारित।', 'দোকানের পণ্য লাভের {reinvest}% এবং পয়েন্ট হিসাবে প্ল্যাটফর্ম শেয়ারের {points}% এর উপর ভিত্তি করে।').replace('{reinvest}', calcConfig.stockist_reinvest_pct).replace('{points}', calcConfig.points_from_pot_pct)}
                      </p>
                    </>
                  );
                })()}
              </div>
            </div>
          )}
        </div>
        )}

        <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-color)', borderRadius: '1rem', padding: '2rem', textAlign: 'center' }}>
          <h2 style={{ marginBottom: '1rem' }}>Are you a cable/internet operator?</h2>
          <p style={{ color: 'var(--text-muted)', maxWidth: '600px', margin: '0 auto 1.5rem', fontSize: '0.9rem' }}>
            Partner with Beniffy and turn your subscriber base into a local marketplace. Leave your details and we'll get in touch.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxWidth: '400px', margin: '0 auto' }}>
            <input 
              type="text" 
              placeholder="Operator/Company name" 
              className="text-input" 
              value={partnerName}
              onChange={(e) => setPartnerName(e.target.value)}
            />
            <input 
              type="text" 
              placeholder="Contact Person Name" 
              className="text-input" 
              value={partnerContactName}
              onChange={(e) => setPartnerContactName(e.target.value)}
            />
            <PhoneInput 
              placeholder="Phone Number" className="text-input" value={partnerPhone} onChange={(e) => setPartnerPhone(e.target.value)} 
            />
            <input 
              type="email" 
              placeholder="Email (Optional)" 
              className="text-input" 
              value={partnerEmail}
              onChange={(e) => setPartnerEmail(e.target.value)}
            />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', margin: '0.25rem 0' }}>
              <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)' }}>Services Offered:</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
                {SERVICE_TYPES.map(st => (
                  <label key={st.value} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', cursor: 'pointer', fontSize: '0.8rem' }}>
                    <input
                      type="checkbox"
                      value={st.value}
                      checked={partnerServiceTypes.includes(st.value)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setPartnerServiceTypes([...partnerServiceTypes, st.value]);
                        } else {
                          setPartnerServiceTypes(partnerServiceTypes.filter(s => s !== st.value));
                        }
                      }}
                    />
                    {st.label}
                  </label>
                ))}
              </div>
            </div>
            <select className="text-input"
              value={partnerRegionId}
              onChange={(e) => setPartnerRegionId(e.target.value)}
            >
              <option value="">Select Region</option>
              {regions.map(r => (
                <option key={r.id} value={r.id}>{r.name}</option>
              ))}
            </select>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
              <button className="btn" onClick={handlePartnerSubmit} disabled={partnerPhone.length !== 10}>Get in touch</button>
              {partnerPhone.length > 0 && partnerPhone.length !== 10 && <div style={{ color: 'var(--danger-text)', fontSize: '0.75rem', textAlign: 'center' }}>Enter 10 digits</div>}
            </div>
          </div>
        </div>
      </div>
    );
  };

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
        showToast(`Started new order at ${targetStockist.name} with ${targetProd.name}!`, 'success');
      } else {
        showToast(`Item is currently out of stock at ${targetStockist.name}`, 'warning');
      }
    } catch (err) {
      console.error(err);
    }
  };

  // ----------------------------------------------------
  // 2. CUSTOMER MOBILE APP SIMULATOR
  // ----------------------------------------------------
  const renderCustomerView = () => {
    const isLoggedOut = !currentUser || currentUser.role !== 'CUSTOMER';
    const activeRegionName = currentUser ? (regions.find(r => r.id === currentUser.region_id)?.name || 'Kolkata South (Garia)') : 'Kolkata South (Garia)';

    // Minutes until a pickup order is ready / a delivery order arrives, or null
    // when there is nothing meaningful to show.
    const computeEta = (order) => {
      const prep = parseInt(order.pickup_eta_minutes, 10) || 15;
      const isPickup = order.fulfillment_type === 'PICKUP';
      switch (order.status) {
        case 'CONFIRMING':
        case 'PENDING': return isPickup ? prep : prep + 10;
        case 'RECEIVED': return prep;
        case 'READY': return isPickup ? 0 : 10;
        default: return null;
      }
    };
    const etaLabel = (order) => {
      const mins = computeEta(order);
      if (mins === null) return null;
      if (order.fulfillment_type === 'PICKUP') {
        return mins === 0
          ? t('Ready for pickup', 'पिकअप के लिए तैयार', 'পিকআপের জন্য প্রস্তুত')
          : `${t('Ready in', 'तैयार होने में', 'প্রস্তুত হতে')} ${mins} ${t('mins', 'मिनट', 'মিনিট')}`;
      }
      return `${t('Arriving in', 'आने में', 'আসছে')} ${mins} ${t('mins', 'मिनट', 'মিনিট')}`;
    };
    const activeOrderList = [...(customerOrders || [])]
      .filter(o => !['DELIVERED', 'CANCELLED', 'NO_SHOW'].includes(o.status))
      .sort((a,b) => new Date(b.created_at) - new Date(a.created_at));

    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem', width: '100%' }}>
        <div className="perspective-banner">
          <span><UserCheck size={14} style={{ display: 'inline', marginRight: '0.25rem', verticalAlign: 'middle' }} /> {t('Customer View', 'कस्टमर व्यू', 'গ্রাহক মোড')}: {isLoggedOut ? t('Not logged in', 'लॉग इन नहीं है', 'লগইন করা নেই') : `${currentUser.name} (${activeRegionName})`}</span>
        </div>
        
        <div className="phone-mockup" ref={setPhoneEl} data-theme={resolve(themes.customer)}>
          <div className="phone-screen">
            {splash.app === 'customer' && <AppSplash theme={resolve(themes.customer)} key={splash.key} role={null} onDone={() => setSplash(s => ({ ...s, app: null }))} />}
            {isLoggedOut ? (
              renderAuthForm('customer')
            ) : (
              <>

                {checkoutResult && (
                  <div style={{ position: 'absolute', inset: 0, background: 'var(--bg-main)', zIndex: 'var(--z-sheet)', display: 'flex', flexDirection: 'column', padding: '1.25rem', overflowY: 'auto' }}>
                    <div style={{ textAlign: 'center', marginBottom: '1rem', marginTop: '1rem' }}>
                      <div style={{ display: 'inline-flex', padding: '0.5rem', borderRadius: '50%', background: 'var(--success-glow)', color: 'var(--accent)', marginBottom: '0.5rem' }}>
                        <CheckCircle2 size={36} />
                      </div>
                      <h3 style={{ fontSize: '1.25rem', color: 'var(--text-main)' }}>{t('Order Placed', 'ऑर्डर सफल हुआ', 'অর্ডার সফল হয়েছে')}</h3>
                    </div>

                    {/* Fulfillment Setup Block for placed orders */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.5rem' }}>
                      <h4 style={{ fontSize: '0.8rem', color: 'var(--text-main)', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.25rem' }}>{t('Your order', 'आपका ऑर्डर', 'আপনার অর্ডার')}</h4>
                      {checkoutResult.orders.map(o => {
                        const isPrepElapsed = prepElapsedOrders.includes(o.id);
                        return (
                          <div key={o.id} style={{ background: 'var(--bg-surface)', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', fontSize: '0.75rem' }}>
                              <span>{o.stockist_name}</span>
                              <span style={{ color: 'var(--accent)' }}>#{o.id.substring(2).toUpperCase()}</span>
                            </div>
                            <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginBottom: '0.2rem' }}>
                              {t('Subtotal', 'उप-योग', 'উপ-মোট')}: ₹{parseFloat(o.subtotal).toFixed(2)} 
                              {parseFloat(o.delivery_fee) > 0 && ` | ${t('Delivery', 'डिलिवरी', 'ডেলিভারি')}: ₹${parseFloat(o.delivery_fee).toFixed(2)}`}
                              {parseFloat(o.coupon_discount || 0) > 0 && ` | ${t('Coupon', 'कूपन', 'কুপন')}: -₹${parseFloat(o.coupon_discount).toFixed(2)}`}
                              <br />
                              <strong style={{ color: 'var(--text-main)' }}>{renderCustomerPaymentText(o)}</strong>
                              <div style={{ marginTop: '0.25rem' }}>{renderCustomerPaymentBadge(o)}</div>
                            </div>
                            
                            {o.fulfillment_type === 'PICKUP' ? (
                              <div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' }}>
                                  <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                    <Store size={12} />
                                    <span>{t('Pickup', 'पिकअप', 'পিকআপ')}{formatPickupSlotDisplay(o.pickup_slot) ? ` · ${formatPickupSlotDisplay(o.pickup_slot)}` : ''}</span>
                                  </span>
                                </div>
                                <div style={{ background: 'var(--surface-overlay)', padding: '0.5rem', borderRadius: '6px', fontSize: '0.7rem', border: '1px solid var(--border-color)', marginTop: '0.25rem', marginBottom: '0.25rem' }}>
                                  <span style={{ color: 'var(--text-muted)' }}>{t('Scheduled Pickup Slot:', 'निर्धारित पिकअप स्लॉट:', 'নির্ধারিত পিকআপ স্লট:')} </span>
                                  <strong style={{ color: 'var(--text-main)' }}>{formatPickupSlotDisplay(o.pickup_slot) || t('Not set', 'निर्धारित नहीं', 'নির্ধারিত নেই')}</strong>
                                </div>
                                <div style={{ background: 'var(--primary-glow)', border: '1px dashed var(--primary)', borderRadius: '6px', padding: '0.4rem', marginTop: '0.4rem', textAlign: 'center' }}>
                                  <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}><Key size={10} style={{ display: 'inline', marginRight: '0.2rem', verticalAlign: 'middle' }} /> {t('Verification PIN:', 'सत्यापन पिन:', 'পিকআপ কোড:')}</span>
                                  <div style={{ fontSize: '1.25rem', fontWeight: 'bold', color: 'var(--primary)', letterSpacing: '0.15em' }}>{o.pickup_pin || '1234'}</div>
                                </div>

{(() => {
                                    const stockist = customerStockists.find(s => s.id === o.stockist_id);
                                    const region = stockist ? regions.find(r => r.id === stockist.region_id) : null;
                                    const deliveryFeeVal = region && region.delivery_fee !== undefined && region.delivery_fee !== null ? parseFloat(region.delivery_fee) : null;
                                    const isDisabled = deliveryFeeVal === null;
                                    return (
                                      <button 
                                        className="btn btn-secondary" 
                                        disabled={isDisabled}
                                        style={{ width: '100%', padding: '0.35rem', fontSize: '0.65rem', marginTop: '0.5rem', opacity: isDisabled ? 0.5 : 1, cursor: isDisabled ? 'not-allowed' : 'pointer' }}
                                        onClick={() => !isDisabled && triggerConfirmModal(
                                          t('Switch to Delivery', 'डिलिवरी पर स्विच करें', 'ডেলিভারিতে পরিবর্তন করুন'),
                                          t('Are you sure you want to switch to delivery? A delivery fee of ₹', 'क्या आप डिलीवरी पर स्विच करना चाहते हैं? आपके ऑर्डर में ₹', 'আপনি কি নিশ্চিত যে আপনি ডেলিভারিতে পরিবর্তন করতে চান? আপনার অর্ডারে ₹') + deliveryFeeVal + t(' will be added to your order.', ' का डिलीवरी शुल्क जोड़ा जाएगा।', ' ডেলিভারি ফি যোগ করা হবে।'),
                                          () => handleSwitchToDelivery(o.id),
                                          false,
                                          t('Yes, Switch', 'हाँ, स्विच करें', 'হ্যাঁ, পরিবর্তন করুন'),
                                          t('No', 'नहीं', 'না')
                                        )}
                                      >
                                        {t('Switch to Delivery', 'डिलिवरी पर स्विच करें', 'ডেলিভারি মোডে যান')} {!isDisabled && `(+₹${deliveryFeeVal})`}
                                      </button>
                                    );
                                  })()}
                              </div>
                            ) : (
                              <div>
                                <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                  <Truck size={12} />
                                  <span>{t('Home delivery', 'होम डिलीवरी', 'হোম ডেলিভারি')}</span>
                                </span>
                                <p style={{ fontSize: '0.6rem', color: 'var(--text-muted)', marginTop: '0.1rem' }}>{t('Shipping charges applied. Cannot switch back to pickup.', 'डिलिवरी शुल्क लागू। अब पिकअप पर वापस नहीं जा सकते।', 'ডেলিভারি চার্জ যুক্ত হয়েছে। পিকআপে ফিরে যাওয়া সম্ভব নয়।')}</p>
                              </div>
                            )}

                            {renderCancelButtonOrClosed(o)}

                            {/* Transparent Points Breakdown Receipt */}
                            <div style={{ marginTop: '0.4rem', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                              <button 
                                className="btn btn-secondary" 
                                style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', fontSize: '0.65rem', padding: '0.35rem', background: 'var(--surface-overlay)', border: '1px solid var(--border-color)' }}
                                onClick={() => toggleBreakdown(o.id)}
                              >
                                <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                  <Sparkles size={12} style={{ color: 'var(--primary)' }} />
                                  {t('Show Points Breakdown', 'पॉइंट्स विवरण दिखाएं', 'পয়েন্টের হিসাব দেখান')}
                                </span>
                                {expandedBreakdownOrders.has(o.id) ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                              </button>
                              
                              {expandedBreakdownOrders.has(o.id) && (
                                <div style={{ padding: '0.5rem', background: 'var(--surface-overlay)', borderRadius: '6px', fontSize: '0.65rem', border: '1px solid var(--border-color)', marginTop: '0.15rem' }}>
                                  <div style={{ fontWeight: 'bold', color: 'var(--accent)' }}>
                                    {t('Point Breakdown', 'पॉइंट्स विवरण', 'পয়েন্ট হিসাব')}
                                  </div>
                                  <div style={{ marginTop: '0.2rem', color: o.points_status === 'HELD' ? 'var(--warning)' : 'var(--text-muted)' }}>
                                    {o.points_status === 'HELD' ? (
                                      t('Points pending verification', 'पॉइंट्स सत्यापन हेतु लंबित हैं', 'পয়েন্ট যাচাইয়ের অপেক্ষায়')
                                    ) : (
                                      o.margin && o.earnRatePercent ? (
                                        t(
                                          `You earned ${o.pointsCredited || o.points_credited || 0} ${plural(o.pointsCredited || o.points_credited || 0, 'pt', 'pts')} from ${o.stockist_name || 'Store'}. This order's margin was ₹${o.margin} at your ${o.earnRatePercent}% rate.`,
                                          `आपने ${o.stockist_name || 'Store'} से ${o.pointsCredited || o.points_credited || 0} pts कमाए हैं। इस ऑर्डर का मुनाफा ₹${o.margin} व आपकी दर ${o.earnRatePercent}% थी।`,
                                          `আপনি ${o.stockist_name || 'Store'} থেকে ${o.pointsCredited || o.points_credited || 0} pts পেয়েছেন। এই অর্ডারে লাভ ছিল ₹${o.margin} ও আপনার হার ${o.earnRatePercent}% ছিল।`
                                        )
                                      ) : (
                                        t(
                                          `You earned ${o.pointsCredited || o.points_credited || 0} ${plural(o.pointsCredited || o.points_credited || 0, 'pt', 'pts')} from ${o.stockist_name || 'Store'}.`,
                                          `आपने ${o.stockist_name || 'Store'} से ${o.pointsCredited || o.points_credited || 0} pts कमाए हैं।`,
                                          `আপনি ${o.stockist_name || 'Store'} থেকে ${o.pointsCredited || o.points_credited || 0} pts পেয়েছেন।`
                                        )
                                      )
                                    )}</div>
                                </div>
                              )}
                            </div>

                            {/* WhatsApp Notification Share Trigger (§B1) */}
                            {devToolsEnabled && (
                              <button 
                                className="btn btn-secondary" 
                                style={{ width: '100%', padding: '0.35rem', fontSize: '0.65rem', marginTop: '0.35rem', background: 'var(--success-glow)', color: 'var(--success-text)', border: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.25rem' }}
                                onClick={() => {
                                  setSimulatedWaMessage({
                                    orderId: o.id,
                                    customerName: currentUser.name,
                                    stockistName: o.stockist_name,
                                    totalPrice: o.total_price,
                                    pickupPin: o.pickup_pin,
                                    points: o.pointsCredited || o.points_credited || 0,
                                    subtotal: o.subtotal,
                                    fulfillmentType: o.fulfillment_type
                                  });
                                }}
                              >
                                <MessageSquare size={12} /> {t('Preview WhatsApp Notification', 'व्हाट्सएप सूचना का पूर्वावलोकन', 'হোয়াটসঅ্যাপ নোটিফিকেশন প্রিভিউ')}
                              </button>
                            )}

                          </div>
                        );
                      })}
                    </div>

                    <button className="btn btn-accent" style={{ marginTop: 'auto' }} onClick={() => { setCheckoutResult(null); loadCustomerData(); }}>
                      {t('Done & Continue Shopping', 'पूर्ण और खरीदारी जारी रखें', 'সম্পন্ন ও বাজার করা চালিয়ে যান')}
                    </button>
                  </div>
                )}

                {/* Simulated WhatsApp Mockup Overlay */}
                {simulatedWaMessage && (
                  <div style={{ position: 'absolute', inset: 0, background: 'var(--bg-main)', zIndex: 'var(--z-sheet-raised)', display: 'flex', flexDirection: 'column' }}>
                    {/* WhatsApp Header */}
                    <div style={{ background: 'var(--primary)', padding: '0.75rem 0.5rem 0.5rem 0.5rem', color: 'var(--on-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <button 
                        style={{ background: 'none', border: 'none', color: 'var(--on-primary)', display: 'flex', alignItems: 'center', cursor: 'pointer' }}
                        onClick={() => setSimulatedWaMessage(null)}
                      >
                        <ArrowLeft size={16} />
                      </button>
                      <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: 'var(--on-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)', fontWeight: 'bold', fontSize: '0.75rem' }}>
                        FN
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span style={{ fontSize: '0.75rem', fontWeight: 'bold' }}>Beniffy Updates</span>
                        <span style={{ fontSize: '0.55rem', opacity: 0.8 }}>online</span>
                      </div>
                    </div>

                    {/* Chat Body */}
                    <div style={{ flex: 1, padding: '1rem 0.75rem', overflowY: 'auto', background: 'var(--bg-main)', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                      <div style={{ alignSelf: 'center', background: 'var(--text-main)', color: 'var(--text-muted)', padding: '0.2' + 'rem 0.4' + 'rem', borderRadius: '4px', fontSize: '0.55rem', textTransform: 'uppercase' }}>
                        Today
                      </div>
                      
                      {/* Message Bubble */}
                      <div style={{ alignSelf: 'flex-start', background: 'var(--bg-surface-elevated)', color: 'var(--text-main)', padding: '0.5rem 0.75rem', borderRadius: '0 8px 8px 8px', maxWidth: '85%', fontSize: '0.7rem', border: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                        <span style={{ color: 'var(--success-text)', fontWeight: 'bold', fontSize: '0.65rem' }}>Beniffy</span>
                        <p style={{ margin: 0, whiteSpace: 'pre-line' }}>
                          {`Hello ${simulatedWaMessage.customerName || 'Valued Customer'}!\n\nYour Beniffy order is confirmed at *${simulatedWaMessage.stockistName}*.\n\n*Order ID:* #${simulatedWaMessage.orderId.substring(2).toUpperCase()}\n*Total Price:* ₹${simulatedWaMessage.totalPrice}\n*Subtotal:* ₹${simulatedWaMessage.subtotal}\n*Rewards Earned:* +${simulatedWaMessage.points} ${plural(simulatedWaMessage.points, 'pt', 'pts')}\n\n${
                            simulatedWaMessage.fulfillmentType === 'PICKUP'
                              ? `*Fulfillment:* Store Pickup\n*Verification PIN:* ${simulatedWaMessage.pickupPin || '1234'}\n\nPlease share this PIN with the shopkeeper when picking up your items.`
                              : `*Fulfillment:* Home Delivery\n\nYour order will be delivered to your registered address shortly.`
                          }\n\nThank you for choosing Beniffy!`}
                        </p>
                        <span style={{ alignSelf: 'flex-end', fontSize: '0.5rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>10:00 <CheckCheck size={10} style={{ display: 'inline', color: 'var(--accent)' }} /></span>
                      </div>
                    </div>

                    {/* Action Bar */}
                    <div style={{ padding: '0.5rem 0.75rem', background: 'var(--bg-surface)', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                      <button 
                        className="btn btn-secondary" 
                        style={{ width: '100%', padding: '0.5rem', fontSize: '0.75rem', fontWeight: 'bold' }}
                        onClick={() => setSimulatedWaMessage(null)}
                      >
                        Close Preview
                      </button>
                    </div>
                  </div>
                )}

                {/* §H: One-way delivery switch confirmation overlay */}
                {deliverySwitchConfirm && (
                  <div style={{ position: 'absolute', inset: 0, background: 'var(--bg-main)', zIndex: 'var(--z-sheet-raised)', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '2rem' }}>
                    <div className="glass-card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--warning-text)' }}>
                        <AlertTriangle size={20} />
                        <h3 style={{ fontSize: '1rem', color: 'var(--text-main)', margin: 0 }}>{t('Switch to Home Delivery?', 'होम डिलीवरी पर स्विच?', 'হোম ডেলিভারিতে যাবেন?')}</h3>
                      </div>
                      <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                        {t('This is a one-way switch. Once switched to delivery, you cannot return to store pickup. Delivery fee will be added to your order.',
                           'यह एकतरफा बदलाव है। एक बार डिलीवरी में स्विच करने पर पिकअप पर वापस नहीं जा सकते। डिलीवरी शुल्क जुड़ जाएगा।',
                           'এটি একমুখী পরিবর্তন। একবার ডেলিভারিতে গেলে পিকআপে ফেরা যাবে না। ডেলিভারি চার্জ যোগ হবে।')}
                      </p>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setDeliverySwitchConfirm(null)}>
                          {t('Cancel', 'रद्द करें', 'বাতিল')}
                        </button>
                        <button className="btn btn-accent" style={{ flex: 1 }} onClick={() => handleSwitchToDeliveryConfirmed(deliverySwitchConfirm)}>
                          <Truck size={14} /> {t('Confirm Switch', 'स्विच की पुष्टि करें', 'পরিবর্তন নিশ্চিত করুন')}
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* §F19: No-show Alert overlay */}
                {noShowAlert && (
                  <div style={{ position: 'absolute', inset: 0, background: 'var(--bg-main)', zIndex: 'var(--z-sheet-raised)', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '2rem' }}>
                    <div className="glass-card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--warning-text)' }}>
                        <AlertTriangle size={20} />
                        <h3 style={{ fontSize: '1rem', color: 'var(--text-main)', margin: 0 }}>{t('Missed Pickup?', 'पिकअप छूट गया?', 'পিকআপ মিস হয়েছে?')}</h3>
                      </div>
                      <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        {t('If you missed your pickup slot, you can reschedule once (free) or cancel for a refund.',
                           'यदि आप अपना पिकअप स्लॉट चूक गए, तो आप एक बार पुनः निर्धारण कर सकते हैं (निःशुल्क) या रिफंड के लिए रद्द कर सकते हैं।',
                           'যদি পিকআপ স্লট মিস করেন, একবার বিনামূল্যে পুনর্নির্ধারণ করতে পারবেন অথবা ফেরতের জন্য বাতিল করুন।')}
                      </p>
                      <div className="input-group">
                        <label className="input-label">{t('New Pickup Slot', 'नया पिकअप समय', 'নতুন পিকআপ সময়')}</label>
                        <select className="text-input" value={rescheduleSlot} onChange={e => setRescheduleSlot(e.target.value)}>
                          <option value="">{t('-- Select slot --', '-- स्लॉट चुनें --', '-- স্লট বেছে নিন --')}</option>
                          {(() => {
                            const ord = (customerOrders || []).find(o => o.id === noShowAlert.orderId);
                            const stockist = customerStockists.find(s => s.id === (ord?.stockist_id)) || { opening_time: '08:00', closing_time: '20:00', prep_eta_minutes: 10 };
                            const SLOTS = getAvailableSlots(stockist);
                            return SLOTS.map(slot => (
                              <option key={slot.value} value={slot.value}>{slot.label}</option>
                            ));
                          })()}
                        </select>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        <button className="btn btn-accent" onClick={() => { if (!rescheduleSlot) { showToast('Pick a slot first', 'error'); return; } handleNoShowAction(noShowAlert.orderId, 'RESCHEDULE', rescheduleSlot); }}>
                          <RefreshCw size={14} /> {t('Reschedule Pickup (once free)', 'पिकअप पुनः निर्धारित करें (एक बार मुफ्त)', 'পুনরায় পিকআপ (একবার বিনামূল্যে)')}
                        </button>
                        <button className="btn btn-danger" onClick={() => handleNoShowAction(noShowAlert.orderId, 'CANCEL')}>
                          <Ban size={14} /> {t('Cancel & Get Refund', 'रद्द करें और रिफंड पाएं', 'বাতিল করুন ও ফেরত পান')}
                        </button>
                        <button className="btn btn-secondary" onClick={() => setNoShowAlert(null)}>
                          {t('Dismiss', 'बंद करें', 'বন্ধ করুন')}
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Inner Content based on App Tab */}
                <div style={{
                  flex: 1,
                  padding: '1rem',
                  paddingBottom: activeOrderList.length > 0
                    ? (activeOrderList.length > 1 && !hasSeenSwipeHint ? '220px' : '160px')
                    : '5rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '1rem',
                  overflowY: 'auto'
                }}>
                  
                  {/* Top Customer info bar */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <p style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>{t('Delivering to', 'डिलीवरी पता', 'ডেলিভারি ঠিকানা')}</p>
                      <h4 style={{ fontSize: '0.85rem', color: 'var(--text-main)' }}>{currentUser.name} ({activeRegionName})</h4>
                    </div>
                    <button onClick={handleLogout} className="badge badge-danger" style={{ border: 'none', cursor: 'pointer', borderRadius: '8px', padding: '0.25rem 0.5rem' }}>Logout</button>
                  </div>

                  {customerAppTab === 'store' && (
                    <>
                      {/* Shop Selection discovery cards */}
                      {!selectedStockist ? (
                        <div>
                          {(() => {
                            const prevStockistObj = previousStockistId ? customerStockists.find(s => s.id === previousStockistId) : null;
                            return (
                              <>
                                {prevStockistObj && (
                                  <button 
                                    className="btn btn-secondary" 
                                    style={{ marginBottom: '0.75rem', width: '100%', padding: '0.5rem 0.75rem', fontSize: '0.75rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.35rem', borderColor: 'var(--accent)', background: 'var(--primary-glow)' }}
                                    onClick={() => {
                                      setSelectedStockist(prevStockistObj);
                                      setPreviousStockistId(null);
                                    }}
                                  >
                                    <ArrowLeft size={14} /> {t('Continue shopping at', 'यहाँ खरीदारी जारी रखें:', 'এখানে কেনাকাটা চালিয়ে যান:')} {prevStockistObj.name}
                                  </button>
                                )}
                                <h3 style={{ fontSize: '0.95rem', marginBottom: '0.75rem' }}>{t('Select Local Grocery Store', 'स्थानीय किराना दुकान चुनें', 'স্থানীয় মুদি দোকান বেছে নিন')}</h3>
                              </>
                            );
                          })()}

                          {/* Shop search box */}
                          <div style={{ position: 'relative', marginBottom: '0.75rem' }}>
                            <input 
                              type="text" 
                              className="text-input" 
                              style={{ fontSize: '0.75rem', padding: '0.4rem 0.75rem 0.4rem 2rem', width: '100%' }}
                              placeholder={t('Search shops by name...', 'नाम से दुकानें खोजें...', 'নাম দিয়ে দোকান খুঁজুন...')}
                              value={shopSearchQuery}
                              onChange={e => setShopSearchQuery(e.target.value)}
                            />
                            <Search size={14} style={{ position: 'absolute', left: '0.65rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                          </div>

                          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                            {customerStockists
                              .filter(s => s.name.toLowerCase().includes(shopSearchQuery.toLowerCase()))
                              .map(s => {
                                const isOpen = s.is_shop_open !== undefined ? s.is_shop_open : true;

                                const productCountLabel = (s.product_count !== undefined && s.product_count === 0)
                                  ? t('No items listed yet', 'अभी कोई उत्पाद सूचीबद्ध नहीं', 'এখনও কোনো পণ্য তালিকাভুক্ত নয়')
                                  : `${s.product_count || 0} ${t(plural(s.product_count || 0, 'item', 'items'), 'सामान', 'টি পণ্য')}`;

                                return (
                                  <div key={s.id} className="glass-card" style={{ padding: '0.85rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div style={{ flex: 1, paddingRight: '0.5rem' }}>
                                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                        <h4 style={{ fontSize: '0.85rem', color: 'var(--text-main)', margin: 0 }}>{s.name}</h4>
                                        <span className={`badge ${isOpen ? 'badge-success' : 'badge-danger'}`} style={{ fontSize: '0.55rem', padding: '0.05rem 0.3rem' }}>
                                          {isOpen ? t('Open', 'खुला', 'খোলা') : t('Closed', 'बंद', 'বন্ধ')}
                                        </span>
                                      </div>

                                      <div style={{ display: 'flex', gap: '0.4rem', marginTop: '0.25rem', alignItems: 'center', flexWrap: 'wrap' }}>
                                        {s.rating ? (
                                          <span style={{ fontSize: '0.65rem', color: 'var(--accent)', fontWeight: 'bold' }}>
                                            ⭐ {s.rating} ({s.ratings_count || 0})
                                          </span>
                                        ) : null}
                                        <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>
                                          {productCountLabel}
                                        </span>
                                        {s.delivery_radius_km && (
                                          <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>
                                            • {s.delivery_radius_km}km radius
                                          </span>
                                        )}
                                        {s.min_order_amount && (
                                          <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>
                                            • Min ₹{s.min_order_amount}
                                          </span>
                                        )}
                                      </div>
                                    </div>
                                    <button 
                                      className="btn btn-accent" 
                                      style={{ 
                                        padding: '0.35rem 0.75rem', 
                                        fontSize: '0.75rem', 
                                        whiteSpace: 'nowrap',
                                        opacity: isOpen ? 1 : 0.5,
                                        cursor: isOpen ? 'pointer' : 'not-allowed'
                                      }} 
                                      disabled={!isOpen}
                                      onClick={async () => {
                                        if (!isOpen) {
                                          triggerInfoModal(
                                            t('Shop Closed', 'दुकान बंद है', 'দোকান বন্ধ'),
                                            t(`This shop is closed. It reopens at ${s.opening_time || '09:00'}`, `यह दुकान बंद है। यह ${s.opening_time || '09:00'} पर पुनः खुलती है`, `এই দোকানটি বন্ধ। এটি পুনরায় খোলে ${s.opening_time || '09:00'}-এ`)
                                          );
                                          return;
                                        }
                                        try {
                                          const pRes = await fetch(`${API_BASE}/products?regionId=${currentUser.region_id}&stockistId=${s.id}&customer=true`);
                                          const prods = await pRes.json().catch(() => ({}));
                                          if (Array.isArray(prods) && prods.length === 0) {
                                            triggerInfoModal(
                                              t('No Items', 'कोई सामान नहीं', 'কোনো জিনিসপত্র নেই'),
                                              t('This shop has no items available.', 'इस दुकान में कोई सामान उपलब्ध नहीं है।', 'এই দোকানে কোনো জিনিসপত্র উপলব্ধ নেই।')
                                            );
                                            return;
                                          }
                                        } catch (e) {}
                                        setSelectedStockist(s); 
                                        setPreviousStockistId(null); 
                                      }}
                                    >
                                      {isOpen 
                                        ? t('Shop', 'खरीदारी करें', 'বাজার করুন') 
                                        : `${t('Closed', 'बंद', 'বন্ধ')} • ${s.opening_time || '09:00'}`}
                                    </button>
                                  </div>
                                );
                              })}
                            {customerStockists.length === 0 && (
                              <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', textAlign: 'center', padding: '1rem' }}>
                                {t("No shops are open in your area yet. We're onboarding local stores. Please check back soon.",
                                   "आपके क्षेत्र में अभी कोई दुकान खुली नहीं है। हम स्थानीय दुकानों को जोड़ रहे हैं। कृपया जल्द ही वापस जांचें।",
                                   "আপনার এলাকায় এখনও কোনো দোকান খোলা নেই। আমরা স্থানীয় দোকান অন্তর্ভুক্ত করছি। অনুগ্রহ করে শীঘ্রই আবার দেখুন।")}
                              </p>
                            )}
                          </div>
                        </div>
                      ) : (
                        <>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <button 
                              className="btn btn-secondary" 
                              style={{ padding: '0.25rem 0.5rem', fontSize: '0.7rem' }} 
                              onClick={() => {
                                if (selectedStockist) {
                                  setPreviousStockistId(selectedStockist.id);
                                }
                                setSelectedStockist(null);
                              }}
                            >
                              ← Other Shops
                            </button>
                            <span style={{ fontSize: '0.8rem', color: 'var(--text-main)', fontWeight: 'bold' }}>{selectedStockist.name}</span>
                          </div>

                          {/* Search bar for customer app catalog */}
                          <div style={{ position: 'relative', margin: '0.5rem 0' }}>
                            <input 
                              type="text" 
                              className="text-input" 
                              style={{ fontSize: '0.75rem', padding: '0.4rem 0.75rem 0.4rem 2rem', width: '100%' }}
                              placeholder={t('Search products...', 'उत्पाद खोजें...', 'পণ্য খুঁজুন...')}
                              value={customerSearch}
                              onChange={e => setCustomerSearch(e.target.value)}
                            />
                            <Search size={14} style={{ position: 'absolute', left: '0.65rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                          </div>

                          {/* Catalog List */}
                          <h3 style={{ fontSize: '0.95rem', marginTop: '0.25rem' }}>{t('Popular Staples', 'लोकप्रिय स्टेपल्स', 'রোজকার বাজার')}</h3>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', paddingBottom: currentCart.length > 0 ? '80px' : '0' }}>
                            {customerProducts.filter(p => p.name.toLowerCase().includes(customerSearch.toLowerCase())).map(p => {
                              const isOutOfStock = p.stock_qty <= 0;
                              return (
                                <div key={p.id} className="glass-card" style={{ display: 'flex', flexDirection: 'column', padding: '0.6rem', gap: '0.5rem' }}>
                                  <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', width: '100%' }}>
                                    <ProductImage
                                      src={p.image_url}
                                      alt={p.name}
                                      style={{ width: '56px', height: '56px', borderRadius: '6px', objectFit: 'cover', flexShrink: 0 }}
                                      t={t}
                                    />
                                    <div style={{ flex: 1 }}>
                                      <h4 style={{ fontSize: '0.75rem', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                          {p.name}
                                        </h4>
                                      {p.description && p.description.trim() && p.description.trim().toLowerCase() !== p.name.trim().toLowerCase() && (
                                        <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>{p.description}</div>
                                      )}
                                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginTop: '0.2rem' }}>
                                        <span style={{ fontWeight: 'bold', fontSize: '0.85rem', color: 'var(--text-main)' }}>₹{p.price}</span>
                                        {typeof p.estimated_points === 'number' ? (
                                          <span className="badge badge-success" style={{ fontSize: '0.55rem', padding: '0.1rem 0.25rem' }}>
                                            {t(`Earn ${formatPoints(p.estimated_points)}`, `कमाएं ${formatPoints(p.estimated_points)}`, `অর্জন করুন ${formatPoints(p.estimated_points)}`)}
                                          </span>
                                        ) : (
                                          <span className="badge badge-success" style={{ fontSize: '0.55rem', padding: '0.1rem 0.25rem' }}>
                                            {t('Earn points', 'अंक अर्जित करें', 'পয়েন্ট অর্জন করুন')}
                                          </span>
                                        )}
                                      </div>
                                    </div>
                                    <button 
                                      className="btn btn-accent" 
                                      style={{ padding: '0.3rem 0.5rem', fontSize: '0.7rem', height: '28px', background: isOutOfStock ? 'var(--surface-overlay)' : '', color: isOutOfStock ? 'var(--text-muted)' : '', border: isOutOfStock ? '1px solid var(--border-color)' : '' }}
                                      disabled={isOutOfStock}
                                      onClick={() => addToCart(p)}
                                    >
                                      {isOutOfStock ? t('Out of Stock', 'स्टॉक में नहीं है', 'স্টকে নেই') : <><Plus size={12} /> {t('Add', 'जोड़ें', 'যুক্ত করুন')}</>}
                                    </button>
                                  </div>
                                  {isOutOfStock && (
                                    <AlternativeShops productName={p.name} regionId={currentUser.region_id} excludeStockistId={selectedStockist.id} onStartNewOrder={handleStartNewOrder} />
                                  )}
                                </div>
                              );
                            })}
                            {customerProducts.filter(p => p.name.toLowerCase().includes(customerSearch.toLowerCase())).length === 0 && (
                              <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', textAlign: 'center', padding: '1rem' }}>{t('No products found', 'कोई उत्पाद नहीं मिला', 'কোনো পণ্য পাওয়া যায়নি')}</p>
                            )}
                          </div>
                        </>
                      )}

                    </>
                  )}

                  {customerAppTab === 'cart' && (
                    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', gap: '0.75rem', position: 'relative' }}>
                      {/* Cart Header */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', paddingBottom: '0.5rem', borderBottom: '1px solid var(--border-color)' }}>
                        <button onClick={() => setCustomerAppTab('store')} style={{ background: 'none', border: 'none', color: 'var(--text-main)', cursor: 'pointer' }}>
                          <ArrowLeft size={20} />
                        </button>
                        <h2 style={{ fontSize: '1.1rem', margin: 0 }}>{t('Your Cart', 'आपका कार्ट', 'আপনার কার্ট')}</h2>
                      </div>

                      {currentCart.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '2rem 1rem', color: 'var(--text-muted)' }}>
                          <p>{t('Your cart is empty.', 'आपका कार्ट खाली है।', 'আপনার কার্ট খালি।')}</p>
                          <button className="btn btn-primary" style={{ marginTop: '1rem' }} onClick={() => setCustomerAppTab('store')}>
                            {t('Browse Shops', 'दुकानें ब्राउज़ करें', 'দোকান ব্রাউজ করুন')}
                          </button>
                        </div>
                      ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', flex: 1, gap: '1rem' }}>
                          {/* Segment Picker for Pickup/Delivery */}
                          <div style={{ display: 'flex', background: 'var(--surface-overlay)', borderRadius: '8px', padding: '0.2rem', gap: '0.2rem' }}>
                            <button
                              type="button"
                              onClick={() => setCartFulfillment('PICKUP')}
                              style={{
                                flex: 1, padding: '0.6rem', fontSize: '0.8rem', fontWeight: 'bold', borderRadius: '6px', border: 'none', cursor: 'pointer',
                                background: cartFulfillment === 'PICKUP' ? 'var(--primary)' : 'transparent', color: cartFulfillment === 'PICKUP' ? 'var(--on-primary)' : 'var(--text-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.35rem'
                              }}
                            >
                              <Key size={16} />
                              {t('Store Pickup', 'स्टोर पिकअप', 'দোকান থেকে পিকআপ')}
                            </button>
                            {(() => {
                              const storeCount = new Set(currentCart.map(i => i.stockistId)).size;
                              const multiStore = storeCount > 1;
                              const stockist = customerStockists.find(s => s.id === (currentCart[0]?.stockistId));
                              const region = stockist ? regions.find(r => r.id === stockist.region_id) : null;
                              const feeKnown = region && region.delivery_fee !== undefined && region.delivery_fee !== null;
                              const disabledReason = multiStore ? t('Multi-store orders: pickup only', 'मल्टी-स्टोर: केवल पिकअप', 'একাধিক দোকান: শুধুমাত্র পিকআপ') : (!feeKnown ? t('Home delivery is not available for this shop yet', 'इस दुकान के लिए होम डिलीवरी अभी उपलब्ध नहीं है', 'এই দোকানের জন্য এখনও হোম ডেলিভারি উপলব্ধ নয়') : '');
                              const isDisabled = multiStore || !feeKnown;
                              return (
                                <button
                                  type="button" disabled={isDisabled} onClick={() => !isDisabled && setCartFulfillment('DELIVERY')}
                                  title={disabledReason}
                                  style={{
                                    flex: 1, padding: '0.6rem', fontSize: '0.8rem', fontWeight: 'bold', borderRadius: '6px', border: 'none',
                                    cursor: isDisabled ? 'not-allowed' : 'pointer', opacity: isDisabled ? 0.4 : 1,
                                    background: cartFulfillment === 'DELIVERY' ? 'var(--primary)' : 'transparent', color: cartFulfillment === 'DELIVERY' ? 'var(--on-primary)' : 'var(--text-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.35rem'
                                  }}
                                >
                                  <Truck size={16} />
                                  {t('Home Delivery', 'होम डिलीवरी', 'হোম ডেলিভারি')}
                                  {isDisabled && <span style={{ fontSize: '0.55rem', display: 'block' }}>({disabledReason})</span>}
                                </button>
                              );
                            })()}
                          </div>

                          {/* Items List */}
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            {currentCart.map(item => (
                              <div key={`${item.product.id}-${item.stockistId}`} className="glass-card" style={{ padding: '0.75rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', flex: 1, paddingRight: '0.5rem' }}>
                                  <span style={{ fontWeight: 'bold', fontSize: '0.85rem' }}>{item.product.name}</span>
                                  <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>{item.stockistName}</span>
                                  <span style={{ fontSize: '0.85rem', color: 'var(--accent)', fontWeight: 'bold' }}>₹{item.product.price}</span>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', background: 'var(--surface-overlay)', borderRadius: '6px', padding: '0.25rem 0.5rem' }}>
                                  <button onClick={() => updateCartQty(item.product.id, item.stockistId, -1)} style={{ background: 'none', border: 'none', color: 'var(--text-main)', cursor: 'pointer', padding: '0.25rem' }}><Minus size={14} /></button>
                                  <span style={{ fontWeight: 'bold', fontSize: '0.9rem', width: '20px', textAlign: 'center' }}>{item.quantity}</span>
                                  <button onClick={() => updateCartQty(item.product.id, item.stockistId, 1)} style={{ background: 'none', border: 'none', color: 'var(--text-main)', cursor: 'pointer', padding: '0.25rem' }}><Plus size={14} /></button>
                                </div>
                              </div>
                            ))}
                          </div>

                          {/* Compulsory Pickup Slot Picker (PICKUP only, per store) */}
                          {(() => {
                            if (cartFulfillment !== 'PICKUP') return null;
                            const groups = {};
                            currentCart.forEach(item => { if (!groups[item.stockistId]) groups[item.stockistId] = item.stockistName; });
                            const groupEntries = Object.entries(groups);
                            return (
                              <div className="pickup-slot-picker-block" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', border: slotError ? '1px solid var(--danger)' : '1px solid var(--border-color)', borderRadius: '8px', padding: '1rem', backgroundColor: 'var(--surface-overlay)' }}>
                                <div className="pickup-slot-label" style={{ fontSize: '0.9rem', color: slotError ? 'var(--danger)' : 'white', display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 'bold' }}>
                                  <Clock size={14} /> {t('Select Pickup Slot (Required)', 'पिकअप समय चुनें (आवश्यक)', 'পিকআপ সময় নির্বাচন করুন (প্রয়োজনীয়)')}
                                </div>
                                {groupEntries.length === 0 ? (
                                  <div style={{ color: 'var(--danger-text)', fontSize: '0.8rem', padding: '0.25rem 0' }}>Could not determine which shop this order is from. Please remove and re-add your items.</div>
                                ) : (
                                  groupEntries.map(([sid, sName]) => {
                                    const stockist = customerStockists.find(s => s.id === sid) || { id: sid, opening_time: '08:00', closing_time: '20:00', prep_eta_minutes: 10 };
                                    let SLOTS = [];
                                    let slotErr = null;
                                    try { SLOTS = getAvailableSlots(stockist); } catch (err) { slotErr = err; }
                                    if (slotErr) return <div key={sid} style={{ fontSize: '0.8rem', color: 'var(--danger-text)', padding: '0.2rem 0' }}><strong>{sName}:</strong> Could not load pickup times.</div>;
                                    if (!SLOTS || SLOTS.length === 0) return <div key={sid} style={{ fontSize: '0.8rem', color: 'var(--danger-text)', padding: '0.2rem 0' }}><strong>{sName}:</strong> This shop has no pickup times available. Please choose Home Delivery or try another shop.</div>;
                                    return (
                                      <div key={sid} style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{sName}:</div>
                                        <select className="text-input" style={{ fontSize: '0.85rem', padding: '0.6rem' }} value={cartPickupSlots[sid] || ''} onChange={e => { setCartPickupSlots(prev => ({ ...prev, [sid]: e.target.value })); setSlotError(false); }}>
                                          <option value="">{t('-- Pick a time slot --', '-- समय स्लॉट चुनें --', '-- সময় স্লট বেছে নিন --')}</option>
                                          {SLOTS.map(slot => <option key={slot.value} value={slot.value}>{slot.label}</option>)}
                                        </select>
                                      </div>
                                    );
                                  })
                                )}
                              </div>
                            );
                          })()}

                          {/* Complete your order with... Suggestions */}
                          {(() => {
                            const cartProductIds = new Set(currentCart.map(i => i.product.id));
                            const suggestions = customerProducts
                              .filter(p => !cartProductIds.has(p.id))
                              .filter(p => p.is_active !== false && p.is_sellable !== false)
                              .slice(0, 8);
                            
                            if (suggestions.length === 0) return null;
                            
                            return (
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                <h3 style={{ fontSize: '0.9rem', margin: '0.5rem 0 0.25rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                  {t('Complete your order with', 'अपना ऑर्डर पूरा करें', 'আপনার অর্ডার সম্পূর্ণ করুন')}
                                </h3>
                                <div style={{ display: 'flex', gap: '0.5rem', overflowX: 'auto', paddingBottom: '0.25rem' }}>
                                  {suggestions.map(p => (
                                    <div key={p.id} style={{ minWidth: '110px', flexShrink: 0, background: 'var(--surface-overlay)', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '0.5rem' }}>
                                      <div style={{ width: '100%', aspectRatio: '1', backgroundColor: 'var(--surface-overlay)', borderRadius: '4px', overflow: 'hidden', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        <ProductImage
                                          src={p.image_url}
                                          alt={p.name}
                                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                          t={t}
                                        />
                                      </div>
                                      <div style={{ fontSize: '0.75rem', fontWeight: 600, marginTop: '0.25rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.name}</div>
                                      {p.description && <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.description}</div>}
                                      <div style={{ fontSize: '0.75rem', color: 'var(--accent)' }}>₹{p.price}</div>
                                      <button
                                        className="btn btn-secondary"
                                        style={{ width: '100%', marginTop: '0.3rem', padding: '0.2rem', fontSize: '0.7rem' }}
                                        onClick={() => addToCart(p)}
                                      >
                                        + {t('Add', 'जोड़ें', 'যোগ করুন')}
                                      </button>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            );
                          })()}

                          {/* Delivery Address (DELIVERY only) */}
                          {cartFulfillment === 'DELIVERY' && (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '1rem', backgroundColor: 'var(--surface-overlay)' }}>
                              <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 'bold' }}>
                                {t('Delivery Address', 'डिलीवरी का पता', 'ডেলিভারি ঠিকানা')} <span style={{ color: 'var(--danger-text)' }}>*</span>
                              </label>
                              <textarea
                                className="text-input" style={{ height: '70px', fontSize: '0.85rem', width: '100%', resize: 'none' }}
                                placeholder={t('Enter delivery address (minimum 5 characters)...', 'डिलीवरी पता दर्ज करें (कम से कम 5 अक्षर)...', 'ডেলিভারি ঠিকানা লিখুন (কমপক্ষে ৫টি অক্ষর)...')}
                                value={deliveryAddress !== undefined && deliveryAddress !== '' ? deliveryAddress : (profileAddress || currentUser?.address || '')}
                                onChange={e => setDeliveryAddress(e.target.value)}
                              />
                              {((deliveryAddress !== undefined && deliveryAddress !== '' ? deliveryAddress : (profileAddress || currentUser?.address || '')).trim().length < 5) && (
                                <small style={{ color: 'var(--danger-text)', fontSize: '0.7rem' }}>
                                  {t('Address must be at least 5 characters', 'पता कम से कम 5 अक्षरों का होना चाहिए', 'ঠিকানা কমপক্ষে ৫টি অক্ষরের হতে হবে')}
                                </small>
                              )}
                            </div>
                          )}

                          {/* Coupons Section */}
                          {(() => {
                            const storeCount = new Set(currentCart.map(i => i.stockistId)).size;
                            const isSectionDisabled = cartFulfillment === 'DELIVERY' || storeCount > 1;
                            const genericCoupons = availableRewards?.generic || [];
                            
                            if (genericCoupons.length === 0) {
                              return (
                                <div className="glass-card" style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.6rem', marginBottom: '0.5rem', border: '1px dashed var(--border-color)' }}>
                                  <h3 style={{ fontSize: '0.95rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', margin: 0 }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                      <Gift size={16} color="var(--primary)" />
                                      {t('Coupons', 'कूपन', 'কুপন')}
                                    </div>
                                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 'normal' }}>
                                      {formatPoints(customerBalance)} {t('available', 'उपलब्ध', 'উপলব্ধ')}
                                    </span>
                                  </h3>
                                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textAlign: 'center', padding: '1rem' }}>
                                    {t('No coupons available right now.', 'अभी कोई कूपन उपलब्ध नहीं है।', 'এই মুহূর্তে কোনো কুপন উপলব্ধ নেই।')}
                                  </div>
                                </div>
                              );
                            }

                            const sortedCoupons = [...genericCoupons].sort((a, b) => {
                              const isLocked = (coupon) => {
                                if (coupon.is_active === false) return true;
                                if (customerBalance < coupon.point_cost) return true;
                                if (coupon.min_order_value && cartSubtotal < coupon.min_order_value) return true;
                                
                                const latestMatch = (customerOrders || []).filter(o => o.status !== 'CANCELLED' && o.coupon_reward_id === coupon.id).sort((x, y) => new Date(y.created_at) - new Date(x.created_at))[0];
                                if (latestMatch) {
                                  if (coupon.cooldown_type === 'ONCE') return true;
                                  if (coupon.cooldown_type === 'DAYS') {
                                    const cd = parseInt(coupon.cooldown_days, 10);
                                    if (cd > 0 && new Date() < new Date(new Date(latestMatch.created_at).getTime() + cd * 24 * 60 * 60 * 1000)) return true;
                                  }
                                }
                                return false;
                              };
                              const aUsable = !isLocked(a);
                              const bUsable = !isLocked(b);
                              if (aUsable !== bUsable) return aUsable ? -1 : 1;
                              return b.value_rupees - a.value_rupees;
                            });

                            const displayCoupons = couponsExpanded ? sortedCoupons : sortedCoupons.slice(0, 3);
                            const appliedDisc = appliedCouponId && genericCoupons.find(c => c.id === appliedCouponId)
                              ? Math.min(genericCoupons.find(c => c.id === appliedCouponId).value_rupees, cartSubtotal)
                              : 0;

                            return (
                              <div className="glass-card" style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.6rem', marginBottom: '0.5rem' }}>
                                <h3 style={{ fontSize: '0.95rem', margin: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                    <Gift size={16} color="var(--primary)" />
                                    {t('Coupons', 'कूपन', 'কুপন')}
                                  </div>
                                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 'normal' }}>
                                    {formatPoints(customerBalance)} {t('available', 'उपलब्ध', 'উপলব্ধ')}
                                  </span>
                                </h3>
                                
                                {isSectionDisabled && (
                                  <div style={{ fontSize: '0.75rem', color: 'var(--warning-text)' }}>
                                    {t('Coupons work on single-shop Store Pickup orders.', 'कूपन सिंगल-शॉप स्टोर पिकअप ऑर्डर पर काम करते हैं।', 'কুপন সিঙ্গেল-শপ স্টোর পিকআপ অর্ডারে কাজ করে।')}
                                  </div>
                                )}

                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', opacity: isSectionDisabled ? 0.55 : 1 }}>
                                  {displayCoupons.map(coupon => {
                                    let isLocked = false;
                                    let lockMessage = null;

                                    if (customerBalance < coupon.point_cost) {
                                      isLocked = true;
                                      lockMessage = t('Need', 'जरूरत है', 'প্রয়োজন') + ' ' + formatPoints(coupon.point_cost) + t('. You have ', '. आपके पास है ', '. আপনার আছে ') + formatPoints(customerBalance) + '.';
                                    } else if (coupon.min_order_value && cartSubtotal < coupon.min_order_value) {
                                      isLocked = true;
                                      const diff = (coupon.min_order_value - cartSubtotal);
                                      lockMessage = t('Add ₹', '₹', '₹') + diff + t(' more to use this coupon', ' और जोड़ें इस कूपन का उपयोग करने के लिए', ' আরও যোগ করুন এই কুপনটি ব্যবহার করতে');
                                    } else {
                                      const latestMatch = (customerOrders || []).filter(o => o.status !== 'CANCELLED' && o.coupon_reward_id === coupon.id).sort((x, y) => new Date(y.created_at) - new Date(x.created_at))[0];
                                      if (latestMatch) {
                                        if (coupon.cooldown_type === 'ONCE') {
                                          isLocked = true;
                                          lockMessage = t('Already used', 'पहले ही उपयोग किया जा चुका है', 'ইতিমধ্যেই ব্যবহৃত');
                                        } else if (coupon.cooldown_type === 'DAYS') {
                                          const cd = parseInt(coupon.cooldown_days, 10);
                                          if (cd > 0) {
                                            const nextAllowed = new Date(new Date(latestMatch.created_at).getTime() + cd * 24 * 60 * 60 * 1000);
                                            if (new Date() < nextAllowed) {
                                              isLocked = true;
                                              lockMessage = t('Available again in', 'फिर से उपलब्ध', 'আবার উপলব্ধ') + ' ' + cd + ' ' + t('days', 'दिनों में', 'দিনে');
                                            }
                                          }
                                        }
                                      }
                                    }
                                    
                                    if (coupon.is_active === false) {
                                      isLocked = true;
                                    }

                                    const isApplied = appliedCouponId === coupon.id;
                                    
                                    let terms = [];
                                    if (coupon.min_order_value) terms.push(t('Min order ₹', 'न्यूनतम ऑर्डर ₹', 'ন্যূনতম অর্ডার ₹') + coupon.min_order_value);
                                    if (coupon.valid_until) terms.push(t('Until ', 'तक ', 'পর্যন্ত ') + new Date(coupon.valid_until).toLocaleDateString());
                                    const termsString = terms.join(' · ');

                                    return (
                                      <div 
                                        key={coupon.id}
                                        role="group"
                                        aria-label={coupon.name}
                                        tabIndex={0}
                                        style={{
                                          display: 'flex', 
                                          alignItems: 'stretch',
                                          borderRadius: '8px',
                                          background: isApplied ? 'var(--success-glow)' : 'var(--surface-overlay)',
                                          border: isApplied ? '1px solid var(--accent)' : '1px solid var(--border-color)',
                                          opacity: (isLocked && !isApplied) || coupon.is_active === false ? 0.55 : 1,
                                          overflow: 'hidden'
                                        }}
                                      >
                                        <div style={{ 
                                          minWidth: '64px', 
                                          background: 'var(--success-glow)', 
                                          display: 'flex', 
                                          alignItems: 'center', 
                                          justifyContent: 'center', 
                                          padding: '0.5rem',
                                          borderRight: '1px dashed var(--border-color)'
                                        }}>
                                          <span style={{ color: 'var(--accent)', fontWeight: 'bold', fontSize: '1.05rem' }}>−₹{coupon.value_rupees}</span>
                                        </div>
                                        <div style={{ flex: 1, padding: '0.6rem', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                                          <div style={{ fontSize: '0.85rem', fontWeight: 'bold', color: 'var(--text-main)' }}>{coupon.name}</div>
                                          <div style={{ fontSize: '0.7rem', color: 'var(--accent)' }}>
                                            {t('Uses ', 'उपयोग ', 'ব্যবহার ')}{formatPoints(coupon.point_cost)}
                                          </div>
                                          {termsString && (
                                            <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: '0.1rem' }}>
                                              {termsString}
                                            </div>
                                          )}
                                          {isLocked && lockMessage && !isApplied && (
                                            <div style={{ fontSize: '0.65rem', color: 'var(--warning-text)', marginTop: '0.2rem' }}>
                                              {lockMessage}
                                            </div>
                                          )}
                                        </div>
                                        <div style={{ padding: '0.6rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                          {isApplied ? (
                                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.2rem' }}>
                                              <div style={{ display: 'flex', alignItems: 'center', gap: '0.2rem', color: 'var(--accent)', fontSize: '0.75rem', fontWeight: 'bold' }}>
                                                <Check size={14} /> {t('Applied', 'लागू', 'প্রয়োগ করা হয়েছে')}
                                              </div>
                                              {!isSectionDisabled && (
                                                <button 
                                                  onClick={() => setAppliedCouponId(null)}
                                                  style={{ background: 'none', border: 'none', color: 'var(--text-muted)', fontSize: '0.7rem', cursor: 'pointer', textDecoration: 'underline' }}
                                                >
                                                  {t('Remove', 'हटाएं', 'সরান')}
                                                </button>
                                              )}
                                            </div>
                                          ) : (
                                            <button 
                                              className="btn btn-primary"
                                              style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem' }}
                                              disabled={isLocked || isSectionDisabled}
                                              onClick={() => setAppliedCouponId(coupon.id)}
                                            >
                                              {t('Apply', 'लागू करें', 'প্রয়োগ করুন')}
                                            </button>
                                          )}
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                                
                                {sortedCoupons.length > 3 && (
                                  <button 
                                    onClick={() => setCouponsExpanded(!couponsExpanded)}
                                    style={{ background: 'none', border: 'none', color: 'var(--text-muted)', fontSize: '0.8rem', cursor: 'pointer', padding: '0.2rem', marginTop: '0.2rem' }}
                                  >
                                    {couponsExpanded ? t('Show less', 'कम दिखाएं', 'কম দেখান') : t('Show all (', 'सभी दिखाएं (', 'সব দেখান (') + sortedCoupons.length + ')'}
                                  </button>
                                )}
                                
                                {appliedDisc > 0 && (
                                  <div style={{ fontSize: '0.75rem', color: 'var(--accent)', textAlign: 'center', marginTop: '0.2rem' }}>
                                    {t('You save ₹', 'आप बचाते हैं ₹', 'আপনি সংরক্ষণ করেন ₹')}{appliedDisc}{t(' with this coupon', ' इस कूपन के साथ', ' এই কুপনের সাথে')}
                                  </div>
                                )}
                              </div>
                            );
                          })()}

                          {/* Payment Method Selector */}
                          <div className="glass-card" style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.6rem', marginBottom: '0.5rem' }}>
                            <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.4rem', margin: 0 }}>
                              <CreditCard size={16} color="var(--primary)" />
                              {t('Payment Method', 'भुगतान विधि', 'পেমেন্ট পদ্ধতি')}
                            </label>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                              <button
                                type="button"
                                className="btn"
                                style={{
                                  padding: '0.65rem 0.5rem',
                                  fontSize: '0.8rem',
                                  display: 'flex',
                                  flexDirection: 'column',
                                  alignItems: 'center',
                                  gap: '0.2rem',
                                  background: checkoutPaymentMethod === 'PAY_AT_HANDOVER' ? 'var(--primary)' : 'var(--surface-overlay)',
                                  color: checkoutPaymentMethod === 'PAY_AT_HANDOVER' ? 'var(--on-primary)' : 'var(--text-main)',
                                  border: checkoutPaymentMethod === 'PAY_AT_HANDOVER' ? '2px solid var(--primary)' : '1px solid var(--border-color)',
                                  borderRadius: '8px'
                                }}
                                onClick={() => setCheckoutPaymentMethod('PAY_AT_HANDOVER')}
                              >
                                <div style={{ fontWeight: 600 }}>{t('Pay at handover', 'हैंडओवर पर भुगतान करें', 'হস্তান্তরে পেমেন্ট করুন')}</div>
                                <div style={{ fontSize: '0.65rem', opacity: 0.85 }}>{t('Cash or UPI', 'नकद या UPI', 'নগদ বা UPI')}</div>
                              </button>

                              <button
                                type="button"
                                className="btn"
                                disabled={paymentsMode === 'off'}
                                style={{
                                  padding: '0.65rem 0.5rem',
                                  fontSize: '0.8rem',
                                  display: 'flex',
                                  flexDirection: 'column',
                                  alignItems: 'center',
                                  gap: '0.2rem',
                                  background: checkoutPaymentMethod === 'ONLINE' ? 'var(--primary)' : 'var(--surface-overlay)',
                                  color: checkoutPaymentMethod === 'ONLINE' ? 'var(--on-primary)' : (paymentsMode === 'off' ? 'var(--text-muted)' : 'var(--text-main)'),
                                  border: checkoutPaymentMethod === 'ONLINE' ? '2px solid var(--primary)' : '1px solid var(--border-color)',
                                  borderRadius: '8px',
                                  opacity: paymentsMode === 'off' ? 0.6 : 1,
                                  cursor: paymentsMode === 'off' ? 'not-allowed' : 'pointer'
                                }}
                                onClick={() => {
                                  if (paymentsMode !== 'off') setCheckoutPaymentMethod('ONLINE');
                                }}
                              >
                                <div style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                                  {t('Pay online', 'ऑनलाइन भुगतान करें', 'অনলাইনে পেমেন্ট করুন')}
                                </div>
                                {paymentsMode === 'off' ? (
                                  <span className="badge badge-secondary" style={{ fontSize: '0.6rem', padding: '0.1rem 0.35rem' }}>
                                    {t('Coming soon', 'जल्द आ रहा है', 'শীঘ্রই আসছে')}
                                  </span>
                                ) : (
                                  <div style={{ fontSize: '0.65rem', opacity: 0.85 }}>
                                    {paymentsMode === 'test' ? t('Razorpay (Test)', 'रेज़रपे (परीक्षण)', 'রেজারপে (টেস্ট)') : t('Razorpay Instant', 'रेज़रपे तत्काल', 'রেজারপে তাত্ক্ষণিক')}
                                  </div>
                                )}
                              </button>
                            </div>
                          </div>

                          {/* Bill Summary */}
                          <div className="glass-card" style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            {isDevMode && (<div style={{color:'cyan',fontSize:'0.6rem'}}>dev: fulfilment={cartFulfillment} · shops={Object.keys(cartPickupSlots).length}</div>)}
                            <h3 style={{ fontSize: '0.95rem', marginBottom: '0.25rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>{t('Bill Summary', 'बिल विवरण', 'বিলের সারাংশ')}</h3>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                              <span>{t('Subtotal', 'उप-योग', 'উপ-মোট')}</span>
                              <span>₹{cartSubtotal.toFixed(2)}</span>
                            </div>
                            {cartFulfillment === 'DELIVERY' && (
                              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                                <span>{t('Delivery Fee', 'डिलिवरी शुल्क', 'ডেলিভারি চার্জ')}</span>
                                <span>₹{cartDeliveryFee.toFixed(2)}</span>
                              </div>
                            )}
                            {couponDiscount > 0 && (
                              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--accent)' }}>
                                <span>{t('Coupon Discount', 'कूपन छूट', 'কুপন ডিসকাউন্ট')}</span>
                                <span>-₹{couponDiscount.toFixed(2)}</span>
                              </div>
                            )}
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                              <span>{t('Est. Rewards', 'अनुमानित पुरस्कार', 'সম্ভাব‍্য পয়েন্ট')}</span>
                              <span style={{ color: 'var(--accent)', fontWeight: 'bold' }}>+{formatPoints(estimatedEarnPoints)}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.05rem', fontWeight: 'bold', borderTop: '1px solid var(--border-color)', paddingTop: '0.5rem', marginTop: '0.25rem', color: 'var(--text-main)' }}>
                              <span>{t('Total', 'कुल', 'মোট')}</span>
                              <span>₹{cartTotal.toFixed(2)}</span>
                            </div>
                            <div style={{ fontSize: '0.7rem', color: 'var(--warning-text)', marginTop: '0.5rem', textAlign: 'center', lineHeight: '1.4' }}>
                              {t('Note: In case of cancellation, a platform commission is retained as a fee.', 'ध्यान दें: रद्दीकरण के मामले में, शुल्क के रूप में प्लेटफ़ॉर्म कमीशन बरकरार रखा जाता है।', 'দ্রষ্টব্য: বাতিলের ক্ষেত্রে, একটি প্ল্যাটফর্ম কমিশন ফি হিসাবে বজায় রাখা হয়।')}
                            </div>
                          </div>
                        </div>
                      )}
                      
                      {/* Fixed Place Order Button */}
                      {currentCart.length > 0 && (
                        <div style={{ position: 'sticky', bottom: '-1rem', margin: '1rem -1rem -1rem -1rem', background: 'var(--bg-surface)', padding: '1rem', borderTop: '1px solid var(--border-color)', zIndex: 'var(--z-sheet)' }}>
                          {(() => {
                            const activeDeliveryAddr = (deliveryAddress !== undefined && deliveryAddress !== '' ? deliveryAddress : (profileAddress || currentUser?.address || '')).trim();
                            const isDeliveryDisabled = cartFulfillment === 'DELIVERY' && activeDeliveryAddr.length < 5;
                            return (
                              <button 
                                className="btn" 
                                style={{ width: '100%', fontSize: '0.95rem', padding: '0.85rem', border: slotError ? '2px solid var(--danger)' : undefined, opacity: isDeliveryDisabled ? 0.6 : 1 }} 
                                onClick={handleCheckout}
                                disabled={isDeliveryDisabled}
                              >
                                {checkoutPaymentMethod === 'ONLINE'
                                  ? <><CreditCard size={16} style={{ marginRight: '0.4rem' }} />{t('Proceed to Pay Online', 'ऑनलाइन भुगतान के लिए आगे बढ़ें', 'অনলাইন পেমেন্টে এগিয়ে যান')}</>
                                  : (cartFulfillment === 'PICKUP'
                                      ? <><Key size={16} style={{ marginRight: '0.4rem' }} />{t('Place Pickup Order', 'पिकअप ऑर्डर दें', 'পিকআপ অর্ডার দিন')}</>
                                      : <><Truck size={16} style={{ marginRight: '0.4rem' }} />{t('Place Delivery Order (COD)', 'डिलीवरी ऑर्डर (COD)', 'ডেলিভারি অর্ডার (COD)')}</>
                                    )
                                }
                              </button>
                            );
                          })()}
                        </div>
                      )}
                    </div>
                  )}

                  {(customerAppTab === 'pointshop' || customerAppTab === 'rewards') && (() => {
                          const cableItems = availableRewards?.cable || [];
                          const broadbandItems = availableRewards?.broadband || [];
                          const genericItems = availableRewards?.generic || [];
                          const emptyReasons = availableRewards?.empty_reasons || {};
                          const bindingsObj = availableRewards?.bindings || {};

                          const handleRedeemPackage = (pkg, partner) => {
                            if (customerBalance < pkg.point_cost) {
                              showToast(`Need ${formatPoints(pkg.point_cost)}. You have ${formatPoints(customerBalance)}`, 'error');
                              return;
                            }

                            triggerConfirmModal(
                              t('Redeem Package', 'पैकेज रिडीम करें', 'প্যাকেজ রিডিম করুন'),
                              t(
                                `Redeem ${formatPoints(pkg.point_cost)} for ${pkg.name}?`,
                                `क्या आप ${pkg.name} के लिए ${formatPoints(pkg.point_cost)} रिडीम करना चाहते हैं?`,
                                `আপনি কি ${pkg.name} এর জন্য ${formatPoints(pkg.point_cost)} রিডিম করতে চান?`
                              ),
                              async () => {
                                try {
                                  const res = await fetch(`${API_BASE}/ledger/redeem`, {
                                    method: 'POST',
                                    headers: { 'Content-Type': 'application/json' },
                                    body: JSON.stringify({
                                      customerId: currentUser.id,
                                      amount: pkg.point_cost,
                                      redemptionType: pkg.service_type,
                                      partner_package_id: pkg.service_type === 'generic' ? undefined : pkg.id,
                                      generic_reward_id: pkg.service_type === 'generic' ? pkg.id : undefined
                                    })
                                  });

                                  const data = await res.json().catch(() => ({}));
                                  if (res.ok) {
                                    setRedemptionSuccessModal({
                                      partnerName: partner.display_name,
                                      pkgName: pkg.name
                                    });
                                    loadCustomerData();
                                    fetchAvailableRewards();
                                  } else {
                                    showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
                                  }
                                } catch (err) {
                                  showToast('Redemption error', 'error');
                                }
                              },
                              false,
                              t('Redeem', 'रिडीम', 'রিডিম'),
                              t('Cancel', 'रद्द करें', 'বাতিল')
                            );
                          };

                          const durationLabel = (days) => {
                            const n = Number(days);
                            if (n === 30) return t('1 month', '1 महीना', '1 মাস');
                            if (n === 90) return t('3 months', '3 महीने', '3 মাস');
                            if (n === 180) return t('6 months', '6 महीने', '6 মাস');
                            if (n === 365) return t('1 year', '1 साल', '1 বছর');
                            return t(`${n} days`, `${n} दिन`, `${n} দিন`);
                          };

                          const renderRewardSection = (title, color, items, emptyReason, partnerName, serviceTypeKey) => {
                            const isCable = serviceTypeKey === 'cable';
                            const typeLabelEn = isCable ? 'cable' : 'broadband';
                            const typeLabelHi = isCable ? 'केबल' : 'ब्रॉडबैंड';
                            const typeLabelBn = isCable ? 'কেবল' : 'ব্রডব্যান্ড';

                            return (
                              <div style={{ marginBottom: '1.25rem' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.5rem' }}>
                                  <div style={{ width: '3px', height: '14px', borderRadius: '2px', background: color }} />
                                  <span style={{ fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--text-main)' }}>{title}</span>
                                </div>

                                {emptyReason ? (
                                  <div style={{ padding: '0.85rem', borderRadius: '10px', background: 'var(--surface-overlay)', border: '1px dashed var(--border-color)', fontSize: '0.7rem', color: 'var(--text-muted)', lineHeight: 1.4, marginBottom: items.length > 0 ? '0.75rem' : '0' }}>
                                    {emptyReason === 'no_binding' && (
                                      <span>
                                        {t(
                                          `Link a ${typeLabelEn} partner in My Profile to redeem your points for bill discounts.`,
                                          `बिल छूट के लिए अपने पॉइंट्स रिडीम करने के लिए 'मेरी प्रोफ़ाइल' में एक ${typeLabelHi} पार्टनर लिंक करें।`,
                                          `বিল ডিসকাউন্টের জন্য আপনার পয়েন্ট রিডিম করতে 'আমার প্রোফাইল'-এ একটি ${typeLabelBn} পার্টনার লিঙ্ক করুন।`
                                        )}
                                      </span>
                                    )}
                                    {emptyReason === 'partner_inactive' && (
                                      <span>
                                        {t(
                                          `Your ${typeLabelEn} provider (${partnerName || t('your provider', 'आपका प्रदाता', 'আপনার প্রদানকারী')}) is currently paused. Please contact Beniffy support or select a different provider in Profile > Partners.`,
                                          `आपका ${typeLabelHi} प्रदाता (${partnerName || t('आपका प्रदाता', 'आपका प्रदाता', 'আপনার প্রদানকারী')}) वर्तमान में रुका हुआ है। कृपया बेनिफ़ी सहायता से संपर्क करें या प्रोफाइल > पार्टनर्स में एक अलग प्रदाता चुनें।`,
                                          `আপনার ${typeLabelBn} প্রদানকারী (${partnerName || t('আপনার প্রদানকারী', 'आपका प्रदाता', 'আপনার প্রদানকারী')}) বর্তমানে সাময়িকভাবে বন্ধ রয়েছে। অনুগ্রহ করে বেনিফি সহায়তার সাথে যোগাযোগ করুন অথবা প্রোফাইল > পার্টনার্সে অন্য প্রদানকারী বাছুন।`
                                        )}
                                      </span>
                                    )}
                                    {emptyReason === 'no_packages' && (
                                      <span>
                                        {t(
                                          "Your provider hasn't added recharge packages yet. They'll appear here once available.",
                                          "आपके प्रदाता ने अभी तक रिचार्ज पैकेज नहीं जोड़े हैं। उपलब्ध होने पर वे यहां दिखाई देंगे।",
                                          "আপনার প্রদানকারী এখনও রিচার্জ প্যাকেজ যোগ করেননি। উপলব্ধ হলে সেগুলি এখানে দেখাবে।"
                                        )}
                                      </span>
                                    )}
                                  </div>
                                ) : null}
                                {items.length > 0 && (
                                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                    {items.map(entry => {
                                      const pkg = entry.package;
                                      const partner = entry.partner;
                                      const canAfford = customerBalance >= pkg.point_cost;
                                      const isTimed = pkg.service_type !== 'generic' && (pkg.is_timed || (pkg.duration_days && pkg.duration_days > 0));
                                      const activeStatuses = ['PENDING_ADMIN_APPROVAL', 'APPROVED', 'APPROVED_AWAITING_PARTNER', 'DISPUTED', 'FULFILLED'];
                                      const baseLock = (customerRedemptions || []).find(r => 
                                        r.partner_package_id === pkg.id && 
                                        activeStatuses.includes(r.status)
                                      );

                                      let isLocked = false;
                                      let lockMessage = null;
                                      
                                      if (pkg.service_type === 'generic') {
                                        if (pkg.cooldown_type === 'ONCE') {
                                          if (baseLock) {
                                            isLocked = true;
                                            lockMessage = t('Already redeemed', 'पहले ही भुनाया जा चुका है', 'ইতিমধ্যেই রিডিম করা হয়েছে');
                                          }
                                        } else if (pkg.cooldown_type === 'DAYS') {
                                          if (baseLock && baseLock.next_redemption_allowed_at && new Date(baseLock.next_redemption_allowed_at) > new Date()) {
                                            isLocked = true;
                                            const daysLeft = Math.ceil((new Date(baseLock.next_redemption_allowed_at) - new Date()) / (1000 * 60 * 60 * 24));
                                            lockMessage = t(`Available again in ${daysLeft} days`, 
                                                             `${daysLeft} दिनों में फिर से उपलब्ध`, 
                                                             `আবার ${daysLeft} দিনের মধ্যে উপলব্ধ`);
                                          }
                                        }
                                      } else {
                                        if (baseLock && baseLock.next_redemption_allowed_at && new Date(baseLock.next_redemption_allowed_at) > new Date()) {
                                          isLocked = true;
                                          const daysLeft = Math.ceil((new Date(baseLock.next_redemption_allowed_at) - new Date()) / (1000 * 60 * 60 * 24));
                                          lockMessage = t(`Available again in ${daysLeft} days`, 
                                                             `${daysLeft} दिनों में फिर से उपलब्ध`, 
                                                             `আবার ${daysLeft} দিনের মধ্যে উপলব্ধ`);
                                        }
                                      }
                                      
                                      let bottomText = null;
                                      if (pkg.service_type === 'generic') {
                                        let durText = '';
                                        if (pkg.cooldown_type === 'ONCE') durText = t('One-time', 'एक बार', 'এককালীন');
                                        else if (pkg.cooldown_type === 'DAYS') durText = t('Repeat after', 'के बाद दोहराएं', 'পরে পুনরাবৃত্তি করুন') + ' ' + durationLabel(pkg.cooldown_days);
                                        
                                        let untilText = '';
                                        if (pkg.valid_until) {
                                          untilText = t('Until', 'तक', 'পর্যন্ত') + ' ' + new Date(pkg.valid_until).toLocaleDateString();
                                        }
                                        
                                        if (durText || untilText) {
                                          bottomText = (
                                            <span style={{ fontSize: '0.65rem', color: 'var(--accent)' }}>
                                              &middot; {[durText, untilText].filter(Boolean).join(' • ')}
                                            </span>
                                          );
                                        }
                                      } else {
                                        bottomText = (
                                          <span style={{ fontSize: '0.65rem', color: 'var(--accent)' }}>
                                            &middot; {durationLabel(pkg.duration_days || 30)}
                                          </span>
                                        );
                                      }

                                      return (
                                        <div
                                          key={pkg.id}
                                          style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '0.65rem',
                                            padding: '0.65rem 0.75rem',
                                            borderRadius: '10px',
                                            background: canAfford ? 'var(--bg-surface-elevated)' : 'var(--surface-overlay)',
                                            border: `1px solid ${canAfford ? color + '33' : 'var(--surface-overlay)'}`,
                                            opacity: canAfford ? 1 : 0.55,
                                            transition: 'transform 0.2s, background-color 0.2s, opacity 0.2s'
                                          }}
                                        >
                                          <div style={{ flexShrink: 0, width: '32px', display: 'flex', justifyContent: 'center' }}>
                                            {isCable ? <Tv size={20} style={{ color }} /> : <Signal size={20} style={{ color }} />}
                                          </div>
                                          <div style={{ flex: 1, minWidth: 0 }}>
                                            <div style={{ fontSize: '0.75rem', fontWeight: '600', color: 'var(--text-main)', lineHeight: 1.2, display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                                              <span>{pkg.name}</span>
                                              {isTimed && (
                                                <span className="badge badge-primary" style={{ fontSize: '0.55rem', padding: '0.05rem 0.35rem' }}>
                                                  ⏱ {pkg.duration_days} {t('Days', 'दिन', 'দিন')}
                                                </span>
                                              )}
                                            </div>
                                            {pkg.description && (
                                              <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>{pkg.description}</div>
                                            )}
                                            <div style={{ fontSize: '0.6rem', color: 'var(--secondary)', marginTop: '0.15rem' }}>
                                              {t(`from ${partner.display_name}`, `प्रदाता: ${partner.display_name}`, `প্রদানকারী: ${partner.display_name}`)}
                                            </div>
                                            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginTop: '0.2rem' }}>
                                              <span style={{ fontSize: '0.7rem', fontWeight: 'bold', color }}>{formatPoints(pkg.point_cost)}</span>
                                              <span style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>
                                                {t(`worth ₹${pkg.face_value_rupees}`, `मूल्य ₹${pkg.face_value_rupees}`, `মূল্য ₹${pkg.face_value_rupees}`)}
                                              </span>
                                              {bottomText}
                                            </div>
                                            {isLocked && (
                                              <div style={{ fontSize: '0.65rem', color: 'var(--accent)', marginTop: '0.2rem' }}>
                                                {lockMessage}
                                              </div>
                                            )}
                                          </div>
                                          <button
                                            id={`redeem-${pkg.id}`}
                                            disabled={!canAfford || isLocked || emptyReason === 'no_binding'}
                                            onClick={() => handleRedeemPackage(pkg, partner)}
                                            title={emptyReason === 'no_binding' ? t('Requires a linked partner', 'लिंक किया गया पार्टनर आवश्यक है', 'একটি লিঙ্ক করা পার্টনার প্রয়োজন') : undefined}
                                            style={{
                                              flexShrink: 0,
                                              padding: '0.35rem 0.6rem',
                                              fontSize: '0.65rem',
                                              fontWeight: 'bold',
                                              borderRadius: '8px',
                                              border: 'none',
                                              cursor: (!canAfford || isLocked || emptyReason === 'no_binding') ? 'not-allowed' : 'pointer',
                                              background: (!canAfford || isLocked || emptyReason === 'no_binding') ? 'var(--border-color)' : color,
                                              color: (!canAfford || isLocked || emptyReason === 'no_binding') ? 'var(--text-muted)' : 'white',
                                              transition: 'transform 0.2s, background-color 0.2s, opacity 0.2s'
                                            }}
                                          >
                                            {t('Redeem', 'रिडीम', 'রিডিম')}
                                          </button>
                                        </div>
                                      );
                                    })}
                                  </div>
                                )}
                              </div>
                            );
                          };

                          return (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                              {/* Header Hero */}
                              <div style={{ background: 'var(--bg-surface-elevated)', border: '1px solid var(--border-color)', borderRadius: '14px', padding: '1rem', textAlign: 'center' }}>
                                <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '0.2rem' }}>{t('Your Balance', 'आपका बैलेंस', 'আপনার ব্যালেন্স')}</div>
                                <div style={{ fontSize: '2rem', fontWeight: '800', color: 'var(--text-main)', lineHeight: 1 }}>{formatPoints(customerBalance)}</div>
                                <div style={{ fontSize: '0.6rem', color: 'var(--secondary)', marginTop: '0.35rem' }}>{t('Redeemable across Beniffy broadband, wifi, and cable TV plans', 'बेनिफ़ी ब्रॉडबैंड, वाईफाई और केबल टीवी प्लान में रिडीम करने योग्य', 'বেনিফি ব্রডব্যান্ড, ওয়াইফাই এবং কেবল টিভি প্ল্যানে রিডিম করার যোগ্য')}</div>
                              </div>

                              {/* Refer a friend Tile */}
                              <div className="referral-tile" style={{ background: 'var(--bg-surface-elevated)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '0.85rem' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem' }}>
                                  <Share2 size={16} style={{ color: 'var(--success-text)' }} />
                                  <span style={{ fontSize: '0.8rem', fontWeight: 'bold', color: 'var(--text-main)' }}>
                                    {t('Refer a friend', 'रेफर करें और कमाएं', 'বন্ধুকে রেফার করুন')}
                                  </span>
                                </div>
                                <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginBottom: '0.5rem', lineHeight: 1.3 }}>
                                  {t(
                                    'Share your code with friends. You both get +50 points when they complete their first order!',
                                    'अपने दोस्तों के साथ अपना कोड साझा करें। उनके पहला ऑर्डर पूरा करने पर आप दोनों को +50 अंक मिलते हैं!',
                                    'বন্ধুদের সাথে আপনার কোড শেয়ার করুন। তাদের প্রথম অর্ডার সম্পন্ন হলে আপনারা দুজনই +৫০ পয়েন্ট পাবেন!'
                                  )}
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'var(--surface-overlay)', padding: '0.5rem 0.75rem', borderRadius: '8px', border: '1px dashed rgba(34,197,94,0.4)' }}>
                                  <div>
                                    <div style={{ fontSize: '0.55rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>{t('Your Referral Code', 'आपका रेफरल कोड', 'আপনার রেফারেল কোড')}</div>
                                    <div style={{ fontSize: '1.1rem', fontWeight: 'bold', letterSpacing: '0.1em', color: 'var(--success-text)' }}>
                                      {currentUser?.referral_code || '------'}
                                    </div>
                                  </div>
                                  <button
                                    onClick={() => {
                                      if (currentUser?.referral_code) {
                                        navigator.clipboard.writeText(currentUser.referral_code);
                                        showToast(t('Referral code copied!', 'रेफरल कोड कॉपी हो गया!', 'রেফারেল কোড কপি হয়েছে!'));
                                      }
                                    }}
                                    style={{ background: 'rgba(34,197,94,0.1)', border: '1px solid #22c55e', color: 'var(--success-text)', padding: '0.3rem 0.6rem', borderRadius: '6px', fontSize: '0.65rem', cursor: 'pointer', fontWeight: '600' }}
                                  >
                                    {t('Copy Code', 'कोड कॉपी करें', 'কোড কপি করুন')}
                                  </button>
                                </div>
                              </div>

                              {/* Cable Recharges Section */}
                              {renderRewardSection(
                                t('Cable Recharges', 'केबल रिचार्ज', 'কেবল রিচার্জ'),
                                'var(--primary)',
                                cableItems,
                                emptyReasons.cable,
                                bindingsObj.cable_partner_name,
                                'cable'
                              )}

                              {/* Broadband Recharges Section */}
                              {renderRewardSection(
                                t('Broadband Recharges', 'ब्रॉडबैंड रिचार्ज', 'ব্রডব্যান্ড রিচার্জ'),
                                'var(--primary)',
                                broadbandItems,
                                emptyReasons.broadband,
                                bindingsObj.broadband_partner_name,
                                'broadband'
                              )}
                              {/* My Redemptions Section */}
                              <div style={{ marginTop: '0.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.75rem' }}>
                                  <div style={{ width: '3px', height: '14px', borderRadius: '2px', background: 'var(--primary)' }} />
                                  <span style={{ fontSize: '0.8rem', fontWeight: 'bold', color: 'var(--text-main)' }}>
                                    {t('My Redemptions', 'मेरे रिडेम्पशन', 'আমার রিডেম্পশন')}
                                  </span>
                                </div>
                                {customerRedemptions.length === 0 ? (
                                  <div style={{ padding: '1rem', borderRadius: '10px', background: 'var(--surface-overlay)', border: '1px dashed var(--border-color)', fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'center' }}>
                                    {t("You haven't redeemed any rewards yet.", "आपने अभी तक कोई इनाम भुनाया नहीं है।", "আপনি এখনও কোনো পুরষ্কার রিডিম করেননি।")}
                                  </div>
                                ) : (
                                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                                    {customerRedemptions.map(item => {
                                      const partnerDisplayName = item.partner_display_name || item.partner_name || t('Partner', 'साझेदार', 'পার্টনার');
                                      let statusLabel = item.status;
                                      if (item.status === 'PENDING_ADMIN_APPROVAL') {
                                        statusLabel = t('Waiting for Beniffy approval', 'बेनिफ़ी की मंजूरी का इंतजार', 'বেনিফি অনুমোদনের জন্য অপেক্ষা করা হচ্ছে');
                                      } else if (item.status === 'APPROVED_AWAITING_PARTNER') {
                                        statusLabel = t(`${partnerDisplayName} will contact you soon`, `${partnerDisplayName} आपसे जल्द ही संपर्क करेंगे`, `${partnerDisplayName} শীঘ্রই আপনার সাথে যোগাযোগ করবে`);
                                      } else if (item.status === 'FULFILLED') {
                                        statusLabel = t('Delivered ✓', 'डिलिवर हुआ ✓', 'ডেলিভার করা হয়েছে ✓');
                                      } else if (item.status === 'REJECTED') {
                                        statusLabel = t('Rejected. Points refunded', 'अस्वीकृत. अंक वापस किए गए', 'বাতিল. পয়েন্ট ফেরত দেওয়া হয়েছে');
                                      } else if (item.status === 'DISPUTED') {
                                        statusLabel = t('Under review', 'समीक्षाधीन', 'পর্যালোচনাধীন');
                                      }

                                      const statusColor = item.status === 'FULFILLED' ? '#22c55e' : item.status === 'REJECTED' ? '#9ca3af' : item.status === 'APPROVED_AWAITING_PARTNER' ? '#3b82f6' : '#eab308';
                                      
                                      let timestamp = item.created_at;
                                      if (item.status === 'APPROVED_AWAITING_PARTNER' && item.approved_at) timestamp = item.approved_at;
                                      else if (item.status === 'FULFILLED' && item.fulfilled_at) timestamp = item.fulfilled_at;
                                      else if (item.status === 'REJECTED' && item.rejected_at) timestamp = item.rejected_at;
                                      else if (item.status === 'DISPUTED' && item.disputed_at) timestamp = item.disputed_at;

                                      const formattedTime = timestamp ? new Date(timestamp).toLocaleString() : '';

                                      return (
                                        <div key={item.id} className="glass-card" style={{ padding: '0.75rem 0.85rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                          <div>
                                            <div style={{ fontSize: '0.8rem', fontWeight: 'bold', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.35rem', flexWrap: 'wrap' }}>
                                              <span>{item.package_name || 'Package'}</span>
                                              {item.partner_id !== 'GENERIC' && (
                                                <span className="badge badge-primary" style={{ fontSize: '0.55rem', padding: '0.05rem 0.35rem' }}>
                                                  ⏱ {durationLabel(item.package_duration_days || 30)}
                                                </span>
                                              )}
                                              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 'normal' }}>• {partnerDisplayName}</span>
                                            </div>
                                            <div style={{ fontSize: '0.7rem', color: statusColor, marginTop: '0.2rem', fontWeight: '600' }}>
                                              {statusLabel}
                                            </div>
                                            {formattedTime && (
                                              <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
                                                {formattedTime}
                                              </div>
                                            )}
                                          </div>
                                          <div style={{ textAlign: 'right' }}>
                                            <div style={{ fontSize: '0.85rem', fontWeight: 'bold', color: 'var(--primary)' }}>
                                              -{formatPoints(item.points_deducted || item.amount || 0)}
                                            </div>
                                          </div>
                                        </div>
                                      );
                                    })}
                                  </div>
                                )}
                              </div>

                              <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)', textAlign: 'center', borderTop: '1px solid var(--border-color)', paddingTop: '0.75rem' }}>
                                {t(
                                  'Points earned from Beniffy grocery orders · Redeemable on Beniffy services and as coupons at checkout · Non-transferable',
                                  'बेनिफ़ी ग्रोसरी ऑर्डर से अर्जित पॉइंट्स · बेनिफ़ी सेवाओं पर और चेकआउट के समय कूपन के रूप में रिडीम करने योग्य · अहस्तांतरणीय',
                                  'বেনিফি মুদিখানা অর্ডার থেকে অর্জিত পয়েন্ট · বেনিফি পরিষেবা এবং চেকআউটের সময় কুপন হিসেবে রিডিম করার যোগ্য · হস্তান্তরযোগ্য নয়'
                                )}
                              </div>
                            </div>
                          );
                        })()}

                  {customerAppTab === 'ledger' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                      {/* Points Balance Card (Moderated) */}
                      <div className="points-glow-box" style={{ padding: '1.25rem 0.75rem', borderRadius: '12px', textAlign: 'center' }}>
                        <span style={{ fontSize: '0.75rem', color: 'var(--on-primary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                          {t('ACCUMULATED LOYALTY POINTS', 'संचित लॉयल्टी पॉइंट्स', 'সঞ্চিত লয়্যালটি পয়েন্ট')}
                        </span>
                        <h1 style={{ fontSize: '1.75rem', margin: '0.25rem 0', color: 'var(--on-primary)', fontWeight: 'bold' }}>{formatPoints(customerBalance)}</h1>
                        {customerHeldBalance > 0 && (
                          <p style={{ fontSize: '0.75rem', color: 'var(--on-primary)', fontWeight: 600, margin: '0.25rem 0 0' }}>
                            {formatPoints(customerHeldBalance)} {t('pending bill verification', 'बिल सत्यापन लंबित', 'বিল যাচাই মুলতুবি')}
                          </p>
                        )}
                        <p style={{ fontSize: '0.75rem', color: 'var(--on-primary)', margin: '0.25rem 0 0' }}>
                          {t('Closed-loop points redeemable in the Rewards tab.', 'पुरस्कार टैब में रिडीम करने योग्य पॉइंट्स।', 'রিওয়ার্ডস ট্যাবে রিডিম করার যোগ্য পয়েন্ট।')}
                        </p>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.4rem' }}>
                        <h3 style={{ fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.35rem', margin: 0 }}>
                          <TrendingUp size={14} style={{ color: 'var(--primary)' }} />
                          {t('Points History', 'पॉइंट इतिहास', 'পয়েন্ট ইতিহাস')}
                        </h3>
                        <button 
                          className="btn btn-secondary" 
                          style={{ padding: '0.25rem 0.5rem', fontSize: '0.65rem', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}
                          onClick={() => setShowFraudReportModal(true)}
                        >
                          <ShieldAlert size={12} style={{ color: 'var(--warning-text)' }} />
                          {t('Report a problem', 'समस्या रिपोर्ट करें', 'সমস্যা রিপোর্ট করুন')}
                        </button>
                      </div>
                      {customerHeldBalance > 0 && (
                        <p style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>
                          {t('Points are added to your balance once the store\'s bill is verified.',
                             'स्टोर का बिल सत्यापित होने के बाद पॉइंट्स आपके बैलेंस में जुड़ जाते हैं।',
                             'দোকানের বিল যাচাই হওয়ার পরে পয়েন্ট আপনার ব্যালেন্সে যোগ হয়।')}
                        </p>
                      )}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        {customerLedger.filter(l => !(l.type === 'EARN_HELD' && l.billing_sync_status === 'RELEASED')).map(l => (
                          <div key={l.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.45rem 0', borderBottom: '1px dashed var(--border-color)', fontSize: '0.7rem' }}>
                            <div>
                              <div style={{ fontWeight: '600', color: 'var(--text-main)' }}>{l.description}</div>
                              <div style={{ color: 'var(--text-muted)', fontSize: '0.6rem' }}>{new Date(l.created_at).toLocaleDateString()}</div>
                            </div>
                            <div style={{ fontWeight: 'bold', color: ledgerAmountColor(l), fontSize: '0.8rem', textAlign: 'right' }}>
                              {l.amount > 0 ? '+' : ''}{formatPoints(l.amount)}
                              {l.type === 'EARN_HELD' && (
                                <div style={{ fontSize: '0.55rem', color: 'var(--warning-text)', fontWeight: 'normal' }}>{t('pending', 'लंबित', 'মুলতুবি')}</div>
                              )}
                              {l.type === 'MANUAL_CREDIT' && (
                                <div style={{ fontSize: '0.55rem', color: ledgerAmountColor(l), fontWeight: 'normal' }}>{t('from admin', 'एडमिन से', 'অ্যাডমিন থেকে')}</div>
                              )}
                            </div>
                          </div>
                        ))}
                        {customerLedger.length === 0 && (
                          <p style={{ color: 'var(--text-muted)', fontSize: '0.7rem', textAlign: 'center' }}>
                            {t('No transactions recorded.', 'कोई लेन-देन दर्ज नहीं है।', 'কোনো লেনদেন রেকর্ড করা হয়নি।')}
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  {customerAppTab === 'orders' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                      <h3 style={{ fontSize: '0.85rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.4rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                        <ArrowRightLeft size={14} style={{ color: 'var(--primary)' }} />
                        {t('My Orders', 'मेरे ऑर्डर', 'আমার অর্ডার')}
                      </h3>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        {customerOrders.map(o => {
                          const isPrepElapsed = prepElapsedOrders.includes(o.id);
                          return (
                            <div key={o.id} className="glass-card" style={{ padding: '0.65rem', fontSize: '0.7rem', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem', flexWrap: 'wrap' }}>
                                <span style={{ fontWeight: 'bold' }}>{t('Order', 'ऑर्डर', 'অর্ডার')} #{o.id.substring(2).toUpperCase()}</span>
                                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.2rem', maxWidth: '100%' }}>
                                  <div style={{ display: 'flex', gap: '0.25rem', alignItems: 'center', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                                    <span key={o.status} className={`badge ${o.status === 'DELIVERED' ? 'badge-success' : o.status === 'CANCELLED' ? 'badge-danger' : o.status === 'CONFIRMING' ? 'badge-primary' : 'badge-warning'} status-badge-glow`}>
                                      {o.status === 'CONFIRMING' ? t('Received', 'प्राप्त', 'গৃহীত') : formatOrderStatusDisplay(o.status, o.fulfillment_type)}
                                    </span>
                                    {renderCustomerPaymentBadge(o)}
                                  </div>
                                  {(() => {
                                    const isConfirming = o.status === 'CONFIRMING';
                                    const hasDeadline = !!o.cancel_deadline;
                                    const deadlineMs = hasDeadline ? new Date(o.cancel_deadline).getTime() : 0;
                                    const isWithinWindow = isConfirming && hasDeadline && nowTick < deadlineMs;
                                    if (!isWithinWindow) return null;
                                    const diffSecs = Math.max(0, Math.floor((deadlineMs - nowTick) / 1000));
                                    const mins = Math.floor(diffSecs / 60);
                                    const secs = diffSecs % 60;
                                    const mmss = `${mins}:${secs < 10 ? '0' : ''}${secs}`;
                                    return (
                                      <span style={{ fontSize: '0.62rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                                        {t(`Free cancel: ${mmss} left`, `निःशुल्क रद्द: ${mmss} बचे हैं`, `ফ্রি বাতিল: ${mmss} বাকি`)}
                                      </span>
                                    );
                                  })()}
                                </div>
                              </div>
                              <div style={{ color: 'var(--text-muted)' }}>{t('Store', 'दुकान', 'দোকান')}: {o.stockist_name}</div>
                              <div style={{ color: 'var(--text-muted)', fontSize: '0.625rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                {o.fulfillment_type === 'DELIVERY' ? (
                                  <>
                                    <Truck size={12} />
                                    <span>{t('Home delivery', 'होम डिलीवरी', 'হোম ডেলিভারি')}</span>
                                  </>
                                ) : (
                                  <>
                                    <Store size={12} />
                                    <span>{t('Pickup', 'पिकअप', 'পিকআপ')}{formatPickupSlotDisplay(o.pickup_slot) ? ` · ${formatPickupSlotDisplay(o.pickup_slot)}` : ''}</span>
                                  </>
                                )}
                              </div>

                              {/* Static slot display + Change Slot button inside orders list if pickup is chosen */}
                              {o.status !== 'DELIVERED' && o.fulfillment_type === 'PICKUP' && (
                                <div style={{ border: '1px dashed var(--border-color)', borderRadius: '6px', padding: '0.5rem', marginTop: '0.25rem', background: 'var(--surface-overlay)', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>
                                      {t('Selected Slot:', 'चुना गया स्लॉट:', 'নির্ধারিত স্লট:')} <strong style={{ color: 'var(--text-main)' }}>{formatPickupSlotDisplay(o.pickup_slot) || t('None', 'कोई नहीं', 'কোনোটি না')}</strong>
                                    </span>
                                    
                                    {!['READY', 'DELIVERED', 'CANCELLED'].includes(o.status) && (
                                      <button
                                        className="btn btn-secondary"
                                        style={{ padding: '0.1rem 0.35rem', fontSize: '0.55rem', minHeight: '20px', height: '20px' }}
                                        onClick={() => setChangingSlotOrderId(changingSlotOrderId === o.id ? null : o.id)}
                                      >
                                        {t('Change Slot', 'स्लॉट बदलें', 'স্লট পরিবর্তন')}
                                      </button>
                                    )}
                                  </div>

                                  {changingSlotOrderId === o.id && (() => {
                                    const stockist = customerStockists.find(s => s.id === o.stockist_id) || { opening_time: '08:00', closing_time: '20:00', prep_eta_minutes: 10 };
                                    const SLOTS = getAvailableSlots(stockist);
                                    return (
                                      <div style={{ marginTop: '0.2rem' }}>
                                        <select className="text-input" 
                                          style={{ fontSize: '0.65rem', }}
                                          value={o.pickup_slot || ''}
                                          onChange={e => {
                                            handleSavePickupSlot(o.id, e.target.value);
                                            setChangingSlotOrderId(null);
                                          }}
                                        >
                                          <option value="">{t('-- Choose Pickup Slot --', '-- पिकअप स्लॉट चुनें --', '-- পিকআপ স্লট নির্বাচন করুন --')}</option>
                                          {SLOTS.map(slot => (
                                            <option key={slot.value} value={slot.value}>{slot.label}</option>
                                          ))}
                                        </select>
                                      </div>
                                    );
                                  })()}
                                </div>
                              )}

                              {o.status !== 'DELIVERED' && o.status !== 'CANCELLED' && (
                                <div style={{ background: 'var(--surface-overlay)', padding: '0.35rem', borderRadius: '4px', border: '1px dashed var(--border-color)', fontSize: '0.65rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                  <Key size={12} style={{ color: 'var(--primary)' }} />
                                  <span>{o.fulfillment_type === 'DELIVERY' ? t('Delivery PIN:', 'डिलीवरी पिन:', 'ডেলিভারি পিন:') : t('Pickup PIN:', 'पिकअप पिन:', 'পিকআপ কোড:')} <strong style={{ color: 'var(--text-main)', letterSpacing: '0.05em' }}>{o.pickup_pin || '1234'}</strong></span>
                                </div>
                              )}

                              {(() => {
                                if (['DELIVERED', 'CANCELLED'].includes(o.status) || o.payment_status !== 'UNPAID') return null;
                                const upiUri = getShopUpiUri(o, customerStockists);
                                if (!upiUri) return null;
                                return (
                                  <div style={{ marginTop: '0.35rem', marginBottom: '0.35rem', padding: '0.5rem', background: 'var(--surface-overlay)', borderRadius: '6px', border: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                                    <a 
                                      href={upiUri}
                                      className="btn btn-primary upi-pay-link"
                                      style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.35rem', padding: '0.35rem 0.6rem', fontSize: '0.72rem', fontWeight: 600 }}
                                    >
                                      <CreditCard size={13} /> {t(`Pay ₹${getOrderAmountToPay(o)} by UPI`, `UPI द्वारा ₹${getOrderAmountToPay(o)} का भुगतान करें`, `UPI দিয়ে ₹${getOrderAmountToPay(o)} পেমেন্ট করুন`)}
                                    </a>
                                    <div style={{ fontSize: '0.62rem', color: 'var(--text-muted)', textAlign: 'center', lineHeight: 1.3 }}>
                                      {t('Pay the shop directly. The shop confirms when it receives the money.', 'दुकानदार को सीधे भुगतान करें। पैसा मिलने पर दुकानदार पुष्टि करेगा।', 'দোকানদারকে সরাসরি পেমেন্ট করুন। টাকা পেলে দোকানদার নিশ্চিত করবেন।')}
                                    </div>
                                  </div>
                                );
                              })()}

                              {renderCancelButtonOrClosed(o)}

                              {/* §F19: No-show alert for missed pickup */}
                              {o.status === 'READY' && o.fulfillment_type === 'PICKUP' && isPickupSlotPassed(o.pickup_slot, nowTick) && (
                                <button
                                  className="btn btn-secondary"
                                  style={{ width: '100%', padding: '0.35rem', fontSize: '0.65rem', marginTop: '0.2rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.25rem', background: 'rgba(245,158,11,0.1)', color: 'var(--warning-text)', border: '1px solid var(--warning)' }}
                                  onClick={() => setNoShowAlert({ orderId: o.id, canReschedule: !o.reschedule_used })}
                                >
                                  <AlertTriangle size={12} /> {t('Missed Pickup? Report & Reschedule', 'पिकअप छूट गया? रिशेड्यूल', 'পিকআপ মিস? পুনরায় নির্ধারণ')}
                                </button>
                              )}

                              {/* §H: One-way delivery switch */}
                              {o.fulfillment_type === 'PICKUP' && o.status !== 'DELIVERED' && o.status !== 'CANCELLED' && o.status !== 'CONFIRMING' ? (
                                <div>
{(() => {
                                    const stockist = customerStockists.find(s => s.id === o.stockist_id);
                                    const region = stockist ? regions.find(r => r.id === stockist.region_id) : null;
                                    const deliveryFeeVal = region && region.delivery_fee !== undefined && region.delivery_fee !== null ? parseFloat(region.delivery_fee) : null;
                                    const isDisabled = deliveryFeeVal === null;
                                    return (
                                      <button 
                                        className="btn btn-secondary" 
                                        disabled={isDisabled}
                                        style={{ width: '100%', padding: '0.35rem', fontSize: '0.65rem', marginTop: '0.5rem', opacity: isDisabled ? 0.5 : 1, cursor: isDisabled ? 'not-allowed' : 'pointer' }}
                                        onClick={() => !isDisabled && triggerConfirmModal(
                                          t('Switch to Delivery', 'डिलिवरी पर स्विच करें', 'ডেলিভারিতে পরিবর্তন করুন'),
                                          t('Are you sure you want to switch to delivery? A delivery fee of ₹', 'क्या आप डिलीवरी पर स्विच करना चाहते हैं? आपके ऑर्डर में ₹', 'আপনি কি নিশ্চিত যে আপনি ডেলিভারিতে পরিবর্তন করতে চান? আপনার অর্ডারে ₹') + deliveryFeeVal + t(' will be added to your order.', ' का डिलीवरी शुल्क जोड़ा जाएगा।', ' ডেলিভারি ফি যোগ করা হবে।'),
                                          () => handleSwitchToDelivery(o.id),
                                          false,
                                          t('Yes, Switch', 'हाँ, स्विच करें', 'হ্যাঁ, পরিবর্তন করুন'),
                                          t('No', 'नहीं', 'না')
                                        )}
                                      >
                                        {t('Switch to Delivery', 'डिलिवरी पर स्विच करें', 'ডেলিভারি মোডে যান')} {!isDisabled && `(+₹${deliveryFeeVal})`}
                                      </button>
                                    );
                                  })()}
                                </div>
                              ) : null}

                              <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '0.4rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.3rem' }}>
                                <span>{renderCustomerPaymentText(o)}</span>
                                
                                <div style={{ display: 'flex', gap: '0.25rem', alignItems: 'center' }}>
                                  {!['DELIVERED', 'CANCELLED', 'NO_SHOW'].includes(o.status) && (
                                    <button 
                                      className="badge badge-primary" 
                                      style={{ border: 'none', cursor: 'pointer', background: 'rgba(59,130,246,0.1)', color: 'var(--primary)', padding: '0.2rem 0.4rem', fontSize: '0.6rem', display: 'flex', alignItems: 'center', gap: '0.15rem' }}
                                      onClick={() => { setTrackingOrder(o); setCustomerAppTab('track'); }}
                                    >
                                      <MapPin size={10} /> {t('Track', 'ट्रैक', 'ট্র্যাক')}
                                    </button>
                                  )}
                                  <button 
                                    className="badge badge-primary" 
                                    style={{ border: 'none', cursor: 'pointer', padding: '0.2rem 0.4rem', fontSize: '0.6rem', display: 'flex', alignItems: 'center', gap: '0.15rem' }}
                                    onClick={() => handleReorder(o)}
                                  >
                                    <RefreshCw size={10} /> {t('Reorder', 'पुनः ऑर्डर', 'রিঅর্ডার')}
                                  </button>

                                  {devToolsEnabled && (
                                    <button 
                                      className="badge badge-success" 
                                      style={{ border: 'none', cursor: 'pointer', background: 'var(--success-glow)', color: 'var(--success-text)', padding: '0.2rem 0.4rem', fontSize: '0.6rem', display: 'flex', alignItems: 'center', gap: '0.15rem' }}
                                      onClick={() => setSimulatedWaMessage({
                                        orderId: o.id,
                                        customerName: currentUser.name,
                                        stockistName: o.stockist_name,
                                        totalPrice: o.total_price,
                                        pickupPin: o.pickup_pin,
                                        points: o.pointsCredited || o.points_credited || 0,
                                        subtotal: o.subtotal,
                                        fulfillmentType: o.fulfillment_type
                                      })}
                                    >
                                      <MessageSquare size={10} /> {t('Alert', 'अलर्ट', 'প্রিভিউ')}
                                    </button>
                                  )}

                                  {o.status === 'DELIVERED' ? (
                                    <button 
                                      className="badge badge-success" 
                                      style={{ border: 'none', cursor: 'pointer', padding: '0.2rem 0.4rem', fontSize: '0.6rem' }}
                                      onClick={() => {
                                        setSubmittingFeedbackOrder(o);
                                        setFeedbackRating(5);
                                        setFeedbackReason('');
                                      }}
                                    >
                                      Rate Shop
                                    </button>
                                  ) : (
                                    <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>{new Date(o.created_at).toLocaleDateString()}</span>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                        {customerOrders.length === 0 && (
                          <p style={{ color: 'var(--text-muted)', fontSize: '0.7rem', textAlign: 'center' }}>
                            {t('No orders placed yet.', 'कोई ऑर्डर अभी तक नहीं किया गया है।', 'কোনো অর্ডার এখনো করা হয়নি।')}
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Customer Rating Modal Overlay */}
                  {submittingFeedbackOrder && submittingFeedbackOrder.customer_id === currentUser.id && (
                    <div style={{ position: 'absolute', inset: 0, background: 'var(--bg-main)', zIndex: 'var(--z-sheet-raised)', display: 'flex', flexDirection: 'column', padding: '1.5rem', justifyContent: 'center' }}>
                      <div className="glass-card" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <h3 style={{ fontSize: '1.1rem', color: 'var(--text-main)' }}>Rate Grocery Store (§11)</h3>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Rate service quality at {submittingFeedbackOrder.stockist_name}</p>
                        
                        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
                          {[1,2,3,4,5].map(star => (
                            <span 
                              key={star} 
                              style={{ fontSize: '1.5rem', cursor: 'pointer', color: star <= feedbackRating ? 'var(--warning)' : 'var(--text-muted)' }}
                              onClick={() => setFeedbackRating(star)}
                            >
                              ★
                            </span>
                          ))}
                        </div>

                        <div className="input-group">
                          <label className="input-label">Details / Comment</label>
                          <textarea 
                            className="text-input" 
                            style={{ height: '60px', fontSize: '0.75rem' }} 
                            placeholder="e.g. Fresh potatoes, quick preparation!"
                            value={feedbackReason}
                            onChange={e => setFeedbackReason(e.target.value)}
                          />
                        </div>

                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <button className="btn btn-accent" style={{ flex: 1 }} onClick={() => handleSaveFeedback('CUSTOMER')}>
                            Submit Rating
                          </button>
                          <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setSubmittingFeedbackOrder(null)}>
                            Cancel
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Customer Redemption Success Modal Overlay */}
                  {redemptionSuccessModal && (
                    <div style={{ position: 'absolute', inset: 0, background: 'var(--bg-main)', zIndex: 'var(--z-sheet-raised)', display: 'flex', flexDirection: 'column', padding: '1.5rem', justifyContent: 'center', alignItems: 'center' }}>
                      <div className="glass-card" style={{ padding: '1.5rem', textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '1rem', width: '100%', maxWidth: '300px' }}>
                        <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'rgba(16,185,129,0.2)', border: '2px solid var(--accent)', color: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto' }}>
                          <Check size={28} />
                        </div>
                        <h3 style={{ fontSize: '1rem', color: 'var(--text-main)', margin: 0 }}>{t('Redemption Requested!', 'रिडेम्पशन का अनुरोध किया गया!', 'রিডিমশন অনুরোধ করা হয়েছে!')}</h3>
                        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', lineHeight: 1.4, margin: 0 }}>
                          {t(
                            `Your partner ${redemptionSuccessModal.partnerName} will contact you soon to activate ${redemptionSuccessModal.pkgName}.`,
                            `आपका प्रदाता ${redemptionSuccessModal.partnerName} शीघ्र ही ${redemptionSuccessModal.pkgName} को सक्रिय करने के लिए आपसे संपर्क करेगा।`,
                            `আপনার প্রদানকারী ${redemptionSuccessModal.partnerName} শীঘ্রই ${redemptionSuccessModal.pkgName} সক্রিয় করতে আপনার সাথে যোগাযোগ করবে।`
                          )}
                        </p>
                        <button className="btn btn-accent" onClick={() => setRedemptionSuccessModal(null)} style={{ width: '100%' }}>
                          {t('Done', 'हो गया', 'সম্পন্ন')}
                        </button>
                      </div>
                    </div>
                  )}

                  {customerAppTab === 'profile' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', paddingBottom: '6rem' }}>
                      <h3 style={{ fontSize: '1rem', fontWeight: 'bold', color: 'var(--text-main)' }}>
                        {t('My Profile', 'मेरा प्रोफाइल', 'আমার প্রোফাইল')}
                      </h3>

                      {/* Inactive Provider Warning Banners */}
                      {(() => {
                        const activeCableId = customerBindings?.cable_partner_id;
                        const activeBroadbandId = customerBindings?.broadband_partner_id;
                        const cablePartnerObj = activeCableId ? (profileAvailablePartners.cable || []).find(p => p.id === activeCableId) : null;
                        const broadbandPartnerObj = activeBroadbandId ? (profileAvailablePartners.broadband || []).find(p => p.id === activeBroadbandId) : null;

                        const isCableInactive = activeCableId && !cablePartnerObj;
                        const isBroadbandInactive = activeBroadbandId && !broadbandPartnerObj;

                        return (
                          <>
                            {isCableInactive && (
                              <div style={{ background: 'var(--danger-bg)', border: '1px solid var(--danger)', color: 'var(--danger-text)', padding: '0.75rem', borderRadius: '8px', fontSize: '0.75rem' }}>
                                {t(
                                  'Your cable provider is currently inactive. Please choose a different provider or wait for their status to update.',
                                  'आपका केबल प्रदाता वर्तमान में निष्क्रिय है। कृपया एक अलग प्रदाता चुनें या उनकी स्थिति अपडेट होने की प्रतीक्षा करें।',
                                  'আপনার ক্যাবল প্রদানকারী বর্তমানে নিষ্ক্রিয়। অনুগ্রহ করে অন্য প্রদানকারী চয়ন করুন বা তাদের স্ট্যাটাস আপডেট হওয়ার অপেক্ষা করুন।'
                                )}
                              </div>
                            )}
                            {isBroadbandInactive && (
                              <div style={{ background: 'var(--danger-bg)', border: '1px solid var(--danger)', color: 'var(--danger-text)', padding: '0.75rem', borderRadius: '8px', fontSize: '0.75rem' }}>
                                {t(
                                  'Your broadband provider is currently inactive. Please choose a different provider or wait for their status to update.',
                                  'आपका ब्रॉडबैंड प्रदाता वर्तमान में निष्क्रिय है। कृपया एक अलग प्रदाता चुनें या उनकी स्थिति अपडेट होने की प्रतीक्षा करें।',
                                  'আপনার ব্রডব্যান্ড প্রদানকারী বর্তমানে নিষ্ক্রিয়। অনুগ্রহ করে অন্য প্রদানকারী চয়ন করুন বা তাদের স্ট্যাটাস আপডেট হওয়ার অপেক্ষা করুন।'
                                )}
                              </div>
                            )}
                          </>
                        );
                      })()}

                      <div className="glass-card" style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                        <div className="input-group">
                          <label className="input-label">{t('Full Name', 'पूरा नाम', 'পুরো নাম')}</label>
                          <input
                            type="text"
                            className="text-input"
                            value={profileName}
                            onChange={e => setProfileName(e.target.value)}
                          />
                        </div>

                        <div className="input-group">
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <label className="input-label">{t('Phone Number', 'फ़ोन नंबर', 'ফোন নম্বর')}</label>
                            <button
                              type="button"
                              className="btn btn-secondary"
                              style={{ padding: '0.15rem 0.4rem', fontSize: '0.65rem' }}
                              onClick={() => { setSelfServiceNewPhone(''); setSelfServiceOtp(''); setSelfServiceNewOtp(''); setSelfServiceOtpSent(false); setShowSelfServicePhoneModal(true); }}
                            >
                              {t('Change Phone Number', 'फ़ोन नंबर बदलें', 'ফোন নম্বর পরিবর্তন করুন')}
                            </button>
                          </div>
                          <input
                            type="text"
                            className="text-input"
                            disabled
                            readOnly
                            value={currentUser.phone}
                            style={{ opacity: 0.7, cursor: 'not-allowed' }}
                          />
                        </div>

                        <div className="input-group">
                          <label className="input-label">{t('Region', 'क्षेत्र', 'অঞ্চল')}</label>
                          <select className="text-input"
                            value={profileRegion || currentUser?.region_id || ''}
                            onChange={async (e) => {
                              const newReg = e.target.value;
                              if (!newReg) return;
                              setProfileRegion(newReg);
                              try {
                                const res = await fetch(`${API_BASE}/customer/region-change`, {
                                  method: 'POST',
                                  headers: { 'Content-Type': 'application/json' },
                                  body: JSON.stringify({ user_id: currentUser.id, new_region_id: newReg })
                                });
                                const data = await res.json().catch(() => ({}));
                                if (res.ok) {
                                  currentUser.region_id = newReg;
                                  if (data.cleared_partner_name) {
                                    showToast(`Region updated. Your binding with ${data.cleared_partner_name} was cleared as they do not serve the new area.`, 'warning');
                                  } else {
                                    showToast('Region updated successfully', 'success');
                                  }
                                } else {
                                  showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
                                }
                              } catch (err) {
                                showToast('Network error updating region', 'error');
                              }
                            }}
                          >
                            {!(profileRegion || currentUser?.region_id) && (
                              <option value="">{t('Choose a region', 'क्षेत्र चुनें', 'অঞ্চল নির্বাচন করুন')}</option>
                            )}
                            {regions.map(r => (
                              <option key={r.id} value={r.id}>{r.name}</option>
                            ))}
                          </select>
                          <p style={{ fontSize: '0.65rem', marginTop: '0.35rem', lineHeight: 1.35 }}>
                            {t(
                              "Changing your region means you'll see shops and offers from the new area. Your points stay with you. Any partner you've selected may not serve the new region. You may need to choose again.",
                              "अपना क्षेत्र बदलने का अर्थ है कि आप नए क्षेत्र की दुकानें और ऑफ़र देखेंगे। आपके पॉइंट्स आपके पास ही रहेंगे। आपका चुना गया पार्टनर नए क्षेत्र में सेवा न दे सके। आपको पुनः चयन करना पड़ सकता है।",
                              "আপনার অঞ্চল পরিবর্তন করার অর্থ হলো আপনি নতুন অঞ্চলের দোকান এবং অফার দেখতে পাবেন। আপনার পয়েন্ট আপনার কাছেই থাকবে। আপনার নির্বাচিত পার্টনার নতুন অঞ্চলে পরিষেবা না-ও দিতে পারে। আপনাকে পুনরায় নির্বাচন করতে হতে পারে।"
                            )}
                          </p>
                        </div>

                        <div className="input-group">
                          <label className="input-label">{t('Delivery Address', 'डिलीवरी पता', 'ডেলিভারি ঠিকানা')}</label>
                          <textarea
                            className="text-input"
                            style={{ height: '60px', fontSize: '0.8rem' }}
                            value={profileAddress}
                            onChange={e => setProfileAddress(e.target.value)}
                          />
                        </div>

                        {/* Cable Operator Selection */}
                        <div className="input-group">
                          <label className="input-label" style={{ fontWeight: 'bold', color: 'var(--primary)' }}>
                            {t('CHOOSE YOUR LOCAL CABLE OPERATOR', 'अपने स्थानीय केबल ऑपरेटर को चुनें', 'আপনার স্থানীয় কেবল অপারেটর বাছুন')}
                          </label>
                          <select className="text-input"
                            value={profileNoCable ? 'NOT_LISTED' : (profileCablePartnerId || '')}
                            onChange={e => {
                              const val = e.target.value;
                              if (val === 'NOT_LISTED') {
                                setProfileNoCable(true);
                                setProfileCablePartnerId('');
                              } else {
                                setProfileNoCable(false);
                                setProfileCablePartnerId(val);
                              }
                            }}
                          >
                            <option value="">{t('Select', 'चुनें', 'নির্বাচন করুন')}</option>
                            {(profileAvailablePartners.cable || []).map(p => (
                              <option key={p.id} value={p.id}>{p.display_name}</option>
                            ))}
                            <option value="NOT_LISTED">
                              {t("My provider isn't listed yet", "मेरा प्रदाता अभी सूचीबद्ध नहीं है", "আমার প্রদানকারী এখনও তালিকাভুক্ত নয়")}
                            </option>
                          </select>
                        </div>

                        {/* Broadband Operator Selection */}
                        <div className="input-group">
                          <label className="input-label" style={{ fontWeight: 'bold' }}>
                            {t('Do you have a local internet/wi-fi provider?', 'क्या आपके पास स्थानीय इंटरनेट/वाई-फाई प्रदाता है?', 'আপনার কি কোনো স্থানীয় ইন্টারনেট/ওয়াই-ফাই প্রদানকারী আছে?')}
                          </label>
                          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.35rem' }}>
                            <button
                              type="button"
                              className="btn"
                              aria-pressed={profileHasBroadband}
                              style={{
                                flex: 1,
                                background: profileHasBroadband ? 'var(--primary)' : 'var(--bg-surface-elevated)',
                                color: profileHasBroadband ? 'var(--on-primary)' : 'var(--text-main)',
                                border: `1px solid ${profileHasBroadband ? 'var(--primary)' : 'var(--border-color)'}`,
                                fontWeight: profileHasBroadband ? 700 : 500
                              }}
                              onClick={() => {
                                setProfileHasBroadband(true);
                              }}
                            >
                              {t('Yes', 'हाँ', 'হ্যাঁ')}
                            </button>
                            <button
                              type="button"
                              className="btn"
                              aria-pressed={!profileHasBroadband}
                              style={{
                                flex: 1,
                                background: !profileHasBroadband ? 'var(--primary)' : 'var(--bg-surface-elevated)',
                                color: !profileHasBroadband ? 'var(--on-primary)' : 'var(--text-main)',
                                border: `1px solid ${!profileHasBroadband ? 'var(--primary)' : 'var(--border-color)'}`,
                                fontWeight: !profileHasBroadband ? 700 : 500
                              }}
                              onClick={() => {
                                setProfileHasBroadband(false);
                                setProfileBroadbandPartnerId('');
                                setProfileNoBroadband(true);
                              }}
                            >
                              {t('No', 'नहीं', 'না')}
                            </button>
                          </div>

                          {profileHasBroadband && (
                            <div style={{ marginTop: '0.5rem' }}>
                              <select className="text-input"
                                value={profileNoBroadband ? 'NOT_LISTED' : (profileBroadbandPartnerId || '')}
                                onChange={e => {
                                  const val = e.target.value;
                                  if (val === 'NOT_LISTED') {
                                    setProfileNoBroadband(true);
                                    setProfileBroadbandPartnerId('');
                                  } else {
                                    setProfileNoBroadband(false);
                                    setProfileBroadbandPartnerId(val);
                                  }
                                }}
                              >
                                <option value="">{t('Select', 'चुनें', 'নির্বাচন করুন')}</option>
                                {(profileAvailablePartners.broadband || []).map(p => (
                                  <option key={p.id} value={p.id}>{p.display_name}</option>
                                ))}
                                <option value="NOT_LISTED">
                                  {t("My provider isn't listed yet", "मेरा प्रदाता अभी सूचीबद्ध नहीं है", "আমার প্রদানকারী এখনও তালিকাভুক্ত নয়")}
                                </option>
                              </select>
                            </div>
                          )}
                        </div>

                        {/* Appearance Settings */}
                        <div style={{ marginTop: '0.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '0.75rem' }}>
                          <h4 style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-main)', marginBottom: '0.5rem' }}>{t('Appearance', 'दिखावट', 'চেহারা')}</h4>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{t('Theme', 'थीम', 'থিম')}</span>
                                                  <div style={{ display: 'flex', gap: '0' }}>
                        <button
                          type="button"
                          aria-pressed={themes.customer === 'system' || !themes.customer}
                          onClick={(e) => themes.customer !== 'system' && togglePhoneTheme('customer', 'system', e)}
                          style={{
                            padding: '0.3rem 0.6rem', fontSize: '0.7rem',
                            border: '1px solid var(--border-color)',
                            background: themes.customer === 'system' || !themes.customer ? 'var(--primary)' : 'var(--bg-surface)',
                            color: themes.customer === 'system' || !themes.customer ? 'var(--on-primary)' : 'var(--text-main)',
                            borderRadius: '8px 0 0 8px',
                            cursor: 'pointer'
                          }}
                        >
                          {t('System', 'सिस्टम', 'সিস্টেম')}
                        </button>
                        <button
                          type="button"
                          aria-pressed={themes.customer === 'light'}
                          onClick={(e) => themes.customer !== 'light' && togglePhoneTheme('customer', 'light', e)}
                          style={{
                            padding: '0.3rem 0.6rem', fontSize: '0.7rem',
                            border: '1px solid var(--border-color)',
                            borderLeft: 'none',
                            background: themes.customer === 'light' ? 'var(--primary)' : 'var(--bg-surface)',
                            color: themes.customer === 'light' ? 'var(--on-primary)' : 'var(--text-main)',
                            borderRadius: '0',
                            cursor: 'pointer'
                          }}
                        >
                          {t('Light', 'रोशनी', 'হালকা')}
                        </button>
                        <button
                          type="button"
                          aria-pressed={themes.customer === 'dark'}
                          onClick={(e) => themes.customer !== 'dark' && togglePhoneTheme('customer', 'dark', e)}
                          style={{
                            padding: '0.3rem 0.6rem', fontSize: '0.7rem',
                            border: '1px solid var(--border-color)',
                            borderLeft: 'none',
                            background: themes.customer === 'dark' ? 'var(--primary)' : 'var(--bg-surface)',
                            color: themes.customer === 'dark' ? 'var(--on-primary)' : 'var(--text-main)',
                            borderRadius: '0 8px 8px 0',
                            cursor: 'pointer'
                          }}
                        >
                          {t('Dark', 'अंधेरा', 'অন্ধকার')}
                        </button>
                      </div>
                          </div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.75rem' }}>
                            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{t('Language', 'भाषा', 'ভাষা')}</span>
                            <div style={{ display: 'flex', gap: '0' }}>
                              <button
                                type="button"
                                aria-pressed={lang === 'en'}
                                onClick={() => setLang('en')}
                                style={{
                                  padding: '0.3rem 0.6rem', fontSize: '0.7rem',
                                  border: '1px solid var(--border-color)',
                                  background: lang === 'en' ? 'var(--primary)' : 'var(--bg-surface)',
                                  color: lang === 'en' ? 'var(--on-primary)' : 'var(--text-main)',
                                  borderRadius: '8px 0 0 8px',
                                  cursor: 'pointer'
                                }}
                              >
                                English
                              </button>
                              <button
                                type="button"
                                aria-pressed={lang === 'hi'}
                                onClick={() => setLang('hi')}
                                style={{
                                  padding: '0.3rem 0.6rem', fontSize: '0.7rem',
                                  border: '1px solid var(--border-color)',
                                  borderLeft: 'none',
                                  background: lang === 'hi' ? 'var(--primary)' : 'var(--bg-surface)',
                                  color: lang === 'hi' ? 'var(--on-primary)' : 'var(--text-main)',
                                  borderRadius: '0',
                                  cursor: 'pointer'
                                }}
                              >
                                हिंदी
                              </button>
                              <button
                                type="button"
                                aria-pressed={lang === 'bn'}
                                onClick={() => setLang('bn')}
                                style={{
                                  padding: '0.3rem 0.6rem', fontSize: '0.7rem',
                                  border: '1px solid var(--border-color)',
                                  borderLeft: 'none',
                                  background: lang === 'bn' ? 'var(--primary)' : 'var(--bg-surface)',
                                  color: lang === 'bn' ? 'var(--on-primary)' : 'var(--text-main)',
                                  borderRadius: '0 8px 8px 0',
                                  cursor: 'pointer'
                                }}
                              >
                                বাংলা
                              </button>
                            </div>
                          </div>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.6rem 0', borderTop: '1px solid var(--border-color)', marginTop: '0.5rem' }}>
                          <div>
                            <div style={{ fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-main)' }}>
                              {t('WhatsApp order updates', 'व्हाट्सएप ऑर्डर अपडेट', 'হোয়াটসঅ্যাপ অর্ডার আপডেট')}
                            </div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                              {t('Receive notifications for order status and pickup PIN', 'ऑर्डर स्थिति और पिकअप पिन के लिए सूचनाएं प्राप्त करें', 'অর্ডারের অবস্থা এবং পিকআপ পিনের জন্য বিজ্ঞপ্তি পান')}
                            </div>
                          </div>
                          <input
                            type="checkbox"
                            data-testid="profile-whatsapp-optin-checkbox"
                            checked={Boolean(profileWhatsappOptIn)}
                            onChange={e => setProfileWhatsappOptIn(e.target.checked)}
                            style={{ width: '1.2rem', height: '1.2rem', cursor: 'pointer' }}
                          />
                        </div>

                        <button
                          className="btn btn-accent"
                          disabled={profileSaving}
                          onClick={handleSaveProfile}
                          style={{ marginTop: '0.5rem', width: '100%' }}
                        >
                          {profileSaving ? t('Saving...', 'सहेजा जा रहा है...', 'সংরক্ষণ করা হচ্ছে...') : t('Save Profile', 'प्रोफाइल सहेजें', 'প্রোফাইল সংরক্ষণ')}
                        </button>

                        <div style={{ marginTop: '1rem', borderTop: '1px solid var(--border-color)', paddingTop: '0.75rem', textAlign: 'center' }}>
                          <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: '0.35rem' }}>
                            {t('Need help with an order or subscription?', 'ऑर्डर या सदस्यता में सहायता चाहिए?', 'অর্ডার বা সাবস্ক্রিপশনে সহায়তা প্রয়োজন?')}
                          </p>
                          {supportPhone ? (
                            <a 
                              href={`tel:${supportPhone.replace(/[\s\-()]/g, '')}`} 
                              className="btn btn-secondary" 
                              style={{ 
                                display: 'inline-flex', 
                                alignItems: 'center', 
                                justifyContent: 'center',
                                gap: '0.4rem', 
                                fontSize: '0.75rem', 
                                padding: '0.4rem 0.8rem',
                                textDecoration: 'none',
                                width: '100%'
                              }}
                            >
                              <Phone size={14} style={{ color: 'var(--accent)' }} />
                              {supportHours
                                ? t(
                                    `Call Beniffy support: ${supportPhone} (${supportHours})`,
                                    `बेनिफ़ी सहायता को कॉल करें: ${supportPhone} (${supportHours})`,
                                    `বেনিফি সহায়তায় কল করুন: ${supportPhone} (${supportHours})`
                                  )
                                : t(
                                    `Call Beniffy support: ${supportPhone}`,
                                    `बेनिफ़ी सहायता को कॉल करें: ${supportPhone}`,
                                    `বেনিফি সহায়তায় কল করুন: ${supportPhone}`
                                  )}
                            </a>
                          ) : (
                            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: 0 }}>
                              {t('Support details coming soon', 'सहायता विवरण जल्द ही उपलब्ध होंगे', 'সহায়তার বিশদ শীঘ্রই আসছে')}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {customerAppTab === 'track' && trackingOrder && (() => {
                    const liveOrder = (customerOrders || []).find(o => o.id === trackingOrder?.id) || trackingOrder;

                    const steps = [
                      { key: 'CONFIRMING', label: t('Order Placed', 'ऑर्डर दिया गया', 'অর্ডার দেওয়া হয়েছে') },
                      { key: 'RECEIVED', label: t('Received', 'प्राप्त', 'গৃহীত') },
                      { key: 'READY', label: liveOrder.fulfillment_type === 'PICKUP' ? t('Ready for Pickup', 'पिकअप के लिए तैयार', 'পিকআপের জন্য প্রস্তুত') : t('Ready for Delivery', 'वितरण के लिए तैयार', 'ডেলিভারির জন্য প্রস্তুত') },
                      { key: 'DELIVERED', label: liveOrder.fulfillment_type === 'PICKUP' ? t('Picked Up', 'पिकअप किया गया', 'পিকআপ সম্পন্ন') : t('Delivered', 'वितरित', 'ডেলিভারি সম্পন্ন') }
                    ];

                    const orderedStatuses = ['CONFIRMING', 'PENDING', 'RECEIVED', 'READY', 'DELIVERED'];
                    
                    const subtotal = liveOrder.subtotal !== undefined ? parseFloat(liveOrder.subtotal) : null;
                    const deliveryFee = liveOrder.delivery_fee !== undefined ? parseFloat(liveOrder.delivery_fee) : null;
                    const total = liveOrder.total_price !== undefined ? parseFloat(liveOrder.total_price) : null;

                    return (
                      <div 
                        style={{ display: 'flex', flexDirection: 'column', gap: '1rem', paddingBottom: '2rem' }}
                        onTouchStart={e => {
                          setSwipeStartY(e.touches[0].clientY);
                          setSwipeStartX(e.touches[0].clientX);
                        }}
                        onTouchEnd={e => {
                          const activeOrderList = [...(customerOrders || [])]
                            .filter(o => !['DELIVERED', 'CANCELLED', 'NO_SHOW'].includes(o.status))
                            .sort((a,b) => new Date(b.created_at) - new Date(a.created_at));
                          if (activeOrderList.length > 1) {
                            const dx = swipeStartX - e.changedTouches[0].clientX;
                            const dy = Math.abs(swipeStartY - e.changedTouches[0].clientY);
                            if (Math.abs(dx) > 40 && Math.abs(dx) > dy) {
                              const currentIndex = activeOrderList.findIndex(o => o.id === trackingOrder.id);
                              if (currentIndex !== -1) {
                                let nextIndex = dx > 0 ? currentIndex + 1 : currentIndex - 1;
                                if (nextIndex >= 0 && nextIndex < activeOrderList.length) {
                                  setTrackingOrder(activeOrderList[nextIndex]);
                                }
                              }
                            }
                          }
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', paddingBottom: '0.5rem', borderBottom: '1px solid var(--border-color)' }}>
                          <button onClick={() => setCustomerAppTab('orders')} style={{ background: 'none', border: 'none', color: 'var(--text-main)', padding: '0.25rem', cursor: 'pointer' }}>
                            <ArrowLeft size={20} />
                          </button>
                          <div>
                            <h3 style={{ margin: 0, fontSize: '1rem' }}>{liveOrder.stockist_name}</h3>
                            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{t('Order', 'ऑर्डर', 'অর্ডার')} #{liveOrder.id.substring(0,6).toUpperCase()}</div>
                          </div>
                        </div>

                        {(() => {
                          const activeOrderList = [...(customerOrders || [])]
                            .filter(o => !['DELIVERED', 'CANCELLED', 'NO_SHOW'].includes(o.status))
                            .sort((a,b) => new Date(b.created_at) - new Date(a.created_at));
                          if (activeOrderList.length > 1) {
                            return (
                              <div style={{ display: 'flex', gap: '0.5rem', overflowX: 'auto', paddingBottom: '0.25rem' }}>
                                {activeOrderList.map(o => (
                                  <button
                                    key={o.id}
                                    style={{
                                      background: trackingOrder.id === o.id ? 'var(--accent)' : 'var(--border-color)',
                                      color: trackingOrder.id === o.id ? 'var(--on-primary)' : 'var(--text-main)', border: 'none', borderRadius: '20px', padding: '0.3rem 0.6rem',
                                      fontSize: '0.7rem', cursor: 'pointer', whiteSpace: 'nowrap'
                                    }}
                                    onClick={() => setTrackingOrder(o)}
                                  >
                                    {o.stockist_name}
                                  </button>
                                ))}
                              </div>
                            );
                          }
                          return null;
                        })()}

                        {/* TODO: Google Maps here once API key is configured. Pass stockist lat/long */}
                        <div style={{ height: '180px', borderRadius: '10px', background: 'var(--surface-overlay)', border: '1px dashed var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: '0.25rem' }}>
                          <MapPin size={24} style={{ color: 'var(--text-muted)' }} />
                          <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{t('Live map coming soon','लाइव मैप जल्द','লাইভ ম্যাপ শীঘ্রই')}</span>
                        </div>

                        {/* Status Timeline */}
                        <div className="glass-card" style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                            <strong style={{ fontSize: '0.9rem' }}>{t('Order Status', 'ऑर्डर स्थिति', 'অর্ডারের অবস্থা')}</strong>
                            {etaLabel(liveOrder) && (
                              <span style={{ fontSize: '0.75rem', color: 'var(--accent)', fontWeight: 'bold' }}>
                                {etaLabel(liveOrder)}
                              </span>
                            )}
                          </div>
                          
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginLeft: '0.5rem', borderLeft: '2px solid var(--border-color)', paddingLeft: '1.25rem', position: 'relative' }}>
                            {steps.map((step, idx) => {
                              const stepIdx = orderedStatuses.indexOf(step.key);
                              const currentIdx = orderedStatuses.indexOf(liveOrder.status);
                              const isCompleted = currentIdx >= stepIdx;
                              const isActive = currentIdx === stepIdx || (liveOrder.status === 'PENDING' && step.key === 'CONFIRMING');
                              
                              let dotColor = 'var(--border-color)';
                              if (isActive) dotColor = 'var(--accent)';
                              else if (isCompleted) dotColor = 'var(--success)';

                              return (
                                <div key={step.key} style={{ position: 'relative' }}>
                                  <div style={{ position: 'absolute', left: '-1.6rem', top: '0.25rem', width: '10px', height: '10px', borderRadius: '50%', background: dotColor, boxShadow: isActive ? '0 0 8px var(--accent)' : 'none' }}></div>
                                  <div style={{ color: isActive ? 'white' : (isCompleted ? 'var(--text-main)' : 'var(--text-muted)'), fontWeight: isActive ? 'bold' : 'normal', fontSize: '0.85rem' }}>
                                    {step.label}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        {/* Order Info */}
                        <div className="glass-card" style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                          <strong style={{ fontSize: '0.9rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>{t('Order Details', 'ऑर्डर विवरण', 'অর্ডারের বিবরণ')}</strong>
                          
                          {liveOrder.status !== 'DELIVERED' && liveOrder.status !== 'CANCELLED' && liveOrder.pickup_pin && (
                            <div style={{ marginBottom: '1rem' }}>
                              <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginBottom: '0.25rem' }}>
                                {liveOrder.fulfillment_type === 'PICKUP' 
                                  ? t('Pickup PIN', 'पिकअप पिन', 'পিকআপ পিন')
                                  : t('Delivery PIN', 'डिलीवरी पिन', 'ডেলিভারি পিন')}
                              </div>
                              <div style={{ 
                                padding: '0.75rem 1rem', 
                                background: 'var(--success-glow)', 
                                border: '1px solid rgba(16,185,129,0.25)', 
                                borderRadius: '10px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.5rem'
                              }}>
                                <Key size={20} style={{ color: 'var(--accent)' }} />
                                <span style={{ fontSize: '1.5rem', fontWeight: 'bold', letterSpacing: '0.3em', color: 'var(--accent)' }}>
                                  {liveOrder.pickup_pin}
                                </span>
                              </div>
                              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.35rem' }}>
                                {liveOrder.fulfillment_type === 'PICKUP'
                                  ? t('Share this PIN with the shopkeeper when you pick up your order.', 'जब आप अपना ऑर्डर लेने जाएँ, तो इस पिन को दुकानदार के साथ साझा करें।', 'আপনি যখন আপনার অর্ডার পিক আপ করবেন তখন এই পিনটি দোকানদারের সাথে শেয়ার করুন।')
                                  : t('Share this PIN with the delivery person only when you receive your order.', 'अपना ऑर्डर प्राप्त होने पर ही इस पिन को डिलीवरी व्यक्ति के साथ साझा करें।', 'আপনার অর্ডার পাওয়ার পরই কেবল ডেলিভারি ব্যক্তির সাথে এই পিনটি শেয়ার করুন।')}
                              </div>
                            </div>
                          )}
                          {liveOrder.fulfillment_type === 'DELIVERY' && (
                            <div style={{ fontSize: '0.8rem', marginBottom: '0.75rem' }}>
                              <span style={{ color: 'var(--text-muted)', display: 'block', marginBottom: '0.2rem' }}>{t('Delivery Address:', 'डिलीवरी का पता:', 'ডেলিভারির ঠিকানা:')}</span>
                              <span>{liveOrder.delivery_address || currentUser.address}</span>
                            </div>
                          )}

                          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', marginTop: '0.5rem' }}>
                            {(liveOrder.items || []).map((item, idx) => (
                              <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
                                <span>{item.quantity}x {item.product_name || item.name}</span>
                                <span>₹{(item.price * item.quantity).toFixed(2)}</span>
                              </div>
                            ))}
                          </div>

                          <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '0.75rem', marginTop: '0.25rem', display: 'flex', flexDirection: 'column', gap: '0.25rem', fontSize: '0.85rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)' }}>
                              <span>{t('Subtotal', 'उप-कुल', 'সাবটোটাল')}</span>
                              <span>₹{subtotal.toFixed(2)}</span>
                            </div>
                            {liveOrder.fulfillment_type === 'DELIVERY' && (
                              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)' }}>
                                <span>{t('Delivery Fee', 'वितरण शुल्क', 'ডেলিভারি চার্জ')}</span>
                                <span>₹{deliveryFee.toFixed(2)}</span>
                              </div>
                            )}
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', marginTop: '0.25rem' }}>
                              <span>{t('Total', 'कुल', 'মোট')}</span>
                              <span>₹{total.toFixed(2)}</span>
                            </div>
                          </div>

                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'var(--warning-glow)', padding: '0.75rem', borderRadius: '8px', border: '1px solid rgba(255,153,0,0.2)', marginTop: '0.5rem' }}>
                            <Sparkles size={16} style={{ color: 'var(--warning-text)' }} />
                            <div style={{ fontSize: '0.75rem' }}>
                              <strong style={{ color: 'var(--warning-text)' }}>+{formatPoints(liveOrder.points_credited || liveOrder.estimated_points_credit || 0)}</strong>
                              <span style={{ color: 'var(--text-muted)', marginLeft: '0.25rem' }}>{t('with this order', 'इस ऑर्डर के साथ', 'এই অর্ডারের সাথে')}</span>
                            </div>
                          </div>
                        </div>

                      </div>
                    );
                  })()}

                </div>

                {/* Carts affordance & Cart bar */}
                {(currentCart.length > 0 || Object.keys(customerCarts).length > 0) && customerAppTab === 'store' && !showCartsSheet && (
                  <div style={{ position: 'absolute', left: 0, right: 0, bottom: activeOrderList.length > 0 ? (activeOrderList.length > 1 && !hasSeenSwipeHint ? '195px' : '145px') : '60px', padding: '0 0.5rem', display: 'flex', flexDirection: 'column', gap: '0.35rem', zIndex: 'var(--z-float)', transition: 'bottom 0.3s' }}>
                    {Object.keys(customerCarts).length > 0 && (
                      <div style={{ alignSelf: 'center', background: 'var(--bg-surface)', color: 'var(--text-main)', padding: '0.35rem 0.75rem', borderRadius: '16px', fontSize: '0.75rem', fontWeight: 'bold', boxShadow: '0 2px 8px rgba(0,0,0,0.5)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.25rem', border: '1px solid var(--border-color)' }} onClick={() => setShowCartsSheet(true)}>
                        <ShoppingBag size={12} />
                        {Object.keys(customerCarts).length} {t(plural(Object.keys(customerCarts).length, 'cart', 'carts'), 'कार्ट', 'কার্ট')}
                      </div>
                    )}
                    {currentCart.length > 0 && (
                      <div style={{
                        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                        background: 'var(--accent)', color: 'var(--on-primary)', padding: '0.75rem 1rem',
                        borderRadius: '10px', cursor: 'pointer', boxShadow: '0 -4px 12px rgba(0,0,0,0.4)'
                      }} onClick={() => setCustomerAppTab('cart')}>
                        <div>
                          <div style={{ fontWeight: 700 }}>{currentCart.reduce((n,i)=>n+i.quantity,0)} {t(plural(currentCart.reduce((n,i)=>n+i.quantity,0), 'item', 'items'), 'आइटम', 'আইটেম')} · ₹{cartSubtotal.toFixed(2)}</div>
                          <div style={{ fontSize: '0.6rem', opacity: 0.9 }}>{t('Est. rewards','अनुमानित','সম্ভাব্য')}: +{formatPoints(estimatedEarnPoints)}</div>
                        </div>
                        <div style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.25rem' }}>{t('View Cart','कार्ट देखें','কার্ট দেখুন')} <ArrowRight size={16} /></div>
                      </div>
                    )}
                  </div>
                )}

                {/* Active Order Strip */}
                {activeOrderList.length > 0 && !showCartsSheet && (
                  <div style={{ position: 'absolute', left: 0, right: 0, bottom: '60px', zIndex: 'var(--z-float)' }}>
                    {activeOrderList.length > 1 && !hasSeenSwipeHint && (
                      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '0.4rem', pointerEvents: 'none' }}>
                        <div style={{
                          fontSize: '0.65rem',
                          color: 'var(--text-main)',
                          background: 'var(--bg-surface)',
                          border: '1px solid var(--border-color)',
                          borderRadius: '16px',
                          padding: '0.25rem 0.75rem',
                          boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.35rem',
                          animation: 'pulse 2s infinite'
                        }}>
                          {t('Swipe to see your other order', 'अपना दूसरा ऑर्डर देखने के लिए स्वाइप करें', 'আপনার অন্য অর্ডার দেখতে সোয়াইপ করুন')}
                        </div>
                      </div>
                    )}
                    <div style={{ position: 'relative' }}>
                      {activeOrderList.length > 1 && (
                        <button
                          style={{ position: 'absolute', left: '-5px', top: '50%', transform: 'translateY(-50%)', zIndex: 'var(--z-float)', background: 'none', border: 'none', color: 'var(--text-main)', cursor: 'pointer', padding: '0.5rem' }}
                          onClick={() => {
                            if (!hasSeenSwipeHint) setHasSeenSwipeHint(true);
                            stripScrollRef.current?.scrollBy({ left: -300, behavior: 'smooth' });
                          }}
                        >‹</button>
                      )}
                      <div 
                        ref={stripScrollRef}
                        style={{
                          display: 'flex', overflowX: 'auto', scrollSnapType: 'x mandatory',
                          scrollbarWidth: 'none', msOverflowStyle: 'none', padding: '0 0.5rem', gap: '0.5rem'
                        }} 
                        onScroll={(e) => {
                          const idx = Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth);
                          setActiveStripIndex(idx);
                          if (!hasSeenSwipeHint && Math.abs(e.currentTarget.scrollLeft) > 10) {
                            setHasSeenSwipeHint(true);
                          }
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'ArrowRight') {
                            e.currentTarget.scrollBy({ left: 300, behavior: 'smooth' });
                          } else if (e.key === 'ArrowLeft') {
                            e.currentTarget.scrollBy({ left: -300, behavior: 'smooth' });
                          }
                        }}
                        tabIndex={0}
                      >
                        {activeOrderList.map((order, i) => (
                          <div
                            key={order.id}
                            style={{
                              flex: '0 0 100%', scrollSnapAlign: 'center', boxSizing: 'border-box',
                              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                              background: 'var(--bg-surface)', color: 'var(--text-main)', padding: '0.75rem 1rem',
                              borderRadius: '10px', cursor: 'pointer', boxShadow: '0 -4px 12px rgba(0,0,0,0.4)',
                              border: '1px solid var(--border-color)'
                            }}
                            onClick={() => { setTrackingOrder(order); setCustomerAppTab('track'); }}
                            onTouchStart={e => {
                               setSwipeStartY(e.touches[0].clientY);
                               setSwipeStartX(e.touches[0].clientX);
                            }}
                            onTouchEnd={e => {
                              const dy = swipeStartY - e.changedTouches[0].clientY;
                              const dx = Math.abs(swipeStartX - e.changedTouches[0].clientX);
                              if (dy > 40 && dy > dx) setShowCartsSheet(true);
                              else if (dx > 40 && dx > dy && !hasSeenSwipeHint) setHasSeenSwipeHint(true);
                            }}
                          >
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.15rem' }}>
                              <strong style={{ fontSize: '0.85rem' }}>{order.stockist_name}</strong>
                              <span style={{ fontSize: '0.7rem', color: 'var(--accent)', fontWeight: 'bold' }}>{formatOrderStatusDisplay(order.status, order.fulfillment_type)} ›</span>
                              {activeOrderList.length > 1 && (
                                <span style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>{i + 1} of {activeOrderList.length}</span>
                              )}
                            </div>
                            {etaLabel(order) && (
                              <div className="badge badge-success" style={{ fontSize: '0.75rem', padding: '0.3rem 0.5rem' }}>
                                {etaLabel(order)}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                      {activeOrderList.length > 1 && (
                        <button
                          style={{ position: 'absolute', right: '-5px', top: '50%', transform: 'translateY(-50%)', zIndex: 'var(--z-float)', background: 'none', border: 'none', color: 'var(--text-main)', cursor: 'pointer', padding: '0.5rem' }}
                          onClick={() => {
                            if (!hasSeenSwipeHint) setHasSeenSwipeHint(true);
                            stripScrollRef.current?.scrollBy({ left: 300, behavior: 'smooth' });
                          }}
                        >›</button>
                      )}
                    </div>
                    {activeOrderList.length > 1 && (
                      <div style={{ display: 'flex', justifyContent: 'center', gap: '0.3rem', marginTop: '0.4rem' }}>
                        {activeOrderList.map((_, i) => (
                          <div key={i} style={{ width: '4px', height: '4px', borderRadius: '50%', background: i === activeStripIndex ? 'var(--text-main)' : 'var(--border-color)' }} />
                        ))}
                      </div>
                    )}
                  </div>
                )}

                <div className="phone-footer">
                  <button className={`phone-nav-btn ${customerAppTab === 'store' ? 'active' : ''}`} onClick={() => handleCustomerTabClick('store')}>
                    <ShoppingBag size={18} />
                    {t('Shop', 'दुकान', 'বাজার')}
                  </button>
                  <button className={`phone-nav-btn ${customerAppTab === 'ledger' ? 'active' : ''}`} onClick={() => handleCustomerTabClick('ledger')}>
                    <Sparkles size={18} />
                    {t('Points', 'पॉइंट्स', 'পয়েন্ট')}
                  </button>
                  <button id="nav-pointshop" className={`phone-nav-btn ${customerAppTab === 'pointshop' ? 'active' : ''}`} onClick={() => handleCustomerTabClick('pointshop')} style={{ position: 'relative' }}>
                    <Gift size={18} />
                    {t('Rewards', 'इनाम', 'রিওয়ার্ডস')}
                    {customerBalance > 0 && <span style={{ position: 'absolute', top: '4px', right: '6px', background: 'var(--accent)', color: 'var(--on-primary)', fontSize: '0.45rem', fontWeight: 'bold', borderRadius: '99px', padding: '1px 4px', lineHeight: 1.2 }}>{Math.floor(customerBalance)}</span>}
                  </button>
                  <button className={`phone-nav-btn ${customerAppTab === 'orders' ? 'active' : ''}`} onClick={() => handleCustomerTabClick('orders')}>
                    <ArrowRightLeft size={18} />
                    {t('Orders', 'ऑर्डर', 'অর্ডার')}
                  </button>
                  <button className={`phone-nav-btn ${customerAppTab === 'profile' ? 'active' : ''}`} onClick={() => handleCustomerTabClick('profile')}>
                    <User size={18} />
                    {t('My Profile', 'मेरा प्रोफाइल', 'আমার প্রোফাইল')}
                  </button>
                </div>
              </>
            )}

          {/* Unsaved changes bar */}
          <UnsavedChangesBar
            isDirty={customerAppTab === 'profile' && isCustomerDirty}
            saving={profileSaving}
            onSave={handleSaveProfile}
            onDiscard={handleDiscardProfile}
            t={t}
          />

          {/* Leave Guard Modal */}
          <LeaveGuardModal
            show={customerLeaveGuard.showModal}
            onAction={customerLeaveGuard.handleAction}
            saving={profileSaving}
            t={t}
          />

            {/* Carts Sheet (Zomato-style) */}
            {showCartsSheet && (
              <div 
                style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'var(--scrim)', zIndex: 'var(--z-sheet)', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}
                onClick={() => setShowCartsSheet(false)}
              >
                <div 
                  style={{ background: 'var(--bg-surface)', borderTopLeftRadius: '16px', borderTopRightRadius: '16px', padding: '1.25rem', paddingBottom: '2rem', animation: 'slideUp 0.3s ease-out' }}
                  onClick={e => e.stopPropagation()}
                  onTouchStart={e => setSwipeStartY(e.touches[0].clientY)}
                  onTouchEnd={e => {
                    const dy = e.changedTouches[0].clientY - swipeStartY;
                    if (dy > 40) setShowCartsSheet(false);
                  }}
                >
                  <div style={{ width: '40px', height: '4px', background: 'var(--border-color)', borderRadius: '2px', margin: '0 auto 1rem' }}></div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <strong style={{ fontSize: '1.1rem' }}>{t('Your Carts', 'आपके कार्ट', 'আপনার কার্ট')} ({Object.keys(customerCarts).length})</strong>
                    {Object.keys(customerCarts).length > 0 && (
                      <button onClick={() => setCustomerCarts({})} style={{ background: 'none', border: 'none', color: 'var(--danger-text)', fontSize: '0.85rem', cursor: 'pointer', padding: 0 }}>
                        {t('Clear all', 'सभी हटाएं', 'সব মুছুন')}
                      </button>
                    )}
                  </div>
                  
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: `calc(50vh / var(--ui-scale))`, overflowY: 'auto' }}>
                    {Object.values(customerCarts).sort((a,b)=>b.createdAt-a.createdAt).map(cart => (
                      <div key={cart.stockistId} className="glass-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem', border: '1px solid var(--border-color)', borderRadius: '8px' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.15rem' }}>
                          <span style={{ fontWeight: 'bold', fontSize: '0.9rem' }}>{cart.stockistName}</span>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{cart.items.reduce((n,i)=>n+i.quantity,0)} {t(plural(cart.items.reduce((n,i)=>n+i.quantity,0), 'item', 'items'), 'आइटम', 'আইটেম')}</span>
                        </div>
                        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                          <button 
                            className="btn btn-sm btn-primary" 
                            style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}
                            onClick={() => { 
                              const s = customerStockists.find(s=>s.id===cart.stockistId) || { id: cart.stockistId, name: cart.stockistName }; 
                              if (s) {
                                setSelectedStockist(s); 
                                setCustomerAppTab('cart'); 
                                setShowCartsSheet(false); 
                              }
                            }}
                          >
                            {t('View Cart', 'कार्ट देखें', 'কার্ট দেখুন')}
                          </button>
                          <button 
                            onClick={() => setCustomerCarts(prev => { const n={...prev}; delete n[cart.stockistId]; return n; })}
                            style={{ background: 'rgba(255,100,100,0.1)', border: 'none', color: 'var(--danger-text)', width: '24px', height: '24px', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                          >✕</button>
                        </div>
                      </div>
                    ))}
                    {Object.keys(customerCarts).length === 0 && (
                      <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '1rem 0' }}>
                        {t('No active carts', 'कोई सक्रिय कार्ट नहीं', 'কোনো সক্রিয় কার্ট নেই')}
                      </div>
                    )}
                  </div>
                  <button className="btn btn-secondary" style={{ width: '100%', marginTop: '1rem' }} onClick={() => setShowCartsSheet(false)}>
                    {t('Close', 'बंद करें', 'বন্ধ করুন')}
                  </button>
                </div>
              </div>
            )}

          </div>
        </div>
      </div>
    );
  };

  // ----------------------------------------------------
  // 3. STOCKIST MOBILE APP SIMULATOR
  // ----------------------------------------------------
  const renderStockistView = () => {
    const isLoggedOut = !currentUser || currentUser.role !== 'STOCKIST';
    const activeRegionName = currentUser ? (regions.find(r => r.id === currentUser.region_id)?.name || 'Kolkata South (Garia)') : 'Kolkata South (Garia)';

    // Compute today's earnings (sum of stockist_amount for DELIVERED orders)
    const todaysEarnings = stockistOrders
      .filter(o => o.status === 'DELIVERED')
      .reduce((sum, o) => sum + (parseFloat(o.stockist_amount) || 0), 0);

    const rejectedBillCount = (stockistProducts || []).filter(p => p.is_sellable === false).length;

    const renderOrderProgressBar = (status, fulfillmentType = 'DELIVERY') => {
      const isPickup = fulfillmentType === 'PICKUP';
      const steps = [
        { key: 'CONFIRMING', label: t('Order Placed', 'ऑर्डर दिया गया', 'অর্ডার দেওয়া হয়েছে') },
        { key: 'RECEIVED', label: t('Received', 'प्राप्त', 'গৃহীত') },
        { key: 'READY', label: isPickup ? t('Ready for Pickup', 'पिकअप के लिए तैयार', 'পিকআপের জন্য প্রস্তুত') : t('Ready for Delivery', 'वितरण के लिए तैयार', 'ডেলিভারির জন্য প্রস্তুত') },
        { key: 'DELIVERED', label: isPickup ? t('Picked Up', 'पिकअप किया गया', 'পিকআপ সম্পন্ন') : t('Delivered', 'वितरित', 'ডেলিভারি সম্পন্ন') }
      ];

      const currentIndex = steps.findIndex(s => s.key === status);
      const fillPercent = currentIndex === -1 ? 0 : (currentIndex / (steps.length - 1)) * 100;

      return (
        <div className="order-progress-container" style={{ margin: '0.4rem 0 0.8rem 0' }}>
          <div className="order-progress-line-bg"></div>
          <div className="order-progress-line-fill" style={{ width: `${fillPercent}%` }}></div>
          {steps.map((s, idx) => {
            let stepClass = 'order-progress-step';
            if (idx === currentIndex) stepClass += ' active';
            else if (idx < currentIndex) stepClass += ' completed';

            return (
              <div key={s.key} className={stepClass}>
                <div className="order-progress-dot"></div>
                <span className="order-progress-label" style={{ fontSize: '0.5rem' }}>{s.label}</span>
              </div>
            );
          })}
        </div>
      );
    };

    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem', width: '100%' }}>
        <div className="perspective-banner">
          <span><Store size={14} style={{ display: 'inline', marginRight: '0.25rem', verticalAlign: 'middle' }} /> SHOPKEEPER VIEW (দোকানদার মোড): {isLoggedOut ? "Not logged in (লগইন করা নেই)" : `${stockistProfile?.name || currentUser.name} (${activeRegionName})`}</span>
        </div>

        <div className="phone-mockup" ref={setPhoneEl} data-theme={resolve(themes.stockist)}>
          <div className="phone-screen">
            {splash.app === 'stockist' && <AppSplash theme={resolve(themes.stockist)} key={splash.key} role="STOCKIST" onDone={() => setSplash(s => ({ ...s, app: null }))} />}
            {isLoggedOut ? (
              renderAuthForm('stockist')
            ) : !stockistProfile ? (
              <div style={{ padding: '2rem 1.5rem', textAlign: 'center', display: 'flex', flexDirection: 'column', justify: 'center', height: '100%', gap: '1rem' }}>
                <ShieldAlert size={48} style={{ color: 'var(--warning-text)', alignSelf: 'center' }} />
                <h3>KYC Pending / Approved Profile Missing</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                  Your KYC is either pending approval from the Super Admin, or your stockist profile has not been initialized.
                </p>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', background: 'var(--bg-surface)', padding: '0.5rem', borderRadius: '4px' }}>
                  Go to the **Admin Dashboard** tab to approve pending KYC and assign a Vendor first.
                </p>
                <button className="btn btn-secondary" onClick={handleLogout}>Log Out</button>
              </div>
            ) : (
              <>
                <div style={{ padding: '0.85rem', display: 'flex', flexDirection: 'column', gap: '0.85rem', flex: 1, overflowY: 'auto' }}>
                  
                  {stockistActiveTab === 'orders' && (
                    <>
                      {/* §J: Stockist language selector */}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '-0.35rem' }}>
                        {/* LEFT: Notification bell */}
                        <button
                          type="button"
                          data-testid="notification-bell"
                          onClick={() => setShowNotificationPanel(true)}
                          style={{ position: 'relative', background: 'none', border: 'none', cursor: 'pointer', padding: '0.15rem', display: 'flex', alignItems: 'center' }}
                          aria-label={t('Notifications', 'सूचनाएं', 'বিজ্ঞপ্তি')}
                        >
                          <Bell size={24} style={{ color: unreadNotificationsCount > 0 ? 'var(--accent)' : 'var(--text-muted)' }} />
                          {unreadNotificationsCount > 0 && (
                            <span data-testid="notification-badge" style={{
                              position: 'absolute', top: -3, right: -3,
                              background: 'var(--danger-bg)', color: 'var(--danger-text)',
                              borderRadius: '50%', minWidth: 17, height: 17,
                              fontSize: '0.62rem', fontWeight: 700,
                              display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 3px'
                            }}>
                              {unreadNotificationsCount > 9 ? '9+' : unreadNotificationsCount}
                            </span>
                          )}
                        </button>

                        {/* RIGHT: Language selector (existing, unchanged) */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.65rem' }}>
                          <Languages size={12} style={{ color: 'var(--text-muted)' }} />
                          <select className="text-input" style={{ fontSize: '0.65rem', width: 'auto' }} value={lang} onChange={e => setLang(e.target.value)}>
                            <option value="en">English</option>
                            <option value="hi">हिंदी</option>
                            <option value="bn">বাংলা</option>
                          </select>
                        </div>
                      </div>

                      {rejectedBillCount > 0 && (
                        <div 
                          style={{ 
                            background: 'var(--danger)', 
                            border: '1px solid var(--danger)', 
                            borderRadius: '8px', 
                            padding: '0.75rem', 
                            color: 'var(--danger-text)', 
                            fontSize: '0.8rem',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            cursor: 'pointer'
                          }}
                          onClick={() => setStockistActiveTab('inventory')}
                        >
                          <AlertTriangle size={16} />
                          <span style={{ fontWeight: 600 }}>
                            {rejectedBillCount} {plural(rejectedBillCount, 'product', 'products')} not selling. Bill rejected. 
                            <span style={{ textDecoration: 'underline', marginLeft: '0.25rem', fontWeight: 'normal' }}>Tap to fix.</span>
                          </span>
                        </div>
                      )}

                      {/* Grid layout for Today's Earnings & COD Commission */}
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem' }}>
                        {/* Today's Earnings Summary Widget */}
                        <div style={{ background: 'var(--card-strong-bg)', color: 'var(--card-strong-text)', border: '1px solid var(--card-strong-bg)', borderRadius: '12px', padding: '0.85rem 1rem', display: 'flex', flexDirection: 'column', gap: '0.3rem', minWidth: 0 }}>
                          <span style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--card-strong-text)', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
                            <Store size={10} style={{ color: 'var(--card-strong-text)' }} /> {t("Today's Earnings", "आज की कमाई", "আজকের আয়")}
                          </span>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                            <span style={{ width: '8px', height: '8px', minWidth: '8px', minHeight: '8px', borderRadius: '50%', background: stockistProfile.is_shop_open ? '#34D399' : '#F87171', display: 'inline-block', flexShrink: 0 }} />
                            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--card-strong-text)' }}>
                              {stockistProfile.is_shop_open ? t('Open', 'खुला', 'খোলা') : t('Closed', 'बंद', 'বন্ধ')}
                            </span>
                          </div>
                          {!stockistProfile.is_shop_open && !stockistProfile.manual_closed && (
                            <span style={{ fontSize: '0.7rem', color: 'var(--card-strong-muted)', display: 'block', lineHeight: 1.2 }}>
                              {t('Closed now (outside opening hours)', 'अभी बंद (खुलने के समय के बाहर)', 'এখন বন্ধ (খোলার সময়ের বাইরে)')}
                            </span>
                          )}
                          {stockistProfile.manual_closed && (
                            <span style={{ fontSize: '0.7rem', color: 'var(--card-strong-muted)', display: 'block', lineHeight: 1.2 }}>
                              {t('Manually closed', 'मैन्युअल रूप से बंद', 'ম্যানুয়ালি বন্ধ')}
                            </span>
                          )}
                          <span style={{ fontSize: '1.4rem', fontWeight: 'bold', fontFamily: 'var(--font-display)', color: 'var(--card-strong-text)' }}>
                            ₹{todaysEarnings.toFixed(2)}
                          </span>
                          <span style={{ fontSize: '0.7rem', color: 'var(--card-strong-muted)' }}>{t("Settlement to bank", "बैंक में निपटान", "ব্যাংক সেটেলমেন্ট")}</span>
                        </div>

                        {/* Commission Owed Widget */}
                        <div style={{ background: 'var(--bg-surface-elevated)', borderRadius: '12px', padding: '0.85rem 1rem', color: 'var(--text-main)', display: 'flex', flexDirection: 'column', gap: '0.15rem', border: '1px solid var(--border-color)', boxShadow: '0 2px 6px rgba(0, 0, 0, 0.08)', minWidth: 0 }}>
                          <span style={{ fontSize: '0.6rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
                            <AlertCircle size={10} style={{ color: 'var(--warning-text)' }} /> {t('Commission owed to Beniffy', 'Beniffy को देय कमीशन', 'Beniffy-কে দেয় কমিশন')}
                          </span>
                          <span style={{ fontSize: '1.4rem', fontWeight: 'bold', fontFamily: 'var(--font-display)', color: 'var(--warning-text)' }}>
                            ₹{stockistAnalytics?.cod_commission_outstanding !== undefined ? stockistAnalytics.cod_commission_outstanding.toFixed(2) : '0.00'}
                          </span>
                          <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{t("Pay at handover", "हैंडओवर पर भुगतान", "হ্যান্ডওভারে পেমেন্ট")}</span>
                        </div>
                      </div>

                      {/* Offline banner */}
                      {offlineMode && (
                        <div
                          data-testid="offline-banner"
                          style={{
                            background: 'rgba(239, 68, 68, 0.1)',
                            border: '1px solid var(--danger)',
                            borderRadius: '8px',
                            padding: '0.6rem 0.85rem',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            fontSize: '0.78rem',
                            color: 'var(--danger-text)',
                            fontWeight: 500
                          }}
                        >
                          <WifiOff size={16} style={{ flexShrink: 0 }} />
                          <span>{t("You're offline. Actions will sync when you reconnect.", "आप ऑफ़लाइन हैं। दोबारा कनेक्ट होने पर कार्रवाइयां सिंक होंगी।", "আপনি অফলাইনে আছেন। পুনরায় সংযোগ হলে কাজগুলি সিঙ্ক হবে।")}</span>
                        </div>
                      )}

                      {/* Sync bar if offline queue has items */}
                      {offlineQueue.length > 0 && (
                        <div style={{ background: 'rgba(245,158,11,0.1)', border: '1px solid var(--warning)', borderRadius: '6px', padding: '0.5rem 0.75rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.75rem' }}>
                          <span><strong>{offlineQueue.length}</strong> {t("updates pending sync", "अपडेट सिंक लंबित", "আপডেট সিঙ্ক পেন্ডিং")}</span>
                          {!offlineMode && (
                            <button className="badge badge-warning" style={{ border: 'none', cursor: 'pointer', borderRadius: '8px', padding: '0.25rem 0.5rem' }} onClick={handleSyncOfflineQueue}>
                              {t("Sync Now", "अभी सिंक करें", "এখনই সিঙ্ক করুন")}
                            </button>
                          )}
                        </div>
                      )}

                      {/* Offline toggle control (dev-tools only) */}
                      {devToolsEnabled && (
                        <div
                          data-testid="offline-test-card"
                          style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--bg-surface)', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)' }}
                        >
                          <div>
                            <h4 style={{ fontSize: '0.8rem', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                              <Signal size={14} /> {t("Network Signal", "नेटवर्क सिग्नल", "নেটওয়ার্ক সিগন্যাল")}
                            </h4>
                            <p style={{ color: 'var(--text-muted)', fontSize: '0.65rem' }}>{t("Test offline rural store state", "ऑफ़लाइन ग्रामीण स्टोर स्थिति का परीक्षण करें", "অফলাইন গ্রামীণ স্টোর পরীক্ষা")}</p>
                          </div>
                          <button 
                            onClick={toggleOfflineMode} 
                            className={`badge ${offlineMode ? 'badge-danger' : 'badge-success'}`}
                            style={{ border: 'none', cursor: 'pointer', padding: '0.4rem 0.6rem', textTransform: 'uppercase' }}
                          >
                            {offlineMode ? t('Connect', 'कनेक्ट करें', 'কানেক্ট করুন') : t('Disconnect', 'डिस्कनेक्ट करें', 'ডিসকানেক্ট করুন')}
                          </button>
                        </div>
                      )}

                      {/* Active Orders Queue */}
                      <h3 style={{ fontSize: '0.9rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.4rem', marginTop: '0.25rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                        <ArrowRightLeft size={14} style={{ color: 'var(--primary)' }} />
                        {t("New Orders", "नए ऑर्डर", "নতুন অর্ডার")}
                      </h3>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        {stockistOrders
                          .filter(o => ['PENDING', 'RECEIVED', 'READY'].includes(o.status))
                          .map(o => {
                          const isNew = o.status === 'PENDING';
                          return (
                            <div 
                              key={o.id} 
                              id={`order-${o.id}`}
                              data-order-id={o.id}
                              className={`glass-card ${isNew ? 'new-order-card' : ''}`} 
                              style={{ 
                                padding: '0.75rem', 
                                fontSize: '0.75rem', 
                                display: 'flex', 
                                flexDirection: 'column', 
                                gap: '0.5rem',
                                border: isNew ? '1px solid var(--primary)' : '1px solid var(--border-color)',
                                transition: 'transform 0.3s ease, background-color 0.3s ease, opacity 0.3s ease'
                              }}
                            >
                              {/* Order Header / New Badge */}
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span style={{ fontWeight: 'bold', fontSize: '0.75rem', color: 'var(--text-main)' }}>
                                  Order #{o.id.substring(2).toUpperCase()}
                                </span>
                                <div style={{ display: 'flex', gap: '0.25rem', alignItems: 'center' }}>
                                  {isNew && (
                                    <span className="badge badge-primary" style={{ fontSize: '0.55rem', background: 'var(--primary)', color: 'var(--on-primary)', padding: '0.15rem 0.35rem', animation: 'pulse 1s infinite', fontWeight: 'bold' }}>
                                      NEW
                                    </span>
                                  )}
                                  <span className={`badge ${o.status === 'DELIVERED' ? 'badge-success' : o.status === 'CANCELLED' ? 'badge-danger' : o.status === 'PENDING' ? 'badge-primary' : 'badge-warning'}`} style={{ fontSize: '0.6rem' }}>
                                    {o.status === 'PENDING' ? '⏳ RECEIVED' : formatOrderStatusDisplay(o.status, o.fulfillment_type)}
                                  </span>
                                  {/* Pickup slot badge */}
                                  {o.pickup_slot && (
                                    <span className="badge" style={{ fontSize: '0.55rem', background: 'rgba(16,185,129,0.15)', color: 'var(--accent)', border: '1px solid rgba(16,185,129,0.3)' }}>
                                      <Clock size={8} style={{ marginRight: '0.15rem', verticalAlign: 'middle' }} />
                                      {o.pickup_slot}
                                    </span>
                                  )}
                                </div>
                              </div>

                              {/* Basic Customer Context */}
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.1rem', background: 'var(--surface-overlay)', padding: '0.45rem', borderRadius: '4px', border: '1px solid var(--border-color)' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                  <span style={{ fontWeight: 'bold', color: 'var(--text-main)', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                    <UserCheck size={12} style={{ color: 'var(--primary)' }} /> {o.customer_name}
                                  </span>
                                  <span style={{ fontSize: '0.65rem', color: 'var(--accent)', display: 'flex', alignItems: 'center', gap: '0.15rem' }}>
                                    <MapPin size={10} /> {o.region_id === 'r2' ? 'Bishnupur Rural' : 'Garia Urban'}
                                  </span>
                                </div>
                                <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                  <Phone size={10} /> {o.customer_phone || 'N/A'}
                                </span>
                              </div>

                              {/* Visual Step Progress Bar */}
                              {renderOrderProgressBar(o.status, o.fulfillment_type)}

                              {/* Order Items List */}
                              <div style={{ background: 'var(--surface-overlay)', padding: '0.4rem 0.5rem', borderRadius: '4px' }}>
                                <div style={{ fontWeight: '600', color: 'var(--text-muted)', fontSize: '0.65rem', marginBottom: '0.25rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.2rem' }}>{t("ITEMS TO PACK:", "पैकिंग के लिए आइटम:", "প্যাকিং এর জিনিসপত্র:")}</div>
                                {o.items && o.items.map(item => (
                                  <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-main)', fontSize: '0.7rem' }}>
                                    <span>• {item.name} x {item.quantity}</span>
                                    <span style={{ color: 'var(--text-muted)' }}>₹{item.price * item.quantity}</span>
                                  </div>
                                ))}
                              </div>

                              {/* Split Payout Breakdown */}
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', padding: '0.5rem', background: 'var(--primary-glow)', borderRadius: '6px', border: '1px dashed var(--border-color)' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.65rem', color: 'var(--text-muted)' }}>
                                  <span>Split Settlements (প্রাপ্য কমিশন ভাগ):</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', fontWeight: 'bold' }}>
                                  <span style={{ color: 'var(--accent)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                    <Store size={12} /> {t("Payout to You:", "आपका भुगतान:", "আপনার পাওনা:")}
                                  </span>
                                  <span style={{ color: 'var(--accent)' }}>₹{parseFloat(o.stockist_amount || 0).toFixed(2)}</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.65rem', color: 'var(--text-muted)' }}>
                                  <span>{t("Commission Split:", "कमीशन विभाजन:", "কমিশন স্প্লিট:")}</span>
                                  <span>₹{parseFloat(o.platform_amount || 0).toFixed(2)}</span>
                                </div>
                              </div>

                              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.65rem', color: 'var(--text-muted)', padding: '0 0.1rem' }}>
                                <span>{t("Basket Subtotal", "बास्केट उप-योग", "ঝুড়ির উপ-মোট")}: ₹{o.subtotal}</span>
                                <span>{t("Total Price", "कुल मूल्य", "মোট মূল্য")}: ₹{o.total_price}</span>
                              </div>

                              {/* Action Buttons */}
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', marginTop: '0.25rem' }}>
                                <div style={{ display: 'flex', gap: '0.25rem' }}>
                                  {o.status === 'PENDING' && (
                                    <>
                                      <button className="btn" style={{ flex: 1, padding: '0.35rem 0', fontSize: '0.7rem' }} onClick={() => handleUpdateOrderStatus(o.id, 'RECEIVED')}>
                                        {t('Accept Order', 'स्वीकार करें', 'গ্রহণ করুন')}
                                      </button>
                                      <button className="btn btn-danger" style={{ flex: 1, padding: '0.35rem 0', fontSize: '0.7rem' }} onClick={() => handleRejectOrder(o.id)}>
                                        {t('Reject', 'अस्वीकार करें', 'প্রত্যাখ্যান করুন')}
                                      </button>
                                    </>
                                  )}
                                  {o.status === 'RECEIVED' && (
                                    <button className="btn btn-accent" style={{ flex: 1, padding: '0.35rem 0', fontSize: '0.7rem' }} onClick={() => handleUpdateOrderStatus(o.id, 'READY')}>
                                      {o.fulfillment_type === 'PICKUP' ? t('Mark Ready', 'तैयार चिह्नित करें', 'রেডি চিহ্নিত করুন') : t('Mark Ready for Delivery', 'वितरण के लिए तैयार', 'ডেলিভারির জন্য তৈরি')}
                                    </button>
                                  )}
                                  {o.status === 'READY' && (() => {
                                    const stockistUpiUri = getShopUpiUri(o, customerStockists);
                                    const currentMethod = handoverPaymentMethods[o.id] || (o.payment_status === 'PAID' ? (o.payment_received_method || 'CASH') : '');
                                    return (
                                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', width: '100%', marginTop: '0.2rem' }}>
                                        {stockistUpiUri && (
                                          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '0.5rem', background: 'var(--surface-overlay)', borderRadius: '6px', border: '1px solid var(--border-color)' }}>
                                            <UpiQrCode upiUrl={stockistUpiUri} size={110} />
                                            <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: '0.25rem', textAlign: 'center' }}>
                                              {t('Scan to pay shop directly via UPI', 'दुकानदार को सीधे UPI से भुगतान करने के लिए स्कैन करें', 'সরাসরি দোকানে UPI মাধ্যমে পেমেন্ট করতে স্ক্যান করুন')}
                                            </span>
                                          </div>
                                        )}
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                                          <span style={{ fontSize: '0.7rem', fontWeight: '600', color: 'var(--text-main)' }}>
                                            {t('Payment received?', 'भुगतान प्राप्त हुआ?', 'পেমেন্ট পাওয়া গেছে?')}
                                          </span>
                                          <div style={{ display: 'flex', gap: '0.5rem' }}>
                                            <button 
                                              type="button" 
                                              className={`btn ${currentMethod === 'CASH' ? 'btn-accent' : ''}`}
                                              style={{ 
                                                flex: 1, 
                                                padding: '0.3rem 0.5rem', 
                                                fontSize: '0.7rem',
                                                border: currentMethod === 'CASH' ? 'none' : '1px solid var(--border-color)',
                                                background: currentMethod === 'CASH' ? 'var(--accent)' : 'var(--bg-surface)',
                                                color: currentMethod === 'CASH' ? '#fff' : 'var(--text-main)',
                                                cursor: 'pointer',
                                                borderRadius: '4px'
                                              }}
                                              onClick={() => setHandoverPaymentMethods(prev => ({ ...prev, [o.id]: 'CASH' }))}
                                            >
                                              {t('Cash', 'नकद', 'নগদ')}
                                            </button>
                                            <button 
                                              type="button" 
                                              className={`btn ${currentMethod === 'UPI' ? 'btn-accent' : ''}`}
                                              style={{ 
                                                flex: 1, 
                                                padding: '0.3rem 0.5rem', 
                                                fontSize: '0.7rem',
                                                border: currentMethod === 'UPI' ? 'none' : '1px solid var(--border-color)',
                                                background: currentMethod === 'UPI' ? 'var(--accent)' : 'var(--bg-surface)',
                                                color: currentMethod === 'UPI' ? '#fff' : 'var(--text-main)',
                                                cursor: 'pointer',
                                                borderRadius: '4px'
                                              }}
                                              onClick={() => setHandoverPaymentMethods(prev => ({ ...prev, [o.id]: 'UPI' }))}
                                            >
                                              {t('UPI', 'UPI', 'ইউপিআই')}
                                            </button>
                                          </div>
                                        </div>
                                        <div style={{ display: 'flex', gap: '0.25rem', width: '100%', marginTop: '0.25rem' }}>
                                          <OtpInput 
                                            length={4}
                                            placeholder={o.fulfillment_type === 'DELIVERY' ? t("Enter Delivery PIN", "डिलीवरी पिन दर्ज करें", "ডেলিভারি পিন লিখুন") : t("Enter PIN", "पिन दर्ज करें", "পিন লিখুন")} 
                                            title={t("Enter customer's PIN to confirm handoff", "हैंडऑफ की पुष्टि के लिए ग्राहक का PIN दर्ज करें", "হ্যান্ডঅফ নিশ্চিত করতে গ্রাহকের পিন লিখুন")} 
                                            style={{ flex: 1, padding: '0.25rem', fontSize: '0.7rem', background: 'var(--bg-surface)', border: '1px solid var(--border-color)', color: 'var(--text-main)', borderRadius: '4px', textAlign: 'center' }} 
                                            value={enteredPins[o.id] || ''} 
                                            onChange={e => setEnteredPins(prev => ({ ...prev, [o.id]: e.target.value }))} 
                                          />
                                          <button 
                                            className="btn btn-accent" 
                                            style={{ padding: '0.25rem 0.5rem', fontSize: '0.7rem' }}
                                            onClick={() => handleVerifyPickupPIN(o.id)}
                                          >
                                            {t('Verify', 'सत्यापित करें', 'যাচাই করুন')}
                                          </button>
                                        </div>
                                      </div>
                                    );
                                  })()}

                                </div>
                              </div>
                            </div>
                          );
                        })}
                        {stockistOrders.filter(o => ['PENDING', 'RECEIVED', 'READY'].includes(o.status)).length === 0 && (
                          <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', textAlign: 'center' }}>No orders in queue.</p>
                        )}
                      </div>

                      {/* Order History */}
                      <div style={{ marginTop: '1.5rem' }}>
                        <details style={{ background: 'var(--surface-overlay)', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                          <summary style={{ fontSize: '0.85rem', fontWeight: 'bold', color: 'var(--text-muted)', cursor: 'pointer', outline: 'none' }}>
                            {t('Order History', 'ऑर्डर इतिहास', 'অর্ডার ইতিহাস')}
                          </summary>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.75rem' }}>
                            {stockistOrders
                              .filter(o => o.status === 'DELIVERED' || (o.status === 'CANCELLED' && o.cancelled_from_status !== 'CONFIRMING'))
                              .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
                              .map(o => (
                                <div key={o.id} id={`order-${o.id}`} data-order-id={o.id} style={{ padding: '0.6rem', background: 'var(--bg-surface)', border: '1px solid var(--border-color)', borderRadius: '6px' }}>
                                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.35rem' }}>
                                    <span style={{ fontWeight: 'bold', fontSize: '0.75rem' }}>Order #{o.id.substring(2).toUpperCase()}</span>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                                      {o.status === 'DELIVERED' && !o.stockist_reviewed && (
                                        <span className="badge" style={{ background: 'rgba(245,158,11,0.15)', color: 'var(--warning-text)', fontSize: '0.6rem' }}>
                                          {t('Needs Review', 'समीक्षा आवश्यक', 'রিভিউ প্রয়োজন')}
                                        </span>
                                      )}
                                      {o.status === 'DELIVERED' ? (
                                        <span className="badge badge-success" style={{ fontSize: '0.6rem' }}>DELIVERED</span>
                                      ) : (
                                        <span className="badge badge-danger" style={{ fontSize: '0.6rem' }}>CANCELLED</span>
                                      )}
                                    </div>
                                  </div>
                                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                                    <div>{o.customer_name || 'Customer'} • {o.items ? o.items.length : 0} {t(plural(o.items ? o.items.length : 0, 'item', 'items'), 'आइटम', 'আইটেম')}</div>
                                    <div style={{ color: 'var(--text-main)', marginTop: '0.1rem' }}>Total: ₹{parseFloat(o.total_price || 0).toFixed(2)}</div>
                                    {o.status === 'CANCELLED' && o.cancelled_by && (
                                      <div style={{ marginTop: '0.2rem', color: 'var(--danger-text)' }}>
                                        {t('Cancelled by', 'द्वारा रद्द', 'বাতিল করেছেন')} {o.cancelled_by}
                                      </div>
                                    )}
                                  </div>
                                  {(o.status === 'DELIVERED' || o.status === 'CANCELLED') && (
                                    <button 
                                      className="btn btn-secondary" 
                                      style={{ width: '100%', padding: '0.25rem 0', marginTop: '0.5rem', fontSize: '0.65rem', background: 'rgba(245,158,11,0.06)', color: 'var(--warning-text)', border: '1px solid rgba(245,158,11,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.25rem' }}
                                      onClick={() => {
                                        setSubmittingFeedbackOrder(o);
                                        setFeedbackRating(5);
                                        setFeedbackReason('');
                                        setReportFlag(false);
                                      }}
                                    >
                                      <UserCheck size={12} /> {t('Rate Customer', 'ग्राहक को रेट करें', 'ক্রেতাকে রেটিং দিন')}
                                    </button>
                                  )}
                                </div>
                              ))}
                            {stockistOrders.filter(o => o.status === 'DELIVERED' || (o.status === 'CANCELLED' && o.cancelled_from_status !== 'CONFIRMING')).length === 0 && (
                              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'center', padding: '0.5rem 0' }}>
                                No history
                              </div>
                            )}
                          </div>
                        </details>
                      </div>
                    </>
                  )}

                  {stockistActiveTab === 'inventory' && (
                    <>
                      {/* Inventory Restock Panel */}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.4rem' }}>
                        <h3 style={{ fontSize: '0.9rem', margin: 0, display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                          <Package size={14} style={{ color: 'var(--primary)' }} /> {t("Inventory SKU list", "इन्वेंट्री SKU सूची", "ইনভেন্টরি SKU তালিকা")}
                        </h3>
                        <button 
                          className="btn btn-accent" 
                          style={{ padding: '0.25rem 0.5rem', fontSize: '0.65rem', height: '28px', minHeight: '28px' }} 
                          onClick={() => setShowAddProductModal(true)}
                        >
                          {t("+ Add SKU", "+ SKU जोड़ें", "+ SKU যোগ করুন")}
                        </button>
                      </div>

                      {/* Stockist Inventory Search Bar (#5) */}
                      <div style={{ position: 'relative' }}>
                        <input 
                          type="text" 
                          placeholder={t("Search stock inventory...", "स्टॉक इन्वेंट्री खोजें...", "ইনভেন্টরি খুঁজুন...")}
                          className="text-input" 
                          style={{ width: '100%', paddingLeft: '2.25rem', height: '36px', minHeight: '36px', fontSize: '0.75rem' }}
                          value={stockistProductSearch}
                          onChange={e => setStockistProductSearch(e.target.value)}
                        />
                        <Search size={14} style={{ position: 'absolute', left: '0.75rem', top: '11px', color: 'var(--text-muted)' }} />
                        {stockistProductSearch && (
                          <button 
                            onClick={() => setStockistProductSearch('')}
                            style={{ position: 'absolute', right: '0.75rem', top: '10px', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
                          >
                            <X size={14} />
                          </button>
                        )}
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', background: 'var(--surface-overlay)', padding: '0.4rem 0.6rem', borderRadius: '6px', border: '1px solid var(--border-color)' }}>
                        <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>{t("Low Stock Threshold:", "कम स्टॉक सीमा:", "কম স্টক থ্রেশহোল্ড:")}</span>
                              <NumberStepper value={lowStockThreshold} onChange={v => setLowStockThreshold(parseInt(v, 10))} min={0} step={1} decimals={0} size="sm" />
                      </div>
                      
                      <div className="input-group" style={{ margin: 0 }}>
                        <label className="input-label" style={{ fontSize: '0.65rem' }}>Select Wholesaler (পাইকারি বিক্রেতা)</label>
                        <select className="text-input" 
                          value={selectedRestockVendorId} 
                          onChange={e => setSelectedRestockVendorId(e.target.value)}
                          style={{ fontSize: '0.7rem', }}
                        >
                          {stockistApprovedVendors.map(v => (
                            <option key={v.id} value={v.id}>{v.name}</option>
                          ))}
                          {stockistApprovedVendors.length === 0 && (
                            <option value="">{t("No Approved Wholesalers", "कोई स्वीकृत थोक विक्रेता नहीं", "কোনো অনুমোদিত পাইকারি বিক্রেতা নেই")}</option>
                          )}
                        </select>
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                        {stockistProducts
                          .filter(p => p.name.toLowerCase().includes(stockistProductSearch.toLowerCase()))
                          .map(p => {
                            const isLowStock = p.stock_qty < parseInt(lowStockThreshold || '15', 10);
                            return (
                              <div key={p.id} ref={el => { if (el && p.id === highlightedProductId) el.scrollIntoView({ behavior: 'smooth', block: 'center' }); }} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', background: p.id === highlightedProductId ? 'rgba(76, 175, 80, 0.2)' : 'var(--bg-surface)', padding: '0.5rem 0.75rem', borderRadius: '6px', border: isLowStock ? '1px dashed var(--warning)' : '1px solid var(--border-color)', fontSize: '0.75rem', position: 'relative', transition: 'background-color 1s' }}>
                                <div style={{ flex: 1 }}>
                                  <div style={{ fontWeight: '600', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                                    {p.name}
                                    {p.bill_status === 'PENDING' && (
                                      <span style={{ fontSize: '0.65rem', background: 'var(--warning)', color: 'var(--bg-main)', padding: '2px 6px', borderRadius: 10 }}>
                                        {t('Awaiting bill check', 'बिल की जांच की प्रतीक्षा', 'বিলের চেকের অপেক্ষায়')}
                                      </span>
                                    )}
                                    {p.bill_status === 'VERIFIED' && (
                                      <span style={{ fontSize: '0.65rem', background: 'var(--accent)', color: 'var(--on-primary)', padding: '2px 6px', borderRadius: 10 }}>
                                        {t('Verified', 'सत्यापित', 'যাচাইকৃত')}
                                      </span>
                                    )}
                                    {p.bill_status === 'REJECTED' && (
                                      <span style={{ fontSize: '0.65rem', background: 'var(--danger-bg)', color: 'var(--danger-text)', padding: '2px 6px', borderRadius: 10 }} title={p.rejection_reason}>
                                        {t('Rejected', 'अस्वीकृत', 'প্রত্যাখ্যাত')}{p.rejection_reason ? `: ${p.rejection_reason}` : ''}
                                      </span>
                                    )}
                                    {p.is_sellable === false && (
                                      <div style={{ background: 'var(--danger-bg)', border: '1px solid var(--danger)', padding: '0.2rem 0.5rem', borderRadius: '4px', marginTop: '0.25rem', color: 'var(--danger-text)', fontSize: '0.65rem', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                          <AlertTriangle size={12} />
                                          <strong>{t("Not selling. Bill rejected", "बिक्री बंद. बिल अस्वीकृत", "বিক্রি বন্ধ. বিল প্রত্যাখ্যাত")}</strong>
                                        </div>
                                        {p.rejection_reason && <div>{t("Reason:", "कारण:", "কারণ:")} {p.rejection_reason}</div>}
                                        <button className="btn btn-secondary" style={{ fontSize: '0.6rem', padding: '0.15rem 0.4rem', alignSelf: 'flex-start', marginTop: '0.15rem', color: 'var(--text-main)', borderColor: 'var(--danger)' }} onClick={() => handleStartEditProduct(p)}>
                                          {t("Re-upload Bill", "बिल फिर से अपलोड करें", "বিল পুনরায় আপলোড করুন")}
                                        </button>
                                      </div>
                                    )}
                                    <Edit 
                                      size={12} 
                                      style={{ color: 'var(--text-muted)', cursor: 'pointer', verticalAlign: 'middle' }} 
                                      onClick={() => handleStartEditProduct(p)}
                                    />
                                    <button
                                      className="btn btn-danger"
                                      style={{ padding: '0.15rem 0.4rem', fontSize: '0.65rem', display: 'flex', alignItems: 'center', gap: '0.2rem' }}
                                      onClick={() => handleDeleteProduct(p)}
                                    >
                                      <Trash2 size={12} /> {t('Delete', 'हटाएं', 'মুছে ফেলুন')}
                                    </button>
                                  </div>
                                  <div style={{ color: 'var(--text-muted)', fontSize: '0.65rem', display: 'flex', alignItems: 'center', gap: '0.25rem', marginTop: '0.25rem' }}>
                                    <span>{t("Stock qty:", "स्टॉक मात्रा:", "স্টক পরিমাণ:")}</span>
                                    <strong style={{ color: p.stock_qty > 0 ? 'var(--accent)' : 'var(--danger)' }}>{p.stock_qty}</strong>
                                    {isLowStock && (
                                      <span style={{ color: 'var(--warning-text)', display: 'inline-flex', alignItems: 'center', gap: '0.15rem', fontWeight: 'bold' }}>
                                        <AlertTriangle size={10} /> {t("Low Stock", "कम स्टॉक", "কম স্টক")}
                                      </span>
                                    )}
                                  </div>
                                </div>
                                <div style={{ display: 'flex', gap: '0.35rem', alignItems: 'center' }}>
                          <NumberStepper value={restockQuantities[p.id] || 20} onChange={v => setRestockQuantities(prev => ({ ...prev, [p.id]: parseInt(v, 10) }))} min={1} step={1} decimals={0} size="sm" />
                                  <button 
                                    className="btn btn-accent" 
                                    style={{ padding: '0.25rem 0.5rem', fontSize: '0.7rem', minHeight: '28px', height: '28px' }}
                                    onClick={() => handlePurchaseStock(p.id, restockQuantities[p.id] || 20, selectedRestockVendorId)}
                                  >
                                    {t('Buy', 'खरीदें', 'কিনুন')}
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        {stockistProducts.filter(p => p.name.toLowerCase().includes(stockistProductSearch.toLowerCase())).length === 0 && (
                          <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', textAlign: 'center', padding: '1rem' }}>{t("No matching inventory products.", "कोई मिलान वाले इन्वेंट्री उत्पाद नहीं।", "কোনো মিলতি ইনভেন্টরি পণ্য নেই।")}</p>
                        )}
                      </div>
                    </>
                  )}

                  {stockistActiveTab === 'analytics' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                      <h3 style={{ fontSize: '0.9rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.4rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                        <BarChart2 size={14} style={{ color: 'var(--primary)' }} />
                        {t("Performance Analytics", "प्रदर्शन विश्लेषण", "পারফরম্যান্স অ্যানালিটিক্স")}
                      </h3>

                      {stockistAnalytics ? (
                        <>
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem' }}>
                            <div className="glass-card" style={{ padding: '0.75rem', textAlign: 'center' }}>
                              <span style={{ fontSize: '0.55rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{t("Today's Sales", "आज की बिक्री", "আজকের বিক্রি")}</span>
                              <h3 style={{ fontSize: '1.2rem', color: 'var(--text-main)', margin: '0.15rem 0' }}>₹{stockistAnalytics.today_earnings.toFixed(2)}</h3>
                              <span style={{ fontSize: '0.55rem', color: 'var(--accent)', fontWeight: 'bold' }}>{stockistAnalytics.today_order_count} {t(plural(stockistAnalytics.today_order_count, 'order', 'orders'), 'ऑर्डर', 'অর্ডার')}</span>
                              <button
                                type="button"
                                className={`shop-toggle ${(isWithinOpeningHours(stockistProfile) && !stockistProfile.manual_closed) ? 'is-open' : 'is-closed'}`}
                                style={{ margin: '1rem auto' }}
                                onClick={async () => {
                                  const withinHours = isWithinOpeningHours(stockistProfile);
                                  if (withinHours || stockistProfile.manual_closed) {
                                    const next = !stockistProfile.manual_closed;
                                    setStockistProfile(prev => ({ ...prev, manual_closed: next }));
                                    try {
                                      const res = await fetch(`${API_BASE}/stockist/profile`, {
                                        method: 'PATCH',
                                        headers: { 'Content-Type': 'application/json', 'X-User-Id': currentUser.id },
                                        body: JSON.stringify({ manual_closed: next })
                                      });
                                      const data = await res.json();
                                      if (data.stockist) {
                                  setStockistProfile(data.stockist);
                                  setSettingsDraft(prev => prev ? ({ ...prev, manual_closed: data.stockist.manual_closed }) : prev);
                                }
                                      showToast(next ? t('Shop closed', 'दुकान बंद', 'দোকান বন্ধ') : t('Shop opened', 'दुकान खुली', 'দোকান খোলা'), 'success');
                                    } catch (e) {
                                      setStockistProfile(prev => ({ ...prev, manual_closed: !next }));
                                      showToast(t("Couldn't update shop status. Try again", "दुकान की स्थिति अपडेट नहीं हो सकी. पुनः प्रयास करें", "দোকানের অবস্থা আপডেট করা যায়নি. আবার চেষ্টা করুন"), 'error');
                                    }
                                  } else {
                                    showToast(
                                      t(`Your shop is outside its opening hours (${stockistProfile.opening_time}–${stockistProfile.closing_time}). Update your hours in Operational Settings to open now.`,
                                        `आपकी दुकान खुलने के समय के बाहर है (${stockistProfile.opening_time}–${stockistProfile.closing_time})। अभी खोलने के लिए Operational Settings में अपना समय बदलें।`,
                                        `আপনার দোকান খোলার সময়ের বাইরে (${stockistProfile.opening_time}–${stockistProfile.closing_time})। এখন খুলতে Operational Settings-এ আপনার সময় পরিবর্তন করুন।`),
                                      'error'
                                    );
                                  }
                                }}
                                aria-pressed={(isWithinOpeningHours(stockistProfile) && !stockistProfile.manual_closed)}
                                aria-label={(isWithinOpeningHours(stockistProfile) && !stockistProfile.manual_closed) ? t('Shop open, tap to close', 'दुकान खुली है, बंद करने के लिए टैप करें', 'দোকান খোলা, বন্ধ করতে ট্যাপ করুন') : t('Shop closed, tap to open', 'दुकान बंद है, खोलने के लिए टैप करें', 'দোকান বন্ধ, খুলতে ট্যাপ করুন')}
                              >
                                <span className="shop-toggle-label">{(isWithinOpeningHours(stockistProfile) && !stockistProfile.manual_closed) ? t('OPEN','खुला','খোলা') : t('CLOSED','बंद','বন্ধ')}</span>
                                <span className="shop-toggle-knob"></span>
                              </button>
                            </div>
                            <div className="glass-card" style={{ padding: '0.75rem', textAlign: 'center' }}>
                              <span style={{ fontSize: '0.55rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{t("Avg Order Value", "औसत ऑर्डर मूल्य", "গড় অর্ডার মূল্য")}</span>
                              <h3 style={{ fontSize: '1.2rem', color: 'var(--text-main)', margin: '0.15rem 0' }}>₹{stockistAnalytics.avg_order_value.toFixed(2)}</h3>
                              <span style={{ fontSize: '0.55rem', color: 'var(--text-muted)' }}>{t("fulfilled orders", "पूरे किए गए ऑर्डर", "সম্পন্ন অর্ডার")}</span>
                            </div>
                          </div>

                          <div className="glass-card" style={{ padding: '0.75rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                              <span style={{ fontSize: '0.55rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                {analyticsRange === 'weekly' ? t('7-Day Sales Trend (₹)', '7-दिवसीय बिक्री रुझान (₹)', '৭-দিনের সেলস ট্রেন্ড (₹)') : t('4-Week Sales Trend (₹)', '4-सप्ताह बिक्री रुझान (₹)', '৪-সপ্তাহের সেলস ট্রেন্ড (₹)')}
                              </span>
                              <div style={{ display: 'flex', background: 'var(--surface-overlay)', borderRadius: '4px', padding: '0.1rem' }}>
                                <button
                                  type="button"
                                  onClick={() => setAnalyticsRange('weekly')}
                                  aria-pressed={analyticsRange === 'weekly'}
                                  style={{
                                    border: 'none',
                                    fontSize: '0.7rem',
                                    padding: '0.25rem 0.6rem',
                                    borderRadius: '3px',
                                    cursor: 'pointer',
                                    background: analyticsRange === 'weekly' ? 'var(--primary)' : 'transparent',
                                    color: analyticsRange === 'weekly' ? 'var(--on-primary)' : 'var(--text-main)',
                                    fontWeight: 'bold'
                                  }}
                                >
                                  {t('Weekly', 'साप्ताहिक', 'সাপ্তাহিক')}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setAnalyticsRange('monthly')}
                                  aria-pressed={analyticsRange === 'monthly'}
                                  style={{
                                    border: 'none',
                                    fontSize: '0.7rem',
                                    padding: '0.25rem 0.6rem',
                                    borderRadius: '3px',
                                    cursor: 'pointer',
                                    background: analyticsRange === 'monthly' ? 'var(--primary)' : 'transparent',
                                    color: analyticsRange === 'monthly' ? 'var(--on-primary)' : 'var(--text-main)',
                                    fontWeight: 'bold'
                                  }}
                                >
                                  {t('Monthly', 'मासिक', 'মাসিক')}
                                </button>
                              </div>
                            </div>
                            <div style={{ height: 130, width: '100%', marginTop: '0.5rem' }}>
                              <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={analyticsRange === 'weekly' ? stockistAnalytics.weekly_data : (stockistAnalytics.monthly_data || [])} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                                  <CartesianGrid strokeDasharray="3 3" stroke='var(--surface-overlay)' />
                                  <XAxis dataKey="day" stroke="var(--text-muted)" fontSize={8} tickLine={false} />
                                  <YAxis stroke="var(--text-muted)" fontSize={8} tickLine={false} />
                                  <Tooltip 
                                    contentStyle={{ background: 'var(--bg-main)', border: '1px solid var(--border-color)', borderRadius: '6px', fontSize: '9px' }}
                                  />
                                  <Bar dataKey="earnings" fill="var(--primary)" radius={[2, 2, 0, 0]} />
                                </BarChart>
                              </ResponsiveContainer>
                            </div>
                          </div>

                          <div className="glass-card" style={{ padding: '0.75rem' }}>
                            <span style={{ fontSize: '0.55rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Fulfillment Status</span>
                            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem', alignItems: 'center' }}>
                              <div style={{ flex: 1 }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.65rem', marginBottom: '0.15rem' }}>
                                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.15rem' }}><CheckCircle2 size={10} style={{ color: 'var(--accent)' }} /> Fulfilled: <strong>{stockistAnalytics.total_fulfilled}</strong></span>
                                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.15rem' }}><AlertCircle size={10} style={{ color: 'var(--danger-text)' }} /> Cancelled: <strong>{stockistAnalytics.total_cancelled}</strong></span>
                                </div>
                                <div style={{ height: '6px', background: 'var(--surface-overlay)', borderRadius: '3px', overflow: 'hidden', display: 'flex' }}>
                                  {stockistAnalytics.total_fulfilled + stockistAnalytics.total_cancelled > 0 ? (
                                    <>
                                      <div style={{ width: `${(stockistAnalytics.total_fulfilled / (stockistAnalytics.total_fulfilled + stockistAnalytics.total_cancelled)) * 100}%`, background: 'var(--accent)' }} />
                                      <div style={{ width: `${(stockistAnalytics.total_cancelled / (stockistAnalytics.total_fulfilled + stockistAnalytics.total_cancelled)) * 100}%`, background: 'var(--danger)' }} />
                                    </>
                                  ) : (
                                    <div style={{ width: '100%', background: 'var(--border-color)' }} />
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>

                          <div className="glass-card" style={{ padding: '0.75rem' }}>
                            <span style={{ fontSize: '0.55rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Top Selling Products</span>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', marginTop: '0.5rem' }}>
                              {stockistAnalytics.top_products.map((p, idx) => (
                                <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', paddingBottom: '0.2rem', borderBottom: '1px solid var(--border-color)' }}>
                                  <span style={{ color: 'var(--text-main)' }}>{idx + 1}. {p.name}</span>
                                  <span style={{ color: 'var(--accent)', fontWeight: 'bold' }}>{p.qty} sold</span>
                                </div>
                              ))}
                              {stockistAnalytics.top_products.length === 0 && (
                                <p style={{ color: 'var(--text-muted)', fontSize: '0.65rem', textAlign: 'center' }}>No products sold yet.</p>
                              )}
                            </div>
                          </div>
                        </>
                      ) : (
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', textAlign: 'center' }}>Loading analytics...</p>
                      )}
                    </div>
                  )}

                  

                  

                  {/* Stockist-Side Rate Customer Modal Overlay */}
                  {submittingFeedbackOrder && currentUser.role === 'STOCKIST' && (
                    <div style={{ position: 'absolute', inset: 0, background: 'var(--bg-main)', zIndex: 'var(--z-sheet-raised)', display: 'flex', flexDirection: 'column', padding: '1.5rem', justifyContent: 'center' }}>
                      <div className="glass-card" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <h3 style={{ fontSize: '1.1rem', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                          <UserCheck size={16} style={{ color: 'var(--accent)' }} />
                          {t('Rate Customer', 'ग्राहक को रेट करें', 'ক্রেতাকে রেটিং দিন')}
                        </h3>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>
                          {t('Rate behavior of', 'व्यवहार को रेट करें', 'ব্যবহারের রেটিং দিন')}: <strong>{submittingFeedbackOrder.customer_name || t('Customer', 'ग्राहक', 'ক্রেতা')}</strong>
                        </p>
                        
                        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
                          {[1,2,3,4,5].map(star => (
                            <span 
                              key={star} 
                              style={{ fontSize: '1.5rem', cursor: 'pointer', color: star <= feedbackRating ? 'var(--warning)' : 'var(--text-muted)' }}
                              onClick={() => setFeedbackRating(star)}
                            >
                              ★
                            </span>
                          ))}
                        </div>

                        <div className="input-group">
                          <label className="input-label">{t('Details / Comment', 'विवरण / टिप्पणी', 'মন্তব্য / বিবরণ')}</label>
                          <textarea 
                            className="text-input" 
                            style={{ height: '60px', fontSize: '0.75rem' }} 
                            placeholder={t('e.g. Abusive behavior, pickup no-show', 'जैसे: अभद्र व्यवहार, पिकअप नो-शो', 'যেমন: খারাপ ব্যবহার বা পিকআপ করতে না আসা')}
                            value={feedbackReason}
                            onChange={e => setFeedbackReason(e.target.value)}
                          />
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                          <input 
                            type="checkbox" 
                            id="reportCustomerFlag" 
                            checked={reportFlag} 
                            onChange={e => setReportFlag(e.target.checked)} 
                          />
                          <label htmlFor="reportCustomerFlag" style={{ fontSize: '0.75rem', color: 'var(--text-main)', cursor: 'pointer' }}>
                            {t('Report Customer for serious violation', 'गंभीर उल्लंघन के लिए रिपोर्ट करें', 'গুরুতর নিয়ম লঙ্ঘনের জন্য রিপোর্ট করুন')}
                          </label>
                        </div>

                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <button className="btn btn-accent" style={{ flex: 1 }} onClick={() => handleSaveFeedback('STOCKIST')}>
                            {t('Submit', 'जमा करें', 'জমা দিন')}
                          </button>
                          <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => { setSubmittingFeedbackOrder(null); setFeedbackRating(5); setFeedbackReason(''); setReportFlag(false); }}>
                            {t('Skip for now', 'अभी छोड़ें', 'আপাতত এড়িয়ে যান')}
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {showAddProductModal && (
                    <div style={{ position: 'absolute', inset: 0, background: 'var(--bg-main)', zIndex: 'var(--z-sheet-raised)', display: 'flex', flexDirection: 'column', padding: '1rem', overflowY: 'auto', WebkitOverflowScrolling: 'touch' }}>
                      <div className="glass-card" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
                        <h3 style={{ fontSize: '1.1rem', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                          <Package size={16} style={{ color: 'var(--accent)' }} />
                          {t('Add New SKU', 'नया SKU जोड़ें', 'নতুন SKU যোগ করুন')}
                        </h3>
                        
                        <div className="input-group">
                          <label className="input-label">{t('Product Name', 'उत्पाद का नाम', 'পণ্যের নাম')} *</label>
                          <input 
                            type="text" 
                            className="text-input" 
                            value={newProdName} 
                            onChange={e => setNewProdName(e.target.value)} 
                            placeholder={t('e.g. Basmati Rice 1kg', 'उदा. बासमती चावल 1 किग्रा', 'যেমন বাসমতী চাল ১ কেজি')}
                            maxLength={80}
                            required
                          />
                        </div>
                        
                        <div className="input-group">
                          <label className="input-label">{t('Description (optional)', 'विवरण (वैकल्पिक)', 'বিবরণ (ঐচ্ছিক)')}</label>
                          <textarea className="text-input" rows={2} maxLength={200}
                            placeholder={t('Describe this product for customers…','ग्राहकों के लिए इस उत्पाद का वर्णन करें…','গ্রাহকদের জন্য এই পণ্যটি বর্ণনা করুন…')}
                            value={newProdDescription} onChange={e => setNewProdDescription(e.target.value)} />
                        </div>
                        
                        <div className="input-group">
                          <label className="input-label">{t('Selling Price (₹)', 'विक्रय मूल्य (₹)', 'বিক্রয় মূল্য (₹)')}</label>
                          <input type="number" inputMode="numeric" min="1" max="100000" step="1" onKeyDown={e => { if (['e', 'E', '+', '-', '.'].includes(e.key)) e.preventDefault(); }} className="text-input" value={newProdPrice} onChange={e => setNewProdPrice(e.target.value)} />
                        </div>
                        
                        <div className="input-group">
                          <label className="input-label">{t('Cost Price (₹)', 'लागत मूल्य (₹)', 'ক্রয় মূল্য (₹)')}</label>
                          <input type="number" inputMode="numeric" min="0" max="100000" step="1" onKeyDown={e => { if (['e', 'E', '+', '-', '.'].includes(e.key)) e.preventDefault(); }} className="text-input" value={newProdCostPrice} onChange={e => setNewProdCostPrice(e.target.value)} />
                          <small style={{ color: 'var(--text-muted)', fontSize: '0.65rem', display: 'block', marginTop: '0.2rem' }}>
                            {t('Points customers earn are based on your margin', 'ग्राहकों द्वारा अर्जित अंक आपके मार्जिन पर आधारित होते हैं', 'গ্রাহকদের অর্জিত পয়েন্ট আপনার মার্জিনের ওপর ভিত্তি করে নির্ধারিত হয়')}
                          </small>
                        </div>
                        
                        <div className="input-group">
                          <label className="input-label">{t('Category', 'श्रेणी', 'বিভাগ')}</label>
                          <select className="text-input" value={newProdCategory} onChange={e => setNewProdCategory(e.target.value)}>
                            <option value="groceries">{t('Groceries', 'किराना', 'মুদিখানা')}</option>
                            <option value="broadband">{t('Broadband', 'ब्रॉडबैंड', 'ব্রডব্যান্ড')}</option>
                            <option value="electronics">{t('Electronics', 'इलेक्ट्रॉनिक्स', 'ইলেকট্রনিক্স')}</option>
                            <option value="utilities">{t('Utilities', 'उपयोगिताएँ', 'ইউটিলিটি')}</option>
                          </select>
                        </div>
                        
                        <div className="input-group">
                          <label className="input-label">{t('Initial Stock', 'प्रारंभिक स्टॉक', 'প্রাথমিক স্টক')}</label>
                          <input type="number" inputMode="numeric" min="0" max="100000" step="1" onKeyDown={e => { if (['e', 'E', '+', '-', '.'].includes(e.key)) e.preventDefault(); }} className="text-input" value={newProdInitialStock} onChange={e => setNewProdInitialStock(e.target.value)} />
                        </div>

                        <div className="input-group">
                          <label className="input-label">Product Image</label>
                          <p style={{ fontSize: '0.65rem', margin: '0 0 0.35rem 0' }}>
                            Square image works best. At least 400×400 pixels. JPG, PNG or WebP. Maximum 5 MB.
                          </p>
                          <input 
                            type="file" 
                            accept=".jpg,.jpeg,.png,.webp"
                            className="text-input" 
                            onChange={async e => {
                              const file = e.target.files[0];
                              if (!file) { setNewProdImageFile(null); setNewProdImagePreview(null); return; }
                              if (file.size > 5 * 1024 * 1024) {
                                const sizeMb = (file.size / (1024 * 1024)).toFixed(1).replace('.0', '');
                                showToast(`That image is ${sizeMb} MB. Please use one under 5 MB.`, 'error');
                                return;
                              }
                              if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
                                showToast('Please use a JPG, PNG or WebP image.', 'error');
                                return;
                              }
                              // read dimensions first for the sane floor
                              const dims = await new Promise(res => {
                                const u = URL.createObjectURL(file); const im = new window.Image();
                                im.onload = () => { res({ w: im.width, h: im.height }); URL.revokeObjectURL(u); };
                                im.onerror = () => { res(null); URL.revokeObjectURL(u); };
                                im.src = u;
                              });
                              if (!dims) { showToast('Please use a JPG, PNG or WebP image.', 'error'); return; }
                              if (dims.w < 200 || dims.h < 200) {
                                showToast(`That image is ${dims.w}×${dims.h}. Please use one at least 200×200.`, 'error');
                                return;
                              }
                              try {
                                const { blob, previewUrl } = await resizeImageToSquare(file, 512, 0.85);
                                // wrap blob as a File so the existing formData.append sends exactly what it expects
                                const processed = new window.File([blob], (file.name.replace(/\.[^.]+$/, '') || 'product') + '.jpg', { type: 'image/jpeg' });
                                setNewProdImageFile(processed);
                                setNewProdImagePreview(previewUrl);
                              } catch {
                                showToast('Could not process that image. Try another.', 'error');
                              }
                            }}
                          />
                          {newProdImagePreview && (
                            <div style={{ marginTop: '0.5rem', textAlign: 'center' }}>
                              <img src={newProdImagePreview} alt="Preview" style={{ width: '90px', height: '90px', objectFit: 'cover', objectPosition: 'center', borderRadius: '8px', border: '1px solid var(--border-color)' }} />
                              <p style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                                This is how it will appear. Use a square image if anything important is cut off.
                              </p>
                            </div>
                          )}
                        </div>

                        <div className="input-group">
                          <label className="input-label">
                            {t('Wholesale bill / invoice (photo)', 'थोक बिल / चालान (फोटो)', 'পাইকারি বিল / ইনভয়েস (ছবি)')} <span style={{ color: 'var(--danger-text)' }}>*</span>
                          </label>
                          <input 
                            type="file" 
                            accept=".jpg,.jpeg,.png,.webp"
                            className="text-input" 
                            onChange={e => {
                              const file = e.target.files[0];
                              if (file && file.size > 8 * 1024 * 1024) {
                                showToast('Bill photo exceeds 8 MB limit', 'error');
                                return;
                              }
                              setNewProdBillFile(file || null);
                            }}
                          />
                          {newProdBillFile && (
                            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.2rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                              <Check size={14} style={{ color: 'var(--success-text)', flexShrink: 0 }} />
                              <span>Selected: {newProdBillFile.name} ({(newProdBillFile.size / 1024).toFixed(1)} KB)</span>
                            </div>
                          )}
                          <p style={{ fontSize: '0.65rem', color: 'var(--text-muted)', margin: '0.35rem 0 0 0' }}>
                            Upload a photo of the wholesaler's bill or invoice showing you paid the cost price for this stock. This helps us verify prices are honest. Bills are only visible to Beniffy admin.
                          </p>
                        </div>
                        
                        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                          <button 
                            className="btn btn-accent" 
                            style={{ flex: 1 }} 
                            onClick={handleAddNewProduct}
                            disabled={!newProdName || newProdName.trim().length < 2}
                          >
                            {t('Add Product', 'उत्पाद जोड़ें', 'পণ্য যোগ করুন')}
                          </button>
                          <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setShowAddProductModal(false)}>
                            {t('Cancel', 'रद्द करें', 'বাতিল করুন')}
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {editingProduct && (
                    <div style={{ position: 'absolute', inset: 0, background: 'var(--bg-main)', zIndex: 'var(--z-sheet-raised)', display: 'flex', flexDirection: 'column', padding: '1rem', overflowY: 'auto', WebkitOverflowScrolling: 'touch' }}>
                      <div className="glass-card" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
                        <h3 style={{ fontSize: '1.1rem', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                          <Edit size={16} style={{ color: 'var(--accent)' }} />
                          {t('Edit SKU details', 'SKU विवरण संपादित करें', 'SKU বিবরণ সংশোধন করুন')}
                        </h3>

                        {(Math.abs(parseFloat(editProdPrice || 0) - editingProduct.price) > 0.001 || Math.abs(parseFloat(editProdCostPrice || 0) - editingProduct.cost_price) > 0.001) && (
                          <div style={{ background: 'var(--danger-bg)', border: '1px solid var(--danger)', padding: '0.5rem', borderRadius: '6px', fontSize: '0.75rem', color: 'var(--danger-text)' }}>
                            ⚠️ Price change detected. A new bill is required.
                          </div>
                        )}
                        
                        <div className="input-group">
                          <label className="input-label">{t('Product Name', 'उत्पाद का नाम', 'পণ্যের নাম')}</label>
                          <input type="text" className="text-input" value={editProdName} onChange={e => setEditProdName(e.target.value)} />
                        </div>
                        
                        <div className="input-group">
                          <label className="input-label">{t('Description (optional)', 'विवरण (वैकल्पिक)', 'বিবরণ (ঐচ্ছিক)')}</label>
                          <textarea className="text-input" rows={2} maxLength={200}
                            placeholder={t('Describe this product for customers…','ग्राहकों के लिए इस उत्पाद का वर्णन करें…','গ্রাহকদের জন্য এই পণ্যটি বর্ণনা করুন…')}
                            value={editProdDescription} onChange={e => setEditProdDescription(e.target.value)} />
                        </div>
                        
                        <div className="input-group">
                          <label className="input-label">{t('Selling Price (₹)', 'विक्रय मूल्य (₹)', 'বিক্রয় মূল্য (₹)')}</label>
                          <input type="number" inputMode="numeric" min="1" max="100000" step="1" onKeyDown={e => { if (['e', 'E', '+', '-', '.'].includes(e.key)) e.preventDefault(); }} className="text-input" value={editProdPrice} onChange={e => setEditProdPrice(e.target.value)} />
                        </div>
                        
                        <div className="input-group">
                          <label className="input-label">{t('Cost Price (₹)', 'लागत मूल्य (₹)', 'ক্রয় মূল্য (₹)')}</label>
                          <input type="number" inputMode="numeric" min="0" max="100000" step="1" onKeyDown={e => { if (['e', 'E', '+', '-', '.'].includes(e.key)) e.preventDefault(); }} className="text-input" value={editProdCostPrice} onChange={e => setEditProdCostPrice(e.target.value)} />
                          <small style={{ color: 'var(--text-muted)', fontSize: '0.65rem', display: 'block', marginTop: '0.2rem' }}>
                            {t('Points customers earn are based on your margin', 'ग्राहकों द्वारा अर्जित अंक आपके मार्जिन पर आधारित होते हैं', 'গ্রাহকদের অর্জিত পয়েন্ট আপনার মার্জিনের ওপর ভিত্তি করে নির্ধারিত হয়')}
                          </small>
                        </div>

                        <div className="input-group">
                          <label className="input-label">Product Image</label>
                          <p style={{ fontSize: '0.65rem', margin: '0 0 0.35rem 0' }}>
                            Square image works best. At least 400×400 pixels. JPG, PNG or WebP. Maximum 5 MB.
                          </p>
                          <input 
                            type="file" 
                            accept=".jpg,.jpeg,.png,.webp"
                            className="text-input" 
                            onChange={async e => {
                              const file = e.target.files[0];
                              if (!file) {
                                setEditProdImageFile(null);
                                setEditProdImagePreview(editingProduct?.image_url || null);
                                return;
                              }
                              if (file.size > 5 * 1024 * 1024) {
                                const sizeMb = (file.size / (1024 * 1024)).toFixed(1).replace('.0', '');
                                showToast(`That image is ${sizeMb} MB. Please use one under 5 MB.`, 'error');
                                return;
                              }
                              if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
                                showToast('Please use a JPG, PNG or WebP image.', 'error');
                                return;
                              }
                              // read dimensions first for the sane floor
                              const dims = await new Promise(res => {
                                const u = URL.createObjectURL(file); const im = new window.Image();
                                im.onload = () => { res({ w: im.width, h: im.height }); URL.revokeObjectURL(u); };
                                im.onerror = () => { res(null); URL.revokeObjectURL(u); };
                                im.src = u;
                              });
                              if (!dims) { showToast('Please use a JPG, PNG or WebP image.', 'error'); return; }
                              if (dims.w < 200 || dims.h < 200) {
                                showToast(`That image is ${dims.w}×${dims.h}. Please use one at least 200×200.`, 'error');
                                return;
                              }
                              try {
                                const { blob, previewUrl } = await resizeImageToSquare(file, 512, 0.85);
                                // wrap blob as a File so the existing formData.append sends exactly what it expects
                                const processed = new window.File([blob], (file.name.replace(/\.[^.]+$/, '') || 'product') + '.jpg', { type: 'image/jpeg' });
                                setEditProdImageFile(processed);
                                setEditProdImagePreview(previewUrl);
                              } catch {
                                showToast('Could not process that image. Try another.', 'error');
                              }
                            }}
                          />
                          {editProdImagePreview && (
                            <div style={{ marginTop: '0.5rem', textAlign: 'center' }}>
                              <img src={editProdImagePreview} alt="Preview" style={{ width: '90px', height: '90px', objectFit: 'cover', objectPosition: 'center', borderRadius: '8px', border: '1px solid var(--border-color)' }} />
                              <p style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                                This is how it will appear. Use a square image if anything important is cut off.
                              </p>
                            </div>
                          )}
                        </div>

                        <div className="input-group">
                          {!editProdBillFile && (
                            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: '0.3rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                              <span>✓ A bill photo is already on file. You only need to upload a new one if you change the price.</span>
                            </div>
                          )}
                          <label className="input-label">
                            {t('Replace wholesale bill photo', 'थोक बिल फोटो बदलें', 'পাইকারি বিলের ছবি পরিবর্তন করুন')} {priceChanged && <span style={{ color: 'var(--danger-text)' }}>*</span>}
                          </label>
                          <input 
                            type="file" 
                            accept=".jpg,.jpeg,.png,.webp"
                            className="text-input" 
                            onChange={e => {
                              const file = e.target.files[0];
                              if (file && file.size > 8 * 1024 * 1024) {
                                showToast('Bill photo exceeds 8 MB limit', 'error');
                                return;
                              }
                              setEditProdBillFile(file || null);
                            }}
                          />
                          {editProdBillFile && (
                            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.2rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                              <Check size={14} style={{ color: 'var(--success-text)', flexShrink: 0 }} />
                              <span>Selected: {editProdBillFile.name} ({(editProdBillFile.size / 1024).toFixed(1)} KB)</span>
                            </div>
                          )}
                          {!priceChanged && !editProdBillFile && (
                            <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                              Optional. Only required if you change the price.
                            </div>
                          )}
                        </div>

                        <button 
                          type="button"
                          className="btn btn-secondary" 
                          style={{ fontSize: '0.7rem', marginTop: '0.2rem' }}
                          onClick={() => {
                            setBillHistoryProduct(editingProduct);
                            fetch(`${API_BASE}/products/${editingProduct.id}/bill-history`)
                              .then(res => res.json())
                              .then(data => setBillHistoryData(data));
                            setShowBillHistoryModal(true);
                          }}
                        >
                          View bill history for this SKU
                        </button>
                        
                        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                          <button className="btn btn-accent" style={{ flex: 1 }} onClick={handleSaveEditProduct}>
                            {t('Save Changes', 'परिवर्तन सहेजें', 'পরিবর্তন সংরক্ষণ করুন')}
                          </button>
                          <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => { setEditingProduct(null); setEditProdImageFile(null); setEditProdImagePreview(null); }}>
                            {t('Cancel', 'रद्द करें', 'বাতিল করুন')}
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                </div>

                  {stockistActiveTab === 'settings' && stockistProfile && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', paddingBottom: '6rem' }}>
                      <h3 style={{ fontSize: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.4rem', display: 'flex', alignItems: 'center', gap: '0.35rem', margin: 0 }}>
                        <Settings size={16} style={{ color: 'var(--primary)' }} />
                        {t("Shop Settings", "दुकान सेटिंग", "দোকান সেটিংস")}
                      </h3>

                      {/* Manual Closure */}
                      <div className="glass-card" style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem', borderLeft: (isWithinOpeningHours(stockistProfile) && !stockistProfile.manual_closed) ? '3px solid var(--toggle-on)' : '3px solid var(--danger-color)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <h4 style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-main)' }}>{t('Shop Status', 'दुकान की स्थिति', 'দোকানের অবস্থা')}: {!(isWithinOpeningHours(stockistProfile) && !stockistProfile.manual_closed) ? <span style={{color: 'var(--danger-text)'}}>{t('Closed','बंद','বন্ধ')}</span> : <span style={{color: 'var(--success-text)'}}>{t('Open','खुला','খোলা')}</span>}</h4>
                          <button
                            type="button"
                            className={`shop-toggle ${(isWithinOpeningHours(stockistProfile) && !stockistProfile.manual_closed) ? 'is-open' : 'is-closed'}`}
                            onClick={async () => {
                              const withinHours = isWithinOpeningHours(stockistProfile);
                              if (withinHours || stockistProfile.manual_closed) {
                                const next = !stockistProfile.manual_closed;
                                setStockistProfile(prev => ({ ...prev, manual_closed: next, closed_until: '' }));
                                setSettingsDraft(prev => prev ? ({ ...prev, manual_closed: next, closed_until: '' }) : prev);
                                setShowCustomDate(false);
                                setClosedUntilPreset(null);
                                try {
                                  const res = await fetch(`${API_BASE}/stockist/profile`, {
                                    method: 'PATCH',
                                    headers: { 'Content-Type': 'application/json', 'X-User-Id': currentUser.id },
                                    body: JSON.stringify({ manual_closed: next, closed_until: '' })
                                  });
                                  if (!res.ok) throw new Error('save-failed');
                                  const data = await res.json();
                                  if (data.stockist) setStockistProfile(data.stockist);
                                  showToast(next ? t('Shop closed', 'दुकान बंद', 'দোকান বন্ধ') : t('Shop opened', 'दुकान खुली', 'দোকান খোলা'), 'success');
                                } catch (e) {
                                  setStockistProfile(prev => ({ ...prev, manual_closed: !next }));
                                  showToast(t("Couldn't update shop status. Try again", "दुकान की स्थिति अपडेट नहीं हो सकी. पुनः प्रयास करें", "দোকানের অবস্থা আপডেট করা যায়নি. আবার চেষ্টা করুন"), 'error');
                                }
                              } else {
                                showToast(
                                  t(`Your shop is outside its opening hours (${stockistProfile.opening_time}–${stockistProfile.closing_time}). Update your hours in Operational Settings to open now.`,
                                    `आपकी दुकान खुलने के समय के बाहर है (${stockistProfile.opening_time}–${stockistProfile.closing_time})। अभी खोलने के लिए Operational Settings में अपना समय बदलें।`,
                                    `আপনার দোকান খোলার সময়ের বাইরে (${stockistProfile.opening_time}–${stockistProfile.closing_time})। এখন খুলতে Operational Settings-এ আপনার সময় পরিবর্তন করুন।`),
                                  'error'
                                );
                              }
                            }}
                            aria-pressed={(isWithinOpeningHours(stockistProfile) && !stockistProfile.manual_closed)}
                            aria-label={(isWithinOpeningHours(stockistProfile) && !stockistProfile.manual_closed) ? t('Shop open, tap to close', 'दुकान खुली है, बंद करने के लिए टैप करें', 'দোকান খোলা, বন্ধ করতে ট্যাপ করুন') : t('Shop closed, tap to open', 'दुकान बंद है, खोलने के लिए टैप करें', 'দোকান বন্ধ, খুলতে ট্যাপ করুন')}
                          >
                            <span className="shop-toggle-label">{(isWithinOpeningHours(stockistProfile) && !stockistProfile.manual_closed) ? t('OPEN','खुला','খোলা') : t('CLOSED','बंद','বন্ধ')}</span>
                            <span className="shop-toggle-knob"></span>
                          </button>
                        </div>
                        
                        {stockistProfile.manual_closed && (
                          <div className="input-group" style={{ margin: 0 }}>
                            <label className="input-label">{t('Closed until (Optional)', 'तक बंद (वैकल्पिक)', 'পর্যন্ত বন্ধ (ঐচ্ছিক)')}</label>
                            
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '0.5rem' }}>
                              <button
                                className={`btn ${closedUntilPreset === 'next' ? 'btn-accent' : 'btn-outline'}`}
                                onClick={() => { setClosedUntilDraft(''); setClosedUntilPreset('next'); setShowCustomDate(false); }}
                                style={{ textAlign: 'left', padding: '0.5rem' }}
                              >
                                {t('Until next opening', 'अगले खुलने तक', 'পরবর্তী খোলা পর্যন্ত')} <span style={{ fontSize: '0.7rem', opacity: 0.8 }}>({t('Shop reopens automatically at your next opening time', 'आपकी अगली खुलने के समय दुकान अपने आप खुल जाएगी', 'আপনার পরবর্তী খোলার সময়ে দোকানটি স্বয়ংক্রিয়ভাবে খুলে যাবে')})</span>
                              </button>
                              
                              <button
                                className={`btn ${closedUntilPreset === '2h' ? 'btn-accent' : 'btn-outline'}`}
                                onClick={() => { setClosedUntilDraft(new Date(Date.now() + 2 * 3600 * 1000).toISOString()); setClosedUntilPreset('2h'); setShowCustomDate(false); }}
                                style={{ textAlign: 'left', padding: '0.5rem' }}
                              >
                                {t('2 hours', '2 घंटे', '২ ঘন্টা')}
                              </button>
                              

                              <button
                                className={`btn ${closedUntilPreset === 'tomorrow' ? 'btn-accent' : 'btn-outline'}`}
                                onClick={() => {
                                  const d = new Date();
                                  d.setDate(d.getDate() + 1);
                                  const op = stockistProfile.opening_time || '09:00';
                                  const [h, m] = op.split(':');
                                  d.setHours(parseInt(h, 10), parseInt(m, 10), 0, 0);
                                  setClosedUntilDraft(d.toISOString());
                                  setClosedUntilPreset('tomorrow');
                                  setShowCustomDate(false);
                                }}
                                style={{ textAlign: 'left', padding: '0.5rem' }}
                              >
                                {t('Tomorrow morning', 'कल सुबह', 'আগামীকাল সকালে')}
                              </button>

                              <button
                                className={`btn ${closedUntilPreset === 'custom' ? 'btn-accent' : 'btn-outline'}`}
                                onClick={() => { setShowCustomDate(true); setClosedUntilPreset('custom'); }}
                                style={{ textAlign: 'left', padding: '0.5rem' }}
                              >
                                {t('Specific date', 'विशिष्ट तिथि', 'নির্দিষ্ট তারিখ')} <span style={{ fontSize: '0.7rem', opacity: 0.8 }}>({t('e.g. back from vacation', 'जैसे छुट्टी से वापसी', 'যেমন ছুটি থেকে ফেরা')})</span>
                              </button>

                              {showCustomDate && (
                                <input
                                  type="date"
                                  className="text-input"
                                  min={(() => { const d = new Date(); d.setDate(d.getDate() + 1); return d.toISOString().slice(0,10); })()}
                                  max={(() => { const d = new Date(); d.setDate(d.getDate() + 90); return d.toISOString().slice(0,10); })()}
                                  onChange={e => {
                                    if (!e.target.value) return;
                                    const [y, mo, dd] = e.target.value.split('-').map(Number);
                                    const op = stockistProfile.opening_time || '09:00';
                                    const [h, m] = op.split(':').map(Number);
                                    const d = new Date(y, mo - 1, dd, h, m, 0, 0);
                                    setClosedUntilDraft(d.toISOString());
                                    setClosedUntilPreset('custom');
                                  }}
                                  style={{ marginTop: '0.25rem' }}
                                />
                              )}
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'var(--bg-surface-elevated)', padding: '0.75rem', borderRadius: '4px', color: 'var(--text-main)' }}>
                              <div style={{ fontSize: '0.85rem' }}>
                                <strong>{t('Selected:', 'चयनित:', 'নির্বাচিত:')} </strong>
                                {(closedUntilDraft !== null ? closedUntilDraft : stockistProfile.closed_until) ? new Date(closedUntilDraft !== null ? closedUntilDraft : stockistProfile.closed_until).toLocaleString() : t('Reopens at next opening time', 'अगले खुलने के समय खुलेगा', 'পরবর্তী খোলার সময়ে পুনরায় খুলবে')}
                                {closedUntilDraft !== null && <span style={{ color: 'var(--warning-text)', marginLeft: '0.5rem', fontSize: '0.75rem' }}>{t('(Unsaved)', '(सहेजा नहीं गया)', '(সংরক্ষিত নয়)')}</span>}
                              </div>
                              {closedUntilDraft !== null && (
                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                  <button className="btn btn-secondary" onClick={() => { setClosedUntilDraft(null); setShowCustomDate(false); setClosedUntilPreset(null); }} style={{ padding: '0.4rem 0.8rem' }}>{t('Cancel', 'रद्द करें', 'বাতিল করুন')}</button>
                                  <button className="btn btn-accent" onClick={() => {
                                    setSettingsDraft(prev => ({ ...(prev || stockistProfile), closed_until: closedUntilDraft ?? (prev?.closed_until || '') }));
                                    setClosedUntilDraft(null);
                                    setShowCustomDate(false);
                                    setClosedUntilPreset(null);
                                  }} style={{ padding: '0.4rem 0.8rem' }}>{t('OK', 'ठीक है', 'ঠিক আছে')}</button>
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Operational Settings */}
                      <div className="glass-card" style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        <h4 style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-main)' }}>{t('Operational Settings', 'परिचालन सेटिंग', 'পরিচালন সেটিংস')}</h4>
                        
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                          <div className="input-group" style={{ margin: 0 }}>
                            <label className="input-label">{t('Opening Time', 'खुलने का समय', 'খোলার সময়')}</label>
                            <TimePicker value={(settingsDraft || stockistProfile).opening_time || '09:00'} onChange={(v) => setSettingsDraft(prev => ({ ...(prev || stockistProfile), opening_time: v }))} />
                          </div>
                          <div className="input-group" style={{ margin: 0 }}>
                            <label className="input-label">{t('Closing Time', 'बंद होने का समय', 'বন্ধের সময়')}</label>
                            <TimePicker value={(settingsDraft || stockistProfile).closing_time || '17:00'} onChange={(v) => setSettingsDraft(prev => ({ ...(prev || stockistProfile), closing_time: v }))} />
                          </div>
                        </div>

                        <div className="input-group" style={{ margin: 0 }}>
                          <label className="input-label">{t('Preparation Time (minutes)', 'तैयारी का समय (मिनट)', 'প্রস্তুতির সময় (মিনিট)')}</label>
                          <NumberStepper value={(settingsDraft || stockistProfile).prep_eta_minutes ?? 15} onChange={v => setSettingsDraft(prev => ({ ...(prev || stockistProfile), prep_eta_minutes: parseInt(v, 10) }))} min={5} max={120} step={5} decimals={0} />
                        </div>

                        <div className="input-group" style={{ margin: 0 }}>
                          <label className="input-label">{t('Delivery Radius (km)', 'डिलीवरी का दायरा (किमी)', 'ডেলিভারি ব্যাসার্ধ (কিমি)')}</label>
                          <NumberStepper value={(settingsDraft || stockistProfile).delivery_radius_km ?? 5.0} onChange={v => setSettingsDraft(prev => ({ ...(prev || stockistProfile), delivery_radius_km: parseFloat(v) }))} min={0.5} max={stockistProfile.max_delivery_radius_km || 5.0} step={0.5} decimals={1} suffix="km" />
                          <p style={{ fontSize: '0.65rem', color: 'var(--text-muted)', margin: '0.2rem 0 0 0' }}>{t('Maximum allowed', 'अधिकतम अनुमत', 'সর্বাধিক অনুমোদিত')}: {stockistProfile.max_delivery_radius_km || 5.0} {t('km', 'किमी', 'কিমি')}</p>
                        </div>
                      </div>

                      {/* Payout Details */}
                      <div className="glass-card" style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        <h4 style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-main)' }}>{t('Payout Details', 'भुगतान विवरण', 'পেআউট বিবরণ')}</h4>
                        
                        <div className="input-group" style={{ margin: 0 }}>
                          <label className="input-label">{t('UPI ID (Primary)', 'UPI आईडी (प्राथमिक)', 'UPI আইডি (প্রাথমিক)')}</label>
                          <input 
                            id="settings-field-payout_upi_id"
                            type="text" 
                            placeholder="name@bank" 
                            maxLength={50} 
                            className={`text-input ${settingsErrors.payout_upi_id ? 'input-error' : ''}`} 
                            value={(settingsDraft || stockistProfile).payout_upi_id || ''} 
                            onChange={e => {
                              const val = e.target.value.toLowerCase().replace(/[^a-z0-9.\-_@]/g, '');
                              setSettingsDraft(prev => ({ ...(prev || stockistProfile), payout_upi_id: val }));
                              if (settingsErrors.payout_upi_id) setSettingsErrors(prev => ({ ...prev, payout_upi_id: null }));
                            }} 
                          />
                          {settingsErrors.payout_upi_id && (
                            <p className="field-error-text" style={{ color: 'var(--danger-text)', fontSize: '0.7rem', margin: '0.2rem 0 0 0' }}>{settingsErrors.payout_upi_id}</p>
                          )}
                        </div>

                        <div style={{ borderTop: '1px dashed var(--border-color)', margin: '0.5rem 0' }}></div>

                        <div className="input-group" style={{ margin: 0 }}>
                          <label className="input-label">{t('Bank Account Number (Fallback)', 'बैंक खाता संख्या (वैकल्पिक)', 'ব্যাংক অ্যাকাউন্ট নম্বর (বিকল্প)')}</label>
                          <input 
                            id="settings-field-payout_bank_account"
                            type="text" 
                            className={`text-input ${settingsErrors.payout_bank_account ? 'input-error' : ''}`} 
                            maxLength={18} 
                            inputMode="numeric" 
                            value={(settingsDraft || stockistProfile).payout_bank_account || ''} 
                            onChange={e => {
                              const val = e.target.value.replace(/\D/g, '').slice(0, 18);
                              setSettingsDraft(prev => ({ ...(prev || stockistProfile), payout_bank_account: val }));
                              if (settingsErrors.payout_bank_account) setSettingsErrors(prev => ({ ...prev, payout_bank_account: null }));
                            }} 
                          />
                          {settingsErrors.payout_bank_account && (
                            <p className="field-error-text" style={{ color: 'var(--danger-text)', fontSize: '0.7rem', margin: '0.2rem 0 0 0' }}>{settingsErrors.payout_bank_account}</p>
                          )}
                        </div>
                        <div className="input-group" style={{ margin: 0 }}>
                          <label className="input-label">{t('IFSC Code', 'IFSC कोड', 'IFSC কোড')}</label>
                          <input 
                            id="settings-field-payout_ifsc"
                            type="text" 
                            placeholder="ABCD0123456" 
                            maxLength={11} 
                            className={`text-input ${settingsErrors.payout_ifsc ? 'input-error' : ''}`} 
                            value={(settingsDraft || stockistProfile).payout_ifsc || ''} 
                            onChange={e => {
                              const val = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 11);
                              setSettingsDraft(prev => ({ ...(prev || stockistProfile), payout_ifsc: val }));
                              if (settingsErrors.payout_ifsc) setSettingsErrors(prev => ({ ...prev, payout_ifsc: null }));
                            }} 
                          />
                          {settingsErrors.payout_ifsc && (
                            <p className="field-error-text" style={{ color: 'var(--danger-text)', fontSize: '0.7rem', margin: '0.2rem 0 0 0' }}>{settingsErrors.payout_ifsc}</p>
                          )}
                        </div>
                        <div className="input-group" style={{ margin: 0 }}>
                          <label className="input-label">{t('Account Holder Name', 'खाताधारक का नाम', 'অ্যাকাউন্ট হোল্ডারের নাম')}</label>
                          <input 
                            id="settings-field-payout_account_name"
                            type="text" 
                            className="text-input" 
                            value={(settingsDraft || stockistProfile).payout_account_name || ''} 
                            onChange={e => {
                              const val = e.target.value;
                              setSettingsDraft(prev => ({ ...(prev || stockistProfile), payout_account_name: val }));
                            }} 
                          />
                        </div>
                      </div>

                      {/* Read-Only Information */}
                      <div className="glass-card" style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem', opacity: 0.8 }}>
                        <h4 style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-main)' }}>{t('Account Information', 'खाता जानकारी', 'অ্যাকাউন্ট তথ্য')}</h4>
                        
                        <div style={{ fontSize: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                          <div><span style={{color: 'var(--text-muted)'}}>{t('Region','क्षेत्र','অঞ্চল')}: </span><strong>{regions.find(r => r.id === stockistProfile.region_id)?.name || stockistProfile.region_id}</strong></div>
                          <div><span style={{color: 'var(--text-muted)'}}>{t('Wholesaler','थोक विक्रेता','পাইকারি বিক্রেতা')}: </span><strong>{(stockistAvailableVendors.length > 0 ? stockistAvailableVendors : stockistApprovedVendors).find(v => v.id === stockistProfile.vendor_id)?.name || stockistProfile.vendor_id}</strong></div>
                          <div><span style={{color: 'var(--text-muted)'}}>{t('Current Commission Rate','वर्तमान कमीशन दर','বর্তমান কমিশন হার')}: </span><strong>{stockistProfile.commission_rate != null ? `${stockistProfile.commission_rate}%` : '-'}</strong></div>
                          <div><span style={{color: 'var(--text-muted)'}}>{t('Minimum Order','न्यूनतम ऑर्डर','সর্বনিম্ন অর্ডার')}: </span><strong>₹{stockistProfile.min_order_value}</strong></div>
                          <p style={{ fontSize: '0.65rem', color: 'var(--accent)', marginTop: '0.2rem', marginBottom: 0 }}>
                            {t('Contact Beniffy support to change any of these details.', 'इन विवरणों को बदलने के लिए Beniffy सहायता से संपर्क करें।', 'এই বিবরণগুলি পরিবর্তন করতে Beniffy সহায়তার সাথে যোগাযোগ করুন।')}
                          </p>
                        </div>
                      </div>

                      {/* Consolidated App Preferences */}
                      <div className="glass-card" style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        <h4 style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-main)' }}>{t('App Preferences', 'ऐप प्राथमिकताएं', 'অ্যাপ পছন্দসমূহ')}</h4>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{t('Order Alerts (Push)', 'ऑर्डर अलर्ट (पुश)', 'অর্ডার সতর্কতা (পুশ)')}</span>
                          <button type="button" className="btn btn-secondary" style={{ padding: '0.2rem 0.4rem', fontSize: '0.7rem' }} onClick={enablePushAlerts}>
                            {t('Enable','सक्षम करें','সক্ষম করুন')}
                          </button>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{t('Language','भाषा','ভাষা')}</span>
                          <select className="text-input" style={{ fontSize: '0.75rem', padding: '0.2rem 0.4rem', width: 'auto' }} value={lang} onChange={e => setLang(e.target.value)}>
                            <option value="en">English</option>
                            <option value="hi">हिंदी</option>
                            <option value="bn">বাংলা</option>
                          </select>
                        </div>

                        {/* Appearance Settings */}
                        <div style={{ marginTop: '0.25rem', borderTop: '1px solid var(--border-color)', paddingTop: '0.5rem' }}>
                          <h4 style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-main)', marginBottom: '0.5rem' }}>{t('Appearance', 'दिखावट', 'চেহারা')}</h4>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{t('Theme', 'थीम', 'থিম')}</span>
                                                  <div style={{ display: 'flex', gap: '0' }}>
                        <button
                          type="button"
                          aria-pressed={themes.stockist === 'system' || !themes.stockist}
                          onClick={(e) => themes.stockist !== 'system' && togglePhoneTheme('stockist', 'system', e)}
                          style={{
                            padding: '0.3rem 0.6rem', fontSize: '0.7rem',
                            border: '1px solid var(--border-color)',
                            background: themes.stockist === 'system' || !themes.stockist ? 'var(--primary)' : 'var(--bg-surface)',
                            color: themes.stockist === 'system' || !themes.stockist ? 'var(--on-primary)' : 'var(--text-main)',
                            borderRadius: '8px 0 0 8px',
                            cursor: 'pointer'
                          }}
                        >
                          {t('System', 'सिस्टम', 'সিস্টেম')}
                        </button>
                        <button
                          type="button"
                          aria-pressed={themes.stockist === 'light'}
                          onClick={(e) => themes.stockist !== 'light' && togglePhoneTheme('stockist', 'light', e)}
                          style={{
                            padding: '0.3rem 0.6rem', fontSize: '0.7rem',
                            border: '1px solid var(--border-color)',
                            borderLeft: 'none',
                            background: themes.stockist === 'light' ? 'var(--primary)' : 'var(--bg-surface)',
                            color: themes.stockist === 'light' ? 'var(--on-primary)' : 'var(--text-main)',
                            borderRadius: '0',
                            cursor: 'pointer'
                          }}
                        >
                          {t('Light', 'रोशनी', 'হালকা')}
                        </button>
                        <button
                          type="button"
                          aria-pressed={themes.stockist === 'dark'}
                          onClick={(e) => themes.stockist !== 'dark' && togglePhoneTheme('stockist', 'dark', e)}
                          style={{
                            padding: '0.3rem 0.6rem', fontSize: '0.7rem',
                            border: '1px solid var(--border-color)',
                            borderLeft: 'none',
                            background: themes.stockist === 'dark' ? 'var(--primary)' : 'var(--bg-surface)',
                            color: themes.stockist === 'dark' ? 'var(--on-primary)' : 'var(--text-main)',
                            borderRadius: '0 8px 8px 0',
                            cursor: 'pointer'
                          }}
                        >
                          {t('Dark', 'अंधेरा', 'অন্ধকার')}
                        </button>
                      </div>
                          </div>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{t('Phone Number','फ़ोन नंबर','ফোন নম্বর')}</span>
                          <button type="button" className="btn btn-secondary" style={{ padding: '0.2rem 0.4rem', fontSize: '0.7rem' }} onClick={() => { setSelfServiceNewPhone(''); setSelfServiceOtp(''); setSelfServiceNewOtp(''); setSelfServiceOtpSent(false); setShowSelfServicePhoneModal(true); }}>
                            {t('Change','बदलें','পরিবর্তন')}
                          </button>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{t('Personal Details', 'व्यक्तिगत विवरण', 'ব্যক্তিগত বিবরণ')}</span>
                          <button type="button" className="btn btn-secondary" style={{ padding: '0.2rem 0.4rem', fontSize: '0.7rem' }} onClick={() => setShowPersonalDetails(true)}>
                            {t('View', 'देखें', 'দেখুন')}
                          </button>
                        </div>

                        {showPersonalDetails && (
                          <ModalLayer>
                            <div data-theme={resolve(themes.stockist)} style={{ color: 'var(--text-main)' }}>
                              <div className="modal-overlay" onClick={() => setShowPersonalDetails(false)}>
                                <div className="modal-content" style={{ maxWidth: '360px', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.85rem' }} onClick={e => e.stopPropagation()}>
                              <h4 style={{ margin: 0, color: 'var(--text-main)', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>{t('Personal Details', 'व्यक्तिगत विवरण', 'ব্যক্তিগত বিবরণ')}</h4>
                              <div style={{ fontSize: '0.8rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                <div><span style={{color:'var(--text-muted)'}}>{t('Name','नाम','নাম')}: </span><strong>{stockistProfile.personal_name || stockistProfile.name}</strong></div>
                                <div><span style={{color:'var(--text-muted)'}}>{t('Phone','फ़ोन','ফোন')}: </span><strong>{stockistProfile.phone || currentUser.phone}</strong></div>
                                <div><span style={{color:'var(--text-muted)'}}>{t('Region','क्षेत्र','অঞ্চল')}: </span><strong>{regions.find(r => r.id === stockistProfile.region_id)?.name || stockistProfile.region_id}</strong></div>
                                <div><span style={{color:'var(--text-muted)'}}>{t('ID Type','आईडी प्रकार','আইডি ধরন')}: </span><strong>{stockistProfile.id_type}</strong></div>
                                <div><span style={{color:'var(--text-muted)'}}>{t('ID Number','आईडी नंबर','আইডি নম্বর')}: </span><strong>{stockistProfile.id_number}</strong></div>
                                <div><span style={{color:'var(--text-muted)'}}>{t('Shop Name','दुकान का नाम','দোকানের নাম')}: </span><strong>{stockistProfile.shop_name || stockistProfile.name}</strong></div>
                                <div><span style={{color:'var(--text-muted)'}}>{t('Address','पता','ঠিকানা')}: </span><strong>{stockistProfile.shop_address}</strong></div>
                              </div>
                              <p style={{ fontSize: '0.7rem', color: 'var(--accent)', marginTop: '0.75rem' }}>
                                {t(
                                  'These details cannot be edited here. If you want to change any detail, please contact Beniffy support.',
                                  'इन विवरणों को यहां संपादित नहीं किया जा सकता। किसी भी विवरण को बदलने के लिए, कृपया Beniffy सहायता से संपर्क करें।',
                                  'এই বিবরণগুলি এখানে সম্পাদনা করা যাবে না। কোনো বিবরণ পরিবর্তন করতে চাইলে, অনুগ্রহ করে Beniffy সহায়তার সাথে যোগাযোগ করুন।'
                                )}
                              </p>
                              <button className="btn btn-secondary" style={{ width: '100%' }} onClick={() => setShowPersonalDetails(false)}>{t('Close','बंद करें','বন্ধ করুন')}</button>
                            </div>
                          </div>
                          </div>
                          </ModalLayer>
                        )}

                        {devToolsEnabled && showDevSettings && (
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.5rem', borderTop: '1px dashed var(--border-color)', paddingTop: '0.5rem' }}>
                            <div>
                              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Test Network Signal</span>
                            </div>
                            <button type="button" onClick={toggleOfflineMode} className={`shop-toggle ${offlineMode ? 'is-closed' : 'is-open'}`}>
                              <span className="shop-toggle-label">{offlineMode ? 'OFF' : 'ON'}</span>
                              <span className="shop-toggle-knob"></span>
                            </button>
                          </div>
                        )}
                      </div>

                      <button 
                        className="btn btn-accent" 
                        disabled={savingSettings}
                        style={{ width: '100%', minHeight: '40px', marginTop: '0.5rem' }}
                        onClick={() => handleSaveSettings()}
                      >
                        {savingSettings ? t('Saving...', 'सहेजा जा रहा है...', 'সংরক্ষণ করা হচ্ছে...') : t('Save Settings', 'सेटिंग्स सहेजें', 'সেটিংস সংরক্ষণ করুন')}
                      </button>

                      <button className="btn btn-danger" style={{ width: '100%', marginTop: '0.5rem', fontSize: '0.8rem', minHeight: '36px', height: '36px' }} onClick={handleLogout}>Log Out</button>
                    </div>
                  )}

                <div className="phone-footer">
                  <button className={`phone-nav-btn ${stockistActiveTab === 'orders' ? 'active' : ''}`} onClick={() => handleStockistTabClick('orders')}>
                    <ArrowRightLeft size={18} />
                    {t("Orders", "ऑर्डर", "অর্ডার")}
                  </button>
                  <button className={`phone-nav-btn ${stockistActiveTab === 'inventory' ? 'active' : ''}`} onClick={() => handleStockistTabClick('inventory')} style={{ position: 'relative' }}>
                    <Package size={18} />
                    {t("Inventory", "इन्वेंट्री", "ইনভেন্টরি")}
                    {rejectedBillCount > 0 && (
                      <span className="badge badge-danger" style={{ position: 'absolute', top: '2px', right: '10px', padding: '0.1rem 0.3rem', fontSize: '0.5rem', borderRadius: '10px' }}>
                        {rejectedBillCount}
                      </span>
                    )}
                  </button>
                  <button className={`phone-nav-btn ${stockistActiveTab === 'analytics' ? 'active' : ''}`} onClick={() => handleStockistTabClick('analytics', loadStockistData)}>
                    <BarChart2 size={18} />
                    {t("Analytics", "विश्लेषण", "অ্যানালিটিক্স")}
                  </button>
                  <button className={`phone-nav-btn ${stockistActiveTab === 'settings' ? 'active' : ''}`} onClick={() => handleStockistTabClick('settings')}>
                    <Settings size={18} />
                    {t("Settings", "सेटिंग्स", "সেটিংস")}
                  </button>
                </div>
              </>

            )}

            {/* Stockist Notification Panel */}
            <NotificationPanel
              show={showNotificationPanel}
              onClose={() => setShowNotificationPanel(false)}
              notifications={notifications}
              onMarkRead={handleMarkNotificationRead}
              onMarkAllRead={handleMarkAllNotificationsRead}
              onOpenLink={handleOpenNotificationLink}
              t={t}
            />
          </div>

                    {/* Unsaved changes bar */}
          <UnsavedChangesBar
            isDirty={stockistActiveTab === 'settings' && isSettingsDirty}
            saving={savingSettings}
            onSave={handleSaveSettings}
            onDiscard={handleDiscardSettings}
            t={t}
          />

          {/* Leave Guard Modal */}
          <LeaveGuardModal
            show={stockistLeaveGuard.showModal}
            onAction={stockistLeaveGuard.handleAction}
            saving={savingSettings}
            t={t}
          />
        </div>
      </div>
    );
  };

  const renderAdminView = () => <AdminView />;

  // ----------------------------------------------------
  // 5. SYSTEM INSPECTOR (Live SQLite schema view)
  // ----------------------------------------------------
  const renderDbInspector = () => {
    const tableData = dbState ? dbState[dbTab] : [];
    
    return (
      <div style={{ width: '100%', maxWidth: '1200px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <div>
          <h1>Real-time System Database Inspector</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Visualizes row modifications written directly to the SQLite backend</p>
        </div>

        <div className="inspector-tabs" style={{ background: 'var(--bg-surface)', padding: '0.5rem', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
          <button className={`role-tab ${dbTab === 'points_ledger' ? 'active' : ''}`} onClick={() => setDbTab('points_ledger')} style={{ borderRadius: '4px' }}>points_ledger (Ledger Row)</button>
          <button className={`role-tab ${dbTab === 'orders' ? 'active' : ''}`} onClick={() => setDbTab('orders')} style={{ borderRadius: '4px' }}>orders</button>
          <button className={`role-tab ${dbTab === 'products' ? 'active' : ''}`} onClick={() => setDbTab('products')} style={{ borderRadius: '4px' }}>products</button>
          <button className={`role-tab ${dbTab === 'commission_rates' ? 'active' : ''}`} onClick={() => setDbTab('commission_rates')} style={{ borderRadius: '4px' }}>commission_rates</button>
          <button className={`role-tab ${dbTab === 'vendors' ? 'active' : ''}`} onClick={() => setDbTab('vendors')} style={{ borderRadius: '4px' }}>vendors</button>
          <button className={`role-tab ${dbTab === 'anomaly_logs' ? 'active' : ''}`} onClick={() => setDbTab('anomaly_logs')} style={{ borderRadius: '4px' }}>anomaly_logs</button>
        </div>

        <div className="glass-card" style={{ background: 'var(--bg-surface)', padding: '1.5rem', minHeight: '300px', overflowX: 'auto' }}>
          {tableData && tableData.length > 0 ? (
            <pre style={{ color: 'var(--primary)', fontSize: '0.8rem', fontFamily: 'monospace' }}>
              {JSON.stringify(tableData, null, 2)}
            </pre>
          ) : (
            <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
              No rows recorded in "{dbTab}" table yet.
            </div>
          )}
        </div>
      </div>
    );
  };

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
                  Welcome to Beniffy
                </h2>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0 }}>
                  No accounts exist yet. Create the administrator account to get started.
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
                  placeholder="e.g. System Administrator"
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
    UNRESOLVED_LEAD_STATUSES, adminAuditLogs, adminBillPhotos, adminContentRef, adminCustomerSearch, adminCustomers, adminFetch, adminFraudReports, adminGenericRewards, adminIncludeInactiveCustomers, adminIncludeInactiveStockists, adminNewVendor, adminOutboxList, adminPartnerFeedback, adminPartnerPayouts, adminPartners, adminPayoutChanges, adminPayouts, adminRedemptionApprovals, adminRegionFilter, adminRegionsList, adminSettingsSubTab, adminSetupConfirmed, adminSetupDismissed, adminSetupSummary, adminStockistLookupLoading, adminStockistLookupResult, adminStockistSearchField, adminStockistSearchText, adminStockists, adminSupportEmail, adminSupportHours, adminSupportPhone, adminSupportWhatsapp, adminTab, adminUnreadPayoutChangesCount, advancedHasUnread, allFeedbackReports, analyticsData, analyticsError, analyticsLoading, anomalies, auditFilterAction, auditFilterAdmin, auditFilterEntityType, billImgErrors, billPhotoDateFrom, billPhotoDateTo, billPhotoStockistFilter, blacklistFilter, blacklistSearch, blacklistedUsers, clearAdminOutbox, commissionConfigs, currentUser, dbResetStatus, dbState, devToolsEnabled, dismissReason, editingVendor, editingVendorName, editingVendorRegionId, expandedKycRow, exportRedemptionsCsv, feedbackSubTab, fetchAdminBillPhotos, fetchAdminGenericRewards, fetchAdminIntegrations, fetchAdminOutbox, fetchAdminPartners, fetchAdminPayoutChanges, fetchAdminPayouts, fetchAdminRegions, fetchAdminVendors, fetchAnalytics, fetchDbState, fetchHealthData, fetchRedemptionApprovals, flagClearData, flagClearError, flagClearNote, formatAadhaar, formatBillDate, formatBillPrice, formatFulfillmentPayment, formatOrderStatusDisplay, formatPoints, fraudReportTab, fulfilledSearchText, globalConfigDirty, globalCutPct, globalPointsPct, globalReinvestPct, goToAdminTab, handleAdminRefund, handleAssignVendorToStockist, handleClearFlag, handleClearRateLimits, handleCompleteAdminSetup, handleCompleteRedemption, handleCreateVendor, handleDeactivateVendor, handleDeleteAdminRegion, handleDeleteStockist, handleDismissAnomaly, handleEditVendorSave, handleFlagAnomaly, handleHideUnmaskedId, handleInvestigateAnomaly, handleKycLookup, handleMarkPartnerPayoutPaid, handleMarkPayoutsPaid, handleReactivateVendor, handleReconsiderLead, handleReleaseSplit, handleRemoveAccountRequest, handleRemoveVendor, handleResetDb, handleRestoreAccount, handleSaveGlobalConfig, handleSaveSupportSettings, handleSetAdminTab, handleShowUnmaskedId, handleToggleCustomerDeactivate, handleToggleStockistDeactivate, handleUpdatePartnerFeedback, handleVerifyBill, handleViewDocument, handleViewSignedUrl, healthData, integrationsList, isCompletingSetup, isUnread, loadingOutbox, markingPartnerId, maskAadhaar, openKycApproveModal, openPromoteLeadModal, outboxChannelFilter, partnerActiveFilter, partnerFeedbackNotes, partnerFeedbackStatus, partnerFeedbackSubmitting, partnerLeads, partnerRegionFilter, partnerServiceFilter, partnerSubTab, paymentRefModalOpen, paymentRefValue, paymentsMode, pendingKyc, pendingRedemptions, pointsToRupees, redemptionApprovalSubTab, regions, renderAuthForm, renderKycStatusBadge, renderSetupSummaryText, resolve, revealedIds, savingSupportSettings, selectedPartnerFeedback, selectedRegionId, setActiveRole, setAdminCustomerSearch, setAdminIncludeInactiveCustomers, setAdminIncludeInactiveStockists, setAdminNewVendor, setAdminRegionFilter, setAdminSettingsSubTab, setAdminSetupDismissed, setAdminStockistLookupResult, setAdminStockistSearchField, setAdminStockistSearchText, setAdminSupportEmail, setAdminSupportHours, setAdminSupportPhone, setAdminSupportWhatsapp, setAdminTab, setApproveNotes, setAuditFilterAction, setAuditFilterAdmin, setAuditFilterEntityType, setBillImgErrors, setBillPhotoDateFrom, setBillPhotoDateTo, setBillPhotoStockistFilter, setBlacklistFilter, setBlacklistSearch, setChangePhoneNewNumber, setCommissionRatePreview, setCommissionTypedConfirm, setDismissReason, setEditCustomerEmail, setEditCustomerName, setEditStkAddress, setEditStkClose, setEditStkEta, setEditStkIdNumber, setEditStkIdType, setEditStkKeepOldVendor, setEditStkLinkedAccount, setEditStkMinOrder, setEditStkName, setEditStkOpen, setEditStkOwnerName, setEditStkPhone, setEditStkRadius, setEditStkRegion, setEditStkVendor, setEditingGenericReward, setEditingRegion, setEditingVendor, setEditingVendorName, setEditingVendorRegionId, setExpandedKycRow, setFeedbackSubTab, setFlagClearData, setFlagClearError, setFlagClearNote, setFraudReportAdminNotes, setFraudReportTab, setFulfilledSearchText, setGenericRewardActive, setGenericRewardCooldownDays, setGenericRewardCooldownMode, setGenericRewardErrors, setGenericRewardMinOrder, setGenericRewardValidUntil, setGlobalConfigDirty, setGlobalCutPct, setGlobalPointsPct, setGlobalReinvestPct, setKycActionReason, setKycActionType, setKycActionUserId, setMarkingPartnerId, setNewCommissionRate, setNewStockistRegion, setOutboxChannelFilter, setOverrideCutPct, setOverridePointsPct, setOverrideReinvestPct, setOverrideStockistId, setOverrideToDelete, setPartnerActiveFilter, setPartnerFeedbackNotes, setPartnerFeedbackStatus, setPartnerFeedbackSubmitting, setPartnerRegionFilter, setPartnerServiceFilter, setPartnerSubTab, setPaymentRefModalOpen, setPaymentRefValue, setPointsCreditAmount, setPointsCreditReason, setRedemptionApprovalSubTab, setRegionCode, setRegionCodeUserEdited, setRegionDeliveryFee, setRegionModalError, setRegionName, setRejectLeadId, setRejectReason, setRejectReasonText, setRejectingBill, setResolveNotes, setResolveOutcome, setSelectedCustomerDetail, setSelectedFraudReportDetail, setSelectedPartnerDetail, setSelectedPartnerFeedback, setSelectedPayoutIds, setSelectedRedemptionDetail, setSelectedRedemptionToApprove, setSelectedRedemptionToReject, setSelectedRedemptionToResolve, setSelectedRegionId, setSelectedStockistDetail, setShowAdvanced, setShowApproveRedemptionModal, setShowChangePhoneModal, setShowCommissionRateModal, setShowCreateStockistModal, setShowCustomerDetailModal, setShowEditCustomerModal, setShowEditStockistModal, setShowGenericRewardModal, setShowInactiveVendors, setShowKycActionModal, setShowPartnerFeedbackModal, setShowPointsCreditModal, setShowRegionModal, setShowRejectBillModal, setShowRejectLeadModal, setShowRejectRedemptionModal, setShowRejectedLeads, setShowRemoveOverrideConfirmModal, setShowResolveDisputeModal, setShowStockistDetailModal, setShowStockistRegionModal, setShowStoreOverrideModal, setStockistBindingsCount, setStockistListModal, setStockistModalSearch, setSupportSettingsDirty, setTransactionsSubTab, setVendorAdminStockistId, setVendorAdminVendorId, setViewingBillModal, setupCompleteError, setupProgress, showAdvanced, showInactiveVendors, showInactiveVendorsRef, showPartnerFeedbackModal, showRejectedLeads, supportSettingsDirty, supportSettingsError, supportSettingsSuccess, t, themes, toggleTheme, transactionsSubTab, triggerConfirmModal, unresolvedLeads, vendorAdminStockistId, vendorAdminVendorId, vendors
  };

  return (
    <AppContext.Provider value={appCtx}>
    <ModalLayerContext.Provider value={modalLayerValue}>
      <div className="simulator-shell">
      
      {/* Toast popup */}
      {toast && (
        <ModalLayer>
          <ToastView
            toast={toast}
            onDismiss={() => {
              if (toastTimerRef.current) {
                clearTimeout(toastTimerRef.current);
                toastTimerRef.current = null;
              }
              setToastPaused(false);
              setToast(null);
            }}
            onPointerEnter={handleToastPointerEnter}
            onPointerLeave={handleToastPointerLeave}
            toastPaused={toastPaused}
            signedIn={!!currentUser}
            t={t}
          />
        </ModalLayer>
      )}
      {/* Global Confirm Modal */}
      {confirmModal && (
        <ModalLayer>
          <div 
            className="modal-overlay"
            onClick={() => {
              setConfirmModal(null);
              setConfirmTypedText('');
            }}
          >
            <div 
              className="modal-content" 
              style={{
                width: '90%',
                maxWidth: '450px',
                padding: '1.5rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '1rem',
              }}
              onClick={(e) => e.stopPropagation()}
            >
            <h3 style={{ fontSize: '1.2rem', color: 'var(--text-main)', margin: 0 }}>
              {confirmModal.title}
            </h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0, lineHeight: '1.4' }}>
              {confirmModal.message}
            </p>
            {confirmModal.requireTypedConfirmation && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', marginTop: '0.25rem' }}>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  {t('Type RESET to confirm:', 'पुष्टि करने के लिए RESET लिखें:', 'নিশ্চিত করতে RESET লিখুন:')}
                </label>
                <input
                  type="text"
                  className="text-input"
                  data-testid="confirm-typed-input"
                  value={confirmTypedText}
                  onChange={(e) => setConfirmTypedText(e.target.value)}
                  placeholder="RESET"
                  autoFocus
                  style={{ padding: '0.4rem 0.6rem', fontSize: '0.85rem' }}
                />
              </div>
            )}
            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
              {!confirmModal.infoOnly && (
              <button
                className="btn btn-secondary"
                style={{ padding: '0.5rem 1rem', fontSize: '0.8rem' }}
                data-testid="confirm-modal-no"
                onClick={() => {
                  setConfirmModal(null);
                  setConfirmTypedText('');
                }}
              >
                {confirmModal.noLabel || t('No', 'नहीं', 'না')}
              </button>
              )}
              <button 
                className={confirmModal.danger ? 'btn btn-danger' : 'btn btn-accent'} 
                style={{ padding: '0.5rem 1rem', fontSize: '0.8rem' }}
                data-testid="confirm-modal-yes"
                disabled={Boolean(confirmModal.requireTypedConfirmation && confirmTypedText.trim() !== confirmModal.requireTypedConfirmation)}
                onClick={() => {
                  confirmModal.onConfirm?.();
                  setConfirmModal(null);
                  setConfirmTypedText('');
                }}
              >
                {confirmModal.yesLabel || t('Yes', 'हाँ', 'হ্যাঁ')}
              </button>
            </div>
          </div>
        </div>
        </ModalLayer>
      )}

      {/* Delivered Celebratory Popup (Swiggy Pattern) */}
      {deliveredModalOrder && (
        <ModalLayer>
          <div 
            className="modal-overlay"
            onClick={() => setDeliveredModalOrder(null)}
          >
            <div 
              className="modal-content" 
              style={{
                width: '90%',
                maxWidth: '400px',
                padding: '1.5rem',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                textAlign: 'center',
                gap: '1rem',
                border: '1px solid var(--accent)',
                borderRadius: '16px',
              }}
              onClick={(e) => e.stopPropagation()}
            >
            <div style={{ padding: '0.75rem', borderRadius: '50%', background: 'rgba(16, 185, 129, 0.15)', color: 'var(--accent)' }}>
              <CheckCircle2 size={48} />
            </div>
            <h3 style={{ fontSize: '1.3rem', color: 'var(--text-main)', margin: 0 }}>
              {t('Order Delivered!', 'ऑर्डर डिलीवर हो गया!', 'অর্ডার ডেলিভারড হয়েছে!')}
            </h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0 }}>
              Order #{deliveredModalOrder.id.substring(2).toUpperCase()}
            </p>
            <div className="points-glow-box" style={{ padding: '0.75rem 1.5rem', borderRadius: '8px', width: '100%', margin: '0.25rem 0' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--on-primary)' }}>
                {t('Reward Points Earned', 'अर्जित रिवॉर्ड अंक', 'অর্জিত রিওয়ার্ড পয়েন্ট')}
              </span>
              <h2 style={{ fontSize: '1.8rem', color: 'var(--on-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', margin: '0.25rem 0' }}>
                <Sparkles size={20} style={{ color: 'var(--on-primary)' }} />
                +{formatPoints(deliveredModalOrder.points_credited || 0)}
              </h2>
            </div>

            <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '0.65rem', marginTop: '0.25rem' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                {t('Rate your experience', 'अपना अनुभव रेट करें', 'আপনার অভিজ্ঞতা রেট করুন')}
              </span>
              <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem' }}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '0.2rem' }}
                    onClick={() => setDeliveredRating(star)}
                  >
                    <Star
                      size={24}
                      fill={star <= deliveredRating ? '#F59E0B' : 'transparent'}
                      style={{ color: star <= deliveredRating ? '#F59E0B' : 'var(--text-muted)' }}
                    />
                  </button>
                ))}
              </div>
              <textarea
                className="text-input"
                rows="2"
                placeholder={t('Optional comment...', 'वैकल्पिक टिप्पणी...', 'ঐচ্ছিক মন্তব্য...')}
                value={deliveredComment}
                onChange={(e) => setDeliveredComment(e.target.value)}
                style={{ width: '100%', fontSize: '0.75rem', padding: '0.5rem', borderRadius: '8px', resize: 'none' }}
              />
              <div style={{ display: 'flex', gap: '0.5rem', width: '100%' }}>
                <button 
                  className="btn btn-accent" 
                  style={{ flex: 1, padding: '0.6rem', fontSize: '0.85rem', fontWeight: 'bold' }}
                  onClick={handleDeliveredSubmitReview}
                >
                  {t('Submit Review', 'समीक्षा भेजें', 'রিভিউ জমা দিন')}
                </button>
                <button 
                  className="btn btn-secondary" 
                  style={{ flex: 1, padding: '0.6rem', fontSize: '0.85rem', fontWeight: 'bold' }}
                  onClick={handleDeliveredSkipReview}
                >
                  {t('Skip', 'छोड़ें', 'এড়িয়ে যান')}
                </button>
              </div>
            </div>
          </div>
        </div>
        </ModalLayer>
      )}

      {/* Simulator Workspace Header */}
      <header className="simulator-header">
        <div className="brand" onClick={() => setActiveRole('marketing')} style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div>
            <BeniffyWordmark size={24} />
            <span style={{ fontSize: '0.65rem', display: 'block', color: 'var(--primary)', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Pilot Platform Simulator</span>
          
            </div>
          </div>


        {/* Global Surface Switcher */}
        <div className="role-switcher">
          <button className={`role-tab ${activeRole === 'marketing' ? 'active' : ''}`} onClick={() => switchViewToRole('marketing')}>
            B2B Site
          </button>
          <button className={`role-tab ${activeRole === 'customer' ? 'active' : ''}`} onClick={() => switchViewToRole('customer')}>
            Customer App
          </button>
          <button className={`role-tab ${activeRole === 'stockist' ? 'active' : ''}`} onClick={() => switchViewToRole('stockist')}>
            Stockist App
          </button>
          <button className={`role-tab ${activeRole === 'admin' ? 'active' : ''}`} onClick={() => switchViewToRole('admin')}>
            Admin Portal
          </button>
          <button className={`role-tab ${activeRole === 'partner' ? 'active' : ''}`} onClick={() => switchViewToRole('partner')}>
            Partner App
          </button>
          {devToolsEnabled && showDevSettings && (
            <button className={`role-tab ${activeRole === 'db' ? 'active' : ''}`} onClick={() => switchViewToRole('db')}>
              DB Inspector
            </button>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--accent)' }}></div>
          <span>API Connected</span>
        </div>
      </header>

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
                <Database size={14} style={{ color: 'var(--primary)' }} /> Live Gateway Request Logs
              </span>
              <button 
                onClick={() => setApiLogs([])} 
                style={{ background: 'none', border: 'none', color: 'var(--text-muted)', fontSize: '0.7rem', cursor: 'pointer' }}
              >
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
                      Payload: <span style={{ color: 'var(--secondary)' }}>{log.payload}</span>
                    </div>
                  )}
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.65rem' }}>
                    Resp: <span style={{ color: 'var(--success-text)' }}>{log.response}</span>
                  </div>
                </div>
              ))}
              {apiLogs.length === 0 && (
                <div style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2rem' }}>
                  No requests logged yet. Interact with the simulators to view system logs.
                </div>
              )}
            </div>
          </aside>
        )}
      </div>

      {/* R3 Confirmation Modal */}
      {showRedeemConfirmModal && (
        <ModalLayer>
        <div className="modal-overlay">
          <div className="modal-content glass-card" style={{ maxWidth: '400px' }}>
            <PanelErrorBoundary t={t}>
            <h3>Confirm Points Redemption</h3>
            <p style={{ margin: '1rem 0', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Are you sure you want to redeem {redeemAmount} {plural(redeemAmount, 'point', 'points')} for broadband bill discount?
            </p>
            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
              <button className="btn btn-secondary" onClick={() => setShowRedeemConfirmModal(false)}>Cancel</button>
              <button className="btn btn-accent" onClick={executeRedeemPoints}>Yes, Redeem</button>
            </div>
            </PanelErrorBoundary>
          </div>
        </div>
        </ModalLayer>
      )}

      {/* Generic Reward Modal */}
      {showGenericRewardModal && (
        <ModalLayer>
        <div className="modal-overlay" onClick={(e) => {
          if (e.target.className === 'modal-overlay') {
            // Esc closes it, but clicking overlay does not
          }
        }}>
          <div 
            className="modal-content reward-modal glass-card" 
            role="dialog" 
            aria-modal="true" 
            aria-labelledby="reward-modal-title"
          >
            <div style={{ padding: '1.5rem 1.5rem 1rem', position: 'relative' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '0.75rem', background: 'var(--primary-glow)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem' }}>
                <Gift size={20} />
              </div>
              <h3 id="reward-modal-title" style={{ fontFamily: 'var(--font-display)', fontSize: '1.15rem', fontWeight: 700, margin: 0 }}>
                {editingGenericReward ? 'Edit Generic Reward' : 'Add Generic Reward'}
              </h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: '0.25rem 0 0 0' }}>
                Create a reward customers can redeem with points.
              </p>
              <button 
                type="button"
                className="btn btn-secondary" 
                style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', padding: '0.4rem', border: 'none', background: 'transparent' }} 
                onClick={() => !savingGenericReward && setShowGenericRewardModal(false)}
                disabled={savingGenericReward}
                aria-label={t('Close', 'बंद करें', 'বন্ধ করুন')}
              >
                <X size={18} />
              </button>
            </div>

            <form noValidate style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }} onSubmit={async (e) => {
              e.preventDefault();
              if (savingGenericReward) return;

              const formData = new FormData(e.target);
              const name = formData.get('name')?.toString().trim();
              const point_cost_str = formData.get('point_cost');
              const point_cost = parseFloat(point_cost_str);
              const value_rupees_str = formData.get('value_rupees');
              
              const newErrors = {};
              if (!name) newErrors.name = "Enter a name.";
              if (!point_cost_str || isNaN(point_cost) || point_cost < 1 || !Number.isInteger(point_cost)) {
                newErrors.point_cost = "Enter a whole number of points, 1 or more.";
              }
              if (value_rupees_str) {
                const value = parseFloat(value_rupees_str);
                if (value < 0) newErrors.value_rupees = "Value can't be negative.";
              }
              const minOrderStr = formData.get('min_order_value');
              let minOrderVal = null;
              if (minOrderStr) {
                minOrderVal = parseFloat(minOrderStr);
                if (minOrderVal < 0) newErrors.min_order_value = "Value can't be negative.";
              }

              let finalCooldownType = 'NONE';
              let finalCooldownDays = null;
              if (!genericRewardCooldownMode) {
                newErrors.cooldown_mode = "Select when this reward can be redeemed again.";
              } else if (genericRewardCooldownMode === 'ONCE') {
                finalCooldownType = 'ONCE';
              } else if (genericRewardCooldownMode === 'NONE') {
                finalCooldownType = 'NONE';
              } else {
                finalCooldownType = 'DAYS';
                finalCooldownDays = genericRewardCooldownMode === 'custom' ? parseInt(genericRewardCooldownDays, 10) : parseInt(genericRewardCooldownMode, 10);
                if (isNaN(finalCooldownDays) || finalCooldownDays < 1 || finalCooldownDays > 3650) {
                  newErrors.cooldown_days = "Enter a valid number of days (1-3650).";
                }
              }

              if (genericRewardValidUntil) {
                const today = new Date();
                today.setHours(0,0,0,0);
                const selDate = new Date(genericRewardValidUntil);
                if (selDate < today && !editingGenericReward) {
                  newErrors.valid_until = "Date cannot be in the past.";
                }
              }

              if (Object.keys(newErrors).length > 0) {
                setGenericRewardErrors(newErrors);
                const firstInvalid = Object.keys(newErrors)[0];
                const el = document.getElementById(`reward_${firstInvalid}`);
                if (el) el.focus();
                return;
              }

              setSavingGenericReward(true);
              try {
                const payload = Object.fromEntries(formData);
                payload.is_active = formData.get('is_active') === 'true';
                payload.cooldown_type = finalCooldownType;
                payload.cooldown_days = finalCooldownDays;
                payload.valid_until = genericRewardValidUntil || null;
                payload.min_order_value = minOrderVal !== null && !isNaN(minOrderVal) ? minOrderVal : null;

                const url = editingGenericReward 
                  ? `${API_BASE}/admin/generic-rewards/${editingGenericReward.id}`
                  : `${API_BASE}/admin/generic-rewards`;
                const method = editingGenericReward ? 'PATCH' : 'POST';

                const res = await fetch(url, {
                  method,
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify(payload)
                });
                
                if (res.ok) {
                  showToast('Generic reward saved');
                  setShowGenericRewardModal(false);
                  fetchAdminGenericRewards();
                } else {
                  showToast('Error saving reward', 'error');
                }
              } catch (err) {
                showToast('Network error', 'error');
              } finally {
                setSavingGenericReward(false);
              }
            }}>
              
              <div className="reward-modal-body">
                <div className="input-group">
                  <label className="input-label" htmlFor="reward_name">{t('Name', 'नाम', 'নাম')}</label>
                  <input 
                    type="text" 
                    id="reward_name"
                    className="text-input" 
                    name="name" 
                    maxLength={80}
                    placeholder="e.g. Free Router Check-up"
                    defaultValue={editingGenericReward?.name} 
                    aria-invalid={!!genericRewardErrors.name}
                    aria-describedby={genericRewardErrors.name ? "reward_name_error" : undefined}
                    onChange={() => setGenericRewardErrors(prev => ({...prev, name: null}))}
                    autoFocus
                  />
                  {genericRewardErrors.name && <div id="reward_name_error" style={{ fontSize: '0.78rem', color: 'var(--danger-text)', marginTop: '0.25rem' }}>{genericRewardErrors.name}</div>}
                </div>

                <div className="input-group">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <label className="input-label" htmlFor="reward_description">{t('Description', 'विवरण', 'বিবরণ')}</label>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{t('optional', 'वैकल्पिक', 'ঐচ্ছিক')}</span>
                  </div>
                  <textarea 
                    id="reward_description"
                    className="text-input" 
                    name="description" 
                    defaultValue={editingGenericReward?.description} 
                  />
                </div>

                <div className="reward-modal-grid">
                  <div className="input-group">
                    <label className="input-label" htmlFor="reward_point_cost">{t('Point Cost', 'अंक लागत', 'পয়েন্ট খরচ')}</label>
                    <div style={{ position: 'relative' }}>
                      <input 
                        type="number" 
                        id="reward_point_cost"
                        className="text-input" 
                        name="point_cost" 
                        inputMode="numeric"
                        min="1"
                        max="100000"
                        step="1"
                        onKeyDown={e => { if (['e', 'E', '+', '-', '.'].includes(e.key)) e.preventDefault(); }}
                        defaultValue={editingGenericReward?.point_cost} 
                        style={{ paddingRight: '2.5rem' }}
                        aria-invalid={!!genericRewardErrors.point_cost}
                        aria-describedby={genericRewardErrors.point_cost ? "reward_point_cost_error" : undefined}
                        onChange={() => setGenericRewardErrors(prev => ({...prev, point_cost: null}))}
                      />
                      <span style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', fontSize: '0.9rem', pointerEvents: 'none' }}>pts</span>
                    </div>
                    {genericRewardErrors.point_cost && <div id="reward_point_cost_error" style={{ fontSize: '0.78rem', color: 'var(--danger-text)', marginTop: '0.25rem' }}>{genericRewardErrors.point_cost}</div>}
                  </div>
                  
                  <div className="input-group">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <label className="input-label" htmlFor="reward_value_rupees">Value (₹)</label>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{t('optional', 'वैकल्पिक', 'ঐচ্ছিক')}</span>
                    </div>
                    <div style={{ position: 'relative' }}>
                      <span style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', fontSize: '0.9rem', pointerEvents: 'none' }}>₹</span>
                      <input 
                        type="number" 
                        id="reward_value_rupees"
                        className="text-input" 
                        name="value_rupees" 
                        inputMode="decimal"
                        min="0"
                        max="100000"
                        step="0.01"
                        onKeyDown={e => { if (['e', 'E', '+', '-'].includes(e.key)) e.preventDefault(); }}
                        defaultValue={editingGenericReward?.value_rupees} 
                        style={{ paddingLeft: '1.5rem' }}
                        aria-invalid={!!genericRewardErrors.value_rupees}
                        aria-describedby={genericRewardErrors.value_rupees ? "reward_value_rupees_error" : undefined}
                        onChange={() => setGenericRewardErrors(prev => ({...prev, value_rupees: null}))}
                      />
                    </div>
                    {genericRewardErrors.value_rupees && <div id="reward_value_rupees_error" style={{ fontSize: '0.78rem', color: 'var(--danger-text)', marginTop: '0.25rem' }}>{genericRewardErrors.value_rupees}</div>}
                  </div>

                  <div className="input-group">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <label className="input-label" htmlFor="reward_min_order_value">Minimum Order (₹)</label>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>optional</span>
                    </div>
                    <div style={{ position: 'relative' }}>
                      <span style={{ position: 'absolute', left: '0.8rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>₹</span>
                      <input 
                        type="number" 
                        id="reward_min_order_value"
                        name="min_order_value"
                        className="text-input"
                        style={{ paddingLeft: '1.8rem' }}
                        defaultValue={editingGenericReward ? editingGenericReward.min_order_value : ''}
                        step="1"
                        min="0"
                        max="100000"
                        onKeyDown={e => { if (['e', 'E', '+', '-', '.'].includes(e.key)) e.preventDefault(); }}
                        placeholder="e.g. 500"
                        aria-invalid={!!genericRewardErrors.min_order_value}
                      />
                    </div>
                    {genericRewardErrors.min_order_value && <div style={{ fontSize: '0.78rem', color: 'var(--danger-text)', marginTop: '0.25rem' }}>{genericRewardErrors.min_order_value}</div>}
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                      Orders of exactly this amount or more qualify. Leave empty for no minimum.
                    </div>
                  </div>
                </div>

                <div className="reward-modal-grid">
                  <div className="input-group">
                    <label className="input-label" htmlFor="reward_cooldown_mode">Redeem again after</label>
                    <select className="text-input"
                      id="reward_cooldown_mode"
                      value={genericRewardCooldownMode}
                      onChange={e => {
                        const val = e.target.value;
                        setGenericRewardCooldownMode(val);
                        setGenericRewardErrors(prev => ({...prev, cooldown_mode: null, cooldown_days: null}));
                      }}
                      aria-invalid={!!genericRewardErrors.cooldown_mode}
                      aria-describedby={genericRewardErrors.cooldown_mode ? "reward_cooldown_mode_error" : undefined}
                    >
                      <option value="" disabled>Choose…</option>
                      <option value="30">1 month (30 days)</option>
                      <option value="90">3 months (90 days)</option>
                      <option value="180">6 months (180 days)</option>
                      <option value="365">1 year (365 days)</option>
                      <option value="custom">Custom…</option>
                      <option value="NONE">Anytime (no waiting)</option>
                      <option value="ONCE">One-time only</option>
                    </select>
                    {genericRewardCooldownMode === 'custom' && (
                      <div style={{ marginTop: '0.4rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        <input
                          type="number"
                          className="text-input"
                          style={{ width: '90px' }}
                          min="1" max="3650"
                          step="1"
                          onKeyDown={e => { if (['e', 'E', '+', '-', '.'].includes(e.key)) e.preventDefault(); }}
                          placeholder="Days"
                          value={genericRewardCooldownDays}
                          onChange={e => {
                            setGenericRewardCooldownDays(e.target.value);
                            setGenericRewardErrors(prev => ({...prev, cooldown_days: null}));
                          }}
                          aria-invalid={!!genericRewardErrors.cooldown_days}
                        />
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>days</span>
                      </div>
                    )}
                    {genericRewardErrors.cooldown_mode && <div id="reward_cooldown_mode_error" style={{ fontSize: '0.78rem', color: 'var(--danger-text)', marginTop: '0.25rem' }}>{genericRewardErrors.cooldown_mode}</div>}
                    {genericRewardErrors.cooldown_days && <div style={{ fontSize: '0.78rem', color: 'var(--danger-text)', marginTop: '0.25rem' }}>{genericRewardErrors.cooldown_days}</div>}
                  </div>

                  <div className="input-group">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <label className="input-label" htmlFor="reward_valid_until">Available until</label>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>optional</span>
                    </div>
                    <input
                      type="date"
                      id="reward_valid_until"
                      className="text-input"
                      value={genericRewardValidUntil}
                      min={!editingGenericReward ? new Date().toISOString().split('T')[0] : undefined}
                      onChange={e => {
                        setGenericRewardValidUntil(e.target.value);
                        setGenericRewardErrors(prev => ({...prev, valid_until: null}));
                      }}
                      aria-invalid={!!genericRewardErrors.valid_until}
                      aria-describedby={genericRewardErrors.valid_until ? "reward_valid_until_error" : "reward_valid_until_desc"}
                    />
                    <div id="reward_valid_until_desc" style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                      Customers can't redeem after this date. Leave empty for no end date.
                    </div>
                    {genericRewardErrors.valid_until && <div id="reward_valid_until_error" style={{ fontSize: '0.78rem', color: 'var(--danger-text)', marginTop: '0.25rem' }}>{genericRewardErrors.valid_until}</div>}
                  </div>
                </div>

                {editingGenericReward ? (
                  <div className="input-group" style={{ marginTop: '0.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <label className="input-label" htmlFor="reward_is_active" style={{ marginBottom: 0 }}>{t('Active', 'सक्रिय', 'সক্রিয়')}</label>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>Visible to customers when on.</div>
                    </div>
                    <input type="hidden" name="is_active" value={genericRewardActive ? 'true' : 'false'} />
                    <input 
                      type="checkbox" 
                      id="reward_is_active"
                      role="switch"
                      className="reward-switch"
                      checked={genericRewardActive}
                      onChange={(e) => setGenericRewardActive(e.target.checked)}
                      aria-label={t('Active', 'सक्रिय', 'সক্রিয়')}
                    />
                  </div>
                ) : (
                  <input type="hidden" name="is_active" value="true" />
                )}
              </div>

              <div className="reward-modal-footer">
                <button 
                  type="button" 
                  className="btn btn-secondary" 
                  onClick={() => setShowGenericRewardModal(false)}
                  disabled={savingGenericReward}
                >
                  {t('Cancel', 'रद्द करें', 'বাতিল')}
                </button>
                <button 
                  type="submit" 
                  className="btn btn-primary"
                  disabled={savingGenericReward}
                >
                  {savingGenericReward ? 'Saving…' : (editingGenericReward ? t('Save Changes', 'परिवर्तन सहेजें', 'পরিবর্তন সংরক্ষণ করুন') : 'Add Reward')}
                </button>
              </div>
            </form>
          </div>
        </div>
        </ModalLayer>
      )}


      {/* R3 Success Modal */}
      {redeemSuccessModal && (
        <ModalLayer>
        <div className="modal-overlay">
          <div className="modal-content glass-card" style={{ maxWidth: '400px', textAlign: 'center' }}>
            <PanelErrorBoundary t={t}>
            <div style={{ color: 'var(--accent)', marginBottom: '0.5rem' }}>
              <CheckCircle2 size={40} style={{ margin: '0 auto' }} />
            </div>
            <h3>Redemption successful!</h3>
            <p style={{ margin: '1rem 0', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Your local cable/internet provider will contact you soon to activate your reward.
            </p>
            <button 
              className="btn btn-primary" 
              style={{ width: '100%' }} 
              onClick={() => {
                setRedeemSuccessModal(false);
                setCustomerAppTab('ledger');
              }}
            >
              View my points
            </button>
            </PanelErrorBoundary>
          </div>
        </div>
        </ModalLayer>
      )}

      {/* R4 Customer Fraud Report Modal */}
      {showFraudReportModal && (
        <ModalLayer>
        <div className="modal-overlay">
          <div className="modal-content glass-card" style={{ maxWidth: '450px' }}>
            <PanelErrorBoundary t={t}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.1rem', margin: 0 }}>Report a Problem</h3>
              <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem' }} onClick={() => setShowFraudReportModal(false)}><X size={14} /></button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <div className="input-group">
                <label className="input-label">Subject</label>
                <select className="text-input" value={fraudSubject} onChange={e => setFraudSubject(e.target.value)}>
                  <option value="Stockist issue">Stockist issue</option>
                  <option value="Redemption issue">Redemption issue</option>
                  <option value="Points not credited">Points not credited</option>
                  <option value="Suspicious activity">Suspicious activity</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div className="input-group">
                <label className="input-label">Description (min 20 chars)</label>
                <textarea 
                  className="text-input" 
                  rows={4}
                  placeholder="Provide details of the problem..." 
                  value={fraudDescription} 
                  onChange={e => setFraudDescription(e.target.value)} 
                />
                <small style={{ fontSize: '0.65rem' }}>
                  {fraudDescription.trim().length}/20 chars min
                </small>
              </div>
              <div className="input-group">
                <label className="input-label">Linked Order or Ledger Entry (Optional)</label>
                <select className="text-input" value={fraudLinkedEntityId} onChange={e => {
                  const val = e.target.value;
                  setFraudLinkedEntityId(val);
                  if (val.startsWith('o-') || val.startsWith('ord-')) setFraudLinkedEntityType('order');
                  else if (val.startsWith('l-') || val.startsWith('pl-')) setFraudLinkedEntityType('ledger');
                  else setFraudLinkedEntityType('');
                }}>
                  <option value="">-- None --</option>
                  <optgroup label="Recent Orders">
                    {customerOrders.slice(0, 10).map(o => (
                      <option key={o.id} value={o.id}>Order #{o.id.substring(2).toUpperCase()} - ₹{o.total_price}</option>
                    ))}
                  </optgroup>
                  <optgroup label="Points Ledger Entries">
                    {customerLedger.slice(0, 10).map(l => (
                      <option key={l.id} value={l.id}>{l.type} - {l.amount} {plural(l.amount, 'pt', 'pts')} ({new Date(l.created_at).toLocaleDateString()})</option>
                    ))}
                  </optgroup>
                </select>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
                <button className="btn btn-secondary" onClick={() => setShowFraudReportModal(false)}>Cancel</button>
                <button className="btn btn-accent" onClick={handleSubmitFraudReport}>Submit Report</button>
              </div>
            </div>
            </PanelErrorBoundary>
          </div>
        </div>
        </ModalLayer>
      )}

      {/* R5 Edit Customer Contact Modal */}
      {showEditCustomerModal && selectedCustomerDetail && (
        <ModalLayer>
        <div className="modal-overlay">
          <div className="modal-content glass-card" style={{ maxWidth: '400px' }}>
            <PanelErrorBoundary t={t}>
            <h3>Edit Customer Contact</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', margin: '1rem 0' }}>
              <div className="input-group">
                <label className="input-label">Name</label>
                <input type="text" className="text-input" value={editCustomerName} onChange={e => setEditCustomerName(e.target.value)} />
              </div>
              <div className="input-group">
                <label className="input-label">Email</label>
                <input type="email" className="text-input" value={editCustomerEmail} onChange={e => setEditCustomerEmail(e.target.value)} />
              </div>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
              <button className="btn btn-secondary" onClick={closeCustomerModals}>Cancel</button>
              <button className="btn btn-accent" onClick={handleSaveEditCustomer}>Save Changes</button>
            </div>
            </PanelErrorBoundary>
          </div>
        </div>
        </ModalLayer>
      )}

      {/* R5 Change Customer Phone Modal */}
      {showChangePhoneModal && selectedCustomerDetail && (
        <ModalLayer>
        <div className="modal-overlay">
          <div className="modal-content glass-card" style={{ maxWidth: '400px' }}>
            <PanelErrorBoundary t={t}>
            <h3>{t('Change Customer Phone', 'ग्राहक फ़ोन बदलें', 'গ্রাহকের ফোন পরিবর্তন করুন')}</h3>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{t('Current Phone:', 'वर्तमान फ़ोन:', 'বর্তমান ফোন:')} {selectedCustomerDetail.phone}</p>
            
            {changePhoneStep === 'current' ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', margin: '1rem 0' }}>
                <div className="input-group">
                  <label className="input-label">{t('Verification Method', 'सत्यापन विधि', 'যাচাই পদ্ধতি')}</label>
                  <select className="text-input" value={changePhoneMethod} onChange={e => setChangePhoneMethod(e.target.value)}>
                    <option value="phone">{t('SMS to Phone', 'फ़ोन पर एसएमएस', 'ফোনে এসএমএস')}</option>
                    <option value="email">{t('Email', 'ईमेल', 'ইমেইল')}</option>
                  </select>
                </div>
                <button className="btn btn-secondary" onClick={handleSendCurrentPhoneOtp} style={{ alignSelf: 'flex-start' }}>{t('Send OTP', 'ओटीपी भेजें', 'ওটিপি পাঠান')}</button>
                
                <div className="input-group" style={{ marginTop: '0.5rem' }}>
                  <label className="input-label">{demoOtpMode ? t('OTP (Demo: 123456)', 'ओटीपी (डेमो: 123456)', 'ওটিপি (ডেমো: 123456)') : t('OTP', 'ओटीपी', 'ওটিপি')}</label>
                  <OtpInput length={6} className="text-input otp-input" placeholder={t('Enter 6-digit OTP', '6-अंकीय OTP दर्ज करें', '৬ অঙ্কের OTP লিখুন')} value={changePhoneCurrentOtp} onChange={e => setChangePhoneCurrentOtp(e.target.value)} />
                </div>
                
                <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end', marginTop: '1rem' }}>
                  <button className="btn btn-secondary" onClick={closeCustomerModals}>{t('Cancel', 'रद्द करें', 'বাতিল করুন')}</button>
                  <button className="btn btn-accent" onClick={handleVerifyCurrentPhoneOtp}>{t('Verify', 'सत्यापित करें', 'যাচাই করুন')}</button>
                </div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', margin: '1rem 0' }}>
                <div className="input-group">
                  <label className="input-label">{t('New Phone Number', 'नया फ़ोन नंबर', 'নতুন ফোন নম্বর')}</label>
                  <PhoneInput className="text-input" placeholder="9830099999" value={changePhoneNewNumber} onChange={e => setChangePhoneNewNumber(e.target.value)} />
                </div>
                <button className="btn btn-secondary" onClick={handleSendNewPhoneOtp} style={{ alignSelf: 'flex-start' }}>{t('Send OTP', 'ओटीपी भेजें', 'ওটিপি পাঠান')}</button>
                
                <div className="input-group" style={{ marginTop: '0.5rem' }}>
                  <label className="input-label">{demoOtpMode ? t('New Phone OTP (Demo: 123456)', 'नए फ़ोन का ओटीपी (डेमो: 123456)', 'নতুন ফোনের ওটিপি (ডেমো: 123456)') : t('New Phone OTP', 'नए फ़ोन का ओटीपी', 'নতুন ফোনের ওটিপি')}</label>
                  <OtpInput length={6} className="text-input otp-input" placeholder={t('Enter 6-digit OTP', '6-अंकीय OTP दर्ज करें', '৬ অঙ্কের OTP লিখুন')} value={changePhoneNewOtp} onChange={e => setChangePhoneNewOtp(e.target.value)} />
                </div>
                
                <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end', marginTop: '1rem' }}>
                  <button className="btn btn-secondary" onClick={() => setChangePhoneStep('current')}>{t('Back', 'पीछे', 'পিছনে')}</button>
                  <button className="btn btn-accent" onClick={handleVerifyNewPhoneOtp}>{t('Verify & Change Phone', 'सत्यापित करें और फ़ोन बदलें', 'যাচাই করুন এবং ফোন পরিবর্তন করুন')}</button>
                </div>
              </div>
            )}
            </PanelErrorBoundary>
          </div>
        </div>
        </ModalLayer>
      )}

      {/* BF5b Add/Edit Region Modal */}
      {showRegionModal && (
        <ModalLayer>
        <div className="modal-overlay">
          <div className="modal-content glass-card" style={{ maxWidth: '450px', width: '100%' }}>
            <PanelErrorBoundary t={t}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.1rem', margin: 0 }}>{editingRegion ? 'Edit Region' : 'Add New Region'}</h3>
              <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem' }} onClick={() => setShowRegionModal(false)}>
                <X size={14} />
              </button>
            </div>

            {regionModalError && (
              <div className="alert alert-danger" style={{ marginBottom: '1rem', fontSize: '0.8rem' }}>
                {regionModalError}
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1.5rem' }}>
              <div className="input-group">
                <label className="input-label" style={{ fontWeight: 'bold' }}>Region Name</label>
                <input
                  type="text"
                  className="text-input"
                  placeholder="e.g. Kolkata South (Garia)"
                  value={regionName}
                  onChange={(e) => {
                    const val = e.target.value;
                    setRegionName(val);
                    if (!editingRegion && !regionCodeUserEdited) {
                      setRegionCode(val.toLowerCase().replace(/[^a-z0-9\s-]/g, '').trim().replace(/\s+/g, '-'));
                    }
                  }}
                />
              </div>
<div className="input-group">
                <label className="input-label" style={{ fontWeight: 'bold' }}>Delivery Fee (₹)</label>
                <input
                  type="number"
                  min="0"
                  max="500"
                  step="0.01"
                  inputMode="decimal"
                  onKeyDown={e => { if (['e', 'E', '+', '-'].includes(e.key)) e.preventDefault(); }}
                  className="text-input"
                  placeholder="e.g. 40, leave empty if disabled"
                  value={regionDeliveryFee}
                  onChange={(e) => setRegionDeliveryFee(e.target.value)}
                />
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.25rem', display: 'block' }}>
                  {t('Charged to customers for Home Delivery from shops in this region. The full fee goes to the shop. Leave empty to turn Home Delivery off for this region.',
                     'इस क्षेत्र की दुकानों से होम डिलीवरी के लिए ग्राहकों से शुल्क लिया जाता है। पूरा शुल्क दुकान को जाता है। इस क्षेत्र के लिए होम डिलीवरी बंद करने के लिए इसे खाली छोड़ दें।',
                     'এই অঞ্চলের দোকান থেকে হোম ডেলিভারির জন্য গ্রাহকদের থেকে চার্জ নেওয়া হয়। সম্পূর্ণ ফি দোকানে যায়। এই অঞ্চলের জন্য হোম ডেলিভারি বন্ধ করতে এটি খালি ছেড়ে দিন।')}
                </span>
              </div>
              <div className="input-group">
                <label className="input-label" style={{ fontWeight: 'bold' }}>Region Code (URL slug)</label>
                <input
                  type="text"
                  className="text-input"
                  placeholder="e.g. kolkata-south"
                  value={regionCode}
                  onChange={(e) => {
                    setRegionCode(e.target.value);
                    setRegionCodeUserEdited(true);
                  }}
                />
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.25rem', display: 'block' }}>
                  Lowercase letters, numbers, and hyphens only.
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
              <button className="btn btn-secondary" onClick={() => setShowRegionModal(false)}>
                Cancel
              </button>
              <button className="btn btn-primary" onClick={handleSaveAdminRegion}>
                {editingRegion ? 'Update Region' : 'Create Region'}
              </button>
            </div>
            </PanelErrorBoundary>
          </div>
        </div>
        </ModalLayer>
      )}

      {/* R5 Manual Points Credit Modal */}
      {showPointsCreditModal && selectedCustomerDetail && (
        <ModalLayer>
        <div className="modal-overlay">
          <div className="modal-content glass-card" style={{ maxWidth: '400px' }}>
            <PanelErrorBoundary t={t}>
            <h3>Manual Points Credit</h3>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Customer: {selectedCustomerDetail.name} ({selectedCustomerDetail.phone})</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', margin: '1rem 0' }}>
              <div className="input-group">
                <label className="input-label">Points Amount (positive integer)</label>
                <input type="number" inputMode="numeric" min="1" max="1000" step="1" onKeyDown={e => { if (['e', 'E', '+', '-', '.'].includes(e.key)) e.preventDefault(); }} className="text-input" placeholder="100" value={pointsCreditAmount} onChange={e => setPointsCreditAmount(e.target.value)} />
              </div>
              <div className="input-group">
                <label className="input-label">Reason (Required for audit log)</label>
                <input type="text" className="text-input" placeholder="Goodwill credit / Support compensation" value={pointsCreditReason} onChange={e => setPointsCreditReason(e.target.value)} />
              </div>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
              <button className="btn btn-secondary" onClick={closeCustomerModals}>Cancel</button>
              <button className="btn btn-accent" onClick={handleIssuePointsCredit}>Credit Points</button>
            </div>
            </PanelErrorBoundary>
          </div>
        </div>
        </ModalLayer>
      )}

      {/* R5 Customer Detail Modal */}
      {showCustomerDetailModal && selectedCustomerDetail && (
        <ModalLayer>
        <div className="modal-overlay">
          <div className="modal-content glass-card" style={{ maxWidth: '600px', maxHeight: `calc(80vh / var(--ui-scale))`, overflowY: 'auto' }}>
            <PanelErrorBoundary t={t}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.2rem', margin: 0 }}>Customer Detail: {selectedCustomerDetail.name}</h3>
              <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem' }} onClick={closeCustomerModals}><X size={14} /></button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem', fontSize: '0.85rem' }}>
              <div><strong>Phone:</strong> {selectedCustomerDetail.phone}</div>
              <div><strong>Email:</strong> {selectedCustomerDetail.email || 'N/A'}</div>
              <div><strong>{t('Region','क्षेत्र','অঞ্চল')}:</strong> {selectedCustomerDetail.region_id}</div>
              <div><strong>Status:</strong> {selectedCustomerDetail.is_active !== false ? 'Active' : 'Deactivated'}</div>
              <div><strong>Points Balance:</strong> {selectedCustomerDetail.points_balance || 0} {plural(selectedCustomerDetail.points_balance || 0, 'pt', 'pts')}</div>
              <div><strong>Joined:</strong> {new Date(selectedCustomerDetail.created_at).toLocaleDateString()}</div>
            </div>

            <h4 style={{ fontSize: '0.95rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.3rem', marginBottom: '0.5rem' }}>Order History ({selectedCustomerDetail.orders?.length || 0})</h4>
            <div style={{ maxHeight: '150px', overflowY: 'auto', marginBottom: '1rem' }}>
              {selectedCustomerDetail.orders?.map(o => (
                <div key={o.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', padding: '0.3rem 0', borderBottom: '1px dashed var(--border-color)' }}>
                  <span>Order #{o.id.substring(2).toUpperCase()} ({o.stockist_name})</span>
                  <span>₹{o.total_price} - <strong style={{ color: 'var(--accent)' }}>{o.status}</strong></span>
                </div>
              ))}
              {(!selectedCustomerDetail.orders || selectedCustomerDetail.orders.length === 0) && <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>No orders placed.</p>}
            </div>

            <h4 style={{ fontSize: '0.95rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.3rem', marginBottom: '0.5rem' }}>Points Ledger ({selectedCustomerDetail.ledger?.length || 0})</h4>
            <div style={{ maxHeight: '150px', overflowY: 'auto' }}>
              {selectedCustomerDetail.ledger?.map(l => (
                <div key={l.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', padding: '0.3rem 0', borderBottom: '1px dashed var(--border-color)' }}>
                  <span>{l.description} ({new Date(l.created_at).toLocaleDateString()})</span>
                  <span style={{ color: ledgerAmountColor(l), fontWeight: 'bold' }}>{l.amount > 0 ? '+' : ''}{l.amount}</span>
                </div>
              ))}
              {(!selectedCustomerDetail.ledger || selectedCustomerDetail.ledger.length === 0) && <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>No points entries.</p>}
            </div>
            </PanelErrorBoundary>
          </div>
        </div>
        </ModalLayer>
      )}

      {/* R6 Create Stockist Modal */}
      {showCreateStockistModal && (
        <ModalLayer>
        <div className="modal-overlay">
          <div className="modal-content glass-card" style={{ maxWidth: '450px' }}>
            <PanelErrorBoundary t={t}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.1rem', margin: 0 }}>Create New Stockist</h3>
              <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem' }} onClick={() => setShowCreateStockistModal(false)}><X size={14} /></button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div className="input-group">
                <label className="input-label">Stockist / Shop Name</label>
                <input type="text" className="text-input" placeholder="e.g. Garia Super Mart" value={createStkName} onChange={e => setCreateStkName(e.target.value)} />
              </div>
              <div className="input-group">
                <label className="input-label">Phone Number (Login user)</label>
                <PhoneInput className="text-input" placeholder="9830011223" value={createStkPhone} onChange={e => setCreateStkPhone(e.target.value)} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div className="input-group">
                  <label className="input-label">Region</label>
                  <select className="text-input" value={createStkRegion} onChange={e => setCreateStkRegion(e.target.value)}>
                    <option value="">{t('Choose a region', 'क्षेत्र चुनें', 'অঞ্চল নির্বাচন করুন')}</option>
                    {regions.map(r => (
                      <option key={r.id} value={r.id}>{r.name}</option>
                    ))}
                  </select>
                  {regions.length === 0 && (
                    <p style={{ fontSize: '0.75rem', marginTop: '0.25rem' }}>
                      No regions exist. Create one under Advanced → Regions first.
                    </p>
                  )}
                </div>
                <div className="input-group">
                  <label className="input-label">{t('Assigned Wholesaler', 'सौंपा गया थोक विक्रेता', 'নিযুক্ত হোলসেলার')} <span style={{ color: 'var(--danger-text)' }}>*</span></label>
                  <select className="text-input" value={createStkVendor} onChange={e => setCreateStkVendor(e.target.value)}>
                    <option value="">{t('-- Select Wholesaler --', '-- थोक विक्रेता चुनें --', '-- হোলসেলার নির্বাচন করুন --')}</option>
                    {vendors.filter(v => v.is_active !== false && (!createStkRegion || v.region_id === createStkRegion)).map(v => <option key={v.id} value={v.id}>{v.name}</option>)}
                  </select>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.75rem', alignItems: 'start' }}>
                <div className="input-group">
                  <label className="input-label" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title="Commission Rate (%)">Commission Rate</label>
                  <NumberStepper value={createStkRate} onChange={setCreateStkRate} min={0} max={100} step={0.5} decimals={1} suffix="%" fullWidth />
                </div>
                <div className="input-group">
                  <label className="input-label" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title="Open Time">Open Time</label>
                  <input type="text" className="text-input" value={createStkOpen} onChange={e => setCreateStkOpen(e.target.value)} style={{ height: '44px', boxSizing: 'border-box' }} />
                </div>
                <div className="input-group">
                  <label className="input-label" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title="Close Time">Close Time</label>
                  <input type="text" className="text-input" value={createStkClose} onChange={e => setCreateStkClose(e.target.value)} style={{ height: '44px', boxSizing: 'border-box' }} />
                </div>
                <div className="input-group">
                  <label className="input-label" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title="Prep ETA (min)">Prep ETA</label>
                  <NumberStepper value={createStkEta} onChange={v => setCreateStkEta(parseInt(v, 10))} min={5} max={120} step={5} decimals={0} fullWidth />
                </div>
                <div className="input-group">
                  <label className="input-label" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title="Delivery Radius (km)">Delivery Radius</label>
                  <NumberStepper value={createStkRadius} onChange={v => setCreateStkRadius(parseFloat(v))} min={0.5} step={0.5} decimals={1} suffix="km" fullWidth />
                </div>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
                <button className="btn btn-secondary" onClick={() => setShowCreateStockistModal(false)}>Cancel</button>
                <button className="btn btn-accent" onClick={handleCreateStockist} disabled={regions.length === 0 || !createStkVendor}>Create Stockist</button>
              </div>
            </div>
            </PanelErrorBoundary>
          </div>
        </div>
        </ModalLayer>
      )}

      {/* R6 Edit Stockist Details Modal */}
      {showEditStockistModal && selectedStockistDetail && (
        <ModalLayer>
        <div className="modal-overlay">
          <div className="modal-content glass-card" style={{ maxWidth: '720px', width: `calc(90vw / var(--ui-scale))`, maxHeight: `calc(85vh / var(--ui-scale))`, overflowY: 'auto', overflowX: 'hidden' }}>
            <PanelErrorBoundary t={t}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.1rem', margin: 0 }}>{t('Edit Stockist Details', 'स्टॉकिस्ट विवरण संपादित करें', 'স্টকিস্টের বিবরণ সম্পাদনা করুন')}</h3>
              <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem' }} onClick={() => setShowEditStockistModal(false)}><X size={14} /></button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div className="input-group">
                <label htmlFor="edit-stk-name" className="input-label">
                  {t('Shop Name', 'दुकान का नाम', 'দোকানের নাম')} <span style={{ color: 'var(--danger-text)' }}>*</span>
                </label>
                <input 
                  id="edit-stk-name" 
                  type="text" 
                  className="text-input" 
                  value={editStkName} 
                  onChange={e => setEditStkName(e.target.value)} 
                  required
                />
              </div>
              <div className="input-group">
                <label htmlFor="edit-stk-address" className="input-label">
                  {t('Shop Address', 'दुकान का पता', 'দোকানের ঠিকানা')} <span style={{ color: 'var(--danger-text)' }}>*</span>
                </label>
                <input 
                  id="edit-stk-address" 
                  type="text" 
                  className="text-input" 
                  value={editStkAddress} 
                  onChange={e => setEditStkAddress(e.target.value)} 
                  required
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.5rem', alignItems: 'start' }}>
                <div className="input-group">
                  <label htmlFor="edit-stk-open" className="input-label" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={t('Opening Time', 'खुलने का समय', 'খোলার সময়')}>
                    {t('Opening Time', 'खुलने का समय', 'খোলার সময়')} <span style={{ color: 'var(--danger-text)' }}>*</span>
                  </label>
                  <input 
                    id="edit-stk-open" 
                    type="text" 
                    placeholder="HH:MM" 
                    className="text-input" 
                    value={editStkOpen} 
                    onChange={e => setEditStkOpen(e.target.value)} 
                    required
                    style={{ height: '44px', boxSizing: 'border-box' }}
                  />
                </div>
                <div className="input-group">
                  <label htmlFor="edit-stk-close" className="input-label" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={t('Closing Time', 'बंद होने का समय', 'বন্ধের সময়')}>
                    {t('Closing Time', 'बंद होने का समय', 'বন্ধের সময়')} <span style={{ color: 'var(--danger-text)' }}>*</span>
                  </label>
                  <input 
                    id="edit-stk-close" 
                    type="text" 
                    placeholder="HH:MM" 
                    className="text-input" 
                    value={editStkClose} 
                    onChange={e => setEditStkClose(e.target.value)} 
                    required
                    style={{ height: '44px', boxSizing: 'border-box' }}
                  />
                </div>
                <div className="input-group">
                  <label htmlFor="edit-stk-eta" className="input-label" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={t('Prep ETA (min)', 'तैयारी का समय (मिनट)', 'প্রস্তুতি সময় (মিনিট)')}>
                    {t('Prep ETA', 'तैयारी का समय', 'প্রস্তুতি সময়')} <span style={{ color: 'var(--danger-text)' }}>*</span>
                  </label>
                  <NumberStepper id="edit-stk-eta" value={editStkEta} onChange={v => setEditStkEta(parseInt(v, 10))} min={5} max={120} step={5} decimals={0} fullWidth />
                </div>
                <div className="input-group">
                  <label htmlFor="edit-stk-radius" className="input-label" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={t('Delivery Radius (km)', 'डिलीवरी का दायरा (किमी)', 'ডেলিভারি ব্যাসার্ধ (কিমি)')}>
                    {t('Delivery Radius', 'डिलीवरी का दायरा', 'ডেলিভারি ব্যাসার্ধ')} <span style={{ color: 'var(--danger-text)' }}>*</span>
                  </label>
                  <NumberStepper id="edit-stk-radius" value={editStkRadius} onChange={v => setEditStkRadius(parseFloat(v))} min={0.5} step={0.5} decimals={1} suffix="km" fullWidth />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '0.5rem' }}>
                <div className="input-group">
                  <label className="input-label">{t('Region', 'क्षेत्र', 'অঞ্চল')} <span style={{ color: 'var(--danger-text)' }}>*</span></label>
                  <select className="text-input" value={editStkRegion} onChange={e => setEditStkRegion(e.target.value)}>
                    <option value="">{t('Choose a region', 'क्षेत्र चुनें', 'অঞ্চল নির্বাচন করুন')}</option>
                    {regions.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
                  </select>
                </div>
                <div className="input-group">
                  <label className="input-label">{t('Wholesaler', 'थोक विक्रेता', 'হোলসেলার')} <span style={{ color: 'var(--danger-text)' }}>*</span></label>
                  <select className="text-input" value={editStkVendor} onChange={e => setEditStkVendor(e.target.value)}>
                    <option value="">{t('Select Wholesaler...', 'थोक विक्रेता चुनें...', 'হোলসেলার নির্বাচন করুন...')}</option>
                    {vendors.filter(v => !editStkRegion || v.region_id === editStkRegion).map(v => <option key={v.id} value={v.id}>{v.name}</option>)}
                  </select>
                </div>
                <div className="input-group">
                  <label className="input-label">{t('Min Order (₹)', 'न्यूनतम ऑर्डर (₹)', 'সর্বনিম্ন অর্ডার (₹)')}</label>
                  <NumberStepper value={editStkMinOrder} onChange={v => setEditStkMinOrder(parseFloat(v))} min={0} step={50} decimals={0} suffix="₹" />
                </div>
              </div>

              {editStkVendor && selectedStockistDetail?.vendor_id && editStkVendor !== selectedStockistDetail.vendor_id && (() => {
                const oldV = vendors.find(v => v.id === selectedStockistDetail.vendor_id);
                const oldNameEn = oldV?.name || 'old wholesaler';
                const oldNameHi = oldV?.name || 'पुराना थोक विक्रेता';
                const oldNameBn = oldV?.name || 'পুরোনো হোলসেলার';
                return (
                  <div style={{ marginTop: '0.5rem', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.4rem 0.6rem', background: 'var(--surface-overlay)', borderRadius: '6px', border: '1px solid var(--border-color)' }}>
                    <input
                      type="checkbox"
                      id="keep-old-vendor-checkbox"
                      checked={editStkKeepOldVendor}
                      onChange={e => setEditStkKeepOldVendor(e.target.checked)}
                    />
                    <label htmlFor="keep-old-vendor-checkbox" style={{ fontSize: '0.8rem', cursor: 'pointer', margin: 0, fontWeight: 500 }}>
                      {t(
                        `Keep ${oldNameEn} as an extra supplier`,
                        `${oldNameHi} को एक अतिरिक्त आपूर्तिकर्ता के रूप में रखें`,
                        `${oldNameBn}-কে অতিরিক্ত সরবরাহকারী হিসেবে রাখুন`
                      )}
                    </label>
                  </div>
                );
              })()}

              <div className="input-group" style={{ padding: '0.75rem', background: 'var(--surface-overlay)', borderRadius: '6px', border: '1px solid var(--border-color)' }}>
                <label className="input-label">{t('Commission Rate (Versioned)', 'कमीशन दर (संस्करणित)', 'কমিশন হার (সংস্করণযুক্ত)')}</label>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '1rem', color: 'var(--primary)', fontWeight: 'bold' }}>{selectedStockistDetail?.stockist?.commission_rate ?? selectedStockistDetail?.commission_rate ?? 10}%</span>
                  <button type="button" className="btn btn-secondary" style={{ fontSize: '0.7rem', padding: '0.2rem 0.5rem' }} onClick={() => { setShowEditStockistModal(false); setShowCommissionRateModal(true); }}>
                    {t('Change Rate', 'दर बदलें', 'হার পরিবর্তন করুন')}
                  </button>
                </div>
              </div>

              <div style={{ padding: '0.75rem', background: 'var(--surface-overlay)', borderRadius: '6px', border: '1px solid rgba(255,0,0,0.1)', marginTop: '0.5rem' }}>
                <h4 style={{ margin: '0 0 0.5rem 0', fontSize: '0.85rem', color: 'var(--warning-text)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  <ShieldAlert size={14} /> {t('Identity / KYC (Changes are logged)', 'पहचान / KYC (परिवर्तन लॉग किए जाते हैं)', 'পরিচয় / KYC (পরিবর্তন লগ করা হয়)')}
                </h4>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                  <div className="input-group">
                    <label className="input-label">{t('Owner Name', 'मालिक का नाम', 'মালিকের নাম')}</label>
                    <input type="text" className="text-input" value={editStkOwnerName} onChange={e => setEditStkOwnerName(e.target.value)} />
                  </div>
                  <div className="input-group">
                    <label className="input-label">{t('Phone', 'फ़ोन', 'ফোন')}</label>
                    <PhoneInput className="text-input" value={editStkPhone} onChange={e => setEditStkPhone(e.target.value)} />
                    {editStkPhone.length > 0 && (editStkPhone.length !== 10 || !/^[6-9]/.test(editStkPhone)) && (
                      <span style={{ fontSize: '0.75rem', color: 'var(--danger-text)', marginTop: '0.2rem' }}>
                        {t('Enter exactly 10 digits', 'बिल्कुल 10 अंक दर्ज करें', 'ঠিক ১০টি সংখ্যা লিখুন')}
                      </span>
                    )}
                  </div>
                  <div className="input-group">
                    <label className="input-label">{t('ID Type', 'पहचान का प्रकार', 'পরিচয়ের ধরন')}</label>
                    <select className="text-input" value={editStkIdType} onChange={e => setEditStkIdType(e.target.value)}>
                      <option value="AADHAAR">Aadhaar</option>
                      <option value="PAN">PAN</option>
                      <option value="DRIVING_LICENSE">Driving License</option>
                      <option value="VOTER_ID">Voter ID</option>
                    </select>
                  </div>
                  <div className="input-group">
                    <label className="input-label">{t('ID Number', 'पहचान संख्या', 'পরিচয় নম্বর')}</label>
                    <input 
                      type="text" 
                      className="text-input" 
                      value={editStkIdNumber} 
                      maxLength={editStkIdType === 'AADHAAR' ? 12 : (editStkIdType === 'PAN' || editStkIdType === 'VOTER_ID') ? 10 : editStkIdType === 'DRIVING_LICENSE' ? 16 : 20} 
                      onChange={e => {
                        let val = e.target.value.trim();
                        if (editStkIdType === 'AADHAAR') {
                          val = val.replace(/\D/g, '').slice(0, 12);
                        } else if (editStkIdType === 'PAN' || editStkIdType === 'VOTER_ID' || editStkIdType === 'DRIVING_LICENSE') {
                          val = val.toUpperCase().replace(/[^A-Z0-9]/g, '');
                          if (editStkIdType === 'PAN' || editStkIdType === 'VOTER_ID') val = val.slice(0, 10);
                          if (editStkIdType === 'DRIVING_LICENSE') val = val.slice(0, 16);
                        } else {
                          val = val.slice(0, 20);
                        }
                        setEditStkIdNumber(val);
                      }} 
                    />
                  </div>
                </div>
              </div>
              <div className="input-group" style={{ padding: '0.75rem', background: 'var(--surface-overlay)', borderRadius: '6px', border: '1px solid var(--border-color)', marginTop: '0.5rem' }}>
                <label className="input-label" htmlFor="edit-stk-linked-account" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', margin: 0 }}>
                  <span>
                    {t('Linked Account ID (Razorpay Route)', 'लिंक्ड अकाउंट आईडी (रेज़रपे रूट)', 'লিঙ্কড অ্যাকাউন্ট আইডি (রেজারপে রুট)')}
                    {paymentsMode === 'live' && <span style={{ color: 'var(--danger-text)' }}> *</span>}
                  </span>
                  {paymentsMode !== 'live' && (
                    <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>
                      {t('Optional (Required in live mode)', 'वैकल्पिक (लाइव मोड में आवश्यक)', 'ঐচ্ছিক (লাইভ মোডে আবশ্যক)')}
                    </span>
                  )}
                </label>
                <input
                  id="edit-stk-linked-account"
                  type="text"
                  className="text-input"
                  placeholder="acc_..."
                  value={editStkLinkedAccount}
                  onChange={e => setEditStkLinkedAccount(e.target.value)}
                  style={{ marginTop: '0.35rem' }}
                />
                <p style={{ fontSize: '0.65rem', color: 'var(--text-muted)', margin: '0.2rem 0 0 0' }}>
                  {t('Razorpay Route linked account ID for direct shop payouts on delivery.', 'डिलीवरी पर सीधे दुकान भुगतान के लिए रेज़रपे रूट लिंक्ड अकाउंट आईडी।', 'ডেলিভারিতে সরাসরি দোকানের অর্থপ্রদানের জন্য রেজারপে রুট লিঙ্কযুক্ত অ্যাকাউন্ট আইডি।')}
                </p>
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
                <button className="btn btn-secondary" onClick={() => setShowEditStockistModal(false)}>
                  {t('Cancel', 'रद्द करें', 'বাতিল করুন')}
                </button>
                <button className="btn btn-accent" onClick={handleEditStockist} disabled={editStkPhone.length > 0 && editStkPhone.length !== 10}>
                  {t('Save Changes', 'बदलाव सहेजें', 'পরিবর্তন সংরক্ষণ করুন')}
                </button>
              </div>
            </div>
            </PanelErrorBoundary>
          </div>
        </div>
        </ModalLayer>
      )}

      {/* R6 Commission Rate Change Modal with 30d Preview & CONFIRM Requirement */}
      {showCommissionRateModal && selectedStockistDetail && (
        <ModalLayer>
        <div className="modal-overlay">
          <div className="modal-content glass-card" style={{ maxWidth: '450px' }}>
            <PanelErrorBoundary t={t}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.1rem', margin: 0 }}>Change Commission Rate</h3>
              <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem' }} onClick={() => { setShowCommissionRateModal(false); setCommissionPreviewLoading(false); setCommissionSubmitting(false); }}><X size={14} /></button>
            </div>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Stockist: <strong>{selectedStockistDetail.name}</strong> (Current: {selectedStockistDetail.stockist?.commission_rate ?? selectedStockistDetail.commission_rate ?? 10}%)</p>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', margin: '1rem 0' }}>
              <div className="input-group">
                <label className="input-label">New Commission Rate (%)</label>
                <NumberStepper value={newCommissionRate} onChange={(v) => { setNewCommissionRate(v); setCommissionRatePreview(null); }} min={0} max={100} step={0.5} decimals={1} suffix="%" />
              </div>
              
              <button className="btn btn-secondary" style={{ fontSize: '0.75rem' }} onClick={handlePreviewCommissionRate} disabled={commissionPreviewLoading}>
                {commissionPreviewLoading ? t('Loading preview...', 'पूर्वावलोकन लोड हो रहा है...', 'প্রিভিউ লোড হচ্ছে...') : 'Calculate 30-Day Earnings Preview'}
              </button>

              {commissionRatePreview && (
                <div style={{ background: 'var(--surface-overlay)', border: '1px solid var(--border-color)', borderRadius: '6px', padding: '0.75rem', fontSize: '0.8rem', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                  {Number(commissionRatePreview.orders_count ?? commissionRatePreview.ordersCount ?? 0) === 0 ? (
                    <>
                      <div style={{ color: 'var(--text-muted)' }}>No delivered orders in the last 30 days</div>
                      <div>Earnings at Old Rate ({Number(commissionRatePreview.current_rate ?? commissionRatePreview.oldRate ?? 0).toFixed(2)}%): <strong>₹0.00</strong></div>
                      <div>Earnings at New Rate ({Number(commissionRatePreview.new_rate ?? commissionRatePreview.newRate ?? 0).toFixed(2)}%): <strong style={{ color: 'var(--accent)' }}>₹0.00</strong></div>
                      <div>Difference: <strong>₹0.00</strong></div>
                    </>
                  ) : (
                    <>
                      <div>30-Day Total Orders: <strong>{Number(commissionRatePreview.orders_count ?? commissionRatePreview.ordersCount ?? 0)}</strong></div>
                      <div>30-Day Gross GMV: <strong>₹{Number(commissionRatePreview.gross_gmv ?? commissionRatePreview.grossGMV ?? 0).toFixed(2)}</strong></div>
                      <div>Earnings at Old Rate ({Number(commissionRatePreview.current_rate ?? commissionRatePreview.oldRate ?? 0).toFixed(2)}%): <strong>₹{Number(commissionRatePreview.current_earnings_30d ?? commissionRatePreview.oldEarnings ?? 0).toFixed(2)}</strong></div>
                      <div>Earnings at New Rate ({Number(commissionRatePreview.new_rate ?? commissionRatePreview.newRate ?? 0).toFixed(2)}%): <strong style={{ color: 'var(--accent)' }}>₹{Number(commissionRatePreview.new_earnings_30d ?? commissionRatePreview.newEarnings ?? 0).toFixed(2)}</strong></div>
                      <div>Difference: <strong style={{ color: Number(commissionRatePreview.diff ?? 0) >= 0 ? 'var(--accent)' : 'var(--danger)' }}>₹{Number(commissionRatePreview.diff ?? 0).toFixed(2)}</strong></div>
                    </>
                  )}
                </div>
              )}

              <div className="input-group">
                <label className="input-label" style={{ color: 'var(--warning-text)' }}>Type "CONFIRM" to authorize this change</label>
                <input 
                  ref={commissionConfirmRef}
                  type="text" 
                  className={`text-input ${commissionRateError ? 'input-error' : ''}`} 
                  placeholder="CONFIRM" 
                  value={commissionTypedConfirm} 
                  onChange={e => {
                    setCommissionTypedConfirm(e.target.value);
                    if (commissionRateError) setCommissionRateError('');
                  }} 
                />
                <FieldError error={commissionRateError} />
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
              <button className="btn btn-secondary" onClick={() => { setShowCommissionRateModal(false); setCommissionPreviewLoading(false); setCommissionSubmitting(false); }}>Cancel</button>
              <button className="btn btn-accent" onClick={handleSubmitCommissionRate} disabled={commissionTypedConfirm !== 'CONFIRM' || commissionSubmitting}>
                {commissionSubmitting ? 'Applying...' : 'Apply Rate Change'}
              </button>
            </div>
            </PanelErrorBoundary>
          </div>
        </div>
        </ModalLayer>
      )}

      {/* R6 Change Stockist Region Modal with Binding Count Warning */}
      {showStockistRegionModal && selectedStockistDetail && (
        <ModalLayer>
        <div className="modal-overlay">
          <div className="modal-content glass-card" style={{ maxWidth: '420px' }}>
            <PanelErrorBoundary t={t}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.1rem', margin: 0 }}>Change Stockist Region</h3>
              <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem' }} onClick={() => setShowStockistRegionModal(false)}><X size={14} /></button>
            </div>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Stockist: <strong>{selectedStockistDetail.name}</strong></p>

            {stockistBindingsCount > 0 && (
              <div style={{ background: 'rgba(245,158,11,0.1)', border: '1px solid var(--warning)', borderRadius: '6px', padding: '0.65rem', margin: '0.75rem 0', fontSize: '0.75rem', color: 'var(--warning-text)' }}>
                <AlertTriangle size={14} style={{ display: 'inline', marginRight: '0.35rem' }} />
                <strong>Warning:</strong> Moving this stockist will affect <strong>{stockistBindingsCount}</strong> existing customer {plural(stockistBindingsCount, 'binding', 'bindings')}.
              </div>
            )}

            <div className="input-group" style={{ margin: '1rem 0' }}>
              <label className="input-label">Select Target Region</label>
              <select className="text-input" value={newStockistRegion} onChange={e => setNewStockistRegion(e.target.value)}>
                <option value="">{t('Choose a region', 'क्षेत्र चुनें', 'অঞ্চল নির্বাচন করুন')}</option>
                {regions.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
              </select>
            </div>

            <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
              <button className="btn btn-secondary" onClick={() => setShowStockistRegionModal(false)}>Cancel</button>
              <button className="btn btn-accent" onClick={handleChangeStockistRegion}>Confirm Region Move</button>
            </div>
            </PanelErrorBoundary>
          </div>
        </div>
        </ModalLayer>
      )}

      {/* R7 Partner Lead Detail & Notes Modal */}
      {selectedLeadDetail && (
        <ModalLayer>
        <div className="modal-overlay">
          <div className="modal-content glass-card" style={{ maxWidth: '500px' }}>
            <PanelErrorBoundary t={t}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.1rem', margin: 0 }}>Lead Details: {selectedLeadDetail.name}</h3>
              <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem' }} onClick={() => setSelectedLeadDetail(null)}><X size={14} /></button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', fontSize: '0.8rem', marginBottom: '1rem' }}>
              <div>Phone: <strong>{selectedLeadDetail.phone}</strong></div>
              <div>Status: <strong>{selectedLeadDetail.status}</strong></div>
              <div>Region: <strong>{selectedLeadDetail.region_id || 'Not set'}</strong></div>
              <div>Created: <strong>{new Date(selectedLeadDetail.created_at).toLocaleDateString()}</strong></div>
            </div>

            <h4 style={{ fontSize: '0.9rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.3rem', marginBottom: '0.5rem' }}>Internal Notes</h4>
            <div style={{ maxHeight: '150px', overflowY: 'auto', marginBottom: '1rem', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              {selectedLeadDetail.notes?.map((n, idx) => (
                <div key={idx} style={{ background: 'var(--surface-overlay)', padding: '0.4rem', borderRadius: '4px', fontSize: '0.75rem' }}>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.65rem' }}>{n.admin_user_id || 'Admin'} at {new Date(n.timestamp).toLocaleString()}</div>
                  <div>{n.text}</div>
                </div>
              ))}
              {(!selectedLeadDetail.notes || selectedLeadDetail.notes.length === 0) && <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>No internal notes recorded.</p>}
            </div>

            <div className="input-group">
              <label className="input-label">Add Note</label>
              <input type="text" className="text-input" placeholder="Enter note text..." value={newLeadNoteText} onChange={e => setNewLeadNoteText(e.target.value)} />
            </div>

            <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end', marginTop: '1rem' }}>
              <button className="btn btn-secondary" onClick={() => setSelectedLeadDetail(null)}>Close</button>
              <button className="btn btn-accent" onClick={handleAddLeadNote}>Add Note</button>
            </div>
            </PanelErrorBoundary>
          </div>
        </div>
        </ModalLayer>
      )}

      {/* R8 Fraud Report Admin Review Modal */}
      {selectedFraudReportDetail && (
        <ModalLayer>
        <div className="modal-overlay">
          <div className="modal-content glass-card" style={{ maxWidth: '600px', maxHeight: `calc(85vh / var(--ui-scale))`, overflowY: 'auto' }}>
            <PanelErrorBoundary t={t}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.1rem', margin: 0 }}>Review Fraud Report</h3>
              <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem' }} onClick={() => setSelectedFraudReportDetail(null)}><X size={14} /></button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', fontSize: '0.8rem', marginBottom: '1rem' }}>
              <div>Reporter ID: <strong>{selectedFraudReportDetail.reporter_customer_id}</strong></div>
              <div>Status: <strong>{selectedFraudReportDetail.status}</strong></div>
              <div>Subject: <strong>{selectedFraudReportDetail.subject}</strong></div>
              <div>Linked Entity: <strong>{selectedFraudReportDetail.linked_entity_type || 'None'}: {selectedFraudReportDetail.linked_entity_id || 'N/A'}</strong></div>
            </div>

            <div style={{ background: 'var(--surface-overlay)', padding: '0.75rem', borderRadius: '6px', marginBottom: '1rem', fontSize: '0.8rem' }}>
              <strong>Description:</strong>
              <p style={{ margin: '0.35rem 0 0 0', color: 'var(--text-main)' }}>{selectedFraudReportDetail.description}</p>
            </div>

            <div className="input-group" style={{ marginBottom: '1rem' }}>
              <label className="input-label">Admin Notes (min 10 chars required for Resolve/Dismiss)</label>
              <textarea 
                className="text-input" 
                rows={3}
                placeholder="Document investigation outcome..."
                value={fraudReportAdminNotes}
                onChange={e => setFraudReportAdminNotes(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
              <button className="btn btn-secondary" onClick={() => setSelectedFraudReportDetail(null)}>Close</button>
              {selectedFraudReportDetail.status === 'NEW' && (
                <button className="btn btn-primary" onClick={() => handleUpdateFraudReportStatus(selectedFraudReportDetail.id, 'TRIAGING', fraudReportAdminNotes)}>
                  Move to Triaging
                </button>
              )}
              <button className="btn btn-accent" onClick={() => handleUpdateFraudReportStatus(selectedFraudReportDetail.id, 'RESOLVED', fraudReportAdminNotes)}>
                Resolve
              </button>
              <button className="btn btn-danger" onClick={() => handleUpdateFraudReportStatus(selectedFraudReportDetail.id, 'DISMISSED', fraudReportAdminNotes)}>
                Dismiss
              </button>
            </div>
            </PanelErrorBoundary>
          </div>
        </div>
        </ModalLayer>
      )}

      {/* Round S Store Override Modal */}
      {showStoreOverrideModal && (
        <ModalLayer>
        <div className="modal-overlay">
          <div className="glass-card" style={{ width: '420px', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontSize: '1.1rem', color: 'var(--text-main)', margin: 0 }}>Configure Store Override</h3>
              <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem' }} onClick={() => setShowStoreOverrideModal(false)}><X size={14} /></button>
            </div>

            <div className="input-group">
              <label className="input-label">Select Stockist Shop</label>
              <select className="text-input" value={overrideStockistId} onChange={e => setOverrideStockistId(e.target.value)}>
                <option value="">-- Select Shop --</option>
                {adminStockists.map(s => (
                  <option key={s.id} value={s.id}>{s.name} ({s.id})</option>
                ))}
              </select>
            </div>

            <div className="input-group">
              <label className="input-label">Stockist reinvestment % (of profit)</label>
              <NumberStepper value={overrideReinvestPct} onChange={setOverrideReinvestPct} min={0} max={100} step={0.5} decimals={1} suffix="%" />
            </div>

            <div className="input-group">
              <label className="input-label">Customer points % (of platform pot)</label>
              <NumberStepper value={overridePointsPct} onChange={setOverridePointsPct} min={0} max={100} step={0.5} decimals={1} suffix="%" />
            </div>

            <div className="input-group">
              <label className="input-label">Partner redemption cut % (of face value)</label>
              <NumberStepper value={overrideCutPct} onChange={setOverrideCutPct} min={0} max={100} step={0.5} decimals={1} suffix="%" />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '0.5rem' }}>
              <button className="btn btn-secondary" onClick={() => setShowStoreOverrideModal(false)}>Cancel</button>
              <button className="btn btn-accent" onClick={handleSaveStoreOverride}>Save Override</button>
            </div>
          </div>
        </div>
        </ModalLayer>
      )}

      {/* Round S Remove Override Confirmation Modal */}
      {showRemoveOverrideConfirmModal && overrideToDelete && (
        <ModalLayer>
        <div className="modal-overlay">
          <div className="glass-card" style={{ width: '380px', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <h3 style={{ fontSize: '1.1rem', color: 'var(--text-main)', margin: 0 }}>Remove Store Override</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0 }}>
              This stockist will revert to global rates: 50/40/12.
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '0.5rem' }}>
              <button className="btn btn-secondary" onClick={() => { setShowRemoveOverrideConfirmModal(false); setOverrideToDelete(null); }}>
                Cancel
              </button>
              <button className="btn btn-danger" onClick={() => handleRemoveStoreOverride(overrideToDelete.id)}>
                Confirm Remove
              </button>
            </div>
          </div>
        </div>
        </ModalLayer>
      )}

      {/* P2 Promote Lead to Partner Modal */}
      {showPromoteLeadModal && selectedLeadToPromote && (
        <ModalLayer>
        <div className="modal-overlay">
          <div className="modal-content glass-card" style={{ maxWidth: '450px' }}>
            <PanelErrorBoundary t={t}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.1rem', margin: 0 }}>Promote Lead to Partner</h3>
              <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem' }} onClick={() => setShowPromoteLeadModal(false)}><X size={14} /></button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <div className="input-group">
                <label className="input-label">Lead Name / Business</label>
                <input type="text" className="text-input" value={selectedLeadToPromote.name || ''} readOnly style={{ opacity: 0.7 }} />
              </div>
              <div className="input-group">
                <label className="input-label">Partner Display Name</label>
                <input type="text" className="text-input" value={promoteDisplayName} onChange={e => setPromoteDisplayName(e.target.value)} placeholder="e.g. Bishnupur Cable Network" />
              </div>
              <div className="input-group">
                <label className="input-label">Service Types Offered</label>
                <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginTop: '0.25rem' }}>
                  {SERVICE_TYPES.map(st => (
                    <label key={st.value} style={{ fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.25rem', cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={promoteServiceTypes.includes(st.value)}
                        onChange={e => {
                          if (e.target.checked) setPromoteServiceTypes([...promoteServiceTypes, st.value]);
                          else setPromoteServiceTypes(promoteServiceTypes.filter(s => s !== st.value));
                        }}
                      />
                      {st.label}
                    </label>
                  ))}
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">Region</label>
                <select className="text-input" value={promoteRegionId} onChange={e => setPromoteRegionId(e.target.value)}>
                  <option value="">{t('Choose a region', 'क्षेत्र चुनें', 'অঞ্চল নির্বাচন করুন')}</option>
                  {regions.map(r => (
                    <option key={r.id} value={r.id}>{r.name}</option>
                  ))}
                </select>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
                <button className="btn btn-secondary" onClick={() => setShowPromoteLeadModal(false)}>Cancel</button>
                <button className="btn btn-accent" onClick={handlePromoteLeadSubmit}>Promote to Partner</button>
              </div>
            </div>
            </PanelErrorBoundary>
          </div>
        </div>
        </ModalLayer>
      )}

      {showRejectLeadModal && (
        <ModalLayer>
        <div className="modal-overlay">
          <div className="modal-content glass-card" style={{ maxWidth: '400px' }}>
            <PanelErrorBoundary t={t}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.1rem', margin: 0 }}>Reject Partner Lead</h3>
              <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem' }} onClick={() => setShowRejectLeadModal(false)}><X size={14} /></button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                Please provide a reason for not onboarding this lead. This will be recorded in the audit log.
              </p>
              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.2rem', display: 'block' }}>Rejection Reason (min 5 chars)</label>
                <textarea
                  className="text-input"
                  style={{ width: '100%', minHeight: '80px', fontSize: '0.85rem' }}
                  value={rejectLeadReason}
                  onChange={(e) => setRejectLeadReason(e.target.value)}
                  placeholder="e.g. Area not serviceable, Unresponsive, etc."
                />
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
                <button className="btn btn-secondary" onClick={() => setShowRejectLeadModal(false)}>Cancel</button>
                <button className="btn btn-danger" onClick={handleRejectLeadSubmit}>Do Not Onboard</button>
              </div>
            </div>
            </PanelErrorBoundary>
          </div>
        </div>
        </ModalLayer>
      )}

      {/* P2 Approve Redemption Modal */}
      {showApproveRedemptionModal && selectedRedemptionToApprove && (
        <ModalLayer>
        <div className="modal-overlay">
          <div className="modal-content glass-card" style={{ maxWidth: '450px' }}>
            <PanelErrorBoundary t={t}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.1rem', margin: 0 }}>Approve Redemption Request</h3>
              <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem' }} onClick={() => setShowApproveRedemptionModal(false)}><X size={14} /></button>
            </div>
            <div style={{ fontSize: '0.85rem', marginBottom: '1rem', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
              <div><strong>Customer:</strong> {selectedRedemptionToApprove.customer_name} ({selectedRedemptionToApprove.customer_phone})</div>
              <div><strong>Partner:</strong> {selectedRedemptionToApprove.partner_name}</div>
              <div><strong>Package:</strong> {selectedRedemptionToApprove.package_name}</div>
              <div><strong>Face Value:</strong> ₹{selectedRedemptionToApprove.face_value_rupees} ({selectedRedemptionToApprove.points_deducted} {plural(selectedRedemptionToApprove.points_deducted, 'point', 'points')})</div>
            </div>
            <div className="input-group" style={{ marginBottom: '1rem' }}>
              <label className="input-label">Admin Notes (Optional)</label>
              <textarea className="text-input" rows={3} placeholder="Verification notes or authorization code..." value={approveNotes} onChange={e => setApproveNotes(e.target.value)} />
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
              <button className="btn btn-secondary" onClick={() => setShowApproveRedemptionModal(false)}>Cancel</button>
              <button className="btn btn-accent" onClick={() => handleApproveRedemption(selectedRedemptionToApprove.id, approveNotes)}>Approve Request</button>
            </div>
            </PanelErrorBoundary>
          </div>
        </div>
        </ModalLayer>
      )}

      {/* P2 Reject Redemption Modal */}
      {showRejectRedemptionModal && selectedRedemptionToReject && (
        <ModalLayer>
        <div className="modal-overlay">
          <div className="modal-content glass-card" style={{ maxWidth: '450px' }}>
            <PanelErrorBoundary t={t}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.1rem', margin: 0, color: 'var(--danger-text)' }}>Reject Redemption Request</h3>
              <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem' }} onClick={() => setShowRejectRedemptionModal(false)}><X size={14} /></button>
            </div>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
              Rejecting will credit back <strong>{selectedRedemptionToReject.points_deducted} {plural(selectedRedemptionToReject.points_deducted, 'point', 'points')}</strong> to customer {selectedRedemptionToReject.customer_name}'s ledger as REDEEM_REFUND.
            </p>
            <div className="input-group" style={{ marginBottom: '1rem' }}>
              <label className="input-label">Rejection Reason (Mandatory, min 10 chars)</label>
              <textarea className="text-input" rows={3} placeholder="State reason for rejection..." value={rejectReason} onChange={e => setRejectReason(e.target.value)} />
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
              <button className="btn btn-secondary" onClick={() => setShowRejectRedemptionModal(false)}>Cancel</button>
              <button className="btn btn-danger" onClick={() => handleRejectRedemption(selectedRedemptionToReject.id, rejectReason)}>Confirm Rejection & Refund Points</button>
            </div>
            </PanelErrorBoundary>
          </div>
        </div>
        </ModalLayer>
      )}

      {/* P2 Resolve Dispute Modal */}
      {showResolveDisputeModal && selectedRedemptionToResolve && (
        <ModalLayer>
        <div className="modal-overlay">
          <div className="modal-content glass-card" style={{ maxWidth: '450px' }}>
            <PanelErrorBoundary t={t}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.1rem', margin: 0 }}>Resolve Partner Dispute</h3>
              <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem' }} onClick={() => setShowResolveDisputeModal(false)}><X size={14} /></button>
            </div>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
              Dispute reason from partner: <em>"{selectedRedemptionToResolve.disputed_reason}"</em>
            </p>
            <div className="input-group" style={{ marginBottom: '0.75rem' }}>
              <label className="input-label">Resolution Outcome</label>
              <select className="text-input" value={resolveOutcome} onChange={e => setResolveOutcome(e.target.value)}>
                <option value="fulfill">Override & Mark FULFILLED</option>
                <option value="reject">Accept Dispute & REJECT (Refund Points)</option>
              </select>
            </div>
            <div className="input-group" style={{ marginBottom: '1rem' }}>
              <label className="input-label">Resolution Notes</label>
              <textarea className="text-input" rows={3} placeholder="Notes explaining resolution..." value={resolveNotes} onChange={e => setResolveNotes(e.target.value)} />
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
              <button className="btn btn-secondary" onClick={() => setShowResolveDisputeModal(false)}>Cancel</button>
              <button className="btn btn-accent" onClick={() => handleResolveDispute(selectedRedemptionToResolve.id, resolveOutcome, resolveNotes)}>Submit Resolution</button>
            </div>
            </PanelErrorBoundary>
          </div>
        </div>
        </ModalLayer>
      )}

      {/* P2 Onboarded Partner Detail Modal */}
      {selectedPartnerDetail && (
        <ModalLayer>
        <div className="modal-overlay">
          <div className="modal-content glass-card" style={{ maxWidth: '600px', maxHeight: `calc(80vh / var(--ui-scale))`, overflowY: 'auto' }}>
            <PanelErrorBoundary t={t}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.2rem', margin: 0 }}>Partner Details: {selectedPartnerDetail.display_name}</h3>
              <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem' }} onClick={() => setSelectedPartnerDetail(null)}><X size={14} /></button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', fontSize: '0.8rem' }}>
              <div className="glass-card" style={{ padding: '0.75rem' }}>
                <h4 style={{ margin: '0 0 0.5rem 0', color: 'var(--primary)' }}>Basics</h4>
                <div>Legal Name: <strong>{selectedPartnerDetail.legal_name}</strong></div>
                <div>Login Phone: <strong>{selectedPartnerDetail.contact_phone}</strong> | Email: <strong>{selectedPartnerDetail.contact_email || 'N/A'}</strong></div>
                <div>Services: <strong>{(selectedPartnerDetail.service_types || []).map(st => getServiceTypeLabel(st)).join(', ')}</strong></div>
                <div>Address: {selectedPartnerDetail.address || 'N/A'} | GST: {selectedPartnerDetail.gst_number || 'N/A'}</div>
              </div>

              <div className="glass-card" style={{ padding: '0.75rem' }}>
                <h4 style={{ margin: '0 0 0.5rem 0', color: 'var(--primary)' }}>Service Regions ({selectedPartnerDetail.region_count ?? [...new Set((selectedPartnerDetail.regions || []).map(r => r.region_id))].length})</h4>
                {(selectedPartnerDetail.regions || []).map(r => (
                  <div key={r.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.25rem 0' }}>
                    <span>{(regions.find(reg => reg.id === r.region_id) || adminRegionsList.find(reg => reg.id === r.region_id) || {}).name || r.region_id || '-'} ({getServiceTypeLabel(r.service_type)})</span>
                    <span className={`badge ${r.is_active ? 'badge-success' : 'badge-inactive'}`}>{r.is_active ? 'Active' : 'Inactive'}</span>
                  </div>
                ))}
              </div>

              <div className="glass-card" style={{ padding: '0.75rem' }}>
                <h4 style={{ margin: '0 0 0.5rem 0', color: 'var(--primary)' }}>Packages ({(selectedPartnerDetail.packages || []).length})</h4>
                {(selectedPartnerDetail.packages || []).map(pkg => (
                  <div key={pkg.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.25rem 0', borderBottom: '1px dashed var(--border-color)' }}>
                    <div>
                      <strong>{pkg.package_name}</strong> ({getServiceTypeLabel(pkg.service_type)}) <br/>
                      <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Face: ₹{pkg.face_value_rupees} | Cost: {pkg.point_cost} {plural(pkg.point_cost, 'pt', 'pts')}</span>
                    </div>
                    <span className={`badge ${pkg.is_active ? 'badge-success' : 'badge-inactive'}`}>{pkg.is_active ? 'Active' : 'Inactive'}</span>
                  </div>
                ))}
              </div>
            </div>
            </PanelErrorBoundary>
          </div>
        </div>
        </ModalLayer>
      )}

      {/* Redemption Detail Modal Overlay */}
      {selectedRedemptionDetail && (
        <ModalLayer>
        <div className="modal-overlay">
          <div className="modal-content glass-card" style={{ maxWidth: '500px' }}>
            <PanelErrorBoundary t={t}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.1rem', margin: 0 }}>Redemption Approval Details</h3>
              <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem' }} onClick={() => setSelectedRedemptionDetail(null)}><X size={14} /></button>
            </div>

            <div style={{ fontSize: '0.8rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <div><strong>Approval ID:</strong> <span style={{ fontFamily: 'monospace' }}>{selectedRedemptionDetail.id}</span></div>
              <div><strong>Status:</strong> <span className="badge badge-primary">{selectedRedemptionDetail.status}</span></div>
              <div><strong>Customer:</strong> {selectedRedemptionDetail.customer_name} ({selectedRedemptionDetail.customer_phone})</div>
              <div><strong>Partner:</strong> {selectedRedemptionDetail.partner_name}</div>
              <div><strong>Package:</strong> {selectedRedemptionDetail.package_name}</div>
              <div><strong>Face Value:</strong> ₹{selectedRedemptionDetail.face_value_rupees}</div>
              <div><strong>Points Deducted:</strong> {selectedRedemptionDetail.points_deducted}</div>
              <div><strong>Ledger ID:</strong> <span style={{ fontFamily: 'monospace' }}>{selectedRedemptionDetail.ledger_id}</span></div>
              {selectedRedemptionDetail.refund_ledger_id && <div><strong>Refund Ledger ID:</strong> <span style={{ fontFamily: 'monospace' }}>{selectedRedemptionDetail.refund_ledger_id}</span></div>}
              {selectedRedemptionDetail.approved_at && <div><strong>Approved At:</strong> {new Date(selectedRedemptionDetail.approved_at).toLocaleString()}</div>}
              {selectedRedemptionDetail.fulfilled_at && <div><strong>Fulfilled At:</strong> {new Date(selectedRedemptionDetail.fulfilled_at).toLocaleString()}</div>}
              {selectedRedemptionDetail.rejected_at && <div><strong>Rejected At:</strong> {new Date(selectedRedemptionDetail.rejected_at).toLocaleString()}</div>}
              {selectedRedemptionDetail.admin_notes && <div><strong>Admin Notes:</strong> {selectedRedemptionDetail.admin_notes}</div>}
              {selectedRedemptionDetail.partner_notes && <div><strong>Partner Notes:</strong> {selectedRedemptionDetail.partner_notes}</div>}
              {selectedRedemptionDetail.rejected_reason && <div><strong>Rejected Reason:</strong> {selectedRedemptionDetail.rejected_reason}</div>}
              {selectedRedemptionDetail.disputed_reason && <div><strong>Disputed Reason:</strong> {selectedRedemptionDetail.disputed_reason}</div>}
            </div>
            </PanelErrorBoundary>
          </div>
        </div>
        </ModalLayer>
      )}

      {/* Developer Settings Toggle Switcher Footer */}
      {devToolsEnabled && (
        <footer className="dev-toggle-container">
          <label className="dev-toggle-label" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', userSelect: 'none' }}>
            <input 
              type="checkbox" 
              checked={showDevSettings} 
              onChange={e => setShowDevSettings(e.target.checked)} 
              style={{ cursor: 'pointer' }}
            />
            <span style={{ fontSize: '0.75rem', fontWeight: '500', color: 'var(--text-muted)' }}>
              Show Developer Options (Live Gateway Log Stream & DB Row Inspector)
            </span>
          </label>
        </footer>
      )}

      {/* Bill History Modal */}
      {showBillHistoryModal && (
        <ModalLayer>
        <div className="modal-overlay">
          <div className="modal-content glass-card" style={{ maxWidth: '550px', maxHeight: `calc(80vh / var(--ui-scale))`, overflowY: 'auto' }}>
            <PanelErrorBoundary t={t}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.1rem', margin: 0 }}>Bill Photo History: {billHistoryProduct?.name}</h3>
              <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem' }} onClick={() => setShowBillHistoryModal(false)}><X size={14} /></button>
            </div>
            <div className="table-scroll">
<table className="admin-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Selling Price</th>
                  <th>Cost Price</th>
                  <th>Status</th>
                  <th>Preview</th>
                </tr>
              </thead>
              <tbody>
                {billHistoryData.map(b => (
                  <tr key={b.id}>
                    <td style={{ fontSize: '0.75rem' }}>{formatBillDate(b.uploaded_at || b.created_at)}</td>
                    <td>{formatBillPrice(b.selling_price_at_upload ?? b.declared_price)}</td>
                    <td>{formatBillPrice(b.cost_price_at_upload ?? b.declared_cost_price)}</td>
                    <td>
                      <span className={`badge ${b.bill_status === 'REJECTED' ? 'badge-danger' : b.bill_status === 'VERIFIED' ? 'badge-success' : 'badge-warning'}`}>
                        {b.bill_status || 'PENDING'}
                      </span>
                    </td>
                    <td>
                      {(b.public_url || b.r2_key) && (
                        <img 
                          src={resolveImageUrl(b.public_url || (b.r2_key ? `/api/bills/${b.r2_key}` : null))} 
                          alt="Bill" 
                          style={{ width: '40px', height: '40px', objectFit: 'cover', borderRadius: '4px', cursor: 'pointer' }}
                          onClick={() => setViewingBillModal(b)}
                        />
                      )}
                    </td>
                  </tr>
                ))}
                {billHistoryData.length === 0 && (
                  <tr><td colSpan="5" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No bill history found.</td></tr>
                )}
              </tbody>
            </table>
</div>
            </PanelErrorBoundary>
          </div>
        </div>
        </ModalLayer>
      )}
      {/* Viewing Bill Image Modal */}
      {viewingBillModal && (
        <ModalLayer>
        <div className="modal-overlay" onClick={() => setViewingBillModal(null)}>
          <div className="modal-content glass-card" style={{ maxWidth: '600px', textAlign: 'center' }} onClick={e => e.stopPropagation()}>
            <PanelErrorBoundary t={t}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1rem', margin: 0 }}>Bill Photo Inspection</h3>
              <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem' }} onClick={() => setViewingBillModal(null)}><X size={14} /></button>
            </div>
            {(viewingBillModal.public_url || viewingBillModal.r2_key) ? (
              <img src={resolveImageUrl(viewingBillModal.public_url || (viewingBillModal.r2_key ? `/api/bills/${viewingBillModal.r2_key}` : null))} alt="Full Bill Photo" style={{ maxWidth: '100%', maxHeight: '400px', borderRadius: '8px' }} />
            ) : (
              <p style={{ color: 'var(--text-muted)' }}>No public preview URL available.</p>
            )}
            <div style={{ marginTop: '1rem', fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'left' }}>
              <p>Uploaded: {formatBillDate(viewingBillModal.uploaded_at || viewingBillModal.created_at)}</p>
              <p>Selling Price: {formatBillPrice(viewingBillModal.selling_price_at_upload ?? viewingBillModal.declared_price)} | Cost: {formatBillPrice(viewingBillModal.cost_price_at_upload ?? viewingBillModal.declared_cost_price)}</p>
            </div>
            </PanelErrorBoundary>
          </div>
        </div>
        </ModalLayer>
      )}

      {/* Reject Bill Modal */}
      {showRejectBillModal && rejectingBill && (
        <ModalLayer>
        <div className="modal-overlay">
          <div className="modal-content glass-card" style={{ maxWidth: '400px' }}>
            <PanelErrorBoundary t={t}>
            <h3>Reject Bill Photo</h3>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Product: {rejectingBill.product_name || rejectingBill.product_id}</p>
            <div className="input-group" style={{ margin: '1rem 0' }}>
              <label className="input-label">Reason for Rejection (min 5 chars) <span style={{ color: 'var(--danger-text)' }}>*</span></label>
              <textarea 
                className="text-input" 
                style={{ height: '80px', fontSize: '0.8rem' }}
                placeholder="e.g., Unclear receipt, wrong product, fake bill..."
                value={rejectReasonText} 
                onChange={e => setRejectReasonText(e.target.value)} 
              />
              <small style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>{rejectReasonText.length}/5 chars min</small>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
              <button className="btn btn-secondary" onClick={() => setShowRejectBillModal(false)}>Cancel</button>
              <button className="btn btn-danger" onClick={handleRejectBill}>Reject Bill Photo</button>
            </div>
            </PanelErrorBoundary>
          </div>
        </div>
        </ModalLayer>
      )}

      {/* Stockist Detail Modal Overlay */}
      {showStockistDetailModal && selectedStockistDetail && (() => {
        const phone = selectedStockistDetail.user_phone
          || selectedStockistDetail.user?.phone
          || selectedStockistDetail.phone
          || selectedStockistDetail.stockist?.phone
          || '-';
        const ownerName = selectedStockistDetail.user_name
          || selectedStockistDetail.user?.name
          || '';
        const rate = selectedStockistDetail.stockist?.commission_rate
          ?? selectedStockistDetail.commission_rate
          ?? null;
        const regId = selectedStockistDetail.region_id || selectedStockistDetail.stockist?.region_id;
        const regName = (regions.find(r => r.id === regId) || adminRegionsList.find(r => r.id === regId) || {}).name || regId || '-';
        const vendorId = selectedStockistDetail.vendor_id || selectedStockistDetail.stockist?.vendor_id;
        const vendorName = vendors.find(v => v.id === vendorId)?.name || vendorId || 'N/A';
        const radius = selectedStockistDetail.delivery_radius_km ?? selectedStockistDetail.stockist?.delivery_radius_km ?? 3.0;
        const minOrder = selectedStockistDetail.min_order_value ?? selectedStockistDetail.stockist?.min_order_value ?? 0;
        const productCount = selectedStockistDetail.product_count ?? selectedStockistDetail.inventory?.length ?? selectedStockistDetail.products?.length ?? 0;
        const gmv = selectedStockistDetail.gmv_30d ?? (selectedStockistDetail.orders?.filter(o => o.status === 'DELIVERED').reduce((sum, o) => sum + (parseFloat(o.total) || parseFloat(o.subtotal) || 0), 0)) ?? 0;
        const pendingOrders = selectedStockistDetail.pending_orders_count ?? (selectedStockistDetail.orders?.filter(o => !['DELIVERED', 'CANCELLED'].includes(o.status)).length) ?? 0;
        const kycDate = selectedStockistDetail.created_at || selectedStockistDetail.stockist?.created_at || selectedStockistDetail.user?.created_at;
        const kycStatus = selectedStockistDetail.kyc_status || selectedStockistDetail.stockist?.kyc_status || 'PENDING';
        const isActive = selectedStockistDetail.is_active ?? selectedStockistDetail.stockist?.is_active ?? (kycStatus === 'APPROVED');
        const shopName = selectedStockistDetail.name || selectedStockistDetail.stockist?.name || '-';

        const userId = selectedStockistDetail.user_id
          || selectedStockistDetail.user?.id
          || selectedStockistDetail.stockist?.user_id;
        const kycRaw = selectedStockistDetail.user?.kyc_details
          || selectedStockistDetail.kyc_details
          || {};
        const kyc = typeof kycRaw === 'string'
          ? (() => { try { return JSON.parse(kycRaw); } catch { return {}; } })()
          : kycRaw;
        const idType = kyc.id_type || '-';
        const idNumber = kyc.id_number || '';
        const docUrl = kyc.document_photo_url || '';

        return (
          <ModalLayer>
          <div className="modal-overlay">
            <div className="modal-content glass-card" style={{ maxWidth: '550px', maxHeight: `calc(80vh / var(--ui-scale))`, overflowY: 'auto' }}>
              <PanelErrorBoundary t={t}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h3 style={{ fontSize: '1.2rem', margin: 0 }}>Stockist Details: {shopName}</h3>
                <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem' }} onClick={() => { setShowStockistDetailModal(false); setRevealedIds({}); }}><X size={14} /></button>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem', fontSize: '0.8rem', marginBottom: '1rem' }}>
                <div><strong>Shop Name:</strong> {shopName}</div>
                <div>
                  <strong>Phone / Owner:</strong>{' '}
                  {phone !== '-' ? (
                    <a href={`tel:${phone}`} style={{ color: 'var(--primary)', textDecoration: 'underline' }}>
                      {phone}
                    </a>
                  ) : (
                    '-'
                  )}
                  {ownerName && ownerName !== shopName ? ` (${ownerName})` : ''}
                </div>
                <div><strong>Region:</strong> {regName}</div>
                <div><strong>{t('Wholesaler','थोक विक्रेता','পাইকারি বিক্রেতা')}:</strong> {vendorName}</div>
                <div><strong>Commission Rate:</strong> {rate != null ? `${rate}%` : '-'}</div>
                <div><strong>Delivery Radius:</strong> {radius} km</div>
                <div><strong>Min Order Value:</strong> ₹{minOrder}</div>
                <div><strong>Product Count:</strong> {productCount} SKUs</div>
                <div><strong>30-Day GMV:</strong> ₹{(parseFloat(gmv) || 0).toFixed(2)}</div>
                <div><strong>Pending Orders:</strong> {pendingOrders}</div>
                <div><strong>KYC Date:</strong> {kycDate ? new Date(kycDate).toLocaleDateString() : 'N/A'}</div>
                <div><strong>Status:</strong> {renderKycStatusBadge(kycStatus, isActive)}</div>
                <div><strong>{t('ID Type', 'आईडी प्रकार', 'আইডি প্রকার')}:</strong> {idType}</div>
                <div>
                  <strong>{t('ID Number', 'आईडी नंबर', 'আইডি নম্বর')}:</strong>{' '}
                  {idNumber ? (
                    <>
                      {revealedIds[userId] ? formatAadhaar(revealedIds[userId]) : maskAadhaar(idNumber)}
                      <button
                        className="btn btn-secondary btn-sm"
                        style={{ padding: '0.15rem 0.4rem', fontSize: '0.7rem', marginLeft: '0.4rem' }}
                        onClick={() => revealedIds[userId] ? handleHideUnmaskedId(userId) : handleShowUnmaskedId(userId)}
                      >
                        {revealedIds[userId] ? t('Hide', 'छिपाएँ', 'লুকান') : t('Show', 'दिखाएँ', 'দেখান')}
                      </button>
                    </>
                  ) : '-'}
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <button
                    className="btn btn-secondary btn-sm"
                    disabled={!docUrl}
                    onClick={() => handleViewDocument(selectedStockistDetail.user || { id: userId, ...kyc })}
                  >
                    {docUrl ? t('View Document', 'दस्तावेज़ देखें', 'নথি দেখুন') : t('No document', 'कोई दस्तावेज़ नहीं', 'কোনো নথি নেই')}
                  </button>
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
                <button className="btn btn-secondary" onClick={() => { setShowStockistDetailModal(false); setRevealedIds({}); }}>Close</button>
              </div>
              </PanelErrorBoundary>
            </div>
          </div>
          </ModalLayer>
        );
      })()}

      {/* Self-Service Phone Change Modal Overlay */}
      {showSelfServicePhoneModal && (
        <ModalLayer>
        <div className="modal-overlay">
          <div className="modal-content glass-card" style={{ maxWidth: '400px' }}>
            <PanelErrorBoundary t={t}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.1rem', margin: 0 }}>Change Phone Number</h3>
              <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem' }} onClick={() => setShowSelfServicePhoneModal(false)}><X size={14} /></button>
            </div>

            {!selfServiceOtpSent ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                <div className="input-group">
                  <label className="input-label">Current Phone</label>
                  <input type="text" className="text-input" disabled readOnly value={currentUser?.phone || ''} style={{ opacity: 0.7 }} />
                </div>
                <div className="input-group">
                  <label className="input-label">New 10-Digit Phone Number</label>
                  <PhoneInput
                    className="text-input" placeholder="Enter new phone number" value={selfServiceNewPhone} onChange={e => setSelfServiceNewPhone(e.target.value)}
                  />
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
                  <button className="btn btn-secondary" onClick={() => setShowSelfServicePhoneModal(false)}>Cancel</button>
                  <button
                    className="btn btn-primary"
                    disabled={selfServiceLoading || !selfServiceNewPhone}
                    onClick={async () => {
                      if (!selfServiceNewPhone || selfServiceNewPhone.length !== 10 || !/^[6-9]\d{9}$/.test(selfServiceNewPhone)) {
                        showToast(t('Enter a valid 10-digit mobile number', 'मान्य 10-अंकीय मोबाइल नंबर दर्ज करें', 'সঠিক ১০ অঙ্কের মোবাইল নম্বর লিখুন'), 'error');
                        return;
                      }
                      setSelfServiceLoading(true);
                      try {
                        const res = await fetch(`${API_BASE}/customer/phone-change/request`, {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ user_id: currentUser.id, new_phone: selfServiceNewPhone })
                        });
                        const data = await res.json().catch(() => ({}));
                        if (res.ok) {
                          setSelfServiceOtpSent(true);
                          showToast(demoOtpMode ? 'OTP sent to new phone number (Mock OTP: 123456)' : 'OTP sent to both phone numbers', 'info');
                        } else {
                          showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
                        }
                      } catch (err) {
                        showToast('Network error sending OTP', 'error');
                      } finally {
                        setSelfServiceLoading(false);
                      }
                    }}
                  >
                    Send Verification Code
                  </button>
                </div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                <div style={{ background: 'var(--primary-glow)', padding: '0.6rem 0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)', fontSize: '0.8rem', textAlign: 'center', color: 'var(--text-main)' }}>
                  {t('OTP sent to', 'OTP भेजा गया', 'OTP পাঠানো হয়েছে')} <strong>{currentUser?.phone}</strong> {t('and', 'और', 'এবং')} <strong>{selfServiceNewPhone}</strong>
                  {demoOtpMode && <span> · {t('Demo code', 'डेमो कोड', 'ডেমো কোড')}: <strong>123456</strong></span>}
                </div>
                <div className="input-group">
                  <label className="input-label">Verification Code (Current Phone OTP)</label>
                  <OtpInput
                    length={6}
                    className="text-input otp-input"
                    placeholder={t('Enter 6-digit OTP', '6-अंकीय OTP दर्ज करें', '৬ অঙ্কের OTP লিখুন')}
                    value={selfServiceOtp}
                    onChange={e => setSelfServiceOtp(e.target.value)}
                  />
                </div>
                <div className="input-group">
                  <label className="input-label">Verification Code (New Phone OTP)</label>
                  <OtpInput
                    length={6}
                    className="text-input otp-input"
                    placeholder={t('Enter 6-digit OTP', '6-अंकीय OTP दर्ज करें', '৬ অঙ্কের OTP লিখুন')}
                    value={selfServiceNewOtp}
                    onChange={e => setSelfServiceNewOtp(e.target.value)}
                  />
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
                  <button className="btn btn-secondary" onClick={() => setSelfServiceOtpSent(false)}>Back</button>
                  <button
                    className="btn btn-accent"
                    disabled={selfServiceLoading || !selfServiceOtp || !selfServiceNewOtp}
                    onClick={async () => {
                      if (!selfServiceOtp || selfServiceOtp.length !== 6 || !/^\d{6}$/.test(selfServiceOtp) || !selfServiceNewOtp || selfServiceNewOtp.length !== 6 || !/^\d{6}$/.test(selfServiceNewOtp)) {
                        showToast(t('Enter a valid 6-digit OTP', 'मान्य 6-अंकीय ओटीपी दर्ज करें', 'সঠিক ৬ অঙ্কের ওটিপি লিখুন'), 'error');
                        return;
                      }
                      setSelfServiceLoading(true);
                      try {
                        const res = await fetch(`${API_BASE}/customer/phone-change/verify`, {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ user_id: currentUser.id, new_phone: selfServiceNewPhone, current_otp: selfServiceOtp, new_otp: selfServiceNewOtp })
                        });
                        const data = await res.json().catch(() => ({}));
                        if (res.ok) {
                          currentUser.phone = selfServiceNewPhone;
                          showToast('Phone number updated successfully!', 'success');
                          setShowSelfServicePhoneModal(false);
                        } else {
                          showToast(data.message || data.error || `Request failed (${typeof res !== 'undefined' ? res.status : 500})`, 'error');
                        }
                      } catch (err) {
                        showToast('Network error verifying code', 'error');
                      } finally {
                        setSelfServiceLoading(false);
                      }
                    }}
                  >
                    Verify & Save
                  </button>
                </div>
              </div>
            )}
            </PanelErrorBoundary>
          </div>
        </div>
        </ModalLayer>
      )}

      {/* Cookie Consent Banner (Part 2 Item 9) */}
      {!cookieConsent && (
        <div ref={cookieBannerRef} className="cookie-banner" role="region" aria-label={t('Cookie Consent', 'कुकी सहमति', 'কুকি সম্মতি')}>
          <p className="cookie-banner-text">
            {t(
              'We use cookies to improve your experience on our platform.',
              'हम अपने प्लेटफ़ॉर्म पर आपके अनुभव को बेहतर बनाने के लिए कुकीज़ का उपयोग करते हैं।',
              'আমাদের প্ল্যাটফর্মে আপনার অভিজ্ঞতা উন্নত করতে আমরা কুকিজ ব্যবহার করি।'
            )}
            {' '}
            <button style={{ background: 'none', border: 'none', color: 'inherit', textDecoration: 'underline', cursor: 'pointer', padding: 0 }} onClick={() => setShowCookiesPolicyModal(true)}>
              {t('Cookies Policy', 'कुकीज़ नीति', 'কুকিজ নীতি')}
            </button>
          </p>
          <div className="cookie-banner-actions">
            <button className="cookie-btn-accept" onClick={() => { localStorage.setItem('beniffy_cookie_consent', 'accepted'); setCookieConsent('accepted'); }}>
              {t('Accept', 'स्वीकार करें', 'গ্রহণ করুন')}
            </button>
            <button className="cookie-btn-decline" onClick={() => { localStorage.setItem('beniffy_cookie_consent', 'declined'); setCookieConsent('declined'); }}>
              {t('Decline', 'अस्वीकार करें', 'প্রত্যাখ্যান করুন')}
            </button>
          </div>
        </div>
      )}

      {/* Footer with Business Details (Part 2 Items 17, 18) */}
      <footer style={{ background: 'var(--bg-surface)', borderTop: '1px solid var(--border-color)', padding: '1.5rem 1rem', marginTop: '2rem', textAlign: 'center', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '0.75rem', alignItems: 'center' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
            <BeniffyWordmark size={22} />
            <p style={{ margin: 0 }}>Shop local. Pay less for everything else.</p>
          </div>
          {/* TODO(owner): registered company name, CIN, address, phone required before public launch. */}
          {supportEmail && <p style={{ margin: 0 }}>Email: {supportEmail}</p>}
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center', marginTop: '0.5rem' }}>
            <button style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer' }} onClick={() => setShowPrivacyPolicyModal(true)}>
              {t('Privacy Policy', 'गोपनीयता नीति', 'গোপনীয়তা নীতি')}
            </button>
            <button style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer' }} onClick={() => setShowTermsModal(true)}>
              {t('Terms & Conditions', 'नियम एवं शर्तें', 'শর্তাবলী')}
            </button>
            <button style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer' }} onClick={() => setShowRefundPolicyModal(true)}>
              {t('Refund Policy', 'रिफंड नीति', 'রিফান্ড নীতি')}
            </button>
            <button style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer' }} onClick={() => setShowCookiesPolicyModal(true)}>
              {t('Cookies Policy', 'कुकीज़ नीति', 'কুকিজ নীতি')}
            </button>
          </div>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
            {t(
              'Your data is encrypted. Points redeemable for WiFi and broadband services.',
              'आपका डेटा एन्क्रिप्टेड है। पॉइंट्स वाई-फ़ाई और ब्रॉडबैंड सेवाओं के लिए रिडीम किए जा सकते हैं।',
              'আপনার ডেটা এনক্রিপ্ট করা আছে। পয়েন্টগুলি ওয়াই-ফাই এবং ব্রডব্যান্ড পরিষেবার জন্য রিডিম করা যাবে।'
            )}
          </p>
        </div>
      </footer>

      {/* Privacy Policy Modal (Part 2 Item 6) */}
      {showPrivacyPolicyModal && (
        <ModalLayer>
        <div className="modal-overlay" role="dialog" aria-labelledby="privacy-modal-title" onClick={() => setShowPrivacyPolicyModal(false)}>
          <div className="modal-content" style={{ maxWidth: '650px', maxHeight: `calc(80vh / var(--ui-scale))`, overflowY: 'auto' }} onClick={e => e.stopPropagation()}>
            <PanelErrorBoundary t={t}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 id="privacy-modal-title">{t('Privacy Policy', 'गोपनीयता नीति', 'গোপনীয়তা নীতি')}</h3>
              <button
                type="button"
                aria-label="Close"
                style={{
                  width: '32px',
                  height: '32px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: 'transparent',
                  border: 'none',
                  borderRadius: '4px',
                  color: 'var(--text-muted)',
                  cursor: 'pointer',
                  padding: 0,
                  flexShrink: 0
                }}
                onClick={() => setShowPrivacyPolicyModal(false)}
              >
                <X size={16} />
              </button>
            </div>
            <div style={{ fontSize: '0.9rem', lineHeight: 1.6, color: 'var(--text-main)' }}>
              {lang !== 'en' && (
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontStyle: 'italic', marginBottom: '0.75rem' }}>
                  {t(
                    'In case of any difference, the English version of this policy applies.',
                    'किसी भी अंतर की स्थिति में, इस नीति का अंग्रेजी संस्करण लागू होता है।',
                    'কোনো পার্থক্যের ক্ষেত্রে, এই নীতির ইংরেজি সংস্করণ প্রযোজ্য হবে।'
                  )}
                </p>
              )}
              <p><strong>{t('Data Collected:', 'एकत्रित डेटा:', 'সংগৃহীত ডেটা:')}</strong> {t('Phone number, name, delivery address, order history, points ledger.', 'फ़ोन नंबर, नाम, डिलीवरी पता, ऑर्डर इतिहास, पॉइंट्स लेज़र।', 'ফোন নম্বর, নাম, ডেলিভারি ঠিকানা, অর্ডারের ইতিহাস, পয়েন্টস লেজার।')}</p>
              <p><strong>{t('Usage:', 'उपयोग:', 'ব্যবহার:')}</strong> {t('Order processing, telecom service activation, customer support, platform analytics.', 'ऑर्डर प्रोसेसिंग, टेलीकॉम सेवा सक्रियण, ग्राहक सहायता, प्लेटफ़ॉर्म एनालिटिक्स।', 'অর্ডার প্রক্রিয়াকরণ, টেলিকম পরিষেবা সক্রিয়করণ, গ্রাহক সহায়তা, প্ল্যাটফর্ম বিশ্লেষণ।')}</p>
              <p><strong>{t('Data Retention:', 'डेटा प्रतिधारण:', 'ডেটা সংরক্ষণ:')}</strong> {t('Orders retained for 7 years for GST & tax compliance. Points stored until redemption.', 'GST और कर अनुपालन के लिए ऑर्डर 7 वर्षों तक सुरक्षित रखे जाते हैं। पॉइंट्स रिडेम्पशन तक संग्रहीत रहते हैं।', 'GST এবং কর সম্মতির জন্য অর্ডার ৭ বছর ধরে সংরক্ষণ করা হয়। পয়েন্টগুলি রিডেম্পশন পর্যন্ত সংরক্ষিত থাকে।')}</p>
              <p><strong>{t('User Rights:', 'उपयोगकर्ता अधिकार:', 'ব্যবহারকারীর অধিকার:')}</strong> {t('Right to access, correct, and request deletion of personal data via privacy@beniffy.com.', 'privacy@beniffy.com के माध्यम से व्यक्तिगत डेटा तक पहुँचने, उसे सुधारने और हटाने का अनुरोध करने का अधिकार।', 'privacy@beniffy.com-এর মাধ্যমে ব্যক্তিগত ডেটা অ্যাক্সেস, সংশোধন এবং মুছে ফেলার অনুরোধ করার অধিকার।')}</p>
            </div>
            <div style={{ textAlign: 'right', marginTop: '1.5rem' }}>
              <button className="btn btn-primary" onClick={() => setShowPrivacyPolicyModal(false)}>Close</button>
            </div>
            </PanelErrorBoundary>
          </div>
        </div>
        </ModalLayer>
      )}

      {/* Terms & Conditions Modal (Part 2 Item 7) */}
      {showTermsModal && (
        <ModalLayer>
        <div className="modal-overlay" role="dialog" aria-labelledby="terms-modal-title" onClick={() => setShowTermsModal(false)}>
          <div className="modal-content" style={{ maxWidth: '650px', maxHeight: `calc(80vh / var(--ui-scale))`, overflowY: 'auto' }} onClick={e => e.stopPropagation()}>
            <PanelErrorBoundary t={t}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 id="terms-modal-title">{t('Terms & Conditions', 'नियम एवं शर्तें', 'শর্তাবলী')}</h3>
              <button
                type="button"
                aria-label="Close"
                style={{
                  width: '32px',
                  height: '32px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: 'transparent',
                  border: 'none',
                  borderRadius: '4px',
                  color: 'var(--text-muted)',
                  cursor: 'pointer',
                  padding: 0,
                  flexShrink: 0
                }}
                onClick={() => setShowTermsModal(false)}
              >
                <X size={16} />
              </button>
            </div>
            <div style={{ fontSize: '0.9rem', lineHeight: 1.6, color: 'var(--text-main)' }}>
              {lang !== 'en' && (
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontStyle: 'italic', marginBottom: '0.75rem' }}>
                  {t(
                    'In case of any difference, the English version of this policy applies.',
                    'किसी भी अंतर की स्थिति में, इस नीति का अंग्रेजी संस्करण लागू होता है।',
                    'কোনো পার্থক্যের ক্ষেত্রে, এই নীতির ইংরেজি সংস্করণ প্রযোজ্য হবে।'
                  )}
                </p>
              )}
              <p><strong>{t('Eligibility:', 'पात्रता:', 'যোগ্যতা:')}</strong> {t('18+ years, resident of India.', '18+ वर्ष, भारत के निवासी।', '১৮+ বছর, ভারতের বাসিন্দা।')}</p>
              <p><strong>{t('User Responsibilities:', 'उपयोगकर्ता की जिम्मेदारियाँ:', 'ব্যবহারকারীর দায়িত্ব:')}</strong> {t('Provide accurate profile info, maintain account security, no fraudulent activities.', 'सटीक प्रोफ़ाइल जानकारी प्रदान करें, खाता सुरक्षा बनाए रखें, कोई धोखाधड़ी गतिविधि न करें।', 'সঠিক প্রোফাইল তথ্য প্রদান করুন, অ্যাকাউন্টের নিরাপত্তা বজায় রাখুন, কোনো প্রতারণামূলক কার্যকলাপ করবেন না।')}</p>
              <p><strong>{t('Points & Loyalty:', 'पॉइंट्स और लॉयल्टी:', 'পয়েন্টস ও লয়্যালটি:')}</strong> {t('Points earned only on DELIVERED orders. Non-transferable, non-cashable, redeemable only against platform ISP services.', 'पॉइंट्स केवल डिलीवर किए गए ऑर्डर पर अर्जित होते हैं। अहस्तांतरणीय, गैर-नकदीकरणीय, केवल प्लेटफ़ॉर्म इंटरनेट सेवाओं के विरुद्ध रिडीम करने योग्य।', 'পয়েন্ট কেবল ডেলিভারি হওয়া অর্ডারে অর্জিত হয়। অ-হস্তান্তরযোগ্য, নগদযোগ্য নয়, কেবল প্ল্যাটফর্ম ইন্টারনেট পরিষেবার বিপরীতে রিডিমযোগ্য।')}</p>
            </div>
            <div style={{ textAlign: 'right', marginTop: '1.5rem' }}>
              <button className="btn btn-primary" onClick={() => setShowTermsModal(false)}>Close</button>
            </div>
            </PanelErrorBoundary>
          </div>
        </div>
        </ModalLayer>
      )}

      {/* Refund Policy Modal (Part 2 Item 8) */}
      {showRefundPolicyModal && (
        <ModalLayer>
        <div className="modal-overlay" role="dialog" aria-labelledby="refund-modal-title" onClick={() => setShowRefundPolicyModal(false)}>
          <div className="modal-content" style={{ maxWidth: '650px', maxHeight: `calc(80vh / var(--ui-scale))`, overflowY: 'auto' }} onClick={e => e.stopPropagation()}>
            <PanelErrorBoundary t={t}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 id="refund-modal-title">{t('Refund Policy', 'रिफंड नीति', 'রিফান্ড নীতি')}</h3>
              <button
                type="button"
                aria-label="Close"
                style={{
                  width: '32px',
                  height: '32px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: 'transparent',
                  border: 'none',
                  borderRadius: '4px',
                  color: 'var(--text-muted)',
                  cursor: 'pointer',
                  padding: 0,
                  flexShrink: 0
                }}
                onClick={() => setShowRefundPolicyModal(false)}
              >
                <X size={16} />
              </button>
            </div>
            <div style={{ fontSize: '0.9rem', lineHeight: 1.6, color: 'var(--text-main)' }}>
              {lang !== 'en' && (
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontStyle: 'italic', marginBottom: '0.75rem' }}>
                  {t(
                    'In case of any difference, the English version of this policy applies.',
                    'किसी भी अंतर की स्थिति में, इस नीति का अंग्रेजी संस्करण लागू होता है।',
                    'কোনো পার্থক্যের ক্ষেত্রে, এই নীতির ইংরেজি সংস্করণ প্রযোজ্য হবে।'
                  )}
                </p>
              )}
              <p><strong>{t('Cancellation Window:', 'रद्दीकरण समय-सीमा:', 'বাতিল করার সময়সীমা:')}</strong> {t('Orders can be cancelled within 1 minute of placement for a refund (minus platform commission fee).', 'ऑर्डर देने के 1 मिनट के भीतर रद्द किए जा सकते हैं, जिसमें से प्लेटफ़ॉर्म कमीशन शुल्क काटा जाएगा।', 'অর্ডার করার ১ মিনিটের মধ্যে বাতিল করা যেতে পারে (প্ল্যাটফর্ম কমিশন ফি কেটে নেওয়া হবে)।')}</p>
              <p><strong>{t('No-show / Delivery Issues:', 'नो-शो / डिलीवरी समस्याएँ:', 'নো-শো / ডেলিভারি সমস্যা:')}</strong> {t('If stockist or delivery fails, refund processed within 24 hours to original payment method.', 'यदि स्टॉकिस्ट या डिलीवरी विफल होती है, तो मूल भुगतान विधि में 24 घंटे के भीतर रिफंड संसाधित किया जाता है।', 'যদি স্টকিস্ট বা ডেলিভারি ব্যর্থ হয়, তবে মূল পেমেন্ট পদ্ধতিতে ২৪ ঘণ্টার মধ্যে রিফান্ড প্রক্রিয়া করা হয়।')}</p>
              <p>
                <strong>{t('Support Contact:', 'सहायता संपर्क:', 'সহায়তা যোগাযোগ:')}</strong>{' '}
                {supportEmail
                  ? t(`Email ${supportEmail} for refund assistance.`, `रिफंड सहायता के लिए ${supportEmail} पर ईमेल करें।`, `রিফান্ড সহায়তার জন্য ${supportEmail}-এ ইমেল করুন।`)
                  : (supportPhone
                    ? t(`Call ${supportPhone} for refund assistance.`, `रिफंड सहायता के लिए ${supportPhone} पर कॉल करें।`, `রিফান্ড সহায়তার জন্য ${supportPhone}-এ কল করুন।`)
                    : t('Support details coming soon', 'सहायता विवरण जल्द ही उपलब्ध होंगे', 'সহায়তার বিশদ শীঘ্রই আসছে'))}
              </p>
            </div>
            <div style={{ textAlign: 'right', marginTop: '1.5rem' }}>
              <button className="btn btn-primary" onClick={() => setShowRefundPolicyModal(false)}>Close</button>
            </div>
            </PanelErrorBoundary>
          </div>
        </div>
        </ModalLayer>
      )}

      {/* Cookies Policy Modal (Part 2 Item 9) */}
      {showCookiesPolicyModal && (
        <ModalLayer>
        <div className="modal-overlay" role="dialog" aria-labelledby="cookies-modal-title" onClick={() => setShowCookiesPolicyModal(false)}>
          <div className="modal-content" style={{ maxWidth: '650px', maxHeight: `calc(80vh / var(--ui-scale))`, overflowY: 'auto' }} onClick={e => e.stopPropagation()}>
            <PanelErrorBoundary t={t}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 id="cookies-modal-title">{t('Cookies Policy', 'कुकीज़ नीति', 'কুকিজ নীতি')}</h3>
              <button
                type="button"
                aria-label="Close"
                style={{
                  width: '32px',
                  height: '32px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: 'transparent',
                  border: 'none',
                  borderRadius: '4px',
                  color: 'var(--text-muted)',
                  cursor: 'pointer',
                  padding: 0,
                  flexShrink: 0
                }}
                onClick={() => setShowCookiesPolicyModal(false)}
              >
                <X size={16} />
              </button>
            </div>
            <div style={{ fontSize: '0.9rem', lineHeight: 1.6, color: 'var(--text-main)' }}>
              {lang !== 'en' && (
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontStyle: 'italic', marginBottom: '0.75rem' }}>
                  {t(
                    'In case of any difference, the English version of this policy applies.',
                    'किसी भी अंतर की स्थिति में, इस नीति का अंग्रेजी संस्करण लागू होता है।',
                    'কোনো পার্থক্যের ক্ষেত্রে, এই নীতির ইংরেজি সংস্করণ প্রযোজ্য হবে।'
                  )}
                </p>
              )}
              <p><strong>{t('What Cookies Are Used:', 'कौन सी कुकीज़ उपयोग की जाती हैं:', 'কোন কুকিজ ব্যবহার করা হয়:')}</strong> {t('Session security cookies (httpOnly, Secure), analytics preferences, and regional settings.', 'सत्र सुरक्षा कुकीज़ (httpOnly, Secure), एनालिटिक्स प्राथमिकताएँ, और क्षेत्रीय सेटिंग्स।', 'সেশন নিরাপত্তা কুকিজ (httpOnly, Secure), অ্যানালিটিক্স পছন্দ এবং আঞ্চলিক সেটিংস।')}</p>
              <p><strong>{t('Control:', 'नियंत्रण:', 'নিয়ন্ত্রণ:')}</strong> {t('You can manage or decline non-essential cookies via browser settings or the consent banner.', 'आप ब्राउज़र सेटिंग्स या सहमति बैनर के माध्यम से गैर-आवश्यक कुकीज़ को प्रबंधित या अस्वीकार कर सकते हैं।', 'আপনি ব্রাউজার সেটিংস বা সম্মতি ব্যানারের মাধ্যমে অপ্রয়োজনীয় কুকিজ পরিচালনা বা প্রত্যাখ্যান করতে পারেন।')}</p>
            </div>
            <div style={{ textAlign: 'right', marginTop: '1.5rem' }}>
              <button className="btn btn-primary" onClick={() => setShowCookiesPolicyModal(false)}>Close</button>
            </div>
            </PanelErrorBoundary>
          </div>
        </div>
        </ModalLayer>
      )}

      
      {/* KYC Approve Modal */}
      {showKycApproveModal && kycApproveUser && (
        <ModalLayer>
        <div className="modal-overlay">
          <div className="modal-content glass-card" style={{ maxWidth: '450px' }}>
            <PanelErrorBoundary t={t}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.1rem', margin: 0 }}>Approve {kycApproveUser.name} as Stockist</h3>
              <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem' }} onClick={() => setShowKycApproveModal(false)}>
                <X size={14} />
              </button>
            </div>

            {kycApproveHighFlags.length > 0 && (
              <div style={{ padding: '0.75rem', marginBottom: '1rem', background: 'rgba(255, 68, 68, 0.1)', borderLeft: '4px solid var(--danger-color)', borderRadius: '4px' }}>
                <strong style={{ color: 'var(--danger-color)', display: 'block', marginBottom: '0.5rem' }}>
                  Warning: {kycApproveHighFlags.length} High-Severity {plural(kycApproveHighFlags.length, 'Flag', 'Flags')}
                </strong>
                <ul style={{ margin: 0, paddingLeft: '1.2rem', fontSize: '0.85rem' }}>
                  {kycApproveHighFlags.map(f => (
                    <li key={f.id}>{f.flag_type}: {f.detail}</li>
                  ))}
                </ul>
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <div className="input-group">
                <label className="input-label">Assign Vendor (Region: {regions.find(r => r.id === kycApproveUser.region_id)?.name || kycApproveUser.region_id})</label>
                
                {kycApproveVendors === null ? (
                  <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Loading vendors...</div>
                ) : kycApproveVendors.length === 0 ? (
                  <div style={{ padding: '1rem', background: 'rgba(255, 170, 0, 0.1)', border: '1px solid var(--warning)', borderRadius: '8px' }}>
                    <p style={{ margin: '0 0 0.5rem 0', color: 'var(--warning-text)' }}>No active vendors found in this region.</p>
                    <button className="btn btn-secondary btn-sm" onClick={() => {
                      setShowKycApproveModal(false);
                      handleSetAdminTab('vendors');
                    }}>
                      Go to Wholesalers
                    </button>
                  </div>
                ) : (
                  <select className="text-input"
                    value={kycApproveSelectedVendor} 
                    onChange={e => setKycApproveSelectedVendor(e.target.value)}
                  >
                    {kycApproveVendors.map(v => (
                      <option key={v.id} value={v.id}>
                        {v.name} ({v.stockist_count} stockist{v.stockist_count !== 1 ? 's' : ''})
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
                <button className="btn btn-secondary" onClick={() => setShowKycApproveModal(false)}>
                  Cancel
                </button>
                <button 
                  className="btn btn-primary"
                  disabled={!kycApproveVendors || kycApproveVendors.length === 0 || !kycApproveSelectedVendor}
                  onClick={() => {
                    handleApproveKyc(kycApproveUser.id, kycApproveSelectedVendor);
                    setShowKycApproveModal(false);
                  }}
                >
                  Approve Application
                </button>
              </div>
            </div>
            </PanelErrorBoundary>
          </div>
        </div>
        </ModalLayer>
      )}


      {/* KYC Action Modal (Reject / Blacklist) */}
      {showKycActionModal && (
        <ModalLayer>
        <div className="modal-overlay">
          <div className="modal-content glass-card" style={{ maxWidth: '450px' }}>
            <PanelErrorBoundary t={t}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.1rem', margin: 0 }}>
                {kycActionType === 'BLACKLIST' ? 'Blacklist User' : 'Reject KYC Application'}
              </h3>
              <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem' }} onClick={() => setShowKycActionModal(false)}>
                <X size={14} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <div className="input-group">
                <label className="input-label">Reason *</label>
                <textarea 
                  ref={kycActionReasonRef}
                  className={`text-input ${kycActionError ? 'input-error' : ''}`} 
                  rows={3}
                  placeholder={kycActionType === 'BLACKLIST' ? 'Reason for blacklisting account...' : 'Reason for rejection...'}
                  value={kycActionReason}
                  onChange={e => {
                    setKycActionReason(e.target.value);
                    if (kycActionError) setKycActionError('');
                  }}
                />
                <FieldError error={kycActionError} />
              </div>



              <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
                <button className="btn btn-secondary" onClick={() => setShowKycActionModal(false)}>
                  Cancel
                </button>
                <button 
                  className={kycActionType === 'BLACKLIST' ? 'btn btn-danger' : 'btn btn-primary'}
                  onClick={() => {
                    if (kycActionType === 'BLACKLIST') {
                      handleBlacklistKycUser(kycActionUserId, kycActionReason);
                    } else {
                      handleRejectKyc(kycActionUserId, kycActionReason);
                    }
                  }}
                >
                  {kycActionType === 'BLACKLIST' ? 'Confirm Blacklist' : 'Submit Rejection'}
                </button>
              </div>
            </div>
            </PanelErrorBoundary>
          </div>
        </div>
        </ModalLayer>
      )}

      {/* KYC Document Viewing Modal */}
      {showKycDocumentModal && selectedKycDocument && (
        <ModalLayer>
        <div className="modal-overlay" onClick={() => setShowKycDocumentModal(false)}>
          <div className="modal-content" style={{ maxWidth: '600px', width: '90%' }} onClick={e => e.stopPropagation()}>
            <PanelErrorBoundary t={t}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ margin: 0, fontSize: '1.2rem' }}>
                KYC Document: {selectedKycDocument.userName}
              </h3>
              <button className="btn btn-secondary" style={{ padding: '0.2rem 0.5rem' }} onClick={() => setShowKycDocumentModal(false)}>
                <X size={16} />
              </button>
            </div>
            <div style={{ marginBottom: '1rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              <strong>{selectedKycDocument.idType}:</strong> {selectedKycDocument.idNumber ? formatAadhaar(selectedKycDocument.idNumber) : 'N/A'}
            </div>
            <div style={{ textAlign: 'center', background: 'var(--bg-main)', padding: '1rem', borderRadius: '8px', maxHeight: `calc(60vh / var(--ui-scale))`, overflow: 'auto' }}>
              <img 
                src={selectedKycDocument.url} 
                alt="KYC Document" 
                style={{ maxWidth: '100%', maxHeight: `calc(50vh / var(--ui-scale))`, objectFit: 'contain', display: 'block', margin: '0 auto' }} 
                onError={(e) => {
                  e.target.style.display = 'none';
                  const msg = document.createElement('div');
                  msg.style.color = '#ef4444';
                  msg.style.padding = '2rem';
                  msg.textContent = t('Document could not be loaded', 'दस्तावेज़ लोड नहीं किया जा सका', 'ডকুমেন্ট লোড করা যায়নি');
                  e.target.parentNode.appendChild(msg);
                }}
              />
            </div>
            <div style={{ marginTop: '1rem', textAlign: 'right' }}>
              <button className="btn btn-secondary" onClick={() => setShowKycDocumentModal(false)}>
                Close
              </button>
            </div>
            </PanelErrorBoundary>
          </div>
        </div>
        </ModalLayer>
      )}
      {stockistListModal && (
        <ModalLayer>
          <div className="modal-overlay"
               onClick={() => setStockistListModal(null)}>
            <div className="modal-content" style={{ maxWidth: 420, display: 'flex', flexDirection: 'column' }}
                 onClick={e => e.stopPropagation()}>
            <h4 style={{ margin: '0 0 0.25rem' }}>{t('Stockists for','स्टॉकिस्ट','স্টকিস্ট')} {stockistListModal.vendorName}</h4>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', margin: '0 0 0.75rem' }}>{stockistListModal.stockists.length} {t('assigned','सौंपे गए','নিযুক্ত')}</p>
            <input type="text" className="text-input" placeholder={t('Search stockists','स्टॉकिस्ट खोजें','স্টকিস্ট খুঁজুন')}
                   value={stockistModalSearch} onChange={e => setStockistModalSearch(e.target.value)}
                   style={{ marginBottom: '0.75rem' }} />
            <div style={{ overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
              {stockistListModal.stockists
                .filter(s => (s.shop_name || s.name || '').toLowerCase().includes(stockistModalSearch.toLowerCase()))
                .map(s => (
                  <div key={s.id} style={{ padding: '0.4rem 0.5rem', background: 'var(--surface-overlay)', borderRadius: 6, fontSize: '0.85rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span>{s.shop_name || s.name}</span>
                    {s.is_main && (
                      <span className="badge badge-primary" style={{ fontSize: '0.65rem', padding: '0.1rem 0.35rem', borderRadius: '4px' }}>
                        {t('main', 'मुख्य', 'প্রধান')}
                      </span>
                    )}
                  </div>
                ))}
            </div>
            <button className="btn btn-secondary" style={{ marginTop: '0.75rem' }} onClick={() => setStockistListModal(null)}>{t('Close','बंद करें','বন্ধ করুন')}</button>
          </div>
        </div>
        </ModalLayer>
      )}

      {/* Reject Order Modal */}
      {rejectOrderModal && (
        <ModalLayer>
        <div className="modal-overlay" onClick={() => setRejectOrderModal(null)}>
          <div className="modal-content" style={{ maxWidth: '400px', width: '90%' }} onClick={e => e.stopPropagation()}>
            <PanelErrorBoundary t={t}>
            <h4 style={{ marginTop: 0 }}>{t('Reject this order?', 'इस ऑर्डर को अस्वीकार करें?', 'এই অর্ডার প্রত্যাখ্যান করবেন?')}</h4>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
              {t('The customer will be refunded and any points reversed. This cannot be undone.',
                 'ग्राहक को धनवापसी की जाएगी और अंक वापस ले लिए जाएंगे। इसे पूर्ववत नहीं किया जा सकता।',
                 'গ্রাহককে ফেরত দেওয়া হবে এবং পয়েন্ট ফিরিয়ে নেওয়া হবে। এটি পূর্বাবস্থায় ফেরানো যাবে না।')}
            </p>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setRejectOrderModal(null)}>{t('Keep Order', 'ऑर्डर रखें', 'অর্ডার রাখুন')}</button>
              <button className="btn btn-danger" style={{ flex: 1 }} onClick={async () => { await handleUpdateOrderStatus(rejectOrderModal, 'CANCELLED'); setRejectOrderModal(null); }}>{t('Reject Order', 'ऑर्डर अस्वीकार करें', 'অর্ডার প্রত্যাখ্যান করুন')}</button>
            </div>
            </PanelErrorBoundary>
          </div>
        </div>
        </ModalLayer>
      )}
    </div>
    </ModalLayerContext.Provider>
    </AppContext.Provider>
  );
}



