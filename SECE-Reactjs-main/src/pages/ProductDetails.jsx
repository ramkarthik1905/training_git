import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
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
          // The backend has no "get one product" endpoint, so get all and find this id
          const response = await fetch(`${API_BASE_URL}/products`, {
            headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
          });

          if (response.status === 401) {
            clearLoginSession();
            return navigate("/login");
          }

          const data = await response.json();
          setProduct(data.find((p) => p.id === Number(id)));
        } catch (e) {
          console.error(e);
        }
      }

      fetchProduct();
    },
    [id],
  );

  if (product === null) return <p>Loading...</p>;
  if (product === undefined) return <p>Product not found</p>;

  return (
    <div>
      <img src={product.image} alt={product.name} />
      <h2>{product.name}</h2>
      <p>₹{product.price}</p>
    </div>
  );
}
