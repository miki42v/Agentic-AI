import { GoogleGenAI, FunctionDeclaration, Type } from '@google/genai';
import { MARKET_RESEARCH_DOCUMENT } from '../constants';

if (!process.env.API_KEY) {
  throw new Error('API_KEY environment variable not set');
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
const model = 'gemini-2.5-flash';

// --- Tool Definitions ---

const answerQuestionDeclaration: FunctionDeclaration = {
  name: 'answer_question',
  description: 'Answers a specific question based on the provided market research document. Use this for targeted queries.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      question: {
        type: Type.STRING,
        description: 'The specific question asked by the user about the document.',
      },
    },
    required: ['question'],
  },
};

const summarizeFindingsDeclaration: FunctionDeclaration = {
  name: 'summarize_findings',
  description: 'Provides a general summary of the key findings from the market research document. Use this for broad, open-ended requests for an overview.',
};

const extractDataDeclaration: FunctionDeclaration = {
  name: 'extract_structured_data',
  description: 'Extracts key entities like company names, market shares, market size, and SWOT analysis into a structured JSON format.',
};


// --- Tool Implementations ---

async function answerQuestion(question: string): Promise<string> {
  const prompt = `
    CONTEXT:
    ---
    ${MARKET_RESEARCH_DOCUMENT}
    ---
    Based *only* on the context provided above, answer the following question: "${question}"
  `;
  const response = await ai.models.generateContent({
    model: model,
    contents: prompt,
  });
  return response.text;
}

async function summarizeFindings(): Promise<string> {
  const prompt = `
    CONTEXT:
    ---
    ${MARKET_RESEARCH_DOCUMENT}
    ---
    Please provide a concise summary of the key findings from the market research report provided above.
  `;
    const response = await ai.models.generateContent({
    model: model,
    contents: prompt,
  });
  return response.text;
}

async function extractStructuredData(): Promise<string> {
    const response = await ai.models.generateContent({
        model: model,
        contents: `Extract the specified information from the following document into a JSON object. Document: """${MARKET_RESEARCH_DOCUMENT}"""`,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    companyName: { type: Type.STRING, description: "The main company the report is about." },
                    productName: { type: Type.STRING, description: "The flagship product of the company." },
                    marketValuation: { type: Type.STRING, description: "The current valuation of the market." },
                    projectedMarketSize: { type: Type.STRING, description: "The projected market size by 2030." },
                    cagr: { type: Type.STRING, description: "The compound annual growth rate." },
                    competitors: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                name: { type: Type.STRING },
                                marketShare: { type: Type.STRING }
                            },
                             required: ["name", "marketShare"],
                        }
                    },
                    swot: {
                        type: Type.OBJECT,
                        properties: {
                            strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
                            weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
                            opportunities: { type: Type.ARRAY, items: { type: Type.STRING } },
                            threats: { type: Type.ARRAY, items: { type: Type.STRING } }
                        },
                        required: ["strengths", "weaknesses", "opportunities", "threats"],
                    }
                },
                required: ["companyName", "productName", "marketValuation", "projectedMarketSize", "cagr", "competitors", "swot"],
            }
        }
    });

  return response.text;
}

// --- Main Agent Logic ---

export async function runAgent(query: string): Promise<string> {
  // 1. Route the query to the correct tool
  const routingResponse = await ai.models.generateContent({
    model: model,
    contents: `User Query: "${query}"`,
    config: {
      tools: [{ functionDeclarations: [answerQuestionDeclaration, summarizeFindingsDeclaration, extractDataDeclaration] }],
    }
  });

  const functionCalls = routingResponse.functionCalls;
  
  if (!functionCalls || functionCalls.length === 0) {
    return "I'm sorry, I couldn't determine the best way to handle your request. Please try rephrasing it. You can ask a specific question, ask for a summary, or ask me to extract data.";
  }

  const calledFunction = functionCalls[0];

  // 2. Execute the chosen tool
  switch (calledFunction.name) {
    case 'answer_question':
      const { question } = calledFunction.args;
      // FIX: Cast `question` from `unknown` to `string` as the `answerQuestion` function expects a string. The function declaration schema ensures `question` will be a string.
      return answerQuestion((question as string) || query); // Fallback to original query
    case 'summarize_findings':
      return summarizeFindings();
    case 'extract_structured_data':
      return extractStructuredData();
    default:
      return `I'm sorry, I don't know how to use the tool: ${calledFunction.name}.`;
  }
}
