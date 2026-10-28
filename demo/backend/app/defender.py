import math
import time
from collections import defaultdict, deque


class Gatekeeper:
    def __init__(self, clock=time.monotonic):
        self.clock = clock
        self.reset()

    def reset(self, mode="off"):
        self.mode = mode
        self.windows = defaultdict(deque)

    def decide(self, client: str, run_id: str | None = None):
        now = self.clock()
        # Chaque essai garde sa fenêtre, même si l’archive est ouverte ailleurs.
        window = self.windows[(run_id, client)]
        while window and now - window[0] >= 2:
            window.popleft()
        window.append(now)
        count = len(window)
        limit = 1 if self.mode == "aggressive" else 5
        declared = client == "monitor"
        exceeds = count > limit and not declared
        blocked = exceeds and self.mode in ("protect", "aggressive")
        decision = (
            "ralentir"
            if blocked
            else "observer"
            if exceeds and self.mode == "observe"
            else "autoriser"
        )
        return dict(
            status=429 if blocked else 200,
            decision=decision,
            count=count,
            rate=count / 2,
            limit=limit,
            score=min(100, round(count / limit * 50)),
            signals=[f"{count} requête(s) / 2 s", "identité simulée : " + client]
            + (["exception déclarative du laboratoire"] if declared else []),
            retry_after=max(1, math.ceil(2 - (now - window[0]))),
        )
