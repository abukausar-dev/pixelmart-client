"use client";

import React, { useState } from "react";
import { toast } from "sonner";
import { Clock, Mail, MapPin, Send } from "lucide-react";

export default function ContactPage() {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [subject, setSubject] = useState("");
    const [message, setMessage] = useState("");

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim() || !email.trim() || message.trim().length < 10) {
            toast.error("Please fill in your name, email, and a message (min 10 chars).");
            return;
        }
        toast.success("Message received! Our support team will reply within 24 hours.");
        setName("");
        setEmail("");
        setSubject("");
        setMessage("");
    };

    return (
        <div className="min-h-screen bg-[#f6f4ee] pb-20">
            <section className="bg-archival-grid border-b-[1.5px] border-[#111827] py-12 sm:py-16">
                <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
                    <span className="neo-badge bg-[#2dd4bf] text-[#111827]">
                        Support Desk
                    </span>
                    <h1 className="neo-section-heading mt-3">Contact PixelMart</h1>
                    <p className="mt-2 max-w-2xl text-sm text-slate-700 sm:text-base">
                        Have a question about an order, licensing, or your creator
                        application? Reach out and our team will assist promptly.
                    </p>
                </div>
            </section>

            <section className="mx-auto max-w-5xl px-4 pt-10 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                    <div className="space-y-4 lg:col-span-5">
                        <div className="neo-card bg-white p-5">
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-lg border-[1.5px] border-[#111827] bg-[#facc15]">
                                    <Mail className="h-5 w-5 text-[#111827]" />
                                </div>
                                <div>
                                    <p className="font-mono-data text-xs font-bold uppercase text-slate-500">
                                        Email Support
                                    </p>
                                    <p className="font-bold text-[#111827]">
                                        support@pixelmart.dev
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="neo-card bg-white p-5">
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-lg border-[1.5px] border-[#111827] bg-[#2dd4bf]">
                                    <MapPin className="h-5 w-5 text-[#111827]" />
                                </div>
                                <div>
                                    <p className="font-mono-data text-xs font-bold uppercase text-slate-500">
                                        Headquarters
                                    </p>
                                    <p className="font-bold text-[#111827]">
                                        Dhaka, Bangladesh (Global Digital Delivery)
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="neo-card bg-white p-5">
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-lg border-[1.5px] border-[#111827] bg-[#a78bfa]">
                                    <Clock className="h-5 w-5 text-[#111827]" />
                                </div>
                                <div>
                                    <p className="font-mono-data text-xs font-bold uppercase text-slate-500">
                                        Response Time
                                    </p>
                                    <p className="font-bold text-[#111827]">
                                        Within 24 Hours (Mon–Sat)
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="lg:col-span-7">
                        <form
                            onSubmit={handleSubmit}
                            className="neo-card space-y-4 bg-white p-6 sm:p-8"
                        >
                            <h2 className="font-display text-xl font-bold text-[#111827]">
                                Send a Message
                            </h2>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <label
                                        htmlFor="contact-name"
                                        className="mb-1.5 block text-sm font-bold text-[#111827]"
                                    >
                                        Your Name *
                                    </label>
                                    <input
                                        id="contact-name"
                                        type="text"
                                        required
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        placeholder="Alex Chen"
                                        className="neo-input"
                                    />
                                </div>
                                <div>
                                    <label
                                        htmlFor="contact-email"
                                        className="mb-1.5 block text-sm font-bold text-[#111827]"
                                    >
                                        Email Address *
                                    </label>
                                    <input
                                        id="contact-email"
                                        type="email"
                                        required
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="alex@example.com"
                                        className="neo-input"
                                    />
                                </div>
                            </div>

                            <div>
                                <label
                                    htmlFor="contact-subject"
                                    className="mb-1.5 block text-sm font-bold text-[#111827]"
                                >
                                    Subject
                                </label>
                                <input
                                    id="contact-subject"
                                    type="text"
                                    value={subject}
                                    onChange={(e) => setSubject(e.target.value)}
                                    placeholder="Order inquiry, seller application, licensing..."
                                    className="neo-input"
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="contact-message"
                                    className="mb-1.5 block text-sm font-bold text-[#111827]"
                                >
                                    Message *
                                </label>
                                <textarea
                                    id="contact-message"
                                    rows={4}
                                    required
                                    value={message}
                                    onChange={(e) => setMessage(e.target.value)}
                                    placeholder="Tell us how we can help..."
                                    className="neo-input h-auto min-h-[120px] py-2.5"
                                />
                            </div>

                            <button
                                type="submit"
                                className="neo-btn neo-btn-primary w-full py-3"
                            >
                                <Send className="h-4 w-4" />
                                Send Support Message
                            </button>
                        </form>
                    </div>
                </div>
            </section>
        </div>
    );
}
