"use client";

import { useState } from "react";
import { searchUsers } from "@/app/actions/admin-users";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { useEffect } from "react";
import { UserCard } from "./UserCard";

interface User {
  id: string;
  name: string;
  email: string;
  image: string | null;
  canCreateCourses: boolean;
  role: string | null;
  tutorProfile: { id: string } | null;
}

interface UserSearchProps {
  roleType: "creator" | "tutor";
}

export function UserSearch({ roleType }: UserSearchProps) {
  const [query, setQuery] = useState("");
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const timer = setTimeout(async () => {
      if (query.length >= 2) {
        setIsLoading(true);
        try {
          const results = await searchUsers(query);
          setUsers(results as unknown as User[]);
        } catch (error) {
          console.error(error);
        } finally {
          setIsLoading(false);
        }
      } else {
        setUsers([]);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [query]);

  return (
    <div className="space-y-6">
      <div className="relative">
        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input
          type="search"
          placeholder="Search users by name or email..."
          className="pl-9"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      <div className="space-y-4">
        {isLoading && (
          <p className="text-center text-muted-foreground">Searching...</p>
        )}

        {!isLoading && users.length === 0 && query.length >= 2 && (
          <p className="text-center text-muted-foreground">No users found.</p>
        )}

        <div className="grid gap-4">
          {users.map((user) => (
            <UserCard key={user.id} user={user} roleType={roleType} />
          ))}
        </div>
      </div>
    </div>
  );
}
