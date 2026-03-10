import { getClaimsByStatus } from "@/src/components/Requests";
import { NextRequest } from "next/server";

export async function POST(request: NextRequest) {

    return getClaimsByStatus(request);

}