---
title: "Rakshak Edge"
shortDescription: "Turns emergency SMS into structured triage data using a LangGraph state machine with LLM-as-judge verification."
association: "Personal Project"
timeFrame: "Jul 2026"
role: "AI/ML Engineer"
techStack:
  [
    "Python",
    "LangGraph",
    "LangChain",
    "FastAPI",
    "Pydantic",
    "Ollama",
    "Docker",
    "AsyncIO",
    "Rich",
  ]
steps: ["Text", "Parse", "Verify", "Prioritize"]
featuredImage: ""
githubUrl: "https://github.com/dsbarik/rakshak-edge"
liveUrl: "https://rakshak-edge.fastapicloud.dev"
isPublished: true
order: 1
---

## Overview

Rakshak Edge is an **agentic disaster message triage system**. It turns raw emergency SMS into structured triage data. During disasters, aid organizations get thousands of chaotic text messages. Rakshak Edge processes them through a LangGraph state machine. It parses the intent, extracts hazards and resource needs, verifies outputs with an LLM-as-judge gate, and computes urgency priorities. It supports Hindi, English, and Hinglish for the Indian subcontinent. Downstream logistics systems can act immediately on verified, prioritized requests.

## Results

- **98.1% agreement on intent and 92.5% on hazards**[^labels]
- **0.4 retries per message**[^retries] on average
- **6 of 53 messages**[^limit-judge] still fail verification
- **53 golden test messages**, synthetic plus real earthquake reports, covering 10 disaster types across the Indian subcontinent
- **Subset matching evaluation** instead of exact match for multi-label extraction. Predicting `[FOOD, WATER]` when golden has `[FOOD, WATER, SHELTER]` is partially correct.

## Problem

During large-scale disasters, humanitarian organizations get flooded with unstructured SMS messages from affected populations. Human triage does not scale. Operators get overwhelmed. Messages get buried. Critical requests for food, water, or medical help can go unnoticed for hours. Existing solutions cannot handle code-switched languages like Hindi-English mixing. They cannot verify their own outputs for hallucinations. They cannot prioritize messages by urgency. Rakshak Edge solves this with agentic AI for disaster response.

## Approach

The system is built as a **LangGraph state machine** with four pipeline nodes connected in a parse-verify-retry loop:

- **Parse Node**: Classifies each message's intent as `REQUEST`, `OFFER`, or `OTHER`. Extracts structured entities like hazards (earthquake, flood, fire) and resources (food, water, medical help). Each entity gets a severity level from 1 to 4.
- **Verify Node**: An LLM-as-judge QA gate that checks for contradictions, wrong intent classification, spurious categories, and hazard/resource confusion. It is designed to be conservative. It only flags clear errors to avoid false rejections.
- **Retry Loop**: When verification fails, the system loops back to Parse with accumulated context. Configurable max attempts (default 3) prevents infinite waste while giving the LLM a chance to correct itself.
- **Prioritize Node**: Computes an overall priority (`LOW` / `HIGH` / `CRITICAL`) from the intent type and maximum severity across all extracted entities.

Key design decisions included choosing **LangGraph over raw LangChain** for explicit state transitions. We used a **conservative verifier**. Earlier versions wasted around 80% of retries by over-demanding severity upgrades. We used **config-driven model swapping**. All model parameters live in a single YAML file. You can swap between `phi4-mini`, `gemma4`, or `minimax-m3` without touching pipeline code.

## Features

- **Multilingual support** for Hindi, English, and Hinglish (real-world code-switching)
- **Configurable verification retry** (max 3 attempts) with accumulated context across loops
- **FastAPI server** with `/triage` and `/health` endpoints for easy integration
- **Docker containerized** for one-command deployment anywhere

## Technical details

The project is organized into a clean modular structure:

- `src/rakshak_edge/` is the Core pipeline. It contains the LangGraph state machine, nodes, prompts, Pydantic schemas, config loader, LLM client, and CLI.
- `src/app/` is the FastAPI web server with web UI. It has a triage endpoint and health check.
- `scripts/` handles synthetic data generation, golden annotation via cloud LLM (async concurrent), and the golden comparison engine. The 53 India-focused test messages mix synthetic messages with real earthquake reports.
- `data/golden/` stores reference annotations and comparison reports.
- `configs/base.yaml` is the single YAML file for all model and node configuration.

The golden annotation pipeline uses `asyncio.Semaphore` (4 concurrent workers) for fast iteration. The comparison engine supports both exact match and subset matching strategies, with per-category precision/recall breakdowns.

## Learnings

This project deepened my understanding of **agentic AI architectures**. I learned how state machines like LangGraph can model real-world workflows with explicit verification loops. The biggest lesson was about **verifier design**. Being conservative rather than aggressive dramatically reduced wasted retries while still catching genuine hallucinations. I also gained practical experience with **async concurrent evaluation pipelines** and **config-driven LLM swapping** for rapid experimentation. Building a production-grade FastAPI server around an AI agent was a great challenge. The multilingual aspect with Hindi-English code-switching was a valuable lesson in prompt engineering for low-resource language scenarios.

[^labels]: Compared with labels from an independent model family.
[^retries]: The judge sends a message back for another read, up to three attempts.
[^limit-judge]: 6 of 53 test messages still fail the judge's check.
