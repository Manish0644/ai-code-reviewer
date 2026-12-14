# AI Code Reviewer v2.0

An AI-powered code review platform built using React, Node.js, Express, and Google Gemini AI. It identifies bugs, security vulnerabilities, performance issues, generates corrected code, and provides AI-based validation.

## Live Demo

[Launch AI Code Reviewer](https://ai-code-reviewer-9p3b.onrender.com/)

> This application uses the free tier of the Gemini API and Render hosting. Response times may vary depending on server load and API quota availability.

## Key Features

### Prompt Engineering
- Zero-Shot Prompting
- Static Few-Shot Prompting
- Dynamic Few-Shot Prompting
- System Prompt Architecture
- Prompt Chaining
- Reflection and Self-Critique
- Structured Output Generation

### Semantic Retrieval
- Gemini Embeddings
- 768-Dimensional Vector Representation
- Cosine Similarity
- Top-K Semantic Search
- In-Memory Embedding Index
- Embedding Caching
- Dynamic Example Selection

### Code Review Modes

| Feature | Fast Review | Deep Review |
|---|---|---|
| Generation Stages | 1 | 3 |
| Thinking Level | LOW | MEDIUM |
| Code Analysis | Yes | Yes |
| Code Correction | Yes | Yes |
| AI Validation | Same-call | Separate stage |

### Code Analysis
- Bug Detection
- Security Vulnerability Detection
- Performance Optimization
- Code Readability Analysis
- Time and Space Complexity Analysis
- Code Quality Scoring
- Automatic Code Correction
- AI-Based Validation

### LLM Performance Analytics
- Input Token Tracking
- Output Token Tracking
- Thinking Token Tracking
- Total Token Consumption
- Token Distribution Visualization
- Stage-wise Performance Metrics
- Generation Attempt Tracking
- Prompt Preparation Time
- Total Execution Time

### Automated Prompt Evaluation
- Labeled Evaluation Dataset
- Prompt Strategy Comparison
- Precision, Recall and F1 Score
- True Positive and False Negative Tracking
- Unmatched Finding Detection
- Token Consumption Comparison
- Latency Comparison
- Prompt Injection Testing
- Evaluation Report Preservation

### Multi-Turn Conversation
- Follow-up Questions
- Context-Aware Code Discussion
- Conversation History Management
- Code Explanation and Complexity Discussion

### Reliability and Security
- Automatic Retry Mechanism
- Exponential Backoff with Jitter
- Configured Request Timeouts
- Gemini API Quota and Rate Limit Error Handling
- No Application-Level Hourly Request Limit
- Request Validation
- Zod Schema Validation
- Prompt Injection Guardrails
- Environment Variable Management

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Tailwind CSS, Vite |
| Backend | Node.js, Express.js |
| LLM | Google Gemini AI |
| AI SDK | Google GenAI SDK |
| Embeddings | Gemini Embedding Model |
| Validation | Zod |
| Icons | Lucide React |
| Testing | Node.js Test Runner |
| Deployment | Render |
| Version Control | Git, GitHub |

## System Architecture

```mermaid
flowchart TD
    A[React Frontend] --> B[Express REST API]
    B --> C[Validation and Rate Limiting]
    C --> D[Review Service]
    D --> E[Prompt Strategy Selection]
    E --> F[Zero-Shot]
    E --> G[Static Few-Shot]
    E --> H[Dynamic Few-Shot]
    H --> I[Gemini Embeddings]
    I --> J[Cosine Similarity and Top-K Retrieval]
    J --> K[Prompt Builder]
    F --> K
    G --> K
    K --> L[Gemini Generation Service]
    L --> M[Structured Output Validation]
    M --> N[Code Review Results]
    M --> O[Performance Metrics]
    N --> P[Multi-Turn Code Discussion]
    Q[Local Evaluation Engine] --> D
    Q --> R[Evaluation Report]
    R --> S[Evaluation Dashboard]
```

## Prompt Engineering Strategies

### Zero-Shot

Reviews source code using system instructions without reference examples.

### Static Few-Shot

Includes five predefined examples of bugs, vulnerabilities, performance issues, and correct code.

### Dynamic Few-Shot

Retrieves the three most semantically relevant examples using Gemini embeddings and cosine similarity.

Reference embeddings are cached in server memory to reduce repeated embedding requests.

## Initial Evaluation Results

Model: `gemini-3.8-flash`

Review Mode: Fast Review

Evaluation Date: December 13, 2026

| Strategy | Precision | Recall | F1 Score | Tokens | Latency |
|---|---:|---:|---:|---:|---:|
| Zero-Shot | 50% | 100% | 66.67% | 830 | 41.98s |
| Static Few-Shot | 100% | 100% | 100% | 1234 | 11.67s |
| Dynamic Few-Shot | 100% | 100% | 100% | 1155 | 14.73s |

Evaluation coverage: 3 out of 9 planned evaluations.

The initial experiment completed one labeled boundary-condition test case for each prompting strategy. Remaining evaluations were interrupted by Gemini API rate limits.

These preliminary results do not establish general model accuracy. Evaluation uses keyword-based matching, and unmatched findings require manual verification. Embedding token usage is excluded.

## Evaluation Metrics

- Precision = TP / (TP + FP)
- Recall = TP / (TP + FN)
- F1 Score = 2TP / (2TP + FP + FN)

## Project Structure

```text
ai-code-reviewer/
├── backend/
│   ├── controllers/
│   ├── datasets/
│   ├── middleware/
│   ├── prompts/
│   ├── schemas/
│   ├── services/
│   └── utils/
├── frontend/
│   ├── public/
│   └── src/
│       ├── components/
│       └── App.jsx
├── scripts/
│   └── evaluate.js
├── tests/
│   └── v2.test.js
├── server.js
├── package.json
├── .gitignore
└── README.md
```

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/health | Application health check |
| GET | /api/test | Gemini connection test (development only) |
| POST | /api/review | AI-powered code review |
| POST | /api/followup | Context-aware follow-up discussion |

## Local Installation

### Clone Repository

```bash
git clone https://github.com/Manish0644/ai-code-reviewer.git
cd ai-code-reviewer
```

### Install Dependencies

```bash
npm install
npm install --prefix frontend
```

### Configure Environment Variables

Create a `.env` file in the root directory:

```env
GEMINI_API_KEY=XXXXXXXXXXXXXXXX
GEMINI_MODEL=gemini-3.8-flash
PORT=5000
NODE_ENV=development
```

Never commit your API key or `.env` file.

### Run Development Server

Backend:

```bash
npm start
```

Frontend, in a separate terminal:

```bash
cd frontend
npm run dev
```

Frontend URL: http://localhost:5173

### Production Build

```bash
npm run build
npm start
```

Application URL: http://localhost:5000

## Automated Testing

```bash
node --test tests/v2.test.js
```

### Verified Unit Tests

- Cosine Similarity
- Temporary API Error Retry
- Quota Error Handling
- Maximum Retry Attempts
- Evaluation Scoring
- Duplicate Prediction Handling
- Structured Output Score Validation

Unit test result: 7/7 passed.

## Run Prompt Evaluation

Full evaluation:

```bash
node scripts/evaluate.js
```

Quick prompt injection evaluation:

```bash
node scripts/evaluate.js --quick
```

After evaluation:

```bash
npm run build --prefix frontend
```

Evaluation results are saved in:

`frontend/public/evaluation-results.json`

The frontend dashboard displays the saved report without making additional LLM requests.

## Known Limitations

- Gemini free-tier API rate limits.
- Variable model response latency.
- Small experimental evaluation dataset.
- Keyword-based evaluation rather than comprehensive semantic assessment.
- Prompt injection protection is not guaranteed.
- Conversation history is temporary.
- Generated code is not executed in a sandbox.
- AI validation does not guarantee code correctness.
- Embedding token consumption is not included in generation metrics.
- Full evaluation, live prompt injection testing, final Deep Review metrics verification, and multi-turn integration testing remain pending.

## Learning Outcomes

This project demonstrates practical implementation of:

- Advanced Prompt Engineering
- Zero-Shot and Few-Shot Learning
- Embedding-Based Semantic Retrieval
- Retrieval-Augmented Prompting
- LLM Orchestration
- Prompt Chaining and Reflection
- Structured AI Output
- LLM Evaluation and Observability
- Token Usage Optimization
- Conversation Context Management
- AI Application Reliability
- Prompt Injection Mitigation

## Author

**Diwakar Kumar**

B.Tech — NIT Rourkela

[GitHub](https://github.com/Manish0644)

## Version

AI Code Reviewer v2.0