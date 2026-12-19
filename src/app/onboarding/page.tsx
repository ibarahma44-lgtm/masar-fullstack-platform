import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { OrganizationProfileForm, TalentProfileForm } from "@/components/forms/profile-forms";
import { requireUser } from "@/lib/dal";
import { db } from "@/lib/db";

export const metadata: Metadata = { title: "Set up your profile" };

export default async function OnboardingPage() {
  const user = await requireUser();

  if (user.role === "TALENT") {
    const t = await db.talentProfile.findUniqueOrThrow({ where: { userId: user.id } });
    if (t.onboarded) redirect("/dashboard");
    return (
      <Shell step="Your creative profile" text="This is what organizations see when they find you. You can change it any time.">
        <TalentProfileForm
          submitLabel="Finish and go to dashboard"
          initial={{ ...t, country: t.country || "Italy" }}
        />
      </Shell>
    );
  }

  const o = await db.organizationProfile.findUniqueOrThrow({ where: { userId: user.id } });
  if (o.onboarded) redirect("/dashboard");
  return (
    <Shell step="Your organization page" text="Talents will see this next to every opportunity you post.">
      <OrganizationProfileForm submitLabel="Finish and go to dashboard" initial={{ ...o, country: o.country || "Italy" }} />
    </Shell>
  );
}

function Shell({ step, text, children }: { step: string; text: string; children: React.ReactNode }) {
  return (
    <div className="container-page max-w-3xl py-12">
      <p className="eyebrow">Welcome to Masar · Step 2 of 2</p>
      <h1 className="mt-2 font-display text-4xl font-bold">{step}</h1>
      <p className="mt-2 text-stone-600">{text}</p>
      <div className="card mt-8 p-6 sm:p-8">{children}</div>
    </div>
  );
}
