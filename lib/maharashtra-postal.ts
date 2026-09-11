import pincodeMaster from '@/data/maharashtra-pincodes.json';

export type MaharashtraPostalLocation = {
  pincode: string;
  city: string;
  postalArea: string[];
  district: string;
  state: 'Maharashtra';
};

export const maharashtraPostalLocations = pincodeMaster as MaharashtraPostalLocation[];

const locationsByPincode = new Map(
  maharashtraPostalLocations.map((location) => [location.pincode, location])
);

const searchableLocations = maharashtraPostalLocations.map((location) => ({
  location,
  searchText: [location.pincode, location.city, ...location.postalArea, location.district]
    .join(' ')
    .toLocaleLowerCase('en-IN'),
}));

export function findMaharashtraLocationsByPincode(pincode: string) {
  const location = locationsByPincode.get(pincode);
  return location ? [location] : [];
}

function normalizedWords(value: string) {
  return value.toLocaleLowerCase('en-IN').replace(/[^a-z0-9]+/g, ' ').trim();
}

function isMainPostOffice(postalArea: string) {
  return /(?:\bH\.O|\bS\.O|\bGPO\b)$/i.test(postalArea.trim());
}

/**
 * Limits checkout choices to the main/local post offices. Branch offices stay
 * in the master for search and future use, but are not shown by default.
 */
export function getCheckoutPostalAreas(location: MaharashtraPostalLocation) {
  const city = normalizedWords(location.city);
  const cityMatch = (postalArea: string) => city.length > 2 && normalizedWords(postalArea).includes(city);
  const preferred = location.postalArea.filter((postalArea) => isMainPostOffice(postalArea) || cityMatch(postalArea));
  const candidates = preferred.length ? preferred : location.postalArea.filter(cityMatch);
  const fallback = candidates.length ? candidates : location.postalArea.slice(0, 1);

  return [...fallback].sort((left, right) => {
    const score = (postalArea: string) =>
      (cityMatch(postalArea) ? 2 : 0) + (isMainPostOffice(postalArea) ? 1 : 0);
    return score(right) - score(left) || left.localeCompare(right, 'en-IN');
  });
}

export function searchMaharashtraPostalLocations(query: string, limit = 75) {
  const normalizedQuery = query.trim().toLocaleLowerCase('en-IN');
  if (!normalizedQuery) return [];

  return searchableLocations
    .filter(({ searchText }) => searchText.includes(normalizedQuery))
    .slice(0, limit)
    .map(({ location }) => location);
}
