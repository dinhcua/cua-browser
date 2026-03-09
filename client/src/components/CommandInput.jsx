import { useState } from 'react';

const EXAMPLES = [
  'Tìm thông tin về Elon Musk trên Wikipedia',
  'Search for the latest AI news on Google',
  'Find a yoga mat on Amazon',
  'Look up React documentation',
];

export default function CommandInput({ onSubmit, isRunning, onStop }) {
  const [input, setInput] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (input.trim() && !isRunning) {
      onSubmit(input.trim());
      setInput('');
    }
  };

  return (
    <div className="bg-[#1e1e1e] border-t border-[#3c4043] p-4">
      {/* Example commands */}
      {!isRunning && (
        <div className="flex flex-wrap gap-2 mb-3">
          {EXAMPLES.map((ex) => (
            <button
              key={ex}
              onClick={() => setInput(ex)}
              className="text-xs bg-[#292b2e] text-[#9aa0a6] hover:text-[#e8eaed] hover:bg-[#3c4043] px-3 py-1.5 rounded-full transition-colors border border-[#3c4043]"
            >
              {ex}
            </button>
          ))}
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex gap-3">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Enter a task for the browser agent..."
          disabled={isRunning}
          className="flex-1 bg-[#292b2e] border border-[#3c4043] rounded-lg px-4 py-3 text-sm text-[#e8eaed] placeholder-[#9aa0a6] focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 disabled:opacity-50"
        />
        {isRunning ? (
          <button
            type="button"
            onClick={onStop}
            className="bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
              <rect x="6" y="6" width="12" height="12" rx="1" />
            </svg>
            Stop task
          </button>
        ) : (
          <button
            type="submit"
            disabled={!input.trim()}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-[#3c4043] disabled:text-[#9aa0a6] text-white px-6 py-3 rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
              <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
            </svg>
            Run
          </button>
        )}
      </form>
    </div>
  );
}
