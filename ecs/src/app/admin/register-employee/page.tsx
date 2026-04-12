import RegisterForm from "./RegisterForm";
import { getUser } from "@/src/components/Requests";
import { UserManager } from "@/src/components/UserManager";
import { User, Users } from "@/src/components/data.model";
import Footer from "@/src/components/Footer";
import Header from "@/src/components/Header";
import Link from "next/link";
import { getJSONData } from "@/src/components/Toolkit";

export const dynamic = "force-dynamic"

const API_BASE = process.env.API_BASE;

const FETCH_EMPLOYEE_SCRIPT: string = `${API_BASE}/api/employee/fetch`;



export default async function register() {
  let users: User[] = [];

  try {
    const data = await getJSONData(FETCH_EMPLOYEE_SCRIPT, 0);
    users = data?.users ?? [];
  } catch (err) {
    console.error("Failed to fetch users:", err);
  }

  return (
    <div className="flex flex-col min-h-screen items-center justify-center font-sans bg-[#4a4a4a]">
      <Header />
      <main className="flex grow flex-col items-center justify-center p-4 w-full">

        <div className="bg-white p-10 rounded-2xl shadow-2xl w-full max-w-3xl min-h-150 min-w-125 flex flex-col items-center">
          <h2 className="text-gray-800 text-xl mb-2">Admin Dashboard</h2>
          <hr className="w-full border-gray-300 mb-8" />

          <div className="w-full space-y-6">
            <>
              <RegisterForm />

              {/* dump the user table into a div */}
              <div>
                {users.length > 0 ? (
                  <UserManager users={users} />
                ) : (
                  <p className="text-gray-500">There are currently no users in the database</p>
                )}
              </div>
            </>
          </div>

          <div className="flex-none mt-6 pt-4 border-t border-gray-100 w-full flex justify-center">
            <Link href="/admin/dashboard" className="text-sm text-gray-500 hover:text-gray-800 hover:underline transition-all flex items-center gap-2">
              <span>←</span> Return to dashboard
            </Link>
          </div>

        </div>

      </main >
      <Footer />
    </div>
  );


}
