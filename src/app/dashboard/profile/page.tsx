import type { Metadata } from "next";
import { OrganizationProfileForm, TalentProfileForm } from "@/components/forms/profile-forms";
import { requireUser } from "@/lib/dal";
import { db } from "@/lib/db";

export const metadata: Metadata = { title: "Edit profile" };

export default async function EditProfilePage() {
  const user = await requireUser();

  return (
    <>
      <h1 className="font-display text-3xl font-bold">{user.role === "TALENT" ? "Edit your profile" : "Edit organization page"}</h1>
      <div className="card mt-6 p-6 sm:p-8">
        {user.role === "TALENT" ? (
          <TalentProfileForm submitLabel="Save changes" initial={await db.talentProfile.findUniqueOrThrow({ where: { userId: user.id } })} />
        ) : (
          <OrganizationProfileForm
            submitLabel="Save changes"
            initial={await db.organizationProfile.findUniqueOrThrow({ where: { userId: user.id } })}
          />
        )}
      </div>
    </>
  );
}
