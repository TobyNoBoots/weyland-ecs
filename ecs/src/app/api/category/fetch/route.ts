import { getCategories } from "@/src/components/Requests";

export async function GET() {

    return getCategories();

}