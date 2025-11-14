
import React, { useState } from 'react';

interface InputBarProps {
  onSubmit: (input: string) => void;
  isLoading: boolean;
}

const InputBar: React.FC<InputBarProps> = ({ onSubmit, isLoading }) => {
  const [input, setInput] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim()) {
      onSubmit(input);
      setInput('');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex items-center space-x-2">
      <input
        type="text"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="Ask a question about the report..."
        disabled={isLoading}
        className="flex-1 p-3 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:outline-none placeholder-gray-400 disabled:opacity-50"
      />
      <button
        type="submit"
        disabled={isLoading}
        className="px-6 py-3 bg-cyan-600 hover:bg-cyan-700 disabled:bg-cyan-800 disabled:cursor-not-allowed rounded-lg font-semibold transition-colors duration-200"
      >
        {isLoading ? 'Thinking...' : 'Send'}
      </button>
    </form>
  );
};

export default InputBar;
