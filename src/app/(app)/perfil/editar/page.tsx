import { redirect } from "next/navigation";
import { getMyProfile, getProfile } from "@/lib/data/profile";
import { ProfileEditForm } from "./profile-edit-form";

export const metadata = { title: "Editar perfil" };

export default async function Page() {
  const me = await getMyProfile();
  if (!me) redirect("/perfil");
  const full = await getProfile(me.id);
  return (
    <ProfileEditForm
      initial={{ fullName: me.full_name, course: me.course ?? "", institution: me.institution ?? "", city: me.city ?? "", bio: me.bio ?? "" }}
      skills={(full?.skills ?? []).map((s) => ({ id: s.id, kind: s.kind, name: s.name }))}
    />
  );
}
