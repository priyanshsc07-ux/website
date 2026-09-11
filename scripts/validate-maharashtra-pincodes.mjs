import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dataPath = path.join(projectRoot, 'data', 'maharashtra-pincodes.json');
const records = JSON.parse(await readFile(dataPath, 'utf8'));
const sourcePath = process.argv[2];

if (!Array.isArray(records)) throw new Error('Maharashtra PIN master must be a JSON array.');

const pincodes = new Set();
let postalOfficeRecords = 0;
let missingDistrict = 0;
let missingCity = 0;

for (const record of records) {
  if (!record || typeof record !== 'object') throw new Error('Each PIN master entry must be an object.');
  if (typeof record.pincode !== 'string' || !/^\d{6}$/.test(record.pincode)) throw new Error(`Invalid PIN: ${record.pincode}`);
  if (pincodes.has(record.pincode)) throw new Error(`Duplicate grouped PIN: ${record.pincode}`);
  if (record.state !== 'Maharashtra') throw new Error(`Invalid state for ${record.pincode}: ${record.state}`);
  if (!Array.isArray(record.postalArea) || !record.postalArea.length || record.postalArea.some((area) => typeof area !== 'string' || !area.trim())) {
    throw new Error(`Invalid postalArea for ${record.pincode}`);
  }

  pincodes.add(record.pincode);
  postalOfficeRecords += record.postalArea.length;
  if (typeof record.district !== 'string' || !record.district.trim()) missingDistrict += 1;
  if (typeof record.city !== 'string' || !record.city.trim()) missingCity += 1;
}

const report = {
  totalUniqueMaharashtraPincodes: records.length,
  totalPostalOfficeRecords: postalOfficeRecords,
  duplicatePinsHandled: postalOfficeRecords - records.length,
  recordsWithMissingDistrict: missingDistrict,
  recordsWithMissingCity: missingCity,
};

if (sourcePath) {
  const sourceRecords = JSON.parse((await readFile(sourcePath, 'utf8')).replace(/^\uFEFF/, ''));
  if (!Array.isArray(sourceRecords)) throw new Error('Validation source must be an array of official postal-office records.');

  const officialMaharashtraRecords = sourceRecords.filter((record) =>
    String(record.state ?? record.statename ?? '').trim().toLocaleUpperCase('en-IN') === 'MAHARASHTRA'
  );
  const officialPincodes = new Set(officialMaharashtraRecords.map((record) => String(record.pincode).trim()));
  report.totalPostalOfficeRecords = officialMaharashtraRecords.length;
  report.duplicatePinsHandled = officialMaharashtraRecords.length - officialPincodes.size;
  report.deduplicatedRepeatedPostalOfficeRows = officialMaharashtraRecords.length - postalOfficeRecords;
}

console.log(JSON.stringify(report, null, 2));
if (missingDistrict || missingCity) process.exitCode = 1;
