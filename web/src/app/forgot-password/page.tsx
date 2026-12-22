import { ForgotForm } from "@/components/PasswordReset";
import { pageMeta } from "@/lib/meta";
export const metadata = pageMeta({ title: "Reset your password", path: "/forgot-password/", noindex: true, description: "Get an email with a link to choose a new password for your Anzeyl learning portal account." });
export default function Forgot() { return <section className="auth"><ForgotForm /></section>; }
