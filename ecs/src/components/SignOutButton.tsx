"use client";

import { authClient } from "@/src/app/lib/auth-client";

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