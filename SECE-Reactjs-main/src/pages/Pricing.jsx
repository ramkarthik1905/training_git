const plans = [
  {
    name: 'Starter',
    price: '$0',
    period: '/month',
    description: 'Perfect for individuals exploring the basics.',
    features: [
      'Up to 3 projects',
      '1 GB storage',
      'Community support',
      'Basic analytics',
    ],
    cta: 'Get Started',
    highlighted: false,
  },
  {
    name: 'Pro',
    price: '$29',
    period: '/month',
    description: 'For growing teams that need more power.',
    features: [
      'Unlimited projects',
      '100 GB storage',
      'Priority email support',
      'Advanced analytics',
      'Custom domains',
      'Team collaboration',
    ],
    cta: 'Start Free Trial',
    highlighted: true,
  },
  {
    name: 'Enterprise',
    price: 'Custom',
    period: '',
    description: 'Tailored solutions for large organizations.',
    features: [
      'Everything in Pro',
      'Unlimited storage',
      'Dedicated account manager',
      'SSO & advanced security',
      'SLA & uptime guarantees',
      'Custom integrations',
    ],
    cta: 'Contact Sales',
    highlighted: false,
  },
]

const faqs = [
  {
    q: 'Can I change my plan later?',
    a: 'Yes, you can upgrade or downgrade your plan at any time from your account settings. Changes take effect on your next billing cycle.',
  },
  {
    q: 'Do you offer a free trial?',
    a: 'All paid plans come with a 14-day free trial. No credit card required to start.',
  },
  {
    q: 'What payment methods do you accept?',
    a: 'We accept all major credit cards, PayPal, and bank transfers for annual Enterprise plans.',
  },
  {
    q: 'Is there a discount for annual billing?',
    a: 'Yes, choosing annual billing saves you 20% compared to monthly billing.',
  },
]

export default function Pricing() {
  return (
    <div className="pricing-page">
      {/* Hero */}
      <header className="pricing-hero">
        <h1>Simple, Transparent Pricing</h1>
        <p>
          Choose the plan that fits your needs. No hidden fees, cancel anytime.
        </p>
      </header>

      {/* Plans */}
      <section className="pricing-plans">
        {plans.map((plan) => (
          <div
            key={plan.name}
            className={`plan-card ${plan.highlighted ? 'highlighted' : ''}`}
          >
            {plan.highlighted && <span className="badge">Most Popular</span>}
            <h2>{plan.name}</h2>
            <div className="plan-price">
              <span className="amount">{plan.price}</span>
              <span className="period">{plan.period}</span>
            </div>
            <p className="plan-description">{plan.description}</p>
            <ul className="plan-features">
              {plan.features.map((feature) => (
                <li key={feature}>{feature}</li>
              ))}
            </ul>
            <button
              className={`plan-cta ${plan.highlighted ? 'primary' : 'secondary'}`}
            >
              {plan.cta}
            </button>
          </div>
        ))}
      </section>

      {/* FAQ */}
      <section className="pricing-faq">
        <h2>Frequently Asked Questions</h2>
        <div className="faq-list">
          {faqs.map((faq) => (
            <div key={faq.q} className="faq-item">
              <h3>{faq.q}</h3>
              <p>{faq.a}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="pricing-cta">
        <h2>Still have questions?</h2>
        <p>Our team is here to help you find the right plan.</p>
        <button className="plan-cta primary">Contact Us</button>
      </section>
    </div>
  )
}