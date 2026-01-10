import { GoogleGenerativeAI } from "@google/generative-ai";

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

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    // Build the prompt with system message and conversation history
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

    // Convert messages to Gemini format
    interface Message {
      role: string;
      content?: string;
      parts?: Array<{ text?: string; type?: string }>;
    }

    const history = messages.slice(0, -1).map((msg: Message) => {
      const text = msg.content || msg.parts?.find((p) => p.text)?.text || "";
      return {
        role: msg.role === "user" ? "user" : "model",
        parts: [{ text }],
      };
    });

    const lastMessage = messages[messages.length - 1] as Message;
    const userPrompt =
      lastMessage.content || lastMessage.parts?.find((p) => p.text)?.text || "";

    if (!userPrompt.trim()) {
      return new Response(JSON.stringify({ error: "Empty message" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    // Start chat with history
    const chat = model.startChat({
      history: [
        {
          role: "user",
          parts: [{ text: systemPrompt }],
        },
        {
          role: "model",
          parts: [
            {
              text: "I understand! I'm Brainy, your AI tutor. I've reviewed the lesson content and I'm ready to help you with any questions you have about it. What would you like to know?",
            },
          ],
        },
        ...history,
      ],
    });

    const result = await chat.sendMessageStream(userPrompt);

    // Create a text stream from the Gemini response
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of result.stream) {
            const text = chunk.text();
            if (text) {
              controller.enqueue(encoder.encode(text));
            }
          }
          controller.close();
        } catch (error) {
          console.error("Stream error:", error);
          controller.error(error);
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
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
