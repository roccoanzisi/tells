import { useState, type FormEvent, type ReactNode } from 'react';
import './CheckoutForm.css';

export type CheckoutDetails = {
  email: string;
  firstName: string;
  lastName: string;
  address: string;
  apartment: string;
  city: string;
  region: string;
  postalCode: string;
  country: string;
  deliveryDate: string;
  cardName: string;
  cardNumber: string;
  expiry: string;
  securityCode: string;
};

type CheckoutFormProps = {
  /** Replace the demo handler with a payment-provider integration in production. */
  onSubmit?: (details: CheckoutDetails) => void | Promise<void>;
};

function Icon({ name }: { name: 'leaf' | 'lock' | 'arrow' | 'check' | 'truck' }) {
  const paths = {
    leaf: <><path d="M20 4C10 2 3 7 5 15c8 5 16-1 15-11Z" /><path d="M3 21 15 9M9 15v-5m0 5h5" /></>,
    lock: <><rect x="5" y="10" width="14" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3" /></>,
    arrow: <path d="M5 12h14m-5-5 5 5-5 5" />,
    check: <path d="m5 12 4 4L19 6" />,
    truck: <><path d="M3 6h11v11H3zm11 5h4l3 4v2h-7" /><circle cx="7" cy="18" r="2" /><circle cx="17" cy="18" r="2" /></>,
  };
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

function Plant({ variety }: { variety: 'monstera' | 'snake' }) {
  return <svg className={`plant-art ${variety}`} viewBox="0 0 120 140" fill="none" aria-hidden="true">
    <ellipse cx="60" cy="130" rx="37" ry="5" fill="#254d3212" />
    {variety === 'monstera' ? <>
      <path d="M60 102C62 65 47 49 35 30m25 72c-1-34 13-48 28-63m-28 63c2-33-3-56 2-77" stroke="#507447" strokeWidth="3" />
      <path d="M42 59C7 57 10 19 26 17c17-5 30 14 27 31l-9-9 3 13-15-11 10 18Z" fill="#426e43" />
      <path d="M68 50C49 34 51 7 68 7c20 0 24 22 11 42l-4-15-3 10-5-21 1 27Z" fill="#5f8550" />
      <path d="M73 77c-6-23 10-47 27-41 19 8 11 32-8 43l2-15-8 10 2-20-15 23Z" fill="#355f3d" />
      <path d="M52 86C28 86 16 64 28 55c12-10 30 0 32 20l-11-7 3 18Z" fill="#71905a" />
    </> : <>
      <path d="M52 106C31 81 33 43 33 29c18 18 26 48 26 76" fill="#42623f" />
      <path d="M59 107C44 73 51 18 59 7c9 22 13 66 7 100" fill="#6a854c" />
      <path d="M65 107c-5-31 9-74 25-91 0 35-5 70-19 93" fill="#375b3d" />
      <path d="M60 104c-2-30 7-60 10-78m-17 77C46 70 42 56 39 46m30 60c6-30 10-46 15-65" stroke="#a0ac63" strokeWidth="3" />
    </>}
    <path d="m38 96 6 32c1 7 31 7 32 0l6-32" fill={variety === 'monstera' ? '#d3aa87' : '#e5ddcd'} />
    <ellipse cx="60" cy="96" rx="22" ry="5" fill={variety === 'monstera' ? '#bd9575' : '#cbc4b5'} />
    <ellipse cx="60" cy="96" rx="17" ry="3" fill="#574d39" />
  </svg>;
}

function Field({ label, children, wide = false }: { label: string; children: ReactNode; wide?: boolean }) {
  return <label className={`checkout-field${wide ? ' field-wide' : ''}`}><span>{label}</span>{children}</label>;
}

function localDate(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export default function CheckoutForm({ onSubmit }: CheckoutFormProps) {
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const [complete, setComplete] = useState(false);
  const earliestDelivery = new Date();
  earliestDelivery.setDate(earliestDelivery.getDate() + 3);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const details = Object.fromEntries(new FormData(form)) as CheckoutDetails;
    const digits = details.cardNumber.replace(/\D/g, '');
    let sum = 0;
    for (let index = 0; index < digits.length; index++) {
      let digit = Number(digits[digits.length - 1 - index]);
      if (index % 2) { digit *= 2; if (digit > 9) digit -= 9; }
      sum += digit;
    }
    if (digits.length < 13 || sum % 10 !== 0) {
      setStatus('Please enter a valid card number.');
      form.querySelector<HTMLInputElement>('[name="cardNumber"]')?.focus();
      return;
    }
    const [month, year] = details.expiry.split('/').map(Number);
    const now = new Date();
    if (!month || month > 12 || new Date(2000 + year, month) <= now) {
      setStatus('Please enter a valid, unexpired card date.');
      form.querySelector<HTMLInputElement>('[name="expiry"]')?.focus();
      return;
    }
    if (details.deliveryDate < localDate(earliestDelivery)) {
      setStatus('Please choose a delivery date at least three days from today.');
      form.querySelector<HTMLInputElement>('[name="deliveryDate"]')?.focus();
      return;
    }
    setBusy(true);
    setStatus('');
    try {
      if (onSubmit) {
        await onSubmit(details);
        setComplete(true);
        form.reset();
        setCardNumber('');
        setExpiry('');
      } else {
        setStatus('Your details look good. This demo is ready to connect to a payment provider; no payment was taken.');
      }
    } catch {
      setStatus('We couldn’t complete your order. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return <div className="plant-checkout">
    <header className="shop-header"><a className="shop-brand" href="/" aria-label="Verdant home"><span className="brand-mark"><Icon name="leaf" /></span>verdant<span className="brand-period">.</span></a><span className="secure-label"><Icon name="lock" /> Secure checkout</span></header>
    <main className="checkout-layout">
      <section className="checkout-main" aria-labelledby="checkout-title">
        <nav className="checkout-progress" aria-label="Checkout progress"><span><Icon name="check" /> Your cart</span><span className="progress-line" /><span aria-current="step"><b>2</b> Checkout</span><span className="progress-line" /><span className="future-step"><b>3</b> Enjoy the greenery</span></nav>
        <div className="checkout-intro"><span className="eyebrow">A LITTLE CLOSER TO GREENER DAYS</span><h1 id="checkout-title">Room for something green.</h1><p>Let’s get your new plants on their way home.</p></div>
        {complete ? <div className="order-success" role="status"><Icon name="check" /><h2>Thanks for your order.</h2><p>Your checkout has been submitted successfully.</p></div> : <form onSubmit={handleSubmit}>
          <fieldset disabled={busy}>
            <legend><span className="section-number">01</span> Contact & shipping</legend>
            <div className="field-grid">
              <Field label="Email address" wide><input name="email" type="email" autoComplete="email" placeholder="you@example.com" required /></Field>
              <Field label="First name"><input name="firstName" autoComplete="given-name" placeholder="First name" required /></Field>
              <Field label="Last name"><input name="lastName" autoComplete="family-name" placeholder="Last name" required /></Field>
              <Field label="Street address" wide><input name="address" autoComplete="address-line1" placeholder="Street address" required /></Field>
              <Field label="Apartment, suite, etc. (optional)" wide><input name="apartment" autoComplete="address-line2" placeholder="Apartment, suite, etc." /></Field>
              <Field label="City"><input name="city" autoComplete="address-level2" placeholder="City" required /></Field>
              <Field label="State / province"><input name="region" autoComplete="address-level1" placeholder="State / province" required /></Field>
              <Field label="ZIP / postal code"><input name="postalCode" autoComplete="postal-code" placeholder="ZIP / postal code" required /></Field>
              <Field label="Country"><select name="country" autoComplete="country" defaultValue="US"><option value="US">United States</option><option value="CA">Canada</option></select></Field>
            </div>
          </fieldset>
          <fieldset disabled={busy}>
            <legend><span className="section-number">02</span> A good day to arrive</legend>
            <p className="section-description">Pick a day you’ll be home to welcome your plants.</p>
            <Field label="Delivery date"><input type="date" name="deliveryDate" min={localDate(earliestDelivery)} aria-describedby="delivery-note" required /></Field>
            <p className="field-note" id="delivery-note"><Icon name="truck" /> Carefully packed. Delivered in 3–7 days.</p>
          </fieldset>
          <fieldset disabled={busy}>
            <legend><span className="section-number">03</span> Payment <span className="payment-brands" aria-label="Visa, Mastercard, American Express"><i>VISA</i><i className="mastercard"><span /><span /></i><i>AMEX</i></span></legend>
            <div className="field-grid">
              <Field label="Name on card" wide><input name="cardName" autoComplete="cc-name" placeholder="Name as it appears on your card" required /></Field>
              <Field label="Card number" wide><div className="input-with-icon"><input name="cardNumber" autoComplete="cc-number" inputMode="numeric" placeholder="1234 5678 9012 3456" value={cardNumber} onChange={event => setCardNumber(event.target.value.replace(/\D/g, '').slice(0, 19).replace(/(.{4})/g, '$1 ').trim())} required /><Icon name="lock" /></div></Field>
              <Field label="Expiration date"><input name="expiry" autoComplete="cc-exp" inputMode="numeric" placeholder="MM/YY" value={expiry} onChange={event => { const value = event.target.value.replace(/\D/g, '').slice(0, 4); setExpiry(value.length > 2 ? `${value.slice(0, 2)}/${value.slice(2)}` : value); }} pattern="[0-9]{2}/[0-9]{2}" required /></Field>
              <Field label="Security code"><input name="securityCode" type="password" autoComplete="cc-csc" inputMode="numeric" placeholder="CVC" pattern="[0-9]{3,4}" maxLength={4} required /></Field>
            </div>
          </fieldset>
          <button className="place-order" type="submit" disabled={busy}>{busy ? 'Placing your order…' : 'Place order · $78.00'}<Icon name="arrow" /></button>
          <div className="checkout-status" role="status" aria-live="polite">{status}</div>
          <p className="payment-note"><Icon name="lock" /> {onSubmit ? 'Your payment is processed by our checkout partner.' : 'Demo checkout — no payment will be collected.'}</p>
        </form>}
      </section>
      <aside className="order-sidebar" aria-labelledby="order-title">
        <div className="order-card">
          <div className="order-heading"><h2 id="order-title">Your little jungle</h2><span>2 items</span></div>
          <div className="order-product"><div className="product-picture"><Plant variety="monstera" /><span>1</span></div><div className="product-description"><h3>Monstera Deliciosa</h3><p>The Swiss cheese plant</p><small>Medium · Terracotta pot</small></div><strong>$42.00</strong></div>
          <div className="order-product"><div className="product-picture"><Plant variety="snake" /><span>1</span></div><div className="product-description"><h3>Snake Plant</h3><p>A little low-maintenance love</p><small>Small · Sand pot</small></div><strong>$28.00</strong></div>
          <div className="order-totals"><div><span>Subtotal</span><span>$70.00</span></div><div><span>Shipping</span><span>$8.00</span></div><div><span>Estimated tax</span><span>$0.00</span></div></div>
          <div className="order-total"><span>Total <small>USD</small></span><strong>$78.00</strong></div>
          <div className="plant-promise"><span><Icon name="leaf" /></span><div><h3>Happy plants. Happy home.</h3><p>Every plant comes with a 30-day happy plant guarantee and a little care guide.</p></div></div>
        </div>
        <div className="sidebar-note"><span className="little-sparkle">✳</span><p>A new leaf, a fresh start.<br /><em>Good things are growing.</em></p></div>
      </aside>
    </main>
    <footer className="checkout-footer"><span>© {new Date().getFullYear()} Verdant</span><span>Grown with care. Delivered with love.</span><span><Icon name="leaf" /> A greener kind of everyday.</span></footer>
  </div>;
}
