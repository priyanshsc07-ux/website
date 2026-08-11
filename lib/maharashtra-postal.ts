import postalLocations from '@/data/maharashtra-postal-locations.json';

export type MaharashtraPostalLocation = {
  pincode: string;
  postOfficeName: string;
  officeType: string;
  deliveryStatus: string;
  district: string;
  state: string;
  circle: string;
  region: string;
  division: string;
  latitude: string;
  longitude: string;
};

export const maharashtraPostalLocations = postalLocations as MaharashtraPostalLocation[];

const locationsByPincode = new Map<string, MaharashtraPostalLocation[]>();
const searchableLocations = maharashtraPostalLocations.map((location) => ({
  location,
  searchText: [
    location.pincode,
    location.postOfficeName,
    location.district,
    location.division,
    location.region,
    location.circle,
  ].join(' ').toLocaleLowerCase(),
}));

for (const location of maharashtraPostalLocations) {
  const matches = locationsByPincode.get(location.pincode) ?? [];
  matches.push(location);
  locationsByPincode.set(location.pincode, matches);
}

export function findMaharashtraLocationsByPincode(pincode: string) {
  return locationsByPincode.get(pincode) ?? [];
}

export function searchMaharashtraPostalLocations(query: string, limit = 75) {
  const normalizedQuery = query.trim().toLocaleLowerCase();
  if (!normalizedQuery) return [];

  return searchableLocations
    .filter(({ searchText }) => searchText.includes(normalizedQuery))
    .slice(0, limit)
    .map(({ location }) => location);
}
