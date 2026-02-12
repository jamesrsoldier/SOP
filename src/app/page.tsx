import Link from 'next/link';
import {
  Mic,
  FileText,
  Zap,
  Users,
  CheckCircle,
  ArrowRight,
} from 'lucide-react';

const features = [
  {
    icon: Mic,
    title: 'Record or Paste',
    description:
      'Upload audio recordings, paste rough notes, or use our guided wizard to capture processes in any format.',
  },
  {
    icon: Zap,
    title: 'AI-Powered Generation',
    description:
      'Our AI engine transforms your brain dumps into structured, professional SOPs with steps, roles, and quality checks.',
  },
  {
    icon: FileText,
    title: 'Export Anywhere',
    description:
      'Generate polished PDFs, DOCX files, checklists, flowcharts, and training quizzes from every SOP.',
  },
  {
    icon: Users,
    title: 'Team Onboarding',
    description:
      'Create guided onboarding paths that combine multiple SOPs into a structured learning experience.',
  },
];

const plans = [
  {
    name: 'Free',
    price: '$0',
    period: '/month',
    description: 'For individuals getting started',
    features: [
      '3 SOPs per month',
      'Basic AI generation',
      'PDF export',
      '1 team member',
    ],
    cta: 'Get Started',
    highlighted: false,
  },
  {
    name: 'Starter',
    price: '$29',
    period: '/month',
    description: 'For small teams',
    features: [
      '15 SOPs per month',
      'Advanced AI features',
      'All export formats',
      '5 team members',
      'Custom branding',
    ],
    cta: 'Start Free Trial',
    highlighted: false,
  },
  {
    name: 'Growth',
    price: '$79',
    period: '/month',
    description: 'For growing organizations',
    features: [
      '50 SOPs per month',
      'Priority AI processing',
      'All export formats',
      '25 team members',
      'Custom branding',
      'Analytics dashboard',
      'Onboarding paths',
    ],
    cta: 'Start Free Trial',
    highlighted: true,
  },
  {
    name: 'Enterprise',
    price: 'Custom',
    period: '',
    description: 'For large organizations',
    features: [
      'Unlimited SOPs',
      'Dedicated AI pipeline',
      'All export formats',
      'Unlimited team members',
      'White-label branding',
      'Advanced analytics',
      'SSO & SAML',
      'Dedicated support',
    ],
    cta: 'Contact Sales',
    highlighted: false,
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[var(--bg-primary)]">
      {/* Navigation */}
      <nav className="border-b border-[var(--border-primary)] bg-[var(--bg-primary)]">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600">
              <span className="text-base font-bold text-white">S</span>
            </div>
            <span className="text-xl font-bold text-[var(--text-primary)]">
              SOPForge
            </span>
          </div>
          <div className="flex items-center gap-4">
            <Link
              href="/login"
              className="text-sm font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
            >
              Sign In
            </Link>
            <Link
              href="/signup"
              className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-brand-700"
            >
              Get Started Free
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
        <div className="mx-auto max-w-4xl text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-4 py-1.5 text-sm font-medium text-brand-700 dark:border-brand-800 dark:bg-brand-950/50 dark:text-brand-300">
            <Zap className="h-4 w-4" />
            AI-Powered SOP Generation
          </div>
          <h1 className="mb-6 text-4xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-5xl lg:text-6xl">
            Transform Brain Dumps Into{' '}
            <span className="text-brand-600 dark:text-brand-400">
              Professional SOPs
            </span>
          </h1>
          <p className="mx-auto mb-10 max-w-2xl text-lg text-[var(--text-secondary)] sm:text-xl">
            Record a conversation, paste rough notes, or describe your process.
            SOPForge uses AI to generate structured, professional Standard
            Operating Procedures in minutes, not days.
          </p>
          <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link
              href="/signup"
              className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-6 py-3 text-base font-semibold text-white transition-colors hover:bg-brand-700"
            >
              Get Started Free
              <ArrowRight className="h-5 w-5" />
            </Link>
            <a
              href="#features"
              className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-primary)] bg-[var(--bg-primary)] px-6 py-3 text-base font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-secondary)]"
            >
              Learn More
            </a>
          </div>
        </div>
      </section>

      {/* Features */}
      <section
        id="features"
        className="border-t border-[var(--border-primary)] bg-[var(--bg-secondary)] px-4 py-20 sm:px-6 lg:px-8"
      >
        <div className="mx-auto max-w-7xl">
          <div className="mb-12 text-center">
            <h2 className="mb-4 text-3xl font-bold text-[var(--text-primary)] sm:text-4xl">
              Everything you need to create SOPs
            </h2>
            <p className="mx-auto max-w-2xl text-lg text-[var(--text-secondary)]">
              From raw input to polished documentation, SOPForge handles the
              entire process.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  className="rounded-xl border border-[var(--border-primary)] bg-[var(--bg-primary)] p-6 transition-shadow hover:shadow-md"
                >
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 dark:bg-brand-950/50">
                    <Icon className="h-6 w-6 text-brand-600 dark:text-brand-400" />
                  </div>
                  <h3 className="mb-2 text-lg font-semibold text-[var(--text-primary)]">
                    {feature.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Social proof strip */}
      <section className="border-t border-[var(--border-primary)] bg-[var(--bg-primary)] px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-center gap-8 text-center">
          <div>
            <p className="text-3xl font-bold text-brand-600 dark:text-brand-400">
              10,000+
            </p>
            <p className="text-sm text-[var(--text-secondary)]">
              SOPs Generated
            </p>
          </div>
          <div className="hidden h-8 w-px bg-[var(--border-primary)] sm:block" />
          <div>
            <p className="text-3xl font-bold text-brand-600 dark:text-brand-400">
              500+
            </p>
            <p className="text-sm text-[var(--text-secondary)]">
              Organizations
            </p>
          </div>
          <div className="hidden h-8 w-px bg-[var(--border-primary)] sm:block" />
          <div>
            <p className="text-3xl font-bold text-brand-600 dark:text-brand-400">
              95%
            </p>
            <p className="text-sm text-[var(--text-secondary)]">
              Time Saved
            </p>
          </div>
          <div className="hidden h-8 w-px bg-[var(--border-primary)] sm:block" />
          <div>
            <p className="text-3xl font-bold text-brand-600 dark:text-brand-400">
              4.9/5
            </p>
            <p className="text-sm text-[var(--text-secondary)]">
              User Rating
            </p>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section
        id="pricing"
        className="border-t border-[var(--border-primary)] bg-[var(--bg-secondary)] px-4 py-20 sm:px-6 lg:px-8"
      >
        <div className="mx-auto max-w-7xl">
          <div className="mb-12 text-center">
            <h2 className="mb-4 text-3xl font-bold text-[var(--text-primary)] sm:text-4xl">
              Simple, transparent pricing
            </h2>
            <p className="mx-auto max-w-2xl text-lg text-[var(--text-secondary)]">
              Start free and scale as your team grows. No hidden fees.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {plans.map((plan) => (
              <div
                key={plan.name}
                className={`relative flex flex-col rounded-xl border p-6 ${
                  plan.highlighted
                    ? 'border-brand-500 bg-[var(--bg-primary)] shadow-lg ring-1 ring-brand-500'
                    : 'border-[var(--border-primary)] bg-[var(--bg-primary)]'
                }`}
              >
                {plan.highlighted && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-brand-600 px-3 py-0.5 text-xs font-semibold text-white">
                    Most Popular
                  </div>
                )}

                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-[var(--text-primary)]">
                    {plan.name}
                  </h3>
                  <div className="mt-2 flex items-baseline gap-1">
                    <span className="text-3xl font-bold text-[var(--text-primary)]">
                      {plan.price}
                    </span>
                    {plan.period && (
                      <span className="text-sm text-[var(--text-secondary)]">
                        {plan.period}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-[var(--text-secondary)]">
                    {plan.description}
                  </p>
                </div>

                <ul className="mb-6 flex-1 space-y-3">
                  {plan.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-start gap-2 text-sm text-[var(--text-secondary)]"
                    >
                      <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>

                <Link
                  href="/signup"
                  className={`block rounded-lg px-4 py-2.5 text-center text-sm font-medium transition-colors ${
                    plan.highlighted
                      ? 'bg-brand-600 text-white hover:bg-brand-700'
                      : 'border border-[var(--border-primary)] bg-[var(--bg-primary)] text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]'
                  }`}
                >
                  {plan.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="border-t border-[var(--border-primary)] bg-[var(--bg-primary)] px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="mb-4 text-3xl font-bold text-[var(--text-primary)] sm:text-4xl">
            Ready to transform your documentation?
          </h2>
          <p className="mb-8 text-lg text-[var(--text-secondary)]">
            Join thousands of teams using SOPForge to create professional SOPs
            in minutes, not days.
          </p>
          <Link
            href="/signup"
            className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-8 py-3.5 text-base font-semibold text-white transition-colors hover:bg-brand-700"
          >
            Get Started Free
            <ArrowRight className="h-5 w-5" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[var(--border-primary)] bg-[var(--bg-secondary)] px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
            <div className="col-span-2 md:col-span-1">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600">
                  <span className="text-sm font-bold text-white">S</span>
                </div>
                <span className="text-lg font-bold text-[var(--text-primary)]">
                  SOPForge
                </span>
              </div>
              <p className="mt-3 text-sm text-[var(--text-secondary)]">
                AI-powered SOP generation for modern teams.
              </p>
            </div>
            <div>
              <h4 className="mb-3 text-sm font-semibold text-[var(--text-primary)]">
                Product
              </h4>
              <ul className="space-y-2 text-sm text-[var(--text-secondary)]">
                <li>
                  <a href="#features" className="hover:text-[var(--text-primary)]">
                    Features
                  </a>
                </li>
                <li>
                  <a href="#pricing" className="hover:text-[var(--text-primary)]">
                    Pricing
                  </a>
                </li>
                <li>
                  <Link href="/signup" className="hover:text-[var(--text-primary)]">
                    Get Started
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="mb-3 text-sm font-semibold text-[var(--text-primary)]">
                Company
              </h4>
              <ul className="space-y-2 text-sm text-[var(--text-secondary)]">
                <li>
                  <span className="hover:text-[var(--text-primary)]">About</span>
                </li>
                <li>
                  <span className="hover:text-[var(--text-primary)]">Blog</span>
                </li>
                <li>
                  <span className="hover:text-[var(--text-primary)]">Contact</span>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="mb-3 text-sm font-semibold text-[var(--text-primary)]">
                Legal
              </h4>
              <ul className="space-y-2 text-sm text-[var(--text-secondary)]">
                <li>
                  <span className="hover:text-[var(--text-primary)]">Privacy</span>
                </li>
                <li>
                  <span className="hover:text-[var(--text-primary)]">Terms</span>
                </li>
                <li>
                  <span className="hover:text-[var(--text-primary)]">Security</span>
                </li>
              </ul>
            </div>
          </div>
          <div className="mt-8 border-t border-[var(--border-primary)] pt-8">
            <p className="text-center text-sm text-[var(--text-tertiary)]">
              &copy; {new Date().getFullYear()} SOPForge. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
