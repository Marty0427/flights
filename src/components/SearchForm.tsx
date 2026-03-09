"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { SearchParams } from "@/types/flight";

const CURRENCIES = ["EUR", "CZK", "USD", "GBP", "PLN"];

export default function SearchForm({ defaults }: { defaults?: Partial<SearchParams> }) {
  const router = useRouter();

  const today = new Date().toISOString().split("T")[0];

  const [form, setForm] = useState<SearchParams>({
    origin: defaults?.origin ?? "",
    destination: defaults?.destination ?? "",
    departureDate: defaults?.departureDate ?? today,
    returnDate: defaults?.returnDate ?? "",
    adults: defaults?.adults ?? 1,
    currency: defaults?.currency ?? "EUR",
    sort: defaults?.sort ?? "price",
  });

  const [tripType, setTripType] = useState<"one-way" | "return">(
    defaults?.returnDate ? "return" : "one-way"
  );

  function set<K extends keyof SearchParams>(key: K, value: SearchParams[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams({
      origin: form.origin.toUpperCase(),
      destination: form.destination.toUpperCase(),
      departureDate: form.departureDate,
      adults: String(form.adults),
      currency: form.currency,
      sort: form.sort,
      ...(tripType === "return" && form.returnDate ? { returnDate: form.returnDate } : {}),
    });
    router.push(`/results?${params}`);
  }

  return (
    <form onSubmit={handleSubmit} className="w-full space-y-4">
      {/* Trip type */}
      <div className="flex gap-4 text-sm font-medium">
        {(["one-way", "return"] as const).map((type) => (
          <label key={type} className="flex items-center gap-1.5 cursor-pointer">
            <input
              type="radio"
              name="tripType"
              value={type}
              checked={tripType === type}
              onChange={() => setTripType(type)}
              className="accent-blue-600"
            />
            {type === "one-way" ? "One way" : "Return"}
          </label>
        ))}
      </div>

      {/* Route + dates */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">From</label>
          <input
            type="text"
            placeholder="e.g. PRG"
            value={form.origin}
            onChange={(e) => set("origin", e.target.value.toUpperCase())}
            maxLength={3}
            required
            className="input-field"
          />
        </div>
        <div className="space-y-1">
          <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">To</label>
          <input
            type="text"
            placeholder="e.g. BCN"
            value={form.destination}
            onChange={(e) => set("destination", e.target.value.toUpperCase())}
            maxLength={3}
            required
            className="input-field"
          />
        </div>
        <div className="space-y-1">
          <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">Departure</label>
          <input
            type="date"
            value={form.departureDate}
            min={today}
            onChange={(e) => set("departureDate", e.target.value)}
            required
            className="input-field"
          />
        </div>
        {tripType === "return" && (
          <div className="space-y-1">
            <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">Return</label>
            <input
              type="date"
              value={form.returnDate ?? ""}
              min={form.departureDate}
              onChange={(e) => set("returnDate", e.target.value)}
              required={tripType === "return"}
              className="input-field"
            />
          </div>
        )}
      </div>

      {/* Options row */}
      <div className="grid grid-cols-3 gap-3">
        <div className="space-y-1">
          <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">Passengers</label>
          <select
            value={form.adults}
            onChange={(e) => set("adults", Number(e.target.value))}
            className="input-field"
          >
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <option key={n} value={n}>{n} adult{n > 1 ? "s" : ""}</option>
            ))}
          </select>
        </div>
        <div className="space-y-1">
          <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">Currency</label>
          <select
            value={form.currency}
            onChange={(e) => set("currency", e.target.value)}
            className="input-field"
          >
            {CURRENCIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div className="space-y-1">
          <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">Sort by</label>
          <select
            value={form.sort}
            onChange={(e) => set("sort", e.target.value as SearchParams["sort"])}
            className="input-field"
          >
            <option value="price">Cheapest</option>
            <option value="duration">Fastest</option>
            <option value="departure">Earliest</option>
          </select>
        </div>
      </div>

      <button
        type="submit"
        className="w-full rounded-xl bg-blue-600 py-3 text-sm font-semibold text-white hover:bg-blue-700 active:bg-blue-800 transition-colors"
      >
        Search flights
      </button>
    </form>
  );
}
