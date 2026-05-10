import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  Text,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
} from 'react-native';
import Markdown from 'react-native-markdown-display';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../lib/hooks/useTheme';
import { getAiMessages, markAllRead, archiveAiMessages, type AiFile } from '../../lib/api/ai';
import type { AiMessage } from '@dindin/shared';

const QUICK_PROMPTS = [
  'Analise meus gastos',
  'Como sair das dívidas?',
  'Onde investir R$500?',
];

const AI_ENABLED = process.env.EXPO_PUBLIC_AI_ENABLED !== 'false';

function AiComingSoon() {
  return (
    <SafeAreaView style={[styles.container, { backgroundColor: '#FFFFFF' }]} edges={['top']}>
      <View style={styles.center}>
        <Text style={styles.emptyEmoji}>🤖</Text>
        <Text style={[styles.emptyTitle, { fontSize: 22, marginBottom: 8 }]}>DinDin AI</Text>
        <Text style={[styles.emptyTitle, { color: '#6B7280', marginBottom: 8 }]}>Em breve</Text>
        <Text style={styles.emptySubtitle}>
          Estamos preparando seu consultor financeiro pessoal. Aguarde novidades!
        </Text>
      </View>
    </SafeAreaView>
  );
}

function MessageBubble({ message }: { message: AiMessage }) {
  const isUser = message.role === 'user';
  const time = new Date(message.createdAt).toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <View style={[styles.messageRow, isUser ? styles.messageRowUser : styles.messageRowAi]}>
      {!isUser && (
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>🤖</Text>
        </View>
      )}
      <View style={{ maxWidth: '80%', alignItems: isUser ? 'flex-end' : 'flex-start' }}>
        <View style={[styles.bubble, isUser ? styles.bubbleUser : styles.bubbleAi]}>
          {isUser ? (
            <Text style={[styles.bubbleText, styles.bubbleTextUser]}>{message.content}</Text>
          ) : (
            <Markdown style={markdownStyles}>{message.content}</Markdown>
          )}
        </View>
        <Text style={styles.time}>{time}</Text>
      </View>
    </View>
  );
}

export default function AiScreen() {
  if (!AI_ENABLED) return <AiComingSoon />;
  return <AiChat />;
}

function AiChat() {
  const { colors } = useTheme();
  const [messages, setMessages] = useState<AiMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [isClearing, setIsClearing] = useState(false);
  const [attachedFile, setAttachedFile] = useState<AiFile | null>(null);
  const flatListRef = useRef<FlatList>(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await getAiMessages();
      setMessages(data.data);
    } catch (error) {
      console.warn('Failed to load AI messages:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    markAllRead().catch(() => {});
  }, [load]);

  async function handleClear() {
    if (isClearing || isSending) return;
    setIsClearing(true);
    try { await archiveAiMessages(); } catch { /* ignore */ }
    setMessages([]);
    setIsClearing(false);
  }


  async function pickImage() {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') { Alert.alert('Permissão necessária', 'Permita o acesso à galeria nas configurações.'); return; }
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.8 });
    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];
      setAttachedFile({ uri: asset.uri, name: asset.fileName ?? 'imagem.jpg', mimeType: asset.mimeType ?? 'image/jpeg' });
    }
  }

  async function pickDocument() {
    const result = await DocumentPicker.getDocumentAsync({ type: ['application/pdf', 'text/plain', 'text/csv'] });
    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];
      setAttachedFile({ uri: asset.uri, name: asset.name, mimeType: asset.mimeType ?? 'application/octet-stream' });
    }
  }

  function showAttachOptions() {
    Alert.alert('Anexar', 'Escolha o tipo de arquivo', [
      { text: 'Cancelar', style: 'cancel' },
      { text: '🖼️ Imagem da galeria', onPress: pickImage },
      { text: '📄 Documento (PDF/TXT)', onPress: pickDocument },
    ]);
  }

  async function handleSend(text?: string) {
    const content = (text ?? input).trim();
    if (!content && !attachedFile || isSending) return;

    setInput('');
    const fileToSend = attachedFile;
    setAttachedFile(null);
    setIsSending(true);

    const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3001';

    // Get token from AsyncStorage
    let token: string | null = null;
    try {
      const AsyncStorage = require('@react-native-async-storage/async-storage').default;
      token = await AsyncStorage.getItem('@dindin:access_token');
    } catch { /* ignore */ }

    const fd = new FormData();
    if (content) fd.append('content', content);
    if (fileToSend) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      fd.append('file', { uri: fileToSend.uri, name: fileToSend.name, type: fileToSend.mimeType } as any);
    }

    const tempAssistantId = `temp_ai_${Date.now()}`;

    try {
      const response = await fetch(`${API_URL}/api/ai/messages/stream`, {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: fd,
      });

      if (!response.ok || !response.body) throw new Error('Stream failed');

      // Add assistant placeholder
      setMessages((prev) => [
        ...prev,
        { id: tempAssistantId, role: 'assistant' as const, content: '...', isRead: true, createdAt: new Date() },
      ]);

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let assistantContent = '';
      let buffer = '';
      let isToolPhase = false;
      let isFirstChunk = true;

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
            if (event.type === 'tool') {
              isToolPhase = true;
              isFirstChunk = true;
              const labels: Record<string, string> = {
                criar_transacao: '📝 Lançando...', criar_meta: '🎯 Criando meta...',
                salvar_perfil: '💾 Salvando...', criar_divida: '💳 Registrando...',
              };
              assistantContent = labels[event.name] ?? '⚙️ Processando...';
              setMessages((prev) => prev.map((m) => m.id === tempAssistantId ? { ...m, content: assistantContent } : m));
            } else if (event.type === 'chunk') {
              if (isToolPhase && isFirstChunk) {
                assistantContent = event.content;
                isToolPhase = false;
              } else {
                assistantContent += event.content;
              }
              isFirstChunk = false;
              setMessages((prev) => prev.map((m) => m.id === tempAssistantId ? { ...m, content: assistantContent } : m));
            } else if (event.type === 'done') {
              setMessages((prev) => [
                ...prev.filter((m) => m.id !== tempAssistantId),
                event.userMessage,
                event.assistantMessage,
              ]);
            } else if (event.type === 'error') {
              setMessages((prev) => prev.filter((m) => m.id !== tempAssistantId));
            }
          } catch { /* ignore malformed SSE line */ }
        }
      }
    } catch {
      setMessages((prev) => [
        ...prev.filter((m) => m.id !== tempAssistantId),
        { id: `err_${Date.now()}`, role: 'assistant' as const, content: '❌ Erro de conexão. Tenta de novo!', isRead: true, createdAt: new Date() },
      ]);
    } finally {
      setIsSending(false);
      setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
    }
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={90}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={styles.title}>DinDin AI 🤖</Text>
            {messages.length > 0 && (
              <TouchableOpacity onPress={handleClear} disabled={isClearing || isSending} style={styles.clearBtn}>
                <Text style={styles.clearBtnText}>🗑️ Nova conversa</Text>
              </TouchableOpacity>
            )}
          </View>
          <Text style={styles.subtitle}>Seu consultor financeiro</Text>
        </View>

        {/* Messages */}
        {isLoading ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color="#3B82F6" />
          </View>
        ) : (
          <FlatList
            ref={flatListRef}
            data={messages}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => <MessageBubble message={item} />}
            contentContainerStyle={styles.listContent}
            onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
            ListEmptyComponent={
              <View style={styles.center}>
                <Text style={styles.emptyEmoji}>🤖</Text>
                <Text style={styles.emptyTitle}>Olá! Sou o DinDin AI</Text>
                <Text style={styles.emptySubtitle}>
                  Pergunte sobre seus gastos, dívidas ou investimentos!
                </Text>
              </View>
            }
          />
        )}

        {isSending && (
          <View style={styles.typingRow}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>🤖</Text>
            </View>
            <View style={styles.typingBubble}>
              <ActivityIndicator size="small" color="#6B7280" />
            </View>
          </View>
        )}

        {/* Quick prompts */}
        <View style={styles.quickRow}>
          {QUICK_PROMPTS.map((p) => (
            <TouchableOpacity
              key={p}
              style={styles.quickBtn}
              onPress={() => handleSend(p)}
              disabled={isSending}
            >
              <Text style={styles.quickText}>{p}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Preview arquivo anexado */}
        {attachedFile && (
          <View style={styles.attachPreview}>
            <Text style={styles.attachName} numberOfLines={1}>📎 {attachedFile.name}</Text>
            <TouchableOpacity onPress={() => setAttachedFile(null)}>
              <Text style={styles.attachRemove}>✕</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Input */}
        <View style={styles.inputRow}>
          <TouchableOpacity style={styles.attachBtn} onPress={showAttachOptions} disabled={isSending}>
            <Text style={styles.attachBtnText}>📎</Text>
          </TouchableOpacity>
          <TextInput
            style={styles.input}
            value={input}
            onChangeText={setInput}
            placeholder={attachedFile ? 'Mensagem (opcional)...' : 'Pergunte qualquer coisa...'}
            placeholderTextColor="#9CA3AF"
            multiline
            maxLength={4000}
          />
          <TouchableOpacity
            style={[styles.sendBtn, (!input.trim() && !attachedFile || isSending) && styles.sendBtnDisabled]}
            onPress={() => handleSend()}
            disabled={(!input.trim() && !attachedFile) || isSending}
          >
            <Text style={styles.sendBtnText}>→</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const markdownStyles = {
  body: { color: '#111827', fontSize: 14, lineHeight: 20 },
  paragraph: { marginBottom: 6, marginTop: 0 },
  bullet_list: { marginBottom: 6 },
  ordered_list: { marginBottom: 6 },
  list_item: { marginBottom: 2 },
  strong: { fontWeight: '700' as const },
  table: { borderWidth: 1, borderColor: '#E5E7EB', marginBottom: 6 },
  th: { backgroundColor: '#F3F4F6', padding: 6, fontWeight: '700' as const, fontSize: 12 },
  td: { padding: 6, fontSize: 12, borderTopWidth: 1, borderColor: '#E5E7EB' },
  code_inline: { backgroundColor: '#F3F4F6', borderRadius: 3, paddingHorizontal: 4, fontSize: 12, fontFamily: 'monospace' },
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  title: { fontSize: 22, fontWeight: 'bold', color: '#111827' },
  subtitle: { fontSize: 13, color: '#6B7280' },
  listContent: { padding: 16, paddingBottom: 8, flexGrow: 1, justifyContent: 'flex-end' },
  messageRow: { flexDirection: 'row', marginBottom: 12, alignItems: 'flex-end', gap: 8 },
  messageRowUser: { justifyContent: 'flex-end' },
  messageRowAi: { justifyContent: 'flex-start' },
  avatar: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 16 },
  bubble: { borderRadius: 18, paddingHorizontal: 14, paddingVertical: 10, maxWidth: '100%' },
  bubbleUser: { backgroundColor: '#3B82F6', borderBottomRightRadius: 4 },
  bubbleAi: { backgroundColor: '#F3F4F6', borderBottomLeftRadius: 4 },
  bubbleText: { fontSize: 14, lineHeight: 20 },
  bubbleTextUser: { color: '#FFFFFF' },
  bubbleTextAi: { color: '#111827' },
  time: { fontSize: 10, color: '#9CA3AF', marginTop: 3, paddingHorizontal: 4 },
  typingRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, paddingBottom: 4 },
  typingBubble: { backgroundColor: '#F3F4F6', borderRadius: 16, paddingHorizontal: 16, paddingVertical: 12 },
  quickRow: { flexDirection: 'row', paddingHorizontal: 12, gap: 8, paddingVertical: 8, flexWrap: 'wrap' },
  quickBtn: { backgroundColor: '#F9FAFB', borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6 },
  quickText: { fontSize: 12, color: '#374151' },
  attachPreview: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 12, marginBottom: 4, backgroundColor: '#F3F4F6', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6 },
  attachName: { flex: 1, fontSize: 12, color: '#6B7280' },
  attachRemove: { fontSize: 14, color: '#9CA3AF', paddingLeft: 8 },
  attachBtn: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  attachBtnText: { fontSize: 18 },
  inputRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, paddingHorizontal: 12, paddingBottom: 12, paddingTop: 4, borderTopWidth: 1, borderTopColor: '#F3F4F6' },
  input: { flex: 1, borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 10, fontSize: 14, color: '#111827', backgroundColor: '#F9FAFB', maxHeight: 100 },
  sendBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#3B82F6', alignItems: 'center', justifyContent: 'center' },
  sendBtnDisabled: { backgroundColor: '#D1D5DB' },
  sendBtnText: { color: '#FFFFFF', fontSize: 20, fontWeight: 'bold' },
  clearBtn: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, backgroundColor: '#FEE2E2' },
  clearBtnText: { fontSize: 12, color: '#DC2626' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  emptyEmoji: { fontSize: 48, marginBottom: 12 },
  emptyTitle: { fontSize: 16, fontWeight: '600', color: '#111827', marginBottom: 6 },
  emptySubtitle: { fontSize: 13, color: '#6B7280', textAlign: 'center', maxWidth: 240 },
});
