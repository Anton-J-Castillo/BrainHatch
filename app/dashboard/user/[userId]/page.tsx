import { getPublicProfileData } from "@/app/actions/profile";
import { Card, CardContent } from "@/components/ui/card";
import { ProfileBadges } from "./_components/ProfileBadges";
import { ProfileFriendButtons } from "./_components/ProfileFriendButtons";
import { PublicCourseCard } from "@/app/(public)/_components/PublicCourseCard";
import { IconUsers, IconCertificate } from "@tabler/icons-react";
import Link from "next/link";
import Image from "next/image";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { UserBadge, type BadgeConfig } from "@/components/cosmetics/UserBadge";
import { UserBanner } from "@/components/cosmetics/UserBanner";
import { cn } from "@/lib/utils";
import { UsernameDisplay } from "@/components/cosmetics/UsernameDisplay";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StatsTab } from "./_components/StatsTab";
import { IconChartBar, IconBooks, IconGlobe } from "@tabler/icons-react";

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
    equippedTheme,
    enrolledCoursesCount,
    completedLessonsCount,
    equippedPet,
    pets = [],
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
  const themeClass = equippedTheme?.themeId
    ? `profile-theme-${equippedTheme.themeId}`
    : "";

  return (
    <div
      className={cn("min-h-screen transition-colors duration-500", themeClass)}
      style={{ backgroundColor: "var(--profile-bg, transparent)" }}
    >
      <div className="container mx-auto space-y-10 w-full pb-10 pt-6">
        {/* Header Profile Section */}
        <UserBanner
          bannerUrl={equippedBanner?.imageUrl || null}
          className="rounded-3xl border border-primary/10 shadow-xl overflow-hidden min-h-[300px] flex items-center"
          opacity={0.7}
        >
          <div className="w-full p-6 md:p-12">
            <div className="flex flex-col md:flex-row gap-8 md:gap-10 items-center md:items-center relative z-10">
              <Avatar className="size-36 md:size-48 border-4 md:border-8 border-white/10 shadow-2xl shrink-0">
                <AvatarImage src={user.image || ""} />
                <AvatarFallback className="text-4xl">
                  {user.name?.charAt(0) || "U"}
                </AvatarFallback>
              </Avatar>

              <div className="flex-1 space-y-6 text-center md:text-left">
                <div className="space-y-4">
                  <div className="flex flex-col md:flex-row md:items-center gap-4 flex-wrap">
                    <h1
                      className={cn(
                        "text-4xl md:text-6xl font-black tracking-tight drop-shadow-xl",
                        equippedBanner || user.equippedProfileTheme
                          ? "text-white"
                          : "text-foreground",
                      )}
                    >
                      <UsernameDisplay
                        name={user.name || "User"}
                        effect={user.usernameEffect}
                        className="text-4xl md:text-6xl font-black tracking-tight drop-shadow-xl"
                      />
                      <span className="bg-primary/20 text-primary text-2xl md:text-3xl px-3 py-1 rounded-2xl font-black border-2 border-primary/20">
                        {user.level}
                      </span>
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

                  {user.bio && (
                    <p
                      className={cn(
                        "text-lg md:text-xl font-medium max-w-2xl leading-relaxed drop-shadow-md",
                        equippedBanner
                          ? "text-white/90 italic"
                          : "text-muted-foreground italic",
                      )}
                    >
                      &quot;{user.bio}&quot;
                    </p>
                  )}
                </div>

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
                      targetUserName={user.name || "User"}
                      friendshipStatus={friendshipStatus}
                    />
                  )}
                </div>
              </div>
            </div>
          </div>
        </UserBanner>

        <Tabs defaultValue="stats" className="space-y-8">
          <TabsList className="bg-muted/50 p-1 rounded-2xl border flex w-fit mx-auto md:mx-0">
            <TabsTrigger
              value="stats"
              className="rounded-xl mx-2 px-6 py-2.5 flex items-center gap-2 data-[state=active]:bg-background data-[state=active]:shadow-lg"
            >
              <IconChartBar size={18} />
              My Stats
            </TabsTrigger>
            <TabsTrigger
              value="communities"
              className="rounded-xl mx-2 px-6 py-2.5 flex items-center gap-2 data-[state=active]:bg-background data-[state=active]:shadow-lg"
            >
              <IconGlobe size={18} />
              Communities
            </TabsTrigger>
            <TabsTrigger
              value="courses"
              className="rounded-xl mx-2 px-6 py-2.5 flex items-center gap-2 data-[state=active]:bg-background data-[state=active]:shadow-lg"
            >
              <IconBooks size={18} />
              Courses
            </TabsTrigger>
          </TabsList>

          <TabsContent value="stats">
            <StatsTab
              xp={user?.xp ?? 0}
              level={user?.level ?? 1}
              timeSpent={user?.timeSpent ?? 0}
              enrolledCoursesCount={enrolledCoursesCount || 0}
              completedLessonsCount={completedLessonsCount || 0}
              theme={equippedTheme}
            />

            {/* Pets Collection */}
            {pets.length > 0 && (
              <div className="space-y-4">
                <h3 className="text-xl font-bold flex items-center gap-2">
                  <Image
                    src="/icons/paw.png" // Fallback or assume generic icon
                    alt=""
                    width={24}
                    height={24}
                    className="w-6 h-6 object-contain hidden"
                  />
                  <span>My Pets</span>
                  <span className="bg-primary/10 text-primary text-xs px-2 py-0.5 rounded-full">
                    {pets.length}
                  </span>
                </h3>
                <div className="w-full overflow-x-auto pb-6 custom-scrollbar">
                  <div className="flex w-max space-x-4 px-1">
                    {[...pets]
                      .sort((a, b) => {
                        // 1. Companion always first
                        const isAEquipped = equippedPet?.id === a.id;
                        const isBEquipped = equippedPet?.id === b.id;
                        if (isAEquipped && !isBEquipped) return -1;
                        if (!isAEquipped && isBEquipped) return 1;

                        // 2. Sort by Rarity
                        const rarityScore = (r: string | null) => {
                          switch (r) {
                            case "Legendary":
                              return 4;
                            case "Epic":
                              return 3;
                            case "Rare":
                              return 2;
                            case "Common":
                              return 1;
                            default:
                              return 0;
                          }
                        };
                        return (
                          rarityScore(b.badgeText) - rarityScore(a.badgeText)
                        );
                      })
                      .map((pet, idx) => {
                        const isEquipped = equippedPet?.id === pet.id;
                        // Determine background/border based on rarity
                        const rarityColor =
                          pet.badgeText === "Legendary"
                            ? "border-amber-500/50 bg-amber-500/5"
                            : pet.badgeText === "Epic"
                              ? "border-purple-500/50 bg-purple-500/5"
                              : pet.badgeText === "Rare"
                                ? "border-blue-500/50 bg-blue-500/5"
                                : "border-primary/20 bg-muted/30";

                        return (
                          <div
                            key={`${pet.id}-${idx}`}
                            className={cn(
                              "relative flex flex-col items-center p-3 rounded-2xl border-2 transition-all hover:scale-105 hover:shadow-lg w-32 shrink-0 group",
                              rarityColor,
                              isEquipped &&
                                "border-primary shadow-[0_0_15px_rgba(var(--primary),0.3)] scale-105 bg-primary/10",
                            )}
                          >
                            {isEquipped && (
                              <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground text-[9px] font-black uppercase px-2 py-0.5 rounded-full shadow-sm whitespace-nowrap z-20">
                                Companion
                              </div>
                            )}

                            <div className="absolute top-2 right-2 z-10">
                              <span
                                className={cn(
                                  "text-[8px] font-black uppercase px-1.5 py-0.5 rounded-sm mix-blend-plus-lighter text-foreground/80",
                                )}
                              >
                                {pet.badgeText}
                              </span>
                            </div>

                            <div className="relative size-20 mb-3 mt-2">
                              {isEquipped && (
                                <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full animate-pulse" />
                              )}
                              <Image
                                src={pet.imageUrl}
                                alt={pet.name}
                                fill
                                className="object-contain drop-shadow-md z-10 transition-transform group-hover:scale-110 duration-300"
                              />
                            </div>

                            <p className="font-bold text-xs text-center line-clamp-1 w-full">
                              {pet.name}
                            </p>
                          </div>
                        );
                      })}
                  </div>
                </div>
              </div>
            )}
          </TabsContent>

          <TabsContent value="communities" className="space-y-6">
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
              <Card
                className="bg-muted/30 border-dashed"
                style={
                  user.equippedProfileTheme
                    ? ({
                        backgroundColor: "var(--profile-card)",
                        borderColor: "var(--profile-border)",
                        color: "var(--profile-text)",
                      } as React.CSSProperties)
                    : undefined
                }
              >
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
                        style={
                          user.equippedProfileTheme
                            ? ({
                                backgroundColor: "var(--profile-card)",
                                borderColor: "var(--profile-border)",
                                color: "var(--profile-text)",
                              } as React.CSSProperties)
                            : undefined
                        }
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
                          <p className="font-bold truncate text-sm">
                            {group.name}
                          </p>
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
          </TabsContent>

          <TabsContent value="courses" className="space-y-6">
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
              <Card
                className="bg-muted/30 border-dashed"
                style={
                  user.equippedProfileTheme
                    ? ({
                        backgroundColor: "var(--profile-card)",
                        borderColor: "var(--profile-border)",
                        color: "var(--profile-text)",
                      } as React.CSSProperties)
                    : undefined
                }
              >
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
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
