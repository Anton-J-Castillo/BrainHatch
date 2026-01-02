"use client";

import { useState, useTransition } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  IconSearch,
  IconUserPlus,
  IconLoader2,
  IconCheck,
} from "@tabler/icons-react";
import { searchUsers, sendFriendRequest } from "../actions";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { toast } from "sonner";
import Link from "next/link";
import { UsernameDisplay } from "@/components/cosmetics/UsernameDisplay";

interface SearchUser {
  id: string;
  name: string | null;
  email: string | null;
  image: string | null;
  usernameEffect?: string | null;
  friendships: unknown[];
  friendshipsOf: unknown[];
  sentFriendRequests: unknown[];
  receivedFriendRequests: unknown[];
}

export function UserSearch() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchUser[]>([]);
  const [isSearching, startSearch] = useTransition();

  const handleSearch = () => {
    if (!query.trim()) return;

    startSearch(async () => {
      const data = await searchUsers(query);
      setResults(data as SearchUser[]);
    });
  };

  const handleSendRequest = async (userId: string) => {
    const res = await sendFriendRequest(userId);
    if (res.success) {
      toast.success("Friend request sent!");
      // Update local state to show pending
      setResults(
        results.map((r) =>
          r.id === userId
            ? { ...r, receivedFriendRequests: [{ id: "temp" }] }
            : r
        )
      );
    } else {
      toast.error(res.error || "Failed to send request");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <IconSearch className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            placeholder="Search by name or email..."
            className="pl-9"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          />
        </div>
        <Button onClick={handleSearch} disabled={isSearching}>
          {isSearching ? (
            <IconLoader2 className="size-4 animate-spin" />
          ) : (
            "Search"
          )}
        </Button>
      </div>

      <div className="space-y-4">
        {results.map((user) => {
          const isFriend =
            (user.friendships?.length || 0) > 0 ||
            (user.friendshipsOf?.length || 0) > 0;
          const hasSentRequest = (user.sentFriendRequests?.length || 0) > 0;
          const hasReceivedRequest =
            (user.receivedFriendRequests?.length || 0) > 0;

          return (
            <div
              key={user.id}
              className="flex items-center justify-between p-4 rounded-lg bg-muted/30 border border-transparent hover:border-primary/20 transition-all"
            >
              <div className="flex items-center gap-4">
                <Link href={`/dashboard/user/${user.id}`}>
                  <Avatar className="size-10 hover:opacity-80 transition-opacity">
                    <AvatarImage src={user.image || ""} />
                    <AvatarFallback>{user.name?.charAt(0)}</AvatarFallback>
                  </Avatar>
                </Link>
                <div>
                  <Link
                    href={`/dashboard/user/${user.id}`}
                    className="hover:underline"
                  >
                    <p className="font-medium">
                      <UsernameDisplay
                        name={user.name || "User"}
                        effect={user.usernameEffect}
                      />
                    </p>
                  </Link>
                  <p className="text-xs text-muted-foreground truncate">
                    {user.email}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {isFriend ? (
                  <Button variant="ghost" disabled size="sm" className="gap-2">
                    <IconCheck className="size-4" />
                    Friends
                  </Button>
                ) : hasSentRequest ? (
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-2 bg-primary/10 text-primary border-primary/20"
                  >
                    Received Request
                  </Button>
                ) : hasReceivedRequest ? (
                  <Button variant="secondary" disabled size="sm">
                    Pending
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    className="gap-2"
                    onClick={() => handleSendRequest(user.id)}
                  >
                    <IconUserPlus className="size-4" />
                    Add Friend
                  </Button>
                )}
              </div>
            </div>
          );
        })}

        {results.length === 0 && !isSearching && query && (
          <div className="text-center py-10 text-muted-foreground">
            No users found matching &quot;{query}&quot;
          </div>
        )}
      </div>
    </div>
  );
}
