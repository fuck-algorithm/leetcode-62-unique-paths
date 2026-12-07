import { useState, useCallback } from 'react';
import type { InputData, ExampleData } from '../../types';
import { validateInput, generateRandomInput } from '../../utils/algorithm';
import { exampleDataList } from '../../utils/examples';
import './DataInput.css';

interface DataInputProps {
  onDataChange: (data: InputData) => void;
  currentData: InputData;
}

export function DataInput({ onDataChange, currentData }: DataInputProps) {
  const [mInput, setMInput] = useState(currentData.m.toString());
  const [nInput, setNInput] = useState(currentData.n.toString());
  const [error, setError] = useState<string | null>(null);

  const handleApply = useCallback(() => {
    const m = parseInt(mInput, 10);
    const n = parseInt(nInput, 10);
    
    const validation = validateInput(m, n);
    if (!validation.valid) {
      setError(validation.error || '输入无效');
      return;
    }
    
    setError(null);
    onDataChange({ m, n });
  }, [mInput, nInput, onDataChange]);

  const handleExampleClick = useCallback((example: ExampleData) => {
    setMInput(example.m.toString());
    setNInput(example.n.toString());
    setError(null);
    onDataChange({ m: example.m, n: example.n });
  }, [onDataChange]);

  const handleRandom = useCallback(() => {
    const { m, n } = generateRandomInput();
    setMInput(m.toString());
    setNInput(n.toString());
    setError(null);
    onDataChange({ m, n });
  }, [onDataChange]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleApply();
    }
  }, [handleApply]);

  return (
    <div className="data-input">
      <div className="input-row">
        <div className="input-group">
          <label htmlFor="m-input">行数 m:</label>
          <input
            id="m-input"
            type="number"
            aria-label="行数 m:"
            min="1"
            max="100"
            value={mInput}
            onChange={(e) => setMInput(e.target.value)}
            onKeyDown={handleKeyDown}
            className="number-input"
          />
        </div>
        
        <div className="input-group">
          <label htmlFor="n-input">列数 n:</label>
          <input
            id="n-input"
            type="number"
            aria-label="列数 n:"
            min="1"
            max="100"
            value={nInput}
            onChange={(e) => setNInput(e.target.value)}
            onKeyDown={handleKeyDown}
            className="number-input"
          />
        </div>
        
        <button onClick={handleApply} className="apply-btn">
          应用
        </button>
        
        <button onClick={handleRandom} className="random-btn">
          🎲 随机
        </button>
        
        <div className="examples">
          {exampleDataList.map((example, index) => (
            <button
              key={index}
              onClick={() => handleExampleClick(example)}
              className={`example-btn ${currentData.m === example.m && currentData.n === example.n ? 'active' : ''}`}
            >
              {example.label}
            </button>
          ))}
        </div>
      </div>
      
      {error && <div className="error-message">{error}</div>}
    </div>
  );
}
