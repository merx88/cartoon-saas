"use client";

import { FormEvent, useState } from "react";

type ComicResult = {
  ok: boolean;
  topic: string;
  imageBase64: string;
};

export default function HomePage() {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ComicResult | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!query.trim() || loading) return;

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch("/api/agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query }),
      });

      const data = await res.json();

      if (!res.ok || !data.ok) {
        setError(data.error ?? "An error occurred while generating the comic.");
        return;
      }

      setResult(data);
    } catch (err) {
      console.error(err);
      setError("A network error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-100 flex flex-col items-center justify-center py-10 px-4">
      <div className="w-full max-w-4xl">
        <header className="mb-8 text-center">
          <h1 className="text-3xl font-bold mb-2 text-black">
            The easy way to draw comics
          </h1>
          <p className="text-gray-600 text-sm">
            Just give me a topic. I&apos;ll handle the research and create the
            comic for you.
          </p>
        </header>

        <section className="mb-8 bg-white rounded-2xl shadow-md p-4 md:p-6">
          <form
            onSubmit={handleSubmit}
            className="flex flex-col gap-3 md:flex-row"
          >
            <input
              className="flex-1 border-gray-300 border rounded-xl px-3 py-2 text-sm text-black focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder:text-gray-300"
              placeholder='Ex: "What is Ethereum?"'
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button
              type="submit"
              disabled={loading}
              className="md:w-40 w-full px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold disabled:opacity-60"
            >
              {loading ? "Creating your comic..." : "Create comic"}
            </button>
          </form>

          {error && <div className="mt-3 text-sm text-red-500">{error}</div>}
        </section>

        {loading && (
          <section className="bg-white rounded-2xl shadow-md p-6 text-center text-sm text-gray-500">
            I&apos;m researching and drawing your comic... ⏳
          </section>
        )}

        {result && (
          <section className="bg-white rounded-2xl shadow-md p-6">
            <h2 className="text-2xl font-bold mb-4 text-center text-black">
              {result.topic}
            </h2>

            <div className="w-full flex justify-center">
              <div className="relative w-full max-w-md border rounded-2xl overflow-hidden bg-gray-50">
                <img
                  src={result.imageBase64}
                  alt="Generated comic"
                  className="w-full h-auto"
                />
              </div>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
