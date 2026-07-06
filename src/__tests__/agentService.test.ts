import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { AgentService } from '../services/agentService';

describe('AgentService (API & Mock Fallback)', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn());
    // Reset singleton instance between tests
    (AgentService as any).instance = null;
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('should be a singleton', () => {
    const service1 = AgentService.getInstance();
    const service2 = AgentService.getInstance();
    expect(service1).toBe(service2);
  });

  it('should start in online mode by default', () => {
    const service = AgentService.getInstance();
    expect(service.getConnectionMode()).toBe('online');
  });

  it('should successfully communicate with running ADK backend', async () => {
    const mockSession = { id: 'session-12345' };
    const mockEvents = [
      {
        author: 'book_and_bill_agent',
        content: {
          role: 'model',
          parts: [{ text: 'Hello, welcome to Tony & Guy Saloon! How can I help you today?' }]
        }
      }
    ];

    // Mock fetch responses: first call for create session, second call for sendMessage
    const fetchMock = vi.mocked(fetch)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockSession,
      } as Response)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockEvents,
      } as Response);

    const service = AgentService.getInstance();
    const response = await service.sendMessage('Hello');

    expect(response).toBe('Hello, welcome to Tony & Guy Saloon! How can I help you today?');
    expect(service.getConnectionMode()).toBe('online');
    expect(fetchMock).toHaveBeenCalledTimes(2);

    // Verify session endpoint payload and query endpoint payload
    const sessionUrl = fetchMock.mock.calls[0][0] as string;
    expect(sessionUrl).toContain('/apps/book_and_bill_agent/users/');
    expect(sessionUrl).toContain('/sessions');

    const runUrl = fetchMock.mock.calls[1][0] as string;
    const runOptions = fetchMock.mock.calls[1][1] as any;
    expect(runUrl).toContain('/run');
    expect(JSON.parse(runOptions.body)).toEqual({
      appName: 'book_and_bill_agent',
      userId: expect.any(String),
      sessionId: 'session-12345',
      newMessage: {
        role: 'user',
        parts: [{ text: 'Hello' }]
      }
    });
  });

  it('should fallback to mock mode if backend is offline', async () => {
    // Simulate fetch throwing network error (e.g. backend server is not running)
    const fetchMock = vi.mocked(fetch).mockRejectedValue(new TypeError('Failed to fetch'));

    const service = AgentService.getInstance();
    
    // We expect the first sendMessage to trigger connection failure, transition to mock mode, and return a mock response
    const response = await service.sendMessage('I want to book an appointment with Alice');

    expect(service.getConnectionMode()).toBe('mock');
    expect(response).toContain('Alice');
    expect(response).toContain('book');
    expect(fetchMock).toHaveBeenCalled();
  });

  it('should return mock responses in mock mode for various keywords', async () => {
    const service = AgentService.getInstance();
    // Force mock mode
    service.setConnectionMode('mock');

    const bookingRes = await service.sendMessage('book a haircut');
    expect(bookingRes).toContain('appointment');

    const priceRes = await service.sendMessage('how much is coloring');
    expect(priceRes).toContain('pricing');

    const invoiceRes = await service.sendMessage('generate an invoice');
    expect(invoiceRes).toContain('invoice');
  });
});
