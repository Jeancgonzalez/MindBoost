from flask import Flask, request, jsonify
from flask_cors import CORS
import requests

app = Flask(__name__)
CORS(app)

GEMINI_API_KEY = "AIzaSyC21Y9ne3DyEoDBmllH5HhxwYtEx5Xr_qo"

@app.route('/chat', methods=['POST'])
def chat():
    data = request.json
    message = data.get('message', '')

    try:
        # ✅ Usa el modelo actualizado (gemini-2.5-flash)
        url = f"https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash:generateContent?key={GEMINI_API_KEY}"

        response = requests.post(url, json={
            "contents": [{"parts": [{"text": message}]}]
        })
        response.raise_for_status()

        data = response.json()
        reply = data["candidates"][0]["content"]["parts"][0]["text"]

        return jsonify({'reply': reply})

    except Exception as e:
        print("Error detallado:", e)
        return jsonify({'reply': 'Error al conectar con la IA.'}), 500


if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
