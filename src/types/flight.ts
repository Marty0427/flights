export interface Airport {
  code: string;
  name: string;
  city: string;
  country: string;
}

export interface FlightSegment {
  origin: Airport;
  destination: Airport;
  departure: string; // ISO 8601
  arrival: string;   // ISO 8601
  carrier: string;
  flightNumber: string;
  duration: number;  // minutes
}

export interface Itinerary {
  id: string;
  price: number;
  currency: string;
  outbound: FlightSegment[];
  inbound?: FlightSegment[];
  deepLink: string;
}

export interface SearchParams {
  origin: string;
  destination: string;
  departureDate: string; // YYYY-MM-DD
  returnDate?: string;
  adults: number;
  currency: string;
  sort: "price" | "duration" | "departure";
}
