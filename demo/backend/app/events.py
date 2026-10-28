import json
import sqlite3
from datetime import datetime, timezone
from pathlib import Path


class EventStore:
    def __init__(self, path=":memory:"):
        if path != ":memory:":
            Path(path).parent.mkdir(parents=True, exist_ok=True)
        self.db = sqlite3.connect(path, check_same_thread=False)
        self.db.row_factory = sqlite3.Row
        self.db.execute(
            "CREATE TABLE IF NOT EXISTS events (id INTEGER PRIMARY KEY, at TEXT, client TEXT, status INTEGER, payload TEXT)"
        )
        self.db.execute("CREATE TABLE IF NOT EXISTS runs (id INTEGER PRIMARY KEY, payload TEXT)")
        self.db.commit()

    def event(self, client, result):
        at = datetime.now(timezone.utc).isoformat()
        self.db.execute(
            "INSERT INTO events(at,client,status,payload) VALUES (?,?,?,?)",
            (at, client, result["status"], json.dumps(result, ensure_ascii=False)),
        )
        self.db.commit()

    def run(self, result):
        self.db.execute(
            "INSERT INTO runs(payload) VALUES (?)", (json.dumps(result, ensure_ascii=False),)
        )
        self.db.commit()

    def events_for(self, run_id):
        events = []
        for row in self.db.execute("SELECT * FROM events ORDER BY id"):
            payload = json.loads(row["payload"])
            if payload.get("run_id") == run_id:
                events.append(dict(id=row["id"], at=row["at"], client=row["client"], **payload))
        return events

    def snapshot(self, event_limit=80):
        query = "SELECT * FROM events ORDER BY id DESC"
        if event_limit is not None:
            query += " LIMIT ?"
        events = [
            dict(id=r["id"], at=r["at"], client=r["client"], **json.loads(r["payload"]))
            for r in self.db.execute(query, (event_limit,) if event_limit is not None else ())
        ]
        totals = self.db.execute(
            "SELECT COUNT(*), COALESCE(SUM(status=200),0), COALESCE(SUM(status=429),0) FROM events"
        ).fetchone()
        return dict(
            events=events,
            totals=dict(requests=totals[0], allowed=totals[1], blocked=totals[2]),
            runs=[
                json.loads(r[0])
                for r in self.db.execute("SELECT payload FROM runs ORDER BY id DESC LIMIT 20")
            ],
        )

    def reset(self):
        self.db.execute("DELETE FROM events")
        self.clear_runs()

    def clear_runs(self):
        self.db.execute("DELETE FROM runs")
        self.db.commit()
