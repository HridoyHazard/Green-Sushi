import { connectDB } from "@/lib/db";
import { getRequestIp, isSameOrigin, jsonResponse } from "@/lib/api";
import { Inquiry } from "@/lib/models/inquiry";
import { rateLimit } from "@/lib/rate-limit";
import { fieldErrors, inquirySchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return jsonResponse({ error: "Request blocked." }, 403);
  }

  const limit = rateLimit({
    key: `inquiry:${getRequestIp(request)}`,
    limit: 5,
    windowMs: 10 * 60 * 1000,
  });
  if (!limit.success) {
    return jsonResponse(
      { error: "Too many messages. Please try again in a few minutes." },
      429,
    );
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return jsonResponse({ error: "Invalid request body." }, 400);
  }

  const parsed = inquirySchema.safeParse(payload);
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

    const recentDuplicate = await Inquiry.findOne({
      email: data.email.toLowerCase(),
      message: data.message,
      createdAt: { $gte: new Date(Date.now() - 10 * 60 * 1000) },
    }).lean();

    if (!recentDuplicate) {
      await Inquiry.create({
        name: data.name,
        email: data.email,
        phone: data.phone,
        subject: data.subject,
        message: data.message,
      });
    }

    return jsonResponse({ ok: true }, 201);
  } catch (error) {
    console.error("Inquiry failed:", error);
    return jsonResponse(
      { error: "We could not send that message. Please email us directly." },
      500,
    );
  }
}
