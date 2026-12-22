import { getExpressAuthToken } from "./auth-client";

const API_BASE_URL = (
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"
).replace(/\/$/, "");

export class ApiClientError extends Error {
    public status: number;
    public data?: unknown;

    constructor(status: number, message: string, data?: unknown) {
        super(message);
        this.name = "ApiClientError";
        this.status = status;
        this.data = data;
    }
}

interface RequestOptions extends Omit<RequestInit, "body"> {
    body?: unknown;
    requireAuth?: boolean;
}

/**
 * Unified HTTP client for communicating with Express backend.
 * Automatically attaches BetterAuth JWT when available or required.
 */
export async function apiClient<T>(
    endpoint: string,
    options: RequestOptions = {}
): Promise<T> {
    const { body, requireAuth = false, headers = {}, ...restOptions } = options;

    const normalizedEndpoint = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
    const url = `${API_BASE_URL}${normalizedEndpoint}`;

    const requestHeaders: Record<string, string> = {
        "Content-Type": "application/json",
        ...(headers as Record<string, string>),
    };

    // Fetch JWT from BetterAuth client if user is signed in
    const token = await getExpressAuthToken();

    if (requireAuth && !token) {
        throw new ApiClientError(401, "Authentication required. Please log in.");
    }

    if (token) {
        requestHeaders["Authorization"] = `Bearer ${token}`;
    }

    const response = await fetch(url, {
        ...restOptions,
        headers: requestHeaders,
        body: body !== undefined ? JSON.stringify(body) : undefined,
    });

    const contentType = response.headers.get("content-type");
    const isJson = contentType && contentType.includes("application/json");
    const payload = isJson ? await response.json() : null;

    if (!response.ok) {
        const errorMessage =
            payload?.message || `Request failed with status ${response.status}`;
        throw new ApiClientError(response.status, errorMessage, payload);
    }

    return payload as T;
}