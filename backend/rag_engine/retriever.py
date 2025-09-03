# rag_engine/retriever.py
import os
import json
import faiss
import numpy as np
import torch
import re
from transformers import RobertaTokenizer, RobertaModel
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity as sklearn_cosine

device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
tokenizer = RobertaTokenizer.from_pretrained('roberta-base')
roberta_model = RobertaModel.from_pretrained('roberta-base').to(device)
roberta_model.eval()

class LegalRetriever:
    def __init__(self, index_path, metadata_path):
        self.index = faiss.read_index(index_path)
        with open(metadata_path, 'r') as f:
            self.metadata = json.load(f)
        self.case_text_cache = {}
        self.tfidf, self.tfidf_matrix = self._build_tfidf()

    def _build_tfidf(self):
        texts = [self._load_text(m['text_path']) for m in self.metadata]
        tfidf = TfidfVectorizer(stop_words='english')
        matrix = tfidf.fit_transform(texts)
        return tfidf, matrix

    def _load_text(self, path):
        if path in self.case_text_cache:
            return self.case_text_cache[path]
        if not os.path.exists(path):
            return "[Text not found]"
        with open(path, 'r', encoding='utf-8') as f:
            text = f.read()
        text = self._clean_text(text[:2000])
        self.case_text_cache[path] = text
        return text

    def _clean_text(self, text):
        preserved = re.findall(r"(AIR \d{4} SC \d+|Section \d+ of \w+ Act)", text)
        text = re.sub(r'\n+', ' ', text)
        text = re.sub(r'\s{2,}', ' ', text)
        return text.strip() + " " + " ".join(preserved)

    def embed_query(self, query):
        inputs = tokenizer(query, return_tensors='pt', truncation=True, padding=True, max_length=512).to(device)
        with torch.no_grad():
            outputs = roberta_model(**inputs)
        cls = outputs.last_hidden_state[:, 0, :].cpu().numpy()
        avg = outputs.last_hidden_state.mean(dim=1).cpu().numpy()
        final = (0.7 * cls) + (0.3 * avg)
        return final / np.linalg.norm(final)

    def hybrid_search(self, query, k=10):
        emb = self.embed_query(query)
        distances, sem_idxs = self.index.search(emb, k)
        keyword_vec = self.tfidf.transform([query])
        keyword_scores = sklearn_cosine(keyword_vec, self.tfidf_matrix)[0]
        keyword_idxs = np.argsort(keyword_scores)[-k:][::-1]

        combined_idxs = set(sem_idxs[0]).union(set(keyword_idxs))
        results = []
        for idx in combined_idxs:
            entry = self.metadata[idx]
            entry["text"] = self._load_text(entry["text_path"])
            results.append(entry)

        return self._rerank(results, query)[:k]

    def _rerank(self, docs, query):
        q = query.lower()
        for doc in docs:
            score = 0
            if doc["year"] in query:
                score += 2
            if any(term in doc["text"] for term in ["section", "act", "appeal"]):
                score += 1
            if any(w in doc["case_title"].lower() for w in q.split()):
                score += 1
            doc["relevance_score"] = score
        return sorted(docs, key=lambda x: x["relevance_score"], reverse=True)
