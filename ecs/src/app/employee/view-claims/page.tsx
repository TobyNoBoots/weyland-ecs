import { getJSONData } from "@/src/components/Toolkit";
import { Claim } from "@/src/components/data.model";
import EmployeeViewClaims from "./EmployeeViewClaims";
import { auth } from "../../lib/auth";
import { headers } from "next/headers";

const API_BASE = process.env.API_BASE;
//const FETCH_CLAIMS_SCRIPT: string = `${API_BASE}/api/claim/fetch`;

export default async function EmployeeViewClaimsPage() {
    // grab the user session from the server
    const session = await auth.api.getSession({
        headers: await headers(),
    });

    const userId = session?.user?.id;
    let claims: Claim[] = [];

    // fetch claims specifically for the user
    if (userId) {
        const FETCH_USER_CLAIMS_SCRIPT: string = `${API_BASE}/api/claim/fetchbyuser`;

        try {
            const response = await fetch(FETCH_USER_CLAIMS_SCRIPT, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ userId: userId }),
                cache: "no-store" // ensures fresh data each time
            });

            if (response.ok) {
                const data = await response.json();
                claims = data.claims || [];
            } else {
                console.error("Failed to fetch user claims");
            }
        } catch (error) {
            console.error("Error fetching user claims:", error);
        }
    }

    return <EmployeeViewClaims claims={claims} userId={userId} />;
}
