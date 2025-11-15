"use server"

import { requireAdmin } from "@/app/data/admin/require-admin"
import { prisma } from "@/lib/db";
import { ApiResponse } from "@/lib/types";
import { lessonSchema, LessonSchemaType } from "@/lib/zodSchemas";

// Make sure your updateLesson action works
export async function updateLesson(values: LessonSchemaType, lessonId: string): Promise<ApiResponse> {
    await requireAdmin();

    try {
        const result = lessonSchema.safeParse(values);

        if(!result.success) {
            console.error('Validation errors:', result.error); // Add logging
            return {
                status: 'error',
                message: 'Invalid DATA',
            };
        }

        await prisma.lesson.update({
            where: {
                id: lessonId,
            },
            data: {
                title: result.data.name,
                description: result.data.description,
                type: result.data.type,
                thumbnailKey: result.data.type === 'VIDEO' ? result.data.thumbnailKey : null,
                videoKey: result.data.type === 'VIDEO' ? result.data.videoKey : null,
                lessonNumber: result.data.lessonNumber || null,
            },
        });

        console.log('Lesson updated successfully'); // Add logging

        return {
            status: 'success',
            message: 'Lesson updated successfully',
        }
    } catch (error) {
        console.error('Update lesson error:', error); // Add logging
        return {
            status: 'error',
            message: 'Failed to update lesson',
        }
    }
}

export async function saveQuiz(
    lessonId: string, 
    questions: Array<{
        question: string;
        options: Array<{
            text: string;
            isCorrect: boolean;
        }>;
    }>
): Promise<ApiResponse> {
    await requireAdmin();

    try {
        // Delete existing quiz and its questions
        await prisma.quiz.deleteMany({
            where: { lessonId },
        });

        // Create new quiz with questions
        await prisma.quiz.create({
            data: {
                lessonId,
                questions: {
                    create: questions.map((q, index) => ({
                        question: q.question,
                        position: index,
                        options: {
                            create: q.options.map((opt, optIndex) => ({
                                text: opt.text,
                                isCorrect: opt.isCorrect,
                                position: optIndex,
                            })),
                        },
                    })),
                },
            },
        });

        return {
            status: 'success',
            message: 'Quiz saved successfully',
        };
    } catch (error) {
        console.error('Save quiz error:', error);
        return {
            status: 'error',
            message: 'Failed to save quiz',
        };
    }
}

export async function getQuiz(lessonId: string) {
    await requireAdmin();

    const quiz = await prisma.quiz.findUnique({
        where: { lessonId },
        include: {
            questions: {
                orderBy: { position: 'asc' },
                include: {
                    options: {
                        orderBy: { position: 'asc' },
                    },
                },
            },
        },
    });

    return quiz;
}