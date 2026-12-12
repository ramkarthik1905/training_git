
import {
  ShieldCheck,
  CreditCard,
  Truck,
  RefreshCcw,
  UserRound,
  Bot,
  ShoppingBag,
  AlertCircle,
  Lock,
  HelpCircle,
  FileText,
  Headphones,
} from "lucide-react";
import { Link } from "react-router-dom";

export default function Important() {
  const information = [
    {
      icon: ShoppingBag,
      title: "Shopping Guidelines",
      description:
        "Browse products, review product descriptions, check prices, and verify specifications before placing an order.",
    },
    {
      icon: CreditCard,
      title: "Payment Information",
      description:
        "Review the available payment methods and confirm your order details before completing a transaction.",
    },
    {
      icon: Truck,
      title: "Delivery Information",
      description:
        "Check your delivery address and order details carefully to help ensure successful delivery.",
    },
    {
      icon: RefreshCcw,
      title: "Returns & Refunds",
      description:
        "Review the applicable return and refund policies before requesting a return or cancellation.",
    },
    {
      icon: UserRound,
      title: "Account Management",
      description:
        "Keep your account information updated and use a strong password to protect your account.",
    },
    {
      icon: Bot,
      title: "AI Chatbot Assistance",
      description:
        "Use our AI shopping assistant to discover products, compare features, and get answers to shopping questions.",
    },
  ];

  const faqs = [
    {
      question: "How can I purchase a product?",
      answer:
        "Navigate to the Products page, select your desired product, review its details, and follow the checkout process.",
    },
    {
      question: "How can I find products within my budget?",
      answer:
        "Use product filters or ask the AI chatbot to recommend products within your preferred budget.",
    },
    {
      question: "Can I compare different products?",
      answer:
        "Yes. You can use the AI shopping assistant to compare product prices, features, and specifications.",
    },
    {
      question: "How can I contact customer support?",
      answer:
        "Visit the chatbot page to get assistance with common shopping questions.",
    },
    {
      question: "How do I protect my account?",
      answer:
        "Use a strong, unique password and never share your login credentials or verification codes.",
    },
  ];

  return (
    <div className="space-y-16 pb-16">

      {/* Hero Section */}
      <section className="bg-muted/40 px-6 py-16 text-center">
        <div className="mx-auto max-w-3xl space-y-5">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
            <AlertCircle className="h-9 w-9 text-primary" />
          </div>

          <h1 className="text-4xl font-bold md:text-5xl">
            Important <span className="text-primary">Information</span>
          </h1>

          <p className="text-lg text-muted-foreground">
            Everything you need to know about using Shop Cart.
            Explore our shopping guidelines, account security,
            delivery information, and customer support services.
          </p>
        </div>
      </section>

      {/* Important Notice */}
      <section className="mx-auto max-w-6xl px-6">
        <div className="flex gap-4 rounded-xl border border-primary/30 bg-primary/5 p-6">
          <ShieldCheck className="h-8 w-8 shrink-0 text-primary" />

          <div>
            <h2 className="text-lg font-bold">
              Important Customer Notice
            </h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Always review product descriptions, prices, delivery
              details, and applicable policies before confirming
              your purchase. Make sure your account information
              is accurate and secure.
            </p>
          </div>
        </div>
      </section>

      {/* Information Cards */}
      <section className="mx-auto max-w-6xl px-6">
        <div className="mb-10 text-center">
          <h2 className="text-3xl font-bold">
            Essential Shopping Information
          </h2>
          <p className="mt-3 text-muted-foreground">
            Important guidelines for a smooth shopping experience.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {information.map((item, index) => {
            const Icon = item.icon;

            return (
              <div
                key={index}
                className="rounded-xl border bg-card p-6 transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                  <Icon className="h-6 w-6 text-primary" />
                </div>

                <h3 className="mb-2 text-lg font-semibold">
                  {item.title}
                </h3>

                <p className="text-sm leading-6 text-muted-foreground">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Security Section */}
      <section className="bg-muted/40 px-6 py-14">
        <div className="mx-auto max-w-5xl">
          <div className="mb-8 text-center">
            <Lock className="mx-auto mb-4 h-11 w-11 text-primary" />

            <h2 className="text-3xl font-bold">
              Your Security Matters
            </h2>

            <p className="mt-3 text-muted-foreground">
              Follow these essential security practices.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            {[
              "Never share your password with anyone.",
              "Use a strong and unique account password.",
              "Always verify product and payment details.",
              "Avoid suspicious links and unknown websites.",
              "Log out when using shared devices.",
              "Keep your personal information updated.",
            ].map((tip, index) => (
              <div
                key={index}
                className="flex items-center gap-3 rounded-lg border bg-card p-4"
              >
                <ShieldCheck className="h-5 w-5 shrink-0 text-primary" />
                <span className="text-sm">{tip}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="mx-auto max-w-4xl px-6">
        <div className="mb-8 text-center">
          <HelpCircle className="mx-auto mb-4 h-10 w-10 text-primary" />

          <h2 className="text-3xl font-bold">
            Frequently Asked Questions
          </h2>

          <p className="mt-3 text-muted-foreground">
            Find answers to common questions about Shop Cart.
          </p>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <details
              key={index}
              className="group rounded-xl border bg-card p-5"
            >
              <summary className="cursor-pointer font-semibold">
                {faq.question}
              </summary>

              <p className="mt-3 text-sm leading-6 text-muted-foreground">
                {faq.answer}
              </p>
            </details>
          ))}
        </div>
      </section>

      {/* Support Section */}
      <section className="mx-6 rounded-2xl bg-primary px-6 py-12 text-center text-primary-foreground">
        <Headphones className="mx-auto mb-4 h-12 w-12" />

        <h2 className="text-3xl font-bold">
          Need More Assistance?
        </h2>

        <p className="mx-auto mt-3 max-w-xl opacity-90">
          Our AI shopping assistant can help you find products,
          understand product features, and answer common shopping questions.
        </p>

        <Link
          to="/chatbot"
          className="mt-7 inline-flex items-center gap-2 rounded-lg bg-background px-7 py-3 font-semibold text-foreground"
        >
          <Bot className="h-5 w-5" />
          Chat with AI Assistant
        </Link>
      </section>

    </div>
  );
}
