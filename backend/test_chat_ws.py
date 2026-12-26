import websocket
from urllib.parse import urlencode

token = input("Paste your NEW ACCESS token: ").strip()

params = urlencode({"token": token})
url = f"ws://127.0.0.1:8000/ws/chat/1/?{params}"

print("Connecting to chat WebSocket...")

try:
    ws = websocket.create_connection(url, timeout=10)
    print("SUCCESS: WebSocket connected!")
    ws.close()

except Exception as error:
    print("FAILED:", error)