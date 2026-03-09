import { useState } from 'react';

const TYPE_ICONS = {
  navigate: '🌐',
  click: '👆',
  type_text: '⌨️',
  press_enter: '↵',
  scroll: '📜',
  extract_text: '📄',
  done: '✅',
  thinking: '💭',
  error: '❌',
};

const TYPE_COLORS = {
  navigate: 'text-blue-400',
  click: 'text-yellow-400',
  type_text: 'text-green-400',
  press_enter: 'text-purple-400',
  scroll: 'text-orange-400',
  extract_text: 'text-cyan-400',
  done: 'text-emerald-400',
  thinking: 'text-gray-400',
  error: 'text-red-400',
};

export default function ActionStep({ step, index }) {
  const [expanded, setExpanded] = useState(false);
  const icon = TYPE_ICONS[step.type] || '⚡';
  const colorClass = TYPE_COLORS[step.type] || 'text-gray-400';
  const isRunning = step.status === 'running';
  const isError = step.status === 'error';

  return (
    <div className="border-l-2 border-[#3c4043] ml-3 pl-4 pb-4 relative">
      {/* Dot on timeline */}
      <div className={`absolute -left-[7px] top-0 w-3 h-3 rounded-full border-2 border-[#1e1e1e] ${
        isRunning ? 'bg-blue-400 animate-pulse' : isError ? 'bg-red-400' : step.status === 'completed' ? 'bg-green-400' : 'bg-gray-500'
      }`} />

      <div
        className="cursor-pointer group"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-start gap-2">
          {isRunning && (
            <svg className="animate-spin h-4 w-4 text-blue-400 mt-0.5 flex-shrink-0" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
          )}
          {!isRunning && <span className="text-sm flex-shrink-0">{icon}</span>}
          <div className="flex-1 min-w-0">
            <p className={`text-sm ${isError ? 'text-red-400' : 'text-[#e8eaed]'}`}>
              {step.description}
            </p>
            {step.url && (
              <p className="text-xs text-[#9aa0a6] mt-0.5 truncate">
                {step.url}
              </p>
            )}
          </div>
          <svg
            className={`w-4 h-4 text-[#9aa0a6] transition-transform flex-shrink-0 ${expanded ? 'rotate-180' : ''}`}
            viewBox="0 0 24 24"
            fill="currentColor"
          >
            <path d="M7.41 8.59L12 13.17l4.59-4.58L18 10l-6 6-6-6 1.41-1.41z" />
          </svg>
        </div>
      </div>

      {expanded && (
        <div className="mt-2 space-y-2">
          {step.screenshot && (
            <div>
              <p className="text-xs text-[#9aa0a6] mb-1">Screenshot</p>
              <img
                src={`data:image/jpeg;base64,${step.screenshot}`}
                alt="Step screenshot"
                className="w-full rounded border border-[#3c4043]"
              />
            </div>
          )}
          {step.details && (
            <div>
              <p className="text-xs text-[#9aa0a6] mb-1">Details</p>
              <pre className="text-xs bg-[#1e1e1e] p-2 rounded text-[#e8eaed] overflow-x-auto">
                {JSON.stringify(step.details, null, 2)}
              </pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
