"use client";

import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Bot, X, Send, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import ReactMarkdown from "react-markdown";

interface AiTutorProps {
  lessonTitle: string;
  lessonContent: string;
}

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
}

export const AiTutor = ({ lessonTitle, lessonContent }: AiTutorProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const lessonContext = `
Title: ${lessonTitle}
Content: ${lessonContent}
  `.trim();

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput("");
    setError(null);

    // Add user message
    const newUserMessage: Message = {
      id: `user-${Date.now()}`,
      role: "user",
      content: userMessage,
    };
    setMessages((prev) => [...prev, newUserMessage]);
    setIsLoading(true);

    try {
      console.log("Sending message to /api/chat...");
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: [
            ...messages.map((m) => ({
              role: m.role,
              content: m.content,
            })),
            { role: "user", content: userMessage },
          ],
          lessonContext,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to get response");
      }

      // Create assistant message
      const assistantMessageId = `assist-${Date.now()}`;
      setMessages((prev) => [
        ...prev,
        {
          id: assistantMessageId,
          role: "assistant",
          content: "",
        },
      ]);

      // Read the stream
      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (!reader) {
        throw new Error("No response body");
      }

      let accumulatedText = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        // Vercel AI SDK Data Stream format handling: 0:"token"
        const lines = chunk.split("\n");
        let parsedChunk = "";
        let isDataStream = false;

        for (const line of lines) {
          if (line.startsWith("0:")) {
            isDataStream = true;
            const text = line
              .slice(3, -1)
              .replace(/\\n/g, "\n")
              .replace(/\\"/g, '"');
            parsedChunk += text;
          }
        }

        if (!isDataStream) {
          parsedChunk = chunk;
        }

        accumulatedText += parsedChunk;

        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === assistantMessageId
              ? { ...msg, content: accumulatedText }
              : msg
          )
        );
      }
    } catch (err) {
      setError("An error occurred. Please try again.");
      console.error("Chat error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInput(e.target.value);
  };

  return (
    <>
      <div
        className={cn(
          "fixed bottom-20 right-4 left-4 md:left-auto md:right-6 md:w-96 z-50 transition-all duration-300 transform",
          isOpen
            ? "translate-y-0 opacity-100 scale-100"
            : "translate-y-10 opacity-0 scale-95 pointer-events-none"
        )}
      >
        <Card className="border-primary/20 shadow-2xl bg-background/95 backdrop-blur-md">
          <CardHeader className="p-4 border-b flex flex-row items-center justify-between bg-muted/30">
            <div className="flex items-center gap-2">
              <Sparkles className="size-5 text-primary animate-pulse" />
              <CardTitle className="text-lg font-bold bg-clip-text text-transparent bg-linear-to-r from-primary to-violet-500">
                Brainy Tutor
              </CardTitle>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="size-8 hover:bg-destructive/10 hover:text-destructive transition-colors"
              onClick={() => setIsOpen(false)}
            >
              <X className="size-4" />
            </Button>
          </CardHeader>

          <CardContent className="p-0">
            <div
              ref={scrollRef}
              className="h-80 overflow-y-auto p-4 space-y-4 scroll-smooth"
            >
              {messages.length === 0 && (
                <div className="flex flex-col items-center justify-center h-full text-center p-6 text-muted-foreground opacity-60">
                  <Bot className="size-12 mb-4 text-primary/30" />
                  <p className="text-sm">
                    Hi! I&apos;m Brainy. Ask me anything about this lesson!
                  </p>
                </div>
              )}

              {messages.map((m) => (
                <div
                  key={m.id}
                  className={cn(
                    "flex w-max max-w-[85%] flex-col gap-2 rounded-2xl px-4 py-2 text-sm shadow-sm",
                    m.role === "user"
                      ? "ml-auto bg-primary text-primary-foreground rounded-br-none"
                      : "bg-muted text-foreground rounded-bl-none"
                  )}
                >
                  {m.role === "user" ? (
                    <p className="leading-relaxed">{m.content}</p>
                  ) : (
                    <div className="prose prose-sm dark:prose-invert max-w-none wrap-break-word leading-relaxed">
                      <ReactMarkdown>{m.content}</ReactMarkdown>
                    </div>
                  )}
                </div>
              ))}

              {isLoading && (
                <div className="flex w-max max-w-[85%] flex-col gap-2 rounded-2xl px-4 py-2 text-sm bg-muted text-foreground rounded-bl-none">
                  <div className="flex gap-1 h-5 items-center">
                    <span className="w-1.5 h-1.5 bg-primary/60 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                    <span className="w-1.5 h-1.5 bg-primary/60 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                    <span className="w-1.5 h-1.5 bg-primary/60 rounded-full animate-bounce"></span>
                  </div>
                </div>
              )}

              {error && (
                <div className="text-xs text-destructive text-center mt-2 p-2 bg-destructive/10 rounded-md">
                  {error}
                </div>
              )}
            </div>
          </CardContent>

          <CardFooter className="p-3 bg-muted/30 border-t">
            <form
              onSubmit={handleSubmit}
              className="flex w-full gap-2 transition-all"
            >
              <Input
                value={input}
                onChange={handleInputChange}
                placeholder="Ask a question..."
                className="flex-1 bg-background/50 focus:bg-background transition-colors"
                disabled={isLoading}
              />
              <Button
                type="submit"
                size="icon"
                className="shrink-0 transition-all active:scale-95"
                disabled={isLoading || !input.trim()}
              >
                <Send className="size-4" />
              </Button>
            </form>
          </CardFooter>
        </Card>
      </div>

      {!isOpen && (
        <Button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-4 right-4 md:bottom-6 md:right-6 size-14 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 z-50 bg-linear-to-tr from-primary to-violet-500 animate-in fade-in zoom-in"
        >
          <Bot className="size-8 text-white" />
        </Button>
      )}
    </>
  );
};
