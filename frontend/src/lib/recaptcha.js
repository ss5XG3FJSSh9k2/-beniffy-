export const RECAPTCHA_SITE_KEY = import.meta.env.VITE_RECAPTCHA_SITE_KEY || '';
let recaptchaLoad = null;
export const loadRecaptcha = () => {
  if (!RECAPTCHA_SITE_KEY) return Promise.resolve(null);
  if (!recaptchaLoad) {
    recaptchaLoad = new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = `https://www.google.com/recaptcha/api.js?render=${encodeURIComponent(RECAPTCHA_SITE_KEY)}`;
      script.async = true;
      script.onload = () => window.grecaptcha.ready(() => resolve(window.grecaptcha));
      script.onerror = () => { recaptchaLoad = null; resolve(null); };
      document.head.appendChild(script);
    });
  }
  return recaptchaLoad;
};
