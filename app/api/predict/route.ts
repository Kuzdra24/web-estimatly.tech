import { NextResponse } from "next/server";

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

const BACKEND_URL =
  process.env.PRICE_PREDICTION_API_URL ??
  "http://127.0.0.1:8000/predict";

export async function POST(request: Request) {
  try {
    const payload = (await request.json()) as PricePredictionRequest;

    const backendResponse = await fetch(BACKEND_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
      cache: "no-store",
    });

    if (!backendResponse.ok) {
      const backendError = await backendResponse.text();
      return NextResponse.json(
        {
          error: "Backend prediction request failed.",
          details: backendError,
          status: backendResponse.status,
        },
        { status: 502 },
      );
    }

    const data = await backendResponse.json();
    return NextResponse.json(data, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      {
        error: "Unexpected error while calling prediction backend.",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    );
  }
}
