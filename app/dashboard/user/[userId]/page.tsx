import { getPublicProfileData } from "@/app/actions/profile";
import { Card, CardContent } from "@/components/ui/card";
import { ProfileBadges } from "./_components/ProfileBadges";
import { ProfileFriendButtons } from "./_components/ProfileFriendButtons";
import { PublicCourseCard } from "@/app/(public)/_components/PublicCourseCard";
import { IconUsers, IconCertificate } from "@tabler/icons-react";
import Link from "next/link";
import Image from "next/image";
import { UserAvatarWithBorder } from "@/components/cosmetics/UserAvatarWithBorder";
import { UserBadge, type BadgeConfig } from "@/components/cosmetics/UserBadge";
import { UserBanner } from "@/components/cosmetics/UserBanner";

export default async function UserProfilePage({
  params,
}: {
  params: { userId: string };
}) {
  const { userId } = await params;
  const {
    user,
    tutor,
    createdCourses,
    studyGroups,
    friendshipStatus,
    isOwnProfile,
    equippedBadges,
    equippedBanner,
    equippedBorder,
  } = await getPublicProfileData(userId);

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <h1 className="text-2xl font-bold">User Not Found</h1>
        <p className="text-muted-foreground">
          The profile you are looking for does not exist.
        </p>
        <Link href="/dashboard" className="text-primary hover:underline">
          Return to Dashboard
        </Link>
      </div>
    );
  }

  const isAdmin = user.role === "admin";
  const isTutor = !!tutor;
  const isCreator = user.canCreateCourses;

  return (
    <div className="space-y-10 w-full pb-10">
      {/* Header Profile Section */}
      <UserBanner
        bannerUrl={equippedBanner?.imageUrl || null}
        className="bg-card p-6 md:p-10 rounded-2xl md:rounded-3xl border shadow-sm relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16" />
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-primary/5 rounded-full -ml-12 -mb-12" />
        <div className="flex flex-col md:flex-row gap-6 md:gap-8 items-center md:items-center relative z-10">
          <UserAvatarWithBorder
            src={user.image || ""}
            alt={user.name}
            borderUrl={equippedBorder?.imageUrl || null}
            className="size-32 md:size-40 border-4 md:border-8 border-primary/5 shadow-xl shrink-0"
            fallback={user.name.charAt(0)}
          />

          <div className="flex-1 space-y-6 text-center md:text-left">
            <div className="space-y-2">
              <div className="flex flex-col md:flex-row md:items-center gap-3 flex-wrap">
                <h1 className="text-3xl md:text-5xl font-black tracking-tight mb-2 md:mb-0">
                  {user.name}
                </h1>
                <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 w-full md:w-auto">
                  <ProfileBadges
                    isAdmin={isAdmin}
                    isTutor={isTutor}
                    isCreator={isCreator}
                    className="flex-wrap"
                  />
                  {equippedBadges && equippedBadges.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2">
                      {equippedBadges.map((badge) => (
                        <UserBadge
                          key={badge.id}
                          badgeUrl={badge.imageUrl}
                          badgeText={badge.badgeText || undefined}
                          badgeIcon={badge.badgeIcon || null}
                          badgeConfig={
                            (badge.badgeConfig as unknown as BadgeConfig) ||
                            undefined
                          }
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {user.bio ? (
              <p className="text-muted-foreground text-lg max-w-2xl leading-relaxed italic">
                &quot;{user.bio}&quot;
              </p>
            ) : (
              <p className="text-muted-foreground italic opacity-50">
                No bio provided yet.
              </p>
            )}

            <div className="flex flex-wrap gap-4 pt-4 justify-center md:justify-start">
              {isTutor && (
                <Link
                  href={`/tutoring/${tutor!.id}`}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full h-10 bg-primary text-primary-foreground text-sm font-bold hover:opacity-90 transition-opacity shadow-lg shadow-primary/20"
                >
                  <IconCertificate className="size-4" />
                  View Tutoring Profile
                </Link>
              )}

              {!isOwnProfile && (
                <ProfileFriendButtons
                  targetUserId={userId}
                  targetUserName={user.name}
                  friendshipStatus={friendshipStatus}
                />
              )}
            </div>
          </div>
        </div>
      </UserBanner>

      {/* Communities Section - Horizontal Scroll */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <IconUsers className="size-6 text-primary" />
            Communities
            <span className="bg-primary/10 text-primary text-xs px-2 py-0.5 rounded-full">
              {studyGroups.length}
            </span>
          </h2>
        </div>

        {studyGroups.length === 0 ? (
          <Card className="bg-muted/30 border-dashed">
            <CardContent className="h-40 flex items-center justify-center text-muted-foreground italic">
              Not part of any public communities yet.
            </CardContent>
          </Card>
        ) : (
          <div className="relative">
            <div className="w-full overflow-x-auto pb-4 custom-scrollbar">
              <div className="flex w-max space-x-6 px-4">
                {studyGroups.map((group) => (
                  <Link
                    key={group.id}
                    href={`/dashboard/social/group/${group.id}`}
                    className="flex flex-col items-center gap-3 w-48 p-5 rounded-2xl border bg-card hover:border-primary/50 hover:shadow-lg transition-all group shrink-0"
                  >
                    <div className="size-20 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center overflow-hidden transition-transform group-hover:scale-105 shadow-inner">
                      {group.image ? (
                        <Image
                          src={group.image}
                          alt={group.name}
                          width={80}
                          height={80}
                          className="size-full object-cover"
                        />
                      ) : (
                        <IconUsers className="size-10 text-primary" />
                      )}
                    </div>
                    <div className="text-center w-full">
                      <p className="font-bold truncate text-sm">{group.name}</p>
                      <p className="text-[9px] text-muted-foreground uppercase tracking-widest font-semibold mt-1">
                        {group.isPublic ? "Public Group" : "Private Group"}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Created Courses Section */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <IconCertificate className="size-6 text-primary" />
            Created Courses
            <span className="bg-primary/10 text-primary text-xs px-2 py-0.5 rounded-full">
              {createdCourses.length}
            </span>
          </h2>
        </div>

        {createdCourses.length === 0 ? (
          <Card className="bg-muted/30 border-dashed">
            <CardContent className="h-40 flex items-center justify-center text-muted-foreground italic">
              No courses published yet.
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {createdCourses.map((course) => (
              <PublicCourseCard key={course.id} data={course} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
