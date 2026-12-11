import fs from 'node:fs';
import path from 'node:path';
import katex from 'katex';

const root = path.resolve(import.meta.dir, '..');
const dataPath = path.join(root, 'src', 'data', 'ch02.json');
const figsDir = path.join(root, 'public', 'figs', 'ch02');

const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));

let mathCount = 0;
let mathErrors = [];
let diagRefs = new Set();
let leakedSpecs = [];
let unreplaced = [];

function stripDiagramBlocks(str) {
  return str.replace(
    /:::\s*\{\.diagram\s+id="([^"]+)"[^}]*\}\n[\s\S]*?\n:::/g,
    (_, id) => {
      diagRefs.add(id);
      return '';
    }
  );
}

function walkStrings(node, pathStr) {
  if (typeof node === 'string') {
    if (node.includes('«') || node.includes('»')) {
      unreplaced.push(`${pathStr}: ${node.slice(0, 80)}`);
    }
    const stripped = stripDiagramBlocks(node);
    if (/WORKSHEET DIAGRAM|ANSWER-KEY DIAGRAM|TEACHING DIAGRAM/.test(stripped)) {
      leakedSpecs.push(`${pathStr}: ${stripped.slice(0, 80)}`);
    }
    // Check display math $$...$$ and inline math $...$
    const withoutDisplay = stripped.replace(/\$\$([\s\S]+?)\$\$/g, (_, tex) => {
      mathCount++;
      try {
        katex.renderToString(tex.trim(), { displayMode: true, throwOnError: true, strict: false });
      } catch (err) {
        mathErrors.push({ path: pathStr, tex, err: err.message });
      }
      return ' ';
    });
    withoutDisplay.replace(/\$([^$\n]+?)\$/g, (_, tex) => {
      mathCount++;
      try {
        katex.renderToString(tex.trim(), { displayMode: false, throwOnError: true, strict: false });
      } catch (err) {
        mathErrors.push({ path: pathStr, tex, err: err.message });
      }
      return ' ';
    });
    return;
  }
  if (Array.isArray(node)) {
    node.forEach((item, idx) => walkStrings(item, `${pathStr}[${idx}]`));
    return;
  }
  if (node && typeof node === 'object') {
    for (const [k, v] of Object.entries(node)) {
      walkStrings(v, `${pathStr}.${k}`);
    }
  }
}

walkStrings(data, 'ch02');

// Check QT 2.7 Step 2 fix
const qt27Step2 = data.questionTypes[6].format.recipe[1];
const hasQt27Fix = qt27Step2.includes('$T L \\sin\\theta = \\sum W d$');

// Check SVGs exist and non-empty
const missingSvgs = [];
for (const id of diagRefs) {
  const fpath = path.join(figsDir, `${id}.svg`);
  if (!fs.existsSync(fpath) || fs.statSync(fpath).size === 0) {
    missingSvgs.push(id);
  }
}

console.log(`Checked ${mathCount} KaTeX expressions across ch02.json`);
console.log(`KaTeX errors: ${mathErrors.length}`);
if (mathErrors.length) console.log(mathErrors);
console.log(`Diagram references: ${diagRefs.size}, Missing SVGs: ${missingSvgs.length}`);
if (missingSvgs.length) console.log(missingSvgs);
console.log(`Unreplaced «...» tokens: ${unreplaced.length}`);
console.log(`Leaked diagram specs: ${leakedSpecs.length}`);
console.log(`QT 2.7 Step 2 normalized ($T L \\sin\\theta = \\sum W d$): ${hasQt27Fix}`);

if (
  mathErrors.length ||
  missingSvgs.length ||
  unreplaced.length ||
  leakedSpecs.length ||
  !hasQt27Fix
) {
  process.exit(1);
}
