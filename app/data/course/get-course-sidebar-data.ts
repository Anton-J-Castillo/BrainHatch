import 'server-only';
import { requireUser } from '../user/require-user';
import { prisma } from '@/lib/db';
import { notFound } from 'next/navigation';
import type { CourseSidebarDataType } from './types';

// Remove this line:
// import type { CourseSidebarDataType } from './types';

export async function getCourseSidebarData(slug: string): Promise<CourseSidebarDataType> {
    const session = await requireUser();

    const course = await prisma.course.findUnique({
        where: {
            slug: slug,
        },
        select: {
            id: true,
            title: true,
            fileKey: true,
            duration: true,
            level: true,
            category: true,
            slug: true,
            chapter: {
                orderBy: {
                    position: 'asc',
                },
                select: {
                    id: true,
                    title: true,
                    position: true,
                    lessons: {
                        select: {
                            id: true,
                            title: true,
                            position: true,
                            lessonNumber: true,
                            description: true,
                            lessonProgress: {
                                where: {
                                    userId: session.id,
                                },
                                select: {
                                    completed: true, 
                                    lessonId: true,
                                    id: true,
                                },
                            },
                        },
                    },
                },
            },
        },
    });

    if(!course) {
        return notFound();
    }
    
    const enrollment = await prisma.enrollment.findUnique({
        where: {
            userId_courseId: {
                userId: session.id,
                courseId: course.id,
            },
        },
    });

    if(!enrollment || enrollment.status !== 'Active') {
        return notFound();
    }

    // Sort lessons by lessonNumber if available, otherwise by position
    const sortedCourse = {
        ...course,
        chapter: course.chapter.map(chapter => ({
            ...chapter,
            lessons: chapter.lessons.sort((a, b) => {
                // If both have lessonNumber, sort by that
                if (a.lessonNumber && b.lessonNumber) {
                    const [aMajor, aMinor] = a.lessonNumber.split('.').map(Number);
                    const [bMajor, bMinor] = b.lessonNumber.split('.').map(Number);
                    
                    if (aMajor !== bMajor) {
                        return aMajor - bMajor;
                    }
                    return aMinor - bMinor;
                }
                
                // If only one has lessonNumber, prioritize it
                if (a.lessonNumber) return -1;
                if (b.lessonNumber) return 1;
                
                // Otherwise, sort by position
                return a.position - b.position;
            }),
        })),
    };

    return {
        course: sortedCourse,
    };
}
