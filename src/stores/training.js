import { defineStore } from "pinia";
import { trainingService } from "@/api/training.service";

/**
 * Training Store - Manages training modules and rider progress
 *
 * Provides centralized state management for training academy.
 * Tracks modules, rider progress, quiz submissions, and video watching.
 *
 * Data managed:
 * - All training modules with content
 * - Rider's progress for each module
 * - Watch percentages and quiz scores
 * - Module unlock status
 */
export const useTrainingStore = defineStore("training", {
  state: () => ({
    // Training modules with content
    modules: [],

    // Rider's progress for each module (moduleId -> progress object)
    progress: {},

    // Loading/error states
    loading: false,
    loadingProgress: false,
    submittingQuiz: {},
    trackingVideo: {},
    error: null,
    progressError: null,

    // Cache timestamps
    cacheTimestamps: {
      modules: null,
      progress: null,
    },

    // Selected/expanded module for detail view
    expandedModule: null,
    currentModule: null,
  }),

  getters: {
    /**
     * Check if any async operations are loading
     */
    isLoading: (state) =>
      state.loading ||
      state.loadingProgress ||
      Object.values(state.submittingQuiz).some((v) => v) ||
      Object.values(state.trackingVideo).some((v) => v),

    /**
     * Get all modules sorted by sequence number
     */
    sortedModules: (state) => {
      return [...state.modules].sort(
        (a, b) => a.sequence_number - b.sequence_number,
      );
    },

    /**
     * Get count of completed modules
     */
    completedCount: (state) => {
      return state.modules.filter((m) => {
        const prog = state.progress[m.module_id];
        return prog && prog.status === "completed";
      }).length;
    },

    /**
     * Get total modules count
     */
    totalModules: (state) => state.modules.length,

    /**
     * Get completion percentage
     */
    completionPercentage: (state) => {
      const total = state.modules.length;
      if (total === 0) return 0;
      const completed = state.modules.filter((m) => {
        const prog = state.progress[m.module_id];
        return prog && prog.status === "completed";
      }).length;
      return Math.round((completed / total) * 100);
    },

    /**
     * Check if all modules are completed
     */
    allModulesCompleted: (state) => {
      if (state.modules.length === 0) return false;
      return state.modules.every((m) => {
        const prog = state.progress[m.module_id];
        return prog && prog.status === "completed";
      });
    },

    /**
     * Get module by ID
     */
    getModule: (state) => (moduleId) => {
      return state.modules.find((m) => m.module_id === moduleId);
    },

    /**
     * Get progress for specific module
     */
    getProgress: (state) => (moduleId) => {
      return state.progress[moduleId] || null;
    },

    /**
     * Check if module is unlocked
     */
    isModuleUnlocked: (state) => (moduleId) => {
      const module = state.modules.find((m) => m.module_id === moduleId);
      if (!module) return false;

      // First module always unlocked
      if (module.sequence_number === 1) return true;

      // Check if previous module is completed
      const previousModule = state.modules.find(
        (m) => m.sequence_number === module.sequence_number - 1,
      );
      if (!previousModule) return false;

      const previousProgress = state.progress[previousModule.module_id];
      return previousProgress && previousProgress.status === "completed";
    },

    /**
     * Get module completion status
     */
    getModuleStatus: (state) => (moduleId) => {
      const prog = state.progress[moduleId];
      if (!prog) return "not_started";
      return prog.status;
    },

    /**
     * Get module watch percentage
     */
    getWatchPercentage: (state) => (moduleId) => {
      const prog = state.progress[moduleId];
      return prog ? prog.watch_percentage : 0;
    },

    /**
     * Get quiz score for module
     */
    getQuizScore: (state) => (moduleId) => {
      const prog = state.progress[moduleId];
      return prog ? prog.quiz_score : null;
    },

    /**
     * Check if quiz is passed
     */
    isQuizPassed: (state) => (moduleId) => {
      const prog = state.progress[moduleId];
      return prog ? prog.quiz_passed : false;
    },
  },

  actions: {
    /**
     * Fetch all training modules
     * Caches for 30 minutes
     */
    async fetchModules(force = false) {
      // Check cache validity
      if (
        !force &&
        this.cacheTimestamps.modules &&
        Date.now() - this.cacheTimestamps.modules < 30 * 60 * 1000
      ) {
        return this.modules;
      }

      this.loading = true;
      this.error = null;

      try {
        const response = await trainingService.getModules();
        
        // Handle response - could be array directly or object with data property
        let modulesList = [];
        if (Array.isArray(response)) {
          modulesList = response;
        } else if (response && Array.isArray(response.data)) {
          modulesList = response.data;
        } else if (response && response.data && response.data.results && Array.isArray(response.data.results)) {
          modulesList = response.data.results;
        } else if (response && response.results && Array.isArray(response.results)) {
          modulesList = response.results;
        }
        
        this.modules = modulesList;
        this.cacheTimestamps.modules = Date.now();
        return this.modules;
      } catch (error) {
        console.error("[trainingStore.fetchModules] Error:", error.message);
        this.error = error.message || "Failed to fetch training modules";
        this.modules = []; // Reset to empty array on error
        throw error;
      } finally {
        this.loading = false;
      }
    },

    /**
     * Fetch current rider's training progress
     * Includes module data with progress
     */
    async fetchProgress(force = false) {
      // Don't cache progress - always fetch fresh
      this.loadingProgress = true;
      this.progressError = null;

      try {
        const response = await trainingService.getProgress();
        
        // Handle response - could be array directly or object with data property
        let data = [];
        if (Array.isArray(response)) {
          data = response;
        } else if (response && Array.isArray(response.data)) {
          data = response.data;
        } else if (response && response.data && response.data.results && Array.isArray(response.data.results)) {
          data = response.data.results;
        } else if (response && response.results && Array.isArray(response.results)) {
          data = response.results;
        }

        // Parse response and update modules + progress
        data.forEach((item) => {
          // Find existing module or create new one with minimal data
          let existingModule = this.modules.find((m) => m.module_id === item.module_id);
          
          if (!existingModule) {
            // Module doesn't exist yet, add it
            this.modules.push({
              module_id: item.module_id,
              code: item.code,
              title: item.title,
              description: item.description,
              sequence_number: item.sequence_number,
              video_duration_minutes: item.video_duration_minutes,
              thumbnail_url: item.thumbnail_url,
              content_type: item.content_type,
              is_required: item.is_required,
              pass_score: item.pass_score,
              min_watch_percentage: item.min_watch_percentage,
              content: item.content,
            });
          } else {
            // Update existing module with latest data
            Object.assign(existingModule, {
              code: item.code,
              title: item.title,
              description: item.description,
              sequence_number: item.sequence_number,
              video_duration_minutes: item.video_duration_minutes,
              thumbnail_url: item.thumbnail_url,
              content_type: item.content_type,
              is_required: item.is_required,
              pass_score: item.pass_score,
              min_watch_percentage: item.min_watch_percentage,
              content: item.content,
            });
          }

          // Update progress
          if (item.progress) {
            this.progress[item.module_id] = item.progress;
          }
        });

        this.cacheTimestamps.progress = Date.now();
        return data;
      } catch (error) {
        console.error("[trainingStore.fetchProgress] Error:", error.message);
        this.progressError =
          error.message || "Failed to fetch training progress";
        throw error;
      } finally {
        this.loadingProgress = false;
      }
    },

    /**
     * Update video progress LOCAL ONLY (instant, no API call)
     * Used for real-time UI updates as user watches video
     */
    updateVideoProgressLocal(moduleId, watchPercentage, videoPosition) {
      // Ensure progress object exists for this module
      if (!this.progress[moduleId]) {
        this.progress[moduleId] = {
          watch_percentage: 0,
          status: 'not_started',
          quiz_passed: false,
        };
      }

      // Update watch percentage (only increase, never decrease)
      this.progress[moduleId].watch_percentage = Math.max(
        this.progress[moduleId].watch_percentage,
        watchPercentage
      );

      // Update status based on watch percentage
      if (this.progress[moduleId].status === 'not_started' && watchPercentage > 0) {
        this.progress[moduleId].status = 'in_progress';
      }

      // Store last watched position for resume functionality
      this.progress[moduleId].last_watched_position = videoPosition;
    },

    /**
     * Track video progress - save to backend
     * Called periodically (debounced) from component
     */
    async trackVideoProgress(moduleId, watchPercentage, videoPosition) {
      if (!this.trackingVideo[moduleId]) {
        this.trackingVideo[moduleId] = false;
      }

      this.trackingVideo[moduleId] = true;

      try {
        const response = await trainingService.trackVideoProgress(
          moduleId,
          watchPercentage,
          videoPosition,
        );

        // Update local progress
        if (response.progress) {
          this.progress[moduleId] = response.progress;
        }

        return response;
      } catch (error) {
        console.error(
          `[trainingStore.trackVideoProgress] Error for module ${moduleId}:`,
          error.message,
        );
        throw error;
      } finally {
        this.trackingVideo[moduleId] = false;
      }
    },

    /**
     * Mark video as watched
     */
    async markVideoWatched(moduleId) {
      this.trackingVideo[moduleId] = true;
      console.log(`[trainingStore.markVideoWatched] Starting for module ${moduleId}`);

      try {
        const response = await trainingService.markVideoWatched(moduleId);
        console.log(`[trainingStore.markVideoWatched] Response:`, response);

        // Update local progress
        if (response.progress) {
          console.log(`[trainingStore.markVideoWatched] Updating progress for module ${moduleId}:`, response.progress);
          this.progress[moduleId] = response.progress;
        }

        console.log(`[trainingStore.markVideoWatched] Success! Module status is now:`, this.progress[moduleId]?.status);
        return response;
      } catch (error) {
        console.error(
          `[trainingStore.markVideoWatched] Error for module ${moduleId}:`,
          error.message,
        );
        throw error;
      } finally {
        this.trackingVideo[moduleId] = false;
      }
    },

    /**
     * Submit quiz answers
     */
    async submitQuiz(moduleId, answers) {
      if (!this.submittingQuiz[moduleId]) {
        this.submittingQuiz[moduleId] = false;
      }

      this.submittingQuiz[moduleId] = true;
      console.log(`[trainingStore.submitQuiz] Starting for module ${moduleId}`);

      try {
        const response = await trainingService.submitQuiz(moduleId, answers);
        console.log(`[trainingStore.submitQuiz] API Response:`, response);

        // Update progress from API response (most authoritative)
        if (response.data && response.data.progress) {
          console.log(`[trainingStore.submitQuiz] Updating progress from response.data.progress`);
          this.progress[moduleId] = response.data.progress;
        } else if (response.progress) {
          console.log(`[trainingStore.submitQuiz] Updating progress from response.progress`);
          this.progress[moduleId] = response.progress;
        } else if (this.progress[moduleId]) {
          // Fallback: manually update if API doesn't return full progress
          console.log(`[trainingStore.submitQuiz] Using fallback manual update`);
          this.progress[moduleId].quiz_passed = response.passed || response.data?.passed;
          this.progress[moduleId].quiz_score = response.score || response.data?.score;
          this.progress[moduleId].quiz_attempts = response.attempts || response.data?.attempts;

          // Update module status if passed
          const passed = response.passed || response.data?.passed;
          if (passed) {
            this.progress[moduleId].status = "completed";
            this.progress[moduleId].completed_at = new Date().toISOString();
          } else {
            this.progress[moduleId].status = "quiz_failed";
          }
        }

        console.log(`[trainingStore.submitQuiz] Final progress state:`, this.progress[moduleId]);

        // If quiz passed and next module unlocked, reload all progress to get updated unlock status
        const passed = response.passed || (response.data && response.data.passed);
        const nextUnlocked = response.next_module_unlocked || (response.data && response.data.next_module_unlocked);
        if (passed && nextUnlocked) {
          console.log(`[trainingStore.submitQuiz] Quiz passed! Reloading progress to unlock next module`);
          try {
            await this.fetchProgress(true); // Force refresh
          } catch (e) {
            console.warn("[trainingStore.submitQuiz] Could not reload progress after quiz pass:", e.message);
          }
        }

        return response;
      } catch (error) {
        console.error(
          `[trainingStore.submitQuiz] Error for module ${moduleId}:`,
          error.message,
        );
        throw error;
      } finally {
        this.submittingQuiz[moduleId] = false;
      }
    },

    /**
     * Set expanded module for detail view
     */
    setExpandedModule(moduleId) {
      this.expandedModule = moduleId;
      this.currentModule = this.getModule(moduleId);
    },

    /**
     * Clear expanded module
     */
    clearExpandedModule() {
      this.expandedModule = null;
      this.currentModule = null;
    },

    /**
     * Force refresh all data
     */
    async refreshAll() {
      try {
        await this.fetchModules(true);
        await this.fetchProgress(true);
      } catch (error) {
        console.error("[trainingStore.refreshAll] Error:", error.message);
        throw error;
      }
    },
  },
});
