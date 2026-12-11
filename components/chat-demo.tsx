'use client';

import { BadgeCheck, LockKeyhole, Send } from 'lucide-react';
import { useState } from 'react';
import { DemoTitle, DemoScreen } from './demo-primitives';

const threads = [
  { name: 'Bay & Bean Coffee', short: 'Bay & Bean', initials: 'BB', time: '10:24',
    incoming: 'Hi! We’re putting together a local makers’ weekend. Would you be open to a collaboration?',
    outgoing: 'We’d love to. Could you send the dates and the space details?',
    reply: 'We can also bring a few of our roasts for a tasting.' },
  { name: 'Habi Home Studio', short: 'Habi Home', initials: 'HH', time: '09:18',
    incoming: 'We’re looking for a local photographer for our new collection. Do you take product briefs?',
    outgoing: 'Yes. Send a few references and we can talk through the shoot.',
    reply: 'I can send a few examples from past shoots, too.' },
];

export function ChatDemo() {
  const [thread, setThread] = useState(0);
  const [sent, setSent] = useState<number[]>([]);
  const selected = threads[thread];
  const hasReply = sent.includes(thread);

  return (
    <DemoScreen className="chat-screen">
      <DemoTitle slug="chat" title="Let’s Chat" marker="Example conversation" />
      <div className="chat-interface">
        <aside className="chat-inbox" aria-label="Sample conversations">
          <strong>Inbox</strong>
          {threads.map(({ name, short, initials }, index) => (
            <button className="chat-inbox-row" type="button" key={name}
              data-selected={thread === index} aria-pressed={thread === index}
              onClick={() => setThread(index)}>
              <span className="chat-avatar" aria-hidden="true">{initials}</span>
              <span>{short}</span>
            </button>
          ))}
        </aside>
        <div className="chat-thread">
          <div className="thread-heading">
            <span className="chat-avatar" aria-hidden="true">{selected.initials}</span>
            <span><strong>{selected.name}</strong><small><BadgeCheck size={13} aria-hidden="true" /> Verified member example</small></span>
            <LockKeyhole className="thread-lock" size={17} aria-hidden="true" />
            <span className="visually-hidden">Private conversation example</span>
          </div>
          <p className="thread-time">{selected.time} · Partnership inquiry</p>
          <div className="chat-messages" aria-live="polite">
            <p className="message incoming">{selected.incoming}</p>
            <p className="message outgoing">{selected.outgoing}</p>
            {hasReply && <p className="message outgoing sample-reply">{selected.reply}</p>}
          </div>
          <button className="sample-send" type="button" disabled={hasReply}
            onClick={() => setSent((current) => current.includes(thread) ? current : [...current, thread])}>
            {hasReply ? 'Sample reply added' : 'Send sample reply'} <Send size={14} aria-hidden="true" />
          </button>
        </div>
      </div>
    </DemoScreen>
  );
}
