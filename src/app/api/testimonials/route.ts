import { connectDB } from "@/lib/db";
import { getRequestIp, isSameOrigin, jsonResponse } from "@/lib/api";
import { Testimonial } from "@/lib/models/testimonial";
import { rateLimit } from "@/lib/rate-limit";
import { fieldErrors, testimonialSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return jsonResponse({ error: "Request blocked." }, 403);
  }

  const limit = rateLimit({
    key: `review:${getRequestIp(request)}`,
    limit: 5,
    windowMs: 60 * 60 * 1000,
  });
  if (!limit.success) {
    return jsonResponse(
      { error: "Too many reviews from this device. Please try again later." },
      429,
    );
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return jsonResponse({ error: "Invalid request body." }, 400);
  }

  const parsed = testimonialSchema.safeParse(payload);
  if (!parsed.success) {
    return jsonResponse(
      {
        error: "Please check the highlighted fields.",
        fieldErrors: fieldErrors(parsed.error),
      },
      422,
    );
  }

  const data = parsed.data;

  try {
    await connectDB();

    const recentDuplicate = await Testimonial.findOne({
      name: data.name,
      quote: data.quote,
      createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
    }).lean();

    if (!recentDuplicate) {
      await Testimonial.create({
        name: data.name,
        location: data.location,
        dish: data.dish,
        imageUrl: data.imageUrl,
        email: data.email,
        rating: data.rating,
        quote: data.quote,
        approved: false,
        featured: false,
        pilot: false,
      });
    }

    return jsonResponse({ ok: true }, 201);
  } catch (error) {
    console.error("Review submission failed:", error);
    return jsonResponse(
      { error: "We could not save that review. Please try again." },
      500,
    );
  }
}
