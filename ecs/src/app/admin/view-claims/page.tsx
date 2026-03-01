import { getJSONData } from "@/src/components/Toolkit";
import { Claim } from "@/src/components/data.model";
import ViewClaims from "./ViewClaims";

const API_BASE = process.env.API_BASE;
const FETCH_CLAIMS_SCRIPT: string = `${API_BASE}/api/claim/fetch`;


export default async function Admin() {
    let data: any = await getJSONData(FETCH_CLAIMS_SCRIPT, 0);
    let claims: Claim[] = data.claims;
    console.log(claims);


    return <ViewClaims claims={claims} />;
}
