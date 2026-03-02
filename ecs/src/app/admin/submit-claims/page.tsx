import { getJSONData } from "@/src/components/Toolkit";
import SubmitClaimsForm from "./SubmitClaimsForms";
import { Category, User } from "@/src/components/data.model";
import Footer from "@/src/components/Footer";
import Header from "@/src/components/Header";
import Link from "next/link";

const API_BASE = process.env.API_BASE;

const FETCH_CATEGORIES_SCRIPT: string = `${API_BASE}/api/category/fetch`;
const FETCH_EMPLOYEE_SCRIPT: string = `${API_BASE}/api/employee/fetch`;



export default async function Admin() {
  let categoryData: any = await getJSONData(FETCH_CATEGORIES_SCRIPT, 0);
  let categories: Category[] = categoryData.categories;
  let userData: any = await getJSONData(FETCH_EMPLOYEE_SCRIPT, 0);
  let users: User[] = userData.users;


  return (
    <div className="flex flex-col min-h-screen items-center justify-center font-sans bg-[#4a4a4a]">
      <Header />
      <main className="flex grow flex-col items-center justify-center p-4 w-full">

        <div className="bg-white p-10 rounded-2xl shadow-2xl w-full max-w-3xl min-h-150 min-w-125 flex flex-col items-center">
          <h1 className="text-2xl text-gray-700 text-center mb-2">Submit a Claim</h1>
          <hr className="w-full border-gray-300 mb-8" />

          <SubmitClaimsForm categories={categories} users={users} />

          <div className="flex-none mt-6 pt-4 border-t border-gray-100 w-full flex justify-center">
            <Link href="/admin/dashboard" className="text-sm text-gray-500 hover:text-gray-800 hover:underline transition-all flex items-center gap-2">
              <span>←</span> Return to dashboard
            </Link>
          </div>
        </div>

      </main>
      <Footer />
    </div>
  );
}
