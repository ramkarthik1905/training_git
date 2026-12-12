import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminForm from "../components/admin/AdminForm";
import AdminTable from "../components/admin/AdminTable";
import { clearLoginSession } from "../lib/auth";
import { API_BASE_URL } from "../lib/api";
import "./Admin.css";

function getAuthHeaders() {
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${localStorage.getItem("token")}`,
  };
}

async function extractErrorMessage(response) {
  const text = await response.text();
  if (!text) return `Request failed (${response.status})`;
  try {
    const parsed = JSON.parse(text);
    return parsed.detail || parsed.message || parsed.error || text;
  } catch {
    return text;
  }
}

export default function Admin() {
  const [products, setProducts] = useState([]);
  const [editingProduct, setEditingProduct] = useState(null); // null = adding a new product
  const [message, setMessage] = useState("");
  const [reload, setReload] = useState(0);
  const navigate = useNavigate();

  const handleError = useCallback(async (response) => {
    if (response.status === 401) {
      clearLoginSession();
      navigate("/login");
    } else if (response.status === 403) {
      setMessage("You are not allowed to do this. Admin privileges required.");
    } else {
      setMessage(await extractErrorMessage(response));
    }
  }, [navigate]);

  // GET all products (runs again every time "reload" changes)
  useEffect(
    function () {
      async function fetchProducts() {
        try {
          const response = await fetch(`${API_BASE_URL}/products`, {
            headers: getAuthHeaders(),
          });
          if (!response.ok) return handleError(response);
          setProducts(await response.json());
        } catch {
          setMessage("Cannot reach server at localhost:3003");
        }
      }

      fetchProducts();
    },
    [reload, handleError],
  );

  // ADD (POST). Returns true if it worked.
  async function handleAdd(product) {
    try {
      const response = await fetch(`${API_BASE_URL}/products`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify(product),
      });

      if (response.ok) {
        setMessage(await response.text()); // "product is stored"
        setReload((value) => value + 1);
        return true;
      }
      await handleError(response);
    } catch {
      setMessage("Cannot reach server at localhost:3003");
    }
    return false;
  }

  // UPDATE (PUT). Returns true if it worked.
  async function handleUpdate(product) {
    try {
      const response = await fetch(`${API_BASE_URL}/products/${product.id}`, {
        method: "PUT",
        headers: getAuthHeaders(),
        body: JSON.stringify({
          name: product.name,
          price: product.price,
          image: product.image,
          description: product.description,
        }),
      });

      if (response.ok) {
        setMessage(await response.text()); // "product is updated"
        setEditingProduct(null);
        setReload((value) => value + 1);
        return true;
      }
      await handleError(response);
    } catch {
      setMessage("Cannot reach server at localhost:3003");
    }
    return false;
  }

  // DELETE
  async function handleDelete(id) {
    if (!window.confirm("Delete this product?")) return;

    try {
      const response = await fetch(`${API_BASE_URL}/products/${id}`, {
        method: "DELETE",
        headers: getAuthHeaders(),
      });

      if (response.ok) {
        setMessage(await response.text()); // "deleted"
        if (editingProduct?.id === id) setEditingProduct(null);
        setReload((value) => value + 1);
      } else {
        await handleError(response);
      }
    } catch {
      setMessage("Cannot reach server at localhost:3003");
    }
  }

  return (
    <div className="admin-container">
      <h1>Admin Panel</h1>

      {message && <p className="admin-message">{message}</p>}

      <AdminForm
        key={editingProduct?.id ?? "new"}
        editingProduct={editingProduct}
        onSave={editingProduct ? handleUpdate : handleAdd}
        onCancel={() => setEditingProduct(null)}
      />

      <AdminTable
        products={products}
        onEdit={setEditingProduct}
        onDelete={handleDelete}
      />
    </div>
  );
}
