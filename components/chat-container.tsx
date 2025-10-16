'use client';
import { useChat } from '@ai-sdk/react';
import { useEffect } from 'react';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { MessageList } from './message-list';
import { ChatForm } from './chat-form';
import { PromptInputMessage } from '@/components/ai-elements/prompt-input';
import { Toaster } from '@/components/ui/sonner';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

export function ChatContainer() {
  const { messages, sendMessage, status, stop, setMessages, error } = useChat();

  // Display errors
  useEffect(() => {
    if (error) {
      console.log(error)
      toast.error(error.message);
    }
  }, [error]);

  // Load messages from session storage on initial render
  useEffect(() => {
    const savedMessages = sessionStorage.getItem('chat-session');
    if (savedMessages) {
      setMessages(JSON.parse(savedMessages));
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Save messages to session storage on change
  useEffect(() => {
    if (messages.length > 0) {
      sessionStorage.setItem('chat-session', JSON.stringify(messages));
    } else {
      sessionStorage.removeItem('chat-session');
    }
  }, [messages]);

  const handleNewChat = () => {
    setMessages([]);
  };

  const handleSubmit = async (message: PromptInputMessage) => {
    const hasText = Boolean(message.text);
    const hasAttachments = Boolean(message.files?.length);

    if (!(hasText || hasAttachments)) {
      return;
    }

    sendMessage({
      text: message.text || 'Sent with attachments',
      files: message.files,
    });
  };

  const isGenerating = status === 'streaming' || status === 'submitted';

  return (
    <div className="flex flex-col h-screen  max-w-5xl mx-auto">
      <header className="flex items-center justify-between p-4">
        <h1 className="text-lg font-semibold">AI UI Designer</h1>
        <Button variant="outline" onClick={handleNewChat}>
          New Chat
        </Button>
      </header>
      <div className="flex-1 overflow-y-auto p-4">
        <MessageList messages={messages} isGenerating={isGenerating} />
      </div>
      <footer className="p-4 flex justify-center">
        <ChatForm
          handleSubmit={handleSubmit}
          isGenerating={isGenerating}
          stop={stop}
        />
      </footer>
      <Toaster />
    </div>
  );
}
