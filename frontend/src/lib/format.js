export const normalizeFrontendPhone = (val) => {
  if (!val) return '';
  let str = String(val);
  let clean = str.replace(/\D/g, '');
  if (str.trim().startsWith('+91') || str.trim().startsWith('91 ') || (clean.length === 12 && clean.startsWith('91'))) {
    clean = clean.slice(2);
  } else if (clean.length > 10 && clean.startsWith('91')) {
    clean = clean.slice(2);
  }
  return clean.slice(0, 10);
};

export const UI_ORDER_STATUS = { ACCEPTED: 'RECEIVED', PREPARING: 'RECEIVED', READY_FOR_PICKUP: 'READY', OUT_FOR_DELIVERY: 'READY' };
export const toUiOrder = (o) => (o && UI_ORDER_STATUS[o.status] ? { ...o, status: UI_ORDER_STATUS[o.status] } : o);
export const toUiOrders = (list) => (Array.isArray(list) ? list.map(toUiOrder) : list);
export const plural = (n, one, many) => (Number(n) === 1 ? one : many);
