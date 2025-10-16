import { ChatContainer } from '@/components/chat-container';
import { Toaster } from '@/components/ui/sonner';

export default function Page() {
  return (
    <main className="flex justify-center items-center h-screen">
      <ChatContainer />
      <Toaster/>
    </main>
  );
}
