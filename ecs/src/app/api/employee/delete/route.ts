import { NextRequest } from "next/server";
import { deleteUser } from "@/src/components/Requests";

/**
 * `DELETE /api/employee/delete` — removes an employee by `_id` in the JSON body.
 *
 * @param request - Request passed to {@link deleteUser}.
 * @author Max
 */
export async function DELETE(request: NextRequest) {

    return deleteUser(request);

}