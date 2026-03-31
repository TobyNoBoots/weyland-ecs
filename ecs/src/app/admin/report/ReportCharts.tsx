"use client"

import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { ChartData } from "@/src/components/data.model";

const COLOURS = ["#60a5fa", "#34d399", "#f87171", "#fbbf24", "#a78bfa", "#f472b6"];

export default function ReportCharts({ data }: { data: ChartData[] }) {
    // formatting logic for the pie labels to avoid any undefined errors by using a default value of 0 if percent is missing
    const renderCustomizedLabel = ({ name, percent }: { name?: string; percent?: number; }) => {
        const displayName = name || "Unknown"; //fallback if name is ever missing
        const displayPercent = percent ? (percent * 100).toFixed(0) : 0;
        return `${displayName} ${displayPercent}%`;
    };

    return (
        <div className="w-full space-y-12">
            {/* pie chart section */}
            <div className="flex flex-col items-center">
                <h3 className="text-gray-600 font-bold mb-4 uppercase tracking-tighter">Expenditure Distribution (%)</h3>
                <div className="h-80 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={data}
                                cx="50%"
                                cy="50%"
                                labelLine={false}
                                label={renderCustomizedLabel}
                                outerRadius={80}
                                dataKey="value"
                            >
                                {data.map((_, index) => (
                                    <Cell key={`cell-${index}`} fill={COLOURS[index % COLOURS.length]} />
                                ))}
                            </Pie>
                            <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                            <Legend iconType="circle" />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            </div>

            <hr className="border-gray-200" />

            {/* bar chart section */}
            <div className="flex flex-col items-center">
                <h3 className="text-gray-600 font-bold mb-4 uppercase tracking-tighter">Total Spending By Category ($)</h3>
                <div className="h-80 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                            data={data}
                            margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                        >
                            <CartesianGrid strokeDasharray="3 3" vertical={false} />
                            <XAxis dataKey="name" stroke="#6b7280" fontSize={12} tickLine={false} axisLine={false} dy={10} />
                            <YAxis stroke="#6b7280" fontSize={12} tickLine={false} axisLine={false} />
                            <Tooltip cursor={{ fill: '#f3f4f6' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                            <Bar dataKey="value" fill="#60a5fa" radius={[4, 4, 0, 0]} barSize={40} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
}