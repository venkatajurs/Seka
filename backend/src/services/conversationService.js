import { randomUUID } from 'crypto';
import { checkInService } from './checkInService.js';
import { getAIProvider, isLiveAIActive } from './ai/index.js';

// In-memory session store (active/completed turns remain in server memory)
const sessions = new Map();

export const conversationService = {
  createSession() {
    const sessionId = randomUUID();
    const now = new Date().toISOString();

    // Check for historical context from latest confirmed check-in
    let historicalContextUsed = null;
    let greetingContent = 'Hey Ananya! How has your day been?';

    try {
      const latestCheckIn = checkInService.getLatestConfirmedCheckIn();
      if (latestCheckIn) {
        // Form natural context reference without assuming specific date relation
        const pastSummary = latestCheckIn.summary || '';
        let mentionedAspect = '';
        if (latestCheckIn.fields?.energy?.status === 'mentioned') {
          mentionedAspect = latestCheckIn.fields.energy.value.toLowerCase().replace(/\.$/, '');
        } else if (latestCheckIn.fields?.sleep?.status === 'mentioned') {
          mentionedAspect = latestCheckIn.fields.sleep.value.toLowerCase().replace(/\.$/, '');
        } else if (latestCheckIn.fields?.mood?.status === 'mentioned') {
          mentionedAspect = latestCheckIn.fields.mood.value.toLowerCase().replace(/\.$/, '');
        }

        if (mentionedAspect) {
          historicalContextUsed = `In your last check-in, you mentioned ${mentionedAspect}.`;
          greetingContent = `Hey Ananya! In your last check-in, you mentioned ${mentionedAspect}. How are you feeling today?`;
        } else if (pastSummary) {
          historicalContextUsed = `In your last check-in, you shared: ${pastSummary}`;
          greetingContent = `Hey Ananya! In your last check-in, you noted: ${pastSummary} How is today going?`;
        }
      }
    } catch (e) {
      console.warn('[conversationService] Could not query historical context:', e.message);
    }

    const isLiveAI = isLiveAIActive();

    const session = {
      sessionId,
      status: 'active',
      createdAt: now,
      updatedAt: now,
      turnCount: 0,
      hasAskedFollowUp: false,
      historicalContextUsed,
      isLiveAI,
      messages: [
        {
          messageId: randomUUID(),
          role: 'assistant',
          content: greetingContent,
          timestamp: now,
          inputMethod: 'text',
        },
      ],
      pendingRecapId: null,
    };

    sessions.set(sessionId, session);
    return session;
  },

  getSession(sessionId) {
    return sessions.get(sessionId) || null;
  },

  async sendMessage(sessionId, text, inputMethod = 'text') {
    const session = sessions.get(sessionId);
    if (!session) {
      const error = new Error('SESSION_NOT_FOUND');
      error.code = 'SESSION_NOT_FOUND';
      error.status = 404;
      throw error;
    }

    if (session.status !== 'active') {
      const error = new Error('SESSION_COMPLETED');
      error.code = 'SESSION_COMPLETED';
      error.status = 400;
      throw error;
    }

    const trimmed = (text || '').trim();
    if (!trimmed) {
      const error = new Error('EMPTY_MESSAGE');
      error.code = 'EMPTY_MESSAGE';
      error.status = 400;
      throw error;
    }

    const now = new Date().toISOString();

    // 1. Append user message
    const userMessage = {
      messageId: randomUUID(),
      role: 'user',
      content: trimmed,
      timestamp: now,
      inputMethod,
    };
    session.messages.push(userMessage);

    // 2. Select AI Provider and generate response
    const provider = getAIProvider();
    const canAskFollowUp = !session.hasAskedFollowUp;

    // Case C: If configured live provider fails, let it throw so client gets error & retry option
    const { reply, isFollowUp } = await provider.generateResponse({
      messages: session.messages,
      canAskFollowUp,
      historicalContext: session.historicalContextUsed,
    });

    if (isFollowUp) {
      session.hasAskedFollowUp = true;
    }

    const assistantMessage = {
      messageId: randomUUID(),
      role: 'assistant',
      content: reply,
      timestamp: new Date().toISOString(),
      inputMethod: 'text',
      hasListen: true,
    };
    session.messages.push(assistantMessage);

    session.turnCount += 2;
    session.updatedAt = new Date().toISOString();

    return {
      sessionId: session.sessionId,
      userMessage,
      assistantMessage,
      hasAskedFollowUp: session.hasAskedFollowUp,
      status: session.status,
      isLiveAI: provider.id === 'openrouter',
    };
  },

  async finishSession(sessionId) {
    const session = sessions.get(sessionId);
    if (!session) {
      const error = new Error('SESSION_NOT_FOUND');
      error.code = 'SESSION_NOT_FOUND';
      error.status = 404;
      throw error;
    }

    // Idempotency: if already finished, return existing result from SQLite
    if (session.status === 'completed') {
      if (session.pendingRecapId) {
        const existingRecap = checkInService.getPendingRecap(session.pendingRecapId);
        return {
          sessionId: session.sessionId,
          status: 'completed',
          isMeaningful: true,
          pendingRecapId: session.pendingRecapId,
          recap: existingRecap,
        };
      }
      return {
        sessionId: session.sessionId,
        status: 'completed',
        isMeaningful: false,
        message: 'No specific wellbeing details were shared during this conversation.',
      };
    }

    // Check user messages
    const userMessages = session.messages.filter(m => m.role === 'user');
    if (userMessages.length === 0) {
      session.status = 'completed';
      session.updatedAt = new Date().toISOString();
      return {
        sessionId: session.sessionId,
        status: 'completed',
        isMeaningful: false,
        message: 'No messages were sent in this check-in.',
      };
    }

    // Extract structured recap via AI Provider
    const provider = getAIProvider();
    const extracted = await provider.extractRecap(session.messages);

    if (!extracted || !extracted.isMeaningful) {
      session.status = 'completed';
      session.updatedAt = new Date().toISOString();
      return {
        sessionId: session.sessionId,
        status: 'completed',
        isMeaningful: false,
        message: 'No specific wellbeing details were shared during this conversation.',
      };
    }

    // Valid extraction: Mark session completed and persist pending recap to SQLite
    session.status = 'completed';
    session.updatedAt = new Date().toISOString();

    const pendingRecapId = randomUUID();
    const now = new Date().toISOString();

    const pendingRecap = {
      pendingRecapId,
      sessionId,
      createdAt: now,
      updatedAt: now,
      status: 'needs_review',
      isMeaningful: true,
      summary: extracted.summary,
      fields: extracted.fields,
      userEdits: {},
    };

    checkInService.savePendingRecap(pendingRecap);
    session.pendingRecapId = pendingRecapId;

    return {
      sessionId: session.sessionId,
      status: 'completed',
      isMeaningful: true,
      pendingRecapId,
      recap: pendingRecap,
    };
  },

  getPendingRecap(pendingRecapId) {
    return checkInService.getPendingRecap(pendingRecapId);
  },

  clearAllMemory() {
    sessions.clear();
  },
};
