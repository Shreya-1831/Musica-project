import csv
import json
from collections import Counter

def build_vocab(csv_file, json_file):
    all_words = []
    with open(csv_file, "r", encoding="utf-8") as f:
        reader = csv.DictReader(f)
        for row in reader:
            lyrics = row['lyrics']
            words = lyrics.split()  # simple whitespace tokenizer
            all_words.extend(words)

    word_counts = Counter(all_words)
    token_to_idx = {word: idx for idx, (word, _) in enumerate(word_counts.items(), start=1)}

    with open(json_file, "w", encoding="utf-8") as f:
        json.dump(token_to_idx, f, ensure_ascii=False, indent=2)
    print(f"Saved vocab of size {len(token_to_idx)} to {json_file}")

# Build Tamil vocab
build_vocab("tamil_dataset.csv", "tamil_word2idx.json")

# Build Hindi vocab
build_vocab("hindi_dataset.csv", "hindi_word2idx.json")
