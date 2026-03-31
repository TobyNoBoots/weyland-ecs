import { ObjectId } from "mongodb";

export interface Users {
    users: User[];
}

export interface User {
    _id: string | Object;
    name: string;
    email: string;
    emailVerified: boolean;
    createdAt: Date;
    updatedAt: Date;
    formattedDate?: string; // optional property to address hydration issues
}

export interface Claims {
    claims: Claim[];
}

export interface Claim {
    _id: string | ObjectId;
    employee: string; // for tracking who the claim belongs to
    category: string;
    description: string;
    amount: number;
    status: 'pending' | 'approved' | 'rejected';
    receipt: string; // I'll keep this as a string for now, but it should be changed to the proper type soon @Max
    date: string; // date of expense
    createdAt: Date;
    updatedAt: Date;
    formattedDate?: string; // optional property to address hydration issues
    adminComment?: string; // added for admin feedback

    // category specific fields
    faceHuggerExposure?: boolean; //specific to medical
    startLocation?: string; // specific to travel
    endLocation?: string; // also travel
    mileage?: number; // travel
}

export interface Categories {
    categories: Category[];
}

export interface Category {
    _id: string | ObjectId;
    name: string;
    default: boolean;
}

export interface ChartData {
    name: string;
    value: number;
}