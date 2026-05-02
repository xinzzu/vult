# 🏗️ VULT — The Brutal Architect

![VULT Application Preview](/public/vult-character.png)

VULT is an AI-centric "System Architect" application that translates raw project ideas into structured JSON blueprints. It features a bold, high-contrast Neobrutalist design.

**Built for: Wealthy People Stage 2 - Web & AI Creativity Challenge**

## ✨ Features

- **Strict JSON Output**: VULT enforces strict structured outputs (no conversational text). It generates comprehensive blueprints including:
  - Project Name
  - System Analysis
  - Tech Stack Recommendations
  - Database Schema Preview
  - Execution Roadmap
- **Neobrutalist UI**: Hard shadows, thick borders (`border-4 border-black`), striking color palette (`#FFD700`, `#FF69B4`), and a high-contrast layout.
- **Dynamic AI Status Engine**: Visual state transitions (`[SYSTEM_IDLE]`, `[SYSTEM_THINKING]`, `[SYSTEM_CONSTRUCTING]`) mapped to the API fetch lifecycle.
- **Auto-Model Fallback**: Connects to the OpenRouter API with a smart fallback mechanism that iterates through multiple free LLMs (Gemma, Qwen, Nemotron) to ensure high reliability.

## 🛠️ Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4
- **Fonts**: Archivo Black (Headings) & JetBrains Mono (Data/Mono)
- **AI Integration**: OpenRouter API (`openrouter/auto`, `google/gemma-4-31b-it:free`, etc.)

## 🚀 Getting Started

### 1. Clone the repository
```bash
git clone https://github.com/xinzzu/vult.git
cd vult
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Setup Environment Variables
Create a `.env.local` file in the root of your project:
```bash
# ═══════════════════════════════════════════════════════════
# VULT — API Configuration (OpenRouter FREE)
# ═══════════════════════════════════════════════════════════

OPENROUTER_API_KEY=your_openrouter_api_key_here
```
*(Get a free key from [OpenRouter](https://openrouter.ai/keys))*

### 4. Run the Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) with your browser to see VULT in action.

## 🤖 System Identity

VULT is not a chatbot. It acts exclusively as a blueprint engine. The application utilizes system prompts and strict JSON schema enforcement to guarantee consistent, high-quality architectural outputs without any conversational fluff.
