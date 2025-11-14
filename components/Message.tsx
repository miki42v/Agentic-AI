
import React from 'react';
import { ChatMessage } from '../types';
import LoadingSpinner from './LoadingSpinner';
import JsonViewer from './JsonViewer';

interface MessageProps {
  message: ChatMessage;
  isLoading?: boolean;
}

const isJsonString = (str: string): boolean => {
  try {
    JSON.parse(str);
  } catch (e) {
    return false;
  }
  return true;
};

const Message: React.FC<MessageProps> = ({ message, isLoading = false }) => {
  const isAgent = message.role === 'agent';
  const isJson = isAgent && isJsonString(message.content);

  const bubbleClasses = isAgent
    ? 'bg-gray-700 text-white'
    : 'bg-cyan-600 text-white';

  const containerClasses = isAgent ? 'justify-start' : 'justify-end';

  return (
    <div className={`flex ${containerClasses}`}>
      <div
        className={`max-w-xs md:max-w-2xl px-4 py-3 rounded-lg shadow-md ${bubbleClasses}`}
      >
        {isLoading ? (
          <LoadingSpinner />
        ) : isJson ? (
          <JsonViewer jsonString={message.content} />
        ) : (
          <p className="whitespace-pre-wrap">{message.content}</p>
        )}
      </div>
    </div>
  );
};

export default Message;
