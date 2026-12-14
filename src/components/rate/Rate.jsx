import React, { useState } from "react";
import "../rate/Rate.css";

const plans = [
  {
    name: "Starter",
    description: "For individuals and small gatherings",
    monthly: 0,
    yearly: 0,
    features: ["1 active event", "Up to 50 guests", "Event dashboard", "Email support"],
  },
  {
    name: "Professional",
    description: "For teams planning growing events",
    monthly: 14,
    yearly: 11,
    popular: true,
    features: ["Unlimited events", "Up to 500 guests", "Custom branding", "Guest analytics", "Priority support"],
  },
  {
    name: "Business",
    description: "For organizations and large teams",
    monthly: 29,
    yearly: 23,
    features: ["Everything in Professional", "Unlimited guests", "Team collaboration", "Advanced reports", "Dedicated support"],
  },
];

const CheckIcon = () => (
  <svg viewBox="0 0 20 20" aria-hidden="true">
    <path d="M16.7 5.3a1 1 0 010 1.4l-8 8a1 1 0 01-1.4 0l-4-4a1 1 0 011.4-1.4l3.3 3.3 7.3-7.3a1 1 0 011.4 0z" />
  </svg>
);

const Rate = () => {
  const [billing, setBilling] = useState("yearly");

  return (
    <main className="pricing-page">
      <section className="pricing-hero">
        <span className="pricing-eyebrow">Simple, transparent pricing</span>
        <h1>Choose a plan that fits your event</h1>
        <p>Start free, then upgrade whenever you need more tools and capacity.</p>

        <div className="billing-toggle" role="group" aria-label="Billing period">
          <button
            type="button"
            className={billing === "monthly" ? "active" : ""}
            onClick={() => setBilling("monthly")}
          >
            Monthly
          </button>
          <button
            type="button"
            className={billing === "yearly" ? "active" : ""}
            onClick={() => setBilling("yearly")}
          >
            Yearly <span>Save 20%</span>
          </button>
        </div>

        <div className="pricing-grid">
          {plans.map((plan) => {
            const price = billing === "yearly" ? plan.yearly : plan.monthly;
            return (
              <article className={`pricing-card${plan.popular ? " featured" : ""}`} key={plan.name}>
                {plan.popular && <div className="popular-badge">Most popular</div>}
                <div className="plan-heading">
                  <h2>{plan.name}</h2>
                  <p>{plan.description}</p>
                </div>
                <div className="plan-price">
                  <span className="currency">$</span>
                  <strong>{price}</strong>
                  <span className="period">/month</span>
                </div>
                <p className="billing-note">
                  {price === 0 ? "Free forever" : billing === "yearly" ? "Billed annually" : "Billed monthly"}
                </p>
                <button type="button" className="plan-action">
                  {plan.name === "Starter" ? "Get started free" : "Choose " + plan.name}
                </button>
                <div className="plan-divider" />
                <h3>What's included</h3>
                <ul className="plan-features">
                  {plan.features.map((feature) => (
                    <li key={feature}><CheckIcon /><span>{feature}</span></li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>
      </section>

      <section className="pricing-contact">
        <div>
          <span>Need a custom setup?</span>
          <h2>Let’s plan something remarkable</h2>
          <p>Talk to our event specialists and build a plan around your goals.</p>
        </div>
        <button type="button">Contact sales</button>
      </section>
    </main>
  );
};

export default Rate;
