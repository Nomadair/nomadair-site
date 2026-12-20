"use client";

import { EVENEMENT_GERER } from "./Cookies";
import { textesBandeau } from "@/lib/consentement";

// Lien du pied de page qui rouvre le bandeau de consentement.
export default function GererCookies({ lang = "fr" }: { lang?: "fr" | "en" }) {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event(EVENEMENT_GERER))}
      className="underline underline-offset-4 hover:text-white transition-colors"
    >
      {textesBandeau(lang === "en" ? "/en" : "/").gerer}
    </button>
  );
}
