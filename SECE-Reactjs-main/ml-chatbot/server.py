import re
from pathlib import Path
from typing import List, Optional

import joblib
import numpy as np
from fastapi import FastAPI
from pydantic import BaseModel
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity


BASE_DIR = Path(__file__).resolve().parent
JOBLIB_PATH = BASE_DIR / "model" / "chatbot_model.joblib"

bundle = joblib.load(JOBLIB_PATH)
intent_pipeline = bundle["pipeline"]
static_responses = bundle["static_responses"]
cv_accuracy = bundle["cv_accuracy"]

app = FastAPI(title="Shop Cart ML Chatbot Service", version="1.0.0")


class ProductItem(BaseModel):
    id: Optional[int] = None
    name: str
    price: float
    description: Optional[str] = ""


class ChatRequest(BaseModel):
    message: str
    products: List[ProductItem] = []


class SourceItem(BaseModel):
    productId: Optional[int] = None
    name: str
    price: str
    text: str
    score: float
    retrievalMode: str = "ml-tfidf-cosine"


class ChatResponse(BaseModel):
    answer: str
    intent: str
    confidence: float
    modelType: str
    sources: List[SourceItem]


def extract_price_constraints(query: str):
    lower = query.lower()
    between_match = re.search(
        r"between\s*(?:₹|rs\.?|inr)?\s*([\d,]+)\s*(?:and|to|-)\s*(?:₹|rs\.?|inr)?\s*([\d,]+)",
        lower,
    )
    if between_match:
        low = float(between_match.group(1).replace(",", ""))
        high = float(between_match.group(2).replace(",", ""))
        return min(low, high), max(low, high)

    under_match = re.search(
        r"(?:under|below|less than|within|max|budget)\s*(?:of|than)?\s*(?:₹|rs\.?|inr)?\s*([\d,]+)",
        lower,
    )
    above_match = re.search(
        r"(?:above|over|more than|min|at least)\s*(?:₹|rs\.?|inr)?\s*([\d,]+)",
        lower,
    )
    min_price = float(above_match.group(1).replace(",", "")) if above_match else None
    max_price = float(under_match.group(1).replace(",", "")) if under_match else None
    return min_price, max_price


def rank_products_tfidf(query: str, products: List[ProductItem]):
    if not products:
        return []

    corpus = [
        f"{p.name} {p.description or ''} price {p.price}".strip() for p in products
    ]
    vectorizer = TfidfVectorizer(
        ngram_range=(1, 2),
        lowercase=True,
        sublinear_tf=True,
        token_pattern=r"(?u)\b[a-zA-Z0-9]+\b",
    )
    doc_matrix = vectorizer.fit_transform(corpus)
    query_vec = vectorizer.transform([query])
    scores = cosine_similarity(query_vec, doc_matrix).flatten()

    query_tokens = set(re.findall(r"\b[a-zA-Z0-9]+\b", query.lower()))
    ranked = []
    for idx, product in enumerate(products):
        name_tokens = set(re.findall(r"\b[a-zA-Z0-9]+\b", product.name.lower()))
        score = float(scores[idx])
        if query_tokens & name_tokens:
            score += 0.15
        ranked.append((product, round(score, 4)))

    ranked.sort(key=lambda item: item[1], reverse=True)
    return ranked


def format_price(value: float) -> str:
    return str(int(value)) if float(value).is_integer() else f"{value:.2f}"


def to_source(product: ProductItem, score: float) -> SourceItem:
    desc = product.description or "No description available."
    return SourceItem(
        productId=product.id,
        name=product.name,
        price=format_price(product.price),
        text=f"Product: {product.name}\nPrice: ₹{format_price(product.price)}\nDescription: {desc}",
        score=score,
        retrievalMode="ml-tfidf-cosine",
    )


def build_response(query: str, products: List[ProductItem]) -> ChatResponse:
    probs = intent_pipeline.predict_proba([query])[0]
    best_idx = int(np.argmax(probs))
    intent = str(intent_pipeline.classes_[best_idx])
    confidence = round(float(probs[best_idx]), 4)

    min_price, max_price = extract_price_constraints(query)
    if (min_price is not None or max_price is not None) and intent in {
        "product_search",
        "recommendation",
        "catalog_overview",
    }:
        intent = "price_filter"

    ranked = rank_products_tfidf(query, products)

    if intent in {"greeting", "goodbye", "help"} and confidence >= 0.40:
        answer = static_responses[intent][0]
        return ChatResponse(
            answer=answer,
            intent=intent,
            confidence=confidence,
            modelType="scikit-learn-tfidf-logreg",
            sources=[],
        )

    if not products:
        return ChatResponse(
            answer="The product catalog is currently empty. Ask an admin to add products first.",
            intent=intent,
            confidence=confidence,
            modelType="scikit-learn-tfidf-logreg",
            sources=[],
        )

    if intent == "catalog_overview":
        lines = [
            f"• {p.name} — ₹{format_price(p.price)}: {p.description or 'No description available.'}"
            for p in products
        ]
        answer = f"Here are all {len(products)} products in our store:\n" + "\n".join(lines)
        sources = [to_source(p, 1.0) for p in products[:5]]

    elif intent == "product_count":
        answer = f"We currently have {len(products)} product{'s' if len(products) != 1 else ''} available in our catalog."
        sources = [to_source(p, 1.0) for p in products[:3]]

    elif intent == "cheapest_product":
        ordered = sorted(products, key=lambda p: p.price)
        cheapest = ordered[0]
        answer = (
            f"The most affordable product is {cheapest.name} at ₹{format_price(cheapest.price)}. "
            f"{cheapest.description or ''}"
        ).strip()
        sources = [to_source(p, 1.0 if i == 0 else 0.5) for i, p in enumerate(ordered[:3])]

    elif intent == "expensive_product":
        ordered = sorted(products, key=lambda p: p.price, reverse=True)
        highest = ordered[0]
        answer = (
            f"The highest-priced product is {highest.name} at ₹{format_price(highest.price)}. "
            f"{highest.description or ''}"
        ).strip()
        sources = [to_source(p, 1.0 if i == 0 else 0.5) for i, p in enumerate(ordered[:3])]

    elif intent == "price_filter":
        filtered = [
            (p, s)
            for p, s in ranked
            if (min_price is None or p.price >= min_price)
            and (max_price is None or p.price <= max_price)
        ]
        if filtered:
            lines = [
                f"• {p.name} — ₹{format_price(p.price)}: {p.description or 'No description available.'}"
                for p, _ in filtered[:5]
            ]
            answer = f"Found {len(filtered)} matching product{'s' if len(filtered) != 1 else ''} in your price range:\n" + "\n".join(lines)
            sources = [to_source(p, s) for p, s in filtered[:5]]
        else:
            answer = "No products matched that price range in our current catalog."
            sources = []

    elif intent == "compare_products":
        top = ranked[:2]
        if len(top) >= 2:
            p1, s1 = top[0]
            p2, s2 = top[1]
            diff = abs(p1.price - p2.price)
            answer = (
                f"Comparison:\n"
                f"1. {p1.name} (₹{format_price(p1.price)}) — {p1.description or 'No description.'}\n"
                f"2. {p2.name} (₹{format_price(p2.price)}) — {p2.description or 'No description.'}\n"
                f"Price difference: ₹{format_price(diff)}."
            )
            sources = [to_source(p1, s1), to_source(p2, s2)]
        else:
            p1, s1 = top[0]
            answer = f"Only one product is available to inspect: {p1.name} (₹{format_price(p1.price)})."
            sources = [to_source(p1, s1)]

    else:
        positive_matches = [(p, s) for p, s in ranked if s > 0.05]
        chosen = positive_matches[:3] if positive_matches else ranked[:3]
        if positive_matches:
            prefix = "Based on my ML match, here are the best options:\n" if intent == "recommendation" else "Here is what I found in our catalog:\n"
            lines = [
                f"• {p.name} — ₹{format_price(p.price)}: {p.description or 'No description available.'}"
                for p, _ in chosen
            ]
            answer = prefix + "\n".join(lines)
            sources = [to_source(p, s) for p, s in chosen]
        else:
            names = ", ".join(p.name for p in products[:5])
            answer = (
                f"I could not find a strong match for \"{query}\". "
                f"Currently available products include: {names}."
            )
            sources = [to_source(p, s) for p, s in ranked[:3]]

    return ChatResponse(
        answer=answer,
        intent=intent,
        confidence=confidence,
        modelType="scikit-learn-tfidf-logreg",
        sources=sources,
    )


@app.get("/health")
def health():
    return {
        "status": "ok",
        "modelType": "scikit-learn-tfidf-logreg",
        "cvAccuracy": cv_accuracy,
        "intents": [str(c) for c in intent_pipeline.classes_],
    }


@app.post("/chat", response_model=ChatResponse)
def chat(request: ChatRequest):
    return build_response(request.message, request.products)
