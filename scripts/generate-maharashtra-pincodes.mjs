import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sourcePath = process.argv[2];
const outputPath = path.join(projectRoot, 'data', 'maharashtra-pincodes.json');

if (!sourcePath) {
  throw new Error('Usage: node scripts/generate-maharashtra-pincodes.mjs <official-india-post-csv-path>');
}

function parseCsv(text) {
  const rows = [];
  let row = [];
  let value = '';
  let quoted = false;

  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    if (quoted) {
      if (char === '"' && text[index + 1] === '"') {
        value += '"';
        index += 1;
      } else if (char === '"') {
        quoted = false;
      } else {
        value += char;
      }
    } else if (char === '"') {
      quoted = true;
    } else if (char === ',') {
      row.push(value);
      value = '';
    } else if (char === '\n') {
      row.push(value.replace(/\r$/, ''));
      rows.push(row);
      row = [];
      value = '';
    } else {
      value += char;
    }
  }

  if (value || row.length) {
    row.push(value.replace(/\r$/, ''));
    rows.push(row);
  }

  return rows;
}

function normalizeWhitespace(value) {
  return value.trim().replace(/\s+/g, ' ');
}

function normalizeDisplayName(value) {
  return normalizeWhitespace(value)
    .toLocaleLowerCase('en-IN')
    .replace(/(^|[\s(\/-])([a-z])/g, (_, prefix, letter) => `${prefix}${letter.toLocaleUpperCase('en-IN')}`)
    .replace(/\b([HSB])\.O\.?\b/g, (_, officeType) => `${officeType}.O`);
}

function normalizeOfficeName(value) {
  return normalizeWhitespace(value)
    .replace(/\b([HSB])\.?O\.?\b/gi, (_, officeType) => `${officeType.toLocaleUpperCase('en-IN')}.O`);
}

function officeBaseName(officeName) {
  return officeName.replace(/\s+(?:H\.O|S\.O|B\.O)$/i, '').trim();
}

function officePriority(officeName) {
  if (/\s+H\.O$/i.test(officeName)) return 0;
  if (/\s+S\.O$/i.test(officeName)) return 1;
  return 2;
}

function mostFrequent(values) {
  const counts = new Map();
  for (const value of values.filter(Boolean)) counts.set(value, (counts.get(value) ?? 0) + 1);
  return [...counts.entries()].sort(([leftValue, leftCount], [rightValue, rightCount]) =>
    rightCount - leftCount || leftValue.localeCompare(rightValue, 'en-IN')
  )[0]?.[0] ?? '';
}

const source = (await readFile(sourcePath, 'utf8')).replace(/^\uFEFF/, '');
const csvRows = sourcePath.toLocaleLowerCase('en-US').endsWith('.json') ? null : parseCsv(source);
const [header = [], ...rows] = csvRows ?? [];
const columns = new Map(header.map((name, index) => [normalizeWhitespace(name).toLocaleLowerCase('en-IN'), index]));
const jsonRows = csvRows ? null : JSON.parse(source);
if (!csvRows && !Array.isArray(jsonRows)) throw new Error('Official JSON source must be an array of postal-office records.');

function getValue(row, names) {
  if (csvRows) {
    const column = names.find((name) => columns.has(name));
    return column ? row[columns.get(column)] : '';
  }
  const key = Object.keys(row).find((candidate) => names.includes(candidate.toLocaleLowerCase('en-IN')));
  return key ? row[key] : '';
}

const requiredColumns = [
  ['officename', 'postofficename'],
  ['pincode'],
  ['district', 'districtname'],
  ['statename', 'state'],
];
if (csvRows) {
  for (const aliases of requiredColumns) {
    if (!aliases.some((column) => columns.has(column))) throw new Error(`Official CSV is missing required column: ${aliases[0]}`);
  }
}

const grouped = new Map();
let postalOfficeRecords = 0;

for (const row of csvRows ? rows : jsonRows) {
  const state = normalizeWhitespace(getValue(row, ['statename', 'state']) ?? '');
  if (state.toLocaleUpperCase('en-IN') !== 'MAHARASHTRA') continue;

  const rawPincode = normalizeWhitespace(String(getValue(row, ['pincode']) ?? ''));
  if (!/^\d{6}$/.test(rawPincode)) throw new Error(`Invalid Maharashtra PIN in official source: ${rawPincode}`);

  const officeName = normalizeOfficeName(getValue(row, ['officename', 'postofficename']) ?? '');
  const district = normalizeDisplayName(getValue(row, ['district', 'districtname']) ?? '');
  if (!officeName) throw new Error(`Missing post-office name for PIN ${rawPincode}`);

  postalOfficeRecords += 1;
  const matches = grouped.get(rawPincode) ?? [];
  matches.push({ officeName, district });
  grouped.set(rawPincode, matches);
}

const pincodes = [...grouped.entries()]
  .sort(([left], [right]) => left.localeCompare(right, 'en-IN'))
  .map(([pincode, offices]) => {
    const postalArea = [...new Set(offices.map(({ officeName }) => officeName))]
      .sort((left, right) => left.localeCompare(right, 'en-IN'));
    const city = [...postalArea]
      .sort((left, right) => officePriority(left) - officePriority(right) || left.localeCompare(right, 'en-IN'))
      .map(officeBaseName)
      .find(Boolean) ?? '';

    return {
      pincode,
      city,
      postalArea,
      district: mostFrequent(offices.map(({ district }) => district)),
      state: 'Maharashtra',
    };
  });

await writeFile(outputPath, `${JSON.stringify(pincodes, null, 2)}\n`);

console.log(JSON.stringify({
  output: path.relative(projectRoot, outputPath),
  uniquePincodes: pincodes.length,
  postalOfficeRecords,
  duplicatePinsHandled: postalOfficeRecords - pincodes.length,
  missingDistrict: pincodes.filter((record) => !record.district).length,
  missingCity: pincodes.filter((record) => !record.city).length,
}, null, 2));
