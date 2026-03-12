import { NextRequest } from "next/server";
import { updateClaim } from "@/src/components/Requests";

export async function POST(request: NextRequest) {

    return updateClaim(request);

}