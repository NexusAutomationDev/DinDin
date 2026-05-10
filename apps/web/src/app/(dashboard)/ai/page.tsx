"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { ChatMessage, ChatInput } from "@/components/features/ai";
import { PageHelp } from "@/components/shared/PageHelp";
import { getAiMessages, markAllRead, archiveAiMessages } from "@/app/actions/ai";
import { AiMessage } from "@dindin/shared";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { auth } from "@/services/api";

const AI_ENABLED = process.env.NEXT_PUBLIC_AI_ENABLED !== "false";

function AiComingSoon() {
  return (
    <div className="flex flex-col items-center justify-center h-[calc(100vh-140px)] text-center gap-4 px-6">
      <span className="text-6xl">🤖</span>
      <h1 className="text-2xl font-bold">DinDin AI</h1>
      <p className="text-lg font-medium text-muted-foreground">Em breve</p>
      <p className="text-sm text-muted-foreground max-w-sm">
        Estamos preparando seu consultor financeiro pessoal. Aguarde novidades!
      </p>
    </div>
  );
}

export default function AiPage() {
  if (!AI_ENABLED) return <AiComingSoon />;
  return <AiChat />;
}

function AiChat() {
  const [messages, setMessages] = useState<AiMessage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [isClearing, setIsClearing] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    const result = await getAiMessages();
    if (result.success && result.data) {
      setMessages(result.data.data);
    }
    setIsLoading(false);
  }, []);

  useEffect(() => {
    load();
    markAllRead();
  }, [load]);

  // Scroll para o final quando chegam novas mensagens
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isSending, isThinking]);

  async function handleClear() {
    if (isClearing || isSending) return;
    setIsClearing(true);
    await archiveAiMessages();
    setMessages([]);
    setIsClearing(false);
  }

  async function handleSend(content: string, file?: File) {
    if (isSending) return;
    setIsSending(true);
    setIsThinking(false);

    const displayContent = file
      ? content ? `${content}\n📎 ${file.name}` : `📎 ${file.name}`
      : content;

    const tempUserId = `temp_${Date.now()}`;
    const tempAssistantId = `temp_ai_${Date.now()}`;

    const tempUserMsg: AiMessage = {
      id: tempUserId,
      role: 'user',
      content: displayContent,
      isRead: true,
      createdAt: new Date(),
    };
    setMessages((prev) => [...prev, tempUserMsg]);

    const token = auth.getAccessToken();
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

    const fd = new FormData();
    fd.append('content', content || '');
    if (file) fd.append('file', file, file.name);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 120_000);

    let receivedDone = false;

    try {
      const response = await fetch(`${apiUrl}/ai/messages/stream`, {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: fd,
        signal: controller.signal,
      });

      if (!response.ok || !response.body) {
        const errText = await response.text().catch(() => '');
        throw new Error(`HTTP ${response.status}${errText ? `: ${errText.slice(0, 120)}` : ''}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let assistantContent = '';
      let buffer = '';
      let isFirstChunk = true;
      let isToolPhase = false;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() ?? '';

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          try {
            const event = JSON.parse(line.slice(6));

            if (event.type === 'thinking') {
              setIsThinking(true);
              setMessages((prev) => [
                ...prev,
                { id: tempAssistantId, role: 'assistant' as const, content: '', isRead: true, createdAt: new Date() },
              ]);
            } else if (event.type === 'tool') {
              isToolPhase = true;
              isFirstChunk = true;
              const toolLabel: Record<string, string> = {
                criar_transacao: '📝 Lançando transação...',
                deletar_transacao: '🗑️ Removendo transação...',
                criar_meta: '🎯 Criando meta...',
                criar_divida: '💳 Registrando dívida...',
                criar_investimento: '📈 Registrando investimento...',
                salvar_perfil: '💾 Salvando perfil...',
              };
              assistantContent = toolLabel[event.name] ?? `⚙️ Executando ${event.name}...`;
              setMessages((prev) =>
                prev.map((m) => (m.id === tempAssistantId ? { ...m, content: assistantContent } : m))
              );
            } else if (event.type === 'chunk') {
              if (isToolPhase && isFirstChunk) {
                assistantContent = event.content;
                isToolPhase = false;
              } else {
                assistantContent += event.content;
              }
              isFirstChunk = false;
              setMessages((prev) =>
                prev.map((m) => (m.id === tempAssistantId ? { ...m, content: assistantContent } : m))
              );
              setIsThinking(false);
            } else if (event.type === 'done') {
              receivedDone = true;
              setMessages((prev) => [
                ...prev.filter((m) =>
                  m.id !== tempUserId &&
                  m.id !== tempAssistantId &&
                  m.id !== event.userMessage?.id &&
                  m.id !== event.assistantMessage?.id
                ),
                event.userMessage,
                event.assistantMessage,
              ]);
              setIsThinking(false);
            } else if (event.type === 'error') {
              receivedDone = true;
              // Mantém a mensagem do usuário, substitui o placeholder por erro
              setMessages((prev) => [
                ...prev.filter((m) => m.id !== tempAssistantId),
                { id: `err_${Date.now()}`, role: 'assistant' as const, content: `❌ ${event.message ?? 'Erro ao processar. Tenta de novo!'}`, isRead: true, createdAt: new Date() },
              ]);
              setIsThinking(false);
            }
          } catch {}
        }
      }

      // Stream encerrou sem evento 'done' — limpa placeholder do assistente
      if (!receivedDone) {
        setMessages((prev) => prev.filter((m) => m.id !== tempAssistantId));
      }
    } catch (err) {
      const msg = err instanceof Error && err.name === 'AbortError'
        ? '❌ Tempo esgotado. A IA demorou demais — tenta de novo!'
        : err instanceof Error && err.message.startsWith('HTTP ')
        ? `❌ ${err.message}`
        : `❌ Erro de conexão. Tenta de novo!`;
      setMessages((prev) => [
        ...prev.filter((m) => m.id !== tempAssistantId),
        { id: `err_${Date.now()}`, role: 'assistant' as const, content: msg, isRead: true, createdAt: new Date() },
      ]);
    } finally {
      clearTimeout(timeoutId);
      setIsSending(false);
      setIsThinking(false);
    }
  }

  return (
    <div className="flex flex-col h-[calc(100vh-140px)]">
      {/* Header */}
      <div className="pb-4 border-b">
        <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-bold">DinDin AI 🤖</h1>
          <PageHelp
            title="DinDin AI"
            description="Chat com inteligência artificial que analisa seus dados financeiros e dá dicas personalizadas."
            tips={[
              "A IA conhece seus gastos, metas e dívidas — faça perguntas específicas",
              "Exemplo: 'Onde posso cortar gastos este mês?' ou 'Estou no caminho certo para minha aposentadoria?'",
            ]}
          />
        </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleClear}
            disabled={isClearing || isSending || messages.length === 0}
            className="text-muted-foreground gap-1.5"
          >
            <Trash2 className="h-4 w-4" />
            Nova conversa
          </Button>
        </div>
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
          messages
            .filter((msg, idx, arr) => arr.findIndex((m) => m.id === msg.id) === idx)
            .map((msg) => (
              <ChatMessage key={msg.id} message={msg} />
            ))
        )}

        {isThinking && (
          <div className="flex gap-2 mb-3">
            <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-sm flex-shrink-0 mt-1">
              🤖
            </div>
            <div className="bg-muted rounded-2xl rounded-tl-sm px-4 py-3">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <div className="flex gap-1">
                  <span className="w-1.5 h-1.5 bg-muted-foreground/50 rounded-full animate-bounce [animation-delay:0ms]" />
                  <span className="w-1.5 h-1.5 bg-muted-foreground/50 rounded-full animate-bounce [animation-delay:150ms]" />
                  <span className="w-1.5 h-1.5 bg-muted-foreground/50 rounded-full animate-bounce [animation-delay:300ms]" />
                </div>
                Analisando seus dados...
              </div>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="pt-3 border-t">
        <ChatInput onSend={(msg, file) => handleSend(msg, file)} disabled={isSending} />
      </div>
    </div>
  );
}
