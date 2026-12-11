"use client";

import { useState } from "react";

export default function Support() {
  const [msgs, setMsgs] = useState([{ mine: false, text: "Hi! How can we help with your order?" }]);
  const [text, setText] = useState("");
  const send = () => {
    if (!text.trim()) return;
    setMsgs((m) => [...m, { mine: true, text: text.trim() }]);
    setText("");
  };
  return (
    <>
      <h1 className="text-xl font-bold">Support</h1>
      <div className="flex flex-col gap-2">
        {msgs.map((m, i) => (
          <div key={i} className={`max-w-[75%] rounded p-2 text-sm ${m.mine ? "self-end bg-brand text-white" : "bg-chip"}`}>{m.text}</div>
        ))}
      </div>
      <div className="flex gap-2">
        <input className="flex-1 rounded border border-line p-2" placeholder="Type a message" value={text}
          onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} />
        <button className="rounded bg-brand px-3 text-white" onClick={send}>Send</button>
      </div>
    </>
  );
}
