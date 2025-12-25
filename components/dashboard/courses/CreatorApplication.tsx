"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { toast } from "sonner";

export function CreatorApplication() {
  return (
    <Card className="max-w-md mx-auto mt-10">
      <CardHeader>
        <CardTitle>Become a Course Creator</CardTitle>
        <CardDescription>
          Apply to start creating and selling your own courses on BrainHatch.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground mb-4">
          As a verified creator, you&apos;ll gain access to:
        </p>
        <ul className="list-disc list-inside text-sm text-muted-foreground mb-6 space-y-1">
          <li>Course creation tools</li>
          <li>Lesson management</li>
          <li>Sales analytics</li>
          <li>Public profile features</li>
        </ul>

        <Button
          className="w-full"
          onClick={() =>
            toast.success(
              "Application sent! An admin will review your request."
            )
          }
        >
          Apply Now
        </Button>
      </CardContent>
    </Card>
  );
}
