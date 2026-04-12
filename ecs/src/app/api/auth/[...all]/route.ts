/**
 * Better Auth App Router catch-all: registers `GET` and `POST` handlers for auth endpoints.
 *
 * @see https://www.better-auth.com/docs/integrations/next
 * @author Max
 */
import { auth } from "@/src/app/lib/auth";
import { toNextJsHandler } from "better-auth/next-js";

export const { POST, GET } = toNextJsHandler(auth);
