import React, { useEffect, useState } from 'react';
import { CloudSun, ExternalLink, Info, Sprout, TrendingDown, TrendingUp, Minus } from 'lucide-react';
import {
  getFarmerHubSampleData,
  type SampleCropAdvisory,
  type SampleMandiPrice,
  type SampleWeatherForecast,
} from '../../shared/data/farmer.ts';
import { OfficialPortalLink } from '../components/OfficialPortalLink.tsx';
import { SkeletonCard } from '../components/motion/MotionPrimitives.tsx';

export const FarmerHubPage: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [weather, setWeather] = useState<SampleWeatherForecast | null>(null);
  const [advisories, setAdvisories] = useState<SampleCropAdvisory[]>([]);
  const [mandiPrices, setMandiPrices] = useState<SampleMandiPrice[]>([]);
  const [seasonFilter, setSeasonFilter] = useState<'All' | 'Kharif' | 'Rabi' | 'Year-round'>('All');

  useEffect(() => {
    let active = true;
    getFarmerHubSampleData().then((data) => {
      if (!active) return;
      setWeather(data.weather);
      setAdvisories(data.advisories);
      setMandiPrices(data.mandiPrices);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const filteredCrops =
    seasonFilter === 'All' ? advisories : advisories.filter((a) => a.season === seasonFilter);

  return (
    <div className="space-y-8">
      <div className="grid items-stretch gap-8 lg:grid-cols-12">
        <div className="flex flex-col justify-center lg:col-span-7">
          <p className="text-xs font-semibold text-[#15803D] dark:text-[#22C55E]">
            Agriculture Advisories · Sample Data Service Layer
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
            Farmer Hub
          </h1>
          <p className="mt-3 text-base text-[var(--text-secondary)]">
            Weather outlook, seasonal crop protection tips, and regional mandi market benchmarks for Vizianagaram and coastal Andhra Pradesh farmers, paired with direct links to official IMD, e-NAM, and PM-KISAN portals.
          </p>

          <div
            role="note"
            className="mt-5 flex items-start gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-xs text-amber-950 dark:text-amber-200"
          >
            <Info className="mt-0.5 h-4 w-4 shrink-0" />
            <p>
              <strong>Sample data:</strong> Weather and mandi figures below are static sample values served from a clean service layer (`shared/data/farmer.ts`) ready to swap with live IMD Mausam or Agmarknet APIs. Do not treat sample figures as live market quotes.
            </p>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] lg:col-span-5">
          <img
            src="/src/assets/images/farmer_mobile_advisory_1795873441253.jpg"
            alt="Farmer in Vizianagaram checking weather and crop advisories on a smartphone beside paddy fields"
            referrerPolicy="no-referrer"
            className="h-56 w-full object-cover lg:h-full"
          />
        </div>
      </div>

      {loading || !weather ? (
        <div className="grid gap-6 md:grid-cols-2">
          <SkeletonCard className="h-56" />
          <SkeletonCard className="h-56" />
        </div>
      ) : (
        <>
          {/* Weather Widget */}
          <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-[var(--text-muted)]">
                  Sample data · {weather.district}, {weather.state}
                </p>
                <h2 className="mt-1 flex items-center gap-2 font-display text-2xl font-bold text-[var(--text-primary)]">
                  <CloudSun className="h-6 w-6 text-[#D95B07]" />
                  District Weather Outlook
                </h2>
              </div>
              <OfficialPortalLink
                href="https://mausam.imd.gov.in/"
                label="IMD Mausam Official Portal"
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] px-3.5 text-xs font-semibold text-[#0F766E] hover:bg-[var(--bg-surface-muted)] dark:text-[#2DD4BF]"
              >
                Live IMD Mausam
                <ExternalLink className="h-3.5 w-3.5" />
              </OfficialPortalLink>
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-12">
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-5 lg:col-span-5">
                <div className="flex items-baseline gap-3">
                  <span className="font-mono-tabular text-5xl font-bold text-[var(--text-primary)]">
                    {weather.temperatureC}°C
                  </span>
                  <span className="text-sm font-medium text-[var(--text-secondary)]">
                    {weather.condition}
                  </span>
                </div>
                <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-xs text-[var(--text-secondary)] font-mono-tabular">
                  <span>Humidity: {weather.humidityPct}%</span>
                  <span>Wind: {weather.windKmph} km/h</span>
                  <span>Rain chance: {weather.rainfallChancePct}%</span>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)]">
                  <strong>Field Advisory (Sample):</strong> {weather.advisoryNote}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-5 lg:col-span-7">
                {weather.daily.map((d) => (
                  <div
                    key={d.day}
                    className="flex flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5 text-center"
                  >
                    <p className="text-xs font-semibold text-[var(--text-primary)]">{d.day}</p>
                    <p className="mt-2 font-mono-tabular text-lg font-bold text-[var(--text-primary)]">
                      {d.highC}° / {d.lowC}°
                    </p>
                    <p className="mt-1 text-[11px] text-[#0F766E] dark:text-[#2DD4BF] font-mono-tabular">
                      Rain {d.rainPct}%
                    </p>
                    <p className="mt-1 text-[11px] text-[var(--text-muted)]">{d.summary}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Crop Advisories */}
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs text-[var(--text-muted)]">Sample data · Agromet Reference</p>
                <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">
                  Seasonal Crop Advisories
                </h2>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(['All', 'Kharif', 'Rabi', 'Year-round'] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSeasonFilter(s)}
                    className={`min-h-[38px] rounded-lg px-3.5 text-xs font-semibold transition ${
                      seasonFilter === s
                        ? 'bg-[#15803D] text-white'
                        : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              {filteredCrops.map((crop) => (
                <article
                  key={crop.id}
                  className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6"
                >
                  <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-[#15803D] dark:text-[#22C55E]">
                      <Sprout className="h-3.5 w-3.5" />
                      {crop.season} · Sample data
                    </span>
                    <span>{crop.stage}</span>
                  </div>
                  <h3 className="mt-2 font-display text-lg font-semibold text-[var(--text-primary)]">
                    {crop.crop}
                  </h3>
                  <dl className="mt-4 space-y-2.5 text-sm text-[var(--text-secondary)]">
                    <div>
                      <dt className="text-xs font-semibold text-[var(--text-primary)]">Irrigation</dt>
                      <dd>{crop.irrigationTip}</dd>
                    </div>
                    <div>
                      <dt className="text-xs font-semibold text-[var(--text-primary)]">Pest Watch</dt>
                      <dd>{crop.pestWatch}</dd>
                    </div>
                    <div>
                      <dt className="text-xs font-semibold text-[var(--text-primary)]">Soil & Nutrients</dt>
                      <dd>{crop.fertilizerTip}</dd>
                    </div>
                  </dl>
                </article>
              ))}
            </div>
          </section>

          {/* Mandi Market Prices Table */}
          <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs text-[var(--text-muted)]">
                  Sample data (₹ per Quintal) · Verify live bids on e-NAM
                </p>
                <h2 className="mt-1 font-display text-2xl font-bold text-[var(--text-primary)]">
                  Regional Mandi Price Benchmarks
                </h2>
              </div>
              <OfficialPortalLink
                href="https://www.enam.gov.in/"
                label="e-NAM Official Portal"
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] px-3.5 text-xs font-semibold text-[#D95B07] hover:bg-[var(--bg-surface-muted)] dark:text-[#F97316]"
              >
                Check Official e-NAM Portal
                <ExternalLink className="h-3.5 w-3.5" />
              </OfficialPortalLink>
            </div>

            <div className="mt-5 overflow-x-auto">
              <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] text-xs text-[var(--text-muted)]">
                    <th className="py-3 pr-4 font-semibold">Commodity</th>
                    <th className="py-3 pr-4 font-semibold">Market (Sample)</th>
                    <th className="py-3 pr-4 text-right font-semibold">Min (₹/q)</th>
                    <th className="py-3 pr-4 text-right font-semibold">Modal (₹/q)</th>
                    <th className="py-3 pr-4 text-right font-semibold">Max (₹/q)</th>
                    <th className="py-3 text-right font-semibold">Sample Trend</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {mandiPrices.map((row) => (
                    <tr key={row.id} className="hover:bg-[var(--bg-canvas)]">
                      <td className="py-3.5 pr-4">
                        <p className="font-semibold text-[var(--text-primary)]">{row.commodity}</p>
                        <p className="text-xs text-[var(--text-muted)]">{row.variety}</p>
                      </td>
                      <td className="py-3.5 pr-4 text-[var(--text-secondary)]">{row.market}</td>
                      <td className="py-3.5 pr-4 text-right font-mono-tabular text-[var(--text-secondary)]">
                        ₹{row.minPricePerQuintal.toLocaleString('en-IN')}
                      </td>
                      <td className="py-3.5 pr-4 text-right font-mono-tabular font-semibold text-[var(--text-primary)]">
                        ₹{row.modalPricePerQuintal.toLocaleString('en-IN')}
                      </td>
                      <td className="py-3.5 pr-4 text-right font-mono-tabular text-[var(--text-secondary)]">
                        ₹{row.maxPricePerQuintal.toLocaleString('en-IN')}
                      </td>
                      <td className="py-3.5 text-right">
                        {row.trend === 'up' && (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#15803D] dark:text-[#22C55E]">
                            <TrendingUp className="h-3.5 w-3.5" /> Firm
                          </span>
                        )}
                        {row.trend === 'down' && (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 dark:text-red-400">
                            <TrendingDown className="h-3.5 w-3.5" /> Soft
                          </span>
                        )}
                        {row.trend === 'steady' && (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--text-muted)]">
                            <Minus className="h-3.5 w-3.5" /> Steady
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
};
