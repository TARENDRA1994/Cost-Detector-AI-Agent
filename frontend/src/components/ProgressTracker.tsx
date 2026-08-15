import { useEffect, useState } from 'react';

export default function ProgressTracker() {
  const [messages, setMessages] = useState<string[]>([]);

  useEffect(() => {
    const ws = new WebSocket('ws://127.0.0.1:8000/ws/progress');
    
    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      setMessages(prev => [...prev, data.message]);
    };

    return () => ws.close();
  }, []);

  return (
    <div className="bg-gray-900 border border-gray-800 p-6 rounded-xl shadow-lg mt-8">
      <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
        <div className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse mr-3"></div>
        Live Progress
      </h3>
      <div className="space-y-3 font-mono text-sm">
        {messages.map((msg, idx) => (
          <div key={idx} className="text-indigo-400 bg-gray-950 p-3 rounded border border-gray-800/50">
            &gt; {msg}
          </div>
        ))}
        {messages.length === 0 && (
          <div className="text-gray-500">Connecting to scanner...</div>
        )}
      </div>
    </div>
  );
}
