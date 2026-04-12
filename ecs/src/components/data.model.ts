import { ObjectId } from "mongodb";

/**
 * Shared TypeScript interfaces for API payloads and UI state (users, claims, categories, charts).
 *
 * @author Max
 */

/**
 * Response shape when fetching multiple users.
 *
 * @author Max
 */
export interface Users {
    users: User[];
}

/**
 * Application user (e.g. employee) with auth-related fields and timestamps.
 *
 * @author Max
 */
export interface User {
    _id: string | Object;
    name: string;
    email: string;
    emailVerified: boolean;
    createdAt: Date;
    updatedAt: Date;
    /** Client-only formatted date string to avoid hydration mismatches. */
    formattedDate?: string;
}

/**
 * Response shape when fetching multiple claims.
 *
 * @author Max
 */
export interface Claims {
    claims: Claim[];
}

/**
 * Expense claim with status, receipt reference, and optional category-specific fields.
 *
 * @author Max
 */
export interface Claim {
    _id: string | ObjectId;
    /** Identifier of the employee who submitted the claim. */
    employee: string;
    category: string;
    description: string;
    amount: number;
    status: 'pending' | 'approved' | 'rejected';
    /** URL or placeholder string for the receipt asset. */
    receipt: string;
    /** Calendar date of the expense (form/API string). */
    date: string;
    createdAt: Date;
    updatedAt: Date;
    /** Client-only formatted date string to avoid hydration mismatches. */
    formattedDate?: string;
    /** Optional admin feedback on the claim. */
    adminComment?: string;

    /** Medical category: whether facehugger exposure was reported. */
    faceHuggerExposure?: boolean;
    /** Travel category: start location. */
    startLocation?: string;
    /** Travel category: end location. */
    endLocation?: string;
    /** Travel category: distance in km. */
    mileage?: number;
}

/**
 * Response shape when fetching multiple categories.
 *
 * @author Max
 */
export interface Categories {
    categories: Category[];
}

/**
 * Claim category; `default` marks built-in categories that may be protected from deletion.
 *
 * @author Max
 */
export interface Category {
    _id: string | ObjectId;
    name: string;
    default: boolean;
}

/**
 * Single series point for charts (e.g. Recharts pie/bar data).
 *
 * @author Max
 */
export interface ChartData {
    name: string;
    value: number;
}
