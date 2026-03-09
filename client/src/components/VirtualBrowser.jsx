import { useState } from 'react';

export default function VirtualBrowser({ screenshot, url, isRunning }) {
  return (
    <div className="flex flex-col h-full bg-[#202124] rounded-lg overflow-hidden border border-[#3c4043]">
      {/* Browser Chrome - Tab Bar */}
      <div className="flex items-center bg-[#292b2e] px-2 pt-2 pb-0">
        <div className="flex items-center bg-[#202124] rounded-t-lg px-4 py-2 text-sm text-[#e8eaed] max-w-[200px] truncate">
          <div className="w-3 h-3 rounded-full bg-blue-400 mr-2 flex-shrink-0" />
          <span className="truncate">{url ? new URL(url).hostname : 'New Tab'}</span>
        </div>
        <div className="px-2 text-[#9aa0a6] hover:text-white cursor-pointer text-lg">+</div>
      </div>

      {/* Address Bar */}
      <div className="flex items-center gap-2 bg-[#292b2e] px-3 py-2">
        <div className="flex gap-1">
          <button className="text-[#9aa0a6] hover:text-white p-1">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/></svg>
          </button>
          <button className="text-[#9aa0a6] hover:text-white p-1">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 4l-1.41 1.41L16.17 11H4v2h12.17l-5.58 5.59L12 20l8-8z"/></svg>
          </button>
          {isRunning && (
            <button className="text-[#9aa0a6] hover:text-white p-1 animate-spin">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M17.65 6.35A7.958 7.958 0 0012 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08A5.99 5.99 0 0112 18c-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z"/></svg>
            </button>
          )}
        </div>
        <div className="flex-1 bg-[#202124] rounded-full px-4 py-1.5 text-sm text-[#e8eaed] truncate border border-[#3c4043]">
          {url || 'about:blank'}
        </div>
      </div>

      {/* Browser Content */}
      <div className="flex-1 relative bg-white overflow-hidden">
        {screenshot ? (
          <img
            src={`data:image/jpeg;base64,${screenshot}`}
            alt="Browser view"
            className="w-full h-full object-contain object-top"
          />
        ) : (
          <div className="flex items-center justify-center h-full bg-[#202124]">
            <div className="text-center">
              <div className="text-6xl mb-4 text-[#e8eaed]">
                <svg width="80" height="80" viewBox="0 0 24 24" fill="#8ab4f8" className="mx-auto"><path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8z"/><path d="M12.5 7H11v6l5.25 3.15.75-1.23-4.5-2.67z"/></svg>
              </div>
              <p className="text-[#9aa0a6] text-sm">Waiting for task...</p>
            </div>
          </div>
        )}
        {isRunning && (
          <div className="absolute bottom-3 left-3 bg-black/70 text-white text-xs px-3 py-1.5 rounded-full flex items-center gap-2">
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
            Processing...
          </div>
        )}
      </div>
    </div>
  );
}
