import { redirect } from "next/navigation";

import { routes } from "@/config/routes";

export default function WizardRedirectPage() {
  redirect(routes.studio);
}
