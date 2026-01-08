"use client";

import { useState, useRef, useEffect } from "react";
import { useChat } from "@ai-sdk/react";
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

export const AiTutor = ({ lessonTitle, lessonContent }: AiTutorProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [input, setInput] = useState("");

  const lessonContext = `
Title: ${lessonTitle}
Content: ${lessonContent}
  `.trim();

  const { messages, sendMessage, status, error } = useChat({});

  const isLoading = status === "submitted" || status === "streaming";

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = input;
    setInput(""); // Clear input immediately

    // Explicitly casting to any to bypass strict type checking for the message structure
    await sendMessage({ role: "user", content: userMessage } as any, {
      body: { lessonContext },
    });
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInput(e.target.value);
  };

  return (
    <>
      <div
        className={cn(
          "fixed bottom-24 right-6 w-96 z-50 transition-all duration-300 transform",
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

              {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
              {messages.map((m: any) => (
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
                  An error occurred. Please try again.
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
          className="fixed bottom-6 right-6 size-14 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 z-50 bg-linear-to-tr from-primary to-violet-500 animate-in fade-in zoom-in"
        >
          <Bot className="size-8 text-white" />
        </Button>
      )}
    </>
  );
};
