"use client"
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { User, Users } from "./data.model";
import { sendJSONData } from "./Toolkit";

/**
 * Next.js hint: force dynamic rendering when this module is used in a route context.
 *
 * @author Max
 */
export const dynamic = "force-dynamic"

/**
 * Admin UI listing employees with delete actions against `/api/employee/delete`.
 *
 * @param props - {@link Users} containing the initial `users` array from the server.
 * @remarks Formats `createdAt` on the client to avoid hydration date mismatches.
 * @author Max
 */
export function UserManager({ users }: Users) {
    const [error, setError] = useState<string>("");
    const [success, setSuccess] = useState<string>("");
    const DELETE_EMPLOYEE_SCRIPT: string = "/api/employee/delete"
    const [formattedUsers, setFormattedUsers] = useState(users); // hold the formatted user array
    const router = useRouter();

    // whenever we recieve users, format the date on each entry and set the formatted user array to the updated array. this fixes the hydration issue we get when fetching the user array from the server component and passing it into a client component
    useEffect(() => {
        const updatedUsers = users.map(user => ({
            ...user,
            formattedDate: new Date(user.createdAt).toDateString()
        }));
        setFormattedUsers(updatedUsers);
    }, [users]);

    const onDeleteUser = async (e: React.MouseEvent<HTMLButtonElement>) => {

        // grab the value of the delete button
        let deleteJson = { _id: e.currentTarget.id }

        const response: any = await sendJSONData(DELETE_EMPLOYEE_SCRIPT, deleteJson, "DELETE");

        if (response.error) {
            setError(response.error.message || "Failed to delete user.");
            return;
        }

        if (!response.error) {
            setSuccess("User deleted successfully!");
            router.refresh();
        }

    }

    return (<div className="text-gray-500">
        {formattedUsers.map((user: User) => (
            <div key={user._id.toString()}>
                <p>Username: {user.name}</p>
                <p>Email: {user.email}</p>
                <p>Created on: {user.formattedDate}</p>
                <button onClick={(e) => onDeleteUser(e)} id={user._id.toString()}> Delete</button>
            </div>
        ))}
        {error && <p className="text-red-500 font-bold mt-2">{error}</p>}
        {success && <p className="text-green-600 font-bold mt-2">{success}</p>}
    </div>
    )

}