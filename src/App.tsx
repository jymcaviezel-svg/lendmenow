import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from 'react';

const formatCurrency = (value: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value);

const readFileAsDataUrl = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') resolve(reader.result);
      else reject(new Error('Unable to read file'));
    };
    reader.onerror = () => reject(new Error('File read failed'));
    reader.readAsDataURL(file);
  });

const handleFileUpload = async (
  event: ChangeEvent<HTMLInputElement>,
  setName: (value: string) => void,
  setData: (value: string) => void
) => {
  const file = event.target.files?.[0];
  if (!file) return;
  setName(file.name);
  setData(await readFileAsDataUrl(file));
};

const calculatePayment = (amount: number, term: number, apr: number) => {
  const monthlyRate = apr / 100 / 12;
  const months = term * 12;
  if (monthlyRate === 0) return amount / months;
  const payment = (amount * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -months));
  return payment;
};

const navItems = [
  { label: 'Home', href: '#home' },
  { label: 'Loans', href: '#calculator' },
  { label: 'Benefits', href: '#benefits' },
  { label: 'FAQ', href: '#faq' },
  { label: 'Contact', href: '#contact' },
];

const benefits = [
  {
    title: 'Fast approval',
    description: 'Receive a decision in minutes, not days, and apply with confidence.',
  },
  {
    title: 'Flexible terms',
    description: 'Choose terms from 2 to 7 years so payments match your budget.',
  },
  {
    title: 'Clear pricing',
    description: 'Transparent rates with no hidden fees or surprises.',
  },
];

const highlights = [
  {
    title: 'Debt consolidation',
    description: 'Combine multiple payments into one lower monthly amount.',
    image:
      'https://images.unsplash.com/photo-1567428489275-29ee5e49f8f4?auto=format&fit=crop&w=900&q=80',
  },
  {
    title: 'Home improvement',
    description: 'Finance upgrades and repairs with a loan that adapts to your needs.',
    image:
      'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=80',
  },
  {
    title: 'Emergency support',
    description: 'Fast funds when unexpected expenses arise.',
    image:
      'https://images.unsplash.com/photo-1483721310020-03333e577078?auto=format&fit=crop&w=900&q=80',
  },
];

const faqs = [
  {
    question: 'What loan amounts are available?',
    answer: 'You can request between $2,000 and $50,000 for qualified borrowers.',
  },
  {
    question: 'How long does funding take?',
    answer: 'Once approved, funds are typically deposited within 1–3 business days.',
  },
  {
    question: 'Can I use a loan for personal expenses?',
    answer: 'Yes, borrowers use loans for home upgrades, debt consolidation, medical bills, and more.',
  },
];

function App() {
  const [amount, setAmount] = useState(15000);
  const [term, setTerm] = useState(4);
  const [apr, setApr] = useState(12.99);
  const [showApplication, setShowApplication] = useState(false);
  const [applicationStep, setApplicationStep] = useState(1);
  const [applicantName, setApplicantName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [purpose, setPurpose] = useState('Debt consolidation');
  const [income, setIncome] = useState('');
  const [driversLicenseName, setDriversLicenseName] = useState('');
  const [driversLicenseData, setDriversLicenseData] = useState('');
  const [ssnName, setSsnName] = useState('');
  const [ssnData, setSsnData] = useState('');
  const [draftId, setDraftId] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [saveMessage, setSaveMessage] = useState('');
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [contactSubmitting, setContactSubmitting] = useState(false);
  const [contactSuccess, setContactSuccess] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('loanAppDraft');
    if (saved) {
      try {
        const payload = JSON.parse(saved);
        setApplicantName(payload.applicantName || '');
        setEmail(payload.email || '');
        setPhone(payload.phone || '');
        setPurpose(payload.purpose || 'Debt consolidation');
        setIncome(payload.income || '');
        setAmount(payload.amount || 15000);
        setTerm(payload.term || 4);
        setApr(payload.apr || 12.99);
        setDriversLicenseName(payload.driversLicenseName || '');
        setDriversLicenseData(payload.driversLicenseData || '');
        setSsnName(payload.ssnName || '');
        setSsnData(payload.ssnData || '');
        setDraftId(payload.draftId || '');
      } catch {
        localStorage.removeItem('loanAppDraft');
      }
    }
  }, []);

  const monthlyPayment = useMemo(
    () => calculatePayment(amount, term, apr),
    [amount, term, apr]
  );

  const apiBase =
    typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
      ? '/api'
      : 'https://your-api-gateway-url.amazonaws.com/prod'; // Replace with your API Gateway URL

  const buildApiPath = (path: string) => `${apiBase}/${path}`;

  const openApplication = () => {
    setShowApplication(true);
    setApplicationStep(1);
    setSubmitted(false);
    setError('');
    setSaveMessage('');
  };

  const saveProgress = async () => {
    setLoading(true);
    setError('');
    setSaveMessage('');

    try {
      const response = await fetch(buildApiPath('progress'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: applicantName,
          email,
          phone,
          income,
          purpose,
          amount,
          term,
          apr,
          driversLicenseName,
          driversLicenseData,
          ssnName,
          ssnData,
          applicationStep,
          updatedAt: new Date().toISOString(),
        }),
      });

      if (!response.ok) {
        const errorBody = await response.json().catch(() => null);
        throw new Error(errorBody?.error || 'Save failed');
      }

      const data = await response.json();
      setDraftId(data.draftId);
      setSaveMessage('Progress saved successfully. You can resume later.');
      localStorage.setItem(
        'loanAppDraft',
        JSON.stringify({
          draftId: data.draftId,
          applicantName,
          email,
          phone,
          income,
          purpose,
          amount,
          term,
          apr,
          driversLicenseName,
          driversLicenseData,
          ssnName,
          ssnData,
          applicationStep,
        })
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save progress. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitApplication = async (event?: FormEvent) => {
    event?.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch(buildApiPath('submit'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          draftId,
          name: applicantName,
          email,
          phone,
          income,
          purpose,
          amount,
          term,
          apr,
          driversLicenseName,
          driversLicenseData,
          ssnName,
          ssnData,
        }),
      });

      if (!response.ok) {
        const errorBody = await response.json().catch(() => null);
        throw new Error(errorBody?.error || 'Submission failed');
      }

      setSubmitted(true);
      setApplicationStep(3);
      setDraftId('');
      localStorage.removeItem('loanAppDraft');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit application. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="sticky top-0 z-40 border-b border-slate-800/50 bg-slate-950/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 lg:px-8">
          <a href="#home" className="text-lg font-semibold uppercase tracking-[0.28em] text-white">
            LENDME NOW
          </a>

          <nav className="hidden items-center gap-8 md:flex">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-sm font-medium text-slate-300 transition hover:text-white"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <button
            type="button"
            onClick={openApplication}
            className="hidden rounded-full bg-sky-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-sky-400 md:inline-flex"
          >
            Apply now
          </button>
        </div>
      </header>

      <main id="home" className="mx-auto max-w-7xl px-6 pb-16 pt-10 lg:px-8">
        <section className="grid gap-10 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-sky-300">Personal loans made easier</p>
            <h1 className="mt-5 text-4xl font-semibold tracking-tight text-white sm:text-5xl">
              Fast, transparent borrowing for your next step.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-slate-300">
              Get a tailored loan estimate in seconds, compare competitive rates, and start your application with confidence.
            </p>

            <div className="mt-10 flex flex-col gap-4 sm:flex-row">
              <a
                href="#calculator"
                className="inline-flex items-center justify-center rounded-full bg-sky-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-sky-400"
              >
                Check my rate
              </a>
              <a
                href="#benefits"
                className="inline-flex items-center justify-center rounded-full border border-slate-700 bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition hover:border-slate-500"
              >
                Explore benefits
              </a>
            </div>

            <div className="mt-10 grid gap-4 sm:grid-cols-2">
              <div className="rounded-3xl bg-slate-900/80 p-6">
                <p className="text-sm uppercase tracking-[0.3em] text-slate-400">Quick funds</p>
                <p className="mt-3 text-2xl font-semibold text-white">1–3 business days</p>
              </div>
              <div className="rounded-3xl bg-slate-900/80 p-6">
                <p className="text-sm uppercase tracking-[0.3em] text-slate-400">Flexible borrowing</p>
                <p className="mt-3 text-2xl font-semibold text-white">$2k–$50k</p>
              </div>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-[2.5rem] bg-slate-900/80 shadow-2xl shadow-slate-950/40">
            <img
              src="https://images.unsplash.com/photo-1515169067868-5387ec356754?auto=format&fit=crop&w=1200&q=80"
              alt="Loan approval concept"
              className="h-full min-h-[420px] w-full object-cover"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/95 to-transparent p-6">
              <div className="rounded-3xl border border-white/10 bg-white/10 p-5 backdrop-blur">
                <p className="text-sm uppercase tracking-[0.3em] text-slate-300">Ready to apply?</p>
                <p className="mt-2 text-lg font-semibold text-white">Start your application in under 5 minutes.</p>
              </div>
            </div>
          </div>
        </section>

        <section id="calculator" className="mt-16 rounded-[2rem] border border-slate-800 bg-slate-900/80 p-6 shadow-2xl shadow-slate-950/40 lg:p-10">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-sky-300">Loan calculator</p>
              <h2 className="mt-4 text-3xl font-semibold text-white">Estimate your monthly payment</h2>
              <p className="mt-3 max-w-2xl text-slate-400">
                Adjust your loan amount, term, and APR to see a personalized payment estimate instantly.
              </p>
            </div>
            <a
              href="#home"
              className="inline-flex items-center justify-center rounded-full border border-slate-700 bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:border-slate-500"
            >
              Back to home
            </a>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
            <div className="rounded-3xl bg-slate-950/95 p-6">
              <div className="grid gap-6">
                <div className="rounded-3xl bg-slate-900/90 p-5">
                  <div className="text-xs uppercase tracking-[0.3em] text-slate-400">Loan amount</div>
                  <div className="mt-3 text-3xl font-semibold text-white">{formatCurrency(amount)}</div>
                  <input
                    className="mt-5 w-full appearance-none rounded-full bg-slate-800 p-3 outline-none ring-2 ring-slate-700 transition focus:ring-sky-500"
                    type="range"
                    min="2000"
                    max="50000"
                    step="500"
                    value={amount}
                    onChange={(e) => setAmount(Number(e.target.value))}
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="rounded-3xl bg-slate-900/90 p-5">
                    <span className="text-xs uppercase tracking-[0.3em] text-slate-400">Term</span>
                    <div className="mt-2 text-2xl font-semibold text-white">{term} years</div>
                    <input
                      className="mt-4 w-full rounded-full bg-slate-800 p-3 outline-none ring-2 ring-slate-700 focus:ring-sky-500"
                      type="number"
                      min="2"
                      max="7"
                      value={term}
                      onChange={(e) => setTerm(Number(e.target.value))}
                    />
                  </label>
                  <label className="rounded-3xl bg-slate-900/90 p-5">
                    <span className="text-xs uppercase tracking-[0.3em] text-slate-400">APR</span>
                    <div className="mt-2 text-2xl font-semibold text-white">{apr.toFixed(2)}%</div>
                    <input
                      className="mt-4 w-full rounded-full bg-slate-800 p-3 outline-none ring-2 ring-slate-700 focus:ring-sky-500"
                      type="range"
                      min="8.95"
                      max="35.99"
                      step="0.01"
                      value={apr}
                      onChange={(e) => setApr(Number(e.target.value))}
                    />
                  </label>
                </div>
              </div>
            </div>

            <div className="rounded-3xl bg-slate-900/90 p-8">
              <div className="rounded-3xl border border-slate-800 bg-slate-950/90 p-6">
                <p className="text-sm uppercase tracking-[0.3em] text-slate-400">Monthly payment</p>
                <div className="mt-5 text-5xl font-semibold text-white">{formatCurrency(monthlyPayment)}</div>
                <p className="mt-3 text-slate-400">Estimated payment for your selected loan amount and rate.</p>
              </div>

              <div className="mt-8 space-y-4">
                <button
                  type="button"
                  onClick={openApplication}
                  className="w-full rounded-full bg-sky-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-sky-400"
                >
                  Start application
                </button>
                <button className="w-full rounded-full border border-slate-700 bg-slate-950 px-6 py-3 text-sm font-semibold text-white transition hover:border-slate-500">
                  Save this quote
                </button>
              </div>
            </div>
          </div>
        </section>

        <section id="benefits" className="mt-16 grid gap-8 lg:grid-cols-3">
          {benefits.map((benefit) => (
            <article key={benefit.title} className="rounded-[2rem] border border-slate-800 bg-slate-900/80 p-8 shadow-xl shadow-slate-950/20">
              <h2 className="text-xl font-semibold text-white">{benefit.title}</h2>
              <p className="mt-3 text-slate-300">{benefit.description}</p>
            </article>
          ))}
        </section>

        <section className="mt-16 grid gap-8 lg:grid-cols-3">
          {highlights.map((item) => (
            <div key={item.title} className="group overflow-hidden rounded-[2rem] border border-slate-800 bg-slate-950/90 shadow-2xl shadow-slate-950/30 transition hover:-translate-y-1 hover:border-sky-500/40">
              <img src={item.image} alt={item.title} className="h-56 w-full object-cover transition duration-500 group-hover:scale-105" />
              <div className="p-6">
                <h3 className="text-xl font-semibold text-white">{item.title}</h3>
                <p className="mt-3 text-slate-300">{item.description}</p>
                <button className="mt-6 inline-flex rounded-full bg-sky-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-sky-400">
                  Learn more
                </button>
              </div>
            </div>
          ))}
        </section>

        <section id="faq" className="mt-16 rounded-[2rem] border border-slate-800 bg-slate-900/80 p-10 shadow-2xl shadow-slate-950/30">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-slate-400">Frequently asked</p>
              <h2 className="mt-2 text-3xl font-semibold text-white">Answers to your top questions</h2>
            </div>
            <button
              type="button"
              onClick={openApplication}
              className="inline-flex items-center justify-center rounded-full bg-slate-800 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-700"
            >
              Start application
            </button>
          </div>

          <div className="mt-8 grid gap-4">
            {faqs.map((faq) => (
              <details key={faq.question} className="group rounded-3xl border border-slate-800 bg-slate-950/90 p-5 transition hover:border-sky-500/40">
                <summary className="cursor-pointer text-lg font-medium text-white">{faq.question}</summary>
                <p className="mt-3 text-slate-300">{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section id="contact" className="mt-16 rounded-[2rem] border border-slate-800 bg-slate-900/80 p-10 shadow-2xl shadow-slate-950/30">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-slate-400">Get in touch</p>
              <h2 className="mt-2 text-3xl font-semibold text-white">Contact us</h2>
              <p className="mt-3 max-w-xl text-slate-300">Have questions or need support? Send us a message and we'll get back to you as soon as possible.</p>
            </div>
          </div>

          <form method="POST" action="/" data-netlify="true" name="contact" className="mt-8">
            <input type="hidden" name="form-name" value="contact" />
            <div style={{ display: 'none' }}>
              <label>
                Don't fill this out if you're human: <input name="bot-field" />
              </label>
            </div>
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="space-y-6 lg:col-span-1">
                <label className="block text-sm text-slate-300">
                  Name
                  <input
                    required
                    type="text"
                    name="name"
                    className="mt-2 w-full rounded-3xl border border-slate-800 bg-slate-950 px-4 py-3 text-white outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20"
                    placeholder="Your name"
                  />
                </label>
                <label className="block text-sm text-slate-300">
                  Email
                  <input
                    required
                    type="email"
                    name="email"
                    className="mt-2 w-full rounded-3xl border border-slate-800 bg-slate-950 px-4 py-3 text-white outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20"
                    placeholder="your@email.com"
                  />
                </label>
                <label className="block text-sm text-slate-300">
                  Phone
                  <input
                    type="tel"
                    name="phone"
                    className="mt-2 w-full rounded-3xl border border-slate-800 bg-slate-950 px-4 py-3 text-white outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20"
                    placeholder="(555) 123-4567"
                  />
                </label>
              </div>
              <div className="space-y-6 lg:col-span-1">
                <label className="block text-sm text-slate-300">
                  Message
                  <textarea
                    required
                    name="message"
                    rows={5}
                    className="mt-2 w-full rounded-3xl border border-slate-800 bg-slate-950 px-4 py-3 text-white outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20"
                    placeholder="Tell us how we can help..."
                  />
                </label>
              </div>
            </div>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <button
                type="submit"
                className="w-full rounded-full bg-sky-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-sky-400 sm:w-auto"
              >
                Send message
              </button>
            </div>
          </form>
        </section>
      </main>

      {showApplication ? (

        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-6 backdrop-blur-sm">
          <div className="w-full max-w-3xl overflow-hidden rounded-[2rem] border border-slate-800 bg-slate-900 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 px-6 py-5">
              <div>
                <p className="text-xs uppercase tracking-[0.28em] text-sky-300">Application form</p>
                <h2 className="mt-2 text-2xl font-semibold text-white">Start your loan application</h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowApplication(false);
                  setApplicationStep(1);
                  setError('');
                }}
                className="rounded-full bg-slate-800 px-4 py-2 text-sm text-slate-300 transition hover:bg-slate-700"
              >
                Close
              </button>
            </div>

            <div className="max-h-[80vh] overflow-y-auto space-y-6 p-6">
              {submitted ? (
                <div className="rounded-3xl bg-slate-950/90 p-8 text-center">
                  <p className="text-lg font-semibold text-white">Application submitted</p>
                  <p className="mt-3 text-slate-300">
                    Thanks, {applicantName || 'applicant'}! Your request has been sent successfully. You will receive a confirmation email soon.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setShowApplication(false);
                      setSubmitted(false);
                      setApplicationStep(1);
                    }}
                    className="mt-6 rounded-full bg-sky-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-sky-400"
                  >
                    Close
                  </button>
                </div>
              ) : (
                <>
                  <div className="grid gap-3 sm:grid-cols-3">
                    <div className={`rounded-3xl border px-4 py-3 text-center text-sm ${applicationStep === 1 ? 'border-sky-500 bg-sky-500/10 text-sky-300' : 'border-slate-800 bg-slate-950 text-slate-400'}`}>
                      Step 1
                      <p className="mt-2 font-semibold">Contact</p>
                    </div>
                    <div className={`rounded-3xl border px-4 py-3 text-center text-sm ${applicationStep === 2 ? 'border-sky-500 bg-sky-500/10 text-sky-300' : 'border-slate-800 bg-slate-950 text-slate-400'}`}>
                      Step 2
                      <p className="mt-2 font-semibold">Review</p>
                    </div>
                    <div className={`rounded-3xl border px-4 py-3 text-center text-sm ${applicationStep === 3 ? 'border-sky-500 bg-sky-500/10 text-sky-300' : 'border-slate-800 bg-slate-950 text-slate-400'}`}>
                      Step 3
                      <p className="mt-2 font-semibold">Complete</p>
                    </div>
                  </div>

                  {applicationStep === 1 ? (
                    <div className="space-y-6">
                      <div className="grid gap-6 sm:grid-cols-2">
                        <label className="block text-sm text-slate-300">
                          Full name
                          <input
                            required
                            value={applicantName}
                            onChange={(e) => setApplicantName(e.target.value)}
                            className="mt-2 w-full rounded-3xl border border-slate-800 bg-slate-950 px-4 py-3 text-white outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20"
                            placeholder="Jane Doe"
                          />
                        </label>
                        <label className="block text-sm text-slate-300">
                          Email address
                          <input
                            required
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="mt-2 w-full rounded-3xl border border-slate-800 bg-slate-950 px-4 py-3 text-white outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20"
                            placeholder="you@example.com"
                          />
                        </label>
                      </div>

                      <div className="grid gap-6 sm:grid-cols-2">
                        <label className="block text-sm text-slate-300">
                          Phone number
                          <input
                            required
                            type="tel"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            className="mt-2 w-full rounded-3xl border border-slate-800 bg-slate-950 px-4 py-3 text-white outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20"
                            placeholder="(555) 123-4567"
                          />
                        </label>
                        <label className="block text-sm text-slate-300">
                          Estimated annual income
                          <input
                            required
                            type="text"
                            value={income}
                            onChange={(e) => setIncome(e.target.value)}
                            className="mt-2 w-full rounded-3xl border border-slate-800 bg-slate-950 px-4 py-3 text-white outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20"
                            placeholder="$65,000"
                          />
                        </label>
                      </div>

                      <label className="block text-sm text-slate-300">
                        Loan purpose
                        <select
                          required
                          value={purpose}
                          onChange={(e) => setPurpose(e.target.value)}
                          className="mt-2 w-full rounded-3xl border border-slate-800 bg-slate-950 px-4 py-3 text-white outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20"
                        >
                          <option>Debt consolidation</option>
                          <option>Home improvement</option>
                          <option>Medical expenses</option>
                          <option>Auto repair</option>
                          <option>Other</option>
                        </select>
                      </label>

                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <button
                          type="button"
                          disabled={!applicantName || !email || !phone || !income}
                          onClick={() => setApplicationStep(2)}
                          className="w-full rounded-full bg-sky-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:bg-slate-700 sm:w-auto"
                        >
                          Continue
                        </button>
                        <button
                          type="button"
                          onClick={saveProgress}
                          disabled={loading}
                          className="w-full rounded-full border border-slate-700 bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition hover:border-slate-500 disabled:cursor-not-allowed disabled:border-slate-600 sm:w-auto"
                        >
                          {loading ? 'Saving...' : 'Save progress'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setShowApplication(false);
                            setApplicationStep(1);
                            setError('');
                          }}
                          className="w-full rounded-full border border-slate-700 bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition hover:border-slate-500 sm:w-auto"
                        >
                          Cancel
                        </button>
                      </div>
                      {saveMessage ? <p className="text-sm text-emerald-300">{saveMessage}</p> : null}
                    </div>
                  ) : (
                    <form onSubmit={handleSubmitApplication} className="space-y-6">
                      <div className="rounded-3xl border border-slate-800 bg-slate-950/90 p-6">
                        <p className="text-sm uppercase tracking-[0.3em] text-slate-400">Review your details</p>
                        <div className="mt-6 grid gap-4 sm:grid-cols-2">
                          <div className="rounded-3xl bg-slate-900/90 p-5">
                            <p className="text-xs uppercase tracking-[0.28em] text-slate-400">Name</p>
                            <p className="mt-2 text-lg font-semibold text-white">{applicantName}</p>
                          </div>
                          <div className="rounded-3xl bg-slate-900/90 p-5">
                            <p className="text-xs uppercase tracking-[0.28em] text-slate-400">Email</p>
                            <p className="mt-2 text-lg font-semibold text-white">{email}</p>
                          </div>
                          <div className="rounded-3xl bg-slate-900/90 p-5">
                            <p className="text-xs uppercase tracking-[0.28em] text-slate-400">Phone</p>
                            <p className="mt-2 text-lg font-semibold text-white">{phone}</p>
                          </div>
                          <div className="rounded-3xl bg-slate-900/90 p-5">
                            <p className="text-xs uppercase tracking-[0.28em] text-slate-400">Income</p>
                            <p className="mt-2 text-lg font-semibold text-white">{income}</p>
                          </div>
                        </div>
                        <div className="mt-6 grid gap-4 sm:grid-cols-2">
                          <div className="rounded-3xl bg-slate-900/90 p-5">
                            <p className="text-xs uppercase tracking-[0.28em] text-slate-400">Loan purpose</p>
                            <p className="mt-2 text-lg font-semibold text-white">{purpose}</p>
                          </div>
                          <div className="rounded-3xl bg-slate-900/90 p-5">
                            <p className="text-xs uppercase tracking-[0.28em] text-slate-400">Loan amount</p>
                            <p className="mt-2 text-lg font-semibold text-white">{formatCurrency(amount)}</p>
                          </div>
                        </div>
                        <div className="mt-6 rounded-3xl bg-slate-900/90 p-5">
                          <p className="text-xs uppercase tracking-[0.28em] text-slate-400">Estimated monthly payment</p>
                          <p className="mt-2 text-lg font-semibold text-white">{formatCurrency(monthlyPayment)}</p>
                        </div>

                        <div className="mt-6 rounded-3xl border border-slate-800 bg-slate-950/90 p-6">
                          <p className="text-sm uppercase tracking-[0.3em] text-slate-400">Upload required documents</p>
                          <div className="mt-5 grid gap-4 sm:grid-cols-2">
                            <label className="group block rounded-3xl border border-slate-800 bg-slate-900/90 p-4 text-sm text-slate-300 transition hover:border-sky-500/40">
                              <span className="block font-medium text-white">Driver's license</span>
                              <input
                                required
                                type="file"
                                accept="image/*,.pdf"
                                onChange={(e) => handleFileUpload(e, setDriversLicenseName, setDriversLicenseData)}
                                className="mt-4 w-full text-sm text-slate-200 file:mr-4 file:rounded-full file:border-0 file:bg-sky-500 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-slate-950"
                              />
                              {driversLicenseName ? (
                                <p className="mt-3 text-xs text-slate-400">Selected: {driversLicenseName}</p>
                              ) : (
                                <p className="mt-3 text-xs text-slate-500">Upload a photo or PDF of your license.</p>
                              )}
                            </label>
                            <label className="group block rounded-3xl border border-slate-800 bg-slate-900/90 p-4 text-sm text-slate-300 transition hover:border-sky-500/40">
                              <span className="block font-medium text-white">SSN document</span>
                              <input
                                required
                                type="file"
                                accept="image/*,.pdf"
                                onChange={(e) => handleFileUpload(e, setSsnName, setSsnData)}
                                className="mt-4 w-full text-sm text-slate-200 file:mr-4 file:rounded-full file:border-0 file:bg-sky-500 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-slate-950"
                              />
                              {ssnName ? (
                                <p className="mt-3 text-xs text-slate-400">Selected: {ssnName}</p>
                              ) : (
                                <p className="mt-3 text-xs text-slate-500">Upload a valid SSN card or document.</p>
                              )}
                            </label>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <button
                          type="submit"
                          disabled={loading}
                          className="w-full rounded-full bg-sky-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:bg-slate-700 sm:w-auto"
                        >
                          {loading ? 'Submitting...' : 'Submit application'}
                        </button>
                        <button
                          type="button"
                          onClick={saveProgress}
                          disabled={loading}
                          className="w-full rounded-full border border-slate-700 bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition hover:border-slate-500 disabled:cursor-not-allowed disabled:border-slate-600 sm:w-auto"
                        >
                          {loading ? 'Saving...' : 'Save progress'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setApplicationStep(1)}
                          className="w-full rounded-full border border-slate-700 bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition hover:border-slate-500 sm:w-auto"
                        >
                          Back
                        </button>
                      </div>
                      {saveMessage ? <p className="text-sm text-emerald-300">{saveMessage}</p> : null}
                    </form>
                  )}

                  {error ? <p className="text-sm text-rose-400">{error}</p> : null}
                </>
              )}
            </div>
          </div>
        </div>
      ) : null}

      <footer className="border-t border-slate-800 bg-slate-950/90 px-6 py-10 text-slate-400 lg:px-8">
        <div className="mx-auto max-w-7xl text-center">
          <p className="text-sm">© 2023 LENDME NOW. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

export default App;
