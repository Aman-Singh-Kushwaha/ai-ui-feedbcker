'use client';
import { useState } from 'react';
import {
  PromptInput,
  PromptInputBody,
  PromptInputAttachments,
  PromptInputAttachment,
  PromptInputFooter,
  PromptInputTools,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputActionMenu,
  PromptInputActionMenuTrigger,
  PromptInputActionMenuContent,
  PromptInputActionAddAttachments,
  PromptInputMessage
} from '@/components/ai-elements/prompt-input';
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@/components/ui/hover-card';
import { toast } from 'sonner';

interface ChatFormProps {
  handleSubmit: (message: PromptInputMessage) => void;
  isGenerating: boolean;
  stop: () => void;
}

export function ChatForm({ handleSubmit, isGenerating, stop }: ChatFormProps) {
  const [text, setText] = useState('');

  const maxFileSize = process.env.NEXT_PUBLIC_MAX_FILE_SIZE_MB
    ? parseFloat(process.env.NEXT_PUBLIC_MAX_FILE_SIZE_MB) * 1024 * 1024
    : 4.5 * 1024 * 1024; // 4.5MB default

  const handleError = (error: { code: string; message: string }) => {
    toast.error(error.message);
  };

  const handleFormSubmit = (message: PromptInputMessage) => {
    handleSubmit(message);
    setText('');
  };

  return (
    <PromptInput 
      onSubmit={handleFormSubmit} 
      className="max-w-4xl w-full bg-zinc-50 dark:bg-zinc-950 drop-shadow-2xl" 
      globalDrop 
      multiple
      maxFileSize={maxFileSize}
      onError={handleError}
      accept="image/*"
    >
      <PromptInputBody>
        <PromptInputAttachments>
          {(attachment) => (
            <HoverCard>
              <HoverCardTrigger asChild>
                <div className="w-24 h-auto relative group">
                  <PromptInputAttachment data={attachment} />
                </div>
              </HoverCardTrigger>
              <HoverCardContent>
                <p className="text-sm">{attachment.filename}</p>
              </HoverCardContent>
            </HoverCard>
          )}
        </PromptInputAttachments>
        <PromptInputTextarea
          onChange={(e) => setText(e.target.value)}
          value={text}
          placeholder="Provide context or ask a question..."
        />
      </PromptInputBody>
      <PromptInputFooter>
        <PromptInputTools>
          <PromptInputActionMenu>
            <PromptInputActionMenuTrigger />
            <PromptInputActionMenuContent>
              <PromptInputActionAddAttachments />
            </PromptInputActionMenuContent>
          </PromptInputActionMenu>
        </PromptInputTools>
        <PromptInputSubmit
          disabled={!text.trim() && !isGenerating}
          status={isGenerating ? 'streaming' : 'ready'}
          onClick={isGenerating ? stop : undefined}
          type={isGenerating ? 'button' : 'submit'}
        />
      </PromptInputFooter>
    </PromptInput>
  );
}