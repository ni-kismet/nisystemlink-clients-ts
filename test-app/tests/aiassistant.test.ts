import { describe, expect, it } from 'vitest';
import { createClient } from '../../src/generated/aiassistant/client';
import { mcpNiaiassistantV1McpPost } from '../../src/generated/aiassistant';

describe('AI Assistant MCP responses', () => {
  const body = { jsonrpc: '2.0', method: 'notifications/initialized' } as const;

  it.each([
    new Headers(),
    new Headers({ 'Content-Type': 'application/json' }),
    new Headers({ 'Content-Type': 'application/json', 'Content-Length': '0' }),
  ])(
    'returns undefined for a bodyless 202 with headers %s',
    async (headers) => {
      const client = createClient({
        baseUrl: 'https://example.test',
        fetch: async () => new Response(null, { status: 202, headers }),
      });

      const result = await mcpNiaiassistantV1McpPost({ client, body });
      expect(result.response?.status).toBe(202);
      expect(result.data).toBeUndefined();
    },
  );

  it('preserves a 200 JSON-RPC response', async () => {
    const client = createClient({
      baseUrl: 'https://example.test',
      fetch: async () => Response.json({ jsonrpc: '2.0', id: 1, result: { ok: true } }),
    });

    const result = await mcpNiaiassistantV1McpPost({ client, body });
    expect(result.data && result.data.id).toBe(1);
    expect(result.data && result.data.result).toEqual({ ok: true });
  });

  it('leaves other 202 responses unchanged', async () => {
    const client = createClient({
      baseUrl: 'https://example.test',
      fetch: async () => new Response(null, { status: 202, headers: { 'Content-Type': 'application/json' } }),
    });

    const result = await client.get({ url: '/another-endpoint' });
    expect(result.data).toEqual({});
  });

  it('preserves error responses', async () => {
    const client = createClient({
      baseUrl: 'https://example.test',
      fetch: async () => Response.json({ message: 'Unauthorized' }, { status: 401 }),
    });

    const result = await mcpNiaiassistantV1McpPost({ client, body });
    expect(result.response?.status).toBe(401);
    expect(result.error).toEqual({ message: 'Unauthorized' });
  });

  it('returns undefined for data-only responses', async () => {
    const client = createClient({
      baseUrl: 'https://example.test',
      responseStyle: 'data',
      fetch: async () => new Response(null, { status: 202, headers: { 'Content-Type': 'application/json' } }),
    });

    const result = await mcpNiaiassistantV1McpPost({ client, body });
    expect(result).toBeUndefined();
  });
});
