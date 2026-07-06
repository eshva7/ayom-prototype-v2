# AYOM - AI Fashion Production Platform

AYOM (AI Fashion Production Platform) is a professional, high-fidelity AI-powered catalog generator for fashion commerce. It transforms flatlay product shots into professional e-commerce model photoshoots. Users can select pre-configured model identities, set background environments, coordinate lighting dynamics, and position products correctly.

---

## 📸 Architecture Workflow

The following diagram illustrates the structured composition generation pipeline of the backend server:

```mermaid
graph TD
    A[User UI Selection] -->|Model, Pose, Background, Lighting, Camera| B[Product Image Upload]
    B -->|B2B Catalog Request| C[AI Generation Pipeline]
    C -->|Extract Texture & Materials| D[Product Processor]
    C -->|Query Identity Preset| E[Model Library]
    C -->|Route by Category| F{Category Router}
    
    F -->|Shoes| G[Shoes Template]
    F -->|Watches| H[Watches Template]
    F -->|Bags| I[Bags Template]
    F -->|Jewelry| J[Jewelry Template]
    F -->|Apparel / Default| K[Apparel Template]

    G -->|Assemble Tags| L[Structured Composition Prompt]
    H -->|Assemble Tags| L
    I -->|Assemble Tags| L
    J -->|Assemble Tags| L
    K -->|Assemble Tags| L

    L -->|Apply Negative Prompt Parameters| M[AI Strategy Router]
    M -->|Replicate / Gemini / HuggingFace| N[Image Generation AI]
    N -->|Catalog Output Render| O[Frontend Preview & History]
```

---

## ⚡ Key MVP Features & Composition Rules

AYOM implements **Category-Specific Product-Aware prompting rules** with structured tagging blocks to guide the generation models (e.g. Flux, Imagen, SDXL):

### 👞 Shoes Category Rules
* **Directives:** Enforces full-body modeling (visible head-to-toe) with the product shoes worn securely on both feet.
* **Negative Prompt:** `close-up, floating shoes, single shoe, shoe only, product shot, still life, shoes on table, extra shoes, multiple shoes`
* **Tagged Format:**
  * `[MODEL PERSON]`: Selected identity (Emma, Sophia, Liam, Alex).
  * `[PRODUCT ITEM]`: Sneaker/footwear descriptions.
  * `[INSTRUCTION]`: Enforces visible worn shoes on both feet, excluding floating products or still life photos.

### ⌚ Watches Category Rules
* **Directives:** Restricts watch count to exactly ONE timepiece worn naturally around one wrist.
* **Negative Prompt:** `extra watch, multiple watches, watch on table, watch in background, watch in hand, duplicate watch`
* **Tagged Format:**
  * `[INSTRUCTION]`: Enforces exactly one watch worn on the model's wrist, excluding watches on tables, in the background, or duplicate accessories.

### 👜 Bags Category Rules
* **Directives:** The selected model must carry the bag naturally (holding by handles or over the shoulder).
* **Instruction:** `The model must carry/show the exact uploaded product naturally. Do not generate a separate bag product photo or floating items.`

### 👗 Apparel Category Rules
* **Directives:** The model wears the exact uploaded clothing as their primary outfit, preserving custom fabric folds, patterns, textures, and labels.

---

## 🛠️ Installation & Setup Guide

### Prerequisites
* **Node.js** (v18+ recommended)
* **npm** (v9+)

### Local Configuration
Create a `.env` file in the root workspace directory with the following variables:

```ini
PORT=3001
REPLICATE_API_TOKEN=your_replicate_token
GEMINI_API_KEY=your_gemini_api_key
HF_API_KEY=your_hugging_face_token
```

### Run Locally

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start the local development server (Frontend + Backend):**
   ```bash
   npm run dev
   ```
   * Frontend: `http://localhost:3000`
   * Backend API: `http://localhost:3001`
