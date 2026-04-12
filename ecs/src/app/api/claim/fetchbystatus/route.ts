import { getClaimsByStatus } from "@/src/components/Requests";
import { NextRequest } from "next/server";

/**
 * `POST /api/claim/fetchbystatus` — returns claims filtered by JSON `status`.
 *
 * @param request - JSON body passed to {@link getClaimsByStatus}.
 * @author Max
 */
export async function POST(request: NextRequest) {

    return getClaimsByStatus(request);

}