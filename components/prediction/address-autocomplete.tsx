"use client";

import { MapPinned } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { GeocodeSuggestion } from "@/components/prediction/types";

type AddressAutocompleteProps = {
  value: string;
  loading: boolean;
  suggestions: GeocodeSuggestion[];
  error?: string;
  isOpen: boolean;
  onFocus: () => void;
  onBlur: () => void;
  onChange: (value: string) => void;
  onSelect: (suggestion: GeocodeSuggestion) => void;
};

export function AddressAutocomplete({
  value,
  loading,
  suggestions,
  error,
  isOpen,
  onFocus,
  onBlur,
  onChange,
  onSelect,
}: AddressAutocompleteProps) {
  const showNoResults = !loading && suggestions.length === 0 && value.trim().length >= 3 && !error;
  const showDropdown = isOpen && (loading || suggestions.length > 0 || !!error || showNoResults);

  return (
    <div className="relative space-y-2 md:col-span-2">
      <Label htmlFor="address">Adres</Label>
      <div className="relative">
        <MapPinned className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <Input
          id="address"
          value={value}
          onFocus={onFocus}
          onBlur={onBlur}
          onChange={(event) => onChange(event.target.value)}
          placeholder="Np. Zlota 44, Warszawa"
          className="h-12 rounded-xl border-slate-300 pl-10"
        />
      </div>

      {showDropdown && (
        <div className="absolute z-20 mt-1 max-h-64 w-full overflow-auto rounded-xl border border-slate-200 bg-white p-1 shadow-lg">
          {loading ? (
            <p className="px-3 py-2 text-sm text-slate-500">Szukam adresu...</p>
          ) : error ? (
            <p className="px-3 py-2 text-sm text-amber-700">
              Nie udalo sie pobrac podpowiedzi. Wpisz adres recznie lub sproboj ponownie.
            </p>
          ) : showNoResults ? (
            <p className="px-3 py-2 text-sm text-slate-500">Brak wynikow dla tej frazy.</p>
          ) : (
            suggestions.map((suggestion) => (
              <button
                key={`${suggestion.latitude}-${suggestion.longitude}-${suggestion.displayName}`}
                type="button"
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => onSelect(suggestion)}
                className="w-full rounded-lg px-3 py-2 text-left transition-colors hover:bg-slate-50"
              >
                <p className="text-sm font-medium text-slate-800">{suggestion.displayName}</p>
                <p className="mt-0.5 text-xs text-slate-500">
                  {suggestion.city || "Nieznane miasto"} • {suggestion.latitude.toFixed(4)},{" "}
                  {suggestion.longitude.toFixed(4)}
                </p>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
