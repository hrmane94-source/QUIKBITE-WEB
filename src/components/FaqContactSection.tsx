import { useState, type FormEvent } from 'react';
import { CheckCircle2, ChevronDown, Clock, Mail, MapPin, Phone, User } from 'lucide-react';
import { FAQ_ITEMS, SITE_CONFIG } from '../config/siteConfig';
import { validateContactForm, type ContactFormInput } from '../utils/orderLogic';
import { useRevealOnScroll } from '../utils/useRevealOnScroll';

export function FaqContactSection() {
  const [openFaqId, setOpenFaqId] = useState<string>(FAQ_ITEMS[0].id);
  const { ref: revealRef, visible } = useRevealOnScroll<HTMLDivElement>();

  const [formState, setFormState] = useState<ContactFormInput>({
    name: '',
    contactInfo: '',
    topic: 'Campus Order Support',
    message: '',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof ContactFormInput, string>>>({});
  const [submittedRefId, setSubmittedRefId] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const result = validateContactForm(formState);
    if (!result.valid) {
      setErrors(result.errors);
      return;
    }
    setErrors({});
    setSubmittedRefId(`QB-SUP-${String(Math.floor(1000 + Math.random() * 8999))}`);
    setFormState({
      name: '',
      contactInfo: '',
      topic: 'Campus Order Support',
      message: '',
    });
  };

  return (
    <section
      id="contact"
      data-testid="faq-contact-section"
      className="scroll-mt-24 py-16 lg:py-24 px-4 sm:px-6 bg-[#F2EFE9]/60"
    >
      <div
        ref={revealRef}
        className={`mx-auto max-w-[1200px] qb-reveal ${visible ? 'qb-reveal-visible' : ''}`}
      >
        {/* FAQ Accordion */}
        <div id="faq" className="mb-16 lg:mb-20">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#D92B24]">
              Student &amp; Canteen FAQ
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold tracking-[-0.03em] text-[#1A1716] text-balance">
              Answers Before Your Next Break
            </h2>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-3 max-w-3xl">
            {FAQ_ITEMS.map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div
                  key={faq.id}
                  className="rounded-2xl bg-white qb-hairline overflow-hidden transition-shadow hover:qb-shadow-card"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqId(isOpen ? '' : faq.id)}
                    className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left font-display text-base font-bold text-[#1A1716] focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#D92B24]"
                  >
                    <span>{faq.question}</span>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-[#5C5552] transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-[#D92B24]' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 pt-1 text-sm text-[#5C5552] leading-relaxed border-t border-[#1A1716]/6">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Contact Us Split Block */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Structured Campus & Operator Contact Details */}
          <div className="lg:col-span-5 rounded-3xl bg-white p-7 sm:p-8 qb-hairline qb-shadow-card flex flex-col justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#D92B24]">
                Contact Us
              </p>
              <h2 className="mt-2 font-display text-2xl sm:text-3xl font-extrabold tracking-[-0.03em] text-[#1A1716]">
                Reach the QuickBite Campus Desk
              </h2>
              <p className="mt-2.5 text-sm text-[#5C5552] leading-relaxed">
                Questions about an active pickup token, UPI refund status, or onboarding your college canteen? Reach out directly.
              </p>

              <dl className="mt-7 space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <User className="h-4 w-4 mt-0.5 shrink-0 text-[#D92B24]" />
                  <div>
                    <dt className="text-xs font-medium text-[#5C5552]">
                      Platform &amp; Operator
                    </dt>
                    <dd className="font-semibold text-[#1A1716]">
                      {SITE_CONFIG.platformName} · Operated by {SITE_CONFIG.founderOperator}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="h-4 w-4 mt-0.5 shrink-0 text-[#D92B24]" />
                  <div>
                    <dt className="text-xs font-medium text-[#5C5552]">
                      Pilot Canteen &amp; Campus Address
                    </dt>
                    <dd className="text-[#1A1716] leading-relaxed">
                      {SITE_CONFIG.campusAddress}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="h-4 w-4 mt-0.5 shrink-0 text-[#D92B24]" />
                  <div>
                    <dt className="text-xs font-medium text-[#5C5552]">Support Email</dt>
                    <dd>
                      <a
                        href={`mailto:${SITE_CONFIG.supportEmail}`}
                        className="font-mono-num font-semibold text-[#D92B24] hover:underline"
                      >
                        {SITE_CONFIG.supportEmail}
                      </a>
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="h-4 w-4 mt-0.5 shrink-0 text-[#D92B24]" />
                  <div>
                    <dt className="text-xs font-medium text-[#5C5552]">Support Phone</dt>
                    <dd>
                      <a
                        href="tel:+918451950908"
                        className="font-mono-num font-semibold text-[#1A1716] hover:text-[#D92B24]"
                      >
                        {SITE_CONFIG.supportPhone}
                      </a>
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="h-4 w-4 mt-0.5 shrink-0 text-[#D92B24]" />
                  <div>
                    <dt className="text-xs font-medium text-[#5C5552]">Operating Hours</dt>
                    <dd className="text-[#1A1716]">{SITE_CONFIG.operatingHours}</dd>
                  </div>
                </div>
              </dl>
            </div>
          </div>

          {/* Interactive Contact Inquiry Form */}
          <div className="lg:col-span-7 rounded-3xl bg-white p-7 sm:p-8 qb-hairline qb-shadow-card">
            <h3 className="font-display text-xl font-bold text-[#1A1716]">
              Send a Campus Support Inquiry
            </h3>
            <p className="mt-1 text-sm text-[#5C5552]">
              Submit your token reference or feedback and our support team responds within campus operating hours.
            </p>

            {submittedRefId && (
              <div
                data-testid="contact-confirmation"
                role="status"
                className="mt-5 rounded-2xl border border-[#15803D]/25 bg-[#15803D]/8 p-4 text-sm text-[#1A1716]"
              >
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-[#15803D] mt-0.5" />
                  <div>
                    <p className="font-semibold text-[#15803D]">
                      Inquiry received ({submittedRefId})
                    </p>
                    <p className="mt-1 text-xs text-[#5C5552]">
                      We have logged your message for {SITE_CONFIG.pilotCanteenName}. For urgent pickup help, call {SITE_CONFIG.supportPhone}.
                    </p>
                  </div>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-xs font-semibold text-[#1A1716] mb-1.5"
                  >
                    Full Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={formState.name}
                    onChange={(e) =>
                      setFormState((prev) => ({ ...prev, name: e.target.value }))
                    }
                    placeholder="e.g. Rohan Patil"
                    className="w-full rounded-xl border border-[#1A1716]/15 bg-[#FAF9F4] px-3.5 py-2.5 text-sm text-[#1A1716] placeholder:text-[#5C5552]/60 focus:border-[#D92B24] focus:bg-white focus:outline-none"
                  />
                  {errors.name && (
                    <p className="mt-1 text-xs text-[#D92B24]">{errors.name}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-info"
                    className="block text-xs font-semibold text-[#1A1716] mb-1.5"
                  >
                    Email or 10-Digit Mobile
                  </label>
                  <input
                    id="contact-info"
                    type="text"
                    value={formState.contactInfo}
                    onChange={(e) =>
                      setFormState((prev) => ({ ...prev, contactInfo: e.target.value }))
                    }
                    placeholder="e.g. student@adcet.in or 9876543210"
                    className="w-full rounded-xl border border-[#1A1716]/15 bg-[#FAF9F4] px-3.5 py-2.5 text-sm text-[#1A1716] placeholder:text-[#5C5552]/60 focus:border-[#D92B24] focus:bg-white focus:outline-none"
                  />
                  {errors.contactInfo && (
                    <p className="mt-1 text-xs text-[#D92B24]">{errors.contactInfo}</p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-topic"
                  className="block text-xs font-semibold text-[#1A1716] mb-1.5"
                >
                  Topic
                </label>
                <select
                  id="contact-topic"
                  value={formState.topic}
                  onChange={(e) =>
                    setFormState((prev) => ({ ...prev, topic: e.target.value }))
                  }
                  className="w-full rounded-xl border border-[#1A1716]/15 bg-[#FAF9F4] px-3.5 py-2.5 text-sm text-[#1A1716] focus:border-[#D92B24] focus:bg-white focus:outline-none"
                >
                  <option value="Campus Order Support">Campus Order Support</option>
                  <option value="UPI Payment / Refund Status">
                    UPI Payment / Refund Status
                  </option>
                  <option value="Canteen Onboarding Inquiry">
                    Canteen Onboarding Inquiry
                  </option>
                  <option value="Menu & Pricing Feedback">Menu &amp; Pricing Feedback</option>
                </select>
                {errors.topic && (
                  <p className="mt-1 text-xs text-[#D92B24]">{errors.topic}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-xs font-semibold text-[#1A1716] mb-1.5"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  value={formState.message}
                  onChange={(e) =>
                    setFormState((prev) => ({ ...prev, message: e.target.value }))
                  }
                  placeholder="Include your #QB token number if asking about a specific order..."
                  className="w-full rounded-xl border border-[#1A1716]/15 bg-[#FAF9F4] px-3.5 py-2.5 text-sm text-[#1A1716] placeholder:text-[#5C5552]/60 focus:border-[#D92B24] focus:bg-white focus:outline-none"
                />
                {errors.message && (
                  <p className="mt-1 text-xs text-[#D92B24]">{errors.message}</p>
                )}
              </div>

              <button
                type="submit"
                data-testid="contact-submit-btn"
                className="inline-flex min-h-[46px] items-center justify-center rounded-xl bg-[#D92B24] px-6 py-3 text-sm font-semibold text-white transition-all hover:bg-[#A61E1E] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D92B24]"
              >
                Submit Inquiry
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
