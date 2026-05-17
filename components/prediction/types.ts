export type PredictionResponse = {
  predicted_price: number;
  model_features_count: number;
  numeric_features: Record<string, number>;
};

export type GeocodeSuggestion = {
  displayName: string;
  latitude: number;
  longitude: number;
  city: string;
};

export type PredictionFormState = {
  addressQuery: string;
  city: string;
  latitude: string;
  longitude: string;
  market_type: "primary" | "secondary";
  area: string;
  rooms: string;
  floor: string;
  total_floors: string;
  build_year: string;
  finish_condition: string;
  has_basement: boolean;
  has_garage: boolean;
  has_elevator: boolean;
  has_balcony: boolean;
};

export const INITIAL_FORM: PredictionFormState = {
  addressQuery: "Rynek, Wrocław",
  city: "Wrocław",
  latitude: "51.1099",
  longitude: "17.0319",
  market_type: "secondary",
  area: "52",
  rooms: "2",
  floor: "3",
  total_floors: "8",
  build_year: "1980",
  finish_condition: "3",
  has_basement: false,
  has_garage: true,
  has_elevator: true,
  has_balcony: true,
};
