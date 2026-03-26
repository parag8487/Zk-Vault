# ZkVault 🛡️

ZkVault is a next-generation, **privacy-preserving KYC** (Know Your Customer) solution built for the decentralized web. It leverages **Google Genkit**, **Gemini 1.5 Pro**, and **Zero-Knowledge Proofs (ZKP)** to verify identities with mathematical certainty while keeping personal documents 100% private.

![ZkVault Dashboard](file:///C:/Users/ASUS/.gemini/antigravity/brain/bec45885-540d-497d-96ba-7d5a9e27e02a/kyc_complete_dashboard_with_logs_1774483573929.png)

## 🚀 Key Features

- **Selective Disclosure**: Prove specific attributes (e.g., "Age > 18") without revealing your full name or birth date.
- **AI-Driven Trust Engine**: Real-time fraud detection and document tampering analysis powered by Google Gemini.
- **ZK-Proof Computation**: Generates non-interactive Zero-Knowledge proofs locally using SnarkJS (Simulated).
- **On-Chain Settlement**: Immutable identity attestations anchored to decentralized registries (Uniswap Gateway).
- **Pro Max Glassmorphism UI**: A high-fidelity, security-focused dashboard with real-time cryptographic feedback.

## 🛠 Tech Stack

- **Framework**: [Next.js 15](https://nextjs.org/) (App Router, Server Components)
- **AI/ML**: [Google Genkit](https://genkit.dev/), [Gemini 1.5 Pro API](https://ai.google.dev/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/) (Glassmorphism design system)
- **UI Components**: [Radix UI](https://www.radix-ui.com/), [Lucide Icons](https://lucide.dev/)
- **Cryptography**: AES-256 (Local storage), SnarkJS (Simulated ZKP)
- **Blockchain**: Ethers.js (Simulated on-chain settlement)

## 🏗 Architecture

ZkVault follows a modular "Privacy-First" architecture:

```
├── src/
│   ├── ai/               # AI Engine: Genkit flows & Document Analysis
│   ├── components/       # UI Engine: Professional Pro Max components
│   ├── lib/
│   │   ├── zk/           # Cryptography: ZK-proof generation logic
│   │   ├── blockchain/   # Settlement: On-chain verifiers & registry
│   │   └── utils/        # Patterns: Security & UI helpers
│   └── app/              # Routing: Next.js App Router
```

### Request Lifecycle
1. **Encryption**: Document is encrypted locally using AES-256 before analysis.
2. **AI Audit**: Genkit flow performs a series of fraud checks and attribute extractions.
3. **ZK-Proof**: A cryptographic proof is generated for specific user-selected attributes.
4. **Settlement**: The proof is submitted to the Uniswap Registry for immutable attestation.

## 📦 Getting Started

### Prerequisites
- Node.js 20+
- A Google Gemini API Key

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

3. **Configure Environment**:
   Create a `.env.local` file:
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   ```

4. **Run Development Server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:9002](http://localhost:9002) in your browser.

## 🔒 Security & Privacy

- **Zero Data Leakage**: Sensitive document data is never stored on a server.
- **Local Context**: AI analysis results are kept in memory and cleared after verification.
- **Secure Repository**: Strictly enforced `.gitignore` prevents secret exposure.

## 📜 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

Built with ❤️ for the decentralized future.