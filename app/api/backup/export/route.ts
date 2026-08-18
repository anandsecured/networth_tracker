import { exportAsCSV, exportAsJSON } from "@/lib/services/backup";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const searchParams = new URL(request.url).searchParams;
  const format = searchParams.get("format") || "json";

  try {
    if (format === "csv") {
      // Return zip or individual CSVs - for now return JSON containing CSVs
      const csvFiles = await exportAsJSON();
      return new NextResponse(csvFiles, {
        headers: {
          "Content-Type": "application/json",
          "Content-Disposition": `attachment; filename="backup-${new Date().toISOString().split("T")[0]}.json"`,
        },
      });
    } else {
      const jsonData = await exportAsJSON();
      return new NextResponse(jsonData, {
        headers: {
          "Content-Type": "application/json",
          "Content-Disposition": `attachment; filename="backup-${new Date().toISOString().split("T")[0]}.json"`,
        },
      });
    }
  } catch (error) {
    return NextResponse.json(
      { error: `Backup failed: ${String(error)}` },
      { status: 500 }
    );
  }
}
