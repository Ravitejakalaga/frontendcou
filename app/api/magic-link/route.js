import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    const formData = await request.formData();
    const email = formData.get("email_form");
    const next = formData.get("next");

    console.log("[Magic Link API] Received request with data:", {
      email,
      next,
    });

    // Forward the request to the local backend
    const backendUrl =
      "http://127.0.0.1:8000/api/v1/magic-auth/request-magic-link";

    // Create URL-encoded form data
    const urlEncodedData = new URLSearchParams();
    urlEncodedData.append("email_form", email);
    if (next) {
      urlEncodedData.append("next", next);
    }

    const response = await fetch(backendUrl, {
      method: "POST",
      body: urlEncodedData,
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
    });

    console.log("[Magic Link API] Backend response status:", response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error("[Magic Link API] Backend error:", errorText);
      return NextResponse.json(
        {
          error: `Backend error: ${response.status} ${response.statusText}`,
          details: errorText,
        },
        { status: response.status }
      );
    }

    const result = await response.json();
    console.log("[Magic Link API] Success:", result);

    return NextResponse.json(result);
  } catch (error) {
    console.error("[Magic Link API] Error:", error);
    return NextResponse.json(
      { error: "Internal server error", details: error.message },
      { status: 500 }
    );
  }
}
