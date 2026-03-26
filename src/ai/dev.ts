// Genkit dev script
// eslint-disable-next-line @typescript-eslint/no-require-imports
require('dotenv').config({ path: '.env.local' });

// Import the flow to ensure it's registered
import '@/ai/flows/document-tampering-detection';