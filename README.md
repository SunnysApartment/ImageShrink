# ImageShrink

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](#license)  
[![Build Status](https://img.shields.io/github/actions/workflow/status/YourUser/ImageShrink/ci.yml)](#)  
[![npm version](https://img.shields.io/npm/v/your-package-name.svg)](#)  

---

## Description

**ImageShrink** is a tool that optimizes and compresses images in a project/folder, reducing size (without significant quality loss) to speed up web performance, packaging processes, or storage.  

It supports **[list of formats, e.g. JPG, PNG, WebP, GIF, etc.]**, and can be used via CLI or integrated into build pipelines.

---

## Features

- Lossy and lossless compression  
- Batch mode (process entire directories)  
- Format conversion (optional)  
- Quality control (specify quality levels)  
- Exclude patterns or skip certain files  
- (Optional) Watch mode or auto-shrink on save  
- Integration with build tools (Webpack, Gulp, etc.)  

---

## Prerequisites

- Node.js (version ≥ **X.Y.Z**)  
- (Optional) If you use native modules, ensure build tools (e.g. `node-gyp`, Python, build-essentials) are available  
- (Optional) External libraries or dependencies (e.g., `sharp`, `imagemin`, etc.)

---

## Installation

```bash
git clone https://github.com/SunnysApartment/ImageShrink.git
cd ImageShrink
npm install
