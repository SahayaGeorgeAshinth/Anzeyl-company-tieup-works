import { Dashboard } from "@/components/Dashboard";
import { pageMeta } from "@/lib/meta";
export const metadata = pageMeta({ title: "My dashboard", description: "Your saved practice progress and mock test scores on the Anzeyl student portal.", path: "/dashboard/", noindex: true });
export default function DashboardPage() { return <section className="page"><div className="w"><h1 className="vh">My dashboard</h1><Dashboard /></div></section>; }
