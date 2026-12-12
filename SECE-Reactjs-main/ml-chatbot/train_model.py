import json
from pathlib import Path

import joblib
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import StratifiedKFold, cross_val_score
from sklearn.pipeline import Pipeline


BASE_DIR = Path(__file__).resolve().parent
INTENTS_PATH = BASE_DIR / "intents.json"
MODEL_DIR = BASE_DIR / "model"
JOBLIB_PATH = MODEL_DIR / "chatbot_model.joblib"
BACKEND_EXPORT_PATH = (
    BASE_DIR.parent / "backend" / "src" / "main" / "resources" / "ml" / "chatbot_model.json"
)


def load_dataset(path: Path):
    data = json.loads(path.read_text(encoding="utf-8"))
    texts = []
    labels = []
    static_responses = {}

    for intent in data["intents"]:
        tag = intent["tag"]
        if "responses" in intent:
            static_responses[tag] = intent["responses"]
        for pattern in intent["patterns"]:
            texts.append(pattern)
            labels.append(tag)

    return texts, labels, static_responses


def train_and_export():
    texts, labels, static_responses = load_dataset(INTENTS_PATH)

    pipeline = Pipeline(
        [
            (
                "tfidf",
                TfidfVectorizer(
                    ngram_range=(1, 2),
                    lowercase=True,
                    sublinear_tf=True,
                    norm="l2",
                    smooth_idf=True,
                    token_pattern=r"(?u)\b[a-zA-Z0-9]+\b",
                ),
            ),
            (
                "clf",
                LogisticRegression(
                    C=8.0,
                    max_iter=1000,
                    random_state=42,
                ),
            ),
        ]
    )

    cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
    cv_scores = cross_val_score(pipeline, texts, labels, cv=cv, scoring="accuracy")
    cv_accuracy = float(np.mean(cv_scores))

    pipeline.fit(texts, labels)
    train_accuracy = float(pipeline.score(texts, labels))

    MODEL_DIR.mkdir(parents=True, exist_ok=True)
    joblib.dump(
        {
            "pipeline": pipeline,
            "static_responses": static_responses,
            "cv_accuracy": cv_accuracy,
            "train_accuracy": train_accuracy,
        },
        JOBLIB_PATH,
    )

    tfidf: TfidfVectorizer = pipeline.named_steps["tfidf"]
    clf: LogisticRegression = pipeline.named_steps["clf"]

    vocab = {term: int(idx) for term, idx in tfidf.vocabulary_.items()}
    idf = [float(x) for x in tfidf.idf_]
    classes = [str(c) for c in clf.classes_]
    coef = [[float(w) for w in row] for row in clf.coef_]
    intercept = [float(b) for b in clf.intercept_]

    export_payload = {
        "modelType": "scikit-learn-tfidf-logreg",
        "ngramRange": [1, 2],
        "sublinearTf": True,
        "vocabSize": len(vocab),
        "cvAccuracy": round(cv_accuracy, 4),
        "trainAccuracy": round(train_accuracy, 4),
        "vocabulary": vocab,
        "idf": idf,
        "classes": classes,
        "coef": coef,
        "intercept": intercept,
        "staticResponses": static_responses,
    }

    BACKEND_EXPORT_PATH.parent.mkdir(parents=True, exist_ok=True)
    BACKEND_EXPORT_PATH.write_text(
        json.dumps(export_payload, indent=2),
        encoding="utf-8",
    )

    print(f"Trained on {len(texts)} utterances across {len(classes)} intents.")
    print(f"5-fold CV accuracy: {cv_accuracy:.4f} | Train accuracy: {train_accuracy:.4f}")
    print(f"Saved joblib model to: {JOBLIB_PATH}")
    print(f"Exported JSON weights to: {BACKEND_EXPORT_PATH}")


if __name__ == "__main__":
    train_and_export()
