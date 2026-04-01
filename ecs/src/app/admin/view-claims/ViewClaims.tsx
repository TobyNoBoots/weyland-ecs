"use client"
import { Claim, Claims } from "@/src/components/data.model";
import Footer from "@/src/components/Footer";
import Header from "@/src/components/Header";
import { sendJSONData } from "@/src/components/Toolkit";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function ViewClaims({ claims }: { claims: Claim[] }) {
    const [formattedClaims, setFormattedClaims] = useState(claims); // hold the formatted claim array
    const [error, setError] = useState<string>("");
    const [success, setSuccess] = useState<string>("");
    const [updatingClaimId, setUpdatingClaimId] = useState<string>("");
    const [statusFilter, setStatusFilter] = useState<"all" | "pending" | "approved" | "rejected">("all");
    const UPDATE_CLAIM_SCRIPT: string = "/api/claim/update";
    const FETCH_CLAIMS_BY_STATUS_SCRIPT: string = "/api/claim/fetchbystatus";
    const router = useRouter();
    const filterCycle: Array<"all" | "pending" | "approved" | "rejected"> = ["all", "pending", "approved", "rejected"];

    const formatClaims = (claimsToFormat: Claim[]) =>
        claimsToFormat.map((claim) => ({
            ...claim,
            formattedDate: new Date(claim.createdAt).toDateString()
        }));

    // whenever we recieve claims, format the date on each entry and set the formatted claim array to the updated array. this fixes the hydration issue we get when fetching the claim array from the server component and passing it into a client component
    useEffect(() => {
        setFormattedClaims(formatClaims(claims));
    }, [claims]);

    const fetchClaimsByStatus = async (nextFilter: "all" | "pending" | "approved" | "rejected") => {
        if (nextFilter === "all") {
            setFormattedClaims(formatClaims(claims));
            return;
        }

        const response: any = await sendJSONData(
            FETCH_CLAIMS_BY_STATUS_SCRIPT,
            { status: nextFilter },
            "POST"
        );

        if (!response || response.status >= 400) {
            setError(response?.data?.error || "Failed to fetch claims by status.");
            return;
        }

        const filteredClaims: Claim[] = response?.data?.claims || [];
        setFormattedClaims(formatClaims(filteredClaims));
    };

    const onStatusHeaderClick = async () => {
        setError("");
        setSuccess("");
        const currentIndex = filterCycle.indexOf(statusFilter);
        const nextFilter = filterCycle[(currentIndex + 1) % filterCycle.length];
        setStatusFilter(nextFilter);
        await fetchClaimsByStatus(nextFilter);
    };

    const onStatusChange = async (claimId: string, nextStatus: string) => {
        setError("");
        setSuccess("");
        setUpdatingClaimId(claimId);

        const updateJson = { id: claimId, status: nextStatus };
        const response: any = await sendJSONData(UPDATE_CLAIM_SCRIPT, updateJson, "POST");

        if (!response || response.status >= 400) {
            setError(response?.data?.error || "Failed to update claim status.");
            setUpdatingClaimId("");
            return;
        }

        if (statusFilter === "all") {
            setFormattedClaims((prevClaims) =>
                prevClaims.map((claim) =>
                    claim._id.toString() === claimId
                        ? { ...claim, status: nextStatus as Claim["status"] }
                        : claim
                )
            );
        } else {
            await fetchClaimsByStatus(statusFilter);
        }
        setSuccess("Claim status updated.");
        setUpdatingClaimId("");
        router.refresh();
    };

    return (
        <div className="flex flex-col min-h-screen items-center justify-center font-sans bg-[#4a4a4a]">
            <Header />
            <main className="flex grow flex-col items-center justify-center p-4 w-full">
                <div className="bg-white p-10 rounded-2xl shadow-2xl w-full max-w-3xl h-150 min-w-150 flex flex-col items-center">
                    <div className="flex-none">
                        {/* fix line here too @Caleb */}
                        <h2 className="text-gray-800 text-xl mb-2 px-77">Claims:</h2>
                        <hr className="w-full border-gray-300 mb-4" />
                    </div>

                    <div className="grow overflow-y-auto w-full pr-2 custom-scrollbar">
                        <table className="w-full text-left border-collapse">
                            <thead className="sticky top-0 bg-white z-10">
                                <tr className="text-gray-600 text-sm uppercase tracking-wider border-b border-gray-300">
                                    <th
                                        className="pb-4 px-4 font-normal cursor-pointer select-none hover:text-gray-800"
                                        onClick={onStatusHeaderClick}
                                        title="Click to cycle status filter"
                                    >
                                        Status ({statusFilter})
                                    </th>
                                    <th className="pb-4 px-4 font-normal">Category/Details</th>
                                    <th className="pb-4 px-4 font-normal">Amount</th>
                                    <th className="pb-4 px-4 font-normal">Date</th>
                                    <th className="pb-4 px-4 font-normal text-center">Image File</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-gray-100">
                                {/* Render each claim from the array */}
                                {formattedClaims.map((claim) => (
                                    <tr
                                        key={claim._id.toString()}
                                        className="hover:bg-gray-300 transition-colors"
                                    >
                                        {/* Status box – colour is derived from claim.status */}
                                        <td className="py-10 px-4">
                                            <div
                                                className={`w-12 h-12 rounded-md shadow-sm border border-gray-300 mx-auto ${
                                                    // Example: yellow for “Pending”, green for “Approved”, red for “Rejected”
                                                    claim.status === "pending"
                                                        ? "bg-yellow-400"
                                                        : claim.status === "approved"
                                                            ? "bg-green-400"
                                                            : claim.status === "rejected"
                                                                ? "bg-red-400"
                                                                : "bg-gray-300"
                                                    }`}
                                                title={claim.status}
                                            ></div>
                                            <select
                                                className="mt-2 w-full rounded-md border border-gray-300 px-2 py-1 text-sm text-gray-700 bg-white"
                                                value={claim.status}
                                                disabled={updatingClaimId === claim._id.toString()}
                                                onChange={(e) => onStatusChange(claim._id.toString(), e.target.value)}
                                            >
                                                <option value="pending">Pending</option>
                                                <option value="approved">Approved</option>
                                                <option value="rejected">Rejected</option>
                                            </select>
                                        </td>

                                        {/* Category / Details */}
                                        <td className="py-10 px-4">
                                            <div className="flex flex-col">
                                                <span className="font-semibold text-gray-800">
                                                    {claim.category}
                                                </span>
                                                <span className="text-sm text-gray-500">
                                                    {claim.description}
                                                </span>
                                            </div>
                                        </td>

                                        {/* Amount */}
                                        <td className="py-10 px-4 text-gray-600 font-medium">
                                            {claim.amount}
                                        </td>

                                        {/* Date */}
                                        <td className="py-10 px-4 text-gray-600">{claim.formattedDate}</td>

                                        {/* Image file placeholder / thumbnail */}
                                        <td className="py-10 px-4">
                                            <div className="flex justify-center">
                                                {claim.receipt ? (
                                                    <a href={claim.receipt} target="_blank" className="text-gray-800 hover:underline">View Receipt</a>
                                                ) : (
                                                    <div className="w-14 h-14 bg-gray-200 rounded border border-dashed border-gray-400 flex items-center cursor-pointer hover:bg-gray-300 transition-colors">
                                                        <span className="text-[10px] text-gray-800 text-center uppercase">
                                                            View<br />File
                                                        </span>
                                                    </div>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}

                                {/* Optional: fallback UI when there are no claims */}
                                {claims.length === 0 && (
                                    <tr>
                                        <td colSpan={5} className="py-10 text-center text-gray-400 italic">
                                            No claims to display
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    <div className="flex-none mt-6 pt-4 border-t border-gray-300 w-full flex justify-center">
                        <Link
                            href="/admin/dashboard"
                            className="text-sm text-gray-500 hover:text-gray-800 hover:underline transition-all flex items-center gap-2"
                        >
                            <span>←</span> Return to dashboard
                        </Link>
                    </div>
                    {error && <p className="text-red-500 font-bold mt-4">{error}</p>}
                    {success && <p className="text-green-600 font-bold mt-4">{success}</p>}
                </div>
            </main>
            <Footer />
        </div>
    );
}