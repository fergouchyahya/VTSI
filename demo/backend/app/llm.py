import os
import asyncio
import json
from urllib.parse import urlsplit
import httpx

MODEL = os.getenv("OLLAMA_MODEL", "qwen2.5-coder:3b-instruct")


def timeout_seconds():
    return float(os.getenv("OLLAMA_TIMEOUT", "120"))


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
            timeout_seconds=timeout_seconds(),
            models=[m["name"] for m in models],
        )
    except (httpx.HTTPError, ValueError, KeyError):
        return dict(available=False, model=MODEL, models=[], timeout_seconds=timeout_seconds())


async def chat(messages, schema):
    async with httpx.AsyncClient(timeout=timeout_seconds(), trust_env=False) as client:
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


async def stream_chat(messages, schema, on_chunk):
    content = ""
    chunks = []
    final = None
    # Le délai porte sur toute l’inférence, pas seulement sur l’intervalle entre tokens.
    async with asyncio.timeout(timeout_seconds()):
        async with httpx.AsyncClient(timeout=timeout_seconds(), trust_env=False) as client:
            async with client.stream(
                "POST",
                ollama_url() + "/api/chat",
                json=dict(
                    model=MODEL,
                    messages=messages,
                    format=schema,
                    stream=True,
                    options=dict(temperature=0, num_ctx=4096, num_predict=1600),
                    keep_alive="15m",
                ),
            ) as response:
                response.raise_for_status()
                async for line in response.aiter_lines():
                    if not line.strip():
                        continue
                    chunk = json.loads(line)
                    if chunk.get("error"):
                        raise ValueError(str(chunk["error"]))
                    chunks.append(chunk)
                    fragment = chunk.get("message", {}).get("content", "")
                    content += fragment
                    if fragment:
                        on_chunk(fragment)
                    if chunk.get("done"):
                        final = chunk
                        break
    if final is None:
        raise ValueError("Flux Ollama interrompu avant la réponse finale.")
    return {
        **final,
        "message": {"role": "assistant", "content": content},
        "stream_chunks": chunks,
        "transport": "ndjson",
    }
