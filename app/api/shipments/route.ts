import { NextResponse } from "next/server";
import { SAMPLE_AS_OF, shipments, type ShipmentFeed } from "@/lib/shipments";

export const dynamic = "force-static";

export function GET() {
  const feed: ShipmentFeed = { asOf: SAMPLE_AS_OF, shipments: [...shipments] };
  return NextResponse.json(feed);
}
