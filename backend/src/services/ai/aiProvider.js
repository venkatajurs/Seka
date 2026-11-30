/**
 * Base AI Provider interface definition
 */
export class AIProvider {
  /**
   * Returns provider identifier: 'openrouter' | 'mock'
   */
  get id() {
    throw new Error('Not implemented');
  }

  /**
   * Returns display name of provider
   */
  get name() {
    throw new Error('Not implemented');
  }

  /**
   * Generate conversation response for next turn
   * @param {Object} options
   * @param {Array} options.messages - conversation history
   * @param {boolean} options.canAskFollowUp - whether assistant is allowed to ask a follow-up question
   * @param {string|null} options.historicalContext - prior check-in summary
   * @returns {Promise<{ reply: string, isFollowUp: boolean }>}
   */
  async generateResponse(options) {
    throw new Error('Not implemented');
  }

  /**
   * Extract structured 5 wellbeing dimensions from conversation messages
   * @param {Array} messages
   * @returns {Promise<{ isMeaningful: boolean, summary: string, fields: Object }>}
   */
  async extractRecap(messages) {
    throw new Error('Not implemented');
  }
}
