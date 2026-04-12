"use client"
import { useRouter } from "next/navigation";
import { Category, Categories } from "./data.model";
import { sendJSONData } from "./Toolkit";
import { useState } from "react";

/**
 * Next.js hint: force dynamic rendering when this module is used in a route context.
 *
 * @author Max
 */
export const dynamic = "force-dynamic";

/**
 * Admin UI to create categories (`/api/category/create`) and delete non-default ones (`/api/category/delete`).
 *
 * @param props - {@link Categories} containing the current `categories` list from the server.
 * @author Max
 */
export function CategoryManager({ categories }: Categories) {
    const [nameInput, setNameInput] = useState<string>("");
    const [error, setError] = useState<string>("");
    const [success, setSuccess] = useState<string>("");
    const DELETE_CATEGORY_SCRIPT: string = "/api/category/delete"
    const CREATE_CATEGORY_SCRIPT: string = "/api/category/create"

    const router = useRouter();

    // event handler for the delete button
    const onDeleteCategory = async (e: React.MouseEvent<HTMLButtonElement>) => {

        // grab the value of the delete button
        let deleteJson = { _id: e.currentTarget.id }

        const response: any = await sendJSONData(DELETE_CATEGORY_SCRIPT, deleteJson, "DELETE");

        if (response.error) {
            setError(response.error.message || "Failed to delete category.");
            return;
        }

        if (!response.error) {
            setSuccess("Category deleted successfully!");
            router.refresh();
        }
    }

    // event handler for submitting a new category
    const onCreateCategorey = async (e: React.MouseEvent<HTMLButtonElement>) => {
        let createJson = { name: nameInput };

        const response: any = await sendJSONData(CREATE_CATEGORY_SCRIPT, createJson, "POST");

        if (response.error) {
            setError(response.error.message || "Failed to create category.");
            return;
        }

        if (!response.error) {
            setSuccess("Category created successfully!");
            setNameInput("");
            router.refresh();
        }

    }

    return (

        <div className="flex flex-col">
            <div className="flex flex-col gap-2 text-gray-500 items-center pb-5">
                <label htmlFor="name">Category Name</label>

                <input
                    type="text"
                    id="name"
                    value={nameInput}
                    className="bg-gray-200 rounded border border-gray-400"
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                        setNameInput(e.target.value);
                    }}
                />
                <div className="pt-5">
                    <button type="submit" onClick={onCreateCategorey} className="bg-blue-400 text-gray-700 w-20 py-2 rounded-lg border border-gray-400 hover:bg-blue-500 transition-colors shadow-sm text-md">
                        Submit
                    </button>
                </div>
                {error && <p className="text-red-500 font-bold mt-2">{error}</p>}
                {success && <p className="text-green-600 font-bold mt-2">{success}</p>}
            </div>

            {/* show all categories in the database */}
            {categories.length > 0 ? (
                categories.map((category: Category) => (
                    <div key={category._id.toString()} className="text-gray-500">
                        <p>Category name: {category.name} </p>
                        {/* if the category is not default, show the delete button */}
                        {category.default ? (<></>) : (<button id={category._id.toString()} onClick={onDeleteCategory} className="text-gray-500">Delete</button>)}
                    </div>
                    // alert the user if there are no categories in the database
                ))) : (<p className="text-gray-500">There are no catagories in the database</p>)}
        </div>)
}