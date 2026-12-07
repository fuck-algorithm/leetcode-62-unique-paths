import { useEffect, useMemo, useState } from 'react';
import { Highlight, themes } from 'prism-react-renderer';
import type { CodeLanguage, AlgorithmStep } from '../../types';
import { algorithmCodes, getLineHighlightForStep } from '../../utils/codeData';
import './CodePanel.css';

interface CodePanelProps {
  currentStep: AlgorithmStep | null;
}

const languageMap: Record<CodeLanguage, string> = {
  java: 'java',
  python: 'python',
  golang: 'go',
  javascript: 'javascript',
};

export function CodePanel({ currentStep }: CodePanelProps) {
  const [selectedLanguage, setSelectedLanguage] = useState<CodeLanguage>(() => {
    try {
      const saved = localStorage.getItem('codeLanguage');
      return saved === 'python' || saved === 'golang' || saved === 'javascript' ? saved : 'java';
    } catch { return 'java'; }
  });

  useEffect(() => {
    try { localStorage.setItem('codeLanguage', selectedLanguage); } catch { /* 存储不可用时不影响代码面板 */ }
  }, [selectedLanguage]);

  const currentCode = useMemo(() => {
    return algorithmCodes.find(c => c.language === selectedLanguage);
  }, [selectedLanguage]);

  const highlightLines = useMemo(() => {
    if (!currentStep) return new Set<number>();
    return new Set(getLineHighlightForStep(selectedLanguage, currentStep.codeAnchor));
  }, [currentStep, selectedLanguage]);

  const variables = useMemo(() => {
    if (!currentStep) return {};
    const vars = { ...currentStep.variables };
    // 移除dp数组，因为太大了
    delete vars.dp;
    return vars;
  }, [currentStep]);

  if (!currentCode) return null;

  return (
    <div className="code-panel">
      <div className="code-header">
        <div className="language-tabs">
          {algorithmCodes.map(code => (
            <button
              key={code.language}
              aria-pressed={selectedLanguage === code.language}
              className={`language-tab ${selectedLanguage === code.language ? 'active' : ''}`}
              onClick={() => setSelectedLanguage(code.language)}
            >
              {code.displayName}
            </button>
          ))}
        </div>
      </div>
      
      <div className="code-content">
        <Highlight
          theme={themes.nightOwl}
          code={currentCode.code}
          language={languageMap[selectedLanguage]}
        >
          {({ style, tokens, getLineProps, getTokenProps }) => (
            <pre style={{ ...style, margin: 0, padding: '12px', fontSize: '12px', lineHeight: '1.5' }}>
              {tokens.map((line, i) => {
                const lineNumber = i + 1;
                const isHighlighted = highlightLines.has(lineNumber);
                const lineProps = getLineProps({ line });
                
                return (
                  <div
                    key={i}
                    {...lineProps}
                    className={`code-line ${isHighlighted ? 'highlighted' : ''}`}
                  >
                    <span className="line-number">{lineNumber}</span>
                    <span className="line-content">
                      {line.map((token, key) => (
                        <span key={key} {...getTokenProps({ token })} />
                      ))}
                    </span>
                    {isHighlighted && Object.keys(variables).length > 0 && i === tokens.length - 1 && (
                      <span className="inline-vars">
                        {/* 变量显示在最后一行高亮行 */}
                      </span>
                    )}
                  </div>
                );
              })}
            </pre>
          )}
        </Highlight>
      </div>
      
      {Object.keys(variables).length > 0 && (
        <div className="variables-panel">
          <div className="variables-title">变量状态</div>
          <div className="variables-list">
            {Object.entries(variables).map(([key, value]) => (
              <div key={key} className="variable-item">
                <span className="var-name">{key}</span>
                <span className="var-equals">=</span>
                <span className="var-value">{JSON.stringify(value)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
