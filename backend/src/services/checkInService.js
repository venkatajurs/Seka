import { randomUUID } from 'crypto';
import { getDatabase } from './db.js';

/**
 * Service managing SQLite persistent operations for pending recaps and confirmed check-ins.
 */
export const checkInService = {
  /**
   * Save a newly generated pending recap to SQLite
   */
  savePendingRecap(recap) {
    const db = getDatabase();
    const stmt = db.prepare(`
      INSERT INTO pending_recaps (id, session_id, created_at, updated_at, status, is_meaningful, summary, fields_json)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    stmt.run(
      recap.pendingRecapId,
      recap.sessionId,
      recap.createdAt,
      recap.updatedAt,
      recap.status || 'needs_review',
      recap.isMeaningful ? 1 : 0,
      recap.summary,
      JSON.stringify(recap.fields)
    );
    return recap;
  },

  /**
   * Retrieve a pending recap by ID from SQLite
   */
  getPendingRecap(recapId) {
    const db = getDatabase();
    const row = db.prepare('SELECT * FROM pending_recaps WHERE id = ?').get(recapId);
    if (!row) return null;

    return {
      pendingRecapId: row.id,
      sessionId: row.session_id,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      status: row.status,
      isMeaningful: Boolean(row.is_meaningful),
      summary: row.summary,
      fields: JSON.parse(row.fields_json),
    };
  },

  /**
   * Update pending recap fields and re-compose narrative summary
   */
  updatePendingRecap(recapId, updateData) {
    const db = getDatabase();
    const existing = this.getPendingRecap(recapId);
    if (!existing) {
      const err = new Error('Pending recap draft does not exist or has already been confirmed.');
      err.code = 'RECAP_NOT_FOUND';
      err.status = 404;
      throw err;
    }

    const updatedFields = { ...existing.fields };
    const now = new Date().toISOString();

    if (updateData.fields) {
      for (const [key, val] of Object.entries(updateData.fields)) {
        if (!['sleep', 'energy', 'meals', 'mood', 'discomfort'].includes(key)) continue;

        // If user passes string directly or an object
        let textValue = typeof val === 'object' && val !== null ? val.value : val;
        textValue = (textValue || '').trim();

        if (!textValue || textValue.toLowerCase() === 'not mentioned.' || textValue.toLowerCase() === 'not mentioned') {
          // Field cleared
          updatedFields[key] = {
            status: 'not_mentioned',
            value: 'Not mentioned.',
            isUserEdited: true,
          };
        } else {
          updatedFields[key] = {
            status: 'mentioned',
            value: textValue,
            isUserEdited: true,
          };
        }
      }
    }

    // Compose updated summary if not explicitly provided
    let summary = updateData.summary;
    if (!summary) {
      const summaryParts = [];
      ['energy', 'sleep', 'meals', 'mood', 'discomfort'].forEach((k) => {
        if (updatedFields[k] && updatedFields[k].status === 'mentioned') {
          summaryParts.push(updatedFields[k].value.replace(/\.$/, ''));
        }
      });
      summary = summaryParts.length > 0
        ? summaryParts.join('; ') + '.'
        : 'Shared everyday wellbeing reflections during the check-in.';
    }

    const stmt = db.prepare(`
      UPDATE pending_recaps
      SET updated_at = ?, summary = ?, fields_json = ?
      WHERE id = ?
    `);
    stmt.run(now, summary, JSON.stringify(updatedFields), recapId);

    return {
      pendingRecapId: recapId,
      sessionId: existing.sessionId,
      createdAt: existing.createdAt,
      updatedAt: now,
      status: existing.status,
      isMeaningful: existing.isMeaningful,
      summary,
      fields: updatedFields,
    };
  },

  /**
   * Explicitly confirm a pending recap in an atomic SQLite transaction
   */
  confirmPendingRecap(recapId) {
    const db = getDatabase();
    const now = new Date().toISOString();
    const newCheckInId = randomUUID();

    const transaction = db.transaction((id) => {
      // 1. Idempotency check: see if check_ins already has this recap confirmed
      const existing = db.prepare('SELECT * FROM check_ins WHERE source_pending_recap_id = ?').get(id);
      if (existing) {
        return {
          checkInId: existing.id,
          sourcePendingRecapId: existing.source_pending_recap_id,
          confirmedAt: existing.confirmed_at,
          status: 'confirmed',
          summary: existing.summary,
          isAlreadyConfirmed: true,
        };
      }

      // 2. Fetch pending recap
      const draft = db.prepare('SELECT * FROM pending_recaps WHERE id = ?').get(id);
      if (!draft) {
        const err = new Error('Pending recap draft does not exist or has already been confirmed.');
        err.code = 'RECAP_NOT_FOUND';
        err.status = 404;
        throw err;
      }

      const fields = JSON.parse(draft.fields_json);

      // 3. Insert into check_ins
      db.prepare(`
        INSERT INTO check_ins (
          id, source_pending_recap_id, created_at, confirmed_at, updated_at, summary,
          sleep_status, sleep_value, energy_status, energy_value,
          meals_status, meals_value, mood_status, mood_value,
          discomfort_status, discomfort_value
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        newCheckInId,
        draft.id,
        draft.created_at,
        now,
        now,
        draft.summary,
        fields.sleep?.status || 'not_mentioned',
        fields.sleep?.value || 'Not mentioned.',
        fields.energy?.status || 'not_mentioned',
        fields.energy?.value || 'Not mentioned.',
        fields.meals?.status || 'not_mentioned',
        fields.meals?.value || 'Not mentioned.',
        fields.mood?.status || 'not_mentioned',
        fields.mood?.value || 'Not mentioned.',
        fields.discomfort?.status || 'not_mentioned',
        fields.discomfort?.value || 'Not mentioned.'
      );

      // 4. Remove from pending_recaps
      db.prepare('DELETE FROM pending_recaps WHERE id = ?').run(id);

      return {
        checkInId: newCheckInId,
        sourcePendingRecapId: draft.id,
        confirmedAt: now,
        status: 'confirmed',
        summary: draft.summary,
        isAlreadyConfirmed: false,
      };
    });

    return transaction(recapId);
  },

  /**
   * List confirmed check-ins (reverse chronological)
   */
  listCheckIns(limit = 20, offset = 0) {
    const db = getDatabase();
    const countRow = db.prepare('SELECT COUNT(*) as count FROM check_ins').get();
    const total = countRow ? countRow.count : 0;

    const rows = db.prepare(`
      SELECT id, source_pending_recap_id, created_at, confirmed_at, updated_at, summary
      FROM check_ins
      ORDER BY confirmed_at DESC
      LIMIT ? OFFSET ?
    `).all(limit, offset);

    return {
      total,
      items: rows.map(r => ({
        id: r.id,
        sourcePendingRecapId: r.source_pending_recap_id,
        createdAt: r.created_at,
        confirmedAt: r.confirmed_at,
        updatedAt: r.updated_at,
        summary: r.summary,
      })),
    };
  },

  /**
   * Retrieve a confirmed check-in by ID with structured fields
   */
  getCheckInById(id) {
    const db = getDatabase();
    const row = db.prepare('SELECT * FROM check_ins WHERE id = ?').get(id);
    if (!row) return null;

    return {
      id: row.id,
      sourcePendingRecapId: row.source_pending_recap_id,
      createdAt: row.created_at,
      confirmedAt: row.confirmed_at,
      updatedAt: row.updated_at,
      summary: row.summary,
      fields: {
        sleep: { status: row.sleep_status, value: row.sleep_value },
        energy: { status: row.energy_status, value: row.energy_value },
        meals: { status: row.meals_status, value: row.meals_value },
        mood: { status: row.mood_status, value: row.mood_value },
        discomfort: { status: row.discomfort_status, value: row.discomfort_value },
      },
      transcriptRetained: false,
    };
  },

  /**
   * Update an existing confirmed check-in record
   */
  updateCheckIn(id, updateData) {
    const db = getDatabase();
    const existing = this.getCheckInById(id);
    if (!existing) {
      const err = new Error('Check-in record not found.');
      err.code = 'CHECK_IN_NOT_FOUND';
      err.status = 404;
      throw err;
    }

    const now = new Date().toISOString();
    const fields = { ...existing.fields };

    if (updateData.fields) {
      for (const [key, val] of Object.entries(updateData.fields)) {
        if (!['sleep', 'energy', 'meals', 'mood', 'discomfort'].includes(key)) continue;

        let textValue = typeof val === 'object' && val !== null ? val.value : val;
        textValue = (textValue || '').trim();

        if (!textValue || textValue.toLowerCase() === 'not mentioned.' || textValue.toLowerCase() === 'not mentioned') {
          fields[key] = {
            status: 'not_mentioned',
            value: 'Not mentioned.',
            isUserEdited: true,
          };
        } else {
          fields[key] = {
            status: 'mentioned',
            value: textValue,
            isUserEdited: true,
          };
        }
      }
    }

    let summary = updateData.summary;
    if (!summary) {
      const summaryParts = [];
      ['energy', 'sleep', 'meals', 'mood', 'discomfort'].forEach((k) => {
        if (fields[k] && fields[k].status === 'mentioned') {
          summaryParts.push(fields[k].value.replace(/\.$/, ''));
        }
      });
      summary = summaryParts.length > 0
        ? summaryParts.join('; ') + '.'
        : existing.summary;
    }

    db.prepare(`
      UPDATE check_ins
      SET updated_at = ?, summary = ?,
          sleep_status = ?, sleep_value = ?,
          energy_status = ?, energy_value = ?,
          meals_status = ?, meals_value = ?,
          mood_status = ?, mood_value = ?,
          discomfort_status = ?, discomfort_value = ?
      WHERE id = ?
    `).run(
      now, summary,
      fields.sleep.status, fields.sleep.value,
      fields.energy.status, fields.energy.value,
      fields.meals.status, fields.meals.value,
      fields.mood.status, fields.mood.value,
      fields.discomfort.status, fields.discomfort.value,
      id
    );

    return {
      id,
      sourcePendingRecapId: existing.sourcePendingRecapId,
      createdAt: existing.createdAt,
      confirmedAt: existing.confirmedAt,
      updatedAt: now,
      summary,
      fields,
      transcriptRetained: false,
    };
  },

  /**
   * Retrieve the latest confirmed check-in for historical context
   */
  getLatestConfirmedCheckIn() {
    const db = getDatabase();
    const row = db.prepare(`
      SELECT * FROM check_ins
      ORDER BY confirmed_at DESC
      LIMIT 1
    `).get();

    if (!row) return null;

    return {
      id: row.id,
      summary: row.summary,
      confirmedAt: row.confirmed_at,
      fields: {
        sleep: { status: row.sleep_status, value: row.sleep_value },
        energy: { status: row.energy_status, value: row.energy_value },
        meals: { status: row.meals_status, value: row.meals_value },
        mood: { status: row.mood_status, value: row.mood_value },
        discomfort: { status: row.discomfort_status, value: row.discomfort_value },
      },
    };
  },

  /**
   * Delete all application-controlled persistent data
   */
  purgeAllData() {
    const db = getDatabase();
    const deleteTx = db.transaction(() => {
      const recapsCount = db.prepare('SELECT COUNT(*) as c FROM pending_recaps').get().c;
      const checkInsCount = db.prepare('SELECT COUNT(*) as c FROM check_ins').get().c;

      db.prepare('DELETE FROM pending_recaps').run();
      db.prepare('DELETE FROM check_ins').run();

      return {
        purgedCount: recapsCount + checkInsCount,
        recapsCount,
        checkInsCount,
      };
    });

    return deleteTx();
  },
};
