"use client";

import { buttonVariants } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { CourseCreateForm } from "@/components/dashboard/CourseCreateForm";

export default function CourseCreationPage() {
  return (
    <>
      <div className="flex items-center gap-4 mb-6">
        <Link
          href="/dashboard/courses"
          className={buttonVariants({
            variant: "outline",
            size: "icon",
          })}
        >
          <ArrowLeft className="size-4" />
        </Link>
        <h1 className="text-2xl">Create Course</h1>
      </div>

      <CourseCreateForm redirectPath="/dashboard/courses" isCommunity />
    </>
  );
}
