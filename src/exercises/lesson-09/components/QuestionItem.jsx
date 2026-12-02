
import { useContext, useState } from 'react';
import { SurveyContext } from '../SurveyContext';
import { QUESTION_TYPES } from '../surveyReducer';
import styles from '../StudentWork.module.css';

export function QuestionItem({ question }) {
  const { state, dispatch } = useContext(SurveyContext);

  const [workingText, setWorkingText] = useState(question.question);
  const [workingOptions, setWorkingOptions] = useState(
    question.options
  );
  const [newOption, setNewOption] = useState('');

  const isEditing = state.ui.editingQuestionId === question.id;

  const formatQuestionType = (type) => {
    return type
      .split('-')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join('-');
  };

  const handleEdit = () => {
    if (isEditing) {
      dispatch({
        type: 'SET_EDITING_QUESTION',
        payload: { questionId: null },
      });
    } else {
      setWorkingText(question.question);
      setWorkingOptions([...question.options]);
      setNewOption('');

      dispatch({
        type: 'SET_EDITING_QUESTION',
        payload: { questionId: question.id },
      });
    }
  };

  const handleSave = () => {
    if (!workingText.trim()) {
      return;
    }

    dispatch({
      type: 'UPDATE_QUESTION_TEXT',
      payload: {
        id: question.id,
        newText: workingText.trim(),
      },
    });

    dispatch({
      type: 'SET_EDITING_QUESTION',
      payload: { questionId: null },
    });
  };

  const handleDelete = () => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this question?'
    );

    if (confirmed) {
      dispatch({
        type: 'DELETE_QUESTION',
        payload: { id: question.id },
      });
    }
  };

  const handleOptionChange = (index, text) => {
    setWorkingOptions((previousOptions) =>
      previousOptions.map((option, i) =>
        i === index ? text : option
      )
    );
  };

  const handleSaveOption = (index) => {
    const newText = workingOptions[index].trim();

    if (!newText) {
      return;
    }

    dispatch({
      type: 'UPDATE_OPTION_TEXT',
      payload: {
        questionId: question.id,
        optionIndex: index,
        newText,
      },
    });

    handleOptionChange(index, newText);
  };

  const handleDeleteOption = (index) => {
    if (question.options.length <= 2) {
      return;
    }

    dispatch({
      type: 'DELETE_OPTION_FROM_QUESTION',
      payload: {
        questionId: question.id,
        optionIndex: index,
      },
    });

    setWorkingOptions((previousOptions) =>
      previousOptions.filter((_, i) => i !== index)
    );
  };

  const handleAddOption = () => {
    const optionText = newOption.trim();

    if (!optionText) {
      return;
    }

    dispatch({
      type: 'ADD_OPTION_TO_QUESTION',
      payload: {
        questionId: question.id,
        optionText,
      },
    });

    setWorkingOptions((previousOptions) => [
      ...previousOptions,
      optionText,
    ]);

    setNewOption('');
  };

  return (
    <div className={styles['question-item']}>
      <div className={styles['question-header']}>
        <span className={styles['question-type']}>
          Question Type: {formatQuestionType(question.type)}
        </span>

        <div className={styles['question-actions']}>
          <button
            className={styles['edit-btn']}
            onClick={handleEdit}
          >
            {isEditing ? 'Cancel' : 'Edit'}
          </button>

          <button
            className={styles['delete-btn']}
            onClick={handleDelete}
          >
            Delete
          </button>
        </div>
      </div>

      <div className={styles['question-content']}>
        {isEditing ? (
          <div>
            <label htmlFor={`question-${question.id}`}>
              Question Text:
            </label>

            <textarea
              id={`question-${question.id}`}
              value={workingText}
              onChange={(e) => setWorkingText(e.target.value)}
              className={styles['question-input']}
              rows={3}
            />

            <div className={styles['title-actions']}>
              <button
                className={styles['save-btn']}
                onClick={handleSave}
                disabled={!workingText.trim()}
              >
                Save
              </button>

              <button
                className={styles['cancel-btn']}
                onClick={handleEdit}
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <h3>{question.question}</h3>
        )}
      </div>

      {question.type === QUESTION_TYPES.MULTIPLE_CHOICE && (
        <div className={styles['options-section']}>
          <h4>Answer Options:</h4>

          <ul>
            {question.options.map((option, index) => (
              <li
                key={`${question.id}-${index}`}
                className={styles['option-item']}
              >
                {isEditing ? (
                  <>
                    <input
                      type="text"
                      aria-label={`Option ${index + 1}`}
                      value={workingOptions[index] ?? option}
                      onChange={(e) =>
                        handleOptionChange(index, e.target.value)
                      }
                      className={styles['option-input']}
                    />

                    <div className={styles['option-actions']}>
                      <button
                        className={styles['option-edit-btn']}
                        onClick={() => handleSaveOption(index)}
                        disabled={
                          !workingOptions[index]?.trim()
                        }
                      >
                        Save
                      </button>

                      <button
                        className={styles['option-delete-btn']}
                        onClick={() => handleDeleteOption(index)}
                        disabled={question.options.length <= 2}
                      >
                        Delete
                      </button>
                    </div>
                  </>
                ) : (
                  <span className={styles['option-text']}>
                    {option}
                  </span>
                )}
              </li>
            ))}
          </ul>

          {isEditing && (
            <div className={styles['add-option']}>
              <input
                type="text"
                value={newOption}
                onChange={(e) => setNewOption(e.target.value)}
                placeholder="Enter a new option"
                aria-label="New option"
              />

              <button
                onClick={handleAddOption}
                disabled={!newOption.trim()}
              >
                + Add Option
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
