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
import { submitCreatorApplication } from "@/app/actions/creator-application";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Loader2 } from "lucide-react";

const formSchema = z
  .object({
    bio: z.string().min(50, "Bio must be at least 50 characters"),
    skills: z.string().min(1, "Please enter at least one skill"),
    age: z.coerce
      .number()
      .min(14, "You must be at least 14 years old")
      .max(100, "Please enter a valid age"),
    // Contact info checkboxes
    contactEmail: z.boolean().default(false),
    contactPhone: z.boolean().default(false),
    contactDiscord: z.boolean().default(false),
    // Actual contact values
    emailValue: z.string().optional(),
    phoneValue: z.string().optional(),
    discordValue: z.string().optional(),
  })
  .refine(
    (data) => {
      // At least one contact method must be selected
      return data.contactEmail || data.contactPhone || data.contactDiscord;
    },
    {
      message: "Please select at least one contact method",
      path: ["contactEmail"],
    }
  )
  .refine(
    (data) => {
      // If email is checked, email value must be provided
      if (
        data.contactEmail &&
        (!data.emailValue || data.emailValue.trim() === "")
      ) {
        return false;
      }
      return true;
    },
    {
      message: "Email is required when selected",
      path: ["emailValue"],
    }
  )
  .refine(
    (data) => {
      // If phone is checked, phone value must be provided
      if (
        data.contactPhone &&
        (!data.phoneValue || data.phoneValue.trim() === "")
      ) {
        return false;
      }
      return true;
    },
    {
      message: "Phone number is required when selected",
      path: ["phoneValue"],
    }
  )
  .refine(
    (data) => {
      // If discord is checked, discord value must be provided
      if (
        data.contactDiscord &&
        (!data.discordValue || data.discordValue.trim() === "")
      ) {
        return false;
      }
      return true;
    },
    {
      message: "Discord ID is required when selected",
      path: ["discordValue"],
    }
  );

interface CreatorApplicationFormProps {
  status?: "PENDING" | "REJECTED" | "APPROVED" | null;
}

export function CreatorApplicationForm({
  status,
}: CreatorApplicationFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const form = useForm<any>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      bio: "",
      skills: "",
      age: 14,
      contactEmail: false,
      contactPhone: false,
      contactDiscord: false,
      emailValue: "",
      phoneValue: "",
      discordValue: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsSubmitting(true);
    try {
      // Build contact info string from selected methods
      const contactMethods = [];
      if (values.contactEmail && values.emailValue) {
        contactMethods.push(`Email: ${values.emailValue}`);
      }
      if (values.contactPhone && values.phoneValue) {
        contactMethods.push(`Phone: ${values.phoneValue}`);
      }
      if (values.contactDiscord && values.discordValue) {
        contactMethods.push(`Discord: ${values.discordValue}`);
      }

      const submissionData = {
        bio: values.bio,
        skills: values.skills,
        contactInfo: contactMethods.join(", "),
        age: values.age,
      };

      const result = await submitCreatorApplication(submissionData);

      if (result.success) {
        toast.success("Application submitted successfully!");
        // Ideally reload or update state to show Pending
        window.location.reload();
      } else {
        toast.error(result.error || "Something went wrong");
      }
    } catch {
      toast.error("Failed to submit application");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (status === "PENDING") {
    return (
      <Card className="max-w-2xl mx-auto mt-10 text-center p-10">
        <CardHeader>
          <CardTitle className="text-2xl">Application Received</CardTitle>
          <CardDescription>
            Thank you for applying to become a creator.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center space-y-4">
            <div className="p-4 bg-yellow-500/10 text-yellow-500 rounded-full">
              <Loader2 className="w-8 h-8 animate-spin" />
            </div>
            <p className="text-muted-foreground">
              Your application is currently <strong>PENDING</strong> review. Our
              team will review your details and get back to you shortly.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="max-w-2xl mx-auto mt-10">
      <CardHeader>
        <CardTitle>Become a Course Creator</CardTitle>
        <CardDescription>
          {status === "REJECTED"
            ? "Your previous application was declined. You can update your details and try again."
            : "Apply to start creating and selling your own courses on BrainHatch."}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="bio"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Bio & Experience</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Tell us about your teaching experience and what you plan to teach..."
                      className="min-h-[120px]"
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>
                    At least 50 characters. Be detailed!
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="age"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Age</FormLabel>
                  <FormControl>
                    <Input type="number" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="space-y-4">
              <FormLabel>Contact Methods *</FormLabel>
              <FormDescription>
                Select at least one way we can reach you
              </FormDescription>

              <FormField
                control={form.control}
                name="contactEmail"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                    <FormControl>
                      <input
                        type="checkbox"
                        checked={field.value}
                        onChange={field.onChange}
                        className="mt-1"
                      />
                    </FormControl>
                    <div className="flex-1 space-y-1">
                      <FormLabel className="font-normal">Email</FormLabel>
                      {form.watch("contactEmail") && (
                        <FormField
                          control={form.control}
                          name="emailValue"
                          render={({ field }) => (
                            <FormItem>
                              <FormControl>
                                <Input
                                  type="email"
                                  placeholder="your.email@example.com"
                                  {...field}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      )}
                    </div>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="contactPhone"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                    <FormControl>
                      <input
                        type="checkbox"
                        checked={field.value}
                        onChange={field.onChange}
                        className="mt-1"
                      />
                    </FormControl>
                    <div className="flex-1 space-y-1">
                      <FormLabel className="font-normal">Phone</FormLabel>
                      {form.watch("contactPhone") && (
                        <FormField
                          control={form.control}
                          name="phoneValue"
                          render={({ field }) => (
                            <FormItem>
                              <FormControl>
                                <Input
                                  type="tel"
                                  placeholder="+1 (555) 123-4567"
                                  {...field}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      )}
                    </div>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="contactDiscord"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                    <FormControl>
                      <input
                        type="checkbox"
                        checked={field.value}
                        onChange={field.onChange}
                        className="mt-1"
                      />
                    </FormControl>
                    <div className="flex-1 space-y-1">
                      <FormLabel className="font-normal">Discord</FormLabel>
                      {form.watch("contactDiscord") && (
                        <FormField
                          control={form.control}
                          name="discordValue"
                          render={({ field }) => (
                            <FormItem>
                              <FormControl>
                                <Input placeholder="username#1234" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      )}
                    </div>
                  </FormItem>
                )}
              />
              {form.formState.errors.contactEmail?.message && (
                <p className="text-sm font-medium text-destructive">
                  {String(form.formState.errors.contactEmail.message)}
                </p>
              )}
            </div>

            <FormField
              control={form.control}
              name="skills"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Skills / Topics (comma separated)</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="React, Physics, Digital Art, Marketing"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button type="submit" disabled={isSubmitting} className="w-full">
              {isSubmitting
                ? "Submitting..."
                : status === "REJECTED"
                ? "Re-apply"
                : "Submit Application"}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
