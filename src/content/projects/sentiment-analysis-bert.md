---
title: "Sentiment Analysis with BERT"
shortDescription: "An NLP pipeline that classifies movie reviews using a fine-tuned BERT transformer, achieving 94% accuracy and deployed as an interactive Streamlit app."
association: "Personal Project"
timeFrame: "Jan 2026 – Mar 2026"
role: "ML Engineer"
techStack: ["Python", "PyTorch", "Transformers", "Streamlit", "ONNX"]
featuredImage: ""
githubUrl: "https://github.com/dsbarik/sentiment-bert"
liveUrl: ""
isPublished: true
isFeatured: true
order: 1
---

## Overview

This project builds an end-to-end sentiment analysis system that classifies movie reviews as positive or negative using a fine-tuned BERT model. Beyond just training a model, I focused on the full ML lifecycle — from data preparation and experimentation to optimization and deployment.

## Problem Statement

Existing rule-based sentiment tools struggled with nuanced language like sarcasm, negations, and mixed sentiments. A transformer-based approach was needed to capture the contextual meaning of words and dramatically improve classification accuracy on complex reviews.

## Approach & Methodology

I took a systematic, experiment-driven approach:

- **Data preparation**: Cleaned and tokenized 50,000 IMDB movie reviews using HuggingFace's `transformers` tokenizer.
- **Model selection**: Compared BERT, DistilBERT, and RoBERTa baselines, ultimately fine-tuning `bert-base-uncased` for the best accuracy-to-speed tradeoff.
- **Training**: Fine-tuned on a GPU via Google Colab with a learning rate of 2e-5 over 3 epochs, using AdamW optimizer with linear warmup.
- **Handling class imbalance**: Applied targeted data augmentation to balance the training distribution.

## Key Results

The fine-tuned BERT model significantly outperformed baseline approaches:

- **94.2% accuracy** on the held-out test set (vs. 89% for an LSTM baseline)
- **0.94 F1-score** across both sentiment classes
- **3× faster inference** after ONNX runtime optimization
- **<50ms latency** per prediction in the deployed Streamlit app

## Technical Details

The pipeline is organized into modular components:

- `data/` — dataset loading and preprocessing utilities
- `models/` — model definition and fine-tuning scripts
- `inference/` — ONNX-optimized inference engine
- `app/` — Streamlit frontend for interactive predictions

I used Weights & Biases to track experiment metrics across runs, which made it easy to compare hyperparameter configurations and select the best checkpoint.

## Key Learnings

This project deepened my understanding of transformer architectures, the practical trade-offs between model size and inference speed, and the challenges of deploying ML models in a way that's both fast and user-friendly. I also gained hands-on experience with model quantization (ONNX) — a skill that proved invaluable for production deployment.
