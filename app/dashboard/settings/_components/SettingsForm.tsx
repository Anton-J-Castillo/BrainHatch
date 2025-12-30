"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { setPassword } from "../actions";

interface SettingsFormProps {
  hasPassword: boolean;
}

export function SettingsForm({ hasPassword }: SettingsFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  // Conditionally show current password field
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    if (newPassword !== confirmPassword) {
      toast.error("New passwords do not match");
      setIsLoading(false);
      return;
    }

    if (newPassword.length < 8) {
      toast.error("Password must be at least 8 characters");
      setIsLoading(false);
      return;
    }

    try {
      if (hasPassword) {
        // Change existing password
        await authClient.changePassword(
          {
            newPassword,
            currentPassword,
            revokeOtherSessions: true, // Optional security measure
          },
          {
            onSuccess: () => {
              toast.success("Password changed successfully");
              setCurrentPassword("");
              setNewPassword("");
              setConfirmPassword("");
              router.refresh();
            },
            onError: (ctx) => {
              toast.error(ctx.error.message || "Failed to change password");
            },
          }
        );
      } else {
        // Set password for the first time (OTP user)
        // Since better-auth client might need a flow for this, let's try calling it without currentPassword
        // OR use our server action if client fails.
        // Documentation says for setting password on social account, you can use changePassword if configured,
        // but typically you need to "link" a credential.

        // Let's try the direct changePassword first, passing undefined/empty string.
        // If that fails, we might need a specific "setPassword" action.
        await authClient.changePassword(
          {
            newPassword,
            currentPassword: "", // OTP users don't have one
            revokeOtherSessions: true,
          },
          {
            onSuccess: () => {
              toast.success("Password set successfully");
              setNewPassword("");
              setConfirmPassword("");
              router.refresh();
            },
            onError: async (ctx) => {
              // Fallback to server action if client refuses empty check
              if (ctx.error.status === 400 || ctx.error.status === 403) {
                const res = await setPassword(newPassword);
                if (res?.error) {
                  toast.error(res.error);
                } else {
                  toast.success("Password set successfully");
                  router.refresh();
                }
              } else {
                toast.error(ctx.error.message || "Failed to set password");
              }
            },
          }
        );
      }
    } catch (error) {
      console.error(error);
      toast.error("An unexpected error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          {hasPassword ? "Change Password" : "Set Password"}
        </CardTitle>
        <CardDescription>
          {hasPassword
            ? "Update your existing password. You will need to enter your current password."
            : "Add a password to your account so you can log in with Email/Password."}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {hasPassword && (
            <div className="space-y-2">
              <Label htmlFor="current">Current Password</Label>
              <Input
                id="current"
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
                placeholder="Enter current password"
              />
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="new">New Password</Label>
            <Input
              id="new"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
              minLength={8}
              placeholder="Enter new password (min 8 chars)"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirm">Confirm New Password</Label>
            <Input
              id="confirm"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              placeholder="Re-enter new password"
            />
          </div>

          <div className="flex justify-end pt-4">
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Saving..." : "Save Password"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
