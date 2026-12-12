# Spring AI Backend

Run this backend from the repository root:

```powershell
cd backend
$env:OPENAI_API_KEY = "your-openai-key"
mvn spring-boot:run
```

AI product-description generation requires `OPENAI_API_KEY`. Without it, the
endpoint returns a configuration error instead of showing a non-AI fallback.
Smart search and chat continue to use local catalog-based fallbacks.
The chat endpoint uses RAG: products are indexed as source chunks, retrieved
with OpenAI embeddings when configured (with lexical fallback), and provided
as grounded context to the chat model. Retrieve sources directly with
`POST /ai/rag/search` using `{"query":"your question"}`.
The API listens on `http://localhost:3003`.

In the admin form, generate the description, then click **Add** or **Update**
to save it with the product.

Seeded admin login:
- Email: `admin@sece.com`
- Password: `admin12345678`

Persistent H2 database: `backend/data/shopping-ai.mv.db`
