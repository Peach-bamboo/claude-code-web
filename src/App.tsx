import { useEffect, useState, useRef, useCallback, type FormEvent } from 'react';
import { CommandRegistry } from './commands/registry';
import { createHelpCommand, clearCommand, echoCommand, dangerCommand } from './commands/builtins';
import { ConfirmModal } from './components/ConfirmModal';

const registry = new CommandRegistry();
// 注意顺序：先创建 help 命令，因为它需要 registry
registry.register(createHelpCommand(registry));
registry.register(clearCommand);
registry.register(echoCommand);
registry.register(dangerCommand);

registry.register({
  name: 'wait',
  description: 'wait 1 second',
  handler: async () => {
    await new Promise(r => setTimeout(r, 1000));
    console.log('done waiting');
  }
});

function App() {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState<string[]>([]);
  const [confirmState, setConfirmState] = useState<{
    message: string;
    resolve: (value: boolean) => void;
  } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const outputEndRef = useRef<HTMLDivElement>(null);

  const addOutput = (line: string) => {
    setOutput(prev => [...prev, line]);
  };

  // 捕获 console.log
  useEffect(() => {
    const originalLog = console.log;
    console.log = (...args) => {
      originalLog(...args);
      addOutput(args.map(arg => String(arg)).join(' '));
    };
    return () => { console.log = originalLog; };
  }, []);

  // 监听清空事件
  useEffect(() => {
    const onClear = () => setOutput([]);
    window.addEventListener('claude:clear', onClear);
    return () => window.removeEventListener('claude:clear', onClear);
  }, []);

  // 新增输出时自动滚动到底部
  useEffect(() => {
    outputEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [output]);

  // 提供给命令系统的 confirm 函数
  const confirm = useCallback((message: string): Promise<boolean> => {
    return new Promise((resolve) => {
      setConfirmState({ message, resolve });
    });
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!input.trim() || confirmState) return;
    addOutput(`> ${input}`);
    const result = await registry.execute(input, { confirm });
    if (!result.success && result.error) {
      addOutput(`Error: ${result.error}`);
    }
    setInput('');
    inputRef.current?.focus();
  };

  // 用户点击确认/取消时的处理
  const handleConfirm = (value: boolean) => {
    if (confirmState) {
      confirmState.resolve(value);
      setConfirmState(null);
    }
  };

  useEffect(() => {
    if (confirmState) {
      inputRef.current?.blur();
    } else {
      inputRef.current?.focus();
    }
  }, [confirmState]);

  return (
    <div className="min-h-screen bg-gray-900 text-white p-4">
      <div className="max-w-3xl mx-auto bg-gray-800 rounded-lg p-4">
        <div className="h-96 overflow-y-auto font-mono text-sm text-left">
          {output.map((line, i) => (
            <div key={i} className="border-b border-gray-700 py-1 whitespace-pre-wrap">
              {line}
            </div>
          ))}
          <div ref={outputEndRef} />
        </div>
        <form onSubmit={handleSubmit} className="mt-4 flex gap-2">
          <span className="text-green-400">$</span>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={!!confirmState}
            className="flex-1 bg-gray-700 px-2 py-1 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 disabled:opacity-60 disabled:cursor-not-allowed"
            autoFocus
          />
        </form>
      </div>
      {confirmState && (
        <ConfirmModal
          message={confirmState.message}
          onConfirm={() => handleConfirm(true)}
          onCancel={() => handleConfirm(false)}
        />
      )}
    </div>
  );
}

export default App;