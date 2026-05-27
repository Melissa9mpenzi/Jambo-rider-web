/**
 * Training API Service Module
 * Handles all training-related API calls
 */

import api from "@/utils/api";

/**
 * Training Service - API calls for training modules and progress
 *
 * Provides methods to:
 * - Fetch all training modules
 * - Track rider's training progress
 * - Submit quiz answers
 * - Track video watching progress
 */
export const trainingService = {
  /**
   * Get all training modules (public endpoint)
   * GET /training/modules/
   *
   * @returns {Promise<Array>} Array of training modules with content
   */
  getModules() {
    return api.get("/training/modules/");
  },

  /**
   * Get current rider's training progress for all modules
   * GET /training/progress/
   *
   * Response includes each module with rider's progress:
   * [
   *   {
   *     module_id: 1,
   *     code: "getting_started",
   *     title: "Getting Started with Jambo",
   *     description: "...",
   *     sequence_number: 1,
   *     video_duration_minutes: 15,
   *     thumbnail_url: "...",
   *     content_type: "video_quiz",
   *     is_required: true,
   *     pass_score: 70,
   *     min_watch_percentage: 90,
   *     content: {
   *       objectives: [...],
   *       key_points: [...],
   *       quiz_questions: [...]
   *     },
   *     progress: {
   *       progress_id: 101,
   *       watch_percentage: 45,
   *       status: "in_progress",
   *       is_unlocked: true,
   *       quiz_passed: false,
   *       quiz_score: null,
   *       quiz_attempts: 0,
   *       started_at: "2024-01-01T10:00:00Z",
   *       completed_at: null
   *     }
   *   },
   *   ...
   * ]
   *
   * @returns {Promise<Array>} Modules with progress data
   */
  getProgress() {
    return api.get("/training/progress/");
  },

  /**
   * Get specific module with rider's progress
   * GET /training/progress/{moduleId}/
   *
   * @param {number} moduleId - Module ID
   * @returns {Promise<Object>} Module with progress data
   */
  getModuleProgress(moduleId) {
    return api.get(`/training/progress/${moduleId}/`);
  },

  /**
   * Track video watching progress
   * POST /training/progress/{moduleId}/video-progress/
   *
   * @param {number} moduleId - Module ID
   * @param {number} watchPercentage - Watch percentage (0-100)
   * @param {number} videoPosition - Current video position in seconds
   * @returns {Promise<Object>} Updated progress object
   */
  trackVideoProgress(moduleId, watchPercentage, videoPosition) {
    return api.post(`/training/progress/${moduleId}/video-progress/`, {
      watch_percentage: watchPercentage,
      video_position: videoPosition,
    });
  },

  /**
   * Mark video as watched (90%+ complete)
   * POST /training/progress/{moduleId}/mark-watched/
   *
   * @param {number} moduleId - Module ID
   * @returns {Promise<Object>} Updated progress object with watch_percentage = 100
   */
  markVideoWatched(moduleId) {
    return api.post(`/training/progress/${moduleId}/mark-watched/`, {});
  },

  /**
   * Submit quiz answers
   * POST /training/progress/{moduleId}/submit-quiz/
   *
   * @param {number} moduleId - Module ID
   * @param {Array<number>} answers - Array of answer indices
   * @returns {Promise<Object>} Quiz result {passed, score, attempts, message, next_module_unlocked}
   */
  submitQuiz(moduleId, answers) {
    return api.post(`/training/progress/${moduleId}/submit-quiz/`, {
      answers: answers,
    });
  },
};

export default trainingService;
