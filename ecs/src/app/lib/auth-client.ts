/**
 * Browser Better Auth client for React (sign-in, sign-up, sign-out, etc.).
 */
import { organizationClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

/** Shared auth client instance with the organization plugin enabled. */
export const authClient = createAuthClient({
    plugins: [
        organizationClient()
    ]
});
