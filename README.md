
# 🚀 AI Code Reviewer

An AI-powered full-stack code review platform that identifies bugs,
detects potential security vulnerabilities, analyses algorithmic
complexity, and generates improved source code using Google Gemini AI.

## 🌐 Live Demo

### [🚀 Launch AI Code Reviewer](https://ai-code-reviewer-9p3b.onrender.com/)

> **Note:** This application uses the free tiers of Gemini API and Render.
> Initial loading and code analysis may take longer due to server cold
> starts, API limitations, and review complexity.

---

## ✨ Features

- AI-powered source code analysis
- Automated bug detection
- Security vulnerability identification
- Time and space complexity analysis
- Code quality scoring
- Severity-based issue classification
- Automatic code correction
- Reflection-based code validation
- Fast and Deep Review modes
- Multiple programming language support
- API rate limiting
- Responsive dark-themed user interface

---

## 🛠️ Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Tailwind CSS, Vite |
| Backend | Node.js, Express.js |
| AI Model | Google Gemini API |
| Schema Validation | Zod |
| API Security | Express Rate Limit |
| Version Control | Git, GitHub |
| Deployment | Render |

---

## 🧠 Generative AI Concepts Implemented

- Prompt Engineering
- Role and Persona-Based Prompting
- Context Injection
- Structured JSON Outputs
- Prompt Chaining
- Reflection and Self-Critique
- LLM Response Validation
- Latency Optimization
- Token Usage Monitoring
- API Quota Management

---

## ⚡ Fast Review vs Deep Review

| Feature | Fast Review | Deep Review |
|---|---|---|
| LLM API Calls | 1 | 3 |
| Code Analysis | ✅ | ✅ |
| Code Correction | ✅ | ✅ |
| AI Validation | Same-call | Separate call |
| Prompt Chaining | No | Yes |
| Observed Execution Time | 27.73 seconds | 142.80 seconds |

Fast Review prioritizes speed and lower API consumption,
while Deep Review performs dedicated analysis, correction,
and reflection stages.

---

## 📊 Performance Optimization

| Metric | Observed Improvement |
|---|---:|
| API Call Reduction | 66.67% |
| Latency Reduction | 80.58% |
| Speed Improvement | 5.15x |

These performance results are based on individual local
test runs using the same source code. Actual response
times may vary.

---

## 🏗️ System Architecture

```mermaid
flowchart TD
    A[React Frontend] --> B[Express REST API]
    B --> C[Rate Limiter and Input Validation]
    C --> D{Review Mode}
    D -->|Fast| E[Single Gemini API Call]
    D -->|Deep| F[Code Review]
    F --> G[Code Correction]
    G --> H[Reflection and Validation]
    E --> I[Zod Schema Validation]
    H --> I
    I --> J[Structured JSON Response]
    J --> A
```

---

## 💻 Supported Programming Languages

- JavaScript
- TypeScript
- Java
- Python
- C++

---

## 📂 Project Structure

```text
ai-code-reviewer/
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── vite.config.js
│   └── package.json
├── server.js
├── package.json
├── package-lock.json
├── .gitignore
└── README.md
```

---

## 🚀 Run Locally

### 1. Clone the repository

```bash
git clone https://github.com/Manish0644/ai-code-reviewer.git
cd ai-code-reviewer
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the root directory.

```env
GEMINI_API_KEY=XXXXXXX
GEMINI_MODEL=gemini-3.8-flash
PORT=5000
```

Generate your Gemini API key at:

https://aistudio.google.com/apikey

Never expose or commit your API key.

### 4. Build the frontend

```bash
npm run build
```

### 5. Start the application

```bash
npm start
```

Visit http://localhost:5000

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/health | Server health check |
| POST | /api/review | AI-powered code review |

---

## 🔒 Security and Reliability

- Server-side API key management
- Environment variable protection
- API rate limiting
- Request body validation
- Structured response validation using Zod
- Prompt injection mitigation instructions
- Centralized error handling

---

## ⚠️ Limitations

- Free-tier hosting and API quotas apply.
- AI-generated responses may not always be accurate.
- AI validation does not replace actual unit testing.
- Avoid submitting confidential or proprietary source code.

---

## 🔮 Future Enhancements

- Real-time progress updates using SSE
- Monaco Code Editor
- Redis Caching
- MongoDB Review History
- Automated Code Testing
- LLM Evaluation Framework
- GitHub Pull Request Integration
- Agentic AI Workflows

---

## 👨‍💻 Developer

**Diwakar Kumar**

Full-Stack Developer | Generative AI Enthusiast

[GitHub Profile](https://github.com/Manish0644)

---

⭐ If you find this project useful, consider giving it a star!
