import type { Metadata } from "next";
import { AuthForm } from "@/components/AuthForm";
export const metadata: Metadata = { title: "Student login", description: "Log in to the Anzeyl learning portal.", alternates: { canonical: "/login/" }, robots: { index: false, follow: true } };
export default function Login() { return <section className="auth"><AuthForm mode="login" /></section>; }
