import { getUser } from "@/src/components/Requests";

export async function GET() {

    return getUser();

}