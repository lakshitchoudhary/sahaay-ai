"""Character TF-IDF for a small bilingual vocabulary without a SciPy runtime."""

from collections import Counter
from math import log, sqrt


def grams(text):
    counts = Counter()
    for word in text.lower().split():
        padded = f" {word} "
        for size in range(2, 5):
            counts.update(
                padded[i : i + size] for i in range(max(1, len(padded) - size + 1))
            )
            if len(padded) <= size:
                break
    return counts


class TopicIndex:
    def __init__(self, topics):
        counts = {name: grams(text) for name, text in topics.items()}
        frequency = Counter(key for doc in counts.values() for key in doc)
        self.weights = {
            k: 1 + log((1 + len(topics)) / (1 + v)) for k, v in frequency.items()
        }
        self.documents = {name: self.normalize(doc) for name, doc in counts.items()}

    def normalize(self, doc):
        weighted = {k: v * self.weights[k] for k, v in doc.items() if k in self.weights}
        length = sqrt(sum(w * w for w in weighted.values())) or 1
        return {k: v / length for k, v in weighted.items()}

    def classify(self, text):
        query = self.normalize(grams(text))
        scores = {
            name: sum(doc.get(k, 0) * v for k, v in query.items())
            for name, doc in self.documents.items()
        }
        best = max(scores, key=scores.get)
        return best if scores[best] > 0.055 else "General"
