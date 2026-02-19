"use client"
import { useEffect, useState } from "react";
import { User, Users } from "./data.model";
import { sendJSONData } from "./Toolkit";

export const dynamic = "force-dynamic"
const DELETE_EMPLOYEE_SCRIPT: string = "/api/employee/delete"


// event handler for the delete button
const onDeleteUser = async (e: React.MouseEvent<HTMLButtonElement>) => {

    // grab the value of the delete button
    let deleteJson = { _id: e.currentTarget.id }

    const response = await sendJSONData(DELETE_EMPLOYEE_SCRIPT, deleteJson, "DELETE");

}

export function UserManager({ users }: Users) {
    const [formattedUsers, setFormattedUsers] = useState(users); // hold the formatted user array

    // whenever we recieve users, format the date on each entry and set the formatted user array to the updated array. this fixes the hydration issue we get when fetching the user array from the server component and passing it into a client component
    useEffect(() => {
        const updatedUsers = users.map(user => ({
            ...user,
            formattedDate: new Date(user.createdAt).toDateString()
        }));
        setFormattedUsers(updatedUsers);
    }, [users]);

    return (<div className="text-gray-500">
        {formattedUsers.map((user: User) => (
            <div key={user._id.toString()}>
                <p>Username: {user.name}</p>
                <p>Email: {user.email}</p>
                <p>Created on: {user.formattedDate}</p>
                <button onClick={(e) => onDeleteUser(e)} id={user._id.toString()}> Delete</button>
            </div>
        ))}
    </div>
    )

}