'use client';
import { useChat } from '@ai-sdk/react';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { MessageList } from './message-list';
import { ChatForm } from './chat-form';
import { PromptInputMessage } from '@/components/ai-elements/prompt-input';

export function ChatContainer() {
  const { messages, sendMessage, status, stop } = useChat();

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
      <CardHeader>
        <CardTitle>AI UI Designer</CardTitle>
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
    </Card>
  );
}
