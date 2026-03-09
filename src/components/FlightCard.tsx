import type { Itinerary, FlightSegment } from "@/types/flight";
import { formatTime, formatDate, formatDuration, formatPrice, stopLabel } from "@/lib/utils";

function SegmentRow({ segments, label }: { segments: FlightSegment[]; label: string }) {
  const first = segments[0];
  const last = segments[segments.length - 1];

  return (
    <div className="flex items-center gap-4">
      <span className="w-16 shrink-0 text-xs font-medium text-gray-400 uppercase">{label}</span>
      <div className="flex flex-1 items-center gap-3">
        {/* Departure */}
        <div className="text-center">
          <p className="text-lg font-bold tabular-nums">{formatTime(first.departure)}</p>
          <p className="text-xs text-gray-500">{first.origin.code}</p>
        </div>

        {/* Duration / stops */}
        <div className="flex flex-1 flex-col items-center gap-0.5">
          <p className="text-xs text-gray-400">{formatDuration(segments.reduce((s, seg) => s + seg.duration, 0))}</p>
          <div className="relative w-full">
            <hr className="border-gray-200" />
            {segments.length > 1 &&
              segments.slice(0, -1).map((_, i) => (
                <span
                  key={i}
                  className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-2 w-2 rounded-full border-2 border-blue-400 bg-white"
                />
              ))}
          </div>
          <p className="text-xs text-gray-400">{stopLabel(segments.length)}</p>
        </div>

        {/* Arrival */}
        <div className="text-center">
          <p className="text-lg font-bold tabular-nums">{formatTime(last.arrival)}</p>
          <p className="text-xs text-gray-500">{last.destination.code}</p>
        </div>

        {/* Carrier */}
        <p className="hidden w-10 shrink-0 text-center text-xs font-medium text-gray-400 sm:block">
          {first.carrier}
        </p>
      </div>
    </div>
  );
}

export default function FlightCard({ itinerary }: { itinerary: Itinerary }) {
  const departure = itinerary.outbound[0].departure;

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition-shadow hover:shadow-md sm:flex-row sm:items-center">
      {/* Flight info */}
      <div className="flex flex-1 flex-col gap-3">
        <p className="text-xs text-gray-400">{formatDate(departure)}</p>
        <SegmentRow segments={itinerary.outbound} label="Out" />
        {itinerary.inbound && itinerary.inbound.length > 0 && (
          <SegmentRow segments={itinerary.inbound} label="Ret" />
        )}
      </div>

      {/* Price + CTA */}
      <div className="flex shrink-0 flex-col items-end gap-2 border-t border-gray-100 pt-4 sm:border-t-0 sm:border-l sm:pl-5 sm:pt-0">
        <p className="text-2xl font-extrabold text-blue-600">
          {formatPrice(itinerary.price, itinerary.currency)}
        </p>
        <p className="text-xs text-gray-400">per person</p>
        <a
          href={itinerary.deepLink}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-xl bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
        >
          Book
        </a>
      </div>
    </div>
  );
}
