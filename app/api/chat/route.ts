import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { streamText } from "ai";

export const maxDuration = 30;

export async function POST(req: Request) {
  try {
    const { messages, lessonContext } = await req.json();

    const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY;
    if (!apiKey) {
      return new Response(JSON.stringify({ error: "API key not configured" }), {
        status: 500,
        headers: { "Content-Type": "application/json" },
      });
    }

    const systemPrompt = `You are Brainy, a helpful and enthusiastic AI tutor for the BrainHatch learning platform.
    
You are currently helping a student with a specific lesson. 
Review the following lesson content to answer their questions accurately:

=== LESSON CONTEXT START ===
${lessonContext}
=== LESSON CONTEXT END ===

Guidelines:
1. Answer questions based on the provided lesson context.
2. If the answer isn't in the context, you can use your general knowledge but mention that it's outside the lesson's scope.
3. Be encouraging, concise, and easy to understand.
4. Use markdown for formatting (lists, bold text, code blocks) if helpful.
5. Keep responses relatively short unless a detailed explanation is requested.`;

    const google = createGoogleGenerativeAI({
      apiKey,
      baseURL: "https://generativelanguage.googleapis.com/v1",
    });

    console.log(
      "BRAINY_DEBUG: Using model gemini-1.5-flash via AI SDK v1 (Workaround)"
    );
    const result = streamText({
      model: google("gemini-1.5-flash"),
      messages: [
        { role: "user", content: systemPrompt },
        {
          role: "assistant",
          content:
            "Understood. I am Brainy, your AI tutor. How can I help you with this lesson today?",
        },
        ...messages.map((m: { role: string; content?: string }) => ({
          role: m.role === "user" ? "user" : "assistant",
          content: m.content || "",
        })),
      ],
    });

    return result.toTextStreamResponse();
  } catch (error) {
    console.error("Chat API error:", error);
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : "Unknown error",
      }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}
