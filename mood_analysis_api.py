from flask import Flask, request, jsonify
from transformers import AutoTokenizer, AutoModelForSequenceClassification
from scipy.special import softmax
from langdetect import detect, DetectorFactory
from flask_cors import CORS
import torch

app = Flask(__name__)
CORS(app)

# Seed langdetect for consistent language detection (no randomness)
DetectorFactory.seed = 0

# Language-to-model mapping for sentiment analysis
LANG_MODEL_MAP = {
    'en': "cardiffnlp/twitter-xlm-roberta-base-sentiment",
    'hi': "abhishek/bert-base-uncased-sentiment",  # Hindi sentiment model
    'ta': "mrm8488/distilbert-base-multilingual-cased-finetuned-tamil-sentiment"  # Tamil sentiment model
}

# Model index to sentiment label mapping (assuming same for all)
INDEX_TO_LABELS = {
    "cardiffnlp/twitter-xlm-roberta-base-sentiment": {
        0: 'negative',
        1: 'neutral',
        2: 'positive'
    },
    "abhishek/bert-base-uncased-sentiment": {
        0: 'negative',
        1: 'neutral',
        2: 'positive'
    },
    "mrm8488/distilbert-base-multilingual-cased-finetuned-tamil-sentiment": {
        0: 'negative',
        1: 'neutral',
        2: 'positive'
    }
}

# Map sentiment to mood
sentiment_to_mood = {
    'positive': 'happy',
    'neutral': 'neutral',
    'negative': 'sad'
}

# Cache loaded models/tokenizers for performance
model_cache = {}

def get_model_for_language(lang):
    model_name = LANG_MODEL_MAP.get(lang, LANG_MODEL_MAP['en'])  # fallback to English model
    if model_name not in model_cache:
        print(f"⏳ Loading model and tokenizer for language '{lang}' ({model_name})...")
        tokenizer = AutoTokenizer.from_pretrained(model_name)
        model = AutoModelForSequenceClassification.from_pretrained(model_name)
        model_cache[model_name] = (tokenizer, model)
    return model_name, model_cache[model_name]

@app.route('/analyze_lyrics', methods=['POST'])
def analyze_lyrics():
    try:
        data = request.get_json()
        lyrics = data.get('lyrics', '')

        if not lyrics or not isinstance(lyrics, str):
            return jsonify({'error': 'Lyrics not provided or invalid'}), 400

        # Detect language
        lang = detect(lyrics)
        print(f"🗣️ Detected language: {lang}")

        # Load correct model/tokenizer for detected language
        model_name, (tokenizer, model) = get_model_for_language(lang)

        # Limit input length (first 100 words)
        lyrics_snippet = ' '.join(lyrics.split()[:100])

        # Tokenize with truncation & max length
        inputs = tokenizer(lyrics_snippet, return_tensors="pt", truncation=True, max_length=512)

        with torch.no_grad():
            outputs = model(**inputs)
            scores = softmax(outputs.logits.cpu().numpy()[0])  # convert logits to probabilities
            top_idx = scores.argmax()
            sentiment = INDEX_TO_LABELS[model_name][top_idx]
            mood = sentiment_to_mood.get(sentiment, 'neutral')

        return jsonify({
            'mood': mood,
            'sentiment': sentiment,
            'confidence': float(scores[top_idx]),
            'language': lang
        })

    except Exception as e:
        print(f"🔥 Backend Error: {e}")
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    print("🚀 Starting Flask backend on http://localhost:5000")
    app.run(host='0.0.0.0', port=5000, debug=True, use_reloader=False)
