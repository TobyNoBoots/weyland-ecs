/**
 * Server-side Better Auth instance: MongoDB adapter, email/password, trusted origins, and `role` user field.
 */
import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
const uri = process.env.MONGODB_URI!;

const client = new MongoClient(uri);
const db = client.db();

/** Configured Better Auth server API used by route handlers and session checks. */
export const auth = betterAuth({
  database: mongodbAdapter(db, {
    // Optional: if you don't provide a client, database transactions won't be enabled.
    client,
  }),
  emailAndPassword: {
    enabled: true,
    autoSignIn: false,
  },
  // allow the backend to connect from our vercel app or dev server
  trustedOrigins: [
    "http://localhost:3000",
    "https://weyland-ecs.vercel.app",
  ],
  user: {
    additionalFields: {
      role: {
        type: 'string',
        required: true,
        defaultValue: 'employee',

      }
    }
  }
});
