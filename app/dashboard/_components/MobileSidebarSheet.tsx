"use client";

import type { CourseSidebarDataType } from "@/app/data/course/types"; // Change this line
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Menu } from "lucide-react";
import { useState } from "react";
import { CourseSidebar } from "./CourseSidebar";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";

interface iAppProps {
    course: CourseSidebarDataType['course'];
}

export function MobileSidebarSheet({ course }: iAppProps) {
    const [open, setOpen] = useState(false);

    return (
        <div className="lg:hidden">
            <Sheet open={open} onOpenChange={setOpen}>
                <SheetTrigger asChild>
                    <Button 
                        variant="outline" 
                        size="icon"
                        className="fixed top-20 left-4 z-40 shadow-lg"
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
        </div>
    );
}