import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";

export async function POST(request: Request) {
  const expectedSecret = process.env.SANITY_REVALIDATE_SECRET?.trim();
  const url = new URL(request.url);
  const providedSecret =
    request.headers.get("x-sanity-secret")?.trim() || url.searchParams.get("secret")?.trim() || "";

  if (!expectedSecret || providedSecret !== expectedSecret) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let docType: string | undefined;
  try {
    const body = await request.json();
    docType = typeof body?._type === "string" ? body._type : undefined;
  } catch {
    // Allow empty POST body to revalidate both tags
  }

  if (!docType || docType === "treatment") {
    revalidateTag("treatments", "max");
    revalidatePath("/");
    revalidatePath("/trattamenti");
    revalidatePath("/prenota");
  }

  if (!docType || docType === "product") {
    revalidateTag("products", "max");
    revalidatePath("/prodotti");
  }

  return NextResponse.json({
    revalidated: true,
    type: docType ?? "all",
  });
}
