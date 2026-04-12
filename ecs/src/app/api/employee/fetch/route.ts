import { getUser } from "@/src/components/Requests";

/**
 * `GET /api/employee/fetch` — returns users with role `employee`.
 *
 * @author Max
 */
export async function GET() {

    return getUser();

}