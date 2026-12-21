import type { Metadata } from "next";
import { AuthForm } from "@/components/AuthForm";
export const metadata: Metadata = { title: "Create a free student account", description: "Sign up for the Anzeyl learning portal: study materials, practice questions and mock tests.", alternates: { canonical: "/signup/" } };
export default function Signup() { return <section className="auth"><AuthForm mode="signup" /></section>; }
