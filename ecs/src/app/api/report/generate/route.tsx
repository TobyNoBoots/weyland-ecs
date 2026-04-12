import { NextRequest } from "next/server";
import { getClaimTotalByCategory } from "@/src/components/Requests";

/**
 * `POST /api/report/generate` — returns aggregated chart data by category (optional date range in body).
 *
 * @param request - JSON body forwarded to {@link getClaimTotalByCategory}.
 * @author Max
 */
export async function POST(request: NextRequest) {

    return getClaimTotalByCategory(request);

}