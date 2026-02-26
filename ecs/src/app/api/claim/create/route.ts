import { NextRequest } from "next/server";
import { createClaim } from "@/src/components/Requests";

export async function POST(request: NextRequest) {

    return createClaim(request);

}