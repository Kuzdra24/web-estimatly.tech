import "server-only";

const DEV_PREDICT_FALLBACK = "http://127.0.0.1:8000/predict";
const DEFAULT_GEOCODE_BASE = "https://nominatim.openstreetmap.org";
const DEV_GEOCODE_USER_AGENT = "web-price-prediction/1.0 (local development)";

export type ServerEnv = {
  pricePredictionApiUrl: string;
  geocodeProviderBaseUrl: string;
  geocodeUserAgent: string;
};

let cached: ServerEnv | null = null;

function envValidationStrict(): boolean {
  return process.env.SKIP_ENV_VALIDATION !== "true";
}

export function getServerEnv(): ServerEnv {
  if (cached) {
    return cached;
  }

  const isProd = process.env.NODE_ENV === "production";
  const strict = envValidationStrict();

  const priceFromEnv = process.env.PRICE_PREDICTION_API_URL?.trim();
  let pricePredictionApiUrl: string;
  if (priceFromEnv) {
    pricePredictionApiUrl = priceFromEnv;
  } else if (isProd && strict) {
    throw new Error(
      "[env] PRICE_PREDICTION_API_URL is required in production. " +
        "Set the full URL of your prediction API (see .env.example).",
    );
  } else {
    pricePredictionApiUrl = DEV_PREDICT_FALLBACK;
  }

  const geocodeProviderBaseUrl = (
    process.env.GEOCODE_PROVIDER_URL?.trim() || DEFAULT_GEOCODE_BASE
  ).replace(/\/+$/, "");

  const uaFromEnv = process.env.GEOCODE_USER_AGENT?.trim();
  let geocodeUserAgent: string;
  if (uaFromEnv) {
    geocodeUserAgent = uaFromEnv;
  } else if (isProd && strict) {
    throw new Error(
      "[env] GEOCODE_USER_AGENT is required in production when using Nominatim. " +
        "Use an identifying User-Agent with contact info (https://operations.osmfoundation.org/policies/nominatim/).",
    );
  } else {
    geocodeUserAgent = DEV_GEOCODE_USER_AGENT;
  }

  cached = {
    pricePredictionApiUrl,
    geocodeProviderBaseUrl,
    geocodeUserAgent,
  };
  return cached;
}
