"use client";

import { type ComponentType, useEffect, useState } from "react";
import { Building2, CarFront, Flower2, Home, Layers, MapPin, Ruler, Warehouse } from "lucide-react";

import { AddressAutocomplete } from "@/components/prediction/address-autocomplete";
import type { GeocodeSuggestion, PredictionFormState } from "@/components/prediction/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

type PredictionFormProps = {
  value: PredictionFormState;
  loading: boolean;
  onChange: (next: PredictionFormState) => void;
  onSubmit: () => void;
};

function Field({
  label,
  value,
  onChange,
  type = "text",
  min,
  max,
  step,
  required,
  icon: Icon,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  min?: number;
  max?: number;
  step?: string;
  required?: boolean;
  icon?: ComponentType<{ className?: string }>;
}) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <div className="relative">
        {Icon ? (
          <Icon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        ) : null}
        <Input
          type={type}
          value={value}
          min={min}
          max={max}
          step={step}
          required={required}
          className={cn("h-12 rounded-xl border-slate-300", Icon ? "pl-10" : "")}
          onChange={(event) => onChange(event.target.value)}
        />
      </div>
    </div>
  );
}

function FeatureToggle({
  label,
  description,
  checked,
  onCheckedChange,
  icon: Icon,
}: {
  label: string;
  description: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  icon: ComponentType<{ className?: string }>;
}) {
  return (
    <button
      type="button"
      onClick={() => onCheckedChange(!checked)}
      className={cn(
        "flex w-full items-start gap-3 rounded-xl border p-3 text-left transition-all",
        checked
          ? "border-emerald-300 bg-emerald-50 shadow-sm"
          : "border-slate-200 bg-white hover:border-slate-300",
      )}
    >
      <span
        className={cn(
          "mt-0.5 rounded-lg p-2",
          checked ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-500",
        )}
      >
        <Icon className="h-4 w-4" />
      </span>
      <span className="flex-1">
        <span className="block text-sm font-medium text-slate-900">{label}</span>
        <span className="block text-xs text-slate-500">{description}</span>
      </span>
    </button>
  );
}

function SelectField({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: Array<{ value: string; label: string }>;
}) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

export function PredictionForm({
  value,
  loading,
  onChange,
  onSubmit,
}: PredictionFormProps) {
  const [addressLoading, setAddressLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<GeocodeSuggestion[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [addressError, setAddressError] = useState("");

  useEffect(() => {
    const query = value.addressQuery.trim();

    if (query.length < 3) {
      setSuggestions([]);
      setAddressLoading(false);
      setAddressError("");
      return;
    }

    const controller = new AbortController();
    const timeout = setTimeout(async () => {
      setAddressLoading(true);
      setAddressError("");
      try {
        const response = await fetch(
          `/api/geocode?query=${encodeURIComponent(query)}`,
          { signal: controller.signal },
        );
        const data = (await response.json()) as {
          suggestions?: GeocodeSuggestion[];
          error?: string;
        };
        setSuggestions(data.suggestions ?? []);
        setAddressError(response.ok ? (data.error ?? "") : "Blad pobierania podpowiedzi.");
      } catch {
        setSuggestions([]);
        setAddressError("Blad polaczenia z API geocoding.");
      } finally {
        setAddressLoading(false);
      }
    }, 650);

    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [value.addressQuery]);

  return (
    <Card className="rounded-2xl border-0 shadow-none">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MapPin className="h-5 w-5 text-slate-700" />
          Dane nieruchomosci
        </CardTitle>
        <CardDescription>
          Wybierz adres z podpowiedzi. Wspolrzedne sa uzupelniane automatycznie.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-7">
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <div className="h-px flex-1 bg-slate-200" />
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Lokalizacja</p>
            <div className="h-px flex-1 bg-slate-200" />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <AddressAutocomplete
              value={value.addressQuery}
              loading={addressLoading}
              suggestions={showSuggestions ? suggestions : []}
              error={showSuggestions ? addressError : ""}
              isOpen={showSuggestions}
              onFocus={() => setShowSuggestions(true)}
              onBlur={() => setTimeout(() => setShowSuggestions(false), 120)}
              onChange={(addressQuery) => onChange({ ...value, addressQuery })}
              onSelect={(suggestion) =>
                onChange({
                  ...value,
                  addressQuery: suggestion.displayName,
                  city: suggestion.city || value.city,
                  latitude: String(suggestion.latitude),
                  longitude: String(suggestion.longitude),
                })
              }
            />
            <Field
              label="Miasto"
              value={value.city}
              icon={Building2}
              onChange={(city) => onChange({ ...value, city })}
              required
            />
            <SelectField
              label="Rynek"
              value={value.market_type}
              onChange={(market_type) =>
                onChange({
                  ...value,
                  market_type: market_type as PredictionFormState["market_type"],
                })
              }
              options={[
                { value: "primary", label: "Pierwotny" },
                { value: "secondary", label: "Wtorny" },
              ]}
            />
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <div className="h-px flex-1 bg-slate-200" />
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Parametry fizyczne
            </p>
            <div className="h-px flex-1 bg-slate-200" />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <Field
              label="Metraz (m2)"
              type="number"
              min={1}
              step="0.1"
              required
              icon={Ruler}
              value={value.area}
              onChange={(area) => onChange({ ...value, area })}
            />
            <Field
              label="Liczba pokoi"
              type="number"
              min={1}
              required
              icon={Home}
              value={value.rooms}
              onChange={(rooms) => onChange({ ...value, rooms })}
            />
            <Field
              label="Pietro"
              type="number"
              min={0}
              required
              icon={Layers}
              value={value.floor}
              onChange={(floor) => onChange({ ...value, floor })}
            />
            <Field
              label="Liczba pieter"
              type="number"
              min={1}
              required
              icon={Building2}
              value={value.total_floors}
              onChange={(total_floors) => onChange({ ...value, total_floors })}
            />
            <Field
              label="Rok budowy"
              type="number"
              min={1850}
              required
              icon={Building2}
              value={value.build_year}
              onChange={(build_year) => onChange({ ...value, build_year })}
            />
            <SelectField
              label="Stan mieszkania"
              value={value.finish_condition}
              onChange={(finish_condition) => onChange({ ...value, finish_condition })}
              options={[
                { value: "1", label: "Do remontu" },
                { value: "2", label: "Do odswiezenia" },
                { value: "3", label: "Dobry" },
              ]}
            />
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <div className="h-px flex-1 bg-slate-200" />
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Dodatki</p>
            <div className="h-px flex-1 bg-slate-200" />
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            <FeatureToggle
              label="Piwnica / komorka"
              description="Dodatkowa przestrzen przechowywania"
              icon={Warehouse}
              checked={value.has_basement}
              onCheckedChange={(has_basement) => onChange({ ...value, has_basement })}
            />
            <FeatureToggle
              label="Miejsce postojowe / garaz"
              description="Prywatne miejsce parkingowe"
              icon={CarFront}
              checked={value.has_garage}
              onCheckedChange={(has_garage) => onChange({ ...value, has_garage })}
            />
            <FeatureToggle
              label="Winda"
              description="Budynek z dostepem do windy"
              icon={Layers}
              checked={value.has_elevator}
              onCheckedChange={(has_elevator) => onChange({ ...value, has_elevator })}
            />
            <FeatureToggle
              label="Balkon"
              description="Przestrzen zewnetrzna dla mieszkania"
              icon={Flower2}
              checked={value.has_balcony}
              onCheckedChange={(has_balcony) => onChange({ ...value, has_balcony })}
            />
          </div>
        </div>

        <Button
          className="mt-2 h-12 w-full rounded-xl bg-[#0F172A] text-base font-semibold text-white hover:bg-slate-800"
          onClick={onSubmit}
          disabled={loading}
        >
          {loading ? "Obliczam..." : "Wylicz cene nieruchomosci"}
        </Button>
      </CardContent>
    </Card>
  );
}
