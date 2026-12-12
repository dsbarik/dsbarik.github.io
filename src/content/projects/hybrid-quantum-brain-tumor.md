---
title: "Hybrid Quantum Brain Tumor Segmentation"
shortDescription: "A hybrid quantum-classical MRI segmentation model using a 5-qubit variational quantum circuit and depthwise separable convolutions."
association: "Academic"
timeFrame: "Jan 2026 - Jun 2026"
role: "ML Engineer"
techStack: ["Python", "PyTorch", "PennyLane", "OpenCV"]
steps: ["MRI slice", "Convolve", "5 qubits", "Mask"]
featuredImage: ""
githubUrl: "https://github.com/dsbarik/MoQUNet"
liveUrl: ""
isPublished: true
order: 2
---

## Overview

Developed a hybrid quantum-classical model for brain tumor segmentation in MRI scans, achieving competitive accuracy with dramatically fewer parameters than classical architectures.

## Results

- **Dice Similarity Coefficient of 0.87**[^dice] (outperforming U-Net at 0.85 and Swin-UNETR at 0.86)
- CPU inference in **30.33 ms/slice**[^cpu] on Apple Silicon M3
- Only 59,749 trainable parameters (500x fewer than U-Net)
- IoU of 0.77 with parameter efficiency of 14.58 DSC/M parameters
- Model size of just 0.24 MB and 0.63 GFLOPs

## Problem

Traditional deep learning models for medical image segmentation like U-Net and Swin-UNETR require millions of parameters, making them computationally expensive and difficult to deploy in resource-constrained clinical settings.

## Approach

Designed a hybrid architecture with a 5-qubit, 4-layer variational quantum circuit bottleneck integrated with depthwise separable convolutions. The quantum circuit processes feature maps compressed through the convolution layers, leveraging quantum entanglement for superior feature representation.

## Learnings

Quantum-classical hybrid models can match or exceed classical performance in medical imaging tasks while being orders of magnitude more parameter-efficient, making them viable for edge deployment.

[^dice]: All three models were trained on the same split. [Code](https://github.com/dsbarik/MoQUNet)
[^cpu]: CPU only, no GPU.
