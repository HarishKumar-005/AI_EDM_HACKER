'use client';

import { useEffect } from 'react';
import { useAppContext } from '@/contexts/AppContext';

export default function HomePage() {
  const { activeTab, setActiveTab } = useAppContext();

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey) {
        switch(e.key) {
          case '1':
            e.preventDefault();
            setActiveTab('generate');
            break;
          case '2':
            e.preventDefault();
            setActiveTab('deconstruct');
            break;
          case '3':
            e.preventDefault();
            setActiveTab('library');
            break;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [setActiveTab]);

  // Handle hash-based routing
  useEffect(() => {
    const hash = window.location.hash.slice(1);
    if (hash === 'generate' || hash === 'deconstruct' || hash === 'library') {
      setActiveTab(hash);
    }
  }, [setActiveTab]);

  // Update hash when tab changes
  useEffect(() => {
    window.location.hash = activeTab;
  }, [activeTab]);

  return (
    <main className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-surface">
        <div className="container mx-auto px-4 py-6">
          <h1 className="text-4xl font-bold text-primary mb-2">
            AI-EDM Hacker
          </h1>
          <p className="text-textSecondary">
            Generate beats with AI • Deconstruct tracks • Learn production
          </p>
        </div>
      </header>

      {/* Tab Navigation */}
      <nav className="border-b border-surface sticky top-0 bg-background/95 backdrop-blur-sm z-10">
        <div className="container mx-auto px-4">
          <div className="flex space-x-1">
            <TabButton
              active={activeTab === 'generate'}
              onClick={() => setActiveTab('generate')}
              label="Generate"
              shortcut="Ctrl+1"
              icon="🎹"
            />
            <TabButton
              active={activeTab === 'deconstruct'}
              onClick={() => setActiveTab('deconstruct')}
              label="Deconstruct"
              shortcut="Ctrl+2"
              icon="🔍"
            />
            <TabButton
              active={activeTab === 'library'}
              onClick={() => setActiveTab('library')}
              label="Beat Library"
              shortcut="Ctrl+3"
              icon="📚"
            />
          </div>
        </div>
      </nav>

      {/* Tab Content */}
      <div className="container mx-auto px-4 py-8">
        <div role="tabpanel" aria-live="polite">
          {activeTab === 'generate' && <GenerateTab />}
          {activeTab === 'deconstruct' && <DeconstructTab />}
          {activeTab === 'library' && <LibraryTab />}
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-surface mt-16">
        <div className="container mx-auto px-4 py-6 text-center text-textSecondary text-sm">
          <p>Built with ❤️ for the EDM community</p>
          <p className="mt-2">
            Powered by MusicGen AI • Spleeter • Wavesurfer.js
          </p>
        </div>
      </footer>
    </main>
  );
}

// Tab Button Component
function TabButton({
  active,
  onClick,
  label,
  shortcut,
  icon,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  shortcut: string;
  icon: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`
        px-6 py-3 font-medium transition-all duration-200
        border-b-2 hover:bg-surface/50
        ${active 
          ? 'border-primary text-primary' 
          : 'border-transparent text-textSecondary hover:text-textPrimary'
        }
      `}
      role="tab"
      aria-selected={active}
      aria-label={`${label} (${shortcut})`}
    >
      <span className="flex items-center gap-2">
        <span>{icon}</span>
        <span>{label}</span>
        <span className="hidden md:inline text-xs opacity-50">
          {shortcut}
        </span>
      </span>
    </button>
  );
}

// Placeholder Tab Components (to be implemented)
function GenerateTab() {
  return (
    <div className="glass-card p-8">
      <h2 className="text-2xl font-bold text-primary mb-4">
        Generate EDM Beats
      </h2>
      <p className="text-textSecondary">
        Generate component coming soon...
      </p>
    </div>
  );
}

function DeconstructTab() {
  return (
    <div className="glass-card p-8">
      <h2 className="text-2xl font-bold text-primary mb-4">
        Deconstruct Tracks
      </h2>
      <p className="text-textSecondary">
        Deconstruct component coming soon...
      </p>
    </div>
  );
}

function LibraryTab() {
  return (
    <div className="glass-card p-8">
      <h2 className="text-2xl font-bold text-primary mb-4">
        Beat Library
      </h2>
      <p className="text-textSecondary">
        Library component coming soon...
      </p>
    </div>
  );
}
