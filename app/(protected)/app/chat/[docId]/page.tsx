"use client";

import { useParams } from "next/navigation";
import { useInfiniteQuery, useMutation } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import { useState, useRef, useEffect } from "react";
import { ThumbsUp, ThumbsDown } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export type Message = {
  id: string;
  role: "user" | "assistant";
  is_feedback_submitted?: boolean | null;
  content: string;
  created_at: string;
};

export default function ChatPage() {
  const { docId } = useParams<{ docId: string }>();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);
  const [isAsking, setIsAsking] = useState(false);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const pageSize = 20;
  const history = useInfiniteQuery<{
    messages: Message[];
    next_cursor?: string;
  }>({
    queryKey: ["chat-history", docId],
    queryFn: ({ pageParam }) =>
      apiFetch(
        `/documents/${docId}/messages?limit=${pageSize}${
          pageParam ? `&cursor=${encodeURIComponent(String(pageParam))}` : ""
        }`
      ),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (last) => last.next_cursor,
    staleTime: 30_000,
  });

  useEffect(() => {
    const msgs = history.data?.pages
      ?.flatMap((p) => p.messages)
      ?.sort(
        (a, b) =>
          new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
      );
    if (msgs) setMessages(msgs);
  }, [history.data]);

  const send = useMutation({
    mutationFn: async (question: string) => {
      // Optimistically add user message
      const userMessage: Message = {
        id: `${Date.now()}`,
        role: "user",
        content: question,
        created_at: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, userMessage]);
      setIsAsking(true);
      const res = await apiFetch<string>(
        `/ai/ask?query=${encodeURIComponent(question)}&collection_name=${docId}`
      );
      const assistantMessage: Message = {
        id: `${Date.now()}-ai`,
        role: "assistant",
        content: typeof res === "string" ? res : String(res),
        created_at: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, assistantMessage]);
      setIsAsking(false);
      return assistantMessage;
    },
    onError: (e: any) => toast.error(e.message || "Failed to send"),
  });

  const feedback = useMutation({
    mutationFn: ({
      messageId,
      value,
    }: {
      messageId: string;
      value: "up" | "down";
    }) =>
      apiFetch(`/ai/ask/feedback`, {
        method: "POST",
        body: JSON.stringify({
          is_positive_feedback: value === "up",
          chat_id: messageId.includes("ai")
            ? messageId.split("-")[0]
            : messageId,
        }),
      }),
    onSuccess: (_, vars) => {
      setMessages((prev) =>
        prev.map((prev) =>
          prev.id === vars.messageId
            ? { ...prev, is_feedback_submitted: true }
            : prev
        )
      );
      toast.success("Thanks! We have got your feedback.");
    },
    onError: (e: any) => toast.error(e.message || "Feedback failed"),
  });

  return (
    <div className="flex flex-col h-full justify-between overflow-y-auto">
      <div className="overflow-auto p-4 space-y-4">
        {history.isLoading && (
          <div
            className="text-center text-sm text-muted-foreground"
            role="status"
          >
            <div className="animate-pulse">Fetching history, please wait…</div>
          </div>
        )}
        {history.hasNextPage && (
          <div className="flex justify-center">
            <Button
              size="sm"
              variant="ghost"
              disabled={history.isFetchingNextPage}
              onClick={() => history.fetchNextPage()}
            >
              {history.isFetchingNextPage
                ? "Loading previous…"
                : "Load previous"}
            </Button>
          </div>
        )}
        {!history.isLoading && messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-64 text-center p-8">
            <div className="bg-primary/10 p-4 rounded-full mb-4">
              <svg 
                xmlns="http://www.w3.org/2000/svg" 
                width="32" 
                height="32" 
                viewBox="0 0 24 24" 
                fill="none" 
                stroke="currentColor" 
                strokeWidth="2" 
                strokeLinecap="round" 
                strokeLinejoin="round"
                className="text-primary"
              >
                <path d="M12 8V4H8" />
                <rect width="16" height="12" x="4" y="8" rx="2" />
                <path d="M2 14h2" />
                <path d="M20 14h2" />
                <path d="M15 13v2" />
                <path d="M9 13v2" />
              </svg>
            </div>
            <h3 className="text-lg font-medium mb-2">No messages yet</h3>
            <p className="text-muted-foreground text-sm max-w-md">
              Start a conversation by typing a message below. Ask questions about your document or request information.
            </p>
          </div>
        )}
        {messages?.map((m) => (
          <div
            key={m.id}
            className={`max-w-3xl ${
              m.role === "user" ? "ml-auto flex justify-end" : "mr-auto"
            }`}
          >
            <div
              className={`rounded-lg border px-4 py-2 ${
                m.role === "user"
                  ? "bg-primary text-primary-foreground w-fit "
                  : "bg-white/5"
              }`}
            >
              <p className="whitespace-pre-wrap">{m.content}</p>
            </div>
            {m.role === "assistant" && !m.is_feedback_submitted && (
              <div className="flex gap-2 mt-1">
                <Button
                  aria-label="Thumbs up"
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() =>
                    feedback.mutate({ messageId: m.id, value: "up" })
                  }
                >
                  <ThumbsUp size={16} />
                </Button>
                <Button
                  aria-label="Thumbs down"
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() =>
                    feedback.mutate({ messageId: m.id, value: "down" })
                  }
                >
                  <ThumbsDown size={16} />
                </Button>
              </div>
            )}
          </div>
        ))}
        {isAsking && (
          <div className="max-w-3xl mr-auto">
            <div className="rounded-lg border px-4 py-2 bg-white/5">
              <span className="inline-flex gap-1 items-center">
                <span className="h-2 w-2 rounded-full bg-current animate-bounce [animation-delay:-.2s]"></span>
                <span className="h-2 w-2 rounded-full bg-current animate-bounce [animation-delay:-.1s]"></span>
                <span className="h-2 w-2 rounded-full bg-current animate-bounce"></span>
              </span>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!input.trim()) return;
          send.mutate(input.trim());
          setInput("");
        }}
        className="p-4 border-t bg-background"
      >
        <div className="max-w-3xl mx-auto flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a question about this document..."
            className="flex-1 rounded-md border px-3 py-2 bg-transparent"
            aria-label="Message"
          />
          <Button disabled={send.isPending}>
            {send.isPending ? "Sending..." : "Send"}
          </Button>
        </div>
      </form>
    </div>
  );
}
