# ML Shopping Chatbot

Trained **TF-IDF (1-2 n-grams) + Logistic Regression** intent classifier combined with a live **TF-IDF Cosine Similarity** product retriever and price constraint extractor.

## Files
- `intents.json` — labeled training utterances across 11 e-commerce intents.
- `train_model.py` — trains the `scikit-learn` pipeline, evaluates 5-fold cross-validation accuracy, saves `model/chatbot_model.joblib`, and exports calibrated weights to `backend/src/main/resources/ml/chatbot_model.json`.
- `server.py` — FastAPI inference service on port `5001` (`POST /chat`, `GET /health`).

## Train & Run
```powershell
python ml-chatbot/train_model.py
python -m uvicorn server:app --app-dir ml-chatbot --host 0.0.0.0 --port 5001
```

Spring Boot calls `http://localhost:5001/chat` when available and also loads the exported `chatbot_model.json` weights natively in Java (`MlChatbotService`) so ML inference works even without starting a separate Python process.
