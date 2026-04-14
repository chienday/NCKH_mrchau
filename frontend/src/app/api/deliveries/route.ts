import { NextRequest, NextResponse } from "next/server";

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8000";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const date = searchParams.get("date");

    if (!date) {
      return NextResponse.json(
        { success: false, message: "Date is required", data: null },
        { status: 400 }
      );
    }

    // Get all deliveries for the date
    const deliveriesResponse = await fetch(
      `${BACKEND_URL}/api/deliveries?date=${date}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    if (!deliveriesResponse.ok) {
      throw new Error(
        `Failed to fetch deliveries: ${deliveriesResponse.statusText}`
      );
    }

    const deliveriesData = await deliveriesResponse.json();

    // Filter unassigned deliveries (where Assignment is empty)
    const unassignedDeliveries = (deliveriesData.data || []).filter(
      (delivery: any) => !delivery.Assignment || delivery.Assignment.length === 0
    );

    return NextResponse.json(
      {
        success: true,
        data: unassignedDeliveries,
        message: "Unassigned deliveries fetched successfully",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error fetching unassigned deliveries:", error);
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
