import { getJSONData } from "@/src/components/Toolkit";
import SubmitClaimsForm from "./SubmitClaimsForms";
import { Category, User } from "@/src/components/data.model";

const API_BASE = process.env.API_BASE;

const FETCH_CATEGORIES_SCRIPT: string = `${API_BASE}/api/category/fetch`;
const FETCH_EMPLOYEE_SCRIPT: string = `${API_BASE}/api/employee/fetch`;



export default async function Admin() {
  let categoryData: any = await getJSONData(FETCH_CATEGORIES_SCRIPT, 0);
  let categories: Category[] = categoryData.categories;
  let userData: any = await getJSONData(FETCH_EMPLOYEE_SCRIPT, 0);
  let users: User[] = userData.users;


  return <SubmitClaimsForm categories={categories} users={users} />;
}
