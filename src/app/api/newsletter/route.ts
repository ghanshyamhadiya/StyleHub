import { z } from "zod";
import { createHash } from "node:crypto";
import { connectDB } from "@/lib/db";
import { enforceRateLimit } from "@/lib/rate-limit";
export async function POST(request: Request) {
  const limit = await enforceRateLimit({
    request,
    prefix: "newsletter",
    limit: 5,
    windowMs: 60000,
  });
  if (limit) return limit;
  const parsed = z
    .object({ email: z.string().trim().max(254).email().toLowerCase() })
    .safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return Response.json({ success: false }, { status: 400 });
  try {
    const { email } = parsed.data;
    const db = await connectDB();
    const _id = createHash("sha256").update(email).digest("hex");
    await db.connection
      .db!.collection<{
        _id: string;
        email: string;
        createdAt: Date;
      }>("newsletter")
      .updateOne(
        { _id },
        { $setOnInsert: { email, createdAt: new Date() } },
        { upsert: true },
      );
    return Response.json({ success: true });
  } catch {
    return Response.json({ success: false }, { status: 503 });
  }
}
