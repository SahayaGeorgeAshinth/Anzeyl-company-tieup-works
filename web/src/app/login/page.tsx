import type { Metadata } from "next";
import { AuthForm } from "@/components/AuthForm";
export const metadata: Metadata = { title: "Student login", description: "Log in to the Anzeyl learning portal to continue your courses, practice questions and mock tests, and see your scores on your dashboard.", alternates: { canonical: "/login/" }, robots: { index: false, follow: true } };
export default function Login() { return <section className="auth"><AuthForm mode="login" /></section>; }
