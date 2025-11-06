/**
 * n8n Code Node: Ranking and Grouping Logic
 *
 * This code node processes a payload of EDS (gas station) data and creates 4 groups:
 * 1. Franquiciados - Top K by GNV fidelization compliance
 * 2. Franquiciados - Top K by liquids fidelization compliance
 * 3. Afiliados - Top K by GNV fidelization compliance
 * 4. Afiliados - Top K by liquids fidelization compliance
 */

// Configuration: Set the number of top positions to retrieve
const TOP_K = 10; // Adjust this value as needed

// Get input data from the previous node
const items = $input.all();

// Extract the data array from the input
// Assuming the data comes in items[0].json or directly as items
let data = [];

if (items.length > 0 && items[0].json) {
  // If data is in json property
  if (Array.isArray(items[0].json)) {
    data = items[0].json;
  } else if (items[0].json.data && Array.isArray(items[0].json.data)) {
    data = items[0].json.data;
  } else {
    // If each item is a separate record
    data = items.map(item => item.json);
  }
} else {
  data = items;
}

// Helper function to get top K items by a specific metric
function getTopK(items, sortKey, k) {
  return items
    .filter(item => item[sortKey] !== null && item[sortKey] !== undefined)
    .sort((a, b) => b[sortKey] - a[sortKey])
    .slice(0, k);
}

// Filter data by canal type
const franquiciados = data.filter(item => item.canal === "Franquiciados");
const afiliados = data.filter(item => item.canal === "Afiliados");

// Create the 4 groups
const groups = {
  // Group 1: Franquiciados - Top K by GNV fidelization compliance
  franquiciados_gnv_top: {
    canal: "Franquiciados",
    metric: "porcentaje_de_cumplimiento_fidelizacion_gnv",
    description: "Top performers in GNV fidelization compliance",
    data: getTopK(franquiciados, "porcentaje_de_cumplimiento_fidelizacion_gnv", TOP_K)
  },

  // Group 2: Franquiciados - Top K by liquids fidelization compliance
  franquiciados_liquidos_top: {
    canal: "Franquiciados",
    metric: "porcentaje_de_cumplimiento_fidelizacion_liquidos",
    description: "Top performers in liquids fidelization compliance",
    data: getTopK(franquiciados, "porcentaje_de_cumplimiento_fidelizacion_liquidos", TOP_K)
  },

  // Group 3: Afiliados - Top K by GNV fidelization compliance
  afiliados_gnv_top: {
    canal: "Afiliados",
    metric: "porcentaje_de_cumplimiento_fidelizacion_gnv",
    description: "Top performers in GNV fidelization compliance",
    data: getTopK(afiliados, "porcentaje_de_cumplimiento_fidelizacion_gnv", TOP_K)
  },

  // Group 4: Afiliados - Top K by liquids fidelization compliance
  afiliados_liquidos_top: {
    canal: "Afiliados",
    metric: "porcentaje_de_cumplimiento_fidelizacion_liquidos",
    description: "Top performers in liquids fidelization compliance",
    data: getTopK(afiliados, "porcentaje_de_cumplimiento_fidelizacion_liquidos", TOP_K)
  }
};

// Add summary statistics for each group
Object.keys(groups).forEach(key => {
  const group = groups[key];
  group.count = group.data.length;

  if (group.data.length > 0) {
    const values = group.data.map(item => item[group.metric]);
    group.stats = {
      max: Math.max(...values),
      min: Math.min(...values),
      avg: values.reduce((a, b) => a + b, 0) / values.length
    };
  }
});

// Return the results
// Option 1: Return as a single item with all groups
return [
  {
    json: {
      timestamp: new Date().toISOString(),
      top_k: TOP_K,
      total_records: data.length,
      franquiciados_count: franquiciados.length,
      afiliados_count: afiliados.length,
      groups: groups
    }
  }
];

// Option 2: If you want to return each group as a separate item (uncomment to use)
/*
return [
  { json: { group: "franquiciados_gnv", ...groups.franquiciados_gnv_top } },
  { json: { group: "franquiciados_liquidos", ...groups.franquiciados_liquidos_top } },
  { json: { group: "afiliados_gnv", ...groups.afiliados_gnv_top } },
  { json: { group: "afiliados_liquidos", ...groups.afiliados_liquidos_top } }
];
*/

// Option 3: If you want to return all individual records with their group assignment (uncomment to use)
/*
const output = [];
Object.keys(groups).forEach(groupKey => {
  groups[groupKey].data.forEach(item => {
    output.push({
      json: {
        group: groupKey,
        canal: groups[groupKey].canal,
        metric: groups[groupKey].metric,
        ...item
      }
    });
  });
});
return output;
*/
