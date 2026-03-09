import { useEffect, useRef } from 'react';
import ActionStep from './ActionStep';

export default function AgentPanel({ steps, isRunning, summary, error, taskName }) {
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [steps, summary]);

  return (
    <div className="flex flex-col h-full bg-[#1e1e1e] rounded-lg border border-[#3c4043]">
      {/* Header */}
      <div className="px-4 py-3 border-b border-[#3c4043]">
        <h2 className="text-sm font-semibold text-[#e8eaed]">Agent Actions</h2>
        {taskName && (
          <p className="text-xs text-[#9aa0a6] mt-1 truncate">Task: {taskName}</p>
        )}
      </div>

      {/* Steps */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-0">
        {steps.length === 0 && !isRunning && (
          <div className="flex items-center justify-center h-full text-[#9aa0a6] text-sm">
            <div className="text-center">
              <p>No actions yet</p>
              <p className="text-xs mt-1">Enter a command to start</p>
            </div>
          </div>
        )}

        {steps.map((step, i) => (
          <ActionStep key={`${i}-${step.type}`} step={step} index={i} />
        ))}

        {isRunning && steps.length > 0 && steps[steps.length - 1].status !== 'running' && (
          <div className="border-l-2 border-[#3c4043] ml-3 pl-4 pb-4 relative">
            <div className="absolute -left-[7px] top-0 w-3 h-3 rounded-full bg-blue-400 animate-pulse border-2 border-[#1e1e1e]" />
            <div className="flex items-center gap-2 text-sm text-[#9aa0a6]">
              <svg className="animate-spin h-4 w-4 text-blue-400" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              Processing browser agent...
            </div>
          </div>
        )}

        {/* Summary */}
        {summary && (
          <div className="mt-4 p-4 bg-[#1a3a1a] border border-green-800 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-green-400">&#x2705;</span>
              <h3 className="text-sm font-semibold text-green-400">Task Completed</h3>
            </div>
            <p className="text-sm text-[#e8eaed] whitespace-pre-wrap">{summary}</p>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="mt-4 p-4 bg-[#3a1a1a] border border-red-800 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-red-400">&#x274C;</span>
              <h3 className="text-sm font-semibold text-red-400">Error</h3>
            </div>
            <p className="text-sm text-[#e8eaed]">{error}</p>
          </div>
        )}
      </div>
    </div>
  );
}
