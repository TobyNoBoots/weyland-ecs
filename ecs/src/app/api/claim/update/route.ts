import { NextRequest } from "next/server";
import { updateClaim } from "@/src/components/Requests";

/**
 * `POST /api/claim/update` — updates a claim’s status (and related fields) by id.
 *
 * @param request - JSON body passed to {@link updateClaim}.
 * @author Max
 */
export async function POST(request: NextRequest) {

    return updateClaim(request);

}