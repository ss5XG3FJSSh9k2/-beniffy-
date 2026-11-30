export const CALC_AVG_MARGIN_PCT = 18;

export const SERVICE_TYPES = [
  { value: 'CABLE',      label: 'Cable TV' },
  { value: 'BROADBAND',  label: 'Broadband Internet' },
  { value: 'DTH',        label: 'DTH' },
  { value: 'OTT_BUNDLE', label: 'OTT Bundle' }
];

export const getServiceTypeLabel = (st) => {
  const item = SERVICE_TYPES.find(s => s.value === st);
  return item ? item.label : st;
};
