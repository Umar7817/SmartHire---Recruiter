
import { useState } from 'react';
import { supabase } from '../lib/supabase';

const createEmptyQuestion = () => ({
  question_text: '',
  options: [
    { id: 'A', text: '' },
    { id: 'B', text: '' },
    { id: 'C', text: '' },
    { id: 'D', text: '' }
  ],
  correct_answer: 'A',
  marks: 1,
  explanation: ''
});

export default function Assessments({ jobs = [] }) {
  const [jobId, setJobId] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [duration, setDuration] = useState(30);
  const [passingMarks, setPassingMarks] = useState(40);
  const [questions, setQuestions] = useState([createEmptyQuestion()]);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');

  const totalMarks = questions.reduce(
    (total, question) => total + (Number(question.marks) || 0),
    0
  );

  const updateQuestion = (index, field, value) => {
    setQuestions((current) =>
      current.map((question, i) =>
        i === index ? { ...question, [field]: value } : question
      )
    );
  };

  const updateOption = (questionIndex, optionId, value) => {
    setQuestions((current) =>
      current.map((question, i) =>
        i === questionIndex
          ? {
              ...question,
              options: question.options.map((option) =>
                option.id === optionId
                  ? { ...option, text: value }
                  : option
              )
            }
          : question
      )
    );
  };

  const addQuestion = () => {
    setQuestions((current) => [...current, createEmptyQuestion()]);
  };

  const removeQuestion = (index) => {
    if (questions.length === 1) {
      setMessage('At least one question is required.');
      setMessageType('error');
      return;
    }

    setQuestions((current) =>
      current.filter((_, i) => i !== index)
    );
  };

  const resetForm = () => {
    setJobId('');
    setTitle('');
    setDescription('');
    setDuration(30);
    setPassingMarks(40);
    setQuestions([createEmptyQuestion()]);
  };

  const handleSave = async (publish) => {
    setMessage('');
    setMessageType('');

    if (!jobId) {
      setMessage('Please select a job.');
      setMessageType('error');
      return;
    }

    if (!title.trim()) {
      setMessage('Please enter an assessment title.');
      setMessageType('error');
      return;
    }

    if (Number(duration) <= 0 || !Number.isInteger(Number(duration))) {
      setMessage('Enter a valid duration in minutes.');
      setMessageType('error');
      return;
    }

    if (!questions.length || totalMarks <= 0) {
      setMessage('Add valid questions and marks.');
      setMessageType('error');
      return;
    }

    if (
      !Number.isInteger(Number(passingMarks)) ||
      Number(passingMarks) < 0 ||
      Number(passingMarks) > totalMarks
    ) {
      setMessage('Passing marks must be between 0 and total marks.');
      setMessageType('error');
      return;
    }

    for (let i = 0; i < questions.length; i++) {
      const question = questions[i];

      if (!question.question_text.trim()) {
        setMessage(`Please enter Question ${i + 1}.`);
        setMessageType('error');
        return;
      }

      if (
        !Number.isInteger(Number(question.marks)) ||
        Number(question.marks) <= 0
      ) {
        setMessage(`Enter valid marks for Question ${i + 1}.`);
        setMessageType('error');
        return;
      }

      if (question.options.some((option) => !option.text.trim())) {
        setMessage(`Fill all four options for Question ${i + 1}.`);
        setMessageType('error');
        return;
      }
    }

    setSaving(true);

    try {
      const { data, error } = await supabase.rpc(
        'create_recruiter_assessment',
        {
          p_job_id: jobId,
          p_title: title.trim(),
          p_description: description.trim(),
          p_duration_minutes: Number(duration),
          p_total_marks: totalMarks,
          p_passing_marks: Number(passingMarks),
          p_questions: questions.map((question) => ({
            question_text: question.question_text.trim(),
            options: question.options,
            correct_answer: question.correct_answer,
            marks: Number(question.marks),
            explanation: question.explanation.trim()
          })),
          p_publish: publish
        }
      );

      if (error) throw error;

      setMessage(
        publish
          ? 'Assessment published successfully!'
          : 'Assessment saved as draft successfully!'
      );
      setMessageType('success');

      resetForm();
      console.log('Created assessment ID:', data);
    } catch (error) {
      console.error('Assessment creation error:', error);
      setMessage(error.message || 'Unable to create assessment.');
      setMessageType('error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="dashboard-content">
      <div className="content-card">
        <div style={{ marginBottom: 24 }}>
          <h2>Create Assessment</h2>
          <p>
            Create MCQ assessments for candidates who applied to your jobs.
          </p>
        </div>

        {message && (
          <div
            style={{
              padding: 12,
              marginBottom: 20,
              borderRadius: 8,
              background: messageType === 'success' ? '#dcfce7' : '#fee2e2',
              color: messageType === 'success' ? '#166534' : '#991b1b'
            }}
          >
            {message}
          </div>
        )}

        <div className="assessment-form-grid">
          <div className="assessment-field">
            <label>Select Job *</label>
            <select
              value={jobId}
              onChange={(e) => setJobId(e.target.value)}
            >
              <option value="">Choose your job</option>
              {jobs.map((job) => (
                <option key={job.id} value={job.id}>
                  {job.title}
                </option>
              ))}
            </select>
          </div>

          <div className="assessment-field">
            <label>Assessment Title *</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Technical Assessment"
            />
          </div>

          <div className="assessment-field assessment-full">
            <label>Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Enter assessment instructions..."
              rows={3}
            />
          </div>

          <div className="assessment-field">
            <label>Duration (Minutes) *</label>
            <input
              type="number"
              min="1"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
            />
          </div>

          <div className="assessment-field">
            <label>Passing Marks *</label>
            <input
              type="number"
              min="0"
              max={totalMarks}
              value={passingMarks}
              onChange={(e) => setPassingMarks(e.target.value)}
            />
          </div>
        </div>

        <div className="assessment-summary">
          <div>
            <span>Total Questions</span>
            <strong>{questions.length}</strong>
          </div>
          <div>
            <span>Total Marks</span>
            <strong>{totalMarks}</strong>
          </div>
          <div>
            <span>Duration</span>
            <strong>{duration} min</strong>
          </div>
        </div>
      </div>

      {questions.map((question, index) => (
        <div className="content-card assessment-question-card" key={index}>
          <div className="assessment-question-heading">
            <h3>Question {index + 1}</h3>
            <button
              type="button"
              className="assessment-remove"
              onClick={() => removeQuestion(index)}
            >
              Remove
            </button>
          </div>

          <div className="assessment-field">
            <label>Question *</label>
            <textarea
              rows={3}
              value={question.question_text}
              onChange={(e) =>
                updateQuestion(index, 'question_text', e.target.value)
              }
              placeholder="Enter your question..."
            />
          </div>

          <div className="assessment-options-grid">
            {question.options.map((option) => (
              <div className="assessment-field" key={option.id}>
                <label>Option {option.id} *</label>
                <input
                  value={option.text}
                  onChange={(e) =>
                    updateOption(index, option.id, e.target.value)
                  }
                  placeholder={`Enter option ${option.id}`}
                />
              </div>
            ))}
          </div>

          <div className="assessment-question-bottom">
            <div className="assessment-field">
              <label>Correct Answer *</label>
              <select
                value={question.correct_answer}
                onChange={(e) =>
                  updateQuestion(index, 'correct_answer', e.target.value)
                }
              >
                {['A', 'B', 'C', 'D'].map((option) => (
                  <option key={option} value={option}>
                    Option {option}
                  </option>
                ))}
              </select>
            </div>

            <div className="assessment-field">
              <label>Marks *</label>
              <input
                type="number"
                min="1"
                value={question.marks}
                onChange={(e) =>
                  updateQuestion(index, 'marks', e.target.value)
                }
              />
            </div>
          </div>

          <div className="assessment-field">
            <label>Explanation (Optional)</label>
            <input
              value={question.explanation}
              onChange={(e) =>
                updateQuestion(index, 'explanation', e.target.value)
              }
              placeholder="Explain the correct answer..."
            />
          </div>
        </div>
      ))}

      <div className="assessment-actions">
        <button
          type="button"
          className="assessment-add-button"
          onClick={addQuestion}
          disabled={saving}
        >
          + Add Another Question
        </button>

        <div>
          <button
            type="button"
            className="assessment-draft-button"
            onClick={() => handleSave(false)}
            disabled={saving}
          >
            {saving ? 'Saving...' : 'Save as Draft'}
          </button>

          <button
            type="button"
            className="assessment-publish-button"
            onClick={() => handleSave(true)}
            disabled={saving}
          >
            {saving ? 'Saving...' : 'Publish Assessment'}
          </button>
        </div>
      </div>
    </div>
  );
}
