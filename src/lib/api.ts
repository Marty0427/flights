import type { Itinerary, SearchParams } from "@/types/flight";

/**
 * Kiwi Tequila API client.
 * Sign up at https://tequila.kiwi.com to get a free API key.
 * Set TEQUILA_API_KEY in .env.local to enable live search.
 */
const TEQUILA_BASE = "https://api.tequila.kiwi.com/v2";

export async function searchFlights(params: SearchParams): Promise<Itinerary[]> {
  const apiKey = process.env.TEQUILA_API_KEY;

  if (!apiKey) {
    console.warn("TEQUILA_API_KEY not set — returning mock data");
    return getMockResults(params);
  }

  const query = new URLSearchParams({
    fly_from: params.origin,
    fly_to: params.destination,
    date_from: formatDate(params.departureDate),
    date_to: formatDate(params.departureDate),
    adults: String(params.adults),
    curr: params.currency,
    sort: params.sort === "price" ? "price" : params.sort === "duration" ? "duration" : "date",
    limit: "20",
    ...(params.returnDate && {
      return_from: formatDate(params.returnDate),
      return_to: formatDate(params.returnDate),
    }),
  });

  const res = await fetch(`${TEQUILA_BASE}/search?${query}`, {
    headers: { apikey: apiKey },
    next: { revalidate: 300 }, // cache 5 minutes
  });

  if (!res.ok) {
    throw new Error(`Tequila API error: ${res.status} ${res.statusText}`);
  }

  const data = await res.json();
  return (data.data ?? []).map(mapTequilaResult);
}

function formatDate(iso: string): string {
  // Tequila expects DD/MM/YYYY
  const [year, month, day] = iso.split("-");
  return `${day}/${month}/${year}`;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapTequilaResult(item: any): Itinerary {
  return {
    id: item.id,
    price: item.price,
    currency: item.currency ?? "EUR",
    deepLink: item.deep_link,
    outbound: (item.route ?? [])
      .filter((s: any) => s.return === 0)
      .map(mapSegment),
    inbound: (item.route ?? [])
      .filter((s: any) => s.return === 1)
      .map(mapSegment)
      .slice(0) || undefined,
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapSegment(s: any) {
  return {
    origin: { code: s.flyFrom, name: s.cityFrom, city: s.cityFrom, country: s.countryFrom?.name ?? "" },
    destination: { code: s.flyTo, name: s.cityTo, city: s.cityTo, country: s.countryTo?.name ?? "" },
    departure: new Date(s.dTime * 1000).toISOString(),
    arrival: new Date(s.aTime * 1000).toISOString(),
    carrier: s.airline,
    flightNumber: `${s.airline}${s.flight_no}`,
    duration: Math.round(s.duration?.departure / 60 ?? 0),
  };
}

function getMockResults(params: SearchParams): Itinerary[] {
  const carriers = ["FR", "W6", "OK", "QS"];
  const prices = [49, 79, 89, 119, 139, 159];

  return prices.map((price, i) => ({
    id: `mock-${i}`,
    price,
    currency: params.currency,
    deepLink: "#",
    outbound: [
      {
        origin: { code: params.origin, name: params.origin, city: params.origin, country: "" },
        destination: { code: params.destination, name: params.destination, city: params.destination, country: "" },
        departure: `${params.departureDate}T0${6 + i}:00:00`,
        arrival: `${params.departureDate}T0${8 + i}:30:00`,
        carrier: carriers[i % carriers.length],
        flightNumber: `${carriers[i % carriers.length]}${100 + i}`,
        duration: 90 + i * 15,
      },
    ],
    inbound: params.returnDate
      ? [
          {
            origin: { code: params.destination, name: params.destination, city: params.destination, country: "" },
            destination: { code: params.origin, name: params.origin, city: params.origin, country: "" },
            departure: `${params.returnDate}T1${4 + i}:00:00`,
            arrival: `${params.returnDate}T1${6 + i}:30:00`,
            carrier: carriers[i % carriers.length],
            flightNumber: `${carriers[i % carriers.length]}${200 + i}`,
            duration: 90 + i * 15,
          },
        ]
      : undefined,
  }));
}
