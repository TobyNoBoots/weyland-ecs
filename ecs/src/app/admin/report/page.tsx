import { getJSONData } from "@/src/components/Toolkit";
import { Claim } from "@/src/components/data.model";
import Header from "@/src/components/Header";
import Footer from "@/src/components/Footer";
import Link from "next/link";
import ReportCharts from "./ReportCharts";

const API_BASE = process.env.API_BASE;
const FETCH_CLAIMS_SCRIPT: string = `${API_BASE}/api/claim/fetch`;

export default async function ReportPage() {
    const data: any = await getJSONData(FETCH_CLAIMS_SCRIPT, 0);
    const claims: Claim[] = data.claims || [];

    // transform the data to group sums by their categories
    const categoryMap: Record<string, number> = {};

    claims.forEach((claim) => {
        const cat = claim.category || "Uncategorized";
        const amt = Number(claim.amount) || 0;
        categoryMap[cat] = (categoryMap[cat] || 0) + amt;
    });

    // format for Recharts
    const chartData = Object.entries(categoryMap).map(([name, value]) => ({
        name,
        value: parseFloat(value.toFixed(2)),
    }));

    return (
        <div className="flex flex-col min-h-screen items-center font-sans bg-[#4a4a4a]">
            <Header />

            <main className="flex grow flex-col items-center justify-center p-4 w-full">
                <div className="bg-white p-10 rounded-2xl shadow-2xl w-full max-w-4xl min-h-150 flex flex-col items-center">
                    <div className="w-full mb-8">
                        <h1 className="text-2xl text-gray-700 text-center mb-2 font-light uppercase tracking-widest">Corporate Expenditure Report</h1>
                        <p className="text-center text-xs text-gray-400 mb-4 italic">Property of Weyland-Yutani Corp - Internal Use Only</p>
                        <hr className="w-full border-gray-300" />
                    </div>

                    {chartData.length > 0 ? (
                        <ReportCharts data={chartData} />
                    ) : (
                        <div className="flex grow items-center justify-center">
                            <p className="text-gray-400 italic font-mono">No data available for generation.</p>
                        </div>
                    )}

                    <div className="flex-none mt-6 pt-4 border-t border-gray-100 w-full flex justify-center">
                        <Link href="/admin/dashboard" className="text-sm text-gray-500 hover:text-gray-800 hover:underline transition-all flex items-center gap-2">
                            <span>←</span> Return to dashboard
                        </Link>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}