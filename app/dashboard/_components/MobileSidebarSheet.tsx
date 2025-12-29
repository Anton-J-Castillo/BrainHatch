"use client";

import type { CourseSidebarDataType } from "@/app/data/course/types";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Menu } from "lucide-react";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { CourseSidebar } from "./CourseSidebar";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";

interface iAppProps {
  course: CourseSidebarDataType["course"];
}

export function MobileSidebarSheet({ course }: iAppProps) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const content = (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden h-9 w-9 -ml-2"
          title="Course Navigation"
        >
          <Menu className="h-5 w-5" />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-80 p-6 overflow-y-auto">
        <VisuallyHidden>
          <SheetTitle>Course Navigation</SheetTitle>
        </VisuallyHidden>
        <CourseSidebar course={course} />
      </SheetContent>
    </Sheet>
  );

  if (!mounted) return null;

  const target = document.getElementById("header-lesson-toggle");
  if (!target) return null;

  return createPortal(content, target);
}
