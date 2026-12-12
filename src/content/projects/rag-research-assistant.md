---
title: "RAG Research Assistant"
shortDescription: "A local Retrieval-Augmented Generation system for scientific documents with OCR support for formulas, tables, and figures."
association: "Personal"
timeFrame: "Nov 2025 - Dec 2025"
role: "ML Engineer"
techStack: ["Python", "FastAPI", "LlamaIndex", "LangChain", "ChromaDB", "Ollama", "Docling", "SQLite"]
steps: ["Paper", "Search", "Rerank", "Answer"]
featuredImage: ""
githubUrl: "https://github.com/dsbarik/rag-research-assistant"
liveUrl: ""
isPublished: true
order: 3
---

## Overview

Built a local RAG system for querying scientific documents with full OCR support, enabling researchers to ask natural language questions about PDFs containing complex mathematical formulas and tables.

## Results

- **Fully local pipeline**[^local] with no external API dependencies
- Successfully indexed and queried scientific PDFs with complex layouts
- Two-stage retrieval significantly improved answer relevance over single-stage search
- Document ingestion pipeline with metadata-based deletion for efficient document management

## Problem

Scientific documents contain complex layouts, mathematical notation, and embedded tables and figures that standard text extraction pipelines cannot handle. Existing RAG tools struggle with domain-specific document formats.

## Approach

Engineered a **two-stage retrieval pipeline**[^rerank] combining vector search with cross-encoder reranking. Integrated Docling for OCR-based document parsing to handle formulas, tables, and figures. Used ChromaDB for vector storage and Ollama for local LLM inference.

## Learnings

OCR preprocessing is critical for scientific document RAG. A two-stage retriever-reranker architecture substantially improves retrieval quality over vector search alone, especially for domain-specific queries.

[^rerank]: Vector search first, then a cross-encoder reranks the results. [Code](https://github.com/dsbarik/rag-research-assistant)
[^local]: Models run on your own machine through Ollama.
