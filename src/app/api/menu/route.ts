import { jsonResponse } from "@/lib/api";
import { getMenuItems } from "@/lib/data";

export const runtime = "nodejs";

export async function GET() {
  try {
    return jsonResponse(await getMenuItems());
  } catch (error) {
    console.error("Menu fetch failed:", error);
    return jsonResponse({ error: "Menu unavailable." }, 500);
  }
}
