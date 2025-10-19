'use client';

import { useState, useEffect } from 'react';

interface BPMEnergySlidersProps {
  bpm: number;
  energy: number;
  onBPMChange: (value: number) => void;
  onEnergyChange: (value: number) => void;
}

const BPM_MIN = 60;
const BPM_MAX = 180;
const ENERGY_MIN = 0;
const ENERGY_MAX = 100;

export function BPMEnergySliders({ bpm, energy, onBPMChange, onEnergyChange }: BPMEnergySlidersProps) {
  const [localBPM, setLocalBPM] = useState(bpm);
  const [localEnergy, setLocalEnergy] = useState(energy);

  // Debounced updates
  useEffect(() => {
    const timer = setTimeout(() => {
      if (localBPM !== bpm) {
        onBPMChange(localBPM);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [localBPM, bpm, onBPMChange]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (localEnergy !== energy) {
        onEnergyChange(localEnergy);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [localEnergy, energy, onEnergyChange]);

  const handleBPMSliderChange = (value: number) => {
    const clamped = Math.max(BPM_MIN, Math.min(BPM_MAX, value));
    setLocalBPM(clamped);
  };

  const handleEnergySliderChange = (value: number) => {
    const clamped = Math.max(ENERGY_MIN, Math.min(ENERGY_MAX, value));
    setLocalEnergy(clamped);
  };

  const getEnergyLabel = (value: number): string => {
    if (value < 30) return 'Low';
    if (value < 60) return 'Moderate';
    if (value < 80) return 'High';
    return 'Very High';
  };

  const getEnergyGradient = (value: number): string => {
    const percentage = value / ENERGY_MAX;
    if (percentage < 0.3) return 'from-blue-500 to-cyan-500';
    if (percentage < 0.6) return 'from-cyan-500 to-yellow-500';
    if (percentage < 0.8) return 'from-yellow-500 to-orange-500';
    return 'from-orange-500 to-red-500';
  };

  return (
    <div className="space-y-6">
      {/* BPM Slider */}
      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <label htmlFor="bpm-slider" className="text-sm font-medium text-textPrimary">
            BPM (Tempo)
          </label>
          <div className="flex items-center gap-2">
            <input
              type="number"
              value={localBPM}
              onChange={(e) => handleBPMSliderChange(parseInt(e.target.value) || BPM_MIN)}
              min={BPM_MIN}
              max={BPM_MAX}
              className="w-16 px-2 py-1 text-sm font-mono text-center rounded bg-surface border border-surface focus:border-primary focus:outline-none"
              aria-label="BPM numeric input"
            />
            <span className="text-xs text-textSecondary font-mono">BPM</span>
          </div>
        </div>

        <div className="relative">
          <input
            id="bpm-slider"
            type="range"
            min={BPM_MIN}
            max={BPM_MAX}
            value={localBPM}
            onChange={(e) => handleBPMSliderChange(parseInt(e.target.value))}
            className="w-full h-2 bg-surface rounded-lg appearance-none cursor-pointer slider-thumb"
            aria-label="BPM slider"
            aria-valuemin={BPM_MIN}
            aria-valuemax={BPM_MAX}
            aria-valuenow={localBPM}
          />
          <div className="flex justify-between mt-1 px-1">
            <span className="text-xs text-textSecondary">{BPM_MIN}</span>
            <span className="text-xs text-textSecondary">128</span>
            <span className="text-xs text-textSecondary">{BPM_MAX}</span>
          </div>
        </div>

        <p className="text-xs text-textSecondary">
          {localBPM < 100 && "Slow tempo (Hip-Hop, Downtempo)"}
          {localBPM >= 100 && localBPM < 120 && "Medium tempo (House, Disco)"}
          {localBPM >= 120 && localBPM < 140 && "Upbeat tempo (Trance, Progressive)"}
          {localBPM >= 140 && "Fast tempo (Drum & Bass, Hardstyle)"}
        </p>
      </div>

      {/* Energy Slider */}
      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <label htmlFor="energy-slider" className="text-sm font-medium text-textPrimary">
            Energy Level
          </label>
          <div className="flex items-center gap-2">
            <input
              type="number"
              value={localEnergy}
              onChange={(e) => handleEnergySliderChange(parseInt(e.target.value) || ENERGY_MIN)}
              min={ENERGY_MIN}
              max={ENERGY_MAX}
              className="w-16 px-2 py-1 text-sm font-mono text-center rounded bg-surface border border-surface focus:border-primary focus:outline-none"
              aria-label="Energy numeric input"
            />
            <span className="text-xs text-textSecondary font-medium">
              {getEnergyLabel(localEnergy)}
            </span>
          </div>
        </div>

        <div className="relative">
          <div className={`absolute inset-0 h-2 bg-gradient-to-r ${getEnergyGradient(localEnergy)} rounded-lg opacity-30 pointer-events-none`} />
          <input
            id="energy-slider"
            type="range"
            min={ENERGY_MIN}
            max={ENERGY_MAX}
            value={localEnergy}
            onChange={(e) => handleEnergySliderChange(parseInt(e.target.value))}
            className="relative w-full h-2 bg-transparent rounded-lg appearance-none cursor-pointer slider-thumb z-10"
            aria-label="Energy slider"
            aria-valuemin={ENERGY_MIN}
            aria-valuemax={ENERGY_MAX}
            aria-valuenow={localEnergy}
          />
          <div className="flex justify-between mt-1 px-1">
            <span className="text-xs text-textSecondary">Low</span>
            <span className="text-xs text-textSecondary">Medium</span>
            <span className="text-xs text-textSecondary">High</span>
          </div>
        </div>

        <p className="text-xs text-textSecondary">
          {localEnergy < 30 && "Mellow, chill vibes with minimal intensity"}
          {localEnergy >= 30 && localEnergy < 60 && "Balanced energy with moderate dynamics"}
          {localEnergy >= 60 && localEnergy < 80 && "Energetic and driving with strong dynamics"}
          {localEnergy >= 80 && "Maximum intensity with peak energy levels"}
        </p>
      </div>

      <style jsx>{`
        .slider-thumb::-webkit-slider-thumb {
          appearance: none;
          width: 18px;
          height: 18px;
          border-radius: 50%;
          background: #00FFFF;
          cursor: pointer;
          border: 2px solid #0A0E27;
          box-shadow: 0 0 10px rgba(0, 255, 255, 0.5);
        }

        .slider-thumb::-moz-range-thumb {
          width: 18px;
          height: 18px;
          border-radius: 50%;
          background: #00FFFF;
          cursor: pointer;
          border: 2px solid #0A0E27;
          box-shadow: 0 0 10px rgba(0, 255, 255, 0.5);
        }

        .slider-thumb:focus::-webkit-slider-thumb {
          box-shadow: 0 0 15px rgba(0, 255, 255, 0.8);
        }

        .slider-thumb:focus::-moz-range-thumb {
          box-shadow: 0 0 15px rgba(0, 255, 255, 0.8);
        }
      `}</style>
    </div>
  );
}
