import React, { useState } from 'react';

import { ChatContainer } from '@/components/chat-container';
import { Toaster } from '@/components/ui/sonner';

const App = () => {

  return (
    <div className="antialiased bg-zinc-100 dark:bg-zinc-800">
      <main>
        <ChatContainer />
        <Toaster />
      </main>
    </div>
  );
};

export default App;