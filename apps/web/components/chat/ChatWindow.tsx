import { Message } from './Message';

export function ChatWindow() {
  return (
    <main style={{ maxWidth: 720, margin: '0 auto', padding: 20 }}>
      <h1>Legacy Chat</h1>
      <Message content="She spent Saturday mornings tending to her roses." confidence="HIGH" />
    </main>
  );
}
