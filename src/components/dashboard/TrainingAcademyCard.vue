<template>
  <div class="card">
    <div class="card-header">
      <div class="header-content">
        <div class="card-title">🎓 Training Academy</div>
        <p class="card-subtitle">
          Complete all training modules to become an expert driver
        </p>
      </div>
      <div class="progress-info">
        <span class="card-badge"
          >{{ completedCount }} of {{ modules.length }} Complete</span
        >
        <div class="progress-bar">
          <div
            class="progress-fill"
            :style="{ width: progressPercentage + '%' }"
          ></div>
        </div>
      </div>
    </div>

    <div class="card-body">
      <div class="modules-list">
        <div
          v-for="(module, index) in modules"
          :key="module.module_id"
          class="accordion-item"
          :class="{ 'is-open': expandedModule === module.module_id }"
        >
          <!-- Accordion Header -->
          <div
            class="accordion-header"
            @click="isModuleUnlocked(module.module_id) && toggleModule(module.module_id)"
            :class="{ 'is-locked': !isModuleUnlocked(module.module_id) }"
          >
            <div class="header-left">
              <div
                class="module-number"
                :class="module.completed ? 'completed' : ''"
              >
                {{ module.completed ? "✓" : index + 1 }}
              </div>
              <div class="header-info">
                <div class="module-title">{{ module.title }}</div>
                <div class="module-meta">
                  <span class="duration">⏱️ {{ module.duration }} minutes</span>
                  <span class="separator">•</span>
                  <span class="content-type">{{ module.type }}</span>
                </div>
              </div>
            </div>
            <div class="header-right">
              <span
                class="status-badge"
                :class="
                  module.completed
                    ? 'completed'
                    : module.started
                      ? 'in-progress'
                      : !isModuleUnlocked(module.module_id)
                        ? 'locked'
                        : 'not-started'
                "
              >
                {{
                  module.completed
                    ? "✓ Completed"
                    : !isModuleUnlocked(module.module_id)
                      ? "🔒 Locked"
                      : module.started
                        ? `${module.watchPercentage}% Watched`
                        : "Not Started"
                }}
              </span>
              <div
                class="chevron"
                :class="{
                  rotated: expandedModule === module.module_id,
                  'is-locked': !isModuleUnlocked(module.module_id),
                }"
              >
                ›
              </div>
            </div>
          </div>

          <!-- Accordion Content -->
          <transition name="expand">
            <div v-if="expandedModule === module.module_id" class="accordion-content">
              <!-- Description -->
              <div class="content-section">
                <h4 class="section-title">📝 Overview</h4>
                <p class="description">{{ module.description }}</p>
              </div>

              <!-- Learning Objectives -->
              <div class="content-section">
                <h4 class="section-title">🎯 Learning Objectives</h4>
                <ul class="objectives-list">
                  <li v-for="(objective, idx) in module.objectives" :key="idx">
                    {{ objective }}
                  </li>
                </ul>
              </div>

              <!-- Video Player -->
              <div class="content-section">
                <h4 class="section-title">📹 Watch Tutorial</h4>
                <div class="video-container">
                  <video
                    ref="videoPlayer"
                    :id="`video-${module.module_id}`"
                    class="video-player"
                    controls
                    @timeupdate="trackVideoProgress(module.module_id)"
                    @ended="markModuleCompleted(module.module_id)"
                  >
                    <source :src="module.videoUrl" type="video/mp4" />
                    Your browser does not support the video tag.
                  </video>
                  <div class="video-info">
                    <span>{{ module.watchPercentage }}% watched</span>
                    <span
                      v-if="module.watchPercentage >= 90"
                      class="watch-complete"
                      >✓ Watched</span
                    >
                  </div>
                </div>
              </div>

              <!-- Key Points -->
              <div class="content-section">
                <h4 class="section-title">💡 Key Points</h4>
                <ul class="key-points-list">
                  <li v-for="(point, idx) in module.keyPoints" :key="idx">
                    {{ point }}
                  </li>
                </ul>
              </div>

              <!-- Quiz/Test -->
              <div class="content-section">
                <h4 class="section-title">
                  ✅ Quick Check - Pass to Unlock Next Module
                </h4>
                <!-- Dynamic message based on progress -->
                <p v-if="!module.canTakeQuiz" class="section-description" style="color: #ff6b6b; margin-bottom: 1rem; font-size: 0.95rem;">
                  ⏱️ Please watch at least {{ module.min_watch_percentage }}% of the video first (currently {{ module.watchPercentage }}%). The quiz will unlock once you've watched enough.
                </p>
                <p v-else-if="!module.quizPassed" class="section-description" style="color: #666; margin-bottom: 1rem; font-size: 0.95rem;">
                  ✅ Great! You've watched the video. Now complete this quick quiz to verify your understanding and unlock the next module. 
                  You need to score {{ module.pass_score }}% or higher to pass. Good luck! 🚀
                </p>
                <div class="quiz-container">
                  <!-- Quiz Questions (always visible unless passed in backend) -->
                  <div v-if="!module.quizPassed && module.canTakeQuiz">
                    <div
                      v-for="(question, qIdx) in module.quiz"
                      :key="qIdx"
                      class="quiz-question"
                    >
                      <p class="question-text">
                        {{ qIdx + 1 }}. {{ question.question }}
                      </p>
                      <div class="options-list">
                        <label
                          v-for="(option, optIdx) in question.options"
                          :key="optIdx"
                          class="option-label"
                          :class="{
                            selected:
                              getModuleState(module.module_id)?.selectedAnswers[qIdx] === optIdx,
                            correct:
                              question.correct_answer === optIdx && getModuleState(module.module_id)?.showResults,
                            incorrect:
                              getModuleState(module.module_id)?.selectedAnswers[qIdx] === optIdx &&
                              question.correct_answer !== optIdx &&
                              getModuleState(module.module_id)?.showResults,
                          }"
                        >
                          <input
                            type="radio"
                            :name="`quiz-${module.module_id}-${qIdx}`"
                            :value="optIdx"
                            :checked="
                              getModuleState(module.module_id)?.selectedAnswers[qIdx] === optIdx
                            "
                            @change="selectAnswer(module.module_id, qIdx, optIdx)"
                            :disabled="getModuleState(module.module_id)?.showResults"
                          />
                          <span class="option-text">{{ option }}</span>
                          <span
                            v-if="
                              getModuleState(module.module_id)?.showResults && question.correct_answer === optIdx
                            "
                            class="correct-mark"
                            >✓</span
                          >
                          <span
                            v-if="
                              getModuleState(module.module_id)?.showResults &&
                              getModuleState(module.module_id)?.selectedAnswers[qIdx] === optIdx &&
                              question.correct_answer !== optIdx
                            "
                            class="incorrect-mark"
                            >✗</span
                          >
                        </label>
                      </div>
                    </div>

                    <!-- Submit Button -->
                    <button
                      v-if="!getModuleState(module.module_id)?.showResults && isQuizAnswered(module.module_id)"
                      class="btn btn-primary"
                      @click="submitQuiz(module.module_id)"
                    >
                      Submit Quiz
                    </button>
                  </div>

                  <!-- Quiz Results -->
                  <div v-if="getModuleState(module.module_id)?.showResults" class="quiz-results">
                    <div v-if="getModuleState(module.module_id)?.sessionQuizPassed" class="results-passed">
                      <p class="results-title">🎉 Quiz Passed!</p>
                      <p class="results-score">
                        You scored {{ calculateQuizScore(module.module_id) }}%
                      </p>
                      <p class="results-message">
                        Great job! You can now complete this module.
                      </p>
                    </div>
                    <div v-else class="results-failed">
                      <p class="results-title">❌ Quiz Failed</p>
                      <p class="results-score">
                        You scored {{ calculateQuizScore(module.module_id) }}%
                      </p>
                      <p class="results-message">
                        You need at least {{ module.pass_score }}% to pass. Please review the
                        material and try again.
                      </p>
                      <button class="btn btn-retry" @click="retryQuiz(module.module_id)">
                        Retry Quiz
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Action Buttons -->
              <div class="action-buttons">
                <button
                  v-if="!module.completed"
                  class="btn btn-primary"
                  @click="markModuleCompleted(module.module_id)"
                  :disabled="module.watchPercentage < 90 || !getModuleState(module.module_id)?.sessionQuizPassed"
                >
                  <span v-if="module.watchPercentage < 90"
                    >Watch video to unlock ({{ module.watchPercentage }}%
                    complete)</span
                  >
                  <span v-else-if="!getModuleState(module.module_id)?.sessionQuizPassed"
                    >Complete quiz to unlock</span
                  >
                  <span v-else>✓ Mark as Complete</span>
                </button>
                <button v-else class="btn btn-completed" disabled>
                  ✓ Completed on {{ module.completedDate }}
                </button>
                <button class="btn btn-secondary" @click="toggleModule(module.module_id)">
                  Collapse
                </button>
              </div>
            </div>
          </transition>
        </div>
      </div>

      <!-- Completion Message -->
      <div v-if="completedCount === modules.length" class="completion-message">
        <div class="celebration">🎉</div>
        <h3>Congratulations!</h3>
        <p>You have completed all training modules!</p>
        <div v-if="isSubmittingTraining" class="processing-message">
          <div class="spinner"></div>
          <p>✨ Activating your training...</p>
        </div>
        <div v-else-if="trainingAlreadySubmitted" class="success-message">
          <p style="color: #10b981; font-weight: bold">
            ✓ Training marked as complete!
          </p>
          <p>You're ready to activate your account and start delivering.</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from "vue";
import { useAuthStore } from "@/stores/auth";
import { useUiStore } from "@/stores/ui";
import { useTrainingStore } from "@/stores/training";
import { riderService } from "@/api/riders.service";

const auth = useAuthStore();
const ui = useUiStore();
const training = useTrainingStore();
const emit = defineEmits(["action"]);

const isSubmittingTraining = ref(false);
const localModuleState = ref(new Map()); // Track local state (selected answers, expanded, etc.)
const videoProgressTimers = {}; // Track debounce timers per module

// Load training data on component mount
onMounted(async () => {
  try {
    await training.fetchModules();
    await training.fetchProgress();
  } catch (error) {
    console.error("[TrainingAcademyCard] Error loading training data:", error);
    ui.addToast({
      type: "error",
      message: "Failed to load training modules",
      timeout: 4000,
    });
  }
});

// Clean up debounce timers on component unmount
onUnmounted(() => {
  Object.keys(videoProgressTimers).forEach(moduleId => {
    if (videoProgressTimers[moduleId]) {
      clearTimeout(videoProgressTimers[moduleId]);
    }
  });
});

// Helper to get local state for a module
const getModuleLocalState = (moduleId) => {
  if (!localModuleState.value.has(moduleId)) {
    localModuleState.value.set(moduleId, {
      selectedAnswers: {},
      showResults: false,
      sessionQuizPassed: false,  // Track if quiz passed in THIS session
    });
  }
  return localModuleState.value.get(moduleId);
};

// Template helper - returns state object for a module
const getModuleState = (moduleId) => {
  return getModuleLocalState(moduleId);
};

// Prepare modules with backend data + local state
const modules = computed(() => {
  // Force dependency on training.progress to trigger re-evaluation
  const progressData = { ...training.progress };
  
  return training.sortedModules.map((backendModule) => {
    const localState = getModuleLocalState(backendModule.module_id);
    const storeProgress = training.getProgress(backendModule.module_id);
    
    // Build full video URL if relative path is provided
    let videoUrl = backendModule.video_url || "";
    if (videoUrl && !videoUrl.startsWith('http')) {
      // Relative path like 'training/videos/module_1.mp4'
      // Convert to http://localhost:8000/media/training/videos/module_1.mp4
      const apiBase = import.meta.env.VITE_API_BASE || "http://localhost:8000/api";
      const mediaBase = apiBase.replace('/api', '');
      videoUrl = `${mediaBase}/media/${videoUrl}`;
    }
    
    // Get current progress values
    const watchPercentage = storeProgress?.watch_percentage || 0;
    const status = storeProgress?.status || "not_started";
    const quizPassed = storeProgress?.quiz_passed || false;
    const completedAt = storeProgress?.completed_at;
    const isUnlocked = storeProgress?.is_unlocked || false;
    const minWatchPercentage = backendModule.min_watch_percentage || 90;
    
    // Compute can_take_quiz dynamically based on local watch percentage
    // Backend logic: if content_type == 'quiz', return is_unlocked
    //              else return watch_percentage >= min_watch_percentage
    const isVideoComplete = watchPercentage >= minWatchPercentage;
    const canTakeQuiz = backendModule.content_type === 'quiz' 
      ? isUnlocked 
      : isVideoComplete;
    
    // Map backend data to component-expected structure
    return {
      id: backendModule.module_id,
      module_id: backendModule.module_id,
      title: backendModule.title,
      type: backendModule.content_type,
      duration: backendModule.video_duration_minutes,
      description: backendModule.description,
      objectives: backendModule.content?.objectives || [],
      keyPoints: backendModule.content?.key_points || [],
      videoUrl: videoUrl,
      quiz: backendModule.content?.quiz_questions || [],
      pass_score: backendModule.pass_score || 70,
      min_watch_percentage: minWatchPercentage,
      
      // Derived from progress (directly assigned, not getters)
      watchPercentage,
      status,
      started: status !== "not_started",
      completed: status === "completed",
      completedDate: completedAt ? new Date(completedAt).toLocaleDateString() : null,
      quizPassed,
      canTakeQuiz,
      isVideoComplete,
      
      // Local state for UI
      selectedAnswers: localState.selectedAnswers,
      showResults: localState.showResults,
    };
  });
});

const expandedModule = computed({
  get: () => training.expandedModule,
  set: (value) => {
    if (value === null) {
      training.clearExpandedModule();
    } else {
      training.setExpandedModule(modules.value[value]?.module_id);
    }
  },
});

const completedCount = computed(
  () => modules.value.filter((m) => m.completed).length,
);
const progressPercentage = computed(() =>
  Math.round((completedCount.value / modules.value.length) * 100),
);

// Module unlock checking
const isModuleUnlocked = (moduleId) => {
  return training.isModuleUnlocked(moduleId);
};

// Module toggle (using store's expandedModule)
const toggleModule = (moduleId) => {
  if (isModuleUnlocked(moduleId)) {
    if (training.expandedModule === moduleId) {
      training.clearExpandedModule();
    } else {
      training.setExpandedModule(moduleId);
    }
  }
};

// Video progress tracking - UPDATE STORE INSTANTLY, debounce API save
// Video progress tracking - UPDATE STORE INSTANTLY, debounce API save
const trackVideoProgress = (moduleId) => {
  const video = document.getElementById(`video-${moduleId}`);
  if (!video) {
    console.warn(`[trackVideoProgress] Video element not found: video-${moduleId}`);
    return;
  }

  // STEP 1: INSTANT UPDATE - Calculate and update store immediately
  const percentage = Math.round((video.currentTime / video.duration) * 100);
  const videoPosition = Math.floor(video.currentTime);
  
  // Update store immediately (no await, no latency)
  training.updateVideoProgressLocal(moduleId, percentage, videoPosition);
  
  // STEP 2: DEBOUNCED SAVE - Save to backend every 10 seconds, not every update
  // Clear existing timer for this module
  if (videoProgressTimers[moduleId]) {
    clearTimeout(videoProgressTimers[moduleId]);
  }
  
  // Set new timer - will save to backend after 10 seconds of inactivity
  videoProgressTimers[moduleId] = setTimeout(() => {
    training.trackVideoProgress(moduleId, percentage, videoPosition).catch((error) => {
      console.error(`[trackVideoProgress] Error saving to backend for module ${moduleId}:`, error);
    });
    delete videoProgressTimers[moduleId];
  }, 10000); // 10 second debounce
};

// Quiz answer selection - local state only
const selectAnswer = (moduleId, questionIndex, optionIndex) => {
  const localState = getModuleLocalState(moduleId);
  localState.selectedAnswers[questionIndex] = optionIndex;
};

// Check if all quiz questions answered
const isQuizAnswered = (moduleId) => {
  const module = modules.value.find(m => m.module_id === moduleId);
  const localState = getModuleLocalState(moduleId);
  return Object.keys(localState.selectedAnswers).length === module.quiz.length;
};

// Calculate quiz score
const calculateQuizScore = (moduleId) => {
  const module = modules.value.find(m => m.module_id === moduleId);
  const localState = getModuleLocalState(moduleId);
  
  if (!module || !module.quiz || module.quiz.length === 0) {
    console.warn(`[calculateQuizScore] Module ${moduleId}: No quiz found`, { module });
    return 0;
  }
  
  if (!localState.selectedAnswers || Object.keys(localState.selectedAnswers).length === 0) {
    console.warn(`[calculateQuizScore] Module ${moduleId}: No answers selected`);
    return 0;
  }
  
  let correctAnswers = 0;
  module.quiz.forEach((question, idx) => {
    const userAnswer = localState.selectedAnswers[idx];
    const isCorrect = userAnswer === question.correct_answer;
    
    console.log(
      `[calculateQuizScore] Q${idx}: userAnswer=${userAnswer}, correct=${question.correct_answer}, match=${isCorrect}`
    );
    
    if (isCorrect) {
      correctAnswers++;
    }
  });
  
  const score = Math.round((correctAnswers / module.quiz.length) * 100);
  console.log(
    `[calculateQuizScore] Module ${moduleId}: ${correctAnswers}/${module.quiz.length} = ${score}%`
  );
  
  return score;
};

// Submit quiz - call store action
const submitQuiz = async (moduleId) => {
  const module = modules.value.find(m => m.module_id === moduleId);
  const localState = getModuleLocalState(moduleId);
  const score = calculateQuizScore(moduleId);
  const passScore = module.pass_score || 70;  // Default to 70% if not specified
  
  console.log(`[submitQuiz] Module ${moduleId}: Score ${score}%, Required ${passScore}%`);
  
  localState.showResults = true;
  localState.sessionQuizPassed = score >= passScore;  // Mark as passed if score meets requirement
  
  try {
    // Convert answers object to array
    const answersArray = Object.keys(localState.selectedAnswers)
      .sort((a, b) => parseInt(a) - parseInt(b))
      .map(key => localState.selectedAnswers[key]);
    
    console.log(`[submitQuiz] Sending to backend: ${answersArray.length} answers`);
    const response = await training.submitQuiz(module.module_id, answersArray);
    
    console.log(`[submitQuiz] Backend response:`, response);
    
    // Handle Axios response wrapper
    const passed = response.data?.passed ?? response.passed;
    const backendScore = response.data?.score ?? response.score;
    console.log(`[submitQuiz] Backend says passed: ${passed}, Backend score: ${backendScore}`);
    
    // Verify backend agrees with our calculation
    if (passed !== localState.sessionQuizPassed) {
      console.warn(`[submitQuiz] ⚠️ Mismatch! Local: ${localState.sessionQuizPassed}, Backend: ${passed}`);
      // Trust the backend result
      localState.sessionQuizPassed = passed;
    }
    
    ui.addToast({
      type: "success",
      message: `Quiz ${passed ? 'Passed' : 'Failed'}! Score: ${backendScore}%`,
      timeout: 6000,
    });
  } catch (error) {
    console.error("[submitQuiz] Error submitting quiz:", error);
    localState.sessionQuizPassed = false;
    ui.addToast({
      type: "error",
      message: error.response?.data?.error || "Failed to submit quiz. Please try again.",
      timeout: 6000,
    });
  }
};

// Retry quiz - reset only this module's quiz state
const retryQuiz = (moduleId) => {
  const localState = getModuleLocalState(moduleId);
  localState.selectedAnswers = {};
  localState.showResults = false;
  localState.sessionQuizPassed = false;
};

// Mark module as completed (called by button or when video ends)
const markModuleCompleted = async (moduleId) => {
  const module = modules.value.find(m => m.module_id === moduleId);
  const localState = getModuleLocalState(moduleId);
  
  if (!module) {
    console.error(`[markModuleCompleted] Module ${moduleId} not found`);
    return;
  }
  
  // Only allow if requirements are met: video watched 90%+ AND quiz passed locally
  if (module.watchPercentage < 90) {
    console.warn(`[markModuleCompleted] Watch percentage too low: ${module.watchPercentage}%`);
    ui.addToast({
      type: "warning",
      message: `Please watch at least 90% of the video (currently ${module.watchPercentage}%)`,
      timeout: 6000,
    });
    return;
  }
  
  if (!localState.sessionQuizPassed) {
    console.warn(`[markModuleCompleted] Quiz not passed yet`);
    ui.addToast({
      type: "warning",
      message: "Please complete the quiz first",
      timeout: 6000,
    });
    return;
  }

  try {
    console.log(`[markModuleCompleted] Marking module ${moduleId} as complete...`);
    const response = await training.markVideoWatched(moduleId);
    console.log(`[markModuleCompleted] Success:`, response);
    
    ui.addToast({
      type: "success",
      message: "Module marked as complete! 🎉",
      timeout: 6000,
    });
  } catch (error) {
    console.error("[markModuleCompleted] Error:", error);
    ui.addToast({
      type: "error",
      message: error.response?.data?.error || "Failed to mark module as complete. Please try again.",
      timeout: 6000,
    });
  }
};

// Handle training completion - call API to persist to backend
const handleTrainingCompletion = async () => {
  console.log("[TrainingAcademyCard] ===== TRAINING COMPLETION STARTED =====");
  console.log("[TrainingAcademyCard] Auth state:", auth);
  console.log("[TrainingAcademyCard] Rider object:", auth.rider);

  if (!auth.rider) {
    console.error(
      "[TrainingAcademyCard] ERROR: Rider profile is null/undefined",
    );
    ui.addToast({
      type: "error",
      message: "Rider profile not found. Please refresh and try again.",
      timeout: 4000,
    });
    return;
  }

  const riderId = auth.rider.rider_id;
  console.log("[TrainingAcademyCard] Rider ID:", riderId);

  isSubmittingTraining.value = true;

  try {
    const response = await riderService.completeTraining(riderId);

    console.log("[TrainingAcademyCard] ✅ API Response received:");
    console.log("[TrainingAcademyCard] Status:", response.status);
    console.log("[TrainingAcademyCard] Response data:", response.data);

    // Success - refresh rider profile in auth store
    await auth.loadRider();

    console.log("[TrainingAcademyCard] ✅ Rider profile refreshed");

    ui.addToast({
      type: "success",
      message:
        "Training completed! Our team will now review and activate your account to start earning.",
      timeout: 5000,
    });

    // Emit action to parent (Dashboard)
    emit("action", "training-completed");

    console.log(
      "[TrainingAcademyCard] ✅ ===== TRAINING COMPLETION SUCCESSFUL =====",
    );
  } catch (error) {
    console.error(
      "[TrainingAcademyCard] ❌ ===== ERROR DURING TRAINING COMPLETION =====",
    );
    console.error("[TrainingAcademyCard] Error:", error);

    ui.addToast({
      type: "error",
      message:
        error.response?.data?.error ||
        error.message ||
        "Failed to mark training as complete. Please try again.",
      timeout: 5000,
    });
  } finally {
    isSubmittingTraining.value = false;
  }
};

// Auto-trigger training completion when all modules are completed
const trainingAlreadySubmitted = ref(false);

watch(
  completedCount,
  async (newCount) => {
    console.log(
      "[TrainingAcademyCard] Watch: completedCount changed to:",
      newCount,
      "Total modules:",
      modules.value.length,
    );

    // Check if all modules are completed AND hasn't been submitted yet
    if (
      newCount === modules.value.length &&
      newCount > 0 &&
      !trainingAlreadySubmitted.value &&
      !isSubmittingTraining.value
    ) {
      console.log(
        "[TrainingAcademyCard] ⭐ ALL MODULES COMPLETED! Automatically triggering API call...",
      );

      // Set flag to prevent duplicate submissions
      trainingAlreadySubmitted.value = true;

      // Small delay to ensure UI updates first
      setTimeout(() => {
        handleTrainingCompletion();
      }, 500);
    }
  },
  { immediate: false },
);

emit;
</script>

<style scoped>
.card {
  background: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.08);
  transition: all 0.3s;
  border: 1px solid #e5e7eb;
}

.card:hover {
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.12);
}

.card-header {
  padding: 1.5rem;
  background: linear-gradient(135deg, #a855f7 0%, #9333ea 100%);
  color: white;
}

.header-content {
  margin-bottom: 1rem;
}

.card-title {
  font-size: 1.25rem;
  font-weight: 700;
  margin: 0;
}

.card-subtitle {
  font-size: 0.85rem;
  opacity: 0.9;
  margin: 0.5rem 0 0 0;
}

.progress-info {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.card-badge {
  padding: 0.375rem 0.75rem;
  border-radius: 8px;
  font-size: 0.75rem;
  font-weight: 700;
  background: rgba(255, 255, 255, 0.2);
  color: white;
  width: fit-content;
}

.progress-bar {
  width: 100%;
  height: 6px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 3px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: white;
  border-radius: 3px;
  transition: width 0.3s ease;
}

.card-body {
  padding: 0;
}

.modules-list {
  display: flex;
  flex-direction: column;
}

.accordion-item {
  border-bottom: 1px solid #e5e7eb;
  transition: all 0.3s ease;
}

.accordion-item.is-open {
  background: #f8fafc;
}

.accordion-header {
  padding: 1.25rem 1.5rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  cursor: pointer;
  transition: all 0.3s ease;
  user-select: none;
}

.accordion-header:hover {
  background: #f3f4f6;
}

.accordion-item.is-open .accordion-header {
  background: #f0fdf4;
  border-bottom: 2px solid #a855f7;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 1rem;
  flex: 1;
}

.module-number {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: #e9d5ff;
  color: #a855f7;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 1rem;
  flex-shrink: 0;
}

.module-number.completed {
  background: #22c55e;
  color: white;
}

.header-info {
  flex: 1;
}

.module-title {
  font-weight: 700;
  color: #0a3161;
  font-size: 0.95rem;
  margin: 0;
}

.module-meta {
  font-size: 0.8rem;
  color: #64748b;
  margin-top: 0.25rem;
}

.duration {
  font-weight: 600;
}

.separator {
  margin: 0 0.5rem;
  opacity: 0.5;
}

.content-type {
  background: #f1f5f9;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 1rem;
  flex-shrink: 0;
}

.status-badge {
  padding: 0.375rem 0.75rem;
  border-radius: 6px;
  font-size: 0.75rem;
  font-weight: 700;
  white-space: nowrap;
}

.status-badge.completed {
  background: #dcfce7;
  color: #16a34a;
}

.status-badge.in-progress {
  background: #fef3c7;
  color: #d97706;
}

.status-badge.not-started {
  background: #e5e7eb;
  color: #666;
}

.chevron {
  font-size: 1.5rem;
  color: #a855f7;
  transition: transform 0.3s ease;
  font-weight: 300;
}

.chevron.rotated {
  transform: rotate(90deg);
}

.accordion-content {
  padding: 1.5rem;
  background: white;
  border-top: 1px solid #e5e7eb;
}

.content-section {
  margin-bottom: 1.5rem;
}

.content-section:last-child {
  margin-bottom: 0;
}

.section-title {
  font-size: 0.9rem;
  font-weight: 700;
  color: #0a3161;
  margin: 0 0 0.75rem 0;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.description {
  font-size: 0.9rem;
  color: #64748b;
  line-height: 1.6;
  margin: 0;
}

.objectives-list,
.key-points-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.objectives-list li,
.key-points-list li {
  font-size: 0.9rem;
  color: #475569;
  padding-left: 1.5rem;
  position: relative;
}

.objectives-list li:before {
  content: "✓";
  position: absolute;
  left: 0;
  color: #a855f7;
  font-weight: 700;
}

.key-points-list li:before {
  content: "•";
  position: absolute;
  left: 0;
  color: #a855f7;
  font-weight: 700;
}

.video-container {
  background: #000;
  border-radius: 8px;
  overflow: hidden;
  margin: 1rem 0;
}

.video-player {
  width: 100%;
  height: auto;
  display: block;
  max-height: 400px;
}

.video-info {
  padding: 0.75rem 1rem;
  background: #0f172a;
  color: white;
  font-size: 0.8rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.watch-complete {
  background: #22c55e;
  padding: 0.25rem 0.75rem;
  border-radius: 4px;
  font-weight: 700;
  color: white;
}

.quiz-text {
  font-size: 0.9rem;
  color: #64748b;
  margin: 0;
}

.quiz-container {
  background: #f9fafb;
  padding: 1.25rem;
  border-radius: 8px;
}

.quiz-question {
  margin-bottom: 1.5rem;
}

.quiz-question:last-child {
  margin-bottom: 0;
}

.question-text {
  font-size: 0.95rem;
  font-weight: 600;
  color: #0a3161;
  margin: 0 0 0.75rem 0;
}

.options-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.option-label {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 1rem;
  background: white;
  border: 2px solid #e5e7eb;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.option-label:hover:not(:has(input:disabled)) {
  border-color: #a855f7;
  background: #f3e8ff;
}

.option-label.selected {
  border-color: #a855f7;
  background: #f3e8ff;
}

.option-label.correct {
  border-color: #22c55e;
  background: #f0fdf4;
}

.option-label.incorrect {
  border-color: #ef4444;
  background: #fef2f2;
}

.option-label input[type="radio"] {
  cursor: pointer;
}

.option-text {
  font-size: 0.9rem;
  color: #475569;
  flex: 1;
}

.correct-mark {
  color: #22c55e;
  font-weight: 700;
  font-size: 1.1rem;
}

.incorrect-mark {
  color: #ef4444;
  font-weight: 700;
  font-size: 1.1rem;
}

.quiz-results {
  margin-top: 1.5rem;
  padding: 1.25rem;
  border-radius: 8px;
}

.results-passed {
  background: #f0fdf4;
  border: 2px solid #22c55e;
}

.results-failed {
  background: #fef2f2;
  border: 2px solid #ef4444;
}

.results-title {
  font-size: 1.1rem;
  font-weight: 700;
  margin: 0 0 0.5rem 0;
}

.results-passed .results-title {
  color: #16a34a;
}

.results-failed .results-title {
  color: #dc2626;
}

.results-score {
  font-size: 1.5rem;
  font-weight: 700;
  margin: 0.5rem 0;
}

.results-passed .results-score {
  color: #16a34a;
}

.results-failed .results-score {
  color: #dc2626;
}

.results-message {
  font-size: 0.9rem;
  margin: 0.75rem 0 1rem 0;
}

.results-passed .results-message {
  color: #15803d;
}

.results-failed .results-message {
  color: #b91c1c;
}

.btn-retry {
  background: #ef4444;
  color: white;
  padding: 0.75rem 1.5rem;
  min-width: 150px;
}

.btn-retry:hover {
  background: #dc2626;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(239, 68, 68, 0.3);
}

.quiz-actions {
  display: flex;
  gap: 0.75rem;
  margin-top: 1.5rem;
}

.quiz-passed-badge {
  padding: 1rem;
  background: #dcfce7;
  border: 2px solid #22c55e;
  border-radius: 8px;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-weight: 600;
  color: #16a34a;
}

.check-icon {
  font-size: 1.25rem;
  color: #22c55e;
}

.accordion-header.is-locked {
  opacity: 0.6;
  cursor: not-allowed;
}

.accordion-header.is-locked:hover {
  background: inherit;
}

.status-badge.locked {
  background: #fee2e2;
  color: #991b1b;
}

.chevron.is-locked {
  opacity: 0.5;
}

.action-buttons {
  display: flex;
  gap: 0.75rem;
  margin-top: 1.5rem;
  flex-wrap: wrap;
}

.btn {
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  border: none;
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  flex: 1;
  min-width: 150px;
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-primary {
  background: #a855f7;
  color: white;
}

.btn-primary:not(:disabled):hover {
  background: #9333ea;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(168, 85, 247, 0.3);
}

.btn-completed {
  background: #22c55e;
  color: white;
  flex: 2;
}

.btn-secondary {
  background: white;
  color: #a855f7;
  border: 2px solid #a855f7;
  flex: 1;
}

.btn-secondary:hover {
  background: #f3e8ff;
}

.btn-success {
  background: #22c55e;
  color: white;
  width: 100%;
  padding: 1rem;
  font-size: 0.95rem;
}

.btn-success:hover {
  background: #16a34a;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(34, 197, 94, 0.3);
}

.completion-message {
  padding: 2rem;
  text-align: center;
  background: linear-gradient(135deg, #dcfce7 0%, #d1fae5 100%);
}

.celebration {
  font-size: 3rem;
  margin-bottom: 1rem;
}

.completion-message h3 {
  font-size: 1.25rem;
  color: #16a34a;
  margin: 0 0 0.5rem 0;
}

.completion-message p {
  color: #15803d;
  margin: 0 0 1rem 0;
  font-size: 0.95rem;
}

.expand-enter-active,
.expand-leave-active {
  transition: all 0.3s ease;
}

.expand-enter-from,
.expand-leave-to {
  opacity: 0;
  max-height: 0;
}

@media (max-width: 768px) {
  .header-right {
    flex-direction: column;
    gap: 0.5rem;
  }

  .action-buttons {
    flex-direction: column;
  }

  .btn {
    min-width: auto;
  }
}
</style>
