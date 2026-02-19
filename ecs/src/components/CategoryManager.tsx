"use client"
import { Category, Categories } from "./data.model";
import { sendJSONData } from "./Toolkit";
import { useState } from "react";

export const dynamic = "force-dynamic";

export function CategoryManager({ categories }: Categories) {
    const [nameInput, setNameInput] = useState<string>("");
    const DELETE_CATEGORY_SCRIPT: string = "/api/category/delete"
    const CREATE_CATEGORY_SCRIPT: string = "/api/category/create"


    // event handler for the delete button
    const onDeleteCategory = async (e: React.MouseEvent<HTMLButtonElement>) => {

        // grab the value of the delete button
        let deleteJson = { _id: e.currentTarget.id }

        const response = await sendJSONData(DELETE_CATEGORY_SCRIPT, deleteJson, "DELETE");
        console.log(deleteJson);

    }

    // event handler for submitting a new category
    const onCreateCategorey = async (e: React.MouseEvent<HTMLButtonElement>) => {
        let createJson = { name: nameInput };

        const response = await sendJSONData(CREATE_CATEGORY_SCRIPT, createJson, "POST");
        console.log(response);

    }

    return (

        <div className="flex flex-col">
            <div className="flex flex-col gap-2 text-gray-500 items-center pb-5">
                <label htmlFor="name">Category Name</label>

                <input
                    type="text"
                    id="name"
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