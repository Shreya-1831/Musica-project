import pandas as pd
import torch
import torch.nn as nn
import torch.optim as optim
from collections import Counter
import re

# === CNN Model ===
class CNNTextClassifier(nn.Module):
    def __init__(self, vocab_size, embed_dim, num_classes):
        super(CNNTextClassifier, self).__init__()
        self.embedding = nn.Embedding(vocab_size, embed_dim)
        self.conv = nn.Conv1d(in_channels=embed_dim, out_channels=128, kernel_size=5)
        self.relu = nn.ReLU()
        self.pool = nn.AdaptiveMaxPool1d(1)
        self.fc = nn.Linear(128, num_classes)

    def forward(self, x):
        x = self.embedding(x).permute(0, 2, 1)  # [batch, embed_dim, seq_len]
        x = self.relu(self.conv(x))
        x = self.pool(x).squeeze(-1)  # [batch, out_channels]
        return self.fc(x)

# === Preprocessing ===

def clean_text(text):
    # For Tamil/Hindi, no .lower() because they don't have uppercase/lowercase distinctions
    # Remove punctuation except spaces and letters (Unicode aware)
    # Keep it simple for now; can improve with language-specific tokenizers later
    text = re.sub(r'[^\w\s]', '', text, flags=re.UNICODE)
    return text.strip()

def tokenize(text):
    # Basic whitespace tokenizer (replace with better if needed)
    return text.split()

def build_vocab(texts, max_vocab_size=5000, min_freq=1):
    counter = Counter()
    for text in texts:
        tokens = tokenize(clean_text(text))
        counter.update(tokens)
    # Filter by freq and keep top max_vocab_size
    vocab = [word for word, freq in counter.items() if freq >= min_freq]
    vocab = sorted(vocab, key=lambda w: counter[w], reverse=True)[:max_vocab_size]
    word2idx = {word: idx+1 for idx, word in enumerate(vocab)}  # 0 for padding
    return word2idx

def text_to_sequence(text, word2idx):
    tokens = tokenize(clean_text(text))
    return [word2idx.get(token, 0) for token in tokens]

def label_to_int(label):
    mapping = {'happy': 0, 'sad': 1, 'neutral': 2}
    return mapping[label]

def pad_sequences(sequences, maxlen=20):
    return [seq + [0]*(maxlen - len(seq)) if len(seq) < maxlen else seq[:maxlen] for seq in sequences]

# === Load and prepare dataset ===

def load_and_prepare_data(file_path):
    df = pd.read_csv(file_path)  # assumes commas in lyrics are properly quoted
    texts = df['lyrics'].astype(str).tolist()  # just in case of any non-string rows
    labels = df['label'].astype(str).tolist()

    word2idx = build_vocab(texts)
    sequences = [text_to_sequence(text, word2idx) for text in texts]
    sequences_padded = pad_sequences(sequences, maxlen=20)
    labels_int = [label_to_int(lbl) for lbl in labels]

    X = torch.tensor(sequences_padded, dtype=torch.long)
    y = torch.tensor(labels_int, dtype=torch.long)
    return X, y, word2idx

# === Train and save ===

def train_and_save_model(file_path, lang):
    print(f"📥 Loading and preparing data for {lang}...")
    X, y, word2idx = load_and_prepare_data(file_path)

    VOCAB_SIZE = len(word2idx) + 1
    EMBED_DIM = 100
    NUM_CLASSES = 3

    model = CNNTextClassifier(VOCAB_SIZE, EMBED_DIM, NUM_CLASSES)
    criterion = nn.CrossEntropyLoss()
    optimizer = optim.Adam(model.parameters(), lr=0.001)

    print(f"🚀 Training model for {lang}...")
    for epoch in range(30):
        model.train()
        optimizer.zero_grad()
        outputs = model(X)
        loss = criterion(outputs, y)
        loss.backward()
        optimizer.step()

        if (epoch + 1) % 10 == 0 or epoch == 0:
            print(f"Epoch [{epoch +1}/30], Loss: {loss.item():.4f}")

    torch.save(model.state_dict(), f"{lang}_cnn_model.pt")
    print(f"✅ Saved {lang}_cnn_model.pt\n")

# === Run training ===
train_and_save_model("tamil_dataset.csv", "tamil")
train_and_save_model("hindi_dataset.csv", "hindi")
