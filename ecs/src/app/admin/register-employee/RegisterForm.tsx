"use client";

import { useState, useEffect } from "react";
import { authClient } from "@/src/app/lib/auth-client";
import { useRouter } from "next/navigation";


export default function RegisterForm() {
  const [password, setPassword] = useState<string>("");
  const [username, setUsername] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string>("");

  const router = useRouter();

  const onSubmit = async () => {
    let registerJson = { email: email, name: username, password: password };

    let response: any = await authClient.signUp.email(registerJson);

    if (response.error) {
      setError(response.error.message || "Something went wrong.");
    }

    if (!response.error) {
      setSuccess("User added successfully");
      router.refresh();
    }
  };

  return (
    <div className="flex flex-col gap-2 text-gray-500 items-center">
      <label htmlFor="email">Email</label>

      <input
        type="email"
        id="email"
        className="bg-gray-200 rounded border border-gray-400"
        onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
          setEmail(e.target.value);
        }}
      />

      <label htmlFor="username">Username</label>

      <input
        type="text"
        id="username"
        className="bg-gray-200 rounded border border-gray-400"
        onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
          setUsername(e.target.value);
        }}
      />

      <label htmlFor="password"> Password </label>
      <input
        type="password"
        className="bg-gray-200 rounded border border-gray-400"
        onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
          setPassword(e.target.value);
        }}
      />
      <div className="pt-5">
        <button type="submit" onClick={onSubmit} className="bg-blue-400 text-gray-700 w-20 py-2 rounded-lg border border-gray-400 hover:bg-blue-500 transition-colors shadow-sm text-md">
          Submit
        </button>
      </div>

      <div className="text-center">
        {error && <p className="text-red-500">{error}</p>}
        {success && <p className="text-green-600 font-bold mt-2">{success}</p>}
      </div>
    </div>
  );
}
