import express from 'express';
import { conversationService } from '../services/conversationService.js';
import { checkInService } from '../services/checkInService.js';
import { isLiveAIActive } from '../services/ai/index.js';

const router = express.Router();

// ==========================================
// 1. Session Routes
// ==========================================

/**
 * POST /api/v1/sessions
 * Start a new conversation session
 */
router.post('/sessions', (req, res) => {
  try {
    const session = conversationService.createSession();
    res.status(201).json({
      sessionId: session.sessionId,
      status: session.status,
      createdAt: session.createdAt,
      greeting: session.messages[0].content,
      isDemoMode: !isLiveAIActive(),
      isLiveAI: isLiveAIActive(),
      historicalContextUsed: session.historicalContextUsed,
      messages: session.messages,
    });
  } catch (err) {
    res.status(500).json({
      error: { code: 'SESSION_INIT_FAILED', message: err.message },
    });
  }
});

/**
 * GET /api/v1/sessions/:id
 * Retrieve active session state
 */
router.get('/sessions/:id', (req, res) => {
  try {
    const session = conversationService.getSession(req.params.id);
    if (!session) {
      return res.status(404).json({
        error: { code: 'SESSION_NOT_FOUND', message: 'Conversation session does not exist or has expired.' },
      });
    }

    res.status(200).json({
      sessionId: session.sessionId,
      status: session.status,
      createdAt: session.createdAt,
      updatedAt: session.updatedAt,
      turnCount: session.turnCount,
      hasAskedFollowUp: session.hasAskedFollowUp,
      historicalContextUsed: session.historicalContextUsed,
      pendingRecapId: session.pendingRecapId,
      isDemoMode: !isLiveAIActive(),
      isLiveAI: isLiveAIActive(),
      messages: session.messages,
    });
  } catch (err) {
    res.status(500).json({
      error: { code: 'INTERNAL_ERROR', message: err.message },
    });
  }
});

/**
 * POST /api/v1/sessions/:id/messages
 * Submit user message turn
 */
router.post('/sessions/:id/messages', async (req, res) => {
  try {
    const { text, inputMethod = 'text' } = req.body || {};
    const result = await conversationService.sendMessage(req.params.id, text, inputMethod);

    res.status(200).json({
      sessionId: result.sessionId,
      userMessage: result.userMessage,
      assistantMessage: result.assistantMessage,
      reply: result.assistantMessage.content,
      hasAskedFollowUp: result.hasAskedFollowUp,
      status: result.status,
      isLiveAI: result.isLiveAI,
    });
  } catch (err) {
    const status = err.status || 500;
    res.status(status).json({
      error: {
        code: err.code || 'MESSAGE_SEND_FAILED',
        message: err.message,
        metadata: err.metadata || null,
        httpStatus: err.httpStatus || null,
      },
    });
  }
});

/**
 * POST /api/v1/sessions/:id/finish
 * Explicitly finish check-in and synthesize pending recap
 */
router.post('/sessions/:id/finish', async (req, res) => {
  try {
    const result = await conversationService.finishSession(req.params.id);

    if (!result.isMeaningful) {
      return res.status(200).json({
        sessionId: result.sessionId,
        status: 'completed',
        isMeaningful: false,
        pendingRecapId: null,
        message: result.message,
      });
    }

    res.status(200).json({
      sessionId: result.sessionId,
      status: 'completed',
      isMeaningful: true,
      pendingRecapId: result.pendingRecapId,
      summary: result.recap.summary,
      fields: result.recap.fields,
    });
  } catch (err) {
    const status = err.status || 500;
    res.status(status).json({
      error: {
        code: err.code || 'FINISH_FAILED',
        message: err.message,
        metadata: err.metadata || null,
        httpStatus: err.httpStatus || null,
      },
    });
  }
});

// ==========================================
// 2. Pending Recap Routes
// ==========================================

/**
 * GET /api/v1/pending-recaps/:id
 * Retrieve a pending recap draft
 */
router.get('/pending-recaps/:id', (req, res) => {
  try {
    const recap = checkInService.getPendingRecap(req.params.id);
    if (!recap) {
      return res.status(404).json({
        error: {
          code: 'RECAP_NOT_FOUND',
          message: 'Pending recap draft does not exist or has already been confirmed.',
        },
      });
    }

    res.status(200).json(recap);
  } catch (err) {
    res.status(500).json({
      error: { code: 'INTERNAL_ERROR', message: err.message },
    });
  }
});

/**
 * PATCH /api/v1/pending-recaps/:id
 * Update/edit pending recap fields
 */
router.patch('/pending-recaps/:id', (req, res) => {
  try {
    const updated = checkInService.updatePendingRecap(req.params.id, req.body || {});
    res.status(200).json(updated);
  } catch (err) {
    const status = err.status || 500;
    res.status(status).json({
      error: { code: err.code || 'UPDATE_RECAP_FAILED', message: err.message },
    });
  }
});

/**
 * POST /api/v1/pending-recaps/:id/confirm
 * Explicitly confirm pending recap into check_ins
 */
router.post('/pending-recaps/:id/confirm', (req, res) => {
  try {
    const result = checkInService.confirmPendingRecap(req.params.id);
    const statusCode = result.isAlreadyConfirmed ? 200 : 201;
    res.status(statusCode).json(result);
  } catch (err) {
    const status = err.status || 500;
    res.status(status).json({
      error: { code: err.code || 'CONFIRMATION_FAILED', message: err.message },
    });
  }
});

// ==========================================
// 3. Confirmed Check-ins Routes
// ==========================================

/**
 * GET /api/v1/check-ins
 * List confirmed check-ins history
 */
router.get('/check-ins', (req, res) => {
  try {
    const limit = parseInt(req.query.limit, 10) || 20;
    const offset = parseInt(req.query.offset, 10) || 0;
    const result = checkInService.listCheckIns(limit, offset);
    res.status(200).json(result);
  } catch (err) {
    res.status(500).json({
      error: { code: 'INTERNAL_ERROR', message: err.message },
    });
  }
});

/**
 * GET /api/v1/check-ins/latest
 * Retrieve latest confirmed check-in
 */
router.get('/check-ins/latest', (req, res) => {
  try {
    const latest = checkInService.getLatestConfirmedCheckIn();
    if (!latest) {
      return res.status(200).json({ checkIn: null });
    }
    res.status(200).json({ checkIn: latest });
  } catch (err) {
    res.status(500).json({
      error: { code: 'INTERNAL_ERROR', message: err.message },
    });
  }
});

/**
 * GET /api/v1/check-ins/:id
 * Retrieve a confirmed check-in by ID
 */
router.get('/check-ins/:id', (req, res) => {
  try {
    const checkIn = checkInService.getCheckInById(req.params.id);
    if (!checkIn) {
      return res.status(404).json({
        error: {
          code: 'CHECK_IN_NOT_FOUND',
          message: 'Check-in record not found.',
        },
      });
    }
    res.status(200).json(checkIn);
  } catch (err) {
    res.status(500).json({
      error: { code: 'INTERNAL_ERROR', message: err.message },
    });
  }
});

/**
 * PATCH /api/v1/check-ins/:id
 * Update a confirmed check-in's fields
 */
router.patch('/check-ins/:id', (req, res) => {
  try {
    const updated = checkInService.updateCheckIn(req.params.id, req.body || {});
    res.status(200).json(updated);
  } catch (err) {
    const status = err.status || 500;
    res.status(status).json({
      error: { code: err.code || 'UPDATE_CHECK_IN_FAILED', message: err.message },
    });
  }
});

// ==========================================
// 4. Data Deletion Route
// ==========================================

/**
 * DELETE /api/v1/data/all
 * Delete all application-controlled persistent and in-memory data
 */
router.delete('/data/all', (req, res) => {
  try {
    const { confirm } = req.body || {};
    if (!confirm) {
      return res.status(400).json({
        error: {
          code: 'CONFIRMATION_REQUIRED',
          message: 'Explicit confirmation required to clear all data.',
        },
      });
    }

    const { purgedCount } = checkInService.purgeAllData();
    conversationService.clearAllMemory();

    res.status(200).json({
      success: true,
      purgedCount,
      message: 'All check-in records and pending drafts have been permanently cleared from this device and database.',
    });
  } catch (err) {
    res.status(500).json({
      error: { code: 'PURGE_FAILED', message: err.message },
    });
  }
});

export default router;
