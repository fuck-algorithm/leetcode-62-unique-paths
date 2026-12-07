import { useCallback, useEffect, useState, useRef } from 'react';
import { getPlaybackSpeed, savePlaybackSpeed } from '../../utils/indexedDB';
import './PlaybackControls.css';

interface PlaybackControlsProps {
  currentStep: number;
  totalSteps: number;
  isPlaying: boolean;
  onStepChange: (step: number) => void;
  onPlayPause: () => void;
  onReset: () => void;
  speed: number;
  onSpeedChange: (speed: number) => void;
}

const SPEED_OPTIONS = [0.5, 0.75, 1, 1.25, 1.5, 2, 3];

export function PlaybackControls({
  currentStep,
  totalSteps,
  isPlaying,
  onStepChange,
  onPlayPause,
  onReset,
  speed,
  onSpeedChange,
}: PlaybackControlsProps) {
  const [showSpeedMenu, setShowSpeedMenu] = useState(false);
  const speedMenuRef = useRef<HTMLDivElement>(null);
  const initialLoadRef = useRef(true);

  // 加载保存的播放速度（仅在组件首次挂载时）
  useEffect(() => {
    if (initialLoadRef.current) {
      initialLoadRef.current = false;
      getPlaybackSpeed().then(savedSpeed => {
        if (savedSpeed !== speed) {
          onSpeedChange(savedSpeed);
        }
      });
    }
  }, [speed, onSpeedChange]);

  // 保存播放速度
  const handleSpeedChange = useCallback((newSpeed: number) => {
    onSpeedChange(newSpeed);
    savePlaybackSpeed(newSpeed);
    setShowSpeedMenu(false);
  }, [onSpeedChange]);

  // 键盘快捷键
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // 忽略输入框中的按键
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }

      switch (e.key) {
        case 'ArrowLeft':
          e.preventDefault();
          if (currentStep > 0) {
            onStepChange(currentStep - 1);
          }
          break;
        case 'ArrowRight':
          e.preventDefault();
          if (currentStep < totalSteps - 1) {
            onStepChange(currentStep + 1);
          }
          break;
        case ' ':
          e.preventDefault();
          onPlayPause();
          break;
        case 'r':
        case 'R':
          e.preventDefault();
          onReset();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentStep, totalSteps, onStepChange, onPlayPause, onReset]);

  // 点击外部关闭速度菜单
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (speedMenuRef.current && !speedMenuRef.current.contains(e.target as Node)) {
        setShowSpeedMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const progressBarRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  // 计算进度条位置对应的步骤
  const calculateStepFromPosition = useCallback((clientX: number) => {
    if (!progressBarRef.current) return currentStep;
    const rect = progressBarRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(clientX - rect.left, rect.width));
    const percentage = x / rect.width;
    return Math.round(percentage * (totalSteps - 1));
  }, [totalSteps, currentStep]);

  // 处理进度条点击
  const handleProgressClick = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const newStep = calculateStepFromPosition(e.clientX);
    onStepChange(Math.max(0, Math.min(newStep, totalSteps - 1)));
  }, [calculateStepFromPosition, totalSteps, onStepChange]);

  // 处理拖拽开始
  const handleDragStart = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
    const newStep = calculateStepFromPosition(e.clientX);
    onStepChange(Math.max(0, Math.min(newStep, totalSteps - 1)));
  }, [calculateStepFromPosition, totalSteps, onStepChange]);

  // 处理拖拽移动和结束
  useEffect(() => {
    if (!isDragging) return;

    const handleMouseMove = (e: MouseEvent) => {
      const newStep = calculateStepFromPosition(e.clientX);
      onStepChange(Math.max(0, Math.min(newStep, totalSteps - 1)));
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, calculateStepFromPosition, totalSteps, onStepChange]);

  // 触摸事件支持
  const handleTouchStart = useCallback((e: React.TouchEvent<HTMLDivElement>) => {
    setIsDragging(true);
    const touch = e.touches[0];
    const newStep = calculateStepFromPosition(touch.clientX);
    onStepChange(Math.max(0, Math.min(newStep, totalSteps - 1)));
  }, [calculateStepFromPosition, totalSteps, onStepChange]);

  useEffect(() => {
    if (!isDragging) return;

    const handleTouchMove = (e: TouchEvent) => {
      const touch = e.touches[0];
      const newStep = calculateStepFromPosition(touch.clientX);
      onStepChange(Math.max(0, Math.min(newStep, totalSteps - 1)));
    };

    const handleTouchEnd = () => {
      setIsDragging(false);
    };

    document.addEventListener('touchmove', handleTouchMove);
    document.addEventListener('touchend', handleTouchEnd);

    return () => {
      document.removeEventListener('touchmove', handleTouchMove);
      document.removeEventListener('touchend', handleTouchEnd);
    };
  }, [isDragging, calculateStepFromPosition, totalSteps, onStepChange]);

  const progress = totalSteps > 1 ? (currentStep / (totalSteps - 1)) * 100 : 0;

  return (
    <div className="playback-controls">
      <div className="controls-row">
        <div className="control-buttons">
          <button
            className="control-btn"
            aria-label="上一步"
            onClick={() => onStepChange(Math.max(0, currentStep - 1))}
            disabled={currentStep === 0}
            title="上一步 (←)"
          >
            <span className="btn-icon">⏮</span>
            <span className="btn-shortcut">←</span>
          </button>
          
          <button
            className="control-btn play-btn"
            aria-label={isPlaying ? '暂停' : '播放'}
            onClick={onPlayPause}
            title={isPlaying ? '暂停 (空格)' : '播放 (空格)'}
          >
            <span className="btn-icon">{isPlaying ? '⏸' : '▶'}</span>
            <span className="btn-shortcut">空格</span>
          </button>
          
          <button
            className="control-btn"
            aria-label="下一步"
            onClick={() => onStepChange(Math.min(totalSteps - 1, currentStep + 1))}
            disabled={currentStep === totalSteps - 1}
            title="下一步 (→)"
          >
            <span className="btn-icon">⏭</span>
            <span className="btn-shortcut">→</span>
          </button>
          
          <button
            className="control-btn reset-btn"
            aria-label="重置"
            onClick={onReset}
            title="重置 (R)"
          >
            <span className="btn-icon">⟲</span>
            <span className="btn-shortcut">R</span>
          </button>
        </div>
        
        <div className="step-info">
          <span className="step-current">{currentStep + 1}</span>
          <span className="step-separator">/</span>
          <span className="step-total">{totalSteps}</span>
        </div>
        
        <div className="speed-control" ref={speedMenuRef}>
          <button
            className="speed-btn"
            aria-label={`${speed}x 速度`}
            onClick={() => setShowSpeedMenu(!showSpeedMenu)}
          >
            {speed}x 速度
          </button>
          
          {showSpeedMenu && (
            <div className="speed-menu">
              {SPEED_OPTIONS.map(s => (
                <button
                  key={s}
                  className={`speed-option ${speed === s ? 'active' : ''}`}
                  onClick={() => handleSpeedChange(s)}
                >
                  {s}x
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
      
      <div 
        className={`progress-bar ${isDragging ? 'dragging' : ''}`}
        role="slider"
        aria-label="演示进度"
        aria-valuemin={1}
        aria-valuemax={totalSteps}
        aria-valuenow={currentStep + 1}
        tabIndex={0}
        ref={progressBarRef}
        onClick={handleProgressClick}
        onMouseDown={handleDragStart}
        onTouchStart={handleTouchStart}
      >
        <div className="progress-track">
          <div
            className="progress-fill"
            style={{ width: `${progress}%` }}
          />
          <div
            className="progress-thumb"
            style={{ left: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  );
}
