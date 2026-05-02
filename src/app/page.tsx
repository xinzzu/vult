"use client";

import { useState, useRef } from "react";
import Image from "next/image";

type VultStatus = "SYSTEM_IDLE" | "SYSTEM_THINKING" | "SYSTEM_CONSTRUCTING";

interface BlueprintResult {
  project_name: string;
  system_analysis: string;
  tech_stack: string[];
  database_schema_preview: string[];
  execution_roadmap: string[];
}

const STATUS_CONFIG: Record<
  VultStatus,
  { label: string; color: string; bg: string; description: string }
> = {
  SYSTEM_IDLE: {
    label: "[SYSTEM_IDLE]",
    color: "text-black",
    bg: "bg-white",
    description: "Ready for blueprint input",
  },
  SYSTEM_THINKING: {
    label: "[SYSTEM_THINKING]",
    color: "text-yellow-900",
    bg: "bg-[#FFD700]",
    description: "Analyzing project constraints...",
  },
  SYSTEM_CONSTRUCTING: {
    label: "[SYSTEM_CONSTRUCTING]",
    color: "text-pink-900",
    bg: "bg-[#FF69B4]",
    description: "Constructing JSON blueprint...",
  },
};

const EXAMPLE_PROMPTS = [
  "A fintech dashboard that tracks high-net-worth portfolios with real-time risk alerts and automated rebalancing suggestions.",
  "A social platform for exclusive art collectors to auction, trade, and verify ownership of physical and digital art pieces using blockchain.",
  "An AI-powered personal CRM for entrepreneurs that automatically logs meetings, tracks investor relations, and forecasts deal pipelines.",
];

export default function Home() {
  const [prompt, setPrompt] = useState("");
  const [status, setStatus] = useState<VultStatus>("SYSTEM_IDLE");
  const [result, setResult] = useState<BlueprintResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  const handleGenerate = async () => {
    if (!prompt.trim() || status !== "SYSTEM_IDLE") return;

    setError(null);
    setResult(null);
    setStatus("SYSTEM_THINKING");

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: prompt.trim() }),
      });

      setStatus("SYSTEM_CONSTRUCTING");

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Blueprint generation failed");
      }

      // Small delay so the user sees the CONSTRUCTING state
      await new Promise((r) => setTimeout(r, 600));

      setResult(data);

      // Scroll to result
      setTimeout(() => {
        resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error occurred");
    } finally {
      setStatus("SYSTEM_IDLE");
    }
  };

  const handleLoadExample = () => {
    const random = EXAMPLE_PROMPTS[Math.floor(Math.random() * EXAMPLE_PROMPTS.length)];
    setPrompt(random);
  };

  const currentStatus = STATUS_CONFIG[status];
  const isLoading = status !== "SYSTEM_IDLE";

  return (
    <div className="flex flex-1 flex-col">
      {/* Top Status Bar */}
      <div className="border-b-4 border-black bg-white px-6 py-3">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <span className="font-heading text-lg font-black tracking-wider">
            VULT<span className="text-[#FF69B4]">.</span>
          </span>
          <div
            className={`flex items-center gap-3 border-4 border-black px-4 py-2 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-colors duration-300 ${currentStatus.bg}`}
          >
            <span
              className={`inline-block h-3 w-3 rounded-full border-2 border-black ${
                isLoading ? "animate-status-pulse bg-[#FFD700]" : "bg-green-400"
              }`}
            />
            <span className="font-mono text-xs font-bold">
              {currentStatus.label}
            </span>
          </div>
        </div>
      </div>

      {/* Hero Section */}
      <div className="flex flex-1 items-start justify-center px-6 py-12">
        <main className="w-full max-w-6xl">
          <section className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr]">
            {/* Left Column — Input */}
            <div className="flex flex-col gap-8">
              <div
                className={`inline-flex w-fit items-center gap-3 border-4 border-black px-4 py-2 text-sm font-bold uppercase tracking-[0.2em] shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] transition-colors duration-300 ${currentStatus.bg}`}
              >
                <span className="font-mono">{currentStatus.label}</span>
                <span>Blueprint Engine</span>
              </div>

              <div className="space-y-4">
                <h1 className="font-heading text-4xl font-black leading-tight sm:text-5xl lg:text-6xl">
                  VULT builds your product blueprint from raw intent.
                </h1>
                <p className="max-w-2xl text-lg leading-8">
                  Not a chatbot. VULT is the Brutal Architect that outputs
                  structured project plans, tech stacks, and execution roadmaps
                  in strict JSON.
                </p>
              </div>

              {/* Input Card */}
              <div className="border-4 border-black bg-white p-6 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
                <div className="flex items-center justify-between gap-4">
                  <div className="space-y-1">
                    <p className="font-mono text-sm">Blueprint Generator</p>
                    <p className="text-base font-semibold">
                      Describe the system you want VULT to construct.
                    </p>
                  </div>
                  <span className="font-mono text-xs">JSON only</span>
                </div>
                <textarea
                  id="blueprint-input"
                  className="mt-4 h-44 w-full resize-none border-4 border-black bg-[#FFF6C1] p-4 font-mono text-sm shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] transition-shadow focus:shadow-[6px_6px_0px_0px_rgba(255,105,180,1)] focus:outline-none disabled:opacity-60"
                  placeholder="Example: A fintech dashboard that tracks high-net-worth portfolios with real-time risk alerts..."
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  disabled={isLoading}
                />
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <button
                    id="generate-btn"
                    className="border-4 border-black bg-[#FF69B4] px-6 py-3 text-sm font-bold uppercase tracking-[0.2em] shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] transition-all active:translate-x-[2px] active:translate-y-[2px] active:shadow-none disabled:opacity-50 disabled:active:translate-x-0 disabled:active:translate-y-0 disabled:active:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]"
                    type="button"
                    onClick={handleGenerate}
                    disabled={isLoading || !prompt.trim()}
                  >
                    {isLoading ? (
                      <span className="flex items-center gap-2">
                        <span className="inline-block h-4 w-4 animate-spin border-2 border-black border-t-transparent" />
                        Processing...
                      </span>
                    ) : (
                      "Generate Blueprint"
                    )}
                  </button>
                  <button
                    id="example-btn"
                    className="border-4 border-black bg-white px-5 py-3 text-xs font-bold uppercase tracking-[0.2em] shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] transition-all active:translate-x-[2px] active:translate-y-[2px] active:shadow-none disabled:opacity-50"
                    type="button"
                    onClick={handleLoadExample}
                    disabled={isLoading}
                  >
                    Load Example
                  </button>
                </div>
              </div>

              {/* Error Display */}
              {error && (
                <div className="animate-slide-up border-4 border-black bg-red-100 p-4 font-mono text-sm text-red-800 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
                  <span className="font-bold">[ERROR]</span> {error}
                </div>
              )}

              {/* Feature Cards */}
              <div className="grid gap-4 sm:grid-cols-3">
                {[
                  { title: "Schema preview", icon: "◧" },
                  { title: "Tech stack selection", icon: "⚙" },
                  { title: "Execution roadmap", icon: "▶" },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="border-4 border-black bg-white p-4 text-sm font-semibold shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] transition-transform hover:-translate-y-1 hover:shadow-[8px_12px_0px_0px_rgba(0,0,0,1)]"
                  >
                    <span className="mr-2 text-lg">{item.icon}</span>
                    {item.title}
                  </div>
                ))}
              </div>
            </div>

            {/* Right Column — Character */}
            <div className="flex flex-col items-center gap-6">
              <div className="w-full border-4 border-black bg-white p-6 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs">
                    VULT // The Brutal Architect
                  </span>
                  <span
                    className={`border-2 border-black px-3 py-1 text-xs font-bold transition-colors duration-300 ${
                      isLoading
                        ? "bg-[#FFD700] text-black"
                        : "bg-black text-white"
                    }`}
                  >
                    {currentStatus.label}
                  </span>
                </div>

                {/* Character Portrait */}
                <div
                  className={`mt-6 grid place-items-center border-4 border-black p-4 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] transition-colors duration-500 ${
                    status === "SYSTEM_THINKING"
                      ? "bg-[#FFD700]"
                      : status === "SYSTEM_CONSTRUCTING"
                      ? "bg-[#FF69B4]"
                      : "bg-[#FFD700]"
                  }`}
                >
                  <div
                    className={`relative grid w-full place-items-center overflow-hidden border-4 border-black bg-white ${
                      isLoading ? "animate-subtle-pulse" : ""
                    }`}
                  >
                    <Image
                      src="/vult-character.png"
                      alt="VULT — The Brutal Architect"
                      width={400}
                      height={400}
                      className="h-auto w-full object-contain"
                      priority
                    />
                  </div>
                </div>

                {/* Dynamic Status Indicator */}
                <div className="mt-6 grid gap-2">
                  {(
                    Object.entries(STATUS_CONFIG) as [
                      VultStatus,
                      (typeof STATUS_CONFIG)[VultStatus]
                    ][]
                  ).map(([key, config]) => {
                    const isActive = status === key;
                    return (
                      <div
                        key={key}
                        className={`flex items-center justify-between border-4 border-black px-4 py-3 transition-all duration-300 ${
                          isActive
                            ? `${config.bg} scale-[1.03] shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] animate-subtle-pulse`
                            : `${config.bg} opacity-60 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]`
                        }`}
                      >
                        <span className={`font-mono text-xs ${isActive ? "font-bold" : ""}`}>
                          {isActive ? "▸ " : "  "}
                          {config.label}
                        </span>
                        <span className={`text-xs ${isActive ? "font-bold" : "font-medium"}`}>
                          {config.description}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="w-full border-4 border-black bg-white p-4 text-sm font-semibold shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
                AI output is constrained to structured JSON fields only. No
                greetings.
              </div>
            </div>
          </section>

          {/* Blueprint Result Section */}
          {result && (
            <section ref={resultRef} className="mt-16 animate-slide-up">
              <div className="mb-8 flex items-center gap-4">
                <h2 className="font-heading text-3xl font-black sm:text-4xl">
                  Blueprint Output
                </h2>
                <div className="h-1 flex-1 border-t-4 border-black" />
                <span className="font-mono text-xs">[COMPLETE]</span>
              </div>

              <div className="grid gap-6 lg:grid-cols-2">
                {/* Project Name */}
                <div className="border-4 border-black bg-[#FFD700] p-6 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] lg:col-span-2">
                  <p className="font-mono text-xs uppercase tracking-widest">
                    Project Name
                  </p>
                  <h3 className="mt-2 font-heading text-2xl font-black sm:text-3xl">
                    {result.project_name}
                  </h3>
                </div>

                {/* System Analysis */}
                <div className="border-4 border-black bg-white p-6 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] lg:col-span-2">
                  <p className="font-mono text-xs uppercase tracking-widest">
                    System Analysis
                  </p>
                  <p className="mt-3 text-base leading-7">
                    {result.system_analysis}
                  </p>
                </div>

                {/* Tech Stack */}
                <div className="border-4 border-black bg-white p-6 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
                  <p className="font-mono text-xs uppercase tracking-widest">
                    Tech Stack
                  </p>
                  <div className="mt-4 flex flex-wrap gap-3">
                    {result.tech_stack.map((tech, i) => (
                      <span
                        key={i}
                        className="border-4 border-black bg-[#FF69B4] px-4 py-2 text-sm font-bold shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Database Schema */}
                <div className="border-4 border-black bg-white p-6 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
                  <p className="font-mono text-xs uppercase tracking-widest">
                    Database Schema Preview
                  </p>
                  <div className="mt-4 space-y-3">
                    {result.database_schema_preview.map((schema, i) => (
                      <div
                        key={i}
                        className="border-4 border-black bg-[#FFF6C1] p-3 font-mono text-xs shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]"
                      >
                        {schema}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Execution Roadmap */}
                <div className="border-4 border-black bg-white p-6 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] lg:col-span-2">
                  <p className="font-mono text-xs uppercase tracking-widest">
                    Execution Roadmap
                  </p>
                  <div className="mt-4 space-y-3">
                    {result.execution_roadmap.map((step, i) => (
                      <div
                        key={i}
                        className="flex items-start gap-4 border-4 border-black bg-white p-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]"
                      >
                        <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center border-4 border-black bg-[#FFD700] font-heading text-lg font-black">
                          {i + 1}
                        </span>
                        <p className="pt-1 text-sm font-semibold leading-6">
                          {step}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Raw JSON Toggle */}
              <details className="mt-6 border-4 border-black bg-white shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
                <summary className="cursor-pointer px-6 py-4 font-mono text-sm font-bold uppercase tracking-widest hover:bg-gray-50">
                  ▸ View Raw JSON Output
                </summary>
                <pre className="overflow-x-auto border-t-4 border-black bg-[#1a1a1a] p-6 font-mono text-xs leading-6 text-green-400">
                  {JSON.stringify(result, null, 2)}
                </pre>
              </details>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
