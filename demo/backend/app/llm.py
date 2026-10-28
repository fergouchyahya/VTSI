import os
from urllib.parse import urlsplit
import httpx

MODEL = os.getenv("OLLAMA_MODEL", "qwen2.5-coder:3b-instruct")


def ollama_url():
    url = os.getenv("OLLAMA_URL", "http://127.0.0.1:11434")
    parsed = urlsplit(url)
    if (
        parsed.scheme != "http"
        or parsed.hostname not in ("127.0.0.1", "localhost", "::1")
        or parsed.username
        or parsed.password
        or parsed.path not in ("", "/")
        or parsed.query
        or parsed.fragment
    ):
        raise ValueError(
            "Ollama doit utiliser une adresse HTTP de boucle locale, sans chemin ni identifiants."
        )
    return url.rstrip("/")


async def status():
    try:
        async with httpx.AsyncClient(timeout=2, trust_env=False) as client:
            response = await client.get(ollama_url() + "/api/tags")
            response.raise_for_status()
            models = response.json().get("models", [])
        return dict(
            available=any(m["name"] == MODEL for m in models),
            model=MODEL,
            models=[m["name"] for m in models],
        )
    except (httpx.HTTPError, ValueError, KeyError):
        return dict(available=False, model=MODEL, models=[])


async def chat(messages, schema):
    async with httpx.AsyncClient(
        timeout=float(os.getenv("OLLAMA_TIMEOUT", "65")), trust_env=False
    ) as client:
        response = await client.post(
            ollama_url() + "/api/chat",
            json=dict(
                model=MODEL,
                messages=messages,
                format=schema,
                stream=False,
                options=dict(temperature=0, num_ctx=4096, num_predict=1600),
                keep_alive="15m",
            ),
        )
        response.raise_for_status()
        return response.json()
