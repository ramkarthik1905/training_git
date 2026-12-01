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
        setProducts(data);
      } catch (e) {
        console.error(e);
      }
    }

    fetchProducts();
  }, []);

  return (
    <div className="relative h-[500px] w-full overflow-hidden">
      <Meteors />

      <div className="products-container">
        <h1>Our Products</h1>

        {products.length > 0 ? (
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
          <OrbitProgress color="#32cd32" size="medium" />
        )}
      </div>
    </div>
  );
}
