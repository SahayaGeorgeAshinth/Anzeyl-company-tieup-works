import { AuthForm } from "@/components/AuthForm";
import { pageMeta } from "@/lib/meta";
export const metadata = pageMeta({ title: "Create a free student account", path: "/signup/", noindex: true, description: "Create a free Anzeyl learning portal account to save your practice progress and mock test scores. You can try everything first without one." });
export default function Signup() { return <section className="auth"><AuthForm mode="signup" /></section>; }
