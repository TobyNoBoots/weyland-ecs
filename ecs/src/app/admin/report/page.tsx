"use client";

import { sendJSONData } from "@/src/components/Toolkit";
import { ChartData } from "@/src/components/data.model";
import Header from "@/src/components/Header";
import Footer from "@/src/components/Footer";
import Link from "next/link";
import ReportCharts from "./ReportCharts";
import { useEffect, useState } from "react";

const REPORT_SCRIPT: string = "/api/report/generate";

export default function ReportPage() {
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [chartData, setChartData] = useState<ChartData[]>([]);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const fetchReportData = async (nextStartDate?: string, nextEndDate?: string) => {
        setError("");
        setLoading(true);

        const response: any = await sendJSONData(REPORT_SCRIPT, {
            startDate: nextStartDate ?? startDate,
            endDate: nextEndDate ?? endDate,
        });

        if (!response || response.status >= 400) {
            setError(response?.data?.error || "Failed to generate report.");
            setChartData([]);
            setLoading(false);
            return;
        }

        setChartData(response?.data?.chartData || []);
        setLoading(false);
    };

    useEffect(() => {
        fetchReportData("", "");
    }, []);

    const onGenerateReportClick = async () => {
        if (startDate && endDate && startDate > endDate) {
            setError("Start date must be before or equal to end date.");
            return;
        }
        await fetchReportData();
    };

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

                    <div className="w-full mb-6 flex flex-wrap items-end justify-center gap-4">
                        <div className="flex flex-col">
                            <label className="text-sm text-gray-600 mb-1">Start date</label>
                            <input
                                type="date"
                                value={startDate}
                                onChange={(e) => setStartDate(e.target.value)}
                                className="border border-gray-300 rounded-md px-3 py-2 text-sm text-gray-700"
                            />
                        </div>
                        <div className="flex flex-col">
                            <label className="text-sm text-gray-600 mb-1">End date</label>
                            <input
                                type="date"
                                value={endDate}
                                onChange={(e) => setEndDate(e.target.value)}
                                className="border border-gray-300 rounded-md px-3 py-2 text-sm text-gray-700"
                            />
                        </div>
                        <button
                            onClick={onGenerateReportClick}
                            disabled={loading}
                            className="bg-blue-400 text-gray-700 px-5 py-2 rounded-lg border border-gray-400 hover:bg-blue-500 transition-colors shadow-sm text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? "Generating..." : "Generate Report"}
                        </button>
                    </div>

                    {chartData.length > 0 ? (
                        <ReportCharts data={chartData} />
                    ) : (
                        <div className="flex grow items-center justify-center">
                            <p className="text-gray-400 italic font-mono">
                                {loading ? "Loading report..." : "No data available for selected date range."}
                            </p>
                        </div>
                    )}

                    {error && (
                        <p className="text-red-500 font-bold mt-4">{error}</p>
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