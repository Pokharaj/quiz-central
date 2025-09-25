import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Save,
  Check,
  X,
  Plus,
  Trash2,
  AlertTriangle,
  FileText,
  HelpCircle,
  Settings,
  Eye,
  Loader2,
  Clock,
  Target,
  Shield
} from 'lucide-react';
import {
  Typography,
  Card,
  CardHeader,
  CardTitle,
  Button,
  FormField,
  Input,
  Textarea,
  Checkbox,
  Badge,
  DifficultyBadge
} from '../components/ui';
import { useQuizWizard } from '../hooks/useQuizWizard';
import { quizService } from '../services/quizService';
import { CreateQuizRequest } from '../types';
import { cn } from '../utils/cn';
import { formatDistanceToNow } from 'date-fns';

const QuizWizard: React.FC = () => {
  const navigate = useNavigate();
  const { id: quizId } = useParams<{ id: string }>();
  const [isPublishing, setIsPublishing] = useState(false);
  const {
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
    updateBasicDetails,
    updateQuestions,
    updateSettings,
    goToStep,
    nextStep,
    previousStep,
    validateCurrentStep,
    completeStep,
    saveDraft,
    resetDraft,
    isFirstStep,
    isLastStep,
    progress,
    canGoNext
  } = useQuizWizard(quizId);

  const stepIcons = [FileText, HelpCircle, Settings, Eye];

  const handleNext = () => {
    if (validateCurrentStep()) {
      completeStep(currentStep);
      nextStep();
    }
  };

  const handlePublish = async () => {
    if (!validateCurrentStep()) return;

    setIsPublishing(true);
    try {
      const quizData: CreateQuizRequest = {
        title: draft.basicDetails.title,
        description: draft.basicDetails.description,
        category: draft.basicDetails.category,
        difficulty: draft.settings.difficulty,
        duration: draft.settings.duration,
        questions: draft.questions.map(q => ({
          question: q.question,
          options: q.options.filter(opt => opt.trim()),
          correctAnswer: q.correctAnswer!,
          explanation: q.explanation
        }))
      };

      let savedQuiz;
      if (isEditMode && quizId) {
        savedQuiz = await quizService.updateQuiz(parseInt(quizId), quizData);
      } else {
        savedQuiz = await quizService.createQuiz(quizData);
      }
      
      // Clear the draft and navigate to success
      resetDraft();
      navigate('/quizzes', {
        state: {
          message: isEditMode 
            ? `Quiz "${savedQuiz.title}" has been updated successfully!`
            : `Quiz "${savedQuiz.title}" has been published successfully!`,
          type: 'success'
        }
      });
    } catch (error: any) {
      console.error('Failed to save quiz:', error);
      // Handle error (show toast, etc.)
    } finally {
      setIsPublishing(false);
    }
  };

  // Show loading state when loading quiz for editing
  if (isLoading) {
    return (
      <div className="min-h-screen bg-dark-950 flex items-center justify-center">
        <Card className="p-8 text-center">
          <Loader2 className="w-12 h-12 animate-spin text-primary-500 mx-auto mb-4" />
          <Typography variant="h4" className="mb-2">Loading Quiz...</Typography>
          <Typography variant="body" color="muted">
            Preparing quiz data for editing
          </Typography>
        </Card>
      </div>
    );
  }

  // Show error state if failed to load quiz
  if (loadError) {
    return (
      <div className="min-h-screen bg-dark-950 flex items-center justify-center p-4">
        <Card variant="danger" className="max-w-md text-center p-8">
          <AlertTriangle className="w-16 h-16 text-danger-400 mx-auto mb-4" />
          <Typography variant="h3" color="danger" className="mb-4">
            Failed to Load Quiz
          </Typography>
          <Typography variant="body" className="mb-6">
            {loadError}
          </Typography>
          <div className="flex space-x-3 justify-center">
            <Button variant="outline" onClick={() => navigate('/quizzes')}>
              Back to Quizzes
            </Button>
            <Button variant="primary" onClick={() => window.location.reload()}>
              Try Again
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dark-950">
      {/* Header with Progress */}
      <div className="sticky top-0 bg-dark-900/95 backdrop-blur-xl border-b border-dark-700 z-10">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="py-4 sm:py-6">
            {/* Title and Save Status */}
            <div className="flex flex-col space-y-4 sm:flex-row sm:items-center sm:justify-between sm:space-y-0 mb-4 sm:mb-6">
              <div>
                <Typography variant="h2" className="text-xl sm:text-2xl lg:text-3xl mb-2">
                  {isEditMode ? 'Edit Quiz' : 'Create New Quiz'}
                </Typography>
                <div className="flex flex-col space-y-2 sm:flex-row sm:items-center sm:space-y-0 sm:space-x-4 text-sm text-gray-400">
                  <span>Step {currentStep + 1} of {steps.length}</span>
                  {lastSaved && (
                    <div className="flex items-center space-x-2">
                      {isSaving ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin text-primary-400" />
                          <span className="text-primary-400">Saving...</span>
                        </>
                      ) : (
                        <>
                          <Check className="w-4 h-4 text-success-400" />
                          <span>Saved {formatDistanceToNow(lastSaved)} ago</span>
                        </>
                      )}
                    </div>
                  )}
                  {hasUnsavedChanges && !isSaving && (
                    <div className="flex items-center space-x-2 text-warning-400">
                      <Clock className="w-4 h-4" />
                      <span>Unsaved changes</span>
                    </div>
                  )}
                </div>
              </div>
              
              <div className="flex flex-col space-y-2 sm:flex-row sm:items-center sm:space-y-0 sm:space-x-3">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => saveDraft()}
                  disabled={isSaving}
                  leftIcon={<Save className="w-4 h-4" />}
                  className="w-full sm:w-auto min-h-[40px]"
                >
                  {isEditMode ? 'Save Changes' : 'Save Draft'}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigate('/quizzes')}
                  className="w-full sm:w-auto min-h-[40px]"
                >
                  Cancel
                </Button>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="mb-4 sm:mb-6">
              <div className="w-full bg-dark-700 rounded-full h-2 mb-4">
                <div
                  className="bg-gradient-to-r from-primary-500 to-primary-400 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
              
              {/* Step Indicators */}
              <div className="flex justify-between">
                {steps.map((step, index) => {
                  const Icon = stepIcons[index];
                  const isActive = index === currentStep;
                  const isCompleted = step.completed || index < currentStep;
                  
                  return (
                    <button
                      key={step.id}
                      onClick={() => goToStep(index)}
                      disabled={index > currentStep && !step.canSkip}
                      className={cn(
                        "flex flex-col items-center p-1 sm:p-2 rounded-lg transition-all duration-200 min-w-0",
                        isActive && "text-primary-400 bg-primary-500/10",
                        isCompleted && !isActive && "text-success-400",
                        index > currentStep && !isActive && "text-gray-500",
                        "hover:bg-dark-800 disabled:hover:bg-transparent disabled:cursor-not-allowed"
                      )}
                    >
                      <div className={cn(
                        "w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center mb-1 sm:mb-2 border-2",
                        isActive && "border-primary-500 bg-primary-500/20",
                        isCompleted && !isActive && "border-success-500 bg-success-500/20",
                        index > currentStep && "border-gray-600"
                      )}>
                        {isCompleted && !isActive ? (
                          <Check className="w-4 h-4 sm:w-5 sm:h-5" />
                        ) : (
                          <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
                        )}
                      </div>
                      <Typography variant="caption" weight={isActive ? "semibold" : "normal"} className="text-center text-xs sm:text-sm">
                        <span className="hidden sm:inline">{step.title}</span>
                        <span className="sm:hidden">{step.title.split(' ')[0]}</span>
                      </Typography>
                      <Typography variant="caption" color="muted" className="text-center text-2xs sm:text-xs max-w-16 sm:max-w-20 hidden sm:block">
                        {step.description}
                      </Typography>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-8">
        {/* Validation Errors */}
        {validationErrors.length > 0 && (
          <Card variant="danger" className="mb-8">
            <div className="p-6">
              <div className="flex items-start space-x-3">
                <AlertTriangle className="w-5 h-5 text-danger-400 mt-0.5 flex-shrink-0" />
                <div>
                  <Typography variant="h4" color="danger" className="mb-2">
                    Please fix the following errors:
                  </Typography>
                  <ul className="space-y-1">
                    {validationErrors.map((error, index) => (
                      <li key={index} className="text-danger-400 text-sm">
                        • {error}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </Card>
        )}

        {/* Step Content */}
        {currentStep === 0 && <BasicDetailsStep draft={draft} updateBasicDetails={updateBasicDetails} />}
        {currentStep === 1 && <QuestionsStep draft={draft} updateQuestions={updateQuestions} />}
        {currentStep === 2 && <SettingsStep draft={draft} updateSettings={updateSettings} />}
        {currentStep === 3 && <ReviewStep draft={draft} />}

        {/* Navigation */}
        <div className="mt-6 sm:mt-8 pt-4 sm:pt-6 border-t border-dark-700">
          {/* Mobile Navigation - Stacked */}
          <div className="flex flex-col space-y-3 sm:hidden">
            <div className="flex space-x-3">
              <Button
                variant="outline"
                size="md"
                onClick={previousStep}
                disabled={isFirstStep}
                leftIcon={<ChevronLeft className="w-4 h-4" />}
                className="flex-1 min-h-[48px]"
              >
                Previous
              </Button>
              {currentStep < 2 && (
                <Button
                  variant="ghost"
                  size="md"
                  onClick={() => goToStep(2)}
                  disabled={!canGoNext}
                  className="flex-1 min-h-[48px]"
                >
                  Skip
                </Button>
              )}
            </div>
            
            {isLastStep ? (
              <Button
                variant="primary"
                size="md"
                onClick={handlePublish}
                loading={isPublishing}
                disabled={!canGoNext || isPublishing}
                leftIcon={<Check className="w-4 h-4" />}
                className="w-full min-h-[48px]"
              >
                {isPublishing 
                  ? (isEditMode ? 'Updating...' : 'Publishing...') 
                  : (isEditMode ? 'Update Quiz' : 'Publish Quiz')
                }
              </Button>
            ) : (
              <Button
                variant="primary"
                size="md"
                onClick={handleNext}
                disabled={!canGoNext}
                rightIcon={<ChevronRight className="w-4 h-4" />}
                className="w-full min-h-[48px]"
              >
                Next
              </Button>
            )}
          </div>
          
          {/* Desktop Navigation - Horizontal */}
          <div className="hidden sm:flex items-center justify-between">
            <Button
              variant="outline"
              size="md"
              onClick={previousStep}
              disabled={isFirstStep}
              leftIcon={<ChevronLeft className="w-4 h-4" />}
            >
              Previous
            </Button>
            
            <div className="flex items-center space-x-3">
              {currentStep < 2 && (
                <Button
                  variant="ghost"
                  size="md"
                  onClick={() => goToStep(2)}
                  disabled={!canGoNext}
                >
                  Skip to Settings
                </Button>
              )}
              
              {isLastStep ? (
                <Button
                  variant="primary"
                  size="md"
                  onClick={handlePublish}
                  loading={isPublishing}
                  disabled={!canGoNext || isPublishing}
                  leftIcon={<Check className="w-4 h-4" />}
                >
                  {isPublishing 
                    ? (isEditMode ? 'Updating...' : 'Publishing...') 
                    : (isEditMode ? 'Update Quiz' : 'Publish Quiz')
                  }
                </Button>
              ) : (
                <Button
                  variant="primary"
                  size="md"
                  onClick={handleNext}
                  disabled={!canGoNext}
                  rightIcon={<ChevronRight className="w-4 h-4" />}
                >
                  Next
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Step Components
const BasicDetailsStep: React.FC<{
  draft: any;
  updateBasicDetails: (details: any) => void;
}> = ({ draft, updateBasicDetails }) => {
  const [tagInput, setTagInput] = useState('');

  const handleAddTag = () => {
    if (tagInput.trim() && !draft.basicDetails.tags.includes(tagInput.trim())) {
      updateBasicDetails({
        tags: [...draft.basicDetails.tags, tagInput.trim()]
      });
      setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    updateBasicDetails({
      tags: draft.basicDetails.tags.filter((tag: string) => tag !== tagToRemove)
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Quiz Details</CardTitle>
      </CardHeader>
      <div className="p-6 pt-0 space-y-6">
        <FormField label="Quiz Title" required>
          <Input
            value={draft.basicDetails.title}
            onChange={(e) => updateBasicDetails({ title: e.target.value })}
            placeholder="Enter a descriptive title for your quiz"
          />
        </FormField>

        <FormField label="Description" required>
          <Textarea
            value={draft.basicDetails.description}
            onChange={(e) => updateBasicDetails({ description: e.target.value })}
            placeholder="Describe what this quiz covers and its purpose"
            rows={4}
          />
        </FormField>

        <FormField label="Category" required>
          <Input
            value={draft.basicDetails.category}
            onChange={(e) => updateBasicDetails({ category: e.target.value })}
            placeholder="e.g., JavaScript, React, General Knowledge"
          />
        </FormField>

        <FormField 
          label="Tags" 
          helpText="Add tags to help candidates find your quiz"
        >
          <div className="space-y-3">
            <div className="flex space-x-2">
              <Input
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                placeholder="Add a tag"
                className="w-full px-4 py-3 rounded-lg border transition-all duration-200 bg-dark-900 text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-dark-950 border-dark-600 focus:border-primary-500 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddTag();
                  }
                }}
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleAddTag}
                disabled={!tagInput.trim()}
              >
                Add
              </Button>
            </div>
            
            {draft.basicDetails.tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {draft.basicDetails.tags.map((tag: string) => (
                  <Badge key={tag} variant="secondary" className="flex items-center space-x-2">
                    <span>{tag}</span>
                    <button
                      onClick={() => handleRemoveTag(tag)}
                      className="ml-1 hover:text-danger-400"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}
          </div>
        </FormField>
      </div>
    </Card>
  );
};

const QuestionsStep: React.FC<{
  draft: any;
  updateQuestions: (questions: any[]) => void;
}> = ({ draft, updateQuestions }) => {
  const addQuestion = () => {
    const newQuestion = {
      id: `q_${Date.now()}`,
      question: '',
      options: ['', ''],
      correctAnswer: null,
      explanation: '',
      points: 1
    };
    updateQuestions([...draft.questions, newQuestion]);
  };

  const updateQuestion = (index: number, updates: any) => {
    const newQuestions = [...draft.questions];
    newQuestions[index] = { ...newQuestions[index], ...updates };
    updateQuestions(newQuestions);
  };

  const removeQuestion = (index: number) => {
    updateQuestions(draft.questions.filter((_: any, i: number) => i !== index));
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col space-y-4 sm:flex-row sm:items-center sm:justify-between sm:space-y-0">
        <div>
          <Typography variant="h3" className="text-lg sm:text-xl">
            Quiz Questions
          </Typography>
          <Typography variant="body" color="muted" className="text-sm sm:text-base">
            Add questions and configure their options
          </Typography>
        </div>
        <Button
          variant="primary"
          size="md"
          onClick={addQuestion}
          leftIcon={<Plus className="w-4 h-4" />}
          className="w-full sm:w-auto min-h-[44px]"
        >
          Add Question
        </Button>
      </div>

      {draft.questions.length === 0 ? (
        <Card className="text-center py-12">
          <div className="text-6xl mb-4">❓</div>
          <Typography variant="h4" className="mb-4">
            No questions yet
          </Typography>
          <Typography variant="body" color="muted" className="mb-6">
            Start by adding your first question to the quiz
          </Typography>
          <Button variant="primary" onClick={addQuestion} leftIcon={<Plus className="w-4 h-4" />}>
            Add First Question
          </Button>
        </Card>
      ) : (
        <div className="space-y-4 sm:space-y-6">
          {draft.questions.map((question: any, index: number) => (
            <QuestionEditor
              key={question.id}
              question={question}
              index={index}
              onUpdate={(updates) => updateQuestion(index, updates)}
              onRemove={() => removeQuestion(index)}
              canRemove={draft.questions.length > 1}
            />
          ))}
        </div>
      )}
    </div>
  );
};

const QuestionEditor: React.FC<{
  question: any;
  index: number;
  onUpdate: (updates: any) => void;
  onRemove: () => void;
  canRemove: boolean;
}> = ({ question, index, onUpdate, onRemove, canRemove }) => {
  const addOption = () => {
    onUpdate({ options: [...question.options, ''] });
  };

  const updateOption = (optionIndex: number, value: string) => {
    const newOptions = [...question.options];
    newOptions[optionIndex] = value;
    onUpdate({ options: newOptions });
  };

  const removeOption = (optionIndex: number) => {
    if (question.options.length > 2) {
      const newOptions = question.options.filter((_: string, i: number) => i !== optionIndex);
      const newCorrectAnswer = question.correctAnswer === optionIndex ? null : question.correctAnswer;
      onUpdate({ 
        options: newOptions,
        correctAnswer: newCorrectAnswer 
      });
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col space-y-3 sm:flex-row sm:items-center sm:justify-between sm:space-y-0">
          <CardTitle className="text-lg sm:text-xl">
            Question {index + 1}
          </CardTitle>
          {canRemove && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onRemove}
              leftIcon={<Trash2 className="w-4 h-4" />}
              className="text-danger-400 hover:text-danger-300 w-full sm:w-auto min-h-[40px]"
            >
              Remove Question
            </Button>
          )}
        </div>
      </CardHeader>
      
      <div className="p-4 sm:p-6 pt-0 space-y-4 sm:space-y-6">
        <FormField label="Question" required>
          <Textarea
            value={question.question}
            onChange={(e) => onUpdate({ question: e.target.value })}
            placeholder="Enter your question here"
            rows={3}
          />
        </FormField>

        <FormField label="Answer Options" required>
          <div className="space-y-3">
            {question.options.map((option: string, optionIndex: number) => (
              <div key={optionIndex} className="flex items-center space-x-2 sm:space-x-3">
                <input
                  type="radio"
                  name={`correct-${question.id}`}
                  checked={question.correctAnswer === optionIndex}
                  onChange={() => onUpdate({ correctAnswer: optionIndex })}
                  className="w-5 h-5 text-primary-500 border-dark-600 bg-dark-900 focus:ring-2 focus:ring-primary-500 flex-shrink-0"
                />
                <Input
                  value={option}
                  onChange={(e) => updateOption(optionIndex, e.target.value)}
                  placeholder={`Option ${optionIndex + 1}`}
                  className="flex-1 min-w-0 px-3 sm:px-4 py-3 rounded-lg border transition-all duration-200 bg-dark-900 text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-dark-950 border-dark-600 focus:border-primary-500 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed"
                />
                {question.options.length > 2 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeOption(optionIndex)}
                    className="text-danger-400 hover:text-danger-300 p-2 flex-shrink-0"
                    title="Remove option"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                )}
              </div>
            ))}
            
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={addOption}
              leftIcon={<Plus className="w-4 h-4" />}
              className="w-full sm:w-auto min-h-[40px]"
            >
              Add Option
            </Button>
          </div>
        </FormField>

        <FormField label="Explanation (Optional)" helpText="Explain why the correct answer is correct">
          <Textarea
            value={question.explanation || ''}
            onChange={(e) => onUpdate({ explanation: e.target.value })}
            placeholder="Provide an explanation for the correct answer"
            rows={2}
          />
        </FormField>
      </div>
    </Card>
  );
};

const SettingsStep: React.FC<{
  draft: any;
  updateSettings: (settings: any) => void;
}> = ({ draft, updateSettings }) => {
  return (
    <div className="space-y-4 sm:space-y-6">
      <div>
        <Typography variant="h3" className="text-lg sm:text-xl">
          Quiz Settings
        </Typography>
        <Typography variant="body" color="muted" className="text-sm sm:text-base">
          Configure how your quiz behaves and appears to candidates
        </Typography>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        {/* Basic Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Target className="w-5 h-5" />
              <span>Basic Settings</span>
            </CardTitle>
          </CardHeader>
          <div className="p-4 sm:p-6 pt-0 space-y-4">
            <FormField label="Difficulty Level">
              <select
                value={draft.settings.difficulty}
                onChange={(e) => updateSettings({ difficulty: e.target.value })}
                className="w-full px-3 py-3 bg-dark-900 border border-dark-600 rounded-lg text-gray-100 focus:outline-none focus:ring-2 focus:ring-primary-500 min-h-[44px]"
              >
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </FormField>

            <FormField label="Time Limit (minutes)">
              <Input
                type="number"
                min="1"
                max="180"
                value={draft.settings.duration}
                onChange={(e) => updateSettings({ duration: parseInt(e.target.value) || 30 })}
              />
            </FormField>

            <FormField label="Passing Score (%)">
              <Input
                type="number"
                min="0"
                max="100"
                value={draft.settings.passingScore}
                onChange={(e) => updateSettings({ passingScore: parseInt(e.target.value) || 70 })}
              />
            </FormField>
          </div>
        </Card>

        {/* Behavior Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Settings className="w-5 h-5" />
              <span>Behavior</span>
            </CardTitle>
          </CardHeader>
          <div className="p-4 sm:p-6 pt-0 space-y-4">
            <Checkbox
              checked={draft.settings.shuffleQuestions}
              onChange={(checked) => updateSettings({ shuffleQuestions: checked })}
              label="Shuffle Questions"
              description="Randomize the order of questions for each attempt"
            />

            <Checkbox
              checked={draft.settings.shuffleOptions}
              onChange={(checked) => updateSettings({ shuffleOptions: checked })}
              label="Shuffle Answer Options"
              description="Randomize the order of answer options"
            />

            <Checkbox
              checked={draft.settings.showResults}
              onChange={(checked) => updateSettings({ showResults: checked })}
              label="Show Results"
              description="Display results immediately after quiz completion"
            />

            <Checkbox
              checked={draft.settings.allowRetake}
              onChange={(checked) => updateSettings({ allowRetake: checked })}
              label="Allow Retakes"
              description="Let candidates retake the quiz multiple times"
            />
          </div>
        </Card>

        {/* Security Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Shield className="w-5 h-5" />
              <span>Security</span>
            </CardTitle>
          </CardHeader>
          <div className="p-4 sm:p-6 pt-0 space-y-4">
            <Checkbox
              checked={draft.settings.timeLimit}
              onChange={(checked) => updateSettings({ timeLimit: checked })}
              label="Enforce Time Limit"
              description="Automatically submit quiz when time expires"
            />

            <Checkbox
              checked={draft.settings.proctoring}
              onChange={(checked) => updateSettings({ proctoring: checked })}
              label="Enable Proctoring"
              description="Monitor candidates during quiz attempts (requires webcam)"
            />
          </div>
        </Card>
      </div>
    </div>
  );
};

const ReviewStep: React.FC<{ draft: any }> = ({ draft }) => {
  return (
    <div className="space-y-6">
      <div>
        <Typography variant="h3">Review Your Quiz</Typography>
        <Typography variant="body" color="muted">
          Review all details before publishing your quiz
        </Typography>
      </div>

      {/* Quiz Overview */}
      <Card>
        <CardHeader>
          <CardTitle>Quiz Overview</CardTitle>
        </CardHeader>
        <div className="p-6 pt-0">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <Typography variant="label" color="muted">Title</Typography>
              <Typography variant="body" className="mb-4">{draft.basicDetails.title}</Typography>
              
              <Typography variant="label" color="muted">Description</Typography>
              <Typography variant="body" className="mb-4">{draft.basicDetails.description}</Typography>
              
              <Typography variant="label" color="muted">Category</Typography>
              <Typography variant="body">{draft.basicDetails.category}</Typography>
            </div>
            
            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <DifficultyBadge difficulty={draft.settings.difficulty} />
                <Badge variant="secondary">{draft.questions.length} questions</Badge>
                <Badge variant="secondary">{draft.settings.duration} minutes</Badge>
              </div>
              
              {draft.basicDetails.tags.length > 0 && (
                <div>
                  <Typography variant="label" color="muted" className="mb-2 block">Tags</Typography>
                  <div className="flex flex-wrap gap-2">
                    {draft.basicDetails.tags.map((tag: string) => (
                      <Badge key={tag} variant="default" size="sm">{tag}</Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </Card>

      {/* Questions Preview */}
      <Card>
        <CardHeader>
          <CardTitle>Questions ({draft.questions.length})</CardTitle>
        </CardHeader>
        <div className="p-6 pt-0 space-y-6">
          {draft.questions.map((question: any, index: number) => (
            <div key={question.id} className="border border-dark-600 rounded-lg p-4">
              <Typography variant="body-sm" weight="semibold" className="mb-3">
                {index + 1}. {question.question}
              </Typography>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mb-3">
                {question.options.map((option: string, optionIndex: number) => (
                  <div key={optionIndex} className={cn(
                    "p-2 rounded border text-sm",
                    question.correctAnswer === optionIndex 
                      ? "bg-success-500/20 border-success-500/30 text-success-400" 
                      : "bg-dark-800 border-dark-600"
                  )}>
                    <span className="font-medium">{String.fromCharCode(65 + optionIndex)}.</span> {option}
                    {question.correctAnswer === optionIndex && (
                      <Check className="inline w-4 h-4 ml-2" />
                    )}
                  </div>
                ))}
              </div>
              
              {question.explanation && (
                <Typography variant="caption" color="muted" className="italic">
                  <strong>Explanation:</strong> {question.explanation}
                </Typography>
              )}
            </div>
          ))}
        </div>
      </Card>

      {/* Settings Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Settings Summary</CardTitle>
        </CardHeader>
        <div className="p-6 pt-0">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <Typography variant="label" color="muted">Basic</Typography>
              <ul className="mt-2 space-y-1 text-sm">
                <li>Difficulty: <span className="text-primary-400">{draft.settings.difficulty}</span></li>
                <li>Duration: <span className="text-primary-400">{draft.settings.duration} minutes</span></li>
                <li>Passing Score: <span className="text-primary-400">{draft.settings.passingScore}%</span></li>
              </ul>
            </div>
            
            <div>
              <Typography variant="label" color="muted">Behavior</Typography>
              <ul className="mt-2 space-y-1 text-sm">
                <li>Shuffle Questions: <span className="text-primary-400">{draft.settings.shuffleQuestions ? 'Yes' : 'No'}</span></li>
                <li>Shuffle Options: <span className="text-primary-400">{draft.settings.shuffleOptions ? 'Yes' : 'No'}</span></li>
                <li>Show Results: <span className="text-primary-400">{draft.settings.showResults ? 'Yes' : 'No'}</span></li>
                <li>Allow Retakes: <span className="text-primary-400">{draft.settings.allowRetake ? 'Yes' : 'No'}</span></li>
              </ul>
            </div>
            
            <div>
              <Typography variant="label" color="muted">Security</Typography>
              <ul className="mt-2 space-y-1 text-sm">
                <li>Time Limit: <span className="text-primary-400">{draft.settings.timeLimit ? 'Enforced' : 'Optional'}</span></li>
                <li>Proctoring: <span className="text-primary-400">{draft.settings.proctoring ? 'Enabled' : 'Disabled'}</span></li>
              </ul>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default QuizWizard;