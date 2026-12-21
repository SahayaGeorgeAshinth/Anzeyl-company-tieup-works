import type { Metadata } from "next";
import { Dashboard } from "@/components/Dashboard";
export const metadata: Metadata = { title: "My dashboard", robots: { index: false, follow: false } };
export default function DashboardPage() { return <section className="page"><div className="w"><Dashboard /></div></section>; }
