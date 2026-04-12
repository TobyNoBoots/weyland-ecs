"use client";

import { authClient } from "@/src/app/lib/auth-client";

/**
 * Client button that signs the user out via Better Auth and redirects to the home page.
 *
 * @remarks Must run in a client component (`"use client"`).
 * @author Max
 */
export default function SignOutButton() {
    return (
        <button
            onClick={async () => {
                await authClient.signOut();
                window.location.href = "/";
            }}
            className="text-black mt-5 hover:text-gray-800"
        >
            Sign Out
        </button>
    );
}