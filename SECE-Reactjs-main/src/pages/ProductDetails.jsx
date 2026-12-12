import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { clearLoginSession } from "../lib/auth";
import { API_BASE_URL } from "../lib/api";

export default function ProductDetails() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const navigate = useNavigate();

  useEffect(
    function () {
      async function fetchProduct() {
        try {
          const response = await fetch(`${API_BASE_URL}/products/${id}`, {
            headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
          });

          if (response.status === 401) {
            clearLoginSession();
            return navigate("/login");
          }

          if (response.status === 404) {
            setProduct(undefined);
            return;
          }

          setProduct(await response.json());
        } catch (e) {
          console.error(e);
        }
      }

      fetchProduct();
    },
    [id, navigate],
  );

  if (product === null) return <p className="p-6">Loading...</p>;
  if (product === undefined) {
    return (
      <div className="p-6">
        <p>Product not found</p>
        <Link to="/products" className="text-blue-600 underline">Back to Products</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl p-6 text-left">
      <Link to="/products" className="mb-4 inline-block text-sm font-medium text-blue-600 hover:underline">
        ← Back to Products
      </Link>
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <img src={product.image} alt={product.name} className="h-72 w-full object-cover" />
        <div className="p-6">
          <h2 className="text-2xl font-bold text-slate-900">{product.name}</h2>
          <p className="mt-2 text-xl font-semibold text-emerald-700">₹{product.price}</p>
          <p className="mt-4 text-slate-600">{product.description || "No description available."}</p>
        </div>
      </div>
    </div>
  );
}
