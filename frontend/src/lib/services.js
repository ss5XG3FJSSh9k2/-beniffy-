export const CALC_AVG_MARGIN_PCT = 18;

export const SERVICE_TYPES = [
  { value: 'CABLE',      label: 'Cable TV',           label_hi: 'केबल टीवी',           label_bn: 'কেবিল টিভি' },
  { value: 'BROADBAND',  label: 'Broadband Internet', label_hi: 'ब्रॉडबैंड इंटरनेट',  label_bn: 'ব্রডব্যান্ড ইন্টারনেট' },
  { value: 'DTH',        label: 'DTH',                label_hi: 'DTH',                label_bn: 'DTH' },
  { value: 'OTT_BUNDLE', label: 'OTT Bundle',         label_hi: 'OTT बंडल',          label_bn: 'OTT বান্ডেল' }
];

export const getServiceTypeLabel = (st, lang = 'en') => {
  const item = SERVICE_TYPES.find(s => s.value === st);
  if (!item) return st;
  if (lang === 'hi') return item.label_hi || item.label;
  if (lang === 'bn') return item.label_bn || item.label;
  return item.label;
};
