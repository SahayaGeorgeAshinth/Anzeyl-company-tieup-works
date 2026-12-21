import type { Metadata } from "next";
import { ForgotForm } from "@/components/PasswordReset";
export const metadata: Metadata = { title: "Reset your password", description: "Get a link to choose a new password for your Anzeyl learning portal account.", alternates: { canonical: "/forgot-password/" }, robots: { index: false, follow: true } };
export default function Forgot() { return <section className="auth"><ForgotForm /></section>; }
