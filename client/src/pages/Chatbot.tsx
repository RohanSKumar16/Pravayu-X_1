import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { MessageCircle } from "lucide-react";

interface ChatMessage {
  role: "user" | "assistant";
  message: string;
  timestamp: string;
}

interface ChatbotResponse {
  success: boolean;
  response: string;
  powered_by: string;
  timestamp: string;
  suggestions?: string[];
}

const fetchHistory = async (): Promise<ChatMessage[]> => {
  const response = await fetch("/api/chatbot/history");
  if (!response.ok) {
    return [];
  }
  const data = await response.json();
  return data.history ?? [];
};

const sendChatMessage = async (message: string): Promise<ChatbotResponse> => {
  const response = await fetch("/api/chatbot/message", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message }),
  });
  if (!response.ok) {
    throw new Error("Failed to send message");
  }
  return response.json();
};

export default function ChatbotPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isSending, setIsSending] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    fetchHistory()
      .then((history) => setMessages(history))
      .finally(() => setLoadingHistory(false));
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;
    const userMessage: ChatMessage = {
      role: "user",
      message: input.trim(),
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsSending(true);

    try {
      const response = await sendChatMessage(userMessage.message);
      const assistantMessage: ChatMessage = {
        role: "assistant",
        message: response.response,
        timestamp: response.timestamp,
      };
      setMessages((prev) => [...prev, assistantMessage]);
      setSuggestions(response.suggestions ?? []);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", message: "Sorry, something went wrong.", timestamp: new Date().toISOString() },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold mb-2" data-testid="text-chatbot-title">
              PraVayu-X AI Assistant
            </h1>
            <p className="text-muted-foreground">
              Ask anything about AQI, health guidance, or how to use each module. Gemini powers full responses when available.
            </p>
          </div>
          <MessageCircle className="h-10 w-10 text-primary" />
        </div>

        <Card className="h-[540px] flex flex-col">
          <CardHeader>
            <CardTitle>Conversation</CardTitle>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col gap-4">
            <div className="flex-1 rounded-md border p-4 overflow-y-auto" ref={scrollRef}>
              {loadingHistory ? (
                <div className="space-y-4">
                  <Skeleton className="h-14" />
                  <Skeleton className="h-14" />
                </div>
              ) : (
                <div className="space-y-4">
                  {messages.map((msg, index) => (
                    <div
                      key={`${msg.timestamp}-${index}`}
                      className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`max-w-[80%] rounded-lg px-4 py-2 shadow-sm ${
                          msg.role === "user"
                            ? "bg-primary text-primary-foreground"
                            : "bg-muted text-foreground"
                        }`}
                      >
                        <p className="text-sm whitespace-pre-line">{msg.message}</p>
                        <p className="text-[10px] opacity-70 mt-1 text-right">
                          {new Date(msg.timestamp).toLocaleTimeString()}
                        </p>
                      </div>
                    </div>
                  ))}
                  {isSending && <p className="text-xs text-muted-foreground">Assistant is typing…</p>}
                </div>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Input
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder="Ask about AQI, downscaling, health tips..."
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    handleSend();
                  }
                }}
              />
              <Button onClick={handleSend} disabled={isSending || !input.trim()}>
                Send
              </Button>
            </div>
          </CardContent>
        </Card>

        {suggestions.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Suggested Prompts</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              {suggestions.map((suggestion) => (
                <Button
                  key={suggestion}
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setInput(suggestion);
                    setTimeout(() => handleSend(), 100);
                  }}
                >
                  {suggestion}
                </Button>
              ))}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}