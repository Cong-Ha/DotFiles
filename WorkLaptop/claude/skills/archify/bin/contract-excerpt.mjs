#!/usr/bin/env node
// Reads one declaration from a C# or TypeScript source file and prints it as
// contract JSON for meta.contracts. It copies text only: it does not compile,
// resolve types or run code, so it works on a file fetched from a forge.
//
// Usage:
//   node contract-excerpt.mjs operation <file> <line> [--path <repo-path>]
//   node contract-excerpt.mjs type <file> <line> [--path <repo-path>]
//   node contract-excerpt.mjs build <manifest.json> <sources-dir>
//
// <line> is the first line of the declaration (not of its doc comment).
// --path is the repository-relative path to put in "source". Default: <file>.
//
// build reads a manifest and prints the complete meta.contracts object. Each
// manifest "file" is a repository-relative path under <sources-dir>:
//   {
//     "groups": [{ "node": "iformssdk", "title": "IFormsSdk (.NET)", "operations": [
//       { "file": "dotnet/X/IFormsSdk.cs", "line": 80,
//         "summary": "only when the code has no doc comment",
//         "params": { "form": "a note on one parameter" },
//         "returns": "a note on the return value",
//         "errors": [{ "code": "FormSchemaError", "when": "...", "from": "code" }],
//         "status": "new", "id": "optional id" } ] }],
//     "types": [{ "file": "src/rules/evaluate.ts", "line": 16, "description": "optional" }]
//   }
// A manifest summary, parameter note or return note is recorded in hand_written.

import fs from 'node:fs';
import path from 'node:path';

let lines = [];
let start = 0;
let language = null;
let repoPath = '';

let isDoc = false;

// Loads one source file for the extractors below. Throws on a bad file or line.
// A Markdown file (a story or an epic) keeps only its fenced code blocks, at
// their own line numbers, so a planned API sketch reads like code.
function load(file, line, sourcePath) {
  lines = fs.readFileSync(file, 'utf8').split(/\r\n|\n|\r/);
  start = Number(line);
  if (!Number.isInteger(start) || start < 1 || start > lines.length) {
    throw new Error(`line ${line} is outside ${file} (${lines.length} lines)`);
  }
  isDoc = /\.(?:md|markdown)$/i.test(file);
  if (isDoc) {
    let fence = null;
    let blockLanguage = null;
    lines = lines.map((text, index) => {
      const marker = /^\s*```\s*([A-Za-z#]*)\s*$/.exec(text);
      if (marker && fence === null) {
        fence = marker[1].toLowerCase();
        if (index < start && start - 1 > index) blockLanguage = fence;
        return '';
      }
      if (marker) { fence = null; return ''; }
      return fence === null ? '' : text;
    });
    language = ['ts', 'typescript', 'tsx', 'js', 'javascript'].includes(blockLanguage) ? 'typescript'
      : ['cs', 'csharp', 'c#'].includes(blockLanguage) ? 'csharp' : null;
    if (!language) throw new Error(`${file}:${line}: not inside a ts or csharp code block`);
  } else {
    language = /\.cs$/i.test(file) ? 'csharp' : /\.(?:m|c)?[jt]sx?$/i.test(file) ? 'typescript' : null;
  }
  if (!language) throw new Error(`${file}: only C# (.cs) and TypeScript or JavaScript files are supported`);
  repoPath = (sourcePath || file).replace(/\\/g, '/');
}

// A source in a planning document is a doc source: it has a link, and archify
// does not check it against the evidence repository.
function sourceOf(first, end) {
  return { ...(isDoc ? { kind: 'doc' } : {}), path: repoPath, line: first, end_line: end };
}

// ---------- doc comments ----------

// The doc comment that ends right above a line: /// lines (C#) or a /** */ block.
function docAbove(lineNumber) {
  let i = lineNumber - 2;
  while (i >= 0 && /^\s*\[.*\]\s*$/.test(lines[i])) i--; // C# attributes
  if (i < 0) return { text: '', first: lineNumber };
  if (/^\s*\/\/\//.test(lines[i])) {
    const block = [];
    while (i >= 0 && /^\s*\/\/\//.test(lines[i])) block.unshift(lines[i--].replace(/^\s*\/\/\/ ?/, ''));
    return { text: block.join('\n'), first: i + 2, style: 'xml' };
  }
  if (/\*\/\s*$/.test(lines[i])) {
    const block = [];
    while (i >= 0) {
      block.unshift(lines[i]);
      if (/^\s*\/\*\*/.test(lines[i])) break;
      i--;
    }
    const text = block.join('\n').replace(/^\s*\/\*\*\s?/, '').replace(/\s*\*\/\s*$/, '')
      .split('\n').map((l) => l.replace(/^\s*\* ?/, '')).join('\n');
    return { text, first: i + 1, style: 'jsdoc' };
  }
  return { text: '', first: lineNumber };
}

const squash = (s) => s.replace(/\s+/g, ' ').trim();

// XML doc text to plain text with `code`: <see cref="X"/> becomes `X`.
function xmlText(s) {
  return squash(s
    .replace(/<see\s+cref="([^"]+)"\s*\/>/g, (_, c) => '`' + c.replace(/^[A-Z]:/, '').replace(/\{.*\}/, '') + '`')
    .replace(/<see\s+langword="([^"]+)"\s*\/>/g, '`$1`')
    .replace(/<paramref\s+name="([^"]+)"\s*\/>/g, '`$1`')
    .replace(/<c>(.*?)<\/c>/g, '`$1`')
    .replace(/<\/?para>/g, ' ')
    .replace(/<[^>]+>/g, ''));
}

function parseDoc(doc) {
  const result = { summary: '', params: {}, returns: '', exceptions: [] };
  if (!doc.text) return result;
  if (doc.style === 'xml') {
    const summary = /<summary>([\s\S]*?)<\/summary>/.exec(doc.text);
    result.summary = xmlText(summary ? summary[1] : doc.text.replace(/<(param|returns|exception|remarks)[\s\S]*$/, ''));
    for (const m of doc.text.matchAll(/<param\s+name="([^"]+)">([\s\S]*?)<\/param>/g)) result.params[m[1]] = xmlText(m[2]);
    const returns = /<returns>([\s\S]*?)<\/returns>/.exec(doc.text);
    if (returns) result.returns = xmlText(returns[1]);
    for (const m of doc.text.matchAll(/<exception\s+cref="([^"]+)">([\s\S]*?)<\/exception>/g)) {
      result.exceptions.push({ code: m[1].replace(/^[A-Z]:/, ''), when: xmlText(m[2]) });
    }
    return result;
  }
  // JSDoc / TSDoc: text before the first @tag is the summary.
  const parts = doc.text.split(/\n(?=\s*@)/);
  result.summary = squash(parts[0]);
  for (const part of parts.slice(1)) {
    const param = /^\s*@param\s+(?:\{[^}]*\}\s+)?\[?([A-Za-z0-9_$.]+)\]?\s*-?\s*([\s\S]*)$/.exec(part);
    if (param) { result.params[param[1]] = squash(param[2]); continue; }
    const returns = /^\s*@returns?\s+([\s\S]*)$/.exec(part);
    if (returns) { result.returns = squash(returns[1]); continue; }
    const throws = /^\s*@throws\s+(?:\{([^}]*)\}\s*)?([\s\S]*)$/.exec(part);
    if (throws) result.exceptions.push({ code: throws[1] || 'Error', when: squash(throws[2]) });
  }
  return result;
}

// ---------- declarations ----------

// The declaration text from its first line until the parameter list closes and
// the header ends: at ";", "{", "=>" or the end of a TS signature.
function declarationText(lineNumber) {
  let text = '';
  let depth = 0;
  let opened = false;
  for (let i = lineNumber - 1; i < lines.length; i++) {
    const line = lines[i];
    for (const ch of line) {
      if (ch === '(') { depth++; opened = true; }
      else if (ch === ')') depth--;
    }
    text += (text ? '\n' : '') + line;
    if (opened && depth <= 0) return { text, end: i + 1 };
    if (!opened && /[;{]\s*$/.test(line)) return { text, end: i + 1 };
  }
  return { text, end: lines.length };
}

// Split on commas that are not inside <>, (), [] or {}.
function splitTop(s) {
  const out = [];
  let depth = 0;
  let current = '';
  for (const ch of s) {
    if ('<([{'.includes(ch)) depth++;
    else if ('>)]}'.includes(ch)) depth--;
    if (ch === ',' && depth === 0) { out.push(current); current = ''; continue; }
    current += ch;
  }
  if (current.trim()) out.push(current);
  return out.map((p) => p.trim()).filter(Boolean);
}

function parameterList(signature) {
  const open = signature.indexOf('(');
  let depth = 0;
  let close = -1;
  for (let i = open; i < signature.length; i++) {
    if (signature[i] === '(') depth++;
    else if (signature[i] === ')') { depth--; if (depth === 0) { close = i; break; } }
  }
  return { inner: signature.slice(open + 1, close), after: signature.slice(close + 1), before: signature.slice(0, open) };
}

function csharpOperation() {
  const decl = declarationText(start);
  const signature = squash(decl.text).replace(/\s*[;{]\s*$/, '').replace(/\s*=>.*$/, '');
  const { inner, before } = parameterList(signature);
  const head = squash(before.replace(/\b(public|private|protected|internal|static|virtual|override|abstract|async|sealed|new|extern|unsafe|partial)\b/g, ''));
  const name = head.split(' ').pop().replace(/<.*$/, '');
  const returnType = squash(head.slice(0, head.lastIndexOf(' ')));
  const params = splitTop(inner).map((p) => {
    const [main, fallback] = p.split(/\s*=\s*/);
    const words = squash(main.replace(/^(this|params|ref|out|in)\s+/, '')).split(' ');
    const paramName = words.pop();
    return { name: paramName, type: words.join(' '), required: fallback === undefined };
  });
  return { name, signature, returnType, params, end: decl.end };
}

// The index of the first "=" at depth 0 that is an assignment, not part of
// "=>", "==", "<=" or ">=". -1 when there is none.
function assignmentIndex(s) {
  let depth = 0;
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if ('(<[{'.includes(ch)) depth++;
    else if (')]}'.includes(ch) || (ch === '>' && s[i - 1] !== '=')) depth--;
    else if (ch === '=' && depth === 0 && s[i + 1] !== '>' && s[i + 1] !== '=' && !'=!<>'.includes(s[i - 1])) return i;
  }
  return -1;
}

function typescriptOperation() {
  const decl = declarationText(start);
  const text = squash(decl.text).replace(/\s*\{\s*$/, '').replace(/;\s*$/, '');
  let name;
  let rest;
  let typedConst = false;
  const constHead = /^(?:export\s+)?(?:const|let)\s+([A-Za-z0-9_$]+)\s*(:?)\s*/.exec(text);
  const fn = /^(?:export\s+)?(?:async\s+)?function\s+([A-Za-z0-9_$]+)\s*(?:<[^>]*>)?\s*(\([\s\S]*)$/.exec(text);
  const member = /^\s*(?:readonly\s+)?([A-Za-z0-9_$]+)\??\s*(\([\s\S]*)$/.exec(text);
  if (constHead) {
    name = constHead[1];
    const tail = text.slice(constHead[0].length);
    if (constHead[2] === ':') {
      // export const upgrade: (form: EmittedForm) => UpgradeResult = createUpgrade(...)
      const at = assignmentIndex(tail);
      rest = at >= 0 ? tail.slice(0, at).trim() : tail;
      typedConst = true;
    } else {
      // export const evaluate = (stored: EmittedForm): EvaluationResult => { ... }
      rest = tail.replace(/^=\s*(?:async\s+)?/, '');
    }
  } else if (fn) {
    name = fn[1];
    rest = fn[2];
  } else if (member) {
    name = member[1];
    rest = member[2];
  } else {
    throw new Error(`${repoPath}:${start}: no function, const arrow or method declaration`);
  }
  const { inner, after } = parameterList(rest);
  const returnType = typedConst
    ? squash(after.replace(/^\s*=>\s*/, ''))
    : squash((/^\s*:\s*([\s\S]*?)(?:\s*=>[\s\S]*)?$/.exec(after) || [, ''])[1]);
  // A trailing comma after the last parameter is legal TypeScript; drop it from the display.
  const shownParams = squash(inner).replace(/,\s*$/, '');
  return finish(name, inner, returnType, `${name}(${shownParams})${returnType ? `: ${returnType}` : ''}`, decl.end);
}

function finish(name, inner, returnType, signature, end) {
  const params = splitTop(inner).map((p) => {
    const at = assignmentIndex(p);
    const main = at >= 0 ? p.slice(0, at) : p;
    const m = /^(\.\.\.)?([A-Za-z0-9_$]+)(\?)?\s*(?::\s*([\s\S]+))?$/.exec(squash(main));
    if (!m) return { name: squash(main), type: 'unknown' };
    return { name: m[2], type: squash(m[4] || 'unknown'), required: !m[3] && at < 0 };
  });
  return { name, signature, returnType, params, end };
}

function operation() {
  const parsed = language === 'csharp' ? csharpOperation() : typescriptOperation();
  const docInfo = docAbove(start);
  const doc = parseDoc(docInfo);
  const out = {
    id: parsed.name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase(),
    name: parsed.name,
    signature: parsed.signature,
    summary: doc.summary,
    params: parsed.params.map((p) => ({ ...p, ...(doc.params[p.name] ? { description: doc.params[p.name] } : {}) })),
    returns: { type: parsed.returnType || 'void', ...(doc.returns ? { description: doc.returns } : {}) },
    ...(doc.exceptions.length ? { errors: doc.exceptions.map((e) => ({ ...e, from: 'doc-comment' })) } : {}),
    source: sourceOf(docInfo.first, parsed.end),
  };
  if (!out.summary) delete out.summary;
  return out;
}

// ---------- types ----------

function typeDecl() {
  const docInfo = docAbove(start);
  const doc = parseDoc(docInfo);
  const first = lines[start - 1];
  const name = (/(?:interface|class|record|struct|enum|type)\s+([A-Za-z0-9_]+)/.exec(first) || [])[1];
  if (!name) {
    throw new Error(`${repoPath}:${start}: no interface, class, record, struct, enum or type`);
  }
  const out = { name, ...(doc.summary ? { description: doc.summary } : {}) };

  // A TS union of string literals: values.
  if (/\btype\s+\w+\s*=/.test(first)) {
    let i = start - 1;
    let text = '';
    while (i < lines.length) { text += ' ' + lines[i]; if (/;\s*$/.test(lines[i])) break; i++; }
    const literals = [...text.matchAll(/'([^']+)'|"([^"]+)"/g)].map((m) => m[1] || m[2]);
    if (literals.length) out.values = literals;
    else out.fields = [{ name: '(type)', type: squash(text.replace(/^.*?=\s*/, '').replace(/;\s*$/, '')) }];
    out.source = sourceOf(docInfo.first, i + 1);
    return out;
  }

  // A body in braces: one field per member line, with the doc comment above it.
  let depth = 0;
  let end = start;
  const fields = [];
  for (let i = start - 1; i < lines.length; i++) {
    const line = lines[i];
    const before = depth;
    for (const ch of line) { if (ch === '{') depth++; else if (ch === '}') depth--; }
    if (before === 1 && i > start - 1) {
      // A trailing "// note" after the member is its description when no doc comment is above it.
      const trailing = /^(.*?;)\s*\/\/\s*(.*)$/.exec(line);
      const code = trailing ? trailing[1] : line;
      const member = language === 'csharp'
        ? /^\s*(?:public\s+)?(?:required\s+)?([\w<>\[\]?,. ]+?)\s+(\w+)\s*\{\s*get;/.exec(code)
        : /^\s*(?:readonly\s+)?([A-Za-z0-9_$]+)(\?)?\s*:\s*(.+?);\s*$/.exec(code);
      const method = language === 'typescript' ? /^\s*([A-Za-z0-9_$]+)(\?)?\s*(\(.*\))\s*:\s*(.+?);\s*$/.exec(code) : null;
      const enumValue = language === 'csharp' && /\benum\b/.test(first) ? /^\s*(\w+)\s*(?:=\s*[^,]+)?,?\s*$/.exec(code) : null;
      const memberDoc = parseDoc(docAbove(i + 1)).summary || (trailing ? squash(trailing[2]) : '');
      if (enumValue) {
        (out.values ||= []).push(enumValue[1]);
      } else if (method) {
        fields.push({ name: method[1], type: `${method[3]} => ${method[4]}`, required: !method[2], ...(memberDoc ? { description: memberDoc } : {}) });
      } else if (member && language === 'csharp') {
        fields.push({ name: member[2], type: squash(member[1]), required: !/\?$/.test(member[1].trim()), ...(memberDoc ? { description: memberDoc } : {}) });
      } else if (member) {
        fields.push({ name: member[1], type: squash(member[3]), required: !member[2], ...(memberDoc ? { description: memberDoc } : {}) });
      }
    }
    if (depth === 0 && i > start - 1 && before > 0) { end = i + 1; break; }
  }
  if (fields.length) out.fields = fields;
  out.source = sourceOf(docInfo.first, end);
  return out;
}

// ---------- build ----------

const slug = (name) => name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').replace(/[^A-Za-z0-9]+/g, '-').toLowerCase();

function build(manifestFile, sourcesDir) {
  const manifest = JSON.parse(fs.readFileSync(manifestFile, 'utf8'));
  const problems = [];
  // "roots" names sub-folders of <sources-dir>, one per repository and commit.
  // An entry picks one with "root". The first root is the default.
  const roots = manifest.roots || {};
  const rootNames = Object.keys(roots);
  // "links" gives a web link per file; a source from that file carries it.
  const links = manifest.links || {};
  const at = (entry, extract) => {
    try {
      const rootName = entry.root || rootNames[0];
      if (entry.root && !(entry.root in roots)) throw new Error(`${entry.file}: unknown root ${entry.root}`);
      const folder = rootName ? path.join(sourcesDir, roots[rootName]) : sourcesDir;
      load(path.join(folder, entry.file), entry.line, entry.file);
      const out = extract();
      if (links[entry.file]) out.source.href = links[entry.file];
      return out;
    } catch (error) {
      problems.push(error.message);
      return null;
    }
  };
  const groups = (manifest.groups || []).map((group) => ({
    node: group.node,
    ...(group.title ? { title: group.title } : {}),
    operations: (group.operations || []).map((entry) => {
      const extracted = at(entry, operation);
      if (!extracted) return null;
      const handWritten = [];
      const out = { ...extracted, id: entry.id || `${group.node}-${slug(extracted.name)}` };
      if (entry.summary) {
        out.summary = entry.summary;
        handWritten.push('summary');
      }
      if (!out.summary) problems.push(`${entry.file}:${entry.line}: ${extracted.name} has no doc comment; add a summary to the manifest`);
      if (entry.params) {
        out.params = out.params.map((p) => (entry.params[p.name] ? { ...p, description: entry.params[p.name] } : p));
        handWritten.push('params');
      }
      if (entry.returns) {
        out.returns = { ...out.returns, description: entry.returns };
        handWritten.push('returns');
      }
      const errors = [...(out.errors || []), ...(entry.errors || []).map((e) => ({ from: 'hand-written', ...e }))];
      if (errors.length) out.errors = errors;
      else delete out.errors;
      if (entry.status) out.status = entry.status;
      if (handWritten.length) out.hand_written = handWritten;
      return out;
    }).filter(Boolean),
  }));
  const types = (manifest.types || []).map((entry) => {
    const extracted = at(entry, typeDecl);
    if (!extracted) return null;
    return entry.description ? { ...extracted, description: entry.description } : extracted;
  }).filter(Boolean);
  if (problems.length) throw new Error(problems.join('\n'));
  return { provenance: 'extracted', groups, ...(types.length ? { types } : {}) };
}

// ---------- command line ----------

const [kind, first, second, ...rest] = process.argv.slice(2);
try {
  let result;
  if (kind === 'build' && first && second) {
    result = build(first, second);
  } else if ((kind === 'operation' || kind === 'type') && first && second) {
    const flag = rest.indexOf('--path');
    load(first, second, flag >= 0 ? rest[flag + 1] : first);
    result = kind === 'operation' ? operation() : typeDecl();
  } else {
    console.error('usage: contract-excerpt.mjs operation|type <file> <line> [--path <repo-path>]');
    console.error('       contract-excerpt.mjs build <manifest.json> <sources-dir>');
    process.exit(2);
  }
  process.stdout.write(JSON.stringify(result, null, 2) + '\n');
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
