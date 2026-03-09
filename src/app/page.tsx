import SearchForm from "@/components/SearchForm";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-blue-50 to-sky-100 px-4">
      <div className="w-full max-w-2xl space-y-6">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-4xl font-extrabold tracking-tight text-gray-900">
            ✈ Cheap Flights
          </h1>
          <p className="mt-2 text-gray-500">Find the best fares across hundreds of airlines</p>
        </div>

        {/* Search card */}
        <div className="rounded-2xl bg-white p-6 shadow-lg">
          <SearchForm />
        </div>
      </div>
    </main>
  );
}
