import os
from datetime import datetime, timedelta, timezone
from functools import lru_cache

from azure.cosmos import CosmosClient

LOCATIONS = ("dows-lake", "fifth-avenue", "nac")


@lru_cache(maxsize=1)
def get_container():
    client = CosmosClient(os.environ["COSMOS_ENDPOINT"], credential=os.environ["COSMOS_KEY"])
    database = client.get_database_client(os.getenv("COSMOS_DATABASE", "RideauCanalDB"))
    return database.get_container_client(
        os.getenv("COSMOS_AGGREGATION_CONTAINER", "SensorAggregations")
    )


def read_analytics(limit=1):
    """Retrieve the newest aggregation windows for each location."""
    rows = []
    for location in LOCATIONS:
        documents = get_container().query_items(
            query=f"SELECT TOP {limit} * FROM c WHERE c.location = @location ORDER BY c.timestamp DESC",
            parameters=[{"name": "@location", "value": location}],
            partition_key=location,
        )
        rows.extend({key: value for key, value in row.items() if not key.startswith("_")}
                    for row in documents)
    return rows


def get_current():
    # Use the first (newest) record from each location.
    rows = {row["location"]: row for row in read_analytics()}
    now = datetime.now(timezone.utc)
    current = []
    for location in LOCATIONS:
        row = rows.get(location, {"location": location})
        if (not row.get("timestamp")
                or now - datetime.fromisoformat(row["timestamp"]) > timedelta(minutes=10)
                or row.get("safetyStatus") not in ("Safe", "Caution", "Unsafe")):
            row["safetyStatus"] = "Data Unavailable"
        current.append(row)

    # The worst known condition determines the overall status.
    statuses = [row["safetyStatus"] for row in current]
    overall = "Safe"
    for status in ("Unsafe", "Data Unavailable", "Caution"):
        if status in statuses:
            overall = status
            break

    return {"locations": current, "overallStatus": overall}


def get_history():
    # One document per five-minute window, per location.
    now = datetime.now(timezone.utc)
    start = now - timedelta(hours=1)
    return [row for row in read_analytics(13)
            if start <= datetime.fromisoformat(row["timestamp"]) <= now]
