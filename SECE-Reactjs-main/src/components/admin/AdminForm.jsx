import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { API_BASE_URL } from "../../lib/api";

// Validation rules
const schema = z.object({
  id: z.preprocess(
    (value) => (value === "" || value == null ? undefined : value),
    z.coerce.number().int("Id must be a whole number").positive("Id must be greater than 0").optional(),
  ),
  name: z.string().trim().min(1, "Name is required"),
  price: z.coerce.number().positive("Price must be greater than 0"),
  image: z.string().url("Enter a valid image URL"),
  description: z.string().trim().min(1, "Description is required").max(500, "Description must be 500 characters or fewer"),
});

const emptyForm = { id: "", name: "", price: "", image: "", description: "" };

export default function AdminForm({ editingProduct, onSave, onCancel }) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationError, setGenerationError] = useState("");
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema), defaultValues: emptyForm });

  async function generateDescription() {
    const name = getValues("name")?.trim();
    if (!name) {
      setGenerationError("Enter a product name before generating a description.");
      return;
    }

    const price = getValues("price");
    setGenerationError("");
    setIsGenerating(true);
    try {
      const response = await fetch(`${API_BASE_URL}/ai/generate-description`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({ name, price: price || null }),
      });

      const contentType = response.headers.get("content-type") || "";
      const responseBody = contentType.includes("application/json")
        ? await response.json()
        : await response.text();

      if (!response.ok) {
        const reason = typeof responseBody === "string"
          ? responseBody
          : responseBody.detail || responseBody.message || responseBody.error;
        throw new Error(reason || "The AI service could not generate a description.");
      }

      const description = typeof responseBody === "string"
        ? responseBody
        : responseBody.description || responseBody.text || responseBody.generatedText;
      if (typeof description !== "string" || !description.trim()) {
        throw new Error("The AI service returned an empty description. Please try again.");
      }

      setValue("description", description.trim(), { shouldValidate: true, shouldDirty: true });
    } catch (error) {
      setGenerationError(error.message || "Could not generate a description. Check the AI service and try again.");
    } finally {
      setIsGenerating(false);
    }
  }

  // When "Edit" is clicked, fill the form with that product
  useEffect(
    function () {
      reset(editingProduct || emptyForm);
    },
    [editingProduct, reset],
  );

  async function submit(data) {
    const saved = await onSave(data);
    if (saved) reset(emptyForm); // clear the form after success
  }

  return (
    <form className="admin-form" onSubmit={handleSubmit(submit)} noValidate>
      <h2>{editingProduct ? "Edit Product" : "Add Product"}</h2>

      {editingProduct && (
        <div>
          <input type="number" placeholder="Id" readOnly {...register("id")} />
          <p>{errors.id?.message}</p>
        </div>
      )}

      <div>
        <input placeholder="Name" {...register("name")} />
        <p>{errors.name?.message}</p>
      </div>

      <div>
        <input type="number" placeholder="Price" {...register("price")} />
        <p>{errors.price?.message}</p>
      </div>

      <div>
        <input placeholder="Image URL" {...register("image")} />
        <p>{errors.image?.message}</p>
      </div>

      <div className="admin-description-field">
        <div className="admin-description-heading">
          <label htmlFor="product-description">Description</label>
          <button type="button" className="ai-description-button" onClick={generateDescription} disabled={isGenerating}>
            {isGenerating ? "Generating..." : "Generate AI Description"}
          </button>
        </div>
        <textarea
          id="product-description"
          rows="3"
          maxLength="500"
          placeholder="Write a short product description"
          {...register("description")}
        />
        <p>{errors.description?.message}</p>
        {generationError && <p className="admin-generation-error" role="alert">{generationError}</p>}
      </div>

      <button type="submit" disabled={isSubmitting}>
        {editingProduct ? "Update" : "Add"}
      </button>
      {editingProduct && (
        <button type="button" onClick={onCancel}>
          Cancel
        </button>
      )}
    </form>
  );
}
