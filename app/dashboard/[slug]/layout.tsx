import { ReactNode } from "react";
import { CourseSidebar } from "../_components/CourseSidebar";
import { getCourseSidebarData } from "@/app/data/course/get-course-sidebar-data";
import { MobileSidebarSheet } from "../_components/MobileSidebarSheet";

interface iAppProps {
    params: Promise<{ slug: string }>;
    children: ReactNode
}

export default async function CourseLayout({ children, params }: iAppProps) {
    const { slug } = await params;

    //server-side security check and lightweight data fetching
    const course = await getCourseSidebarData(slug);

    return (
        <div className="flex h-screen overflow-hidden">
            {/* Mobile Sidebar Sheet */}
            <MobileSidebarSheet course={course.course} />

            {/* Desktop Sidebar - hidden on mobile, shown on lg+ screens */}
            <aside className="hidden lg:block w-80 border-r border-border shrink-0 overflow-y-auto p-6">
                <CourseSidebar course={course.course} />
            </aside>

            {/* Main Content - full width on mobile, 70% on desktop */}
            <main className="flex-1 overflow-y-auto">
                {children}
            </main>
        </div>
    )
}