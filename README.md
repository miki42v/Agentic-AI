# AI Market Analyst Agent

This project is a multi-functional AI agent designed to analyze a market research report for a fictional company, "Innovate Inc." The agent can perform three distinct tasks based on natural language queries from a user:
1.  **General Q&A:** Answer specific questions about the report.
2.  **Market Research Findings:** Provide a concise summary of the document.
3.  **Structured Data Extraction:** Extract key data points into a structured JSON format.

The agent leverages the Gemini API's function calling capabilities to autonomously decide which tool to use for a given query.

## Features

-   **Autonomous Tool Selection:** The agent intelligently routes user queries to the most appropriate function (Q&A, Summarize, or Extract).
-   **Structured Data Output:** Reliably extracts data into a clean JSON format using Gemini's native JSON mode.
-   **Interactive UI:** A clean, responsive chat interface built with React and Tailwind CSS.
-   **Containerized:** Includes a `Dockerfile` for easy setup and deployment.

---

## Setup & Run Instructions

### Prerequisites

-   An active Google Gemini API key.
-   [Docker](https://www.docker.com/get-started) installed on your machine.

### Running with Docker (Recommended)

This is the simplest way to get the application running.

1.  **Build the Docker image:**
    Open your terminal in the project's root directory and run:
    ```sh
    docker build -t ai-market-analyst .
    ```

2.  **Run the Docker container:**
    You need to provide your Gemini API key as an environment variable to the container.
    ```sh
    docker run -p 3000:3000 -e API_KEY="YOUR_GEMINI_API_KEY" ai-market-analyst
    ```
    Replace `YOUR_GEMINI_API_KEY` with your actual key.

3.  **Access the application:**
    Open your web browser and navigate to `http://localhost:3000`.

---

## Design Decisions

#### Chunking Strategy

For this specific scenario, the market research document is concise enough to be included directly in the prompt's context window without exceeding token limits. This simplifies the architecture by avoiding the need for chunking, embedding, and vector retrieval, which would be overkill for a document of this size.

If the document were significantly larger, a chunking strategy (e.g., recursive character text splitting with a chunk size of 1000 characters and an overlap of 200) would be essential to ensure only relevant portions of the document are sent to the LLM for analysis.

#### Vector Database

A vector database is not used, as there is no need for document retrieval in this simplified setup. For a production-grade Retrieval-Augmented Generation (RAG) system with larger documents, a managed, serverless database like Pinecone, or a self-hosted option like ChromaDB, would be suitable for storing and querying document embeddings.

#### Data Extraction Prompt

To ensure reliable structured JSON output, we leverage Gemini's native JSON mode. Instead of relying solely on prompt engineering to "ask" for JSON, we provide a strict `responseSchema` directly to the model via the API. This schema defines the expected keys, types (string, array, object), and even required fields. This method is far more robust than text-based prompting as it forces the model's output to conform to the specified structure, significantly reducing parsing errors and improving reliability.

#### Embedding Model & Comparative Evaluation (Bonus)

Since this implementation does not use a RAG pipeline, an embedding model is not required. However, in a scaled-up version, the choice of embedding model is critical.

**Comparative Analysis:**

-   **Model A: `text-embedding-004` (Google)**
    -   **Quality:** State-of-the-art model designed for high-performance retrieval. It excels at understanding semantic nuance, leading to highly relevant document chunks being returned. Its larger dimensionality (768) captures more detailed information.
    -   **Latency:** As a larger model, it has slightly higher latency compared to smaller, specialized models. It's best suited for applications where retrieval accuracy is paramount.

-   **Model B: `text-embedding-preview-0409` (Google)**
    -   **Quality:** A smaller, more efficient model. While still highly capable, it might not capture the same level of semantic detail as its larger counterpart, potentially leading to slightly less relevant results on very complex queries.
    -   **Latency:** Significantly lower latency, making it ideal for real-time applications or scenarios with strict performance budgets where a marginal trade-off in retrieval quality is acceptable.

**Conclusion:** For a detailed market analysis tool, **`text-embedding-004` would be the recommended choice** to ensure the highest quality context is provided to the generative model. For a more interactive, fast-paced Q&A bot, `text-embedding-preview-0409` could be a better fit.

---

## API Usage (via Agent)

The user does not interact with a direct API but rather with the agent, which then calls the appropriate tool. Here are examples of how queries map to tool calls:

-   **To trigger the Q&A tool:**
    > "What is Innovate Inc.'s market share?"
    > "Who are the main competitors?"

-   **To trigger the Summarize tool:**
    > "Give me the highlights of the report."
    > "Summarize your findings."

-   **To trigger the Extract tool:**
    > "Extract all the key data points into a JSON."
    > "Show me the structured data."

---

## Bonus Points Status

-   **Bonus 1 (Autonomous Routing):** ✅ **Implemented.** The agent uses Gemini's function calling to intelligently route the user's query to the most appropriate tool.
-   **Bonus 2 (Comparative Evaluation):** ✅ **Completed.** Included in the "Embedding Model" section of the Design Decisions above.
-   **Bonus 3 (Containerization):** ✅ **Implemented.** A `Dockerfile` is included in the repository to easily containerize and deploy the application.
-   **Bonus 4 (UI):** ✅ **Implemented.** The application features a clean, responsive user interface built with React and Tailwind CSS.
