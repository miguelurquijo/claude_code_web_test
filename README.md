# n8n Ranking and Grouping Logic

This repository contains an n8n code node that processes EDS (gas station) performance data and creates ranked groups based on fidelization compliance metrics.

## Overview

The code processes a payload of gas station data and creates **4 distinct groups**:

1. **Franquiciados - GNV**: Top K performers by GNV fidelization compliance
2. **Franquiciados - Liquidos**: Top K performers by liquids fidelization compliance
3. **Afiliados - GNV**: Top K performers by GNV fidelization compliance
4. **Afiliados - Liquidos**: Top K performers by liquids fidelization compliance

## Input Data Structure

The code expects input data with the following structure:

```json
{
  "row_number": 16,
  "fecha_corte": "26/10/2025",
  "zona": "Antioquia",
  "codigo_establecimiento": "EDS3126",
  "nombre_eds": "EDS TERPEL TRANVIA",
  "Liga X": "LIGA A",
  "Liga Y": "",
  "canal": "Franquiciados",
  "meta_fidelizacion_líquidos": 0.81,
  "porcentaje_fidelizacion_liquidos": 0.8,
  "porcentaje_de_cumplimiento_fidelizacion_liquidos": 0.99,
  "posicion_fidelizacion_liquidos": 5,
  "meta_fidelizacion_gnv": 0.81,
  "porcentaje_fidelizacion_gnv": 0.73,
  "porcentaje_de_cumplimiento_fidelizacion_gnv": 0.91,
  "posicion_fidelizacion_gnv": 10,
  "meta_referidos": 180,
  "referidos": 141,
  "porcentaje_de_cumplimiento_referidos": 0.78,
  "posicion_referidos": 2,
  "jefe_de_zona": "Paola Zapata",
  "ranking_id": "Antioquia-LIGA A-Franquiciados",
  "ranking_url": "",
  "ranking_gnv": "https://tinyurl.com/3cy5hyxt",
  "ranking_referidos": ""
}
```

## Key Fields

- **canal**: Channel type - "Franquiciados" or "Afiliados"
- **porcentaje_de_cumplimiento_fidelizacion_gnv**: GNV fidelization compliance percentage (used for sorting)
- **porcentaje_de_cumplimiento_fidelizacion_liquidos**: Liquids fidelization compliance percentage (used for sorting)

## Configuration

The `TOP_K` variable at the top of the code controls how many top performers to retrieve for each group:

```javascript
const TOP_K = 10; // Adjust this value as needed
```

## How to Use in n8n

### Step 1: Add a Code Node

1. In your n8n workflow, add a **Code** node
2. Set the language to **JavaScript**
3. Copy the contents of `n8n-ranking-grouping.js` into the code editor

### Step 2: Configure Input

Make sure your previous node outputs data in one of these formats:
- An array of objects directly
- An object with a `data` property containing the array
- Multiple items where each item contains one record

### Step 3: Choose Output Format

The code provides three output options (see comments in the code):

#### Option 1: Single Item with All Groups (Default)
Returns one item containing all groups and metadata:
```json
{
  "timestamp": "2025-11-06T...",
  "top_k": 10,
  "total_records": 150,
  "franquiciados_count": 80,
  "afiliados_count": 70,
  "groups": {
    "franquiciados_gnv_top": {...},
    "franquiciados_liquidos_top": {...},
    "afiliados_gnv_top": {...},
    "afiliados_liquidos_top": {...}
  }
}
```

#### Option 2: Separate Items per Group
Returns 4 items, one for each group

#### Option 3: Individual Records with Group Assignment
Returns each record as a separate item with group information attached

## Output Structure

Each group contains:

```json
{
  "canal": "Franquiciados",
  "metric": "porcentaje_de_cumplimiento_fidelizacion_gnv",
  "description": "Top performers in GNV fidelization compliance",
  "count": 10,
  "stats": {
    "max": 0.99,
    "min": 0.85,
    "avg": 0.92
  },
  "data": [
    {
      // Full record data for each top performer
    }
  ]
}
```

## Example Workflow

```
HTTP Request / Webhook
  ↓
(Optional) Data Transformation
  ↓
Code Node (This Script)
  ↓
Process Groups (Switch, IF, etc.)
  ↓
Send Notifications / Update Database
```

## Sorting Logic

- Data is sorted in **descending order** (highest compliance percentage first)
- Only records with non-null values for the sorting metric are included
- The top K records are selected after sorting

## Customization

You can customize the code to:
- Change the `TOP_K` value
- Add additional filters (by zone, league, etc.)
- Modify the sorting logic
- Include additional metrics in the output
- Add more grouping criteria

## Testing

See `test-example.json` for a sample input payload you can use to test the code.

## Support

For issues or questions about this implementation, please open an issue in this repository.
