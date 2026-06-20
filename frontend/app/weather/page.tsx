"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";

type WeatherResponse = {
  current: {
    temperature_2m: number;
    wind_speed_10m: number;
    relative_humidity_2m: number;
  };
};

const cityPresets = {
  Pune: { latitude: 18.52, longitude: 73.86 },
  Mumbai: { latitude: 19.08, longitude: 72.88 },
  Delhi: { latitude: 28.61, longitude: 77.21 },
};

export default function WeatherPage() {
  const [city, setCity] = useState<keyof typeof cityPresets>("Pune");
  const [weather, setWeather] = useState<WeatherResponse | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const loadWeather = async (event?: FormEvent<HTMLFormElement>) => {
    event?.preventDefault();
    setError("");
    setLoading(true);

    const { latitude, longitude } = cityPresets[city];
    const url = new URL("https://api.open-meteo.com/v1/forecast");
    url.searchParams.set("latitude", String(latitude));
    url.searchParams.set("longitude", String(longitude));
    url.searchParams.set("current", "temperature_2m,relative_humidity_2m,wind_speed_10m");

    try {
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error("Open-Meteo request failed.");
      }

      setWeather((await response.json()) as WeatherResponse);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load weather.");
    } finally {
      setLoading(false);
    }
  };

  const metrics = weather
    ? [
        {
          label: "Temperature",
          value: `${weather.current.temperature_2m}°C`,
          detail: "Current air temperature",
        },
        {
          label: "Humidity",
          value: `${weather.current.relative_humidity_2m}%`,
          detail: "Relative humidity",
        },
        {
          label: "Wind",
          value: `${weather.current.wind_speed_10m} km/h`,
          detail: "10m wind speed",
        },
      ]
    : [];

  return (
    <main className="min-h-screen px-6 py-8 font-sans text-stone-950">
      <section className="mx-auto flex w-full max-w-5xl flex-col gap-6">
        <header className="overflow-hidden rounded-[2.25rem] border border-orange-200/70 bg-white/70 p-6 shadow-[0_24px_70px_rgba(120,53,15,0.14)] backdrop-blur-xl md:p-8">
          <nav className="mb-10 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-orange-400 to-stone-900 text-xl font-black text-white shadow-lg shadow-orange-700/20">
                W
              </div>
              <div>
                <p className="text-sm font-black uppercase tracking-[0.24em] text-orange-600">
                  Weather
                </p>
                <p className="text-sm font-medium text-stone-500">
                  Open-Meteo, no API key required
                </p>
              </div>
            </div>
            <Link
              className="rounded-full bg-stone-950 px-5 py-3 text-sm font-bold text-orange-50 shadow-lg shadow-stone-900/15 hover:bg-stone-800"
              href="/"
            >
              Todos
            </Link>
          </nav>

          <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
            <div>
              <p className="mb-3 text-sm font-black uppercase tracking-[0.28em] text-orange-600">
                Local forecast
              </p>
              <h1 className="max-w-3xl text-5xl font-black leading-[0.92] tracking-[-0.06em] text-stone-900 md:text-7xl">
                Check the sky before you step out.
              </h1>
              <p className="mt-5 max-w-2xl text-base font-medium leading-7 text-stone-600 md:text-lg">
                A simple companion page for current weather using the free Open-Meteo
                forecast API.
              </p>
            </div>

            <form
              className="rounded-[1.75rem] border border-orange-200/80 bg-orange-50/70 p-5"
              onSubmit={loadWeather}
            >
              <label
                className="text-sm font-black uppercase tracking-[0.18em] text-orange-700"
                htmlFor="city"
              >
                Select city
              </label>
              <div className="mt-4 flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
                <select
                  className="min-w-0 flex-1 rounded-2xl border border-orange-200 bg-white/85 px-4 py-4 text-sm font-bold text-stone-900 outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/15"
                  id="city"
                  onChange={(event) => setCity(event.target.value as keyof typeof cityPresets)}
                  value={city}
                >
                  {Object.keys(cityPresets).map((preset) => (
                    <option key={preset}>{preset}</option>
                  ))}
                </select>
                <button
                  className="rounded-2xl bg-gradient-to-br from-orange-500 to-orange-700 px-6 py-4 text-sm font-black text-white shadow-lg shadow-orange-700/25"
                  disabled={loading}
                  type="submit"
                >
                  {loading ? "Checking..." : "Check"}
                </button>
              </div>
            </form>
          </div>
        </header>

        {error ? (
          <p className="rounded-[1.5rem] border border-red-100 bg-red-50/80 px-5 py-4 text-sm font-bold text-red-700 shadow-sm">
            {error}
          </p>
        ) : null}

        <section className="rounded-[2rem] border border-orange-200/70 bg-white/75 p-5 shadow-[0_24px_70px_rgba(120,53,15,0.12)] backdrop-blur-xl md:p-6">
          <div className="mb-5 flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-black uppercase tracking-[0.22em] text-orange-600">
                Current conditions
              </p>
              <h2 className="mt-1 text-2xl font-black tracking-[-0.04em] text-stone-900">
                {weather ? city : "Choose a city"}
              </h2>
            </div>
            <div className="hidden rounded-full bg-orange-100 px-4 py-2 text-sm font-black text-orange-900 sm:block">
              Live fetch
            </div>
          </div>

          {loading ? (
            <p className="rounded-2xl border border-orange-100 bg-orange-50/60 p-5 text-sm font-semibold text-stone-500">
              Fetching the latest weather...
            </p>
          ) : null}

          {!loading && !weather ? (
            <div className="rounded-[1.5rem] border border-dashed border-orange-300 bg-orange-50/60 p-8 text-center">
              <p className="text-lg font-black text-stone-900">No forecast loaded</p>
              <p className="mt-2 text-sm font-medium text-stone-500">
                Pick a city and check the weather.
              </p>
            </div>
          ) : null}

          {weather ? (
            <div className="grid gap-4 md:grid-cols-3">
              {metrics.map((metric) => (
                <article
                  className="rounded-[1.75rem] border border-orange-100 bg-white/80 p-5 shadow-sm"
                  key={metric.label}
                >
                  <p className="text-sm font-bold text-stone-500">{metric.label}</p>
                  <p className="mt-3 text-4xl font-black tracking-[-0.05em] text-stone-900">
                    {metric.value}
                  </p>
                  <p className="mt-3 text-xs font-semibold uppercase tracking-[0.16em] text-orange-700">
                    {metric.detail}
                  </p>
                </article>
              ))}
            </div>
          ) : null}
        </section>
      </section>
    </main>
  );
}
