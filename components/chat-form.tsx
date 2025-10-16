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

interface ChatFormProps {
  handleSubmit: (message: PromptInputMessage) => void;
  isGenerating: boolean;
  stop: () => void;
}

export function ChatForm({ handleSubmit, isGenerating, stop }: ChatFormProps) {
  const [text, setText] = useState('');

  const handleFormSubmit = (message: PromptInputMessage) => {
    handleSubmit(message);
    setText('');
  };

  return (
    <PromptInput onSubmit={handleFormSubmit} className="w-full" globalDrop multiple>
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