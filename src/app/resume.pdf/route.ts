export const dynamic = "force-dynamic";

export async function GET() {
  const headers = { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" };
  try {
    const origin = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/$/, "");
    const response = await fetch(`${origin}/api/v1/resume.pdf`, {
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
      headers: { Accept: "application/pdf" },
    });
    if (response.status === 404)
      return new Response("No public resume is available.", { status: 404, headers });
    if (!response.ok || !response.headers.get("content-type")?.includes("application/pdf"))
      throw new Error("Resume service unavailable");
    return new Response(response.body, {
      headers: {
        ...headers,
        "Content-Type": "application/pdf",
        "Content-Disposition":
          response.headers.get("content-disposition") || 'attachment; filename="Resume.pdf"',
      },
    });
  } catch {
    return new Response("The resume is temporarily unavailable. Please try again.", {
      status: 503,
      headers,
    });
  }
}
