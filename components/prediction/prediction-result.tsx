import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { PredictionResponse } from "@/components/prediction/types";

const CURRENCY_FORMATTER = new Intl.NumberFormat("pl-PL", {
  style: "currency",
  currency: "PLN",
  maximumFractionDigits: 0,
});

function formatPrice(value: number) {
  return CURRENCY_FORMATTER.format(value);
}

type PredictionResultProps = {
  result: PredictionResponse | null;
  error: string;
};

export function PredictionResult({ result, error }: PredictionResultProps) {
  const rmae = 0.13;
  const lower = result ? Math.max(0, result.predicted_price * (1 - rmae)) : 0;
  const upper = result ? result.predicted_price * (1 + rmae) : 0;
  const marketPosition =
    result && upper > lower
      ? Math.round(((result.predicted_price - lower) / (upper - lower)) * 100)
      : 50;

  return (
    <Card className="overflow-hidden rounded-2xl border border-slate-200 bg-linear-to-br from-white via-slate-50 to-emerald-50 shadow-2xl shadow-slate-900/5">
      <CardHeader>
        <CardTitle>Wynik predykcji</CardTitle>
        <CardDescription>Widełki cenowe sa liczone automatycznie.</CardDescription>
      </CardHeader>
      <CardContent>
        {error ? (
          <p className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>
        ) : null}

        {result ? (
          <div className="space-y-5">
            <div className="rounded-xl border border-white/70 bg-white/80 p-4 text-center shadow-sm">
              <p className="text-sm text-slate-500">Cena prognozowana</p>
              <p className="mt-1 text-4xl font-bold tracking-tight text-[#0F172A] md:text-5xl">
                {formatPrice(result.predicted_price)}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white/80 p-4">
              <p className="text-sm text-slate-500">Przedzial cenowy</p>
              <p className="text-lg font-medium text-slate-900">
                {formatPrice(lower)} - {formatPrice(upper)}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white/80 p-4">
              <p className="text-sm font-medium text-slate-700">Market Position</p>
              <div className="relative mt-3">
                <span className="absolute left-0 top-1/2 z-10 h-3 w-3 -translate-y-1/2 rounded-full border border-slate-300 bg-white" />
                <span className="absolute right-0 top-1/2 z-10 h-3 w-3 -translate-y-1/2 rounded-full border border-slate-300 bg-white" />
                <span className="absolute left-1/2 top-1/2 z-10 h-4 w-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-slate-500/70" />
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full rounded-full bg-linear-to-r from-sky-500 to-emerald-500"
                    style={{ width: `${marketPosition}%` }}
                  />
                </div>
              </div>
              <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
                <span>{formatPrice(lower)}</span>
                <span>{formatPrice(upper)}</span>
              </div>
              <p className="mt-1 text-center text-xs text-slate-500">
                Pozycja ceny: {formatPrice(result.predicted_price)}
              </p>
            </div>
            <p className="text-sm text-slate-600">
              Liczba cech modelu:{" "}
              <span className="font-semibold text-slate-900">{result.model_features_count}</span>
            </p>
          </div>
        ) : (
          <p className="text-sm text-slate-500">Uzupelnij formularz i kliknij Wylicz cene.</p>
        )}
      </CardContent>
    </Card>
  );
}
