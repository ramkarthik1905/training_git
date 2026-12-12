import { useEffect, useState } from "react";
import ProductCard from "../components/ProductCard";
import { OrbitProgress } from "react-loading-indicators";
import "./Products.css";
import { Link, useNavigate } from "react-router-dom";
import { clearLoginSession } from "../lib/auth";
import { API_BASE_URL } from "../lib/api";
import { Meteors } from "@/components/ui/meteors";

export default function Products() {
  const [products, setProducts] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchMessage, setSearchMessage] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(function () {
    async function fetchProducts() {
      try {
        const response = await fetch(`${API_BASE_URL}/products`, {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        });

        if (response.status === 401) {
          clearLoginSession(); // not logged in or token expired
          return navigate("/login");
        }

        const data = await response.json();
        setAllProducts(data);
        setProducts(data);
      } catch (e) {
        console.error(e);
      } finally {
        setIsLoading(false);
      }
    }

    fetchProducts();
  }, [navigate]);

  function parseLocalSearch(query) {
    const normalized = query.toLowerCase();
    const underMatch = normalized.match(/(?:under|below|less than)\s*(?:₹|rs\.?|inr)?\s*([\d,]+)/);
    const aboveMatch = normalized.match(/(?:above|over|more than)\s*(?:₹|rs\.?|inr)?\s*([\d,]+)/);
    const maxPrice = underMatch ? Number(underMatch[1].replace(/,/g, "")) : null;
    const minPrice = aboveMatch ? Number(aboveMatch[1].replace(/,/g, "")) : null;
    const knownTerms = ["phone", "phones", "mobile", "laptop", "headphone", "camera", "watch", "shoe", "shirt"];
    const term = knownTerms.find((item) => normalized.includes(item));

    return allProducts.filter((product) => {
      const searchable = `${product.name || product.title || ""} ${product.description || ""}`.toLowerCase();
      const withinMax = maxPrice === null || Number(product.price) <= maxPrice;
      const withinMin = minPrice === null || Number(product.price) >= minPrice;
      const matchesTerm = !term || searchable.includes(term.replace(/s$/, ""));
      return withinMax && withinMin && matchesTerm;
    });
  }

  async function handleSmartSearch(event) {
    event.preventDefault();
    const query = searchQuery.trim();
    if (!query) {
      setProducts(allProducts);
      setSearchMessage("");
      return;
    }

    setIsSearching(true);
    setSearchMessage("");
    try {
      const response = await fetch(`${API_BASE_URL}/ai/search`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({ query }),
      });

      if (response.ok) {
        const data = await response.json();
        if (Array.isArray(data.products)) {
          setProducts(data.products);
          setSearchMessage(data.message || `AI found ${data.products.length} matching product${data.products.length === 1 ? "" : "s"}.`);
          return;
        }
      }

      const matches = parseLocalSearch(query);
      setProducts(matches);
      setSearchMessage(`Found ${matches.length} matching product${matches.length === 1 ? "" : "s"}.`);
    } catch {
      const matches = parseLocalSearch(query);
      setProducts(matches);
      setSearchMessage(`Found ${matches.length} matching product${matches.length === 1 ? "" : "s"}.`);
    } finally {
      setIsSearching(false);
    }
  }

  function clearSearch() {
    setSearchQuery("");
    setSearchMessage("");
    setProducts(allProducts);
  }

  return (
    <div className="relative min-h-[calc(100vh-80px)] w-full overflow-x-hidden">
      <Meteors />

      <div className="products-container">
        <h1>Our Products</h1>

        <form className="smart-search" onSubmit={handleSmartSearch}>
          <input
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Try “phones under 20000”"
            aria-label="Smart product search"
          />
          <button type="submit" disabled={isSearching}>
            {isSearching ? "Searching..." : "Smart Search"}
          </button>
          {searchQuery && (
            <button type="button" onClick={clearSearch}>Clear</button>
          )}
        </form>
        {searchMessage && <p className="search-message">{searchMessage}</p>}

        {isLoading ? (
          <OrbitProgress color="#32cd32" size="medium" />
        ) : products.length > 0 ? (
          <div className="products-grid">
            {products.map(function (product) {
              return (
                <Link key={product.id} to={`/product/${product.id}`}>
                  <ProductCard product={product} />
                </Link>
              );
            })}
          </div>
        ) : (
          <p className="search-message">No matching products found.</p>
        )}
      </div>
    </div>
  );
}
