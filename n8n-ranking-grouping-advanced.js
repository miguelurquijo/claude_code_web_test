/**
 * n8n Code Node: Advanced Ranking and Grouping Logic
 *
 * Enhanced version with configurable options and additional features:
 * - Dynamic TOP_K configuration
 * - Optional filtering by zone, league, or date
 * - Multiple output format options
 * - Detailed analytics and statistics
 */

// ============================================================================
// CONFIGURATION
// ============================================================================

const config = {
  // Number of top performers to retrieve (can be overridden by input parameter)
  TOP_K: 10,

  // Optional filters (set to null to disable)
  filters: {
    zona: null,           // e.g., "Antioquia" - filter by specific zone
    liga: null,           // e.g., "LIGA A" - filter by league
    fecha_corte: null,    // e.g., "26/10/2025" - filter by cut-off date
    minCompliance: 0.5    // Minimum compliance percentage to include
  },

  // Output format: "single", "grouped", "individual", "analytics"
  outputFormat: "single",

  // Include detailed statistics
  includeStats: true,

  // Sort within each group (true = descending, false = ascending)
  sortDescending: true
};

// ============================================================================
// MAIN LOGIC
// ============================================================================

// Get input data
const items = $input.all();
let data = [];

// Extract data from input
if (items.length > 0 && items[0].json) {
  if (Array.isArray(items[0].json)) {
    data = items[0].json;
  } else if (items[0].json.data && Array.isArray(items[0].json.data)) {
    data = items[0].json.data;
  } else if (items[0].json.config) {
    // Check for configuration override in input
    Object.assign(config, items[0].json.config);
    data = items[0].json.data || items.map(item => item.json);
  } else {
    data = items.map(item => item.json);
  }
}

// Override TOP_K if provided in first item
if (items[0]?.json?.top_k) {
  config.TOP_K = items[0].json.top_k;
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Apply filters to the dataset
 */
function applyFilters(data, filters) {
  return data.filter(item => {
    // Zone filter
    if (filters.zona && item.zona !== filters.zona) {
      return false;
    }

    // Liga filter (check both Liga X and Liga Y)
    if (filters.liga) {
      const hasLiga = item["Liga X"] === filters.liga || item["Liga Y"] === filters.liga;
      if (!hasLiga) return false;
    }

    // Date filter
    if (filters.fecha_corte && item.fecha_corte !== filters.fecha_corte) {
      return false;
    }

    return true;
  });
}

/**
 * Get top K items by a specific metric
 */
function getTopK(items, sortKey, k, descending = true) {
  const filtered = items.filter(item => {
    const value = item[sortKey];
    return value !== null &&
           value !== undefined &&
           !isNaN(value) &&
           value >= config.filters.minCompliance;
  });

  const sorted = filtered.sort((a, b) => {
    return descending ? b[sortKey] - a[sortKey] : a[sortKey] - b[sortKey];
  });

  return sorted.slice(0, k);
}

/**
 * Calculate statistics for a group
 */
function calculateStats(data, metric) {
  if (data.length === 0) {
    return null;
  }

  const values = data.map(item => item[metric]).filter(v => !isNaN(v));

  if (values.length === 0) {
    return null;
  }

  const sorted = [...values].sort((a, b) => a - b);
  const sum = values.reduce((a, b) => a + b, 0);
  const mean = sum / values.length;

  // Calculate standard deviation
  const squaredDiffs = values.map(v => Math.pow(v - mean, 2));
  const variance = squaredDiffs.reduce((a, b) => a + b, 0) / values.length;
  const stdDev = Math.sqrt(variance);

  return {
    count: values.length,
    max: Math.max(...values),
    min: Math.min(...values),
    mean: parseFloat(mean.toFixed(4)),
    median: sorted[Math.floor(sorted.length / 2)],
    stdDev: parseFloat(stdDev.toFixed(4)),
    total: parseFloat(sum.toFixed(4))
  };
}

/**
 * Add rank information to each item in a group
 */
function addRankInfo(data, metric) {
  return data.map((item, index) => ({
    ...item,
    rank: index + 1,
    metric_value: item[metric],
    metric_name: metric
  }));
}

// ============================================================================
// DATA PROCESSING
// ============================================================================

// Apply filters if configured
let filteredData = applyFilters(data, config.filters);

// Separate by canal
const franquiciados = filteredData.filter(item => item.canal === "Franquiciados");
const afiliados = filteredData.filter(item => item.canal === "Afiliados");

// Create the 4 groups with rankings
const groups = {
  franquiciados_gnv: {
    id: "franquiciados_gnv",
    canal: "Franquiciados",
    metric: "porcentaje_de_cumplimiento_fidelizacion_gnv",
    description: "Top performers in GNV fidelization compliance",
    data: getTopK(
      franquiciados,
      "porcentaje_de_cumplimiento_fidelizacion_gnv",
      config.TOP_K,
      config.sortDescending
    )
  },

  franquiciados_liquidos: {
    id: "franquiciados_liquidos",
    canal: "Franquiciados",
    metric: "porcentaje_de_cumplimiento_fidelizacion_liquidos",
    description: "Top performers in liquids fidelization compliance",
    data: getTopK(
      franquiciados,
      "porcentaje_de_cumplimiento_fidelizacion_liquidos",
      config.TOP_K,
      config.sortDescending
    )
  },

  afiliados_gnv: {
    id: "afiliados_gnv",
    canal: "Afiliados",
    metric: "porcentaje_de_cumplimiento_fidelizacion_gnv",
    description: "Top performers in GNV fidelization compliance",
    data: getTopK(
      afiliados,
      "porcentaje_de_cumplimiento_fidelizacion_gnv",
      config.TOP_K,
      config.sortDescending
    )
  },

  afiliados_liquidos: {
    id: "afiliados_liquidos",
    canal: "Afiliados",
    metric: "porcentaje_de_cumplimiento_fidelizacion_liquidos",
    description: "Top performers in liquids fidelization compliance",
    data: getTopK(
      afiliados,
      "porcentaje_de_cumplimiento_fidelizacion_liquidos",
      config.TOP_K,
      config.sortDescending
    )
  }
};

// Add statistics and rank information to each group
Object.keys(groups).forEach(key => {
  const group = groups[key];

  // Add rank information
  group.data = addRankInfo(group.data, group.metric);

  // Add count
  group.count = group.data.length;

  // Add statistics if enabled
  if (config.includeStats) {
    group.stats = calculateStats(group.data, group.metric);
  }
});

// ============================================================================
// OUTPUT GENERATION
// ============================================================================

const metadata = {
  timestamp: new Date().toISOString(),
  top_k: config.TOP_K,
  config: config,
  summary: {
    total_records: data.length,
    filtered_records: filteredData.length,
    franquiciados_count: franquiciados.length,
    afiliados_count: afiliados.length
  }
};

// Generate output based on configured format
let output;

switch (config.outputFormat) {
  case "single":
    // Single item with all groups
    output = [{
      json: {
        ...metadata,
        groups: groups
      }
    }];
    break;

  case "grouped":
    // Four separate items, one per group
    output = Object.keys(groups).map(key => ({
      json: {
        ...metadata,
        group: groups[key]
      }
    }));
    break;

  case "individual":
    // Individual records with group assignment
    output = [];
    Object.keys(groups).forEach(groupKey => {
      groups[groupKey].data.forEach(item => {
        output.push({
          json: {
            timestamp: metadata.timestamp,
            group_id: groupKey,
            group_canal: groups[groupKey].canal,
            group_metric: groups[groupKey].metric,
            ...item
          }
        });
      });
    });
    break;

  case "analytics":
    // Analytics-focused output with only statistics
    output = [{
      json: {
        ...metadata,
        analytics: Object.keys(groups).reduce((acc, key) => {
          acc[key] = {
            id: groups[key].id,
            canal: groups[key].canal,
            metric: groups[key].metric,
            description: groups[key].description,
            count: groups[key].count,
            stats: groups[key].stats,
            top_3: groups[key].data.slice(0, 3).map(item => ({
              rank: item.rank,
              codigo: item.codigo_establecimiento,
              nombre: item.nombre_eds,
              value: item[groups[key].metric]
            }))
          };
          return acc;
        }, {})
      }
    }];
    break;

  default:
    output = [{ json: { ...metadata, groups: groups } }];
}

return output;
