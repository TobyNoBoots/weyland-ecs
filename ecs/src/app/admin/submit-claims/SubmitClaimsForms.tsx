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
    const [receipt, setReceipt] = useState<File | null>(null);
    const [date, setDate] = useState<string>("");
    const [error, setError] = useState<string>("");
    const [success, setSuccess] = useState<string>("");

    // medical specific state
    const [faceHuggerExposure, setFaceHuggerExposure] = useState<boolean>(false);

    // travel specific state
    const [startLocation, setStartLocation] = useState<string>("");
    const [endLocation, setEndLocation] = useState<string>("");
    const [mileage, setMileage] = useState<string>("");

    const onSubmit = async () => {
        // validation: ensure each required field are present
        if (!employee || !category || !description || !amount || !date) {
            setError("All fields are required.");
            return;
        }

        if (!amount || parseFloat(amount) <= 0) {
            setError("Amount must be greater than 0.");
            return;
        }

        const formData = new FormData();

        formData.append("employee", employee);
        formData.append("date", date);
        formData.append("description", description);
        formData.append("category", category);
        formData.append("amount", parseFloat(amount).toString());

        if (receipt) {
            formData.append("receipt", receipt);
        }

        if (category.toLowerCase() === "medical") {
            formData.append("faceHuggerExposure", String(faceHuggerExposure));
        }

        if (category.toLowerCase() === "travel") {
            formData.append("startLocation", startLocation);
            formData.append("endLocation", endLocation);
            formData.append("mileage", mileage.toString());
        }

        if (category.toLowerCase() === "travel") {
            const parsedMileage = parseFloat(mileage);

            if (!mileage || isNaN(parsedMileage) || parsedMileage < 0) {
                setError("Mileage must be a positive number.");
                return;
            }
        }


        const res = await fetch("/api/claim/create", {
            method: "POST",
            body: formData,
        });

        const data = await res.json();

        if (!res.ok) {
            setError(data.error || "Something went wrong");
        }

        // on successful form submit
        // set the status
        setSuccess("Claim submitted successfully!");

        // clear the inputs
        setEmployee("");
        setCategory("");
        setDescription("");
        setAmount("");
        setReceipt(null);
        setDate("");

        // reset conditional fields
        setFaceHuggerExposure(false);
        setStartLocation("");
        setEndLocation("");
        setMileage("");
    };

    return (
        <div className="flex flex-col gap-2 text-gray-500 items-center w-full">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full max-w-lg">
                <div className="flex flex-col">
                    <label htmlFor="employee" className="text-sm mb-1 text-gray-600">Employee</label>
                    <select
                        id="employee"
                        className="bg-gray-200 rounded border border-gray-400 p-2 text-gray-800"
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
                </div>

                <div className="flex flex-col">
                    <label htmlFor="category" className="text-sm mb-1 text-gray-600">Category</label>
                    <select
                        id="category"
                        className="bg-gray-200 rounded border border-gray-400 p-2 text-gray-800"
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
                            <option key={category._id.toString()} value={category.name}>
                                {category.name}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {/* conditional medical field */}
            {category.toLowerCase() === 'medical' && (
                <div className="flex items-center gap-3 bg-red-50 p-4 rounded-lg border border-red-200 w-full max-w-lg transition-all animate-in fade-in">
                    <input
                        type="checkbox"
                        id="exposure"
                        className="w-5 h-5 accent-red-600"
                        checked={faceHuggerExposure}
                        onChange={(e) => setFaceHuggerExposure(e.target.checked)}
                    />
                    <label htmlFor="exposure" className="text-sm text-red-800 font-medium">
                        Privy to Face-Hugger Exposure?
                    </label>
                </div>
            )}

            {/* conditional travel fields */}
            {category.toLowerCase() === 'travel' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-blue-50 p-4 rounded-lg border-blue-200 w-full max-w-lg transition-all animate-in fade-in">
                    <div className="flex flex-col">
                        <label htmlFor="category" className="text-sm mb-1 text-blue-800 font-bold">Start Location</label>
                        <input
                            type="text"
                            placeholder="e.g. Truro, N.S."
                            className="p-2 rounded border border-blue-300"
                            value={startLocation}
                            onChange={(e) => setStartLocation(e.target.value)}
                        />
                    </div>
                    <div className="flex flex-col">
                        <label htmlFor="category" className="text-sm mb-1 text-blue-800 font-bold">End Location</label>
                        <input
                            type="text"
                            placeholder="e.g. Dartmouth N.S."
                            className="p-2 rounded border border-blue-300"
                            value={endLocation}
                            onChange={(e) => setEndLocation(e.target.value)}
                        />
                    </div>
                    <div className="flex flex-col">
                        <label htmlFor="category" className="text-sm mb-1 text-blue-800 font-bold">Estimated Mileage</label>
                        <input
                            type="number"
                            className="p-2 rounded border border-blue-300"
                            value={mileage}
                            onChange={(e) => setMileage(e.target.value)}

                        />
                    </div>
                </div>
            )}

            <div className="flex flex-col w-full max-w-lg">
                <label htmlFor="date" className="text-sm mb-1 text-gray-600">Date of Expense</label>
                <input
                    type="date"
                    id="date"
                    className="bg-gray-200 rounded border border-gray-400 p-2 text-gray-800"
                    value={date}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                        setDate(e.target.value);
                    }}
                />
            </div>

            <div className="flex flex-col w-full max-w-lg">
                <label htmlFor="description" className="text-sm mb-1 text-gray-600">Description</label>
                <textarea
                    id="description"
                    className="bg-gray-200 rounded border border-gray-400 h-24 p-2 text-gray-800 resize-none shadow-inner"
                    value={description}
                    onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => {
                        setDescription(e.target.value);
                    }}
                ></textarea>
            </div>


            <div className="flex flex-col w-full max-w-lg">
                <label htmlFor="amount" className="text-sm mb-1 text-gray-600">Amount ($)</label>
                <input
                    type="number"
                    id="amount"
                    step="0.01"
                    value={amount}
                    className="bg-gray-200 rounded border border-gray-400 p-2 text-gray-800 shadow-inner"
                    onChange={(e) => setAmount(e.target.value)}

                />
            </div>

            {/* reciept image */}
            <div className="flex flex-col w-full max-w-lg">
                <label htmlFor="receipt" className="text-sm mb-1 text-gray-600">Receipt Image</label>
                <label className="bg-gray-200 rounded border border-gray-400 px-4 py-2 cursor-pointer shadow-md hover:bg-gray-300 text-gray-800 text-center transition-all">
                    File Upload JPEG/PNG
                    <input
                        type="file"
                        accept="image/jpeg,image/png"
                        id="receipt"
                        className="hidden"
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                            if (e.target.files && e.target.files[0]) {
                                setReceipt(e.target.files[0]);
                            }
                        }}
                    />
                </label>
                <span className="text-gray-400 text-sm mt-1">
                    {receipt ? receipt.name : "no file selected"}
                </span>
            </div>

            <button
                type="submit"
                onClick={onSubmit}
                className="bg-blue-400 text-gray-700 w-full max-w-lg py-3 rounded-lg border border-gray-400 hover:bg-blue-500 transition-all shadow-lg font-bold mt-4"
            >
                Submit Claim
            </button>

            {error && <p className="text-red-500 font-bold mt-2">{error}</p>}
            {success && <p className="text-green-600 font-bold mt-2">{success}</p>}
        </div>
    );
}