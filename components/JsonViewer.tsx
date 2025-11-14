
import React from 'react';

interface JsonViewerProps {
  jsonString: string;
}

const JsonViewer: React.FC<JsonViewerProps> = ({ jsonString }) => {
  try {
    const jsonObject = JSON.parse(jsonString);
    const formattedJson = JSON.stringify(jsonObject, null, 2);

    return (
      <div className="bg-gray-800 p-3 rounded-md text-sm w-full overflow-x-auto">
        <pre>
          <code>{formattedJson}</code>
        </pre>
      </div>
    );
  } catch (error) {
    // If parsing fails, just display the original string.
    // This can happen if the model's output isn't perfect JSON despite the prompt.
    return <p className="whitespace-pre-wrap text-red-400">{jsonString}</p>;
  }
};

export default JsonViewer;
