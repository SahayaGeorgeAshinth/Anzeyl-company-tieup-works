import { ServicePage } from "@/components/ServicePage";
import { pageMeta } from "@/lib/meta";
import { clinics } from "../../_content/clinics";

const path = "/services/whatsapp-chatbot/clinics/";
const description = "A booking and reminder chatbot for clinics: an example conversation, what it must never answer, how patient data is handled and when to skip it.";
export const metadata = pageMeta({ title: "WhatsApp Chatbot for Clinics in Bengaluru", description, path });
export default function Clinics() {
  return (
    <ServicePage c={clinics} h1="A WhatsApp chatbot for clinics: bookings, reminders and repeat questions" name="WhatsApp chatbots for clinics" path={path} area="AI software" topic="Clinic WhatsApp chatbot" description={description}
      crumbs={[["Services", "/services/"], ["WhatsApp chatbots", "/services/whatsapp-chatbot/"], ["Clinics", path]]} />
  );
}
