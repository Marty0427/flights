import { Suspense } from "react";
import Link from "next/link";
import type { SearchParams } from "@/types/flight";
import { searchFlights } from "@/lib/api";
import SearchForm from "@/components/SearchForm";
import FlightCard from "@/components/FlightCard";

interface PageProps {
  searchParams: Promise<Record<string, string>>;
}

async function Results({ params }: { params: SearchParams }) {
  const itineraries = await searchFlights(params);

  if (itineraries.length === 0) {
    return (
      <p className="text-center text-gray-500 py-12">
        No flights found. Try different dates or airports.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      <p className="text-sm text-gray-500">{itineraries.length} result{itineraries.length !== 1 ? "s" : ""}</p>
      {itineraries.map((it) => (
        <FlightCard key={it.id} itinerary={it} />
      ))}
    </div>
  );
}

export default async function ResultsPage({ searchParams }: PageProps) {
  const sp = await searchParams;

  const params: SearchParams = {
    origin: sp.origin ?? "",
    destination: sp.destination ?? "",
    departureDate: sp.departureDate ?? "",
    returnDate: sp.returnDate,
    adults: Number(sp.adults ?? 1),
    currency: sp.currency ?? "EUR",
    sort: (sp.sort as SearchParams["sort"]) ?? "price",
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-sky-100 px-4 py-8">
      <div className="mx-auto max-w-2xl space-y-6">
        {/* Back + search form */}
        <div className="flex items-center gap-3">
          <Link href="/" className="shrink-0 text-sm text-blue-600 hover:underline">
            ← Back
          </Link>
          <h2 className="text-lg font-bold text-gray-800">
            {params.origin} → {params.destination}
          </h2>
        </div>

        <div className="rounded-2xl bg-white p-5 shadow-lg">
          <SearchForm defaults={params} />
        </div>

        {/* Results */}
        <Suspense
          fallback={
            <p className="text-center text-gray-500 animate-pulse py-12">Searching flights…</p>
          }
        >
          <Results params={params} />
        </Suspense>
      </div>
    </main>
  );
}
