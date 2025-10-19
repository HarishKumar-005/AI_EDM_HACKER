'use client';

import { useState, useEffect } from 'react';

interface PromptInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

const EXAMPLE_PROMPTS = [
  "Energetic house music with uplifting melodies",
  "Dark techno with industrial sounds",
  "Melodic trance with emotional breakdowns",
  "Hard-hitting trap with heavy bass",
  "Progressive house with atmospheric pads",
];

const MAX_LENGTH = 500;

export function PromptInput({ value, onChange, placeholder = "Describe your EDM style..." }: PromptInputProps) {
  const [showExamples, setShowExamples] = useState(false);
  const characterCount = value.length;
  const isNearLimit = characterCount > MAX_LENGTH * 0.8;
  const isOverLimit = characterCount > MAX_LENGTH;

  return (
    <div className="space-y-2">
      <div className="flex justify-between items-center">
        <label htmlFor="prompt-input" className="text-sm font-medium text-textPrimary">
          Prompt
        </label>
        <span 
          className={`text-xs font-mono ${
            isOverLimit ? 'text-red-500' : 
            isNearLimit ? 'text-yellow-500' : 
            'text-textSecondary'
          }`}
        >
          {characterCount} / {MAX_LENGTH}
        </span>
      </div>

      <div className="relative">
        <textarea
          id="prompt-input"
          value={value}
          onChange={(e) => onChange(e.target.value.slice(0, MAX_LENGTH))}
          onFocus={() => setShowExamples(true)}
          onBlur={() => setTimeout(() => setShowExamples(false), 200)}
          placeholder={placeholder}
          className={`
            w-full px-4 py-3 rounded-lg
            bg-surface border-2 transition-all duration-200
            text-textPrimary placeholder-textSecondary
            resize-none
            ${isOverLimit 
              ? 'border-red-500 focus:border-red-500' 
              : 'border-surface focus:border-primary'
            }
            focus:outline-none focus:ring-2 focus:ring-primary/20
          `}
          rows={3}
          aria-label="EDM prompt input"
          aria-describedby="prompt-help"
        />
        
        {showExamples && value.length === 0 && (
          <div className="absolute z-10 mt-2 w-full glass-card border border-surface rounded-lg p-3 space-y-2">
            <p className="text-xs text-textSecondary mb-2">Example prompts:</p>
            {EXAMPLE_PROMPTS.map((example, index) => (
              <button
                key={index}
                onClick={() => onChange(example)}
                className="block w-full text-left px-3 py-2 rounded hover:bg-surface/50 transition-colors text-sm text-textPrimary"
              >
                {example}
              </button>
            ))}
          </div>
        )}
      </div>

      <p id="prompt-help" className="text-xs text-textSecondary">
        Describe the style, mood, and characteristics of the EDM track you want to generate
      </p>
    </div>
  );
}
