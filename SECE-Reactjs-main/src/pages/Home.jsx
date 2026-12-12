
import { Link } from "react-router-dom";
import { Globe } from "@/components/ui/globe";
import {
  Bot,
  MessageCircle,
  ShoppingBag,
  Package,
  Truck,
  ShieldCheck,
  Sparkles,
  Headphones,
  Search,
  ArrowRight,
} from "lucide-react";

export default function Home() {
  const suggestions = [
    "Suggest the best products for me",
    "Find products under ₹1000",
    "Compare two products",
    "Track my recent order",
  ];

  const features = [
    {
      icon: Bot,
      title: "AI Shopping Assistant",
      description:
        "Get personalized product recommendations and instant answers through our intelligent chatbot.",
    },
    {
      icon: Search,
      title: "Smart Product Search",
      description:
        "Find products quickly using natural language queries and intelligent search.",
    },
    {
      icon: Package,
      title: "Product Comparison",
      description:
        "Compare prices, features, specifications, and reviews before making a purchase.",
    },
    {
      icon: Truck,
      title: "Order Assistance",
      description:
        "Get help with orders, delivery information, returns, and tracking.",
    },
  ];

  return (
    <div className="space-y-20">

      {/* Hero Section */}
      <section className="grid items-center gap-8 px-6 py-16 md:grid-cols-2">
        <div className="text-left space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-sm">
            <Sparkles className="h-4 w-4" />
            AI Powered Shopping Experience
          </div>

          <h1 className="text-5xl font-bold tracking-tight">
            Shop Smarter with
            <span className="text-primary"> Shop Cart</span>
          </h1>

          <p className="text-lg text-muted-foreground">
            Discover amazing products from around the world.
            Get personalized recommendations, compare products,
            and enjoy a smarter shopping experience with our
            AI-powered shopping assistant.
          </p>

          <div className="flex flex-wrap gap-4">
            <Link
              to="/products"
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-primary-foreground"
            >
              Shop Now <ArrowRight className="h-4 w-4" />
            </Link>

            <Link
              to="/chatbot"
              className="inline-flex items-center gap-2 rounded-lg border px-6 py-3"
            >
              <MessageCircle className="h-4 w-4" />
              Chat with AI
            </Link>
          </div>
        </div>

        <div className="relative aspect-square w-full">
          <Globe />
        </div>
      </section>

      {/* AI Chatbot Section */}
      <section className="mx-6 rounded-2xl border bg-card p-8 md:p-12">
        <div className="mx-auto max-w-3xl text-center space-y-4">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
            <Bot className="h-9 w-9 text-primary" />
          </div>

          <h2 className="text-3xl font-bold">
            Meet Your AI Shopping Assistant
          </h2>

          <p className="text-muted-foreground">
            Not sure what to buy? Our intelligent chatbot is here
            to help you discover products, answer questions,
            compare prices, and make better shopping decisions.
          </p>

          <div className="grid gap-3 pt-6 sm:grid-cols-2">
            {suggestions.map((question, index) => (
              <Link
                key={index}
                to="/chatbot"
                className="rounded-xl border p-4 text-left transition hover:border-primary hover:bg-primary/5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span>{question}</span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-primary" />
                </div>
              </Link>
            ))}
          </div>

          <Link
            to="/chatbot"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-primary px-8 py-3 text-primary-foreground"
          >
            <MessageCircle className="h-5 w-5" />
            Start a Conversation
          </Link>
        </div>
      </section>

      {/* Features Section */}
      <section className="px-6">
        <div className="mb-10 text-center">
          <h2 className="text-3xl font-bold">
            Everything You Need for Smarter Shopping
          </h2>
          <p className="mt-3 text-muted-foreground">
            Explore the features that make Shop Cart different.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature, index) => {
            const Icon = feature.icon;

            return (
              <div
                key={index}
                className="rounded-xl border bg-card p-6 transition hover:-translate-y-1 hover:shadow-lg"
              >
                <Icon className="mb-4 h-9 w-9 text-primary" />
                <h3 className="mb-2 text-lg font-semibold">
                  {feature.title}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Why Shop Cart */}
      <section className="bg-muted/40 px-6 py-14">
        <div className="mx-auto max-w-5xl">
          <h2 className="mb-10 text-center text-3xl font-bold">
            Why Choose Shop Cart?
          </h2>

          <div className="grid gap-8 text-center sm:grid-cols-3">
            <div>
              <ShoppingBag className="mx-auto mb-3 h-9 w-9 text-primary" />
              <h3 className="font-semibold">Wide Product Collection</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Explore products across multiple categories.
              </p>
            </div>

            <div>
              <ShieldCheck className="mx-auto mb-3 h-9 w-9 text-primary" />
              <h3 className="font-semibold">Secure Shopping</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Enjoy a reliable and secure shopping experience.
              </p>
            </div>

            <div>
              <Headphones className="mx-auto mb-3 h-9 w-9 text-primary" />
              <h3 className="font-semibold">24/7 AI Assistance</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Get shopping assistance whenever you need it.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="px-6 pb-16 text-center">
        <h2 className="text-3xl font-bold">
          Ready to Experience Smarter Shopping?
        </h2>
        <p className="mt-3 text-muted-foreground">
          Let AI help you find exactly what you are looking for.
        </p>

        <Link
          to="/chatbot"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-primary px-8 py-3 text-primary-foreground"
        >
          <Bot className="h-5 w-5" />
          Ask Our AI Assistant
        </Link>
      </section>

    </div>
  );
}
