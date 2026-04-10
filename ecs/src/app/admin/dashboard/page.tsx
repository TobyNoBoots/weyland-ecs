import Footer from "@/src/components/Footer";
import Header from "@/src/components/Header";
import SignOutButton from "@/src/components/SignOutButton";
import Link from "next/link";

export default function EmployeeDashboard() {
    return (
        <div className="flex flex-col min-h-screen items-center justify-center font-sans bg-[#4a4a4a]">
            <Header />
            <main className="flex grow flex-col items-center justify-center p-4">

                <div className="bg-white p-10 rounded-2xl shadow-2xl w-full max-w-3xl min-h-150 min-w-125 flex flex-col items-center">
                    <h2 className="text-gray-800 text-xl mb-2">Admin Dashboard</h2>
                    <hr className="w-full border-gray-300 mb-8" />

                    <div className="w-full space-y-6">

                        <Link href="/admin/submit-claims" className="flex justify-center pt-5">
                            <button className="bg-blue-400 text-gray-700 w-80 py-2 rounded-lg border border-gray-400 hover:bg-blue-500 transition-colors shadow-sm text-md">
                                Add a Claim
                            </button>
                        </Link>

                        <Link href="/admin/view-claims" className="flex justify-center pt-5">
                            <button className="bg-blue-400 text-gray-700 w-80 py-2 rounded-lg border border-gray-400 hover:bg-blue-500 transition-colors shadow-sm text-md">
                                Review Claims
                            </button>
                        </Link>

                        <Link href="/admin/category" className="flex justify-center pt-5">
                            <button className="bg-blue-400 text-gray-700 w-80 py-2 rounded-lg border border-gray-400 hover:bg-blue-500 transition-colors shadow-sm text-md">
                                Edit Claim Categories
                            </button>
                        </Link>

                        <Link href="/admin/register-employee" className="flex justify-center pt-5">
                            <button className="bg-blue-400 text-gray-700 w-80 py-2 rounded-lg border border-gray-400 hover:bg-blue-500 transition-colors shadow-sm text-md">
                                Add or Remove Employees
                            </button>
                        </Link>

                        <Link href="/admin/report" className="flex justify-center pt-5">
                            <button className="bg-blue-400 text-gray-700 w-80 py-2 rounded-lg border border-gray-400 hover:bg-blue-500 transition-colors shadow-sm text-md">
                                View Expediture Report
                            </button>
                        </Link>

                    </div>
                    <SignOutButton />


                </div>

            </main>
            <Footer />
        </div>
    );
}