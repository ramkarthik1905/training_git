
import "./ProductCard.css";

export default function ProductCard({ product }) {
  return (
    <div className="product-card">
      <div className="product-image">
        <img src={product.image} alt={product.name || product.title} />
      </div>

      <div className="product-details">
        <h3>{product.name || product.title}</h3>

        <p className="product-description">
          {product.description || "No description available."}
        </p>

        <div className="product-footer">
          <span className="product-price">
            ₹{product.price}
          </span>

          <span className="add-btn">
            View Product
          </span>
        </div>
      </div>
    </div>
  );
}
