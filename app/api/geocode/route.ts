import { NextResponse } from "next/server";

import { getServerEnv } from "@/lib/env/server";

const GEOCODE_TIMEOUT_MS = 4500;
const MIN_PROVIDER_INTERVAL_MS = 1100;
const CACHE_TTL_MS = 5 * 60 * 1000;

type Suggestion = {
  displayName: string;
  latitude: number;
  longitude: number;
  city: string;
};

const responseCache = new Map<string, { expiresAt: number; suggestions: Suggestion[] }>();
let lastProviderCallAt = 0;

async function wait(ms: number) {
  if (ms <= 0) {
    return;
  }
  await new Promise((resolve) => setTimeout(resolve, ms));
}

export async function GET(request: Request) {
  let geocodeSearchUrl: string;
  let geocodeUserAgent: string;
  try {
    const env = getServerEnv();
    geocodeSearchUrl = `${env.geocodeProviderBaseUrl}/search`;
    geocodeUserAgent = env.geocodeUserAgent;
  } catch (configError) {
    const details =
      configError instanceof Error ? configError.message : "Invalid server configuration.";
    console.error(details);
    return NextResponse.json(
      {
        suggestions: [],
        error: "Server is not configured correctly.",
        details,
      },
      { status: 503 },
    );
  }

  const { searchParams } = new URL(request.url);
  const query = searchParams.get("query")?.trim();

  if (!query || query.length < 3) {
    return NextResponse.json(
      { error: "Query must have at least 3 characters." },
      { status: 400 },
    );
  }

  const normalizedQuery = query.toLowerCase();
  const cached = responseCache.get(normalizedQuery);
  if (cached && cached.expiresAt > Date.now()) {
    return NextResponse.json({ suggestions: cached.suggestions, cached: true });
  }

  const url = new URL(geocodeSearchUrl);
  url.searchParams.set("q", normalizedQuery);
  url.searchParams.set("format", "jsonv2");
  url.searchParams.set("addressdetails", "1");
  url.searchParams.set("limit", "5");
  url.searchParams.set("countrycodes", "pl");

  try {
    const now = Date.now();
    await wait(MIN_PROVIDER_INTERVAL_MS - (now - lastProviderCallAt));

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), GEOCODE_TIMEOUT_MS);
    const response = await fetch(url.toString(), {
      headers: {
        Accept: "application/json",
        "User-Agent": geocodeUserAgent,
      },
      cache: "no-store",
      signal: controller.signal,
    });
    clearTimeout(timeout);
    lastProviderCallAt = Date.now();

    if (!response.ok) {
      const details = await response.text();
      const providerError =
        response.status === 429
          ? "Provider limit reached. Try again in a moment."
          : "Geocoding provider error.";
      return NextResponse.json(
        { suggestions: [], error: providerError, details },
        { status: 200 },
      );
    }

    const rawData = (await response.json()) as Array<{
      lat: string;
      lon: string;
      display_name: string;
      address?: {
        city?: string;
        town?: string;
        village?: string;
        municipality?: string;
      };
    }>;

    const suggestions = rawData.map((item) => ({
      displayName: item.display_name,
      latitude: Number(item.lat),
      longitude: Number(item.lon),
      city:
        item.address?.city ??
        item.address?.town ??
        item.address?.village ??
        item.address?.municipality ??
        "",
    }));

    responseCache.set(normalizedQuery, {
      suggestions,
      expiresAt: Date.now() + CACHE_TTL_MS,
    });

    return NextResponse.json({ suggestions });
  } catch (error) {
    const details = error instanceof Error ? error.message : "Unknown error";
    const isTimeout =
      error instanceof Error &&
      (error.name === "AbortError" || /aborted|timeout/i.test(error.message));

    return NextResponse.json(
      {
        suggestions: [],
        error: isTimeout ? "Geocoding request timed out." : "Unexpected geocoding error.",
        details,
      },
      { status: 200 },
    );
  }
}
