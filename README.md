# ZkVault 🛡️

ZkVault is a **privacy-preserving KYC** (Know Your Customer) prototype for decentralised apps. It proves a single fact an app needs, such as "age is over 18", without handing over the identity document itself.

An AI trust engine built on **Google Genkit** and **Gemini 2.5 Flash** checks the uploaded document for tampering. The user then picks which claims to disclose, and a verifier receives a yes or no for each claim, never a personal field.

**Live demo:** [zkvault-one.vercel.app](https://zkvault-one.vercel.app)

> **Prototype status:** the AI document check and the selective-disclosure flow are real. Zero-knowledge proof generation, wallet connection and on-chain settlement are **simulated** (see `src/lib/zk`, `src/lib/wallet` and `src/lib/blockchain`), so the proofs are not cryptographically valid.

## 🚀 Features

- **Selective disclosure**: prove one of three claims without revealing the underlying value:
  - Age is over 18 (date of birth stays hidden)
  - Holds a valid ID document (document number stays hidden)
  - Not on a sanctions list (name and nationality stay hidden)
- **AI trust engine**: a Genkit flow on Gemini 2.5 Flash checks documents for signs of tampering, and retries once on `gemini-flash-lite-latest` if the primary model fails (usually a rate limit).
- **Verifier view**: a live panel shows exactly what a verifier receives at each step.
- **Verification history**: past verifications are listed in the dashboard.
- **Small uploads**: large photos are downscaled in the browser before upload, which keeps requests under the server action body limit.

## 🛠 Tech Stack

- **Framework**: [Next.js 15](https://nextjs.org/) (App Router, server actions), TypeScript
- **AI**: [Google Genkit](https://genkit.dev/), Gemini 2.5 Flash, with Gemini Flash-Lite as fallback
- **UI**: [Tailwind CSS](https://tailwindcss.com/), [Radix UI](https://www.radix-ui.com/), [Lucide Icons](https://lucide.dev/)
- **Simulated layers**: ZK proof generation, wallet connection and on-chain verification (mock implementations with mock verifier addresses)

## 🏗 Architecture

```
src/
├── ai/               # Genkit config and the document-tampering-detection flow
├── app/              # Next.js App Router, server actions, health endpoint
├── components/       # Upload, claim selection, proof, verifier and history UI
└── lib/
    ├── zk/           # Simulated ZK proof generation and verification
    ├── wallet/       # Simulated wallet connector
    └── blockchain/   # Simulated on-chain verifier
```

### Verification flow
1. **Upload**: the user uploads an ID image, downscaled in the browser if it is large.
2. **AI check**: a server action runs the Genkit flow, which analyses the document for tampering.
3. **Choose claims**: the user selects which claims to prove.
4. **Proof (simulated)**: a proof artifact is generated for the selected claims.
5. **Verify (simulated)**: the verifier receives a yes or no per claim.

## 📦 Getting Started

### Prerequisites
- Node.js 20+
- A Google Gemini API key

### Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/parag8487/Zk-Vault.git
   cd Zk-Vault
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure the environment** by creating a `.env.local` file:
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   ```

4. **Run the development server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:9002](http://localhost:9002) in your browser.

See [DEPLOYMENT.md](DEPLOYMENT.md) for deployment and [TESTING.md](TESTING.md) for testing notes.

## 🔒 Privacy

- Uploaded documents are not stored on a server.
- AI analysis results are kept in memory and cleared after verification.
- `.gitignore` keeps `.env` files and other secrets out of the repository.
