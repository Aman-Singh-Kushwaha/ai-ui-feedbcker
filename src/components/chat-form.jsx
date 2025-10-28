'use client';
import React, { useState } from 'react';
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
} from '@/components/ai-elements/prompt-input';
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@/components/ui/hover-card';
import { toast } from 'sonner';

export function ChatForm({ handleSubmit, isGenerating, stop }) {
  const [text, setText] = useState('');

  const maxFileSize = import.meta.env.VITE_MAX_FILE_SIZE_MB
    ? parseFloat(import.meta.env.VITE_MAX_FILE_SIZE_MB) * 1024 * 1024
    : 4.5 * 1024 * 1024; // 4.5MB default

  const handleError = (error) => {
    toast.error(error.message);
  };

  const handleFormSubmit = (message) => {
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
            <div className="w-24 h-auto relative group">
              <PromptInputAttachment data={attachment} />
            </div>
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