import { useId, useState } from 'react';
import './ContactForm.css';

const DEFAULT_PROJECT_TYPES = [
  { value: 'residential-new', label: 'Residential — New Build' },
  { value: 'renovation', label: 'Renovation & Adaptive Reuse' },
  { value: 'interior', label: 'Interior Architecture' },
  { value: 'commercial', label: 'Commercial & Cultural' },
  { value: 'feasibility', label: 'Feasibility Study / Consultation' },
  { value: 'other', label: 'Other' },
];

const INITIAL_VALUES = {
  name: '',
  email: '',
  projectType: '',
  message: '',
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Normalizes string or { value, label } project type entries into a uniform list.
 */
function normalizeProjectTypes(projectTypes) {
  return projectTypes.map((item) =>
    typeof item === 'string' ? { value: item, label: item } : item
  );
}

/**
 * Validates a single field value and returns an error message or empty string.
 */
function validateField(name, rawValue) {
  const value = rawValue.trim();

  switch (name) {
    case 'name':
      if (!value) return 'Please enter your name.';
      if (value.length < 2) return 'Name must be at least 2 characters.';
      return '';
    case 'email':
      if (!value) return 'Please enter your email address.';
      if (!EMAIL_PATTERN.test(value)) return 'Please enter a valid email address.';
      return '';
    case 'projectType':
      if (!value) return 'Please select a project type.';
      return '';
    case 'message':
      if (!value) return 'Please share a brief overview of your project.';
      if (value.length < 10) return 'Please include at least 10 characters about your project.';
      return '';
    default:
      return '';
  }
}

/**
 * Validates all form fields and returns an errors map.
 */
function validateForm(values) {
  return Object.keys(INITIAL_VALUES).reduce((acc, field) => {
    const error = validateField(field, values[field]);
    if (error) acc[field] = error;
    return acc;
  }, {});
}

/**
 * Shared wrapper rendering a field label, control slot, and accessible error message.
 */
function FormField({ id, errorId, label, error, required = true, children }) {
  return (
    <div className="arch-contact__field">
      <label htmlFor={id} className="arch-contact__label">
        {label}
        {required && <span aria-hidden="true"> *</span>}
      </label>
      {children}
      {error && (
        <p id={errorId} className="arch-contact__error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

/**
 * Accessible inquiry form tailored for a small architecture studio website.
 *
 * @param {Object} props
 * @param {(data: { name: string, email: string, projectType: string, message: string }) => (void | Promise<void>)} [props.onSubmit]
 * @param {Array<string | { value: string, label: string }>} [props.projectTypes]
 * @param {string} [props.title]
 * @param {string} [props.subtitle]
 * @param {string} [props.className]
 */
export default function ContactForm({
  onSubmit,
  projectTypes = DEFAULT_PROJECT_TYPES,
  title = 'Start a Conversation',
  subtitle = 'Tell us a little about your site, timeline, and ambitions. We respond to new project inquiries within two business days.',
  className = '',
}) {
  const baseId = useId();
  const options = normalizeProjectTypes(projectTypes);

  const [values, setValues] = useState(INITIAL_VALUES);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [status, setStatus] = useState('idle'); // 'idle' | 'submitting' | 'success' | 'error'
  const [submitError, setSubmitError] = useState('');

  const fieldId = (name) => `${baseId}-${name}`;
  const errorId = (name) => `${baseId}-${name}-error`;

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));

    if (touched[name]) {
      setErrors((prev) => ({ ...prev, [name]: validateField(name, value) }));
    }
    if (status === 'error') {
      setStatus('idle');
      setSubmitError('');
    }
  }

  function handleBlur(event) {
    const { name, value } = event.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    setErrors((prev) => ({ ...prev, [name]: validateField(name, value) }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const validationErrors = validateForm(values);
    const allTouched = Object.keys(INITIAL_VALUES).reduce(
      (acc, key) => ({ ...acc, [key]: true }),
      {}
    );
    setTouched(allTouched);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      const firstInvalidField = Object.keys(INITIAL_VALUES).find(
        (key) => validationErrors[key]
      );
      if (firstInvalidField) {
        document.getElementById(fieldId(firstInvalidField))?.focus();
      }
      return;
    }

    const payload = {
      name: values.name.trim(),
      email: values.email.trim(),
      projectType: values.projectType,
      message: values.message.trim(),
    };

    setStatus('submitting');
    setSubmitError('');

    try {
      if (onSubmit) {
        await onSubmit(payload);
      }
      setStatus('success');
      setValues(INITIAL_VALUES);
      setErrors({});
      setTouched({});
    } catch (err) {
      setStatus('error');
      setSubmitError(
        err instanceof Error && err.message
          ? err.message
          : 'We could not send your inquiry right now. Please try again.'
      );
    }
  }

  function handleReset() {
    setStatus('idle');
    setSubmitError('');
    setErrors({});
    setTouched({});
  }

  function getControlProps(name) {
    return {
      id: fieldId(name),
      name,
      value: values[name],
      onChange: handleChange,
      onBlur: handleBlur,
      disabled: status === 'submitting',
      'aria-required': 'true',
      'aria-invalid': Boolean(errors[name]),
      'aria-describedby': errors[name] ? errorId(name) : undefined,
    };
  }

  const rootClassName = ['arch-contact', className].filter(Boolean).join(' ');

  if (status === 'success') {
    return (
      <section className={rootClassName} aria-live="polite">
        <div className="arch-contact__confirmation">
          <p className="arch-contact__eyebrow">Inquiry Received</p>
          <h2 className="arch-contact__title">Thank you for reaching out.</h2>
          <p className="arch-contact__subtitle">
            We have received your project notes and will review them carefully before replying within two business days.
          </p>
          <button
            type="button"
            className="arch-contact__button arch-contact__button--secondary"
            onClick={handleReset}
          >
            Send another inquiry
          </button>
        </div>
      </section>
    );
  }

  const isSubmitting = status === 'submitting';

  return (
    <section className={rootClassName} aria-labelledby={fieldId('heading')}>
      <header className="arch-contact__header">
        <h2 id={fieldId('heading')} className="arch-contact__title">
          {title}
        </h2>
        {subtitle && <p className="arch-contact__subtitle">{subtitle}</p>}
      </header>

      <form
        className="arch-contact__form"
        onSubmit={handleSubmit}
        noValidate
        aria-busy={isSubmitting}
      >
        {status === 'error' && submitError && (
          <div className="arch-contact__banner" role="alert">
            {submitError}
          </div>
        )}

        <div className="arch-contact__row">
          <FormField
            id={fieldId('name')}
            errorId={errorId('name')}
            label="Name"
            error={errors.name}
          >
            <input
              {...getControlProps('name')}
              type="text"
              autoComplete="name"
              placeholder="Clara Lindqvist"
              className={`arch-contact__input ${errors.name ? 'arch-contact__input--error' : ''}`}
            />
          </FormField>

          <FormField
            id={fieldId('email')}
            errorId={errorId('email')}
            label="Email"
            error={errors.email}
          >
            <input
              {...getControlProps('email')}
              type="email"
              autoComplete="email"
              placeholder="clara@example.com"
              className={`arch-contact__input ${errors.email ? 'arch-contact__input--error' : ''}`}
            />
          </FormField>
        </div>

        <FormField
          id={fieldId('projectType')}
          errorId={errorId('projectType')}
          label="Project Type"
          error={errors.projectType}
        >
          <div className="arch-contact__select-wrap">
            <select
              {...getControlProps('projectType')}
              className={`arch-contact__input arch-contact__select ${
                errors.projectType ? 'arch-contact__input--error' : ''
              } ${!values.projectType ? 'arch-contact__select--placeholder' : ''}`}
            >
              <option value="" disabled>
                Select a project type
              </option>
              {options.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </FormField>

        <FormField
          id={fieldId('message')}
          errorId={errorId('message')}
          label="Message"
          error={errors.message}
        >
          <textarea
            {...getControlProps('message')}
            rows={5}
            placeholder="Share your site location, approximate scope, and target timeline..."
            className={`arch-contact__input arch-contact__textarea ${
              errors.message ? 'arch-contact__input--error' : ''
            }`}
          />
        </FormField>

        <div className="arch-contact__actions">
          <button
            type="submit"
            disabled={isSubmitting}
            className="arch-contact__button"
          >
            {isSubmitting ? 'Sending Inquiry...' : 'Send Inquiry'}
          </button>
        </div>
      </form>
    </section>
  );
}
