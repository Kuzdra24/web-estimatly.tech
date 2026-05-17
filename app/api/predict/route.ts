import { NextResponse } from "next/server";

import { getServerEnv } from "@/lib/env/server";

type PricePredictionRequest = {
  city: string;
  latitude: number;
  longitude: number;
  market_type: "primary" | "secondary";
  area: number;
  rooms: number;
  floor: number;
  total_floors: number;
  build_year: number;
  finish_condition: number | string;
  has_basement: number | boolean;
  has_garage: number | boolean;
  has_elevator: number | boolean;
  has_balcony: number | boolean;
};

export async function POST(request: Request) {
  let backendUrl: string;
  try {
    backendUrl = getServerEnv().pricePredictionApiUrl;
  } catch (configError) {
    const details =
      configError instanceof Error ? configError.message : "Invalid server configuration.";
    console.error(details);
    return NextResponse.json(
      { error: "Server is not configured correctly.", details },
      { status: 503 },
    );
  }

  try {
    const payload = (await request.json()) as PricePredictionRequest;

    const backendResponse = await fetch(backendUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
      cache: "no-store",
    });

    if (!backendResponse.ok) {
      const backendText = await backendResponse.text();
      let backendMessage: string | undefined;
      try {
        const parsed = JSON.parse(backendText) as { detail?: string; message?: string };
        backendMessage = parsed.detail ?? parsed.message;
      } catch {
        backendMessage = backendText || undefined;
      }
      return NextResponse.json(
        { error: "Niestety, nie obsługujemy jeszcze Twojej lokalizacji." },
        { status: 502 },
      );
    }

    const data = await backendResponse.json();
    return NextResponse.json(data, { status: 200 });
  } catch (error) {
    console.log(error)
    return NextResponse.json(
      {
        error: "Unexpected error while calling prediction backend.",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    );
  }
}
