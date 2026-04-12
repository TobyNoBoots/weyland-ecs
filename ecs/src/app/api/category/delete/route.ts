import { NextRequest } from "next/server";
import { deleteCategory } from "@/src/components/Requests";

/**
 * `DELETE /api/category/delete` — deletes a non-default category by `_id` in the JSON body.
 *
 * @param request - Request passed to {@link deleteCategory}.
 * @author Max
 */
export async function DELETE(request: NextRequest) {

    return deleteCategory(request);

}