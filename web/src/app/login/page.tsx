import { AuthForm } from "@/components/AuthForm";
import { pageMeta } from "@/lib/meta";
export const metadata = pageMeta({ title: "Student login", path: "/login/", noindex: true, description: "Log in to the Anzeyl learning portal to carry on with your courses, practice questions and mock tests, and see your scores." });
export default function Login() { return <section className="auth"><AuthForm mode="login" /></section>; }
