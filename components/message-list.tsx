import { UIMessage } from '@ai-sdk/react';
import {
  Conversation,
  ConversationContent,
  ConversationEmptyState,
  ConversationScrollButton,
} from '@/components/ai-elements/conversation';
import { Message, MessageContent } from '@/components/ai-elements/message';
import { Response } from '@/components/ai-elements/response';
import { Shimmer } from '@/components/ai-elements/shimmer';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { MessageSquare } from 'lucide-react';

interface MessageListProps {
  messages: UIMessage[];
  isGenerating: boolean;
}

export function MessageList({ messages, isGenerating }: MessageListProps) {
  return (
    <Conversation className="h-full">
      <ConversationContent>
        {messages.length === 0 ? (
          <ConversationEmptyState
            icon={<MessageSquare className="size-12" />}
            title="Start a conversation"
            description="Upload a screenshot of a UI to get feedback."
          />
        ) : (
          messages.map(m => (
            <Message from={m.role} key={m.id}>
              <Avatar>
                <AvatarFallback>{m.role === 'user' ? 'You' : 'AI'}</AvatarFallback>
              </Avatar>
              <MessageContent>
                {m.parts.map((part, index) => {
                  if (part.type === 'text') {
                    return <Response key={index}>{part.text}</Response>;
                  } else if (part.type === 'file') {
                    return <img key={index} src={part.url} alt={`attachment-${index}`} className="mt-2 rounded-lg max-h-80" />;
                  }
                  return null;
                })}
              </MessageContent>
            </Message>
          ))
        )}
        {isGenerating && messages[messages.length - 1]?.role === 'user' && (
          <Message from="assistant">
            <Avatar>
              <AvatarFallback>AI</AvatarFallback>
            </Avatar>
            <MessageContent>
              <Shimmer>Thinking...</Shimmer>
            </MessageContent>
          </Message>
        )}
      </ConversationContent>
      <ConversationScrollButton />
    </Conversation>
  );
}