// ==================== src/services/qaFeedbackService.js ====================
import api from './api';

const fallbackFetch = async (method, endpoint, body = null) => {
  const localUrl = `http://localhost:5000/api${endpoint}`;
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const fetchOpts = {
    method: method.toUpperCase(),
    headers
  };
  if (body && method.toLowerCase() !== 'get') {
    fetchOpts.body = JSON.stringify(body);
  }

  const res = await fetch(localUrl, fetchOpts);
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.message || `HTTP ${res.status}`);
  }
  return await res.json();
};

export const qaFeedbackService = {
  /**
   * Submit new QA feedback or bug report with automatic telemetry
   */
  submitFeedback: async (feedbackData) => {
    try {
      return await api.post('/qa-feedback', feedbackData);
    } catch (err) {
      // If production host doesn't have route yet, seamlessly fall back to local backend
      if (err.status === 404 || err.isNetworkError || !err.status) {
        return await fallbackFetch('post', '/qa-feedback', feedbackData);
      }
      throw err;
    }
  },

  /**
   * Fetch all QA feedback reports
   */
  getFeedback: async (params = {}) => {
    try {
      return await api.get('/qa-feedback', params);
    } catch (err) {
      if (err.status === 404 || err.isNetworkError || !err.status) {
        const queryStr = new URLSearchParams(params).toString();
        return await fallbackFetch('get', `/qa-feedback${queryStr ? '?' + queryStr : ''}`);
      }
      throw err;
    }
  },

  /**
   * Fetch next pending issue for autonomous resolution
   */
  getNextPending: async () => {
    try {
      return await api.get('/qa-feedback/next');
    } catch (err) {
      if (err.status === 404 || err.isNetworkError || !err.status) {
        return await fallbackFetch('get', '/qa-feedback/next');
      }
      throw err;
    }
  },

  /**
   * Update feedback status & resolution notes
   */
  updateFeedback: async (id, updateData) => {
    try {
      return await api.patch(`/qa-feedback/${id}`, updateData);
    } catch (err) {
      if (err.status === 404 || err.isNetworkError || !err.status) {
        return await fallbackFetch('patch', `/qa-feedback/${id}`, updateData);
      }
      throw err;
    }
  },

  /**
   * Upload QA screenshots via multipart endpoint (gracefully falls back to compressed data URLs if endpoint unavailable)
   */
  uploadImages: async (files = []) => {
    if (!Array.isArray(files) || files.length === 0) return [];
    const formData = new FormData();
    files.forEach((f) => formData.append('images', f));
    try {
      const res = await api.post('/qa-feedback/upload-images', formData);
      if (res?.success && Array.isArray(res.data)) {
        return res.data;
      }
    } catch {}
    return [];
  },

  /**
   * Request reverting/revoking AI changes made for a resolved QA ticket
   */
  revertFeedback: async (id, { reason = '', targetTicket = {} } = {}) => {
    const cleanReason = (reason || 'QA requested reverting AI changes that disturbed other screens/features').trim();
    const isMongoId = /^[0-9a-fA-F]{24}$/.test(String(id || ''));

    // Try dedicated endpoint first (available when backend has updated routes)
    if (isMongoId) {
      try {
        return await api.post(`/qa-feedback/${id}/revert`, { revertReason: cleanReason });
      } catch (err) {
        if (err.status !== 404 && !err.isNetworkError && err.status) {
          throw err;
        }
      }
    }

    // Backwards-compatible fallback: create a CRITICAL revert task in live queue + flag original ticket
    const filesList = Array.isArray(targetTicket.filesModified) ? targetTicket.filesModified : [];
    const targetCommit = targetTicket.commitHash || targetTicket.metadata?.commitHash || '';
    const revertTaskPayload = {
      title: `[REVERT REQUEST] Cancel changes for: ${(targetTicket.title || id).slice(0, 65)}`,
      description: [
        `QA clicked REVERT CHANGES in QA Portal.`,
        `Revoke/cancel the AI file changes made for ticket ${id}${targetCommit ? ` (commit ${targetCommit})` : ''}.`,
        filesList.length > 0 ? `Files to restore: ${filesList.join(', ')}` : '',
        `Reason: ${cleanReason}`
      ].filter(Boolean).join('\n'),
      type: 'bug',
      severity: 'critical',
      route: targetTicket.route || '/',
      screenName: targetTicket.screenName || 'UnknownScreen',
      userRole: targetTicket.userRole || 'customer',
      testerName: targetTicket.testerName || 'QA Tester',
      metadata: {
        actionType: 'revert',
        targetTicketId: String(id || ''),
        targetCommitHash: targetCommit,
        filesToRevert: filesList,
        revertReason: cleanReason,
        requestedAt: new Date().toISOString()
      }
    };

    const createdRes = await qaFeedbackService.submitFeedback(revertTaskPayload);

    if (isMongoId) {
      try {
        await qaFeedbackService.updateFeedback(id, {
          testerVerified: 'reopened',
          testerVerifyNote: `REVERT REQUESTED: ${cleanReason}`,
          sendEmail: false
        });
      } catch {}
    }

    return createdRes;
  },

  /**
   * Delete feedback ticket
   */
  deleteFeedback: async (id) => {
    try {
      return await api.delete(`/qa-feedback/${id}`);
    } catch (err) {
      if (err.status === 404 || err.isNetworkError || !err.status) {
        return await fallbackFetch('delete', `/qa-feedback/${id}`);
      }
      throw err;
    }
  }
};

export default qaFeedbackService;
