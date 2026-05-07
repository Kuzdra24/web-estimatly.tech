import { NextResponse } from "next/server";

const GEOCODE_URL = "https://nominatim.openstreetmap.org/search";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("query")?.trim();

  if (!query || query.length < 3) {
    return NextResponse.json(
      { error: "Query must have at least 3 characters." },
      { status: 400 },
    );
  }

  const url = new URL(GEOCODE_URL);
  url.searchParams.set("q", query);
  url.searchParams.set("format", "jsonv2");
  url.searchParams.set("addressdetails", "1");
  url.searchParams.set("limit", "5");
  url.searchParams.set("countrycodes", "pl");

  try {
    const response = await fetch(url.toString(), {
      headers: {
        Accept: "application/json",
        // Nominatim requires identifying User-Agent.
        "User-Agent": "web-price-prediction-local-app/1.0",
      },
      cache: "no-store",
    });

    if (!response.ok) {
      const details = await response.text();
      return NextResponse.json(
        { error: "Geocoding provider error.", details },
        { status: 502 },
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

    return NextResponse.json({ suggestions });
  } catch (error) {
    return NextResponse.json(
      {
        error: "Unexpected geocoding error.",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    );
  }
}
