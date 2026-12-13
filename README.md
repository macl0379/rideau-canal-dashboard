# Rideau Canal Monitoring Dashboard

## Student Information
- **Name:** Your Full Name
- **Student ID:** 123456789
- **Course:** CST8916 - Fall 2025

---

## Overview

This dashboard is created to display data that has been sent from three sensors. The dashboard retrieves its data after it has been processed in the Stream Analytics Query and stored in the Cosmos DB.

This data includes device by location, and provides a an aggregation of data collected over a tumbling period of 5 minutes. It uses this data to give a clear indication of whether or not that section of ice is safe to be skating on. This information is updated every 30 seconds. Historical data is also provided and charted to dispay trends over the available period.

Safety data is determined by each sensor and attributed a rating on the followin conditions:

| Status | Conditions |
| --- | --- |
| Safe | Ice thickness of at least 30 cm and surface temperature of -2°C or below. |
| Caution | Ice thickness of at least 25 cm and surface temperature of 0°C or below, where the Safe conditions are not met. |
| Unsafe | Neither the Safe nor Caution conditions are met. |
| Data Unavailable | Current sensor readings are unavailable or outdated. |

### Dashboard features

This dashboard features:

- An overall ice condition tile to indicate the overall state of the canal

- A tile for each sensor displaying the four data points: air temperature, surface temperature, snow accumulation and ice thickness. It also includes an indicator to display what state the ice is in based on the safety requirements:

| Status | Colour |
| --- | --- |
| Safe | Green |
| Caution | Yellow |
| Unsafe | Red |
| Data Unavailable | Grey |

- Historical charts for each measurement, air temperature, surface temperature, snow accumulation and ice thickness. These charts depict the history of each sensor for the given datapoint and express the time period over which they have been found.


### Technologies used

To create this dash board, Python and Flask were used on the backend to provide the API endpoints that the frontend calls to gether recent and historical data. This data is displayed through HTML and CSS by calls made in Javascript. Chart.js is used to display is used to trun the historical data into a graph.

## Prerequisites

This dashboard to be integrated into the system, software, services and configuration settings are needed.

To setup and download the required backend packages, Python 3.12 and a pip packager manager are used to download the required libraries:

- `flask`
- `gunicorn`
- `azure-cosmos`
- `python-dotenv`

The front end calls the Chart.js through a CDN, transfering that workload to the users.

To display the information, this dashboard must be connection to the Azure Cosmos DB and deployed through an Azure App Service.

To generate the data, the [Device Sensor Simulator](https://github.com/macl0379/rideau-canal-sensor-simulation) must be functioning and connected to an IoT Hub. This data will be proccessed and stored through Azure Stream Analytics which places it in the Cosmos DB.

## Installation

1. Fork and clone this [repository](https://github.com/macl0379/rideau-canal-dashboard).

2. Ensure Python 3.12 is downloaded, then create a virtual environment and download the required libraries by calling:

macOS & Linux:

```bash
python3.12 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

Windows:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

## Configuration

These steps are to configure the connection between the dashboard and the processed sensor data stored in Azure Cosmos DB. The rest of the system installation will be covered in the [Submission Repository](https://github.com/macl0379/rideau-canal-monitoring).

1. If not already created, create Azure Resource Group

| Setting | Value |
| --- | --- |
| Subscription | `YOUR_SUBSCRIPTION` |
| Resource group | `YOUR_RESOURCE_GROUP` |
| Region | Canada Central |

2. If not already created, create the Azure Cosmos DB with the following settings

| Setting | Value |
| --- | --- |
| Subscription | `YOUR_SUBSCRIPTION` |
| Resource group | `YOUR_RESOURCE_GROUP` |
| Account name | `YOUR_COSMOS_ACCOUNT` |
| API | Azure Cosmos DB for NoSQL |
| Region | Canada Central |
| Capacity mode | Provisioned throughput |
| Free tier discount | Apply, if available |
| Geo-redundancy | Disabled |
| Multi-region writes | Disabled |
| Public network access | Enabled |
| Authentication | Key-based authentication |
| Consistency level | Session |

3. Create the DB namespace and container with the following settings

| Setting | Value |
| --- | --- |
| Database ID | `RideauCanalDB` |
| Container ID | `SensorAggregations` |
| Partition key | `/location` |
| Throughput mode | Manual |
| Provisioned throughput | 400 RU/s |
| Indexing policy | Default |

4. Create the Storage Account with the following settings

| Setting | Value |
| --- | --- |
| Subscription | `YOUR_SUBSCRIPTION` |
| Resource group | `YOUR_RESOURCE_GROUP` |
| Storage account name | `YOUR_STORAGE_ACCOUNT` |
| Region | Canada Central |
| Preferred storage type | Azure Blob Storage |
| Account type | General-purpose v2 |
| Performance | Standard |
| Redundancy | Locally redundant storage (LRS) |
| Access tier | Hot |
| Hierarchical namespace | Disabled |
| Public network access | Enabled |
| Storage account key access | Enabled |
| Allow Blob anonymous access | Disabled |
| Secure transfer required | Enabled |

5. Create the container inside the Storage account with the following settings

| Setting | Value |
| --- | --- |
| Container name | `historical-data` |
| Anonymous access level | Private |
| Encryption scope | Default |
| Encryption scope override | Default |

5. Access and retrieve the connection variables and record as per the .envv.example file

| Environment Variable | Value |
| --- | --- |
| `COSMOS_ENDPOINT` | `YOUR_COSMOS_ENDPOINT` |
| `COSMOS_KEY` | `YOUR_COSMOS_KEY` |
| `COSMOS_DATABASE` | `RideauCanalDB` |
| `COSMOS_AGGREGATION_CONTAINER` | `SensorAggregations` |
| `AZURE_STORAGE_CONNECTION_STRING` | `YOUR_CONNECTION_STRING` |
| `ANALYTICS_CONTAINER` | `historical-data` |

  ### Deployment to Azure App Service
  
  1. Create an Azure Web App with the following settings:
  
  | Setting | Value |
  | --- | --- |
  | Subscription | `YOUR_SUBSCRIPTION` |
  | Resource group | `YOUR_RESOURCE_GROUP` |
  | Name | `YOUR_WEB_APP` |
  | Publish | Code |
  | Runtime stack | Python 3.12 |
  | Operating system | Linux |
  | Region | Canada Central |
  | App Service Plan | `YOUR_APP_SERVICE_PLAN` |
  | Pricing plan | Free (F1), if available, otherwise Basic (B1) |
  | Public network access | Enabled |
  | Application Insights | Disabled |
  
  2. Once the resource has been deployed, find the Deployment center and connect to your forked github repository using these settings:
  
  | Setting | Value |
  | --- | --- |
  | Source | GitHub |
  | Build provider | GitHub Actions |
  | Organization | `YOUR_GITHUB_USERNAME` |
  | Repository | `rideau-canal-dashboard` |
  | Branch | `main` |
  | Workflow option | Add a workflow |
  | Authentication type | User-assigned identity |
  | Subscription | `YOUR_SUBSCRIPTION` |
  | Identity | Create new identity or select an existing identity |
  
  Then save the settings and ensure the deployment successed.
  
  ### Configuration settings
  
  Environmental variables would need to be used to connect to the Cosmos DB, use what values you recorded when creating the Cosmos DB:
  
  | Environment Variable | Value |
  | --- | --- |
  | `COSMOS_ENDPOINT` | `YOUR_COSMOS_ENDPOINT` |
  | `COSMOS_KEY` | `YOUR_COSMOS_KEY` |
  | `COSMOS_DATABASE` | `RideauCanalDB` |
  | `COSMOS_AGGREGATION_CONTAINER` | `SensorAggregations` |
  | `AZURE_STORAGE_CONNECTION_STRING` | `YOUR_CONNECTION_STRING` |
  | `ANALYTICS_CONTAINER` | `historical-data` |

## API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/` | Returns the dashboard. |
| GET | `/dashboard` | Returns the dashboard. |
| GET | `/api/current` | Returns the most recent aggregated sensor readings for each location and the overall safety status. |
| GET | `/api/history` | Returns the aggregated sensor readings from each location within the last hour. |
| GET | `/api/archive` | Returns the aggregated sensor readings from each location stored in the `historical-data`. |

### Example Requests and Responses

| Request | Example Response
| --- | --- |
| `/api/current` | 
```json
{
  "locations": [
    {
      "location": "dows-lake",
      "avgIceThickness": 34.12,
      "safetyStatus": "Safe"
    },
    {
      "location": "fifth-avenue",
      "avgIceThickness": 27.43,
      "safetyStatus": "Caution"
    },
    {
      "location": "nac",
      "avgIceThickness": 22.15,
      "safetyStatus": "Unsafe"
    }
  ],
  "overallStatus": "Unsafe"
}
``` |
| `http
GET /api/history
` | This is an example of one object included in the array that would be passed 
```json
[
  {
    "id": "dows-lake-2026-12-12T19:00:00Z",
    "location": "dows-lake",
    "timestamp": "2026-12-12T19:00:00Z",
    "avgIceThickness": 34.12,
    "minIceThickness": 32.15,
    "maxIceThickness": 35.87,
    "avgSurfaceTemperature": -4.52,
    "minSurfaceTemperature": -5.87,
    "maxSurfaceTemperature": -3.12,
    "maxSnowAccumulation": 5.82,
    "avgExternalTemperature": -6.23,
    "readingCount": 30,
    "safetyStatus": "Safe"
  }
]
```
|




## Troubleshooting

Common issues and fixes when deploying an Azure Web App and connecting a Cosmos DB:

- Ensure the correct Python is set as runtime
- Ensure all environment variables are properly assigned for the Cosmos DB connection and storage account
- Ensure that the deployment of the repository has succeceded

For this project, you also want to ensure that the sensor simulator is running and the Stream Analytics is taking data from the IoT hub and publishing it to the CosmosDB and container.

One encouter I ran into was is calling on Chart.js through a CDN. I was calling on Chart.js before calling on the dashboard.js. To fix this, it was a simple change of where the script is called. 

## AI Disclosure

ChatGPT was used to help modify code used originally in Assignment #2 and for querying any troubleshooting.

T