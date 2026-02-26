"use client";

import { useState, useEffect } from "react";
import { sendJSONData } from "@/src/components/Toolkit";
import { Categories, Category } from "@/src/components/data.model";
import { Users, User } from "@/src/components/data.model";


export default function SubmitClaimsForms({ categories, users }: { categories: Category[]; users: User[] }) {
    const [employee, setEmployee] = useState<string>("");
    const [description, setDescription] = useState<string>("");
    const [category, setCategory] = useState<string>("");
    const [amount, setAmount] = useState<string>("");
    const [receipt, setReceipt] = useState<string>("");
    const [date, setDate] = useState<string>("");
    const [error, setError] = useState<string>("");

    const onSubmit = async () => {
        let registerJson = { employee: employee, date: date, description: description, category: category, amount: amount, receipt: "placeholder" };

        let response: any = await sendJSONData("/api/claim/create", registerJson, "POST");

        if (response.error) {
            setError(response.error.message || "Something went wrong.");
        }
    };

    return (
        <div className="flex flex-col gap-2 text-gray-500 items-center">

            <label htmlFor="employee">Employee</label>

            <select
                id="employee"
                className="bg-gray-200 rounded border border-gray-400"
                value={employee}
                onChange={(e: React.ChangeEvent<HTMLSelectElement>) => {
                    setEmployee(e.target.value);
                }}
            >
                {/* Optional placeholder option */}
                <option value="" disabled>
                    Select an Employee
                </option>

                {/* Populate options from the categories array */}
                {users.map((user) => (
                    <option key={user._id.toString()} value={user._id.toString()}>
                        {user.name}
                    </option>
                ))}
            </select>

            <label htmlFor="date">Date</label>

            <input
                type="date"
                id="date"
                className="bg-gray-200 rounded border border-gray-400"
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                    setDate(e.target.value);
                }}
            />

            <label htmlFor="category">Category</label>

            <select
                id="category"
                className="bg-gray-200 rounded border border-gray-400"
                value={category}
                onChange={(e: React.ChangeEvent<HTMLSelectElement>) => {
                    setCategory(e.target.value);
                }}
            >
                {/* Optional placeholder option */}
                <option value="" disabled>
                    Select a category
                </option>

                {/* Populate options from the categories array */}
                {categories.map((category) => (
                    <option key={category._id.toString()} value={category._id.toString()}>
                        {category.name}
                    </option>
                ))}
            </select>

            <label htmlFor="description"> Description </label>
            <textarea
                id="description"
                className="bg-gray-200 rounded border border-gray-400"
                onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => {
                    setDescription(e.target.value);
                }}
            ></textarea>

            <label htmlFor="amount">Amount</label>

            <input
                type="text"
                id="amount"
                className="bg-gray-200 rounded border border-gray-400"
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                    setAmount(e.target.value);
                }}
            />

            <label htmlFor="receipt">Receipt</label>
            <input
                type="file"
                id="receipt"
                className="bg-gray-200 rounded border border-gray-400"
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                    setReceipt(e.target.value);
                }}
            />


            <div className="pt-5">
                <button type="submit" onClick={onSubmit} className="bg-blue-400 text-gray-700 w-20 py-2 rounded-lg border border-gray-400 hover:bg-blue-500 transition-colors shadow-sm text-md">
                    Submit
                </button>
            </div>

            <div className="text-center">
                {error && <p className="text-red-500">{error}</p>}
            </div>

        </div>
    );
}
