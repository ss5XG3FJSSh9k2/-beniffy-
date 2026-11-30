export const isWithinOpeningHours = (profile) => {
  if (!profile.opening_time || !profile.closing_time) return true;
  const now = new Date();
  const cur = `${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}`;
  const { opening_time: o, closing_time: c } = profile;
  return c <= o ? (cur >= o || cur < c) : (cur >= o && cur < c);
};
