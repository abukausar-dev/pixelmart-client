import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";

export const authClient = createAuthClient({
    baseURL: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
    plugins: [jwtClient()],
});

export const { signIn, signUp, signOut, useSession } = authClient;

/**
 * Retrieves a signed JWT for authenticating requests to the Express backend.
 * Returns null if the user is not logged in.
 */
export async function getExpressAuthToken(): Promise<string | null> {
    try {
        const { data, error } = await authClient.token();
        if (error || !data?.token) return null;
        return data.token;
    } catch {
        return null;
    }
}