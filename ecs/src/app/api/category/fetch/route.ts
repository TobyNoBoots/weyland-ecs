import { getCategories } from "@/src/components/Requests";

/**
 * `GET /api/category/fetch` — returns all claim categories.
 *
 * @author Max
 */
export async function GET() {

    return getCategories();

}