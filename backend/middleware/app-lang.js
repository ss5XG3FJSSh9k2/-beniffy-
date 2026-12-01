const { translateApiMessage } = require('../lib/api-messages');

const SUPPORTED_LANGS = new Set(['en', 'hi', 'bn']);

function appLangMiddleware(req, res, next) {
  const raw = req.headers['x-app-lang'];
  const normalized = typeof raw === 'string' ? raw.trim().toLowerCase() : 'en';
  req.lang = SUPPORTED_LANGS.has(normalized) ? normalized : 'en';

  if (req.lang === 'hi' || req.lang === 'bn') {
    const origJson = res.json.bind(res);
    res.json = (body) => {
      if (body && typeof body === 'object' && !Array.isArray(body)) {
        const out = { ...body };
        if (typeof out.message === 'string') {
          out.message = translateApiMessage(out.message, req.lang);
        }
        // Only translate error when it is a human sentence (contains a space); never mutate error codes.
        if (typeof out.error === 'string' && out.error.includes(' ')) {
          out.error = translateApiMessage(out.error, req.lang);
        }
        return origJson(out);
      }
      return origJson(body);
    };
  }

  next();
}

module.exports = appLangMiddleware;
