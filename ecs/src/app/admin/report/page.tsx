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
        
    );
}