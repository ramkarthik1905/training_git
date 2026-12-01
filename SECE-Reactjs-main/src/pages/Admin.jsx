import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminForm from "../components/admin/AdminForm";
import AdminTable from "../components/admin/AdminTable";
import { clearLoginSession } from "../lib/auth";
import { API_BASE_URL } from "../lib/api";
import "./Admin.css";

export default function Admin() {
  const [products, setProducts] = useState([]);
  const [editingProduct, setEditingProduct] = useState(null); // null = adding a new product
  const [message, setMessage] = useState("");
  const [reload, setReload] = useState(0);
  const navigate = useNavigate();

  // Every product request needs the login token
  const headers = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${localStorage.getItem("token")}`,
  };

  // Show the right message when a request fails
  async function handleError(response) {
    if (response.status === 401) {
      clearLoginSession(); // token missing or expired
      navigate("/login");
    } else if (response.status === 403) {
      setMessage("You are not allowed to do this");
    } else {
      setMessage(await response.text()); // e.g. "product with id 1 already exists"
    }
  }

  // GET all products (runs again every time "reload" changes)
  useEffect(
    function () {
      async function fetchProducts() {
        try {
          const response = await fetch(`${API_BASE_URL}/products`, { headers });
          if (!response.ok) return handleError(response);
          setProducts(await response.json());
        } catch {
          setMessage("Cannot reach server at localhost:3003");
        }
      }

      fetchProducts();
    },
    [reload],
  );

  // ADD (POST). Returns true if it worked.
  async function handleAdd(product) {
    try {
      const response = await fetch(`${API_BASE_URL}/products`, {
        method: "POST",
        headers,
        body: JSON.stringify(product),
      });

      if (response.ok) {
        setMessage(await response.text()); // "product is stored"
        setReload(reload + 1);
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
        headers,
        body: JSON.stringify({ name: product.name, price: product.price, image: product.image }),
      });

      if (response.ok) {
        setMessage(await response.text()); // "product is updated"
        setEditingProduct(null);
        setReload(reload + 1);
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
        headers,
      });

      if (response.ok) {
        setMessage(await response.text()); // "deleted"
        setReload(reload + 1);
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
