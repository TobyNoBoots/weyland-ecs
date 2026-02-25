import { getJSONData } from "@/src/components/Toolkit";
import SubmitClaimsForm from "./SubmitClaimsForms";
import { Category } from "@/src/components/data.model";

const API_BASE = process.env.API_BASE;

const FETCH_CATEGORIES_SCRIPT: string = `${API_BASE}/api/category/fetch`;


export default async function Admin() {
  let data: any = await getJSONData(FETCH_CATEGORIES_SCRIPT, 0);
  let categories: Category[] = data.categories;

  return <SubmitClaimsForm categories={categories} />;
}
