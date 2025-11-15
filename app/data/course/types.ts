export type CourseSidebarDataType = {
    course: {
      id: string;
      title: string;
      fileKey: string | null;
      duration: number | null;
      level: string | null;
      category: string | null;
      slug: string;
      chapter: Array<{
        id: string;
        title: string;
        position: number;
        lessons: Array<{
          id: string;
          title: string;
          position: number;
          lessonNumber: string | null;
          description: string | null;
          type: string | null; // Change from 'type: true' to 'type: string | null'
          lessonProgress: Array<{
            completed: boolean;
            lessonId: string;
            id: string;
          }>;
        }>;
      }>;
    };
  };