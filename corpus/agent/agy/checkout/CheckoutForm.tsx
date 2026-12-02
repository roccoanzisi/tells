import React, { useId, useMemo, useState } from 'react';

export type DeliveryWindow = 'morning' | 'afternoon' | 'evening';

export type CardBrand = 'visa' | 'mastercard' | 'amex' | 'discover' | 'unknown';

export interface ShippingAddress {
  fullName: string;
  email: string;
  phone: string;
  streetAddress: string;
  apartment: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  deliveryInstructions: string;
}

export interface DeliverySchedule {
  deliveryDate: string; // YYYY-MM-DD
  deliveryWindow: DeliveryWindow;
}

export interface CardPayment {
  cardholderName: string;
  /** Digits only in the submitted payload. Tokenize via a PCI-compliant provider in production. */
  cardNumber: string;
  cardBrand: CardBrand;
  expiry: string; // MM/YY
  cvc: string;
  billingSameAsShipping: boolean;
  billingPostalCode: string;
}

export interface CheckoutFormValues {
  shipping: ShippingAddress;
  delivery: DeliverySchedule;
  payment: CardPayment;
}

export interface CheckoutFormProps {
  onSubmit: (values: CheckoutFormValues) => void | Promise<void>;
  orderTotal?: number;
  currency?: string;
  initialValues?: {
    shipping?: Partial<ShippingAddress>;
    delivery?: Partial<DeliverySchedule>;
    payment?: Partial<Omit<CardPayment, 'cardBrand'>>;
  };
  minDeliveryDaysFromNow?: number;
  maxDeliveryDaysFromNow?: number;
  excludeSundays?: boolean;
  disabledDates?: string[];
  className?: string;
}

type FieldKey =
  | 'fullName'
  | 'email'
  | 'phone'
  | 'streetAddress'
  | 'city'
  | 'state'
  | 'postalCode'
  | 'country'
  | 'deliveryDate'
  | 'cardholderName'
  | 'cardNumber'
  | 'expiry'
  | 'cvc'
  | 'billingPostalCode';

type FormErrors = Partial<Record<FieldKey, string>>;
type TouchedFields = Partial<Record<FieldKey, boolean>>;

const DELIVERY_WINDOWS: ReadonlyArray<{
  value: DeliveryWindow;
  label: string;
  hours: string;
}> = [
  { value: 'morning', label: 'Morning', hours: '8:00 AM – 12:00 PM' },
  { value: 'afternoon', label: 'Afternoon', hours: '12:00 PM – 4:00 PM' },
  { value: 'evening', label: 'Evening', hours: '4:00 PM – 7:00 PM' },
];

const COUNTRIES = [
  'United States',
  'Canada',
  'United Kingdom',
  'Australia',
] as const;

const CARD_BRAND_LABELS: Record<CardBrand, string> = {
  visa: 'Visa',
  mastercard: 'Mastercard',
  amex: 'American Express',
  discover: 'Discover',
  unknown: 'Card',
};

function toLocalDateString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function parseLocalDate(dateStr: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const parsed = new Date(year, month - 1, day);
  if (
    parsed.getFullYear() !== year ||
    parsed.getMonth() !== month - 1 ||
    parsed.getDate() !== day
  ) {
    return null;
  }
  return parsed;
}

function addDays(base: Date, days: number): Date {
  const next = new Date(base.getFullYear(), base.getMonth(), base.getDate());
  next.setDate(next.getDate() + days);
  return next;
}

function formatShortDate(dateStr: string): string {
  const parsed = parseLocalDate(dateStr);
  if (!parsed) return dateStr;
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(parsed);
}

function stripNonDigits(value: string): string {
  return value.replace(/\D/g, '');
}

function detectCardBrand(digits: string): CardBrand {
  if (/^4/.test(digits)) return 'visa';
  if (/^(5[1-5]|2[2-7])/.test(digits)) return 'mastercard';
  if (/^3[47]/.test(digits)) return 'amex';
  if (/^(6011|65|64[4-9])/.test(digits)) return 'discover';
  return 'unknown';
}

function formatCardNumber(value: string): string {
  const digits = stripNonDigits(value).slice(0, 19);
  const brand = detectCardBrand(digits);

  if (brand === 'amex') {
    const trimmed = digits.slice(0, 15);
    const part1 = trimmed.slice(0, 4);
    const part2 = trimmed.slice(4, 10);
    const part3 = trimmed.slice(10, 15);
    return [part1, part2, part3].filter(Boolean).join(' ');
  }

  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}

function formatExpiry(value: string): string {
  const digits = stripNonDigits(value).slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

function isValidLuhn(digits: string): boolean {
  if (digits.length < 13 || digits.length > 19) return false;
  let sum = 0;
  let shouldDouble = false;
  for (let i = digits.length - 1; i >= 0; i -= 1) {
    let digit = Number(digits[i]);
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }
  return sum % 10 === 0;
}

function isValidExpiry(expiry: string): boolean {
  const match = /^(\d{2})\/(\d{2})$/.exec(expiry);
  if (!match) return false;
  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);
  if (month < 1 || month > 12) return false;

  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;
  return year > currentYear || (year === currentYear && month >= currentMonth);
}

function formatCurrency(amount: number, currency: string): string {
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
    }).format(amount);
  } catch {
    return `$${amount.toFixed(2)}`;
  }
}

export const CheckoutForm: React.FC<CheckoutFormProps> = ({
  onSubmit,
  orderTotal,
  currency = 'USD',
  initialValues,
  minDeliveryDaysFromNow = 1,
  maxDeliveryDaysFromNow = 21,
  excludeSundays = true,
  disabledDates = [],
  className,
}) => {
  const formId = useId();
  const disabledDateSet = useMemo(() => new Set(disabledDates), [disabledDates]);

  const { minDate, maxDate, quickDates } = useMemo(() => {
    const today = new Date();
    const min = addDays(today, Math.max(0, minDeliveryDaysFromNow));
    const max = addDays(
      today,
      Math.max(minDeliveryDaysFromNow, maxDeliveryDaysFromNow)
    );

    const suggestions: string[] = [];
    const totalWindow = Math.max(1, maxDeliveryDaysFromNow - minDeliveryDaysFromNow + 1);
    for (let offset = 0; offset < totalWindow && suggestions.length < 3; offset += 1) {
      const candidate = addDays(min, offset);
      const iso = toLocalDateString(candidate);
      if (excludeSundays && candidate.getDay() === 0) continue;
      if (disabledDateSet.has(iso)) continue;
      suggestions.push(iso);
    }

    return {
      minDate: toLocalDateString(min),
      maxDate: toLocalDateString(max),
      quickDates: suggestions,
    };
  }, [
    minDeliveryDaysFromNow,
    maxDeliveryDaysFromNow,
    excludeSundays,
    disabledDateSet,
  ]);

  const [shipping, setShipping] = useState<ShippingAddress>({
    fullName: initialValues?.shipping?.fullName ?? '',
    email: initialValues?.shipping?.email ?? '',
    phone: initialValues?.shipping?.phone ?? '',
    streetAddress: initialValues?.shipping?.streetAddress ?? '',
    apartment: initialValues?.shipping?.apartment ?? '',
    city: initialValues?.shipping?.city ?? '',
    state: initialValues?.shipping?.state ?? '',
    postalCode: initialValues?.shipping?.postalCode ?? '',
    country: initialValues?.shipping?.country ?? 'United States',
    deliveryInstructions: initialValues?.shipping?.deliveryInstructions ?? '',
  });

  const [delivery, setDelivery] = useState<DeliverySchedule>({
    deliveryDate: initialValues?.delivery?.deliveryDate ?? quickDates[0] ?? minDate,
    deliveryWindow: initialValues?.delivery?.deliveryWindow ?? 'morning',
  });

  const [payment, setPayment] = useState({
    cardholderName: initialValues?.payment?.cardholderName ?? '',
    cardNumber: formatCardNumber(initialValues?.payment?.cardNumber ?? ''),
    expiry: formatExpiry(initialValues?.payment?.expiry ?? ''),
    cvc: stripNonDigits(initialValues?.payment?.cvc ?? '').slice(0, 4),
    billingSameAsShipping:
      initialValues?.payment?.billingSameAsShipping ?? true,
    billingPostalCode: initialValues?.payment?.billingPostalCode ?? '',
  });

  const [touched, setTouched] = useState<TouchedFields>({});
  const [submittedOnce, setSubmittedOnce] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const cardDigits = stripNonDigits(payment.cardNumber);
  const cardBrand = detectCardBrand(cardDigits);

  const validateAll = (): FormErrors => {
    const errors: FormErrors = {};

    if (!shipping.fullName.trim()) {
      errors.fullName = 'Full name is required.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(shipping.email.trim())) {
      errors.email = 'Enter a valid email address for order updates.';
    }
    if (stripNonDigits(shipping.phone).length < 7) {
      errors.phone = 'Enter a contact phone number for delivery.';
    }
    if (!shipping.streetAddress.trim()) {
      errors.streetAddress = 'Street address is required.';
    }
    if (!shipping.city.trim()) {
      errors.city = 'City is required.';
    }
    if (!shipping.state.trim()) {
      errors.state = 'State or region is required.';
    }
    if (shipping.postalCode.trim().length < 3) {
      errors.postalCode = 'Enter a valid postal code.';
    }
    if (!shipping.country.trim()) {
      errors.country = 'Country is required.';
    }

    const parsedDate = parseLocalDate(delivery.deliveryDate);
    if (!parsedDate) {
      errors.deliveryDate = 'Choose a valid delivery date.';
    } else if (delivery.deliveryDate < minDate || delivery.deliveryDate > maxDate) {
      errors.deliveryDate = `Select a date between ${formatShortDate(minDate)} and ${formatShortDate(maxDate)}.`;
    } else if (excludeSundays && parsedDate.getDay() === 0) {
      errors.deliveryDate = 'Live plant deliveries are unavailable on Sundays.';
    } else if (disabledDateSet.has(delivery.deliveryDate)) {
      errors.deliveryDate = 'Selected delivery date is unavailable.';
    }

    if (!payment.cardholderName.trim()) {
      errors.cardholderName = 'Name on card is required.';
    }
    if (!isValidLuhn(cardDigits)) {
      errors.cardNumber = 'Enter a valid card number.';
    }
    if (!isValidExpiry(payment.expiry)) {
      errors.expiry = 'Enter a valid future expiration date (MM/YY).';
    }
    const expectedCvcLength = cardBrand === 'amex' ? 4 : 3;
    if (payment.cvc.length !== expectedCvcLength) {
      errors.cvc = `Enter a ${expectedCvcLength}-digit security code.`;
    }
    if (
      !payment.billingSameAsShipping &&
      payment.billingPostalCode.trim().length < 3
    ) {
      errors.billingPostalCode = 'Enter your billing postal code.';
    }

    return errors;
  };

  const errors = validateAll();

  const getFieldError = (field: FieldKey): string | undefined => {
    if (!submittedOnce && !touched[field]) return undefined;
    return errors[field];
  };

  const markTouched = (field: FieldKey) => {
    setTouched((prev) => (prev[field] ? prev : { ...prev, [field]: true }));
  };

  const updateShipping = <K extends keyof ShippingAddress>(
    key: K,
    value: ShippingAddress[K]
  ) => {
    setSubmitSuccess(false);
    setShipping((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmittedOnce(true);
    setSubmitError(null);
    setSubmitSuccess(false);

    const validationErrors = validateAll();
    const firstErrorField = Object.keys(validationErrors)[0] as
      | FieldKey
      | undefined;

    if (firstErrorField) {
      const element = document.getElementById(`${formId}-${firstErrorField}`);
      element?.focus();
      return;
    }

    const payload: CheckoutFormValues = {
      shipping: {
        ...shipping,
        fullName: shipping.fullName.trim(),
        email: shipping.email.trim(),
        phone: shipping.phone.trim(),
        streetAddress: shipping.streetAddress.trim(),
        apartment: shipping.apartment.trim(),
        city: shipping.city.trim(),
        state: shipping.state.trim(),
        postalCode: shipping.postalCode.trim(),
        deliveryInstructions: shipping.deliveryInstructions.trim(),
      },
      delivery: { ...delivery },
      payment: {
        cardholderName: payment.cardholderName.trim(),
        cardNumber: cardDigits,
        cardBrand,
        expiry: payment.expiry,
        cvc: payment.cvc,
        billingSameAsShipping: payment.billingSameAsShipping,
        billingPostalCode: payment.billingSameAsShipping
          ? shipping.postalCode.trim()
          : payment.billingPostalCode.trim(),
      },
    };

    try {
      setIsSubmitting(true);
      await onSubmit(payload);
      setSubmitSuccess(true);
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Unable to complete checkout. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderTextField = ({
    name,
    label,
    value,
    onChange,
    type = 'text',
    placeholder,
    autoComplete,
    required = true,
    maxLength,
    inputMode,
    rightAdornment,
  }: {
    name: FieldKey | 'apartment';
    label: string;
    value: string;
    onChange: (value: string) => void;
    type?: React.HTMLInputTypeAttribute;
    placeholder?: string;
    autoComplete?: string;
    required?: boolean;
    maxLength?: number;
    inputMode?: React.HTMLAttributes<HTMLInputElement>['inputMode'];
    rightAdornment?: React.ReactNode;
  }) => {
    const fieldId = `${formId}-${name}`;
    const error = name === 'apartment' ? undefined : getFieldError(name);
    const errorId = `${fieldId}-error`;

    return (
      <div style={styles.fieldGroup}>
        <label htmlFor={fieldId} style={styles.label}>
          {label}
          {required && <span style={styles.requiredMark}> *</span>}
        </label>
        <div style={styles.inputWrapper}>
          <input
            id={fieldId}
            name={name}
            type={type}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onBlur={() => {
              if (name !== 'apartment') markTouched(name);
            }}
            placeholder={placeholder}
            autoComplete={autoComplete}
            required={required}
            maxLength={maxLength}
            inputMode={inputMode}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? errorId : undefined}
            style={{
              ...styles.input,
              ...(error ? styles.inputError : {}),
              ...(rightAdornment ? { paddingRight: '5.5rem' } : {}),
            }}
          />
          {rightAdornment && (
            <span style={styles.inputAdornment}>{rightAdornment}</span>
          )}
        </div>
        {error && (
          <p id={errorId} role="alert" style={styles.errorText}>
            {error}
          </p>
        )}
      </div>
    );
  };

  const submitLabel = isSubmitting
    ? 'Processing Order...'
    : orderTotal !== undefined
      ? `Complete Order — ${formatCurrency(orderTotal, currency)}`
      : 'Complete Plant Order';

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className={className}
      style={styles.form}
      aria-label="Plant Shop Checkout"
    >
      <header style={styles.header}>
        <h2 style={styles.title}>Checkout</h2>
        <p style={styles.subtitle}>
          Carefully packed botanicals delivered fresh to your door.
        </p>
      </header>

      {/* Section 1: Shipping Address */}
      <fieldset style={styles.section}>
        <legend style={styles.legend}>1. Shipping Address</legend>

        <div style={styles.grid}>
          {renderTextField({
            name: 'fullName',
            label: 'Full Name',
            value: shipping.fullName,
            onChange: (v) => updateShipping('fullName', v),
            placeholder: 'Maya Lin',
            autoComplete: 'name',
          })}
          {renderTextField({
            name: 'email',
            label: 'Email',
            type: 'email',
            value: shipping.email,
            onChange: (v) => updateShipping('email', v),
            placeholder: 'maya@example.com',
            autoComplete: 'email',
          })}
        </div>

        <div style={styles.grid}>
          {renderTextField({
            name: 'phone',
            label: 'Phone Number',
            type: 'tel',
            value: shipping.phone,
            onChange: (v) => updateShipping('phone', v),
            placeholder: '(555) 234-5678',
            autoComplete: 'tel',
            inputMode: 'tel',
          })}
          <div style={styles.fieldGroup}>
            <label htmlFor={`${formId}-country`} style={styles.label}>
              Country <span style={styles.requiredMark}>*</span>
            </label>
            <select
              id={`${formId}-country`}
              name="country"
              value={shipping.country}
              onChange={(e) => updateShipping('country', e.target.value)}
              onBlur={() => markTouched('country')}
              autoComplete="country-name"
              aria-invalid={Boolean(getFieldError('country'))}
              style={{
                ...styles.input,
                ...(getFieldError('country') ? styles.inputError : {}),
              }}
            >
              {COUNTRIES.map((country) => (
                <option key={country} value={country}>
                  {country}
                </option>
              ))}
            </select>
            {getFieldError('country') && (
              <p role="alert" style={styles.errorText}>
                {getFieldError('country')}
              </p>
            )}
          </div>
        </div>

        <div style={styles.grid}>
          {renderTextField({
            name: 'streetAddress',
            label: 'Street Address',
            value: shipping.streetAddress,
            onChange: (v) => updateShipping('streetAddress', v),
            placeholder: '742 Evergreen Terrace',
            autoComplete: 'address-line1',
          })}
          {renderTextField({
            name: 'apartment',
            label: 'Apt, Suite, or Unit',
            value: shipping.apartment,
            onChange: (v) => updateShipping('apartment', v),
            placeholder: 'Apt 4B (optional)',
            autoComplete: 'address-line2',
            required: false,
          })}
        </div>

        <div style={styles.gridThree}>
          {renderTextField({
            name: 'city',
            label: 'City',
            value: shipping.city,
            onChange: (v) => updateShipping('city', v),
            placeholder: 'Portland',
            autoComplete: 'address-level2',
          })}
          {renderTextField({
            name: 'state',
            label: 'State / Region',
            value: shipping.state,
            onChange: (v) => updateShipping('state', v),
            placeholder: 'OR',
            autoComplete: 'address-level1',
          })}
          {renderTextField({
            name: 'postalCode',
            label: 'Postal Code',
            value: shipping.postalCode,
            onChange: (v) => updateShipping('postalCode', v),
            placeholder: '97205',
            autoComplete: 'postal-code',
          })}
        </div>

        <div style={styles.fieldGroup}>
          <label
            htmlFor={`${formId}-deliveryInstructions`}
            style={styles.label}
          >
            Plant Care &amp; Drop-off Instructions (optional)
          </label>
          <textarea
            id={`${formId}-deliveryInstructions`}
            name="deliveryInstructions"
            rows={2}
            value={shipping.deliveryInstructions}
            onChange={(e) =>
              updateShipping('deliveryInstructions', e.target.value)
            }
            placeholder="e.g., Leave on shaded front porch; gate code #1234"
            style={styles.textarea}
          />
        </div>
      </fieldset>

      {/* Section 2: Delivery Date & Window */}
      <fieldset style={styles.section}>
        <legend style={styles.legend}>2. Delivery Date</legend>
        <p style={styles.helperNote}>
          Choose a day when you can unbox your live plants promptly after
          arrival.
        </p>

        {quickDates.length > 0 && (
          <div style={styles.quickDateRow} role="group" aria-label="Quick delivery dates">
            {quickDates.map((iso) => {
              const isSelected = delivery.deliveryDate === iso;
              return (
                <button
                  key={iso}
                  type="button"
                  onClick={() => {
                    setSubmitSuccess(false);
                    setDelivery((prev) => ({ ...prev, deliveryDate: iso }));
                    markTouched('deliveryDate');
                  }}
                  aria-pressed={isSelected}
                  style={{
                    ...styles.chipButton,
                    ...(isSelected ? styles.chipButtonActive : {}),
                  }}
                >
                  {formatShortDate(iso)}
                </button>
              );
            })}
          </div>
        )}

        <div style={styles.grid}>
          <div style={styles.fieldGroup}>
            <label htmlFor={`${formId}-deliveryDate`} style={styles.label}>
              Delivery Date <span style={styles.requiredMark}>*</span>
            </label>
            <input
              id={`${formId}-deliveryDate`}
              name="deliveryDate"
              type="date"
              min={minDate}
              max={maxDate}
              value={delivery.deliveryDate}
              onChange={(e) => {
                setSubmitSuccess(false);
                setDelivery((prev) => ({
                  ...prev,
                  deliveryDate: e.target.value,
                }));
              }}
              onBlur={() => markTouched('deliveryDate')}
              required
              aria-invalid={Boolean(getFieldError('deliveryDate'))}
              aria-describedby={
                getFieldError('deliveryDate')
                  ? `${formId}-deliveryDate-error`
                  : undefined
              }
              style={{
                ...styles.input,
                ...(getFieldError('deliveryDate') ? styles.inputError : {}),
              }}
            />
            {getFieldError('deliveryDate') && (
              <p
                id={`${formId}-deliveryDate-error`}
                role="alert"
                style={styles.errorText}
              >
                {getFieldError('deliveryDate')}
              </p>
            )}
          </div>

          <div style={styles.fieldGroup}>
            <span style={styles.label}>Preferred Delivery Window</span>
            <div style={styles.windowGrid}>
              {DELIVERY_WINDOWS.map((option) => {
                const isSelected = delivery.deliveryWindow === option.value;
                return (
                  <label
                    key={option.value}
                    style={{
                      ...styles.windowCard,
                      ...(isSelected ? styles.windowCardActive : {}),
                    }}
                  >
                    <input
                      type="radio"
                      name="deliveryWindow"
                      value={option.value}
                      checked={isSelected}
                      onChange={() => {
                        setSubmitSuccess(false);
                        setDelivery((prev) => ({
                          ...prev,
                          deliveryWindow: option.value,
                        }));
                      }}
                      style={styles.srOnlyRadio}
                    />
                    <span style={styles.windowLabel}>{option.label}</span>
                    <span style={styles.windowHours}>{option.hours}</span>
                  </label>
                );
              })}
            </div>
          </div>
        </div>
      </fieldset>

      {/* Section 3: Card Payment */}
      <fieldset style={styles.section}>
        <legend style={styles.legend}>3. Card Payment</legend>

        {renderTextField({
          name: 'cardholderName',
          label: 'Name on Card',
          value: payment.cardholderName,
          onChange: (v) => {
            setSubmitSuccess(false);
            setPayment((prev) => ({ ...prev, cardholderName: v }));
          },
          placeholder: 'Maya Lin',
          autoComplete: 'cc-name',
        })}

        {renderTextField({
          name: 'cardNumber',
          label: 'Card Number',
          value: payment.cardNumber,
          onChange: (v) => {
            setSubmitSuccess(false);
            setPayment((prev) => ({
              ...prev,
              cardNumber: formatCardNumber(v),
            }));
          },
          placeholder: '1234 5678 9012 3456',
          autoComplete: 'cc-number',
          inputMode: 'numeric',
          maxLength: 23,
          rightAdornment:
            cardDigits.length > 0 ? (
              <span style={styles.cardBadge}>
                {CARD_BRAND_LABELS[cardBrand]}
              </span>
            ) : undefined,
        })}

        <div style={styles.grid}>
          {renderTextField({
            name: 'expiry',
            label: 'Expiration Date',
            value: payment.expiry,
            onChange: (v) => {
              setSubmitSuccess(false);
              setPayment((prev) => ({ ...prev, expiry: formatExpiry(v) }));
            },
            placeholder: 'MM/YY',
            autoComplete: 'cc-exp',
            inputMode: 'numeric',
            maxLength: 5,
          })}
          {renderTextField({
            name: 'cvc',
            label: cardBrand === 'amex' ? 'CID (4 digits)' : 'CVC (3 digits)',
            value: payment.cvc,
            onChange: (v) => {
              setSubmitSuccess(false);
              const maxLen = cardBrand === 'amex' ? 4 : 3;
              setPayment((prev) => ({
                ...prev,
                cvc: stripNonDigits(v).slice(0, maxLen),
              }));
            },
            placeholder: cardBrand === 'amex' ? '1234' : '123',
            autoComplete: 'cc-csc',
            inputMode: 'numeric',
            maxLength: cardBrand === 'amex' ? 4 : 3,
          })}
        </div>

        <label style={styles.checkboxRow}>
          <input
            type="checkbox"
            checked={payment.billingSameAsShipping}
            onChange={(e) => {
              setSubmitSuccess(false);
              setPayment((prev) => ({
                ...prev,
                billingSameAsShipping: e.target.checked,
              }));
            }}
            style={styles.checkbox}
          />
          <span>Billing postal code is the same as shipping address</span>
        </label>

        {!payment.billingSameAsShipping &&
          renderTextField({
            name: 'billingPostalCode',
            label: 'Billing Postal Code',
            value: payment.billingPostalCode,
            onChange: (v) => {
              setSubmitSuccess(false);
              setPayment((prev) => ({ ...prev, billingPostalCode: v }));
            },
            placeholder: '97205',
            autoComplete: 'postal-code',
          })}
      </fieldset>

      {submitError && (
        <div role="alert" style={styles.bannerError}>
          {submitError}
        </div>
      )}

      {submitSuccess && (
        <div role="status" style={styles.bannerSuccess}>
          Order submitted! Your plants are scheduled for delivery on{' '}
          <strong>{formatShortDate(delivery.deliveryDate)}</strong>.
        </div>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        style={{
          ...styles.submitButton,
          ...(isSubmitting ? styles.submitButtonDisabled : {}),
        }}
      >
        {submitLabel}
      </button>
    </form>
  );
};

const styles: Record<string, React.CSSProperties> = {
  form: {
    maxWidth: '42rem',
    margin: '0 auto',
    padding: '1.75rem',
    backgroundColor: '#fcfdfb',
    border: '1px solid #d7e2da',
    borderRadius: '14px',
    color: '#1b2e24',
    fontFamily:
      'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
    boxSizing: 'border-box',
  },
  header: {
    borderBottom: '1px solid #e4ece6',
    paddingBottom: '1rem',
  },
  title: {
    margin: 0,
    fontSize: '1.5rem',
    fontWeight: 700,
    color: '#163a2b',
  },
  subtitle: {
    margin: '0.35rem 0 0',
    fontSize: '0.925rem',
    color: '#4b6357',
  },
  section: {
    border: '1px solid #e2ebe4',
    borderRadius: '10px',
    padding: '1.1rem 1.25rem 1.25rem',
    margin: 0,
    backgroundColor: '#ffffff',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.95rem',
  },
  legend: {
    padding: '0 0.45rem',
    fontSize: '1rem',
    fontWeight: 650,
    color: '#1f4e3d',
  },
  helperNote: {
    margin: 0,
    fontSize: '0.875rem',
    color: '#4b6357',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
    gap: '0.9rem',
  },
  gridThree: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
    gap: '0.9rem',
  },
  fieldGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.35rem',
  },
  label: {
    fontSize: '0.85rem',
    fontWeight: 600,
    color: '#233d30',
  },
  requiredMark: {
    color: '#b42318',
  },
  inputWrapper: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
  },
  input: {
    width: '100%',
    padding: '0.625rem 0.75rem',
    fontSize: '0.95rem',
    lineHeight: 1.4,
    color: '#1b2e24',
    backgroundColor: '#ffffff',
    border: '1px solid #c5d4c9',
    borderRadius: '8px',
    boxSizing: 'border-box',
  },
  inputError: {
    borderColor: '#b42318',
    backgroundColor: '#fffafa',
  },
  inputAdornment: {
    position: 'absolute',
    right: '0.6rem',
    pointerEvents: 'none',
  },
  cardBadge: {
    display: 'inline-block',
    padding: '0.15rem 0.5rem',
    fontSize: '0.75rem',
    fontWeight: 600,
    color: '#1f4e3d',
    backgroundColor: '#e8f2ec',
    borderRadius: '999px',
  },
  textarea: {
    width: '100%',
    padding: '0.625rem 0.75rem',
    fontSize: '0.95rem',
    lineHeight: 1.4,
    color: '#1b2e24',
    backgroundColor: '#ffffff',
    border: '1px solid #c5d4c9',
    borderRadius: '8px',
    resize: 'vertical',
    fontFamily: 'inherit',
    boxSizing: 'border-box',
  },
  errorText: {
    margin: 0,
    fontSize: '0.8rem',
    color: '#b42318',
  },
  quickDateRow: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '0.5rem',
  },
  chipButton: {
    padding: '0.45rem 0.8rem',
    fontSize: '0.85rem',
    fontWeight: 500,
    color: '#1f4e3d',
    backgroundColor: '#f3f7f4',
    border: '1px solid #c9d8cd',
    borderRadius: '999px',
    cursor: 'pointer',
  },
  chipButtonActive: {
    color: '#ffffff',
    backgroundColor: '#1f4e3d',
    borderColor: '#1f4e3d',
  },
  windowGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))',
    gap: '0.5rem',
  },
  windowCard: {
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.15rem',
    padding: '0.55rem 0.65rem',
    border: '1px solid #c9d8cd',
    borderRadius: '8px',
    backgroundColor: '#f8fbf9',
    cursor: 'pointer',
  },
  windowCardActive: {
    borderColor: '#1f4e3d',
    backgroundColor: '#eaf3ed',
    boxShadow: 'inset 0 0 0 1px #1f4e3d',
  },
  srOnlyRadio: {
    position: 'absolute',
    opacity: 0,
    width: 0,
    height: 0,
  },
  windowLabel: {
    fontSize: '0.85rem',
    fontWeight: 600,
    color: '#163a2b',
  },
  windowHours: {
    fontSize: '0.75rem',
    color: '#4b6357',
  },
  checkboxRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    fontSize: '0.9rem',
    color: '#233d30',
    cursor: 'pointer',
  },
  checkbox: {
    width: '1rem',
    height: '1rem',
    accentColor: '#1f4e3d',
  },
  bannerError: {
    padding: '0.75rem 1rem',
    borderRadius: '8px',
    backgroundColor: '#fef2f2',
    border: '1px solid #f5c2c0',
    color: '#991b1b',
    fontSize: '0.9rem',
  },
  bannerSuccess: {
    padding: '0.75rem 1rem',
    borderRadius: '8px',
    backgroundColor: '#edf7f1',
    border: '1px solid #b6dec5',
    color: '#164e36',
    fontSize: '0.9rem',
  },
  submitButton: {
    padding: '0.85rem 1.25rem',
    fontSize: '1rem',
    fontWeight: 650,
    color: '#ffffff',
    backgroundColor: '#1f4e3d',
    border: 'none',
    borderRadius: '10px',
    cursor: 'pointer',
  },
  submitButtonDisabled: {
    opacity: 0.65,
    cursor: 'not-allowed',
  },
};

export default CheckoutForm;
