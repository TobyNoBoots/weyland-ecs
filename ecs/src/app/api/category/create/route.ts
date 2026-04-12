import { NextRequest } from "next/server";
import { createCategory } from "@/src/components/Requests";

/**
 * `POST /api/category/create` — creates a category from JSON `name`.
 *
 * @param request - Request passed to {@link createCategory}.
 * @author Max
 */
export async function POST(request: NextRequest) {

    return createCategory(request);

}