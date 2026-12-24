"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
    CheckCircle2,
    Download,
    ExternalLink,
    History,
    Printer,
    Receipt,
    ShoppingBag,
    X,
} from "lucide-react";
import { apiClient, ApiClientError } from "@/lib/api-client";
import {
    DashboardHeader,
    StatusBadge,
} from "@/components/dashboard/DashboardPrimitives";

interface PurchasedItem {
    productId: string;
    title: string;
    thumbnail?: string;
    priceAtPurchase: number;
    grossAmount: number;
    version?: string;
    fileType?: string;
    fileSize?: string;
    updateNotes?: Array<{
        version: string;
        note: string;
        releasedAt: string;
    }>;
}

interface PaymentReceiptInfo {
    transactionId: string;
    gateway: string;
    currency: string;
    status: string;
    validatedAt?: string | null;
}

interface OrderRecord {
    _id: string;
    orderNumber: string;
    buyerEmail?: string;
    subtotal: number;
    discountAmount: number;
    couponCode?: string;
    totalAmount: number;
    paymentStatus: string;
    orderStatus: string;
    payment?: PaymentReceiptInfo | null;
    items: PurchasedItem[];
    createdAt: string;
}

interface DownloadAuthResponse {
    success: boolean;
    data: {
        productId: string;
        orderNumber: string;
        title: string;
        fileName: string;
        fileType: string;
        fileSize: string;
        version: string;
        downloadUrl: string;
        authorizedAt: string;
    };
}

export default function BuyerPurchasesPage() {
    const [orders, setOrders] = useState<OrderRecord[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [downloadingId, setDownloadingId] = useState<string | null>(null);
    const [lastAuthorized, setLastAuthorized] =
        useState<DownloadAuthResponse["data"] | null>(null);
    const [activePaySlip, setActivePaySlip] = useState<OrderRecord | null>(null);

    useEffect(() => {
        let active = true;
        const load = async () => {
            try {
                const res = await apiClient<{ success: boolean; data: OrderRecord[] }>(
                    "/orders/my-purchases",
                    { requireAuth: true }
                );
                if (active) setOrders(res.data || []);
            } catch (err) {
                if (active) {
                    toast.error(
                        err instanceof Error
                            ? err.message
                            : "Unable to load purchases."
                    );
                }
            } finally {
                if (active) setIsLoading(false);
            }
        };
        void load();
        return () => {
            active = false;
        };
    }, []);

    const handleSecureDownload = async (productId: string) => {
        setDownloadingId(productId);
        try {
            const res = await apiClient<DownloadAuthResponse>(
                `/products/${productId}/download`,
                { requireAuth: true }
            );
            setLastAuthorized(res.data);
            toast.success(
                `Download authorized: ${res.data.fileName} (${res.data.fileSize || res.data.fileType})`
            );
        } catch (err) {
            toast.error(
                err instanceof ApiClientError
                    ? err.message
                    : "Download authorization failed."
            );
        } finally {
            setDownloadingId(null);
        }
    };

    return (
        <div>
            <DashboardHeader
                badge="My Purchases"
                title="Order History & Secure Downloads"
                subtitle="Access your verified digital product licenses, transaction summaries, and latest creator version updates."
            />

            {/* Authorized Download Banner */}
            {lastAuthorized && (
                <div className="neo-card mb-6 flex flex-wrap items-center justify-between gap-4 bg-[#2dd4bf] p-4 text-[#111827]">
                    <div className="flex items-start gap-3">
                        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
                        <div className="text-xs sm:text-sm">
                            <p className="font-bold">
                                Authorized Download Ready: {lastAuthorized.title} (v
                                {lastAuthorized.version})
                            </p>
                            <p className="font-mono-data text-xs opacity-85">
                                File: {lastAuthorized.fileName} · Order{" "}
                                {lastAuthorized.orderNumber}
                            </p>
                        </div>
                    </div>
                    <a
                        href={lastAuthorized.downloadUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="neo-btn neo-btn-dark py-2 text-xs"
                    >
                        <ExternalLink className="h-3.5 w-3.5" />
                        Open Asset Link
                    </a>
                </div>
            )}

            {isLoading ? (
                <div className="space-y-4">
                    {Array.from({ length: 3 }).map((_, idx) => (
                        <div
                            key={idx}
                            className="neo-card h-40 animate-pulse bg-white"
                        />
                    ))}
                </div>
            ) : orders.length === 0 ? (
                <div className="neo-card bg-white p-12 text-center">
                    <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl border-[1.5px] border-[#111827] bg-[#facc15]">
                        <ShoppingBag className="h-7 w-7 text-[#111827]" />
                    </div>
                    <h2 className="font-display text-xl font-bold text-[#111827]">
                        No orders found yet
                    </h2>
                    <p className="mt-1 text-sm text-slate-600">
                        Once you purchase digital assets, your orders and protected
                        download links will appear here.
                    </p>
                    <Link href="/explore" className="neo-btn neo-btn-primary mt-5">
                        Explore Products
                    </Link>
                </div>
            ) : (
                <div className="space-y-5">
                    {orders.map((order) => (
                        <article
                            key={order._id}
                            id={`order-${order._id}`}
                            className="neo-card overflow-hidden bg-white"
                        >
                            {/* Order Meta Header */}
                            <div className="flex flex-wrap items-center justify-between gap-3 border-b-[1.5px] border-[#111827] bg-[#f6f4ee] px-5 py-3.5 text-xs">
                                <div className="flex flex-wrap items-center gap-4">
                                    <div>
                                        <span className="font-mono-data block text-[10px] uppercase text-slate-500">
                                            Order ID
                                        </span>
                                        <span className="font-mono-data font-bold text-[#111827]">
                                            {order.orderNumber}
                                        </span>
                                    </div>
                                    <div>
                                        <span className="font-mono-data block text-[10px] uppercase text-slate-500">
                                            Purchase Date
                                        </span>
                                        <span className="font-semibold text-[#111827]">
                                            {new Date(order.createdAt).toLocaleDateString()}
                                        </span>
                                    </div>
                                    <div>
                                        <span className="font-mono-data block text-[10px] uppercase text-slate-500">
                                            Total Amount
                                        </span>
                                        <span className="font-mono-data font-bold text-[#111827]">
                                            ${order.totalAmount.toFixed(2)}
                                            {order.couponCode
                                                ? ` (${order.couponCode})`
                                                : ""}
                                        </span>
                                    </div>
                                    {order.payment?.transactionId && (
                                        <div>
                                            <span className="font-mono-data block text-[10px] uppercase text-slate-500">
                                                Gateway / Txn ID
                                            </span>
                                            <span className="font-mono-data font-semibold text-[#111827]">
                                                {order.payment.gateway.toUpperCase()} ·{" "}
                                                {order.payment.transactionId.slice(0, 14)}…
                                            </span>
                                        </div>
                                    )}
                                </div>

                                <div className="flex flex-wrap items-center gap-2">
                                    <StatusBadge status={order.paymentStatus} />
                                    <StatusBadge status={order.orderStatus} />
                                    {order.paymentStatus === "paid" && (
                                        <button
                                            type="button"
                                            onClick={() => setActivePaySlip(order)}
                                            className="neo-btn neo-btn-outline px-3 py-1.5 text-xs"
                                        >
                                            <Receipt className="h-3.5 w-3.5 text-[#4f46e5]" />
                                            Pay Slip
                                        </button>
                                    )}
                                </div>
                            </div>

                            {/* Purchased Items + Protected Download + Update Notes */}
                            <div className="divide-y divide-slate-200 p-5">
                                {order.items.map((item) => {
                                    const latestNote =
                                        item.updateNotes && item.updateNotes.length > 0
                                            ? item.updateNotes[
                                                  item.updateNotes.length - 1
                                              ]
                                            : null;

                                    return (
                                        <div
                                            key={item.productId}
                                            className="flex flex-col justify-between gap-4 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
                                        >
                                            <div className="min-w-0 flex-1">
                                                <Link
                                                    href={`/products/${item.productId}`}
                                                    className="font-display text-base font-bold text-[#111827] hover:text-[#4f46e5]"
                                                >
                                                    {item.title}
                                                </Link>
                                                <p className="mt-0.5 font-mono-data text-xs text-slate-600">
                                                    ${item.grossAmount.toFixed(2)} ·{" "}
                                                    {item.fileType || "ZIP"}{" "}
                                                    {item.fileSize
                                                        ? `(${item.fileSize})`
                                                        : ""}{" "}
                                                    · v{item.version || "1.0.0"}
                                                </p>

                                                {latestNote && (
                                                    <div className="mt-2 inline-flex items-center gap-1.5 rounded-md border border-[#111827]/20 bg-[#f6f4ee] px-2.5 py-1 text-[11px] text-slate-700">
                                                        <History className="h-3 w-3 text-[#4f46e5]" />
                                                        <span className="font-mono-data font-bold">
                                                            v{latestNote.version}:
                                                        </span>
                                                        <span className="truncate">
                                                            {latestNote.note}
                                                        </span>
                                                    </div>
                                                )}
                                            </div>

                                            <div className="shrink-0">
                                                {order.paymentStatus === "paid" ? (
                                                    <button
                                                        type="button"
                                                        disabled={
                                                            downloadingId ===
                                                            item.productId
                                                        }
                                                        onClick={() =>
                                                            handleSecureDownload(
                                                                item.productId
                                                            )
                                                        }
                                                        className="neo-btn neo-btn-yellow py-2 text-xs"
                                                    >
                                                        <Download className="h-4 w-4" />
                                                        {downloadingId ===
                                                        item.productId
                                                            ? "Authorizing..."
                                                            : "Download Asset"}
                                                    </button>
                                                ) : (
                                                    <span className="font-mono-data text-xs font-semibold uppercase text-slate-500">
                                                        Payment Required
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </article>
                    ))}
                </div>
            )}

            {/* Official Product-Wise Payment Receipt / Pay Slip Modal */}
            {activePaySlip && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#111827]/60 p-4 backdrop-blur-xs">
                    <div className="neo-card max-h-[90vh] w-full max-w-2xl overflow-y-auto bg-white p-6 sm:p-8">
                        <div className="flex items-start justify-between gap-4 border-b-[1.5px] border-[#111827] pb-4">
                            <div>
                                <span className="neo-badge bg-[#2dd4bf] text-[#111827]">
                                    Official Payment Receipt
                                </span>
                                <h2 className="mt-2 font-display text-2xl font-bold text-[#111827]">
                                    PixelMart Pay Slip
                                </h2>
                                <p className="font-mono-data text-xs text-slate-600">
                                    Order #{activePaySlip.orderNumber}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setActivePaySlip(null)}
                                aria-label="Close pay slip"
                                className="neo-btn neo-btn-outline p-2"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>

                        {/* Payment Audit Details */}
                        <div className="mt-5 grid grid-cols-1 gap-3 rounded-xl border-[1.5px] border-[#111827] bg-[#f6f4ee] p-4 text-xs sm:grid-cols-2">
                            <div>
                                <span className="font-mono-data uppercase text-slate-500">
                                    Billed To
                                </span>
                                <p className="mt-0.5 font-bold text-[#111827]">
                                    {activePaySlip.buyerEmail || "Verified Buyer"}
                                </p>
                            </div>
                            <div>
                                <span className="font-mono-data uppercase text-slate-500">
                                    Payment Gateway
                                </span>
                                <p className="mt-0.5 font-mono-data font-bold uppercase text-[#111827]">
                                    {activePaySlip.payment?.gateway || "STRIPE"} (
                                    {activePaySlip.payment?.currency || "USD"})
                                </p>
                            </div>
                            <div className="sm:col-span-2">
                                <span className="font-mono-data uppercase text-slate-500">
                                    Transaction ID
                                </span>
                                <p className="mt-0.5 break-all font-mono-data font-bold text-[#111827]">
                                    {activePaySlip.payment?.transactionId ||
                                        activePaySlip._id}
                                </p>
                            </div>
                            <div>
                                <span className="font-mono-data uppercase text-slate-500">
                                    Validated Date
                                </span>
                                <p className="mt-0.5 font-semibold text-[#111827]">
                                    {new Date(
                                        activePaySlip.payment?.validatedAt ||
                                            activePaySlip.createdAt
                                    ).toLocaleString()}
                                </p>
                            </div>
                            <div>
                                <span className="font-mono-data uppercase text-slate-500">
                                    Payment Status
                                </span>
                                <div className="mt-1">
                                    <StatusBadge status={activePaySlip.paymentStatus} />
                                </div>
                            </div>
                        </div>

                        {/* Product-Wise Line Items Table */}
                        <div className="mt-6">
                            <h3 className="font-mono-data mb-2 text-xs font-bold uppercase text-slate-600">
                                Product-Wise Breakdown
                            </h3>
                            <div className="overflow-x-auto rounded-xl border-[1.5px] border-[#111827]">
                                <table className="w-full text-left text-xs">
                                    <thead className="border-b-[1.5px] border-[#111827] bg-[#f6f4ee] font-mono-data uppercase text-[#111827]">
                                        <tr>
                                            <th className="px-4 py-2.5">Product</th>
                                            <th className="px-4 py-2.5">Format</th>
                                            <th className="px-4 py-2.5 text-right">
                                                List Price
                                            </th>
                                            <th className="px-4 py-2.5 text-right">
                                                Paid
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-200">
                                        {activePaySlip.items.map((item) => (
                                            <tr key={item.productId}>
                                                <td className="px-4 py-3 font-semibold text-[#111827]">
                                                    {item.title}
                                                </td>
                                                <td className="px-4 py-3 font-mono-data text-slate-600">
                                                    {item.fileType || "ZIP"} · v
                                                    {item.version || "1.0.0"}
                                                </td>
                                                <td className="px-4 py-3 text-right font-mono-data text-slate-600">
                                                    ${item.priceAtPurchase.toFixed(2)}
                                                </td>
                                                <td className="px-4 py-3 text-right font-mono-data font-bold text-[#111827]">
                                                    ${item.grossAmount.toFixed(2)}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {/* Summary Totals */}
                        <div className="mt-5 space-y-1.5 border-t border-slate-200 pt-4 text-sm">
                            <div className="flex justify-between text-slate-600">
                                <span>Subtotal</span>
                                <span className="font-mono-data font-semibold text-[#111827]">
                                    ${activePaySlip.subtotal.toFixed(2)}
                                </span>
                            </div>
                            {activePaySlip.discountAmount > 0 && (
                                <div className="flex justify-between text-emerald-700">
                                    <span>
                                        Coupon Discount (
                                        {activePaySlip.couponCode || "APPLIED"})
                                    </span>
                                    <span className="font-mono-data font-semibold">
                                        -${activePaySlip.discountAmount.toFixed(2)}
                                    </span>
                                </div>
                            )}
                            <div className="flex justify-between border-t-[1.5px] border-[#111827] pt-2.5 text-base font-bold text-[#111827]">
                                <span>Total Paid</span>
                                <span className="font-mono-data text-xl">
                                    ${activePaySlip.totalAmount.toFixed(2)}
                                </span>
                            </div>
                        </div>

                        <div className="mt-6 flex flex-wrap justify-end gap-3 print:hidden">
                            <button
                                type="button"
                                onClick={() => window.print()}
                                className="neo-btn neo-btn-yellow py-2 text-xs"
                            >
                                <Printer className="h-4 w-4" />
                                Print / Save PDF
                            </button>
                            <button
                                type="button"
                                onClick={() => setActivePaySlip(null)}
                                className="neo-btn neo-btn-dark py-2 text-xs"
                            >
                                Close Receipt
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
