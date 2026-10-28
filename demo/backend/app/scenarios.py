import asyncio

# Durées réelles, bornées, et identités exclusivement synthétiques.
SCENARIOS = {
    "reader": ("reader", 3, 0.45),
    "monitor": ("monitor", 3, 0.55),
    "burst": ("burst", 9, 0.03),
    "false-positive": ("reader", 3, 0.08),
}


async def replay(client, name, run_id, on_response=None):
    identity, count, interval = SCENARIOS[name]
    statuses = []
    for index in range(count):
        if index:
            await asyncio.sleep(interval)
        response = await client.get(
            "/lab/archive", headers={"X-Demo-Client": identity, "X-Demo-Run": run_id}
        )
        statuses.append(response.status_code)
        if on_response is not None:
            on_response(statuses)
    return dict(
        scenario=name,
        statuses=statuses,
        allowed=statuses.count(200),
        blocked=statuses.count(429),
        synthetic=True,
    )
