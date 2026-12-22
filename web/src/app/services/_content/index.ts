import type { ServiceContent } from "./types";
import { whatsapp } from "./whatsapp-chatbot";
import { aiChatbot } from "./ai-chatbot";
import { documentAi } from "./document-ai";
import { workflow } from "./workflow-automation";
import { customSoftware } from "./custom-software";
import { website } from "./website-development";
import { mobileApp } from "./mobile-app-development";

export const content: Record<string, ServiceContent> = {
  "whatsapp-chatbot": whatsapp, "ai-chatbot": aiChatbot, "document-ai": documentAi, "workflow-automation": workflow,
  "custom-software": customSoftware, "website-development": website, "mobile-app-development": mobileApp,
};
