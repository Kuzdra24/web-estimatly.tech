"use client";

import Image from "next/image";
import { useState } from "react";
import { ArrowRight } from "lucide-react";

import logo from "@/app/images/LOGO.png";
import { PredictionForm } from "@/components/prediction/prediction-form";
import { PredictionResult } from "@/components/prediction/prediction-result";
import { INITIAL_FORM, type PredictionResponse } from "@/components/prediction/types";
import { Button } from "@/components/ui/button";

export default function Home() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<PredictionResponse | null>(null);

  async function handleSubmit() {
    setError("");
    setResult(null);
    setLoading(true);

    const payload = {
      city: form.city.trim(),
      latitude: Number(form.latitude),
      longitude: Number(form.longitude),
      market_type: form.market_type,
      area: Number(form.area),
      rooms: Number(form.rooms),
      floor: Number(form.floor),
      total_floors: Number(form.total_floors),
      build_year: Number(form.build_year),
      finish_condition: Number(form.finish_condition),
      has_basement: Number(form.has_basement),
      has_garage: Number(form.has_garage),
      has_elevator: Number(form.has_elevator),
      has_balcony: Number(form.has_balcony),
    };

    if (
      !Number.isFinite(payload.latitude) ||
      !Number.isFinite(payload.longitude) ||
      !Number.isFinite(payload.total_floors) ||
      !Number.isFinite(payload.build_year) ||
      !payload.city
    ) {
      setLoading(false);
      setError("Wybierz poprawny adres z podpowiedzi API.");
      return;
    }

    let response: Response;
    let data: PredictionResponse & { error?: string; details?: string };

    try {
      response = await fetch("/api/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      data = (await response.json()) as typeof data;
    } catch {
      setLoading(false);
      setError("Blad polaczenia z serwerem. Sprawdz polaczenie i sprobuj ponownie.");
      return;
    }

    if (!response.ok) {
      setLoading(false);
      setError(data.error || data.details || "Nie udało się pobrać predykcji.");
      return;
    }

    setResult(data);
    setLoading(false);
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/75 backdrop-blur-xl">
        <nav className="mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-3 md:px-8">
          <div className="flex items-center gap-3">
            <span className="text-xl font-semibold tracking-tight">Estimatly</span>
          </div>
          <div className="hidden items-center gap-7 text-sm text-slate-600 md:flex">
            <a href="#jak-to-dziala" className="transition-colors hover:text-slate-900">
              Jak to dziala
            </a>
            <a href="#cennik" className="transition-colors hover:text-slate-900">
              Cennik
            </a>
            <a href="#dla-agentow" className="transition-colors hover:text-slate-900">
              Dla Agentow
            </a>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              className="hidden rounded-xl text-slate-700 hover:bg-slate-100 md:inline-flex"
            >
              Zaloguj
            </Button>
            <Button className="rounded-xl bg-emerald-600 px-4 font-semibold text-white hover:bg-emerald-500">
              Wyprobuj za darmo
            </Button>
          </div>
        </nav>
      </header>

      <main className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-8 md:px-8 md:py-12">
        <section className="space-y-4 pt-2 md:space-y-5">
          <h1 className="max-w-4xl text-4xl font-bold leading-tight tracking-tight text-slate-900 md:text-5xl">
            Sprawdz, ile warte jest Twoje mieszkanie
          </h1>
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-sm font-medium text-emerald-700">
            <span>Model AI gotowy do analizy</span>
            <ArrowRight className="h-4 w-4" />
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-[1.65fr_1fr]">
          <div className="rounded-2xl border border-slate-200 bg-white p-1 shadow-sm">
            <PredictionForm
              value={form}
              loading={loading}
              onChange={setForm}
              onSubmit={handleSubmit}
            />
          </div>
          <div className="space-y-4">
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <Image
                src={logo}
                alt="Estimatly logo"
                className="h-auto w-full object-cover"
                priority
              />
            </div>
            <PredictionResult result={result} error={error} />
            <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-500">
              Wyliczenie uwzglednia lokalizacje, parametry mieszkania i dane historyczne rynku.
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
