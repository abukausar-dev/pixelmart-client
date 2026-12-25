import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { ensureMongoConnected } from "@/lib/mongodb";
import { toNextJsHandler } from "better-auth/next-js";

const handler = toNextJsHandler(auth);

export async function GET(req: NextRequest) {
    await ensureMongoConnected();
    return handler.GET(req);
}

export async function POST(req: NextRequest) {
    await ensureMongoConnected();
    return handler.POST(req);
}
