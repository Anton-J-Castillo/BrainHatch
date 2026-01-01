"use client";

import { RolesTab } from "./RolesTab";

import { useState, useEffect } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  IconUser,
  IconShield,
  IconTrash,
  IconDeviceFloppy,
  IconLoader2,
  IconPlus,
  IconUserPlus,
  IconSearch,
  IconExternalLink,
} from "@tabler/icons-react";
import { toast } from "sonner";
import {
  format,
  isToday,
  isThisWeek,
  addMinutes,
  isAfter,
  getDay,
  addWeeks,
  set,
} from "date-fns";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  updateGroupSettings,
  updateMemberRole,
  kickGroupMember,
  searchUsersForInvite,
  inviteToGroup,
  deleteStudyGroup,
} from "../../../../actions";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useRouter } from "next/navigation";

interface GroupEvent {
  title: string;
  date: string;
  duration: number; // in minutes
  description: string;
  link?: string;
  isRecurring?: boolean;
}

interface GroupResource {
  name: string;
  url: string;
  category: string;
}

interface Member {
  userId: string;
  roleId: string | null;
  user: {
    id: string;
    name: string | null;
    image: string | null;
  };
  role: {
    id: string;
    name: string;
  } | null;
}

interface Role {
  id: string;
  name: string;
  order: number;
}

interface GroupSettingsClientProps {
  group: {
    id: string;
    name: string;
    description: string | null;
    image: string | null;
    zoomLink: string | null;
    isPublic: boolean;
    creatorId: string | null;
    members: Member[];
    events?: GroupEvent[];
    resources?: GroupResource[];
  };
  roles: Role[];
}

export default function GroupSettingsClient({
  group,
  roles,
}: GroupSettingsClientProps) {
  const router = useRouter();
  const [isSavingSettings, setIsSavingSettings] = useState(false);
  const [isDeletingGroup, setIsDeletingGroup] = useState(false);
  const [kickingUserId, setKickingUserId] = useState<string | null>(null);
  const [inviteDialogOpen, setInviteDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<
    Array<{ id: string; name: string | null; image: string | null }>
  >([]);
  const [invitingUserId, setInvitingUserId] = useState<string | null>(null);
  const [updatingRoleId, setUpdatingRoleId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: group.name,
    description: group.description || "",
    image: group.image || "",
    zoomLink: group.zoomLink || "",
    isPublic: group.isPublic,
  });

  const [events, setEvents] = useState<GroupEvent[]>(group.events || []);
  const [resources, setResources] = useState<GroupResource[]>(
    group.resources || []
  );

  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => setCurrentTime(new Date()), 10000); // 10s for responsiveness
    return () => clearInterval(interval);
  }, []);

  // Helper to get the correct occurrence date for an event (today or next week)
  const getOccurrenceDate = (event: GroupEvent) => {
    const eventDate = new Date(event.date);
    if (!event.isRecurring) return eventDate;

    // Create a date for this week with the same day/time
    const [h, m] = format(eventDate, "HH:mm").split(":").map(Number);
    const occurrence = set(new Date(currentTime), {
      hours: h,
      minutes: m,
      seconds: 0,
      milliseconds: 0,
    });

    // Adjust to match the correct day of the week
    const currentDay = getDay(currentTime);
    const targetDay = getDay(eventDate);
    const dayDiff = targetDay - currentDay;
    occurrence.setDate(occurrence.getDate() + dayDiff);

    // If the occurrence for this week has passed (beyond duration), move to next week
    const durationCount = event.duration || 60;
    const endDate = addMinutes(occurrence, durationCount);
    if (isAfter(currentTime, endDate)) {
      return addWeeks(occurrence, 1);
    }
    return occurrence;
  };

  const [newEvent, setNewEvent] = useState<GroupEvent>({
    title: "",
    date: "",
    duration: 60,
    description: "",
    link: "",
    isRecurring: false,
  });
  const [newResource, setNewResource] = useState<GroupResource>({
    name: "",
    url: "",
    category: "Link",
  });

  const handleUpdateSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingSettings(true);
    try {
      const res = await updateGroupSettings(group.id, formData);
      if (res.error) {
        toast.error(res.error);
      } else {
        toast.success("Settings updated successfully");
      }
    } catch {
      toast.error("An unexpected error occurred");
    } finally {
      setIsSavingSettings(false);
    }
  };

  const handleKick = async (userId: string) => {
    setKickingUserId(userId);
    try {
      const res = await kickGroupMember(group.id, userId);
      if (res.error) {
        toast.error(res.error);
      } else {
        toast.success("Member kicked successfully");
      }
    } catch {
      toast.error("Failed to kick member");
    } finally {
      setKickingUserId(null);
    }
  };

  const handleRoleChange = async (userId: string, roleId: string) => {
    setUpdatingRoleId(userId);
    try {
      const res = await updateMemberRole(group.id, userId, roleId);
      if (res.error) {
        toast.error(res.error);
      } else {
        toast.success("Role updated");
      }
    } catch {
      toast.error("Failed to update role");
    } finally {
      setUpdatingRoleId(null);
    }
  };

  const handleSaveEvents = async (updatedEvents: GroupEvent[]) => {
    try {
      const res = await updateGroupSettings(group.id, {
        events: updatedEvents,
      });
      if (res.error) toast.error(res.error);
      else {
        setEvents(updatedEvents);
        toast.success("Calendar updated");
      }
    } catch {
      toast.error("Failed to update calendar");
    }
  };

  const handleSaveResources = async (updatedResources: GroupResource[]) => {
    try {
      const res = await updateGroupSettings(group.id, {
        resources: updatedResources,
      });
      if (res.error) toast.error(res.error);
      else {
        setResources(updatedResources);
        toast.success("Resources updated");
      }
    } catch {
      toast.error("Failed to update resources");
    }
  };

  const addEvent = () => {
    if (!newEvent.title || !newEvent.date)
      return toast.error("Title and Date are required");
    handleSaveEvents([...events, newEvent]);
    setNewEvent({
      title: "",
      date: "",
      duration: 60,
      description: "",
      link: "",
      isRecurring: false,
    });
  };

  const removeEvent = (index: number) => {
    const next = [...events];
    next.splice(index, 1);
    handleSaveEvents(next);
  };

  const addResource = () => {
    if (!newResource.name || !newResource.url)
      return toast.error("Name and URL are required");
    handleSaveResources([...resources, newResource]);
    setNewResource({ name: "", url: "", category: "Link" });
  };

  const removeResource = (index: number) => {
    const next = [...resources];
    next.splice(index, 1);
    handleSaveResources(next);
  };

  const handleDeleteGroup = async () => {
    setIsDeletingGroup(true);
    try {
      const res = await deleteStudyGroup(group.id);
      if (res.error) {
        toast.error(res.error);
      } else {
        toast.success("Group deleted successfully");
        router.push("/dashboard/social?tab=groups");
      }
    } catch {
      toast.error("Failed to delete group");
    } finally {
      setIsDeletingGroup(false);
    }
  };

  return (
    <Tabs defaultValue="general" className="space-y-6">
      <div className="overflow-x-auto pb-1 -mx-1 px-1 custom-scrollbar scrollbar-none">
        <TabsList className="gap-2 bg-transparent h-auto p-0 inline-flex w-auto min-w-full">
          <TabsTrigger
            value="general"
            className="data-[state=active]:bg-muted border"
          >
            General
          </TabsTrigger>
          <TabsTrigger
            value="members"
            className="data-[state=active]:bg-muted border"
          >
            Members
          </TabsTrigger>
          <TabsTrigger
            value="roles"
            className="data-[state=active]:bg-muted border"
          >
            Roles
          </TabsTrigger>
          <TabsTrigger
            value="calendar"
            className="data-[state=active]:bg-muted border"
          >
            Calendar
          </TabsTrigger>
          <TabsTrigger
            value="resources"
            className="data-[state=active]:bg-muted border"
          >
            Resources
          </TabsTrigger>
        </TabsList>
      </div>

      <TabsContent value="general">
        <Card>
          <CardHeader>
            <CardTitle>Global Information</CardTitle>
            <CardDescription>
              Basic details about your study group.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleUpdateSettings} className="space-y-8">
              <div className="space-y-2">
                <Label htmlFor="name">Group Name</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  placeholder="What is this group about?"
                  rows={4}
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <Label htmlFor="image">Image URL</Label>
                  <Input
                    id="image"
                    value={formData.image}
                    onChange={(e) =>
                      setFormData({ ...formData, image: e.target.value })
                    }
                    placeholder="https://..."
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="zoomLink">
                    Meeting Link (Zoom/Google Meet)
                  </Label>
                  <Input
                    id="zoomLink"
                    value={formData.zoomLink}
                    onChange={(e) =>
                      setFormData({ ...formData, zoomLink: e.target.value })
                    }
                    placeholder="https://zoom.us/..."
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="visibility">Visibility</Label>
                <Select
                  value={formData.isPublic ? "public" : "private"}
                  onValueChange={(value) =>
                    setFormData({ ...formData, isPublic: value === "public" })
                  }
                >
                  <SelectTrigger id="visibility">
                    <SelectValue placeholder="Select visibility" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="public">
                      Public (Discoverable)
                    </SelectItem>
                    <SelectItem value="private">
                      Private (Invite-only)
                    </SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-sm text-muted-foreground">
                  Public groups can be found and joined by anyone in the
                  Discover tab.
                </p>
              </div>
              <Button
                type="submit"
                disabled={isSavingSettings}
                className="gap-2"
              >
                {isSavingSettings ? (
                  <IconLoader2 className="size-4 animate-spin" />
                ) : (
                  <IconDeviceFloppy className="size-4" />
                )}
                Save Changes
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Danger Zone */}
        <Card className="border-destructive/20 bg-destructive/5 mt-6">
          <CardHeader>
            <CardTitle className="text-destructive">Danger Zone</CardTitle>
            <CardDescription>
              Irreversible actions related to your group.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-semibold">Delete Group</p>
                <p className="text-sm text-muted-foreground">
                  This will permanently delete the group, its messages, and all
                  resources.
                </p>
              </div>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive" className="gap-2">
                    <IconTrash className="size-4" />
                    Delete Group
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>
                      Are you absolutely sure?
                    </AlertDialogTitle>
                    <AlertDialogDescription>
                      This action cannot be undone. This will permanently delete
                      the study group &quot;{group.name}&quot; and remove all
                      members.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={handleDeleteGroup}
                      disabled={isDeletingGroup}
                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    >
                      {isDeletingGroup ? (
                        <IconLoader2 className="size-4 animate-spin mr-2" />
                      ) : (
                        <IconTrash className="size-4 mr-2" />
                      )}
                      Delete Permanently
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="members">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Member Management</CardTitle>
                <CardDescription>
                  Manage roles and access for your group members.
                </CardDescription>
              </div>
              <Dialog
                open={inviteDialogOpen}
                onOpenChange={setInviteDialogOpen}
              >
                <DialogTrigger asChild>
                  <Button className="gap-2">
                    <IconUserPlus className="size-4" />
                    Invite Members
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Invite Members</DialogTitle>
                    <DialogDescription>
                      Search for users to invite to your study group.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="relative">
                      <IconSearch className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                      <Input
                        placeholder="Search by name or email..."
                        value={searchQuery}
                        onChange={async (e) => {
                          setSearchQuery(e.target.value);
                          if (e.target.value.trim().length > 1) {
                            const results = await searchUsersForInvite(
                              group.id,
                              e.target.value
                            );
                            setSearchResults(results);
                          } else {
                            setSearchResults([]);
                          }
                        }}
                        className="pl-10"
                      />
                    </div>
                    {searchResults.length > 0 ? (
                      <div className="space-y-2 max-h-[300px] overflow-y-auto">
                        {searchResults.map((user) => (
                          <div
                            key={user.id}
                            className="flex items-center justify-between p-3 rounded-lg border bg-muted/20 hover:bg-muted/40 transition-colors"
                          >
                            <div className="flex items-center gap-3">
                              <Avatar className="size-8">
                                <AvatarImage src={user.image || ""} />
                                <AvatarFallback>
                                  {user.name?.charAt(0)}
                                </AvatarFallback>
                              </Avatar>
                              <p className="text-sm font-medium">{user.name}</p>
                            </div>
                            <Button
                              size="sm"
                              onClick={async () => {
                                setInvitingUserId(user.id);
                                const res = await inviteToGroup(
                                  group.id,
                                  user.id
                                );
                                if (res.success) {
                                  toast.success("User invited successfully!");
                                  setSearchResults(
                                    searchResults.filter(
                                      (u) => u.id !== user.id
                                    )
                                  );
                                } else {
                                  toast.error(
                                    res.error || "Failed to invite user"
                                  );
                                }
                                setInvitingUserId(null);
                              }}
                              disabled={invitingUserId === user.id}
                            >
                              {invitingUserId === user.id ? (
                                <IconLoader2 className="size-4 animate-spin" />
                              ) : (
                                "Invite"
                              )}
                            </Button>
                          </div>
                        ))}
                      </div>
                    ) : searchQuery.trim().length > 1 ? (
                      <p className="text-sm text-muted-foreground text-center py-8">
                        No users found
                      </p>
                    ) : (
                      <p className="text-sm text-muted-foreground text-center py-8">
                        Start typing to search for users
                      </p>
                    )}
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {group.members.map((member) => (
              <div
                key={member.userId}
                className="flex flex-col sm:flex-row sm:items-center justify-between p-4 border rounded-lg bg-muted/20 gap-4"
              >
                <div className="flex items-center gap-4">
                  <Avatar>
                    <AvatarImage src={member.user.image || ""} />
                    <AvatarFallback>
                      {member.user.name?.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium">
                      {member.user.name}
                      {member.userId === group.creatorId && (
                        <span className="ml-2 text-[10px] bg-primary/10 text-primary px-1.5 py-0.5 rounded font-bold uppercase tracking-wider border border-primary/20">
                          Creator
                        </span>
                      )}
                    </p>
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <IconUser className="size-3" />
                      ID: {member.userId.slice(-6).toUpperCase()}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {member.userId !== group.creatorId && (
                    <>
                      <Select
                        defaultValue={member.roleId || ""}
                        onValueChange={(val) =>
                          handleRoleChange(member.userId, val)
                        }
                        disabled={updatingRoleId === member.userId}
                      >
                        <SelectTrigger className="w-[140px] h-9">
                          <SelectValue placeholder="Select Role" />
                        </SelectTrigger>
                        <SelectContent>
                          {roles.map((role) => (
                            <SelectItem key={role.id} value={role.id}>
                              {role.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>

                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-destructive hover:bg-destructive/10"
                            disabled={kickingUserId === member.userId}
                          >
                            {kickingUserId === member.userId ? (
                              <IconLoader2 className="size-4 animate-spin" />
                            ) : (
                              <IconTrash className="size-4" />
                            )}
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Kick Member</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to kick &quot;
                              {member.user.name}&quot; from the group?
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handleKick(member.userId)}
                              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                            >
                              Kick Member
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </>
                  )}
                  {member.userId === group.creatorId && (
                    <div className="flex items-center gap-1 text-xs text-muted-foreground font-medium px-3 py-1 bg-muted rounded-full">
                      <IconShield className="size-3" />
                      Administrator
                    </div>
                  )}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="roles">
        <RolesTab groupId={group.id} initialRoles={roles} />
      </TabsContent>

      <TabsContent value="calendar">
        <Card>
          <CardHeader>
            <CardTitle>Group Calendar</CardTitle>
            <CardDescription>
              Schedule meetings and events for the group.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-6 gap-4 p-4 border rounded-xl bg-muted/20 items-end">
              <div className="space-y-2">
                <Label>Event Title</Label>
                <Input
                  value={newEvent.title}
                  onChange={(e) =>
                    setNewEvent({ ...newEvent, title: e.target.value })
                  }
                  placeholder="Session Title"
                />
              </div>
              <div className="space-y-2 col-span-1 md:col-span-1">
                <Label>Description</Label>
                <Input
                  value={newEvent.description}
                  onChange={(e) =>
                    setNewEvent({ ...newEvent, description: e.target.value })
                  }
                  placeholder="Brief desc..."
                />
              </div>
              <div className="space-y-2">
                <Label>Date & Time</Label>
                <Input
                  type="datetime-local"
                  value={newEvent.date}
                  onChange={(e) =>
                    setNewEvent({ ...newEvent, date: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Duration (min)</Label>
                <Input
                  type="number"
                  step="15"
                  min="5"
                  value={isNaN(newEvent.duration) ? "" : newEvent.duration}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value);
                    setNewEvent({
                      ...newEvent,
                      duration: isNaN(val) ? 0 : val,
                    });
                  }}
                />
              </div>
              <div className="space-y-2">
                <Label>Join Link (Optional)</Label>
                <Input
                  value={newEvent.link}
                  onChange={(e) =>
                    setNewEvent({ ...newEvent, link: e.target.value })
                  }
                  placeholder="https://..."
                />
              </div>
              <div className="flex items-center justify-between gap-2 h-10 px-1">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="recurring"
                    checked={newEvent.isRecurring}
                    onCheckedChange={(checked) =>
                      setNewEvent({
                        ...newEvent,
                        isRecurring: checked === true,
                      })
                    }
                  />
                  <Label htmlFor="recurring" className="text-xs cursor-pointer">
                    Weekly
                  </Label>
                </div>
                <Button onClick={addEvent} size="icon" className="shrink-0">
                  <IconPlus className="size-4" />
                </Button>
              </div>
            </div>

            <div className="space-y-3">
              {events
                .map((event) => ({
                  ...event,
                  occurrence: getOccurrenceDate(event),
                }))
                .filter((event) => {
                  const durationCount = event.duration || 60;
                  const endDate = addMinutes(event.occurrence, durationCount);
                  return isAfter(endDate, currentTime);
                })
                .sort((a, b) => a.occurrence.getTime() - b.occurrence.getTime())
                .map((event, i) => {
                  const eventDate = event.occurrence;

                  const showTodayBadge = isToday(eventDate);
                  const showThisWeekBadge =
                    isThisWeek(eventDate) && !showTodayBadge;

                  return (
                    <div
                      key={i}
                      className="flex flex-col sm:flex-row sm:items-center justify-between p-3 border rounded-lg gap-4"
                    >
                      <div className="flex items-center gap-3">
                        <div className="size-12 rounded bg-primary/10 flex flex-col items-center justify-center text-primary border border-primary/20 shrink-0">
                          <span className="text-[9px] font-bold uppercase leading-none">
                            {format(eventDate, "MMM")}
                          </span>
                          <span className="text-sm font-black leading-none mt-0.5">
                            {format(eventDate, "dd")}
                          </span>
                          <span className="text-[9px] font-bold uppercase leading-none text-primary/60 mt-0.5">
                            {format(eventDate, "EEE")}
                          </span>
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="font-bold">{event.title}</p>
                            {showTodayBadge && (
                              <Badge className="bg-green-500 hover:bg-green-600 text-[10px] h-4 px-1.5 font-bold">
                                TODAY
                              </Badge>
                            )}
                            {showThisWeekBadge && (
                              <Badge className="bg-blue-500 hover:bg-blue-600 text-[10px] h-4 px-1.5 font-bold">
                                THIS WEEK
                              </Badge>
                            )}
                            {event.isRecurring && (
                              <Badge
                                variant="secondary"
                                className="text-[10px] h-4 px-1.5 bg-primary/10 text-primary border-primary/20 font-bold"
                              >
                                WEEKLY
                              </Badge>
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground flex flex-wrap gap-1 items-center">
                            {format(eventDate, "hh:mm a")} - {event.description}
                            {event.link && (
                              <a
                                href={event.link}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-primary hover:underline flex items-center gap-0.5 ml-1"
                              >
                                Join <IconExternalLink className="size-3" />
                              </a>
                            )}
                          </p>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-destructive hover:bg-destructive/10"
                        onClick={() => removeEvent(i)}
                      >
                        <IconTrash className="size-4" />
                      </Button>
                    </div>
                  );
                })}
            </div>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="resources">
        <Card>
          <CardHeader>
            <CardTitle>Useful Resources</CardTitle>
            <CardDescription>
              Share links and documents with the group.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 border rounded-xl bg-muted/20">
              <div className="space-y-2">
                <Label>Resource Name</Label>
                <Input
                  value={newResource.name}
                  onChange={(e) =>
                    setNewResource({ ...newResource, name: e.target.value })
                  }
                  placeholder="e.g. Math Notes"
                />
              </div>
              <div className="space-y-2">
                <Label>URL</Label>
                <Input
                  value={newResource.url}
                  onChange={(e) =>
                    setNewResource({ ...newResource, url: e.target.value })
                  }
                  placeholder="https://..."
                />
              </div>
              <div className="space-y-2">
                <Label>Category</Label>
                <div className="flex gap-2">
                  <Select
                    value={newResource.category}
                    onValueChange={(v) =>
                      setNewResource({ ...newResource, category: v })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Link">Link</SelectItem>
                      <SelectItem value="File">File</SelectItem>
                      <SelectItem value="Video">Video</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button onClick={addResource} size="icon">
                    <IconPlus className="size-4" />
                  </Button>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              {resources.map((res, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between p-3 border rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <Badge variant="outline">{res.category}</Badge>
                    <div>
                      <p className="font-bold">{res.name}</p>
                      <p className="text-xs text-muted-foreground break-all sm:truncate sm:max-w-[300px]">
                        {res.url}
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-destructive"
                    onClick={() => removeResource(i)}
                  >
                    <IconTrash className="size-4" />
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}
