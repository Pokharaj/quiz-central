import React from 'react';
import './QuestionBuilder.css';

export interface QuestionForm {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number | null;
  explanation?: string;
}

interface Props {
  question: QuestionForm;
  index: number;
  onChange: (updated: QuestionForm) => void;
  onRemove: () => void;
}

const QuestionBuilder: React.FC<Props> = ({ question, index, onChange, onRemove }) => {
  const updateField = (field: keyof QuestionForm, value: any) => {
    onChange({ ...question, [field]: value });
  };

  const updateOption = (optIndex: number, value: string) => {
    const newOptions = [...question.options];
    newOptions[optIndex] = value;
    onChange({ ...question, options: newOptions });
  };

  const addOption = () => {
    onChange({ ...question, options: [...question.options, ''] });
  };

  const removeOption = (optIndex: number) => {
    const newOptions = question.options.filter((_, i) => i !== optIndex);
    const newCorrect = question.correctAnswer === optIndex ? null : question.correctAnswer;
    onChange({ ...question, options: newOptions, correctAnswer: newCorrect });
  };

  return (
    <div className="qb-card">
      <div className="qb-header">
        <h3>Question {index + 1}</h3>
        <button type="button" className="qb-remove" onClick={onRemove}>
          Remove
        </button>
      </div>

      <div className="qb-field">
        <label>Question Text</label>
        <textarea
          value={question.question}
          onChange={(e) => updateField('question', e.target.value)}
          placeholder="Enter the question here"
          rows={3}
          required
        />
      </div>

      <div className="qb-field">
        <label>Options</label>
        <div className="qb-options">
          {question.options.map((opt, i) => (
            <div key={i} className="qb-option-row">
              <input
                type="radio"
                name={`correct-${question.id}`}
                checked={question.correctAnswer === i}
                onChange={() => updateField('correctAnswer', i)}
                title="Mark as correct answer"
              />
              <input
                type="text"
                value={opt}
                onChange={(e) => updateOption(i, e.target.value)}
                placeholder={`Option ${i + 1}`}
                required
              />
              <button type="button" className="qb-option-remove" onClick={() => removeOption(i)}>
                ✕
              </button>
            </div>
          ))}
        </div>
        <button type="button" className="qb-add-option" onClick={addOption}>
          + Add Option
        </button>
      </div>

      <div className="qb-field">
        <label>Explanation (optional)</label>
        <textarea
          value={question.explanation || ''}
          onChange={(e) => updateField('explanation', e.target.value)}
          placeholder="Explain why the correct answer is correct"
          rows={2}
        />
      </div>
    </div>
  );
};

export default QuestionBuilder;

