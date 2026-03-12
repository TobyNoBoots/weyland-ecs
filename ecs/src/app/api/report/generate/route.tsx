import { NextRequest } from "next/server";
import { getClaimTotalByCategory } from "@/src/components/Requests";

export async function POST(request: NextRequest) {

    return getClaimTotalByCategory(request);

}