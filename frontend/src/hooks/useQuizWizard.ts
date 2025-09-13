import { useState, useEffect, useCallback } from 'react';
import { QuizDraft, QuizWizardStep, Quiz } from '../types';
import { quizService } from '../services/quizService';

const AUTOSAVE_DELAY = 2000; // 2 seconds

const defaultDraft: QuizDraft = {
  step: 0,
  basicDetails: {
    title: '',
    description: '',
    category: '',
    tags: []
  },
  questions: [],
  settings: {
    difficulty: 'medium',
    duration: 30,
    passingScore: 70,
    shuffleQuestions: false,
    shuffleOptions: false,
    showResults: true,
    allowRetake: false,
    timeLimit: true,
    proctoring: false
  },
  metadata: {
    createdAt: new Date().toISOString(),
    lastSaved: new Date().toISOString(),
    version: 1
  }
};

const wizardSteps: QuizWizardStep[] = [
  {
    id: 'basics',
    title: 'Quiz Details',
    description: 'Set up basic information about your quiz',
    completed: false,
    canSkip: false
  },
  {
    id: 'questions',
    title: 'Questions',
    description: 'Add and configure your quiz questions',
    completed: false,
    canSkip: false
  },
  {
    id: 'settings',
    title: 'Settings',
    description: 'Configure quiz behavior and rules',
    completed: false,
    canSkip: true
  },
  {
    id: 'review',
    title: 'Review & Publish',
    description: 'Review your quiz and publish it',
    completed: false,
    canSkip: false
  }
];

export const useQuizWizard = (quizId?: string) => {
  const [draft, setDraft] = useState<QuizDraft>(defaultDraft);
  const [steps, setSteps] = useState<QuizWizardStep[]>(wizardSteps);
  const [currentStep, setCurrentStep] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const isEditMode = Boolean(quizId);

  // Helper function to convert Quiz to QuizDraft
  const convertQuizToDraft = useCallback((quiz: Quiz): QuizDraft => {
    return {
      id: quiz.id.toString(),
      step: 0,
      basicDetails: {
        title: quiz.title,
        description: quiz.description,
        category: quiz.category,
        tags: [] // Assuming tags aren't in the Quiz type yet
      },
      questions: quiz.questions.map(q => ({
        id: q.id.toString(),
        question: q.question,
        options: q.options,
        correctAnswer: q.correctAnswer,
        explanation: q.explanation,
        points: 1 // Default points if not available
      })),
      settings: {
        difficulty: quiz.difficulty,
        duration: quiz.duration,
        passingScore: 70, // Default if not available
        shuffleQuestions: false,
        shuffleOptions: false,
        showResults: true,
        allowRetake: false,
        timeLimit: true,
        proctoring: false
      },
      metadata: {
        createdAt: quiz.createdAt,
        lastSaved: quiz.updatedAt || quiz.createdAt,
        version: 1
      }
    };
  }, []);

  // Load existing quiz data or draft from localStorage
  useEffect(() => {
    const loadQuizData = async () => {
      if (isEditMode && quizId) {
        // Load existing quiz for editing
        setIsLoading(true);
        setLoadError(null);
        try {
          const quiz = await quizService.getQuizById(parseInt(quizId));
          const draftFromQuiz = convertQuizToDraft(quiz);
          setDraft(draftFromQuiz);
          setCurrentStep(0);
        } catch (error) {
          console.error('Failed to load quiz for editing:', error);
          setLoadError(error instanceof Error ? error.message : 'Failed to load quiz');
        } finally {
          setIsLoading(false);
        }
      } else {
        // Load draft from localStorage for new quiz
        const loadDraft = () => {
          try {
            const savedDraft = localStorage.getItem('quiz-draft');
            if (savedDraft) {
              const parsed = JSON.parse(savedDraft);
              setDraft(parsed);
              setCurrentStep(parsed.step || 0);
              setLastSaved(new Date(parsed.metadata.lastSaved));
            }
          } catch (error) {
            console.error('Failed to load quiz draft:', error);
          }
        };
        loadDraft();
      }
    };

    loadQuizData();
  }, [isEditMode, quizId, convertQuizToDraft]);

  // Auto-save functionality
  const saveDraft = useCallback(async (draftToSave: QuizDraft) => {
    setIsSaving(true);
    try {
      const updatedDraft = {
        ...draftToSave,
        metadata: {
          ...draftToSave.metadata,
          lastSaved: new Date().toISOString(),
          version: draftToSave.metadata.version + 1
        }
      };

      // Only save to localStorage for new quizzes, not when editing
      if (!isEditMode) {
        localStorage.setItem('quiz-draft', JSON.stringify(updatedDraft));
      }
      setLastSaved(new Date());
      setHasUnsavedChanges(false);
      
      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 500));
    } catch (error) {
      console.error('Failed to save quiz draft:', error);
    } finally {
      setIsSaving(false);
    }
  }, [isEditMode]);

  // Debounced auto-save
  useEffect(() => {
    if (hasUnsavedChanges) {
      const timeoutId = setTimeout(() => {
        saveDraft(draft);
      }, AUTOSAVE_DELAY);

      return () => clearTimeout(timeoutId);
    }
  }, [draft, hasUnsavedChanges, saveDraft]);

  // Update specific section of draft
  const updateBasicDetails = useCallback((details: Partial<QuizDraft['basicDetails']>) => {
    setDraft(prev => ({
      ...prev,
      basicDetails: { ...prev.basicDetails, ...details }
    }));
    setHasUnsavedChanges(true);
  }, []);

  const updateQuestions = useCallback((questions: QuizDraft['questions']) => {
    setDraft(prev => ({ ...prev, questions }));
    setHasUnsavedChanges(true);
  }, []);

  const updateSettings = useCallback((settings: Partial<QuizDraft['settings']>) => {
    setDraft(prev => ({
      ...prev,
      settings: { ...prev.settings, ...settings }
    }));
    setHasUnsavedChanges(true);
  }, []);

  // Navigation functions
  const goToStep = useCallback((stepIndex: number) => {
    if (stepIndex >= 0 && stepIndex < steps.length) {
      setCurrentStep(stepIndex);
      setDraft(prev => ({ ...prev, step: stepIndex }));
      setHasUnsavedChanges(true);
    }
  }, [steps.length]);

  const nextStep = useCallback(() => {
    if (currentStep < steps.length - 1) {
      goToStep(currentStep + 1);
    }
  }, [currentStep, steps.length, goToStep]);

  const previousStep = useCallback(() => {
    if (currentStep > 0) {
      goToStep(currentStep - 1);
    }
  }, [currentStep, goToStep]);

  // Validation functions
  const validateBasicDetails = useCallback((basicDetails = draft.basicDetails) => {
    const errors: string[] = [];
    
    if (!basicDetails.title.trim()) {
      errors.push('Quiz title is required');
    }
    
    if (!basicDetails.description.trim()) {
      errors.push('Quiz description is required');
    }
    
    if (!basicDetails.category.trim()) {
      errors.push('Quiz category is required');
    }

    return errors;
  }, [draft.basicDetails]);

  const validateQuestions = useCallback((questions = draft.questions) => {
    const errors: string[] = [];
    
    if (questions.length === 0) {
      errors.push('At least one question is required');
    }

    questions.forEach((question, index) => {
      if (!question.question.trim()) {
        errors.push(`Question ${index + 1}: Question text is required`);
      }
      
      const validOptions = question.options.filter(opt => opt.trim());
      if (validOptions.length < 2) {
        errors.push(`Question ${index + 1}: At least 2 options are required`);
      }
      
      if (question.correctAnswer === null || question.correctAnswer === undefined) {
        errors.push(`Question ${index + 1}: Correct answer must be selected`);
      }
    });

    return errors;
  }, [draft.questions]);

  const validateSettings = useCallback((settings = draft.settings) => {
    const errors: string[] = [];
    
    if (settings.duration < 1 || settings.duration > 180) {
      errors.push('Duration must be between 1 and 180 minutes');
    }
    
    if (settings.passingScore < 0 || settings.passingScore > 100) {
      errors.push('Passing score must be between 0 and 100');
    }

    return errors;
  }, [draft.settings]);

  const validateCurrentStep = useCallback(() => {
    let errors: string[] = [];
    
    switch (currentStep) {
      case 0:
        errors = validateBasicDetails();
        break;
      case 1:
        errors = validateQuestions();
        break;
      case 2:
        errors = validateSettings();
        break;
      case 3:
        errors = [...validateBasicDetails(), ...validateQuestions(), ...validateSettings()];
        break;
    }

    setValidationErrors(errors);
    return errors.length === 0;
  }, [currentStep, validateBasicDetails, validateQuestions, validateSettings]);

  // Run validation when draft changes
  useEffect(() => {
    validateCurrentStep();
  }, [draft, currentStep, validateCurrentStep]);

  // Mark step as completed
  const completeStep = useCallback((stepIndex: number) => {
    setSteps(prev => prev.map((step, index) => 
      index === stepIndex ? { ...step, completed: true } : step
    ));
  }, []);

  // Check if current step can be completed
  const canCompleteCurrentStep = useCallback(() => {
    return validateCurrentStep();
  }, [validateCurrentStep]);

  // Reset draft
  const resetDraft = useCallback(() => {
    setDraft(defaultDraft);
    setCurrentStep(0);
    setSteps(wizardSteps);
    setValidationErrors([]);
    setHasUnsavedChanges(false);
    if (!isEditMode) {
      localStorage.removeItem('quiz-draft');
    }
  }, [isEditMode]);

  // Clear saved draft
  const clearSavedDraft = useCallback(() => {
    if (!isEditMode) {
      localStorage.removeItem('quiz-draft');
    }
    setLastSaved(null);
    setHasUnsavedChanges(false);
  }, [isEditMode]);

  return {
    // State
    draft,
    steps,
    currentStep,
    isSaving,
    isLoading,
    loadError,
    lastSaved,
    hasUnsavedChanges,
    validationErrors,
    isEditMode,
    
    // Update functions
    updateBasicDetails,
    updateQuestions,
    updateSettings,
    
    // Navigation
    goToStep,
    nextStep,
    previousStep,
    
    // Validation
    validateCurrentStep,
    canCompleteCurrentStep,
    completeStep,
    
    // Utility
    saveDraft: () => saveDraft(draft),
    resetDraft,
    clearSavedDraft,
    
    // Computed values
    isFirstStep: currentStep === 0,
    isLastStep: currentStep === steps.length - 1,
    progress: ((currentStep + 1) / steps.length) * 100,
    canGoNext: validationErrors.length === 0,
    canGoBack: currentStep > 0
  };
};