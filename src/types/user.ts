export type UserRole = "buyer" | "seller" | "admin";
export type UserStatus = "active" | "blocked";

export interface SessionUser {
    id: string;
    name: string;
    email: string;
    image?: string | null;
    role?: UserRole;
    status?: UserStatus;
    phone?: string;
    bio?: string;
}