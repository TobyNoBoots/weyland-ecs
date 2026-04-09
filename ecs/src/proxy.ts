import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/src/app/lib/auth";

export async function proxy(request: NextRequest) {
    const session = await auth.api.getSession({
        headers: await headers()
    })

    if (!session) {
        return NextResponse.redirect(new URL("/", request.url));
    }

    // get the users current role
    const role = session.user.role;
    // get the path that is attempting to be accessed
    const { pathname } = request.nextUrl;

    // Employee trying to access admin → block
    if (role === "employee" && pathname.startsWith("/admin")) {
        return NextResponse.redirect(new URL("/employee", request.url));
    }

    // Admin trying to access employee → (optional rule)
    if (role === "admin" && pathname.startsWith("/employee")) {
        return NextResponse.redirect(new URL("/admin/dashboard", request.url));
    }

    return NextResponse.next();
}

export const config = {
    matcher: ['/employee/:path*', '/admin/:path*'],
};