import type { Metadata } from "next";
import { ResetForm } from "@/components/PasswordReset";
import { pageMeta } from "@/lib/meta";
export const metadata: Metadata = { ...pageMeta({ title: "Choose a new password", path: "/reset-password/", description: "Choose a new password for your Anzeyl learning portal account with the link we emailed you." }), robots: { index: false, follow: false }, referrer: "no-referrer" };
export default function Reset() { return <section className="auth"><ResetForm /></section>; }
