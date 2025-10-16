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
    <Card className="w-full max-w-2xl h-[90vh] flex flex-col">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>AI UI Designer</CardTitle>
        <Button variant="outline" onClick={handleNewChat}>
          New Chat
        </Button>
      </CardHeader>
      <CardContent className="flex-1 overflow-hidden">
        <MessageList messages={messages} isGenerating={isGenerating} />
      </CardContent>
      <CardFooter>
        <ChatForm
          handleSubmit={handleSubmit}
          isGenerating={isGenerating}
          stop={stop}
        />
      </CardFooter>
      <Toaster />
    </Card>
  );
}
