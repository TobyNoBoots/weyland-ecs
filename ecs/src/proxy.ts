import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/src/app/lib/auth";

export async function proxy(request: NextRequest) {
    const { pathname } = request.nextUrl;

    // Allow public access to exactly "/admin"
    if (pathname === "/admin") {
        return NextResponse.next();
    }

    const session = await auth.api.getSession({
        headers: await headers()
    });

    // Only protect /admin/* (except /admin) and /employee/*
    const isProtectedRoute =
        pathname.startsWith("/admin/") || pathname.startsWith("/employee");

    if (!session && isProtectedRoute) {
        return NextResponse.redirect(new URL("/", request.url));
    }

    // If no session and not protected → allow (e.g. "/")
    if (!session) {
        return NextResponse.next();
    }

    const role = session.user.role;

    // Admin visiting root → send to dashboard
    if (role === "admin" && pathname === "/") {
        return NextResponse.redirect(new URL("/admin/dashboard", request.url));
    }

    // Employee trying to access admin → block
    if (role === "employee" && pathname.startsWith("/admin")) {
        return NextResponse.redirect(new URL("/", request.url));
    }

    // Admin trying to access employee → redirect
    if (role === "admin" && pathname.startsWith("/employee")) {
        return NextResponse.redirect(new URL("/admin/dashboard", request.url));
    }

    return NextResponse.next();
}

export const config = {
    matcher: ['/', '/employee/:path*', '/admin/:path*'],
};