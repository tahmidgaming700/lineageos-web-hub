import { Router, Request, Response } from 'express';
import { ASSISTANT_MODEL, isClaudeConfigured } from './assistant';

export const healthRouter = Router();

healthRouter.get('/', (req: Request, res: Response) => {
  res.json({
    status: 'healthy',
    product: 'DroidROM Web Hub',
    version: '1.0.0',
    uptimeSeconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
    services: {
      officialLineageDevices: 'active',
      officialLineageBuilds: 'active',
      timschumiArchive: 'active',
      gsiDiscovery: 'active',
      harmonyRecovery: 'active',
      claudeAssistant: isClaudeConfigured() ? 'configured' : 'disabled',
    },
    assistant: {
      provider: 'Anthropic Claude',
      model: ASSISTANT_MODEL,
      enabled: isClaudeConfigured(),
    },
  });
});
