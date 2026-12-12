
import {
  ShoppingCart,
  Target,
  Eye,
  Heart,
  Bot,
  ShieldCheck,
  Truck,
  Sparkles,
  Users,
  Globe,
  Headphones,
} from "lucide-react";
import { Link } from "react-router-dom";

export default function About() {
  const values = [
    {
      icon: ShieldCheck,
      title: "Trust & Security",
      description:
        "We prioritize customer privacy, secure transactions, and a reliable shopping experience.",
    },
    {
      icon: Heart,
      title: "Customer First",
      description:
        "Our goal is to make every shopping experience simple, convenient, and enjoyable.",
    },
    {
      icon: Sparkles,
      title: "Innovation",
      description:
        "We use AI technology to improve product discovery and provide intelligent assistance.",
    },
    {
      icon: Globe,
      title: "Accessibility",
      description:
        "We make online shopping accessible by bringing products and services together in one place.",
    },
  ];

  return (
    <div className="space-y-20 pb-16">

      {/* Hero Section */}
      <section className="bg-muted/40 px-6 py-20 text-center">
        <div className="mx-auto max-w-3xl space-y-5">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
            <ShoppingCart className="h-9 w-9 text-primary" />
          </div>

          <h1 className="text-4xl font-bold tracking-tight md:text-5xl">
            About <span className="text-primary">Shop Cart</span>
          </h1>

          <p className="text-lg text-muted-foreground">
            More than just an online store. We are building a smarter,
            simpler, and more personalized shopping experience powered
            by technology and artificial intelligence.
          </p>

          <Link
            to="/products"
            className="inline-block rounded-lg bg-primary px-7 py-3 text-primary-foreground"
          >
            Explore Our Products
          </Link>
        </div>
      </section>

      {/* Who We Are */}
      <section className="mx-auto grid max-w-6xl items-center gap-12 px-6 md:grid-cols-2">
        <div className="space-y-5">
          <p className="font-semibold text-primary">
            WHO WE ARE
          </p>

          <h2 className="text-3xl font-bold">
            Making Online Shopping Smarter
          </h2>

          <p className="leading-7 text-muted-foreground">
            Shop Cart is a modern e-commerce platform designed to
            simplify the way people discover and purchase products.
            We bring a wide range of products together in one convenient
            destination.
          </p>

          <p className="leading-7 text-muted-foreground">
            Our platform combines an easy-to-use shopping experience
            with an AI-powered chatbot that helps customers discover
            products, compare specifications, understand features,
            and make informed purchasing decisions.
          </p>

          <p className="leading-7 text-muted-foreground">
            Whether you know exactly what you want or need help
            finding the right product, Shop Cart is here to assist you.
          </p>
        </div>

        <div className="flex min-h-72 items-center justify-center rounded-2xl border bg-primary/5 p-10">
          <div className="text-center">
            <Bot className="mx-auto mb-5 h-24 w-24 text-primary" />
            <h3 className="text-2xl font-bold">
              Shopping Meets AI
            </h3>
            <p className="mt-3 text-muted-foreground">
              Intelligent recommendations. Personalized discovery.
              Better shopping decisions.
            </p>
          </div>
        </div>
      </section>

      {/* Mission and Vision */}
      <section className="bg-muted/40 px-6 py-16">
        <div className="mx-auto grid max-w-6xl gap-8 md:grid-cols-2">

          <div className="rounded-2xl border bg-card p-8">
            <Target className="mb-5 h-10 w-10 text-primary" />
            <h2 className="mb-4 text-2xl font-bold">
              Our Mission
            </h2>
            <p className="leading-7 text-muted-foreground">
              To provide a convenient, secure, and intelligent
              e-commerce platform where customers can discover
              products, receive personalized recommendations,
              and make confident purchasing decisions.
            </p>
          </div>

          <div className="rounded-2xl border bg-card p-8">
            <Eye className="mb-5 h-10 w-10 text-primary" />
            <h2 className="mb-4 text-2xl font-bold">
              Our Vision
            </h2>
            <p className="leading-7 text-muted-foreground">
              To transform traditional online shopping into an
              intelligent and personalized experience by combining
              modern technology, artificial intelligence, and
              customer-focused services.
            </p>
          </div>

        </div>
      </section>

      {/* AI Technology */}
      <section className="mx-auto max-w-6xl px-6">
        <div className="mb-10 text-center">
          <Bot className="mx-auto mb-4 h-12 w-12 text-primary" />
          <h2 className="text-3xl font-bold">
            The Power of AI in Shop Cart
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-muted-foreground">
            Our intelligent shopping assistant makes product discovery
            easier through natural conversations.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-3">
          <div className="rounded-xl border p-6 text-center">
            <Sparkles className="mx-auto mb-4 h-9 w-9 text-primary" />
            <h3 className="font-semibold">Smart Recommendations</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Discover products based on your needs and budget.
            </p>
          </div>

          <div className="rounded-xl border p-6 text-center">
            <ShoppingCart className="mx-auto mb-4 h-9 w-9 text-primary" />
            <h3 className="font-semibold">Product Comparison</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Compare product features, specifications, and prices.
            </p>
          </div>

          <div className="rounded-xl border p-6 text-center">
            <Headphones className="mx-auto mb-4 h-9 w-9 text-primary" />
            <h3 className="font-semibold">Instant Assistance</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Ask questions and get help throughout your shopping journey.
            </p>
          </div>
        </div>

        <div className="mt-8 text-center">
          <Link
            to="/chatbot"
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-7 py-3 text-primary-foreground"
          >
            <Bot className="h-5 w-5" />
            Try Our AI Assistant
          </Link>
        </div>
      </section>

      {/* Core Values */}
      <section className="bg-muted/40 px-6 py-16">
        <div className="mx-auto max-w-6xl">
          <div className="mb-10 text-center">
            <h2 className="text-3xl font-bold">
              Our Core Values
            </h2>
            <p className="mt-3 text-muted-foreground">
              The principles that guide everything we do.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((value, index) => {
              const Icon = value.icon;

              return (
                <div
                  key={index}
                  className="rounded-xl border bg-card p-6 transition hover:-translate-y-1 hover:shadow-lg"
                >
                  <Icon className="mb-4 h-9 w-9 text-primary" />
                  <h3 className="mb-2 font-semibold">
                    {value.title}
                  </h3>
                  <p className="text-sm leading-6 text-muted-foreground">
                    {value.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Customer Experience */}
      <section className="mx-auto max-w-5xl px-6 text-center">
        <Users className="mx-auto mb-5 h-12 w-12 text-primary" />

        <h2 className="text-3xl font-bold">
          Your Shopping Journey Matters
        </h2>

        <p className="mx-auto mt-4 max-w-2xl leading-7 text-muted-foreground">
          At Shop Cart, we believe shopping should be simple,
          transparent, and enjoyable. We continuously aim to
          improve our platform and deliver a better experience
          through technology and customer-focused innovation.
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link
            to="/products"
            className="rounded-lg bg-primary px-7 py-3 text-primary-foreground"
          >
            Start Shopping
          </Link>

          <Link
            to="/chatbot"
            className="rounded-lg border px-7 py-3"
          >
            Talk to Our AI
          </Link>
        </div>
      </section>

    </div>
  );
}
