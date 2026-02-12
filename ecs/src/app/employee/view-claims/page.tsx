import Footer from "@/src/components/Footer";
import Header from "@/src/components/Header";
import Link from "next/link";

export default function ViewClaims() {
    return (
        <div className="flex flex-col min-h-screen items-center justify-center font-sans bg-[#4a4a4a]">
            <Header />
            <main className="flex grow flex-col items-center justify-center p-4 w-full">

                <div className="bg-white p-10 rounded-2xl shadow-2xl w-full max-w-3xl h-150 min-w-150 flex flex-col items-center">
                    <div className="flex-none">
                        {/* fix line @Caleb */}
                        <h2 className="text-gray-800 text-xl mb-2 px-77">Claims:</h2>
                        <hr className="w-full border-gray-300 mb-4" />
                    </div>

                    <div className="grow overflow-y-auto w-full pr-2 custom-scrollbar">
                        <table className="w-full text-left border-collapse">
                            <thead className="sticky top-0 bg-white z-10">
                                <tr className="text-gray-600 text-sm uppercase tracking-wider border-b border-gray-300">
                                    <th className="pb-4 px-4 font-normal">Status</th>
                                    <th className="pb-4 px-4 font-normal">Category/Details</th>
                                    <th className="pb-4 px-4 font-normal">Amount</th>
                                    <th className="pb-4 px-4 font-normal">Date</th>
                                    <th className="pb-4 px-4 font-normal text-center">Image File</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-gray-100">
                                {/* EXAMPLE CLAIM - delete later when backend is wired up */}
                                {[...Array(10)].map((_, i) => (
                                    <tr key={i} className="hover:bg-gray-300 transition-colors">
                                        {/* Status box with coloured div */}
                                        <td className="py-10 px-4">
                                            <div className="w-12 h-12 bg-yellow-400 rounded-md shadow-sm border border-gray-300 mx-auto md:mx-0" title="Pending"></div>
                                        </td>

                                        <td className="py-10 px-4">
                                            <div className="flex flex-col">
                                                <span className="font-semibold text-gray-800">Travel</span>
                                                <span className="font-sm text-gray-500">Business trip to HQ</span>
                                            </div>
                                        </td>

                                        <td className="py-10 px-4 text-gray-600 font-medium">
                                            $10.00
                                        </td>

                                        <td className="py-10 px-4 text-gray-600">
                                            08/02/2026
                                        </td>

                                        {/* Image file placeholder */}
                                        <td className="py-10 px-4">
                                            <div className="flex justify-center">
                                                <div className="w-14 h-14 bg-gray-200 rounded border border-dashed border-gray-400 flex items-center cursor-pointer hover:bg-gray-300 transition-colors">
                                                    <span className="text-[10px] text-gray-800 text-center uppercase">View<br />File</span>
                                                </div>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {/* END EXAMPLE */}
                            </tbody>
                        </table>
                    </div>

                    {/* placeholder for empty state for if no claims */}
                    {/* <div className="mt-20 text-center text-gray-400 italic">No claims to display :/</div> */}
                    <div className="flex-none mt-6 pt-4 border-t border-gray-300 w-full flex justify-center">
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