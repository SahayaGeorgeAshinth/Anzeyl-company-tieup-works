import type { Metadata } from "next";
import { AuthForm } from "@/components/AuthForm";
export const metadata: Metadata = { title: "Create a free student account", description: "Create a free Anzeyl learning portal account: study materials, practice questions and timed mock tests for AI, web development, data analytics and placement prep.", alternates: { canonical: "/signup/" } };
export default function Signup() { return <section className="auth"><AuthForm mode="signup" /></section>; }
