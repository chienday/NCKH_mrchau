import { NextRequest, NextResponse } from "next/server";

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8000";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    if (!body.delivery_id || !body.driver_id) {
      return NextResponse.json(
        {
          success: false,
          message: "delivery_id and driver_id are required",
          data: null,
        },
        { status: 400 }
      );
    }

    // Call backend manual assign endpoint
    const response = await fetch(
      `${BACKEND_URL}/api/routes/assign-manual`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      }
    );

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(
        errorData.message || `Failed to assign delivery: ${response.statusText}`
      );
    }

    const result = await response.json();

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    console.error("Error assigning delivery:", error);
    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : "Internal server error",
        data: null,
      },
      { status: 500 }
    );
  }
}
