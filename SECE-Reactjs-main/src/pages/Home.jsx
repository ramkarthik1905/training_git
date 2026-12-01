import { Link } from "react-router-dom";
import { Globe } from "@/components/ui/globe";

export default function Home() {
  return (
    <div className="grid items-center gap-8 px-6 py-12 md:grid-cols-2">
      {/* Left side: title and text */}
      <div className="text-left">
        <h1>Shop Cart</h1>
        <p className="mb-6 text-lg text-muted-foreground">
          Your one-stop e-commerce store. Find great products from around the
          world, delivered to your door.
        </p>
        <Link
          to="/products"
          className="inline-block rounded-lg bg-primary px-6 py-3 text-primary-foreground"
        >
          Shop Now
        </Link>
      </div>

      {/* Right side: globe (it needs a relative box with a size) */}
      <div className="relative aspect-square w-full">
        <Globe />
      </div>
    </div>
  );
}
