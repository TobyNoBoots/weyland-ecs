import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/src/app/lib/auth";

export default async function DashboardRedirectPage() {
    const session = await auth.api.getSession({
        headers: await headers(),
    });

    // Not logged in → go home (or login)
    if (!session) {
        redirect("/");
    }

    const role = session.user.role;

    // Redirect based on role
    if (role === "admin") {
        redirect("/admin/dashboard");
    }

    if (role === "employee") {
        redirect("/employee/dashboard");
    }

    // Fallback (in case of unexpected role)
    redirect("/");
}