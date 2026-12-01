const fs = require('fs');
const path = require('path');
const espree = require('../../frontend/node_modules/espree');

const BACKEND_DIR = path.resolve(__dirname, '..');
const TARGETS = ['server.js', 'routes', 'lib', 'services', 'middleware'];

function walkFiles(dirOrFile, out = []) {
  const full = path.join(BACKEND_DIR, dirOrFile);
  if (!fs.existsSync(full)) return out;
  const stat = fs.statSync(full);
  if (stat.isFile()) {
    if (full.endsWith('.js')) out.push(full);
    return out;
  }
  for (const entry of fs.readdirSync(full, { withFileTypes: true })) {
    const childRel = path.join(dirOrFile, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'node_modules' || entry.name === 'admin') continue;
      walkFiles(childRel, out);
    } else if (entry.name.endsWith('.js')) {
      out.push(path.join(BACKEND_DIR, childRel));
    }
  }
  return out;
}

function getApiMessagesModule() {
  const modPath = path.join(BACKEND_DIR, 'lib', 'api-messages.js');
  if (!fs.existsSync(modPath)) return { EXACT_MESSAGES: {}, PATTERN_MESSAGES: [] };
  return require(modPath);
}

function extractMessageCandidate(node, code) {
  if (!node) return null;
  if (node.type === 'Literal' && typeof node.value === 'string') {
    return { kind: 'literal', text: node.value, raw: code.slice(node.range[0], node.range[1]) };
  }
  if (node.type === 'TemplateLiteral') {
    // Reconstruct pattern with {expr} placeholders for matching
    let pattern = '';
    for (let i = 0; i < node.quasis.length; i++) {
      pattern += node.quasis[i].value.cooked;
      if (i < node.expressions.length) {
        pattern += `{${code.slice(node.expressions[i].range[0], node.expressions[i].range[1])}}`;
      }
    }
    return { kind: 'template', text: pattern, raw: code.slice(node.range[0], node.range[1]) };
  }
  return null;
}

const { EXACT_MESSAGES, PATTERN_MESSAGES, translateApiMessage } = getApiMessagesModule();
const files = TARGETS.flatMap(t => walkFiles(t));
const missing = [];

for (const file of files) {
  const rel = path.relative(BACKEND_DIR, file).replace(/\\/g, '/');
  if (rel === 'lib/api-messages.js' || rel === 'lib/message-templates.js') continue;
  const code = fs.readFileSync(file, 'utf8');
  const ast = espree.parse(code, { ecmaVersion: 'latest', sourceType: 'script', loc: true, range: true });

  const checkCandidate = (propName, valNode) => {
    const cand = extractMessageCandidate(valNode, code);
    if (!cand) return;
    const text = cand.text.trim();
    if (!text || !/[A-Za-z]{2,}/.test(text)) return;
    // error codes (no spaces) are never translated
    if (propName === 'error' && !text.includes(' ')) return;

    if (cand.kind === 'literal') {
      if (EXACT_MESSAGES[cand.text]) return;
      if (typeof translateApiMessage === 'function' && translateApiMessage(cand.text, 'hi') !== cand.text) return;
      missing.push({ file: `backend/${rel}`, line: valNode.loc.start.line, prop: propName, kind: 'literal', text: cand.text });
    } else if (cand.kind === 'template') {
      // Test with dummy values for {placeholders}
      const sample = cand.text.replace(/\{[^}]+\}/g, 'SAMPLE_VAR');
      if (typeof translateApiMessage === 'function' && translateApiMessage(sample, 'hi') !== sample) return;
      missing.push({ file: `backend/${rel}`, line: valNode.loc.start.line, prop: propName, kind: 'template', text: cand.text });
    }
  };

  const visit = (n) => {
    if (!n || typeof n.type !== 'string') return;
    if (n.type === 'Property' && n.key) {
      const keyName = n.key.type === 'Identifier' ? n.key.name : (n.key.type === 'Literal' ? String(n.key.value) : null);
      if (keyName === 'message' || keyName === 'error') {
        if (n.value.type === 'ConditionalExpression') {
          checkCandidate(keyName, n.value.consequent);
          checkCandidate(keyName, n.value.alternate);
        } else {
          checkCandidate(keyName, n.value);
        }
      }
    }
    for (const k of Object.keys(n)) {
      if (k === 'loc' || k === 'range') continue;
      const v = n[k];
      if (Array.isArray(v)) v.forEach(visit);
      else if (v && typeof v.type === 'string') visit(v);
    }
  };
  visit(ast);
}

if (missing.length === 0) {
  console.log(`list-api-messages: 0 untranslated message/error literals across ${files.length} non-admin backend files.`);
} else {
  console.log(`list-api-messages: Found ${missing.length} untranslated message/error literals:`);
  for (const m of missing) {
    console.log(`  ${m.file}:${m.line} [${m.prop}/${m.kind}] ${JSON.stringify(m.text)}`);
  }
  process.exitCode = 1;
}
