
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { ChatMessage } from './types';
import { runAgent } from './services/geminiService';
import Message from './components/Message';
import InputBar from './components/InputBar';

const App: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      role: 'agent',
      content:
        'Hello! I am the AI Market Analyst for Innovate Inc. You can ask me specific questions, request a summary of my findings, or ask me to extract structured data from the report.',
    },
  ]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = useCallback(async (input: string) => {
    if (!input.trim() || isLoading) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
    };

    setMessages((prevMessages) => [...prevMessages, userMessage]);
    setIsLoading(true);

    try {
      const agentResponseContent = await runAgent(input);
      const agentMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'agent',
        content: agentResponseContent,
      };
      setMessages((prevMessages) => [...prevMessages, agentMessage]);
    } catch (error) {
      console.error('Error from Gemini Service:', error);
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'agent',
        content:
          'Sorry, I encountered an error. Please check the console for details.',
      };
      setMessages((prevMessages) => [...prevMessages, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  }, [isLoading]);

  return (
    <div className="flex flex-col h-screen bg-gray-900 text-white font-sans">
      <header className="bg-gray-800 p-4 border-b border-gray-700 shadow-lg">
        <h1 className="text-xl md:text-2xl font-bold text-center text-cyan-400">
          AI Market Analyst Agent
        </h1>
        <p className="text-center text-sm text-gray-400 mt-1">
          Powered by Gemini Function Calling
        </p>
      </header>
      <main className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4">
        {messages.map((msg) => (
          <Message key={msg.id} message={msg} />
        ))}
        {isLoading && (
          <Message
            message={{ id: 'loading', role: 'agent', content: '' }}
            isLoading={true}
          />
        )}
        <div ref={messagesEndRef} />
      </main>
      <footer className="p-4 bg-gray-900 border-t border-gray-700">
        <InputBar onSubmit={handleSubmit} isLoading={isLoading} />
      </footer>
    </div>
  );
};

export default App;
