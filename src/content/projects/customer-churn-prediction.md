---
title: "Customer Churn Prediction"
shortDescription: "A predictive analytics solution that identifies customers likely to churn, enabling proactive retention — built with XGBoost and deployed via a Flask API."
association: "Academic Project"
timeFrame: "Oct 2025 – Dec 2025"
role: "Data Scientist"
techStack: ["Python", "XGBoost", "Scikit-learn", "Flask", "Pandas"]
featuredImage: ""
githubUrl: "https://github.com/dsbarik/customer-churn"
liveUrl: ""
isPublished: true
isFeatured: false
order: 2
---

## Overview

A machine learning solution that predicts which customers are at high risk of churning, helping businesses take proactive retention measures. The project covers the full data science lifecycle — from exploratory data analysis to model deployment.

## Problem Statement

Customer acquisition is significantly more expensive than retention. The business needed a way to identify at-risk customers *before* they leave, so retention teams could intervene with targeted offers and outreach.

## Approach & Methodology

- **EDA**: Analyzed a dataset of 7,000+ customers to uncover churn drivers — contract type, monthly charges, and tenure emerged as the strongest predictors.
- **Feature engineering**: Created derived features like tenure buckets and charge ratios that improved model signal.
- **Modeling**: Trained and compared Logistic Regression, Random Forest, and XGBoost. XGBoost won with the best recall on the churn class.
- **Validation**: Used stratified 5-fold cross-validation to ensure the model generalizes well.

## Key Results

- **85% recall** on the churn class — catching the majority of at-risk customers
- **0.89 ROC-AUC** on the test set
- Identified the **top 5 features** driving churn, giving the business actionable insights
- Wrapped the model in a REST API serving real-time predictions

## Technical Details

The system exposes a Flask endpoint that accepts customer attributes and returns a churn probability along with the top contributing factors (via SHAP values), making the predictions explainable to non-technical stakeholders.

## Key Learnings

This project reinforced that business value comes not just from an accurate model, but from **explainability and actionability**. SHAP values helped translate model outputs into recommendations the retention team could act on directly.
