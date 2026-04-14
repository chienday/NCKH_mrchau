import { NextRequest, NextResponse } from "next/server";

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8000";

export async function GET(request: NextRequest) {
  try {
    // Get all active drivers
    const driversResponse = await fetch(`${BACKEND_URL}/api/drivers`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!driversResponse.ok) {
      throw new Error(
        `Failed to fetch drivers: ${driversResponse.statusText}`
      );
    }

    const driversData = await driversResponse.json();

    // Filter only active drivers
    const activeDrivers = (driversData.data || []).filter(
      (driver: any) => driver.status === "ACTIVE"
    );

    return NextResponse.json(
      {
        success: true,
        data: activeDrivers,
        message: "Active drivers fetched successfully",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error fetching drivers:", error);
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
