import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { Header } from './components/Header';
import { DataInput } from './components/DataInput';
import { CodePanel } from './components/CodePanel';
import { Canvas } from './components/Canvas';
import { PlaybackControls } from './components/PlaybackControls';
import { WeChatFloat } from './components/WeChatFloat';
import { generateAlgorithmSteps } from './utils/algorithm';
import type { InputData, AlgorithmStep } from './types';
import './App.css';

function App() {
  const [inputData, setInputData] = useState<InputData>({ m: 3, n: 7 });
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const playIntervalRef = useRef<number | null>(null);

  // 使用useMemo生成算法步骤
  const steps = useMemo<AlgorithmStep[]>(() => {
    return generateAlgorithmSteps(inputData.m, inputData.n);
  }, [inputData]);

  // 自动播放逻辑
  useEffect(() => {
    if (isPlaying && steps.length > 0) {
      const interval = 1000 / speed;
      playIntervalRef.current = window.setInterval(() => {
        setCurrentStep(prev => {
          if (prev >= steps.length - 1) {
            setIsPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, interval);
    }

    return () => {
      if (playIntervalRef.current) {
        clearInterval(playIntervalRef.current);
        playIntervalRef.current = null;
      }
    };
  }, [isPlaying, speed, steps.length]);

  const handleDataChange = useCallback((data: InputData) => {
    setInputData(data);
  }, []);

  const handleStepChange = useCallback((step: number) => {
    setCurrentStep(step);
    setIsPlaying(false);
  }, []);

  const handlePlayPause = useCallback(() => {
    if (currentStep >= steps.length - 1) {
      // 如果已经播放完毕，从头开始
      setCurrentStep(0);
      setIsPlaying(true);
    } else {
      setIsPlaying(prev => !prev);
    }
  }, [currentStep, steps.length]);

  const handleReset = useCallback(() => {
    setCurrentStep(0);
    setIsPlaying(false);
  }, []);

  const handleSpeedChange = useCallback((newSpeed: number) => {
    setSpeed(newSpeed);
  }, []);

  const currentStepData = steps[currentStep] || null;

  return (
    <div className="app">
      <Header />
      <DataInput onDataChange={handleDataChange} currentData={inputData} />
      
      <main className="main-content">
        <div className="canvas-section">
          <Canvas step={currentStepData} m={inputData.m} n={inputData.n} speed={speed} />
        </div>
        <div className="code-section">
          <CodePanel currentStep={currentStepData} />
        </div>
      </main>
      
      <PlaybackControls
        currentStep={currentStep}
        totalSteps={steps.length}
        isPlaying={isPlaying}
        onStepChange={handleStepChange}
        onPlayPause={handlePlayPause}
        onReset={handleReset}
        speed={speed}
        onSpeedChange={handleSpeedChange}
      />
      
      <WeChatFloat />
    </div>
  );
}

export default App;
