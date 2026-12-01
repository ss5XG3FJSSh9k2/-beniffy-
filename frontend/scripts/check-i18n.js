import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Explicit allowlist of strings that may be identical across en, hi, and bn
// (brand names, codes, numbers, symbols, emails, phones, URLs).
const ALLOWLIST = [
  'Beniffy',
  'FastNet',
  'KYC',
  'OTP',
  'GST',
  'UPI',
  'COD',
  'ISP',
  'PIN',
  'IFSC',
  'PAN',
  'ID',
  'OK',
  '₹',
  '%',
  '→',
  '•',
  '-',
  '—',
  'N/A'
];

const isAllowedIdentical = (str) => {
  const trimmed = str.trim();
  if (!trimmed) return true;
  if (ALLOWLIST.includes(trimmed)) return true;
  // Pure numbers, symbols, punctuation, or whitespace
  if (/^[\d\s₹%+\-.,:/()•→—]+$/.test(trimmed)) return true;
  // Email address
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) return true;
  // URL
  if (/^https?:\/\/\S+$/.test(trimmed)) return true;
  // Phone number (e.g. +91... or 10-digit)
  if (/^\+?[\d\s\-()]{7,15}$/.test(trimmed)) return true;
  // Short uppercase code (2-6 chars)
  if (/^[A-Z0-9_-]{2,6}$/.test(trimmed)) return true;
  return false;
};

let espree;
try {
  espree = require('espree');
} catch {
  try {
    espree = require(path.join(__dirname, '../node_modules/espree'));
  } catch {
    espree = require(path.join(__dirname, '../../frontend/node_modules/espree'));
  }
}

const srcDir = path.resolve(__dirname, '../src');
if (!fs.existsSync(srcDir)) {
  console.error(`Source dir not found: ${srcDir}`);
  process.exit(1);
}

function walkFrontendSrc(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    if (entry.name === 'assets' || entry.name === 'node_modules') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFrontendSrc(full));
    } else if (entry.isFile() && /\.(js|jsx)$/.test(entry.name)) {
      results.push(full);
    }
  }
  return results;
}

function getStaticString(node) {
  if (!node) return null;
  if (node.type === 'Literal' && typeof node.value === 'string') {
    return node.value;
  }
  if (node.type === 'TemplateLiteral' && node.expressions.length === 0 && node.quasis.length === 1) {
    return node.quasis[0].value.cooked;
  }
  return null;
}

const violations = [];

function walk(node, relFile) {
  if (!node || typeof node !== 'object') return;
  if (Array.isArray(node)) {
    for (const item of node) walk(item, relFile);
    return;
  }

  if (
    node.type === 'CallExpression' &&
    node.callee &&
    node.callee.type === 'Identifier' &&
    node.callee.name === 't' &&
    node.arguments.length >= 3
  ) {
    const en = getStaticString(node.arguments[0]);
    const hi = getStaticString(node.arguments[1]);
    const bn = getStaticString(node.arguments[2]);

    if (en !== null && hi !== null && bn !== null && en === hi && hi === bn) {
      if (!isAllowedIdentical(en)) {
        violations.push({
          file: relFile,
          line: node.loc.start.line,
          text: en
        });
      }
    }
  }

  for (const key of Object.keys(node)) {
    if (key === 'parent' || key === 'loc' || key === 'range') continue;
    const val = node[key];
    if (val && typeof val === 'object') {
      walk(val, relFile);
    }
  }
}

const HARDCODED_SCOPES = [
  'src/App.jsx',
  'src/components/customer',
  'src/components/auth',
  'src/components/dbinspector',
  'src/components/layout',
  'src/components/marketing',
  'src/components/modals/customer',
  'src/components/modals/shared',
  'src/components/modals/stockist',
  'src/components/partner',
  'src/components/stockist',
  'src/components/AlternativeShops.jsx',
  'src/components/AppSplash.jsx',
  'src/components/BeniffyWordmark.jsx',
  'src/components/FieldError.jsx',
  'src/components/LeaveGuardModal.jsx',
  'src/components/MemoizedRows.jsx',
  'src/components/ModalLayer.jsx',
  'src/components/NotificationPanel.jsx',
  'src/components/NumberStepper.jsx',
  'src/components/OtpInput.jsx',
  'src/components/PanelErrorBoundary.jsx',
  'src/components/PhoneInput.jsx',
  'src/components/ProductImage.jsx',
  'src/components/ThemeToggle.jsx',
  'src/components/TimePicker.jsx',
  'src/components/ToastView.jsx',
  'src/components/UnsavedChangesBar.jsx',
  'src/components/UpiQrCode.jsx',
  'src/main.jsx'
];

const ATTRS = new Set(['placeholder', 'title', 'aria-label', 'alt', 'label']);
const CALLS = new Set(['showToast', 'triggerConfirmModal', 'triggerInfoModal', 'setLoginErrorMessage', 'alert']);
const isHardcodedOk = (s) => !/[A-Za-z]{2,}/.test(s) || /^(Beniffy|OTP|KYC|GST|UPI|COD|ID|PIN|IFSC|PAN|OK|N\/A|₹|FastNet)$/i.test(s.trim());

function isInHardcodedScope(relFromFrontend) {
  return HARDCODED_SCOPES.some(scope => relFromFrontend === scope || relFromFrontend.startsWith(scope + '/'));
}

function getIgnoreReason(srcLines, lineNum) {
  if (lineNum < 2) return null;
  const prev = srcLines[lineNum - 2] || '';
  const m = prev.match(/(?:\/\/|\/\*)\s*i18n-ignore:\s*(.+?)(?:\*\/\s*\}?)?$/);
  if (!m) return null;
  const reason = m[1].trim();
  return reason.length > 0 ? reason : null;
}

function getFileIgnoreReason(srcLines) {
  for (let i = 0; i < Math.min(5, srcLines.length); i++) {
    const m = (srcLines[i] || '').match(/(?:\/\/|\/\*)\s*i18n-ignore-file:\s*(.+?)(?:\*\/\s*\}?)?$/);
    if (m) {
      const reason = m[1].trim();
      if (reason.length > 0) return reason;
    }
  }
  return null;
}

const srcFiles = walkFrontendSrc(srcDir);
const hardcodedViolations = [];
const ignoredEntries = [];

for (const file of srcFiles) {
  const code = fs.readFileSync(file, 'utf8');
  const srcLines = code.split(/\r?\n/);
  const ast = espree.parse(code, {
    ecmaVersion: 'latest',
    sourceType: 'module',
    ecmaFeatures: { jsx: true },
    loc: true,
    range: true
  });
  const relFromFrontend = path.relative(path.resolve(__dirname, '..'), file).replace(/\\/g, '/');
  const relFile = 'frontend/' + relFromFrontend;
  walk(ast, relFile);

  if (isInHardcodedScope(relFromFrontend)) {
    const fileIgnoreReason = getFileIgnoreReason(srcLines);
    if (fileIgnoreReason) {
      ignoredEntries.push({ file: relFile, line: 1, kind: 'file', text: '<entire file>', reason: fileIgnoreReason });
      continue;
    }
    const visitHardcoded = (n, inT) => {
      if (!n || typeof n.type !== 'string') return;
      if (n.type === 'CallExpression' && n.callee && n.callee.name === 't') inT = true;
      if (!inT) {
        let hit = null;
        if (n.type === 'JSXText' && !isHardcodedOk(n.value)) {
          const leadingNewlines = (n.value.match(/^\s*/)[0].match(/\r?\n/g) || []).length;
          hit = { line: n.loc.start.line + leadingNewlines, kind: 'text', text: n.value.trim() };
        } else if (
          n.type === 'JSXAttribute' &&
          n.name &&
          ATTRS.has(n.name.name) &&
          n.value &&
          n.value.type === 'Literal' &&
          !isHardcodedOk(String(n.value.value))
        ) {
          hit = { line: n.loc.start.line, kind: n.name.name, text: String(n.value.value) };
        } else if (
          n.type === 'CallExpression' &&
          n.callee &&
          CALLS.has(n.callee.name) &&
          n.arguments[0] &&
          (n.arguments[0].type === 'Literal' || n.arguments[0].type === 'TemplateLiteral')
        ) {
          const s = n.arguments[0].type === 'Literal'
            ? n.arguments[0].value
            : n.arguments[0].quasis.map(q => q.value.cooked).join('…');
          if (typeof s === 'string' && !isHardcodedOk(s)) {
            hit = { line: n.loc.start.line, kind: n.callee.name, text: s };
          }
        }
        if (hit) {
          const reason = getIgnoreReason(srcLines, hit.line);
          if (reason) {
            ignoredEntries.push({ file: relFile, line: hit.line, kind: hit.kind, text: hit.text, reason });
          } else {
            hardcodedViolations.push({ file: relFile, ...hit });
          }
        }
      }
      for (const k of Object.keys(n)) {
        if (k === 'loc' || k === 'parent' || k === 'range') continue;
        const v = n[k];
        if (Array.isArray(v)) v.forEach(c => visitHardcoded(c, inT));
        else if (v && typeof v.type === 'string') visitHardcoded(v, inT);
      }
    };
    visitHardcoded(ast, false);
  }
}

if (ignoredEntries.length > 0) {
  console.log(`ℹ check-i18n: ${ignoredEntries.length} i18n-ignore entry(s):`);
  for (const ig of ignoredEntries) {
    console.log(`  ${ig.file}:${ig.line} [${ig.kind}] ${JSON.stringify(ig.text)} — reason: ${ig.reason}`);
  }
}

let failed = false;
if (violations.length > 0) {
  console.error(`✗ check-i18n: Found ${violations.length} untranslated t() call(s) with identical en/hi/bn strings:`);
  for (const v of violations) {
    console.error(`  ${v.file}:${v.line} — ${JSON.stringify(v.text)}`);
  }
  failed = true;
}

if (hardcodedViolations.length > 0) {
  console.error(`✗ check-i18n: Found ${hardcodedViolations.length} hard-coded English string(s) outside t():`);
  for (const h of hardcodedViolations) {
    console.error(`  ${h.file}:${h.line} [${h.kind}] ${JSON.stringify(h.text)}`);
  }
  failed = true;
}

if (failed) {
  process.exit(1);
}

console.log(`✓ check-i18n: 0 violations (all t() calls and scoped UI strings across ${srcFiles.length} frontend/src files are translated).`);
