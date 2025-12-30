"use client";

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
import { awardBrainPoints } from "../actions";
import { toast } from "sonner";
import { useState } from "react";
import { IconLoader2, IconCoins } from "@tabler/icons-react";

export function AwardPointsForm() {
  const [isLoading, setIsLoading] = useState(false);
  const [userId, setUserId] = useState("");
  const [points, setPoints] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!userId || !points) {
      toast.error("Please fill in all fields");
      return;
    }

    const pointsNum = parseInt(points);
    if (isNaN(pointsNum) || pointsNum <= 0) {
      toast.error("Points must be a positive number");
      return;
    }

    setIsLoading(true);
    try {
      const res = await awardBrainPoints(userId, pointsNum);
      if ("error" in res) {
        toast.error(res.error);
      } else {
        toast.success(`Awarded ${pointsNum} BP to user!`);
        setUserId("");
        setPoints("");
      }
    } catch {
      toast.error("Failed to award points");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="lg:col-span-1 h-fit">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <IconCoins className="size-5" />
          Award Brain Points
        </CardTitle>
        <CardDescription>Give Brain Points to a user.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label>User ID</Label>
            <Input
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
              placeholder="Enter user ID"
              required
            />
          </div>
          <div className="space-y-2">
            <Label>Brain Points</Label>
            <Input
              type="number"
              value={points}
              onChange={(e) => setPoints(e.target.value)}
              placeholder="100"
              min="1"
              required
            />
          </div>
          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading && <IconLoader2 className="mr-2 size-4 animate-spin" />}
            Award Points
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
