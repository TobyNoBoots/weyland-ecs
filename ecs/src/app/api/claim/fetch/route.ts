import { getClaims } from "@/src/components/Requests";

/**
 * `GET /api/claim/fetch` — returns all claims.
 *
 * @author Max
 */
export async function GET() {

    return getClaims();

}