"use client";

import React, { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import {
    Ban,
    CheckCircle2,
    ChevronLeft,
    ChevronRight,
    Eye,
    Search,
    X,
} from "lucide-react";
import { apiClient, ApiClientError } from "@/lib/api-client";
import {
    DashboardHeader,
    StatusBadge,
} from "@/components/dashboard/DashboardPrimitives";
import type { PaginationMeta } from "@/types/marketplace";
import type { UserRole, UserStatus } from "@/types/user";

interface AdminUserRecord {
    _id: string;
    name: string;
    email: string;
    image?: string;
    phone?: string;
    bio?: string;
    role: UserRole;
    status: UserStatus;
    sellerApplication?: {
        storeName?: string;
        status?: string;
    };
    sellerVerification?: {
        isVerified?: boolean;
        badgeStatus?: string;
    };
    createdAt: string;
}

interface AdminUsersResponse {
    success: boolean;
    data: AdminUserRecord[];
    meta: PaginationMeta;
}

export default function AdminUsersPage() {
    const [users, setUsers] = useState<AdminUserRecord[]>([]);
    const [q, setQ] = useState("");
    const [searchInput, setSearchInput] = useState("");
    const [roleFilter, setRoleFilter] = useState("all");
    const [statusFilter, setStatusFilter] = useState("all");
    const [page, setPage] = useState(1);
    const [meta, setMeta] = useState<PaginationMeta>({
        totalCount: 0,
        currentPage: 1,
        totalPages: 1,
        pageSize: 10,
    });
    const [isLoading, setIsLoading] = useState(true);
    const [selectedUser, setSelectedUser] = useState<AdminUserRecord | null>(null);
    const [busyId, setBusyId] = useState<string | null>(null);

    const fetchUsers = useCallback(async () => {
        try {
            const params = new URLSearchParams();
            if (q) params.set("q", q);
            if (roleFilter !== "all") params.set("role", roleFilter);
            if (statusFilter !== "all") params.set("status", statusFilter);
            params.set("page", String(page));
            params.set("limit", "10");

            const res = await apiClient<AdminUsersResponse>(
                `/users/admin/all?${params.toString()}`,
                { requireAuth: true }
            );
            setUsers(res.data || []);
            if (res.meta) setMeta(res.meta);
        } catch {
            // Handled gracefully
        } finally {
            setIsLoading(false);
        }
    }, [q, roleFilter, statusFilter, page]);

    useEffect(() => {
        let active = true;
        const init = async () => {
            try {
                const params = new URLSearchParams();
                if (q) params.set("q", q);
                if (roleFilter !== "all") params.set("role", roleFilter);
                if (statusFilter !== "all") params.set("status", statusFilter);
                params.set("page", String(page));
                params.set("limit", "10");

                const res = await apiClient<AdminUsersResponse>(
                    `/users/admin/all?${params.toString()}`,
                    { requireAuth: true }
                );
                if (!active) return;
                setUsers(res.data || []);
                if (res.meta) setMeta(res.meta);
            } catch {
                // Handled gracefully
            } finally {
                if (active) setIsLoading(false);
            }
        };
        void init();
        return () => {
            active = false;
        };
    }, [q, roleFilter, statusFilter, page]);

    const handleRoleChange = async (userId: string, newRole: UserRole) => {
        setBusyId(userId);
        try {
            const res = await apiClient<{ success: boolean; message: string }>(
                `/users/admin/${userId}/role`,
                {
                    method: "PATCH",
                    body: { role: newRole },
                    requireAuth: true,
                }
            );
            toast.success(res.message || `Role updated to ${newRole}.`);
            await fetchUsers();
        } catch (err) {
            toast.error(
                err instanceof ApiClientError
                    ? err.message
                    : "Failed to change user role."
            );
        } finally {
            setBusyId(null);
        }
    };

    const handleStatusToggle = async (user: AdminUserRecord) => {
        const nextStatus: UserStatus =
            user.status === "blocked" ? "active" : "blocked";
        setBusyId(user._id);
        try {
            const res = await apiClient<{ success: boolean; message: string }>(
                `/users/admin/${user._id}/status`,
                {
                    method: "PATCH",
                    body: { status: nextStatus },
                    requireAuth: true,
                }
            );
            toast.success(res.message);
            await fetchUsers();
        } catch (err) {
            toast.error(
                err instanceof ApiClientError
                    ? err.message
                    : "Failed to update account status."
            );
        } finally {
            setBusyId(null);
        }
    };

    const handleSearchSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setPage(1);
        setQ(searchInput.trim());
    };

    return (
        <div>
            <DashboardHeader
                badge="User Management"
                title="Manage Platform Accounts"
                subtitle="Change roles, block/unblock accounts (immediately revoking API access), with sole-active-admin protection."
            />

            {/* Filter & Search Bar */}
            <div className="neo-card mb-6 flex flex-wrap items-end gap-3 bg-white p-4">
                <form
                    onSubmit={handleSearchSubmit}
                    className="flex min-w-[220px] flex-1 gap-2"
                >
                    <input
                        type="text"
                        value={searchInput}
                        onChange={(e) => setSearchInput(e.target.value)}
                        placeholder="Search by name or email..."
                        className="neo-input h-10 flex-1"
                    />
                    <button
                        type="submit"
                        className="neo-btn neo-btn-yellow px-4 py-2 text-xs"
                    >
                        <Search className="h-4 w-4" />
                        Search
                    </button>
                </form>

                <select
                    value={roleFilter}
                    onChange={(e) => {
                        setRoleFilter(e.target.value);
                        setPage(1);
                    }}
                    aria-label="Filter by role"
                    className="neo-input h-10 w-36"
                >
                    <option value="all">All Roles</option>
                    <option value="buyer">Buyer</option>
                    <option value="seller">Seller</option>
                    <option value="admin">Admin</option>
                </select>

                <select
                    value={statusFilter}
                    onChange={(e) => {
                        setStatusFilter(e.target.value);
                        setPage(1);
                    }}
                    aria-label="Filter by status"
                    className="neo-input h-10 w-36"
                >
                    <option value="all">All Status</option>
                    <option value="active">Active</option>
                    <option value="blocked">Blocked</option>
                </select>
            </div>

            {/* Paginated Users Table */}
            {isLoading ? (
                <div className="neo-card h-72 animate-pulse bg-white" />
            ) : (
                <div className="neo-card overflow-hidden bg-white">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs sm:text-sm">
                            <thead className="border-b-[1.5px] border-[#111827] bg-[#f6f4ee] font-mono-data text-[11px] uppercase text-[#111827]">
                                <tr>
                                    <th className="px-4 py-3">User</th>
                                    <th className="px-4 py-3">Email</th>
                                    <th className="px-4 py-3">Role</th>
                                    <th className="px-4 py-3">Status</th>
                                    <th className="px-4 py-3">Registered</th>
                                    <th className="px-4 py-3 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200">
                                {users.map((u) => (
                                    <tr key={u._id} className="hover:bg-[#f6f4ee]/60">
                                        <td className="px-4 py-3 font-semibold text-[#111827]">
                                            {u.name}
                                        </td>
                                        <td className="px-4 py-3 font-mono-data text-xs text-slate-600">
                                            {u.email}
                                        </td>
                                        <td className="px-4 py-3">
                                            <select
                                                disabled={busyId === u._id}
                                                value={u.role}
                                                onChange={(e) =>
                                                    handleRoleChange(
                                                        u._id,
                                                        e.target.value as UserRole
                                                    )
                                                }
                                                aria-label={`Change role for ${u.name}`}
                                                className="rounded-lg border-[1.5px] border-[#111827] bg-white px-2 py-1 font-mono-data text-xs font-bold uppercase"
                                            >
                                                <option value="buyer">buyer</option>
                                                <option value="seller">seller</option>
                                                <option value="admin">admin</option>
                                            </select>
                                        </td>
                                        <td className="px-4 py-3">
                                            <StatusBadge status={u.status} />
                                        </td>
                                        <td className="px-4 py-3 text-xs text-slate-600">
                                            {new Date(u.createdAt).toLocaleDateString()}
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex justify-end gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => setSelectedUser(u)}
                                                    className="neo-btn neo-btn-outline px-2.5 py-1.5 text-xs"
                                                >
                                                    <Eye className="h-3.5 w-3.5" />
                                                    Details
                                                </button>
                                                <button
                                                    type="button"
                                                    disabled={busyId === u._id}
                                                    onClick={() => handleStatusToggle(u)}
                                                    className={`neo-btn px-2.5 py-1.5 text-xs ${
                                                        u.status === "blocked"
                                                            ? "bg-[#2dd4bf] text-[#111827]"
                                                            : "bg-[#ff6b6b] text-[#111827]"
                                                    }`}
                                                >
                                                    {u.status === "blocked" ? (
                                                        <>
                                                            <CheckCircle2 className="h-3.5 w-3.5" />
                                                            Unblock
                                                        </>
                                                    ) : (
                                                        <>
                                                            <Ban className="h-3.5 w-3.5" />
                                                            Block
                                                        </>
                                                    )}
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Backend Pagination Bar */}
                    <div className="flex flex-wrap items-center justify-between gap-3 border-t-[1.5px] border-[#111827] bg-[#f6f4ee] px-4 py-3 text-xs">
                        <span className="font-mono-data font-bold text-slate-600">
                            Page {meta.currentPage} of {meta.totalPages} ({meta.totalCount}{" "}
                            users)
                        </span>
                        <div className="flex gap-2">
                            <button
                                type="button"
                                disabled={page <= 1}
                                onClick={() => setPage((p) => Math.max(1, p - 1))}
                                className="neo-btn neo-btn-outline px-3 py-1.5 text-xs"
                            >
                                <ChevronLeft className="h-3.5 w-3.5" />
                                Prev
                            </button>
                            <button
                                type="button"
                                disabled={page >= meta.totalPages}
                                onClick={() => setPage((p) => p + 1)}
                                className="neo-btn neo-btn-outline px-3 py-1.5 text-xs"
                            >
                                Next
                                <ChevronRight className="h-3.5 w-3.5" />
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* User Details Modal */}
            {selectedUser && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#111827]/60 p-4 backdrop-blur-xs">
                    <div className="neo-card w-full max-w-lg bg-white p-6">
                        <div className="flex items-center justify-between border-b-[1.5px] border-[#111827] pb-3">
                            <h2 className="font-display text-xl font-bold text-[#111827]">
                                User Profile Details
                            </h2>
                            <button
                                type="button"
                                onClick={() => setSelectedUser(null)}
                                aria-label="Close modal"
                                className="neo-btn neo-btn-outline p-1.5"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>
                        <div className="mt-4 space-y-2.5 text-sm">
                            <p>
                                <span className="font-bold">Name:</span>{" "}
                                {selectedUser.name}
                            </p>
                            <p>
                                <span className="font-bold">Email:</span>{" "}
                                <span className="font-mono-data text-xs">
                                    {selectedUser.email}
                                </span>
                            </p>
                            <p>
                                <span className="font-bold">Role:</span>{" "}
                                <span className="font-mono-data uppercase">
                                    {selectedUser.role}
                                </span>
                            </p>
                            <p>
                                <span className="font-bold">Status:</span>{" "}
                                <StatusBadge status={selectedUser.status} />
                            </p>
                            {selectedUser.phone && (
                                <p>
                                    <span className="font-bold">Phone:</span>{" "}
                                    {selectedUser.phone}
                                </p>
                            )}
                            {selectedUser.bio && (
                                <p>
                                    <span className="font-bold">Bio:</span>{" "}
                                    {selectedUser.bio}
                                </p>
                            )}
                            {selectedUser.sellerApplication?.storeName && (
                                <p>
                                    <span className="font-bold">Store:</span>{" "}
                                    {selectedUser.sellerApplication.storeName} (
                                    {selectedUser.sellerApplication.status})
                                </p>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
