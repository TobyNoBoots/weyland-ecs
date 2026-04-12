import { NextRequest } from "next/server";
import { createClaim } from "@/src/components/Requests";

/**
 * `POST /api/claim/create` — creates a claim from multipart form data.
 *
 * @param request - Incoming request passed to {@link createClaim}.
 * @author Max
 */
export async function POST(request: NextRequest) {

    return createClaim(request);

}