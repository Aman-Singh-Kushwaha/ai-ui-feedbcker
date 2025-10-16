import { ChatContainer } from '@/components/chat-container';
import { Toaster } from '@/components/ui/sonner';

export default function Page() {
  return (
    <main>
      <ChatContainer />
      <Toaster/>
    </main>
  );
}
