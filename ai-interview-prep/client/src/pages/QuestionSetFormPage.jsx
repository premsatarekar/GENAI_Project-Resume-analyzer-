import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Link, useNavigate, useParams } from 'react-router';
import { questionSetApi } from '../api/questionSetApi.js';
import AnswerSectionsField from '../components/AnswerSectionsField.jsx';
import FormInput from '../components/FormInput.jsx';
import FormSelect from '../components/FormSelect.jsx';
import QuestionsField from '../components/QuestionsField.jsx';
import SubmitButton from '../components/SubmitButton.jsx';
import {
  DEFAULT_ANSWER_SECTIONS,
  EXPERIENCE_LEVELS,
  MAX_QUESTIONS_PER_SET,
} from '../constants/questionSet.js';
import { APP_TEXT } from '../data/appText.js';
import { questionSetFormSchema } from '../schemas/questionSetSchemas.js';
import { getErrorMessage } from '../utils/getErrorMessage.js';

const text = APP_TEXT.questionSets;

const EXPERIENCE_OPTIONS = EXPERIENCE_LEVELS.map((level) => ({
  value: level,
  label: text.experienceLevels[level],
}));

const DEFAULT_VALUES = {
  title: '',
  technology: '',
  experienceLevel: 'fresher',
  questions: [{ text: '' }],
  answerSections: [...DEFAULT_ANSWER_SECTIONS],
};

function QuestionSetFormPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = Boolean(id);

  // 'loading' | 'ready' | 'notFound' | 'error'
  const [loadStatus, setLoadStatus] = useState(isEdit ? 'loading' : 'ready');
  const [loadError, setLoadError] = useState('');

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(questionSetFormSchema),
    defaultValues: DEFAULT_VALUES,
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'questions',
  });

  // Edit me purana set load karke form me bharo
  useEffect(() => {
    if (!isEdit) {
      return undefined;
    }

    const controller = new AbortController();

    const loadQuestionSet = async () => {
      try {
        const response = await questionSetApi.get(id, {
          signal: controller.signal,
        });
        const questionSet = response.data.data.questionSet;

        reset({
          title: questionSet.title,
          technology: questionSet.technology,
          experienceLevel: questionSet.experienceLevel,
          questions: questionSet.questions.map((question) => ({
            _id: question._id,
            text: question.text,
          })),
          answerSections: questionSet.answerSections,
        });
        setLoadStatus('ready');
      } catch (error) {
        if (error.code === 'ERR_CANCELED') {
          return;
        }
        setLoadError(getErrorMessage(error, text.loadFailed));
        setLoadStatus(error.response?.status === 404 ? 'notFound' : 'error');
      }
    };

    loadQuestionSet();

    return () => controller.abort();
  }, [id, isEdit, reset]);

  const handleAddQuestion = () => {
    if (fields.length < MAX_QUESTIONS_PER_SET) {
      append({ text: '' }, { shouldFocus: true });
    }
  };

  const onSubmit = async (values) => {
    const payload = {
      title: values.title,
      technology: values.technology,
      experienceLevel: values.experienceLevel,
      // Purane question ka _id wapas bhejte hain, taaki uski pehchaan na badle
      questions: values.questions.map((question) =>
        question._id
          ? { _id: question._id, text: question.text }
          : { text: question.text }
      ),
      answerSections: values.answerSections,
    };

    try {
      if (isEdit) {
        await questionSetApi.update(id, payload);
        toast.success(text.form.updateSuccess);
      } else {
        await questionSetApi.create(payload);
        toast.success(text.form.createSuccess);
      }
      navigate('/question-sets');
    } catch (error) {
      toast.error(getErrorMessage(error, text.form.saveFailed));
    }
  };

  if (loadStatus === 'loading') {
    return (
      <p role="status" className="text-slate-600" aria-live="polite">
        {text.form.loading}
      </p>
    );
  }

  if (loadStatus === 'notFound' || loadStatus === 'error') {
    return (
      <section className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-5 shadow-sm xs:p-6">
        <h1 className="text-lg font-semibold">
          {loadStatus === 'notFound' ? text.form.notFoundTitle : text.loadFailed}
        </h1>
        <p role="alert" className="mt-2 break-words text-sm text-slate-600">
          {loadError}
        </p>
        <Link
          to="/question-sets"
          className="mt-5 inline-flex min-h-11 w-full items-center justify-center rounded-md bg-slate-900 px-4 text-sm font-medium text-white hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 xs:w-auto"
        >
          {text.form.backToList}
        </Link>
      </section>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold xs:text-2xl sm:text-3xl">
          {isEdit ? text.form.editTitle : text.form.createTitle}
        </h1>
        <p className="mt-1 text-sm text-slate-600 sm:text-base">
          {text.form.subtitle}
        </p>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="w-full max-w-2xl space-y-6 rounded-lg border border-slate-200 bg-white p-5 shadow-sm xs:p-6 sm:p-8"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormInput
            id="title"
            label={text.form.titleField.label}
            placeholder={text.form.titleField.placeholder}
            registration={register('title')}
            error={errors.title?.message}
          />
          <FormInput
            id="technology"
            label={text.form.technologyField.label}
            placeholder={text.form.technologyField.placeholder}
            registration={register('technology')}
            error={errors.technology?.message}
          />
        </div>

        <FormSelect
          id="experienceLevel"
          label={text.form.experienceLabel}
          options={EXPERIENCE_OPTIONS}
          registration={register('experienceLevel')}
          error={errors.experienceLevel?.message}
        />

        <QuestionsField
          fields={fields}
          register={register}
          errors={errors}
          onAdd={handleAddQuestion}
          onRemove={remove}
        />

        <AnswerSectionsField
          register={register}
          error={errors.answerSections?.message}
        />

        <div className="flex flex-col-reverse gap-3 xs:flex-row xs:justify-end">
          <Link
            to="/question-sets"
            className="inline-flex min-h-11 w-full items-center justify-center rounded-md border border-slate-300 bg-white px-4 text-sm font-medium text-slate-900 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 xs:w-auto"
          >
            {APP_TEXT.common.cancel}
          </Link>
          <div className="xs:w-52">
            <SubmitButton
              isLoading={isSubmitting}
              loadingText={isEdit ? text.form.saving : text.form.creating}
            >
              {isEdit ? text.form.saveChanges : text.form.create}
            </SubmitButton>
          </div>
        </div>
      </form>
    </div>
  );
}

export default QuestionSetFormPage;