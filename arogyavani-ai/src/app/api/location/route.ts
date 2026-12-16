import { NextRequest, NextResponse } from "next/server";

function mapStateToId(stateName: string): "KA" | "TN" | "KL" | "AP" | "TS" {
  const s = (stateName || "").toLowerCase();
  if (s.includes("tamil")) return "TN";
  if (s.includes("kerala")) return "KL";
  if (s.includes("andhra")) return "AP";
  if (s.includes("telangana")) return "TS";
  return "KA";
}

export async function GET(req: NextRequest) {
  const lat = req.nextUrl.searchParams.get("lat");
  const lng = req.nextUrl.searchParams.get("lng");
  if (!lat || !lng) {
    return NextResponse.json({ error: "Missing lat/lng" }, { status: 400 });
  }

  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lng)}`;
    const res = await fetch(url, {
      headers: { "User-Agent": "ArogyaVani/1.0" }
    });
    const data = await res.json();
    const addr = data?.address || {};
    const area = addr.suburb || addr.neighbourhood || addr.city || addr.town || addr.county || "Bengaluru";
    const city = addr.city || addr.town || addr.state_district || area;
    const stateName = addr.state || "Karnataka";

    return NextResponse.json({
      area,
      city,
      stateName,
      stateId: mapStateToId(stateName),
      label: `${area}, ${city}`
    });
  } catch {
    return NextResponse.json({
      area: "Bengaluru",
      city: "Bengaluru",
      stateName: "Karnataka",
      stateId: "KA",
      label: "Bengaluru, Karnataka"
    });
  }
}
