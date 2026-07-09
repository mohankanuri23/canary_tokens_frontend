import { computeDashboardData } from "../../lib/tokenStore";

export const dynamic = "force-dynamic";

export async function GET() {
  const dashboardData = computeDashboardData();
  return Response.json(dashboardData, { status: 200 });
}

