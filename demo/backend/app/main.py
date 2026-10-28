import asyncio
import hashlib
import json
import os
import time
from contextlib import asynccontextmanager
from pathlib import Path
from urllib.parse import urlsplit
from uuid import uuid4

import httpx
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import FileResponse, HTMLResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from pydantic import ValidationError
from bs4 import BeautifulSoup
from app import llm
from app.archive import FIXTURES, RECORDS, render_archive
from app.defender import Gatekeeper
from app.events import EventStore
from app.scenarios import replay
from app.schemas import ActRequest, Extraction, PolicyRequest, RunRequest, ScenarioRequest
from scraper.ai_extractor import clean, extract as ai_extract
from scraper.classical import extract as classical_extract

ROOT = Path(__file__).resolve().parents[3]
load_dotenv(ROOT / ".env")
RECORDING = FIXTURES / "recorded-llm.json"


def evaluate(extraction, truth):
    actual = [r.model_dump(mode="json") for r in extraction.records]
    expected = {r["id"]: r for r in truth}
    seen = set()
    correct = 0
    errors = []
    for r in actual:
        if r["id"] in seen:
            errors.append("Identifiant dupliqué : " + r["id"])
            continue
        seen.add(r["id"])
        if r == expected.get(r["id"]):
            correct += 1
        else:
            errors.append("Annonce différente ou inventée : " + r["id"])
    missing = set(expected) - seen
    errors.extend("Annonce manquante : " + key for key in sorted(missing))
    return dict(
        records=actual,
        expected=len(truth),
        extracted=len(actual),
        correct=correct,
        accuracy=round(correct / len(truth), 4),
        success=correct == len(truth) and len(actual) == len(truth),
        errors=errors,
    )


def create_app(db_path=None):
    store = EventStore(db_path or os.getenv("BEBOP_DB", str(ROOT / "output/events.sqlite3")))
    gatekeeper = Gatekeeper()
    workflow = asyncio.Lock()
    state = dict(act=1, layout="v1", reset_id=0, last_scenario=None, operation=None)
    app = FastAPI(title="NEON ARCHIVE · Laboratoire local", docs_url="/api/docs")
    app.state.transport = None
    app.state.store = store
    app.state.gatekeeper = gatekeeper

    @asynccontextmanager
    async def target_client():
        # Le navigateur ne peut fournir aucune URL : cible fixée à la boucle locale.
        port = int(os.getenv("BEBOP_PORT", "8000"))
        async with httpx.AsyncClient(
            base_url=f"http://127.0.0.1:{port}",
            transport=app.state.transport,
            timeout=8,
            trust_env=False,
            follow_redirects=False,
        ) as client:
            yield client

    @asynccontextmanager
    async def exclusive():
        if workflow.locked():
            raise HTTPException(409, "Une opération est déjà en cours. Attendez son résultat.")
        async with workflow:
            yield

    @app.middleware("http")
    async def local_lab(request: Request, call_next):
        host = request.url.hostname
        if host not in ("127.0.0.1", "localhost", "::1", "testserver"):
            return JSONResponse({"detail": "Hôte local uniquement."}, status_code=403)
        origin = request.headers.get("origin")
        if (
            request.method not in ("GET", "HEAD", "OPTIONS")
            and origin
            and urlsplit(origin).netloc != request.headers.get("host")
        ):
            return JSONResponse(
                {"detail": "Origine administrative non autorisée."}, status_code=403
            )
        if request.url.path not in ("/lab/archive", "/archive"):
            return await call_next(request)
        identity = request.headers.get("X-Demo-Client", "reader")
        if identity not in ("reader", "monitor", "burst", "runner"):
            identity = "reader"
        run_id = request.headers.get("X-Demo-Run")
        result = gatekeeper.decide(identity, run_id)
        if run_id:
            result["run_id"] = run_id
        result["act"] = state["act"]
        result["layout"] = state["layout"]
        store.event(identity, result)
        if result["status"] == 429:
            return JSONResponse(
                {
                    "detail": "Gatekeeper : débit limité. Réessayez après la fenêtre de 2 secondes.",
                    **result,
                },
                status_code=429,
                headers={"Retry-After": str(result["retry_after"])},
            )
        response = await call_next(request)
        response.headers["X-Lab-Decision"] = result["decision"]
        return response

    @app.get("/api/health")
    async def health():
        return dict(status="ok", synthetic=True)

    @app.get("/api/status")
    async def status():
        return dict(
            **state,
            mode=gatekeeper.mode,
            busy=workflow.locked(),
            recording=RECORDING.exists(),
            **store.snapshot(),
        )

    @app.get("/api/explanation")
    async def explanation():
        before = BeautifulSoup(render_archive("v1"), "html.parser").select_one("article.listing")
        after = BeautifulSoup(render_archive("v2"), "html.parser").select_one("section.dispatch")
        return dict(
            before_html=before.prettify(),
            after_html=after.prettify(),
            parser_code=(ROOT / "demo/backend/scraper/classical.py").read_text(),
            text_for_ai=clean(render_archive("v2")),
        )

    def begin_operation(kind, **context):
        operation = dict(
            run_id=str(uuid4()),
            kind=kind,
            status="running",
            phase="http",
            raw_output="",
            messages=[],
            events=[],
            **context,
        )
        state["operation"] = operation
        started = time.perf_counter()

        def note(phase, message):
            operation["phase"] = phase
            operation["messages"].append(
                dict(ms=round((time.perf_counter() - started) * 1000), text=message)
            )

        return operation, note

    @app.get("/api/model")
    async def model():
        return await llm.status()

    def reset(act, clear_history=False):
        state.update(
            act=act,
            layout="v2" if act == 2 else "v1",
            reset_id=state["reset_id"] + 1,
            last_scenario=None,
            operation=None,
        )
        gatekeeper.reset()
        if clear_history:
            store.reset()
        else:
            store.clear_runs()

    @app.post("/api/reset")
    async def reset_route():
        async with exclusive():
            reset(1, clear_history=True)
        return dict(
            **state, message="État réinitialisé : compteurs, fenêtres et résultats effacés."
        )

    @app.post("/api/prepare")
    async def prepare(body: ActRequest):
        async with exclusive():
            reset(body.act)
        return state

    @app.post("/api/policy")
    async def policy(body: PolicyRequest):
        async with exclusive():
            gatekeeper.reset(body.mode)
            state["last_scenario"] = None
        return dict(mode=gatekeeper.mode)

    @app.get("/lab/archive", response_class=HTMLResponse)
    async def archive():
        return render_archive(state["layout"])

    @app.get("/archive", response_class=HTMLResponse)
    async def archive_page():
        return render_archive(state["layout"])

    @app.post("/api/run")
    async def run(body: RunRequest):
        async with exclusive():
            start = time.perf_counter()
            truth = RECORDS
            operation, note = begin_operation("extraction", method=body.method)
            note("http", "GET /lab/archive : lecture de la page réelle.")
            result = dict(
                run_id=operation["run_id"],
                method=body.method,
                mode="enregistrement" if body.method == "recorded" else "direct",
                layout=state["layout"],
                synthetic=True,
            )
            try:
                async with target_client() as client:
                    response = await client.get(
                        "/lab/archive",
                        headers={"X-Demo-Client": "runner", "X-Demo-Run": operation["run_id"]},
                    )
                    response.raise_for_status()
                operation["events"] = store.events_for(operation["run_id"])
                note(
                    "extraction", f"HTTP {response.status_code} reçu ; balisage {state['layout']}."
                )
                if body.method == "classical":
                    parsed = classical_extract(response.text)
                    metadata = {}
                    operation["raw_output"] = parsed.model_dump_json(indent=2)
                    note("validation", "Sortie JSON du parseur reçue ; vérification des champs.")
                elif body.method == "ai":
                    note(
                        "inference",
                        "Texte nettoyé et schéma transmis à Ollama. Réception des fragments réels.",
                    )

                    def on_chunk(fragment):
                        operation["raw_output"] += fragment

                    parsed, metadata = await ai_extract(response.text, on_chunk=on_chunk)
                    if not operation["raw_output"]:
                        operation["raw_output"] = (
                            metadata.get("raw_response", {})
                            .get("message", {})
                            .get("content", parsed.model_dump_json(indent=2))
                        )
                    note(
                        "validation",
                        "Réponse complète reçue ; validation JSON et comparaison aux cinq annonces.",
                    )
                else:
                    if not RECORDING.exists():
                        raise ValueError(
                            "Aucune exécution réelle enregistrée. Utilisez le modèle local ou expliquez le pipeline."
                        )
                    recorded = json.loads(RECORDING.read_text())
                    metadata = recorded["provenance"]
                    if (
                        metadata["source_sha256"]
                        != hashlib.sha256(clean(response.text).encode()).hexdigest()
                    ):
                        raise ValueError(
                            "Enregistrement incompatible avec la page actuelle : relancez une inférence réelle."
                        )
                    operation["raw_output"] = metadata["raw_response"]["message"]["content"]
                    note(
                        "relecture",
                        "Capture authentique relue en une fois ; aucune nouvelle inférence.",
                    )
                    parsed = Extraction.model_validate_json(operation["raw_output"])
                    result["recorded_duration_ms"] = recorded["duration_ms"]
                result.update(evaluate(parsed, truth), schema_valid=True, provenance=metadata)
            except (
                httpx.HTTPError,
                ValueError,
                ValidationError,
                KeyError,
                TypeError,
                TimeoutError,
            ) as exc:
                result.update(
                    success=False,
                    schema_valid=False,
                    errors=[
                        "Extraction indisponible ou invalide : "
                        + (
                            "délai du modèle ou de la cible dépassé"
                            if isinstance(exc, (httpx.TimeoutException, TimeoutError))
                            else str(exc)[:280] or type(exc).__name__
                        )
                    ],
                    records=[],
                    expected=len(truth),
                    extracted=0,
                    correct=0,
                    accuracy=0,
                )
            result["raw_output"] = operation["raw_output"]
            result["duration_ms"] = round((time.perf_counter() - start) * 1000)
            operation["status"] = "done" if result["success"] else "failed"
            note(
                "finished",
                f"{result['correct']}/{result['expected']} annonces exactes ; sortie {'validée' if result['schema_valid'] else 'non validée'}.",
            )
            store.run(result)
            return result

    @app.post("/api/scenario")
    async def scenario(body: ScenarioRequest):
        async with exclusive():
            state["last_scenario"] = None
            operation, note = begin_operation("scenario", scenario=body.scenario)
            run_id = operation["run_id"]
            started = time.perf_counter()
            original = gatekeeper.mode
            # Fenêtres indépendantes pour rendre les scénarios reproductibles.
            gatekeeper.reset("aggressive" if body.scenario == "false-positive" else original)
            try:
                async with target_client() as client:

                    def on_response(statuses):
                        operation["events"] = store.events_for(run_id)
                        operation["raw_output"] = json.dumps(
                            dict(statuses=statuses, complete=False), ensure_ascii=False, indent=2
                        )
                        note("http", f"Réponse {len(statuses)} reçue : HTTP {statuses[-1]}.")

                    result = await replay(client, body.scenario, run_id, on_response=on_response)
                result.update(
                    run_id=run_id,
                    duration_ms=round((time.perf_counter() - started) * 1000),
                    requests=len(result["statuses"]),
                    events=store.events_for(run_id),
                    mode=gatekeeper.mode,
                    potential_false_positive=body.scenario == "false-positive"
                    and result["blocked"] > 0,
                )
                state["last_scenario"] = result
                operation["raw_output"] = json.dumps(result, ensure_ascii=False, indent=2)
                operation["status"] = "done"
                note(
                    "finished",
                    f"Essai terminé : {result['allowed']} réponses 200, {result['blocked']} réponses 429.",
                )
                return result
            except httpx.HTTPError as exc:
                operation["status"] = "failed"
                note("error", "La cible locale ne répond pas.")
                raise HTTPException(503, "Cible locale indisponible : " + str(exc)) from exc
            finally:
                if body.scenario == "false-positive":
                    gatekeeper.reset(original)

    @app.get("/api/export")
    async def export():
        return dict(**state, mode=gatekeeper.mode, **store.snapshot(event_limit=None))

    app.mount("/assets", StaticFiles(directory=ROOT / "assets"), name="assets")
    if (ROOT / "node_modules/reveal.js").exists():
        app.mount(
            "/vendor/reveal", StaticFiles(directory=ROOT / "node_modules/reveal.js"), name="reveal"
        )
    app.mount(
        "/presentation",
        StaticFiles(directory=ROOT / "presentation", html=True),
        name="presentation",
    )
    app.mount("/notes", StaticFiles(directory=ROOT / "notes"), name="notes")
    dist = ROOT / "demo/frontend/dist"
    if dist.exists():
        app.mount("/ui-assets", StaticFiles(directory=dist), name="frontend-assets")

    @app.get("/favicon.ico", include_in_schema=False)
    async def favicon():
        return FileResponse(ROOT / "assets/icons/mark.svg", media_type="image/svg+xml")

    @app.get("/", response_class=HTMLResponse)
    @app.get("/control", response_class=HTMLResponse)
    @app.get("/reports", response_class=HTMLResponse)
    async def frontend():
        if not (dist / "index.html").exists():
            return HTMLResponse(
                "<h1>Interface non compilée</h1><p>Exécutez npm ci puis npm run build.</p>",
                status_code=503,
            )
        return FileResponse(dist / "index.html")

    return app


app = create_app()
