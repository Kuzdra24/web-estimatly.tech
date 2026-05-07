"use client";

import { MapPinned } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { GeocodeSuggestion } from "@/components/prediction/types";

type AddressAutocompleteProps = {
  value: string;
  loading: boolean;
  suggestions: GeocodeSuggestion[];
  onFocus: () => void;
  onBlur: () => void;
  onChange: (value: string) => void;
  onSelect: (suggestion: GeocodeSuggestion) => void;
};

export function AddressAutocomplete({
  value,
  loading,
  suggestions,
  onFocus,
  onBlur,
  onChange,
  onSelect,
}: AddressAutocompleteProps) {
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

      {(loading || suggestions.length > 0) && (
        <div className="absolute z-20 mt-1 max-h-64 w-full overflow-auto rounded-xl border border-slate-200 bg-white p-1 shadow-lg">
          {loading ? (
            <p className="px-3 py-2 text-sm text-slate-500">Szukam adresu...</p>
          ) : (
            suggestions.map((suggestion) => (
              <button
                key={`${suggestion.latitude}-${suggestion.longitude}-${suggestion.displayName}`}
                type="button"
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => onSelect(suggestion)}
                className="w-full rounded-md px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-50"
              >
                {suggestion.displayName}
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
