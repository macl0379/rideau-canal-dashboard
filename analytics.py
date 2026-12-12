# Built with ChatGPT

import os
import json
# Include blob storage library for prebuilt functionalities
from azure.storage.blob import BlobServiceClient


def read_analytics(prefix, limit=20):
# connect to blob storage account
    service = BlobServiceClient.from_connection_string(
        os.environ["AZURE_STORAGE_CONNECTION_STRING"]
    )

# get containers from account and get list of blobs that are matching the routes request
    container = service.get_container_client(
        os.environ.get(
            "ANALYTICS_CONTAINER",
            "analytics-output"
        )
    )
    rows = []

    blobs = list(
        container.list_blobs(name_starts_with=prefix)
    )

# sort blobs based on time modified -> newest
    blobs.sort(
        key=lambda blob: blob.last_modified,
        reverse=True
    )
# select the first 5 blobs and decode
    for blob in blobs[:5]:
        content = (
            container
            .download_blob(blob.name)
            .readall()
            .decode("utf-8")
        )
# remove any empty lines and add lines to JSON
        for line in content.splitlines():
            if line.strip():
                rows.append(json.loads(line))

# find the most recent analytic windows

    rows.sort(
        key=lambda row: row.get("windowEnd", ""),
        reverse=True
    )

    return rows[:limit]