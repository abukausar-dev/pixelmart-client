import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { nextCookies } from "better-auth/next-js";
import { jwt } from "better-auth/plugins";
import client, { db } from "./mongodb";

const trustedOrigins = [
    "http://localhost:3000",
    process.env.NEXT_PUBLIC_APP_URL,
    process.env.BETTER_AUTH_URL,
]
    .filter((u): u is string => Boolean(u))
    .map((u) => u.replace(/\/$/, ""));

export const auth = betterAuth({
    baseURL: process.env.BETTER_AUTH_URL || "http://localhost:3000",
    secret: process.env.BETTER_AUTH_SECRET,
    trustedOrigins,
    database: mongodbAdapter(db, {
        client,
    }),

    // Map BetterAuth users directly into our core `users` collection
    user: {
        modelName: "users",
        additionalFields: {
            role: {
                type: "string",
                required: false,
                defaultValue: "buyer",
                input: false, // Prevents clients from injecting "admin" or "seller" on signup
            },
            status: {
                type: "string",
                required: false,
                defaultValue: "active",
                input: false,
            },
            phone: {
                type: "string",
                required: false,
                defaultValue: "",
            },
            bio: {
                type: "string",
                required: false,
                defaultValue: "",
            },
        },
    },

    // Email & Password Login (No email verification per assignment rules)
    emailAndPassword: {
        enabled: true,
        requireEmailVerification: false,
        minPasswordLength: 6,
    },

    // Google OAuth Social Login
    socialProviders: {
        google: {
            clientId: process.env.GOOGLE_CLIENT_ID as string,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
        },
    },

    // Initialize marketplace-specific embedded fields for both Email & Google signups
    databaseHooks: {
        user: {
            create: {
                before: async (user) => {
                    return {
                        data: {
                            ...user,
                            email: user.email.toLowerCase(),
                            role: "buyer",
                            status: "active",
                            phone: "",
                            bio: "",
                            wishlist: [],
                            sellerApplication: {
                                status: "none",
                            },
                            sellerVerification: {
                                isVerified: false,
                                badgeStatus: "none",
                            },
                        },
                    };
                },
            },
        },
    },

    // Exposes /api/auth/jwks & token generation for our Express backend
    plugins: [
        jwt({
            jwt: {
                expirationTime: "7d",
            },
        }),
        nextCookies(),
    ],
});