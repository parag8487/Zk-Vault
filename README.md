# ZkVault

Prove facts about your identity, such as "over 18" or "holds a valid ID", without handing over the
document itself. An AI model screens the uploaded document for tampering first; the verifier then
receives only a yes or no for each claim you choose to share.

**Live demo:** https://zkvault-one.vercel.app

![ZkVault dashboard](docs/screenshot.jpg)

## How it works

1. **Upload an identity document**: a passport, national ID or driving licence (image or PDF).
   Large photos are downscaled in the browser before upload.
2. **AI tamper check**: Gemini 2.5 Flash, orchestrated with Google Genkit, looks for signs of
   editing such as overwritten text, mismatched fonts or cut-and-paste. A flagged document stops the flow.
3. **Choose what to prove**: pick claims like "Age is over 18" or "Not on a sanctions list".
4. **Generate the proof**: the selected claims become a zero-knowledge proof (simulated in this demo).
5. **Share with a verifier**: the proof is submitted to a verifier service (simulated). A live panel
   shows exactly what the verifier learns at every step: the answers, and no personal fields.

The **?** button in the header opens a step-by-step guide. Without a Gemini key, the app explains that
analysis isn't configured and offers a clearly labelled sample document so the rest of the flow can be explored.

### What is real and what is simulated

| Part | Status |
|---|---|
| Document upload and AI tamper detection (Gemini 2.5 Flash via Genkit) | Real |
| Selective disclosure of individual claims | Real |
| Live "what the verifier sees" view and activity log | Real |
| Zero-knowledge proof generation | Simulated (no circuit is executed) |
| Verifier contract submission | Simulated (no transaction is sent) |
| Wallet connection | Simulated (a demo address is generated) |

## Tech stack

- **Framework:** Next.js 15 (App Router, Server Actions), React 18, TypeScript
- **AI:** Google Genkit with Gemini 2.5 Flash, falling back to `gemini-flash-lite-latest` when rate-limited
- **UI:** Tailwind CSS, Radix UI, Lucide icons
- **Hosting:** Vercel

## Project structure

```
src/
├── ai/                 # Genkit setup and the document tamper-detection flow
├── app/                # Next.js App Router: page, server action, /api/health
├── components/         # Step cards, verifier view, how-it-works guide, UI primitives
└── lib/
    ├── zk/             # Proof generation (simulated)
    ├── blockchain/     # Verifier submission (simulated)
    └── wallet/         # Wallet connection
```

## Run it locally

Requires Node.js 20+ and a [Gemini API key](https://aistudio.google.com/apikey) (optional: without one,
the sample-document path still works).

```bash
git clone https://github.com/parag8487/Zk-Vault.git
cd Zk-Vault
npm install
echo "GEMINI_API_KEY=your_key" > .env.local
npm run dev            # http://localhost:9002
```

`npm run build && npm start` runs a production build. To deploy on Vercel, import the repository and
set `GEMINI_API_KEY` in the project's environment variables. `GET /api/health` reports server status.

## Privacy

- Documents are sent once to the analysis action and are not stored; results live only in the
  browser session.
- Secrets are read from environment variables and are never committed (`.env*` is git-ignored).

## License

MIT, see [LICENSE](LICENSE).
