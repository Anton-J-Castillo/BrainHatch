import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { ProfileForm } from "./_components/ProfileForm";
import { getUserProfile } from "../../actions/profile";

export default async function ProfilePage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/login?callbackUrl=/profile");
  }

  const userProfile = await getUserProfile(session.user.id);

  if (!userProfile) {
    return (
      <div className="container mx-auto py-10">
        <div className="max-w-2xl mx-auto">
          <h1 className="text-3xl font-bold mb-8">Profile Not Found</h1>
          <p>Unable to load your profile. Please try again later.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-10">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold mb-2">Customize Profile</h1>
        <p className="text-muted-foreground mb-8">
          Update your display name and profile picture
        </p>

        <ProfileForm
          userId={userProfile.id}
          currentName={userProfile.name}
          currentEmail={userProfile.email}
          currentImage={userProfile.image}
          currentBio={userProfile.bio}
        />
      </div>
    </div>
  );
}
