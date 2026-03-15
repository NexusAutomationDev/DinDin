"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { ChatMessage, ChatInput } from "@/components/features/ai";
import { getAiMessages, sendAiMessage, markAllRead } from "@/app/actions/ai";
import { AiMessage } from "@dindin/shared";

export default function AiPage() {
  const [messages, setMessages] = useState<AiMessage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const load = useCallback(async (silent = false) => {
    if (!silent) setIsLoading(true);
    const result = await getAiMessages();
    if (result.success && result.data) {
      setMessages(result.data.data);
    }
    if (!silent) setIsLoading(false);
  }, []);

  useEffect(() => {
    load();
    markAllRead();
  }, [load]);

  // Scroll para o final quando chegam novas mensagens
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Polling de 5s para novas mensagens da IA
  useEffect(() => {
    const interval = setInterval(() => {
      load(true);
    }, 5000);
    return () => clearInterval(interval);
  }, [load]);

  async function handleSend(content: string) {
    setIsSending(true);

    // Adiciona mensagem do usuário otimisticamente
    const tempMessage: AiMessage = {
      id: `temp_${Date.now()}`,
      role: "user",
      content,
      isRead: true,
      createdAt: new Date(),
    };
    setMessages((prev) => [...prev, tempMessage]);

    await sendAiMessage(content);

    // Aguarda um pouco e recarrega para pegar a resposta da IA
    setTimeout(() => load(true), 1000);
    setIsSending(false);
  }

  return (
    <div className="flex flex-col h-[calc(100vh-140px)]">
      {/* Header */}
      <div className="pb-4 border-b">
        <h1 className="text-2xl font-bold">DinDin AI 🤖</h1>
        <p className="text-sm text-muted-foreground">
          Seu consultor financeiro pessoal
        </p>
      </div>

      {/* Chat messages */}
      <div className="flex-1 overflow-y-auto py-4 space-y-1">
        {isLoading ? (
          <div className="flex items-center justify-center h-full text-muted-foreground">
            <p className="text-sm">Carregando conversa...</p>
          </div>
        ) : messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-muted-foreground gap-3">
            <span className="text-5xl">🤖</span>
            <p className="font-medium">Olá! Sou o DinDin AI</p>
            <p className="text-sm text-center max-w-xs">
              Posso analisar seus gastos, ajudar com dívidas e recomendar investimentos. Me pergunte qualquer coisa!
            </p>
          </div>
        ) : (
          messages.map((msg) => (
            <ChatMessage key={msg.id} message={msg} />
          ))
        )}

        {isSending && (
          <div className="flex gap-2 mb-3">
            <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-sm flex-shrink-0 mt-1">
              🤖
            </div>
            <div className="bg-muted rounded-2xl rounded-tl-sm px-4 py-3">
              <div className="flex gap-1">
                <span className="w-2 h-2 bg-muted-foreground/50 rounded-full animate-bounce [animation-delay:0ms]" />
                <span className="w-2 h-2 bg-muted-foreground/50 rounded-full animate-bounce [animation-delay:150ms]" />
                <span className="w-2 h-2 bg-muted-foreground/50 rounded-full animate-bounce [animation-delay:300ms]" />
              </div>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="pt-3 border-t">
        <ChatInput onSend={handleSend} disabled={isSending} />
      </div>
    </div>
  );
}
