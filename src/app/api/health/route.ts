export async function GET() {
  return Response.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    services: {
      nextjs: 'running',
      genkit: 'running'
    }
  });
}