"use client"

import { getJSONData } from "@/src/components/Toolkit";
import { Claim } from "@/src/components/data.model";
import ViewClaims from "./page";

const API_BASE = process.env.API_BASE;
const FETCH_CLAIMS_SCRIPT: string = `${API_BASE}/api/claim/fetch`;


export default async function Admin() {
    let claimData: any = await getJSONData(FETCH_CLAIMS_SCRIPT, 0);
    let claims: Claim[] = claimData.claims;


    return <ViewClaims claims={claims} />;
}
