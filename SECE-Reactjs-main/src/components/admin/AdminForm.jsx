import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

// Validation rules
const schema = z.object({
  id: z.coerce.number().int("Id must be a whole number").positive("Id must be greater than 0"),
  name: z.string().min(1, "Name is required"),
  price: z.coerce.number().int("Price must be a whole number").positive("Price must be greater than 0"),
  image: z.string().url("Enter a valid image URL"),
});

const emptyForm = { id: "", name: "", price: "", image: "" };

export default function AdminForm({ editingProduct, onSave, onCancel }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema), defaultValues: emptyForm });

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

      <div>
        <input type="number" placeholder="Id" readOnly={!!editingProduct} {...register("id")} />
        <p>{errors.id?.message}</p>
      </div>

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
