import { useSocket } from './hooks/useSocket';
import VirtualBrowser from './components/VirtualBrowser';
import AgentPanel from './components/AgentPanel';
import CommandInput from './components/CommandInput';

function App() {
  const {
    isConnected,
    isRunning,
    steps,
    currentScreenshot,
    currentUrl,
    summary,
    error,
    taskName,
    startTask,
    stopTask,
  } = useSocket();

  return (
    <div className="h-screen flex flex-col bg-[#131314] text-[#e8eaed]">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-3 bg-[#1e1e1e] border-b border-[#3c4043]">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="white">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
            </svg>
          </div>
          <div>
            <h1 className="text-base font-semibold">Browser Agent</h1>
            <p className="text-xs text-[#9aa0a6]">AI-powered browser automation</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-400' : 'bg-red-400'}`} />
          <span className="text-xs text-[#9aa0a6]">
            {isConnected ? 'Connected' : 'Disconnected'}
          </span>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden p-4 gap-4">
        {/* Virtual Browser - Left */}
        <div className="flex-1 min-w-0">
          <VirtualBrowser
            screenshot={currentScreenshot}
            url={currentUrl}
            isRunning={isRunning}
          />
        </div>

        {/* Agent Panel - Right */}
        <div className="w-[420px] flex-shrink-0">
          <AgentPanel
            steps={steps}
            isRunning={isRunning}
            summary={summary}
            error={error}
            taskName={taskName}
          />
        </div>
      </div>

      {/* Command Input - Bottom */}
      <CommandInput
        onSubmit={startTask}
        isRunning={isRunning}
        onStop={stopTask}
      />
    </div>
  );
}

export default App;
