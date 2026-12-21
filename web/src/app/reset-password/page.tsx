import type { Metadata } from "next";
import { ResetForm } from "@/components/PasswordReset";
export const metadata: Metadata = { title: "Choose a new password", description: "Choose a new password for your Anzeyl learning portal account.", alternates: { canonical: "/reset-password/" }, robots: { index: false, follow: false }, referrer: "no-referrer" };
export default function Reset() { return <section className="auth"><ResetForm /></section>; }
