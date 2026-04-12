import { getJSONData } from "@/src/components/Toolkit";
import { Category } from "@/src/components/data.model";
import Footer from "@/src/components/Footer";
import Header from "@/src/components/Header";
import Link from "next/link";
import EmployeeSubmitClaimsForm from "./EmployeeSubmitClaimsForm";
import { auth } from "../../lib/auth";
import { headers } from "next/headers";

const API_BASE = process.env.API_BASE;
const FETCH_CATEGORIES_SCRIPT: string = `${API_BASE}/api/category/fetch`;

export default async function SubmitClaims() {
    // fetch only categories, not users
    let categories: Category[] = [];
    let employeeId = "";
    let hasError = false;

    try {
        // fetch the user's session
        const session = await auth.api.getSession({
            headers: await headers(),
        });

        // ensure a valid session before grabbing an id
        if (session && session.user) {
            employeeId = session.user.id;
        } else {
            hasError = true;
        }

        // fetch the categories
        let categoryData: any = await getJSONData(FETCH_CATEGORIES_SCRIPT, 0);
        if (categoryData && categoryData.categories) {
            categories = categoryData.categories;
        } else {
            hasError = true
        }

    } catch (error) {
        hasError = true;
    }

    return (
        <div className="flex flex-col min-h-screen items-center justify-center font-sans bg-[#4a4a4a]">
            <Header />
            <main className="flex grow flex-col items-center justify-center p-4">
                <div className="bg-white p-10 rounded-2xl shadow-2xl w-full max-w-3xl min-h-150 min-w-125 flex flex-col items-center">
                    <h1 className="text-2xl text-gray-700 text-center mb-2">Submit a Claim</h1>
                    <hr className="w-full border-gray-300 mb-8" />

                    {hasError ? (
                        <div className="text-red-500 font-bold mt-4 mb-4 text-center">
                            <p>Sorry, we had trouble loading the submission form. Please try again later.</p>
                        </div>
                    ) : (
                        /* Pass the fetched employeeId down to the client form */
                        <EmployeeSubmitClaimsForm categories={categories} employeeId={employeeId} />
                    )}

                    <div className="flex-none mt-6 pt-4 border-t border-gray-100 w-full flex justify-center">
                        <Link href="/employee/dashboard" className="text-sm text-gray-500 hover:text-gray-800 hover:underline transition-all flex items-center gap-2">
                            <span>←</span> Return to dashboard
                        </Link>
                    </div>
                </div>
            </main>
            <Footer />
        </div>
    );
}