# AI UI Design Critique Chatbot - Implementation Plan

## Product Overview
Chatbot for developers to upload UI screenshots and receive designer-quality AI honest feedback and critique using Gemini 2.5 Pro, built with Next.js and Vercel AI SDK v5.

---

## Tech Stack

```
Framework:     Next.js 15+ (App Router)
UI Library:    shadcn/ui + Tailwind CSS
AI SDK:        ai@latest (v5.x) + @ai-sdk/react + @ai-sdk/google
State:         Built into useChat hook
Image Handling: Data URLs (base64) via file parts
Session:       sessionStorage for persistence
```

---

## Architecture Overview

```
## 1. Client Layer (`page.tsx`)
- Uses **`useChat`** hook from `@ai-sdk/react`
- Sends messages (including files) using **`sendMessage`**
- Maintains **manual input state** for chat interactions
- Handles **file-to-data URL conversion** before sending

### Communication to API Layer
Sends a **POST request** to the backend using **`DefaultChatTransport`**.

---

## 2. API Layer (`/api/chat/route.ts`)
- Uses **`streamText`** for streaming model responses
- Converts incoming chat data with **`convertToModelMessages`**
- Formats responses with **`toUIMessageStreamResponse`**

### Model Provider
Communicates with the **Google Provider**.

---

## 3. Model Layer
- Uses **Gemini 2.5 Pro API** as the underlying AI model.

```

---

## Core Implementation Components

### 1. Dependencies

```bash
npm install ai @ai-sdk/react @ai-sdk/google
npm install -D tailwindcss
npx shadcn@latest init
```

**shadcn Components to Add:**
- Button, Input, Card, ScrollArea
- Avatar, Badge, Alert, Skeleton

### 2. Environment Variables

```env
GEMINI_API_KEY=your_api_key
```

---

## File Structure

```
app/
├── page.tsx                      # Main chat UI
├── api/
│   └── chat/
│       └── route.ts             # API endpoint (~20 lines)
├── components/
│   ├── chat-container.tsx       # Main container
│   ├── message-list.tsx         # Messages display
│   ├── message-item.tsx         # Single message
│   ├── image-upload.tsx         # File input + preview
│   └── ui/                      # shadcn components
└── lib/
    ├── utils.ts                 # shadcn utils
    └── image-utils.ts           # File conversion helpers
```

---

## Implementation Guide

### Phase 1: API Route Setup

**File:** `app/api/chat/route.ts`

**Key Functions:**
- `streamText()` from `ai` package
- `google()` provider from `@ai-sdk/google`
- `convertToModelMessages()` to format messages
- `toUIMessageStreamResponse()` to return stream

**Structure:**
```typescript
import { streamText } from 'ai';
import { google } from '@ai-sdk/google';
import { convertToModelMessages } from 'ai';

export async function POST(req: Request) {
  const { messages } = await req.json();
  
  const result = streamText({
    model: google('gemini-2.5-pro'),
    system: 'YOUR_DESIGNER_PROMPT',
    messages: convertToModelMessages(messages),
  });
  
  return result.toUIMessageStreamResponse();
}
```

**System Prompt:**
Create detailed designer persona focusing on:
- Visual hierarchy, accessibility, UX patterns
- Specific, actionable feedback
- Reference design principles
- Highlight strengths and improvements

---

### Phase 2: Client Component

**File:** `app/page.tsx`

**AI SDK v5 Hooks:**
- `useChat` from `@ai-sdk/react`
- `sendMessage` function (replaces old `append`)
- `DefaultChatTransport` for API configuration

**Key Changes in v5:**
- No built-in input state management - manual `useState` required
- `experimental_attachments` renamed to `files` parameter
- File parts use `.url` instead of `.data` and use `mediaType` instead of `mimeType`
- `append` replaced with `sendMessage`

**Structure:**
```typescript
'use client';
import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport } from 'ai';
import { useState } from 'react';

export default function Chat() {
  const [input, setInput] = useState('');
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  
  const { messages, sendMessage, status } = useChat({
    transport: new DefaultChatTransport({ api: '/api/chat' })
  });
  
  // Handle form submission with files
  // Convert files to data URLs
  // Call sendMessage with text and files
}
```

---

### Phase 3: Image Upload Implementation

**Multi-Image Support:**
In AI SDK v5, files are sent via the `files` parameter in `sendMessage`

**File Format for v5:**
```typescript
interface FileUIPart {
  type: 'file';
  mediaType: string;  // e.g., 'image/png'
  url: string;        // data URL
  filename?: string;
}
```

**Image Processing Flow:**
1. User selects multiple images via `<input type="file" multiple>`
2. Convert each `File` to data URL using `FileReader`
3. Create `FileUIPart` objects
4. Pass to `sendMessage` as `files` array

**Conversion Helper:**
```typescript
async function fileToDataURL(file: File): Promise<FileUIPart> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      resolve({
        type: 'file',
        mediaType: file.type,
        url: e.target?.result as string,
        filename: file.name
      });
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
```

**Sending Message with Files:**
```typescript
const handleSubmit = async (e: FormEvent) => {
  e.preventDefault();
  
  // Convert files to FileUIPart format
  const fileParts = await Promise.all(
    selectedFiles.map(fileToDataURL)
  );
  
  sendMessage(
    {
      text: input,
      files: fileParts.length > 0 ? fileParts : undefined
    }
  );
  
  setInput('');
  setSelectedFiles([]);
};
```

---

### Phase 4: Message Display

**Message Parts Structure:**
Messages contain a `parts` array with different part types

**Rendering Messages:**
```typescript
{messages.map(message => (
  <div key={message.id}>
    <strong>{message.role === 'user' ? 'You' : 'Designer AI'}</strong>
    {message.parts.map((part, i) => {
      switch (part.type) {
        case 'text':
          return <p key={i}>{part.text}</p>;
        case 'file':
          return <img key={i} src={part.url} alt={part.filename} />;
        default:
          return null;
      }
    })}
  </div>
))}
```

**Image Preview in User Messages:**
- Display thumbnail grid below message text
- Show filename and size
- Allow removal before sending

---

### Phase 5: Session Persistence

**Approach:**
Use `messages` prop in `useChat` to initialize with saved messages

**Implementation:**
```typescript
// Load from sessionStorage on mount
const [initialMessages, setInitialMessages] = useState<UIMessage[]>([]);

useEffect(() => {
  const saved = sessionStorage.getItem('chat-messages');
  if (saved) {
    setInitialMessages(JSON.parse(saved));
  }
}, []);

const { messages, sendMessage } = useChat({
  messages: initialMessages,  // Initialize with saved
  transport: new DefaultChatTransport({ api: '/api/chat' })
});

// Save to sessionStorage on change
useEffect(() => {
  if (messages.length > 0) {
    sessionStorage.setItem('chat-messages', JSON.stringify(messages));
  }
}, [messages]);
```

**Storage Considerations:**
- SessionStorage limit: ~5MB
- Store full `UIMessage` format (includes parts)
- Clear on session end (tab close)
- Large images increase payload - consider compression

---

## Key Features & Patterns

### 1. Loading States

`status` from `useChat` provides loading state

```typescript
const { status } = useChat();

// status values: 'idle' | 'loading' | 'streaming' | 'error'

<Button disabled={status === 'loading'}>
  {status === 'loading' ? 'Analyzing...' : 'Send'}
</Button>
```

### 2. Error Handling

**Client-side:**
```typescript
const { error } = useChat();

{error && (
  <Alert variant="destructive">
    <AlertDescription>{error.message}</AlertDescription>
  </Alert>
)}
```

**Server-side:**
Use `onError` callback in `streamText` to process errors

```typescript
streamText({
  // ...
  onError: (error) => {
    console.error('Stream error:', error);
    return 'Failed to process images. Please try again.';
  }
});
```

### 3. File Validation

**Client-side Validation:**
- Max file size: 4-5MB per image
- Accepted types: `image/png, image/jpeg, image/webp`
- Max files: 10 per message
- Total payload check before submit

```typescript
const validateFiles = (files: File[]) => {
  const MAX_SIZE = 5 * 1024 * 1024; // 5MB
  const MAX_COUNT = 10;
  
  if (files.length > MAX_COUNT) {
    return `Maximum ${MAX_COUNT} images allowed`;
  }
  
  for (const file of files) {
    if (file.size > MAX_SIZE) {
      return `${file.name} exceeds 5MB limit`;
    }
    if (!file.type.startsWith('image/')) {
      return `${file.name} is not an image`;
    }
  }
  
  return null;
};
```

---

## Advanced Configuration

### 1. Custom Transport Options

Configure `DefaultChatTransport` with custom options

```typescript
const { sendMessage } = useChat({
  transport: new DefaultChatTransport({
    api: '/api/chat',
    headers: {
      'x-custom-header': 'value'
    },
    body: {
      // Additional data sent with every request
      projectId: 'your-project'
    }
  })
});
```

### 2. Optimize Message Sending

Only send current message instead of full history

```typescript
transport: new DefaultChatTransport({
  api: '/api/chat',
  prepareSendMessagesRequest({ messages, id }) {
    // Only send last message to reduce payload
    return {
      body: {
        message: messages[messages.length - 1],
        id
      }
    };
  }
})
```

**Note:** This requires server-side message history management (e.g., Redis, database)

### 3. Token Usage Tracking

Access usage information via `onFinish` callback

**API Route:**
```typescript
streamText({
  // ...
  onFinish: ({ usage, totalUsage }) => {
    console.log('Tokens:', usage);
    console.log('Total:', totalUsage);
    // Store in analytics
  }
});
```

---

## Important Considerations

### 1. Image Size Optimization

**Client-side Compression:**
- Resize large screenshots before conversion
- Use Canvas API or sharp(by next in-build, recommended) to compress
- Target max dimension: 1920px
- Quality: 85% for JPEG

```typescript
async function compressImage(file: File): Promise<File> {
  // Use sharp to resize/compress
  // Return new File object
}
```

### 2. Context Window Management

Gemini 2.5 Pro supports large context but monitor token usage

**Strategies:**
- Limit message history to last 10-15 messages
- Clear old images from context
- Provide "New Chat" button to reset

### 3. Gemini-Specific Features

Google provider supports model-specific options

```typescript
streamText({
  model: google('gemini-2.5-pro', {
    // Optional: Configure safety settings
    structuredOutputs: true
  }),
  // ...
});
```

### 4. File Part Limitations

Some media types may not be supported - primarily use `image/*` types

**Supported for Gemini:**
- `image/png`
- `image/jpeg`
- `image/webp`
- `image/gif`

---

## Development Workflow

### Step-by-Step Implementation

**Core Setup (2-3 hours)**
1. Initialize Next.js project
2. Install AI SDK v5 packages
3. Setup API route with basic `streamText`
4. Create simple page with `useChat`
5. Test basic text chat flow

**Image Upload (3-4 hours)**
6. Create file input component
7. Implement file-to-data-URL conversion
8. Build image preview UI
9. Wire up `sendMessage` with files
10. Test multi-image upload

**Polish & Features (2-3 hours)**
11. Add shadcn UI components
12. Implement session persistence
13. Add loading/error states
14. Create designer system prompt
15. Test full flow

**Refinement (2 hours)**
16. Mobile responsiveness
17. File validation
18. Image compression
19. Performance optimization
20. Final testing

**Total Time:** ~10-12 hours for full MVP

---

## Testing Checklist

**Functional Tests:**
- [ ] Upload single screenshot → Get critique
- [ ] Upload multiple screenshots → Comparative analysis
- [ ] Send text-only follow-up questions
- [ ] Upload new images in follow-up
- [ ] Refresh page → Session restored
- [ ] Clear session storage → Fresh start

**Edge Cases:**
- [ ] Large image (>5MB) → Show error
- [ ] Invalid file type → Show error
- [ ] Network error → Display message
- [ ] API timeout → Handle gracefully
- [ ] Too many images → Validate limit

**UI/UX:**
- [ ] Loading states visible
- [ ] Image previews clear
- [ ] Mobile layout works
- [ ] Scroll behavior smooth
- [ ] Error messages helpful

---

## Performance Optimization

### 1. Image Handling
- Compress images client-side using sharp (make it modular and detachable) before data URL conversion
- Lazy load message images
- Virtualize long message lists

### 2. Streaming
- AI SDK v5 uses backpressure - stream is consumed automatically
- Display partial responses in real-time
- Use `Suspense` for async components

### 3. State Management
- Avoid unnecessary re-renders
- Memoize expensive computations
- Debounce input changes if needed somewhere


---



## Quick Reference

### Key AI SDK v5 Imports
```typescript
import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport } from 'ai';
import { streamText, convertToModelMessages } from 'ai';
import { google } from '@ai-sdk/google';
```

### Common Patterns
```typescript
// Send message with files
sendMessage({ text: input, files: fileParts });

// Access message parts
message.parts.map(part => {
  if (part.type === 'text') return part.text;
  if (part.type === 'file') return part.url;
});

// Check status
if (status === 'loading') showSpinner();
```

### File Part Structure
```typescript
{
  type: 'file',
  mediaType: 'image/png',
  url: 'data:image/png;base64,...',
  filename: 'screenshot.png'
}
```

