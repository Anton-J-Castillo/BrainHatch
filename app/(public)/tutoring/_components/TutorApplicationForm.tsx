"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { applyToBeTutor } from "@/app/actions/tutoring";
import { useRouter } from "next/navigation";
import { Availability, AvailabilitySelector } from "./AvailabilitySelector";

const formSchema = z.object({
  bio: z.string().min(10, "Bio must be at least 10 characters"),
  subjects: z.string().min(2, "Please enter at least one subject"),
  hourlyRate: z.coerce
    .number()
    .min(0, "Hourly rate cannot be negative")
    .max(500, "Hourly rate must be less than $500"),
  qualifications: z.string().optional(),
});

interface TutorApplicationFormProps {
  userId: string;
  existingProfile?: {
    bio: string;
    subjects: string[];
    hourlyRate: number;
    qualifications: string | null;
    availability?: Availability;
  } | null;
}

export function TutorApplicationForm({
  userId,
  existingProfile,
}: TutorApplicationFormProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [availability, setAvailability] = useState<Availability>(
    existingProfile?.availability || {}
  );

  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      bio: existingProfile?.bio || "",
      subjects: existingProfile?.subjects.join(", ") || "",
      hourlyRate: existingProfile?.hourlyRate || 0,
      qualifications: existingProfile?.qualifications || "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsSubmitting(true);
    try {
      const subjectsArray = values.subjects
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      const result = await applyToBeTutor({
        userId,
        bio: values.bio,
        subjects: subjectsArray,
        hourlyRate: values.hourlyRate,
        qualifications: values.qualifications,
        availability: availability, // Pass availability
      });

      if (result.success) {
        toast.success(
          existingProfile
            ? "Profile updated successfully!"
            : "Application submitted successfully! It is now PENDING approval."
        );
        router.push("/tutoring");
      } else {
        toast.error(result.error || "Something went wrong");
      }
    } catch {
      toast.error("Failed to submit application");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <FormField
          control={form.control}
          name="bio"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Bio</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Tell students about yourself..."
                  className="resize-none"
                  {...field}
                />
              </FormControl>
              <FormDescription>
                Introduce yourself and your teaching style.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="subjects"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Subjects (comma separated)</FormLabel>
              <FormControl>
                <Input placeholder="Math, Physics, Python" {...field} />
              </FormControl>
              <FormDescription>
                List the subjects you can tutor in.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="hourlyRate"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Hourly Rate ($)</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  min="0"
                  {...field}
                  value={field.value as number}
                />
              </FormControl>
              <FormDescription>Set to 0 for free tutoring</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="qualifications"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Qualifications (Optional)</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Degrees, certifications, experience..."
                  className="resize-none"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <AvailabilitySelector value={availability} onChange={setAvailability} />
        <Button type="submit" disabled={isSubmitting} className="w-full">
          {isSubmitting
            ? "Submitting..."
            : existingProfile
            ? "Update Profile"
            : "Submit Application"}
        </Button>
      </form>
    </Form>
  );
}
