# Usage Guide: Basic vs Advanced Versions

This guide helps you choose between the basic and advanced versions of the n8n ranking and grouping code.

## Quick Comparison

| Feature | Basic Version | Advanced Version |
|---------|---------------|------------------|
| **File** | `n8n-ranking-grouping.js` | `n8n-ranking-grouping-advanced.js` |
| **Complexity** | Simple and straightforward | Feature-rich with options |
| **Configuration** | Fixed TOP_K value | Dynamic configuration |
| **Filtering** | None | Zone, league, date, min compliance |
| **Output Formats** | 3 options (commented) | 4 formats (switchable) |
| **Statistics** | Basic (max, min, avg) | Advanced (median, std dev, etc.) |
| **Best For** | Quick implementation | Production use with flexibility |

## Basic Version (`n8n-ranking-grouping.js`)

### When to Use
- Simple use case with consistent requirements
- Learning or prototyping
- Don't need filtering or dynamic configuration
- Want minimal code to maintain

### Configuration
```javascript
const TOP_K = 10; // Only configuration needed
```

### Output Options
Choose one by uncommenting in the code:
1. **Single item** with all groups (default)
2. **Four items**, one per group
3. **Individual records** with group assignment

### Example
```javascript
// Just set TOP_K and run
const TOP_K = 10;
// Rest of the code handles everything
```

## Advanced Version (`n8n-ranking-grouping-advanced.js`)

### When to Use
- Need filtering by zone, league, or date
- Want configurable output formats
- Need detailed statistics and analytics
- Production environment with changing requirements
- Need to adjust TOP_K dynamically via input

### Configuration Object
```javascript
const config = {
  TOP_K: 10,

  filters: {
    zona: null,           // Filter by zone
    liga: null,           // Filter by league
    fecha_corte: null,    // Filter by date
    minCompliance: 0.5    // Minimum compliance threshold
  },

  outputFormat: "single", // "single", "grouped", "individual", "analytics"
  includeStats: true,     // Include detailed statistics
  sortDescending: true    // Sort order
};
```

### Output Formats

#### 1. Single (Default)
One item containing all groups and metadata:
```json
{
  "timestamp": "2025-11-06T...",
  "top_k": 10,
  "config": {...},
  "summary": {...},
  "groups": {
    "franquiciados_gnv": {...},
    "franquiciados_liquidos": {...},
    "afiliados_gnv": {...},
    "afiliados_liquidos": {...}
  }
}
```

#### 2. Grouped
Four separate items, one per group:
```json
[
  { "group": { "id": "franquiciados_gnv", ... } },
  { "group": { "id": "franquiciados_liquidos", ... } },
  { "group": { "id": "afiliados_gnv", ... } },
  { "group": { "id": "afiliados_liquidos", ... } }
]
```

#### 3. Individual
Each record as a separate item:
```json
[
  {
    "group_id": "franquiciados_gnv",
    "rank": 1,
    "codigo_establecimiento": "EDS3126",
    ...all record fields
  },
  ...
]
```

#### 4. Analytics
Statistics-focused output:
```json
{
  "analytics": {
    "franquiciados_gnv": {
      "count": 10,
      "stats": {
        "mean": 0.95,
        "median": 0.94,
        "stdDev": 0.03,
        ...
      },
      "top_3": [...]
    },
    ...
  }
}
```

### Dynamic Configuration via Input

You can override configuration by sending it in the input:

```json
{
  "config": {
    "TOP_K": 15,
    "filters": {
      "zona": "Antioquia",
      "minCompliance": 0.8
    },
    "outputFormat": "analytics"
  },
  "data": [
    // Your data array
  ]
}
```

## Common Use Cases

### Use Case 1: Simple Top 10 Report
**Version**: Basic
```javascript
// Just set TOP_K and go
const TOP_K = 10;
```

### Use Case 2: Zone-Specific Analysis
**Version**: Advanced
```javascript
const config = {
  TOP_K: 10,
  filters: {
    zona: "Antioquia",
    minCompliance: 0.7
  },
  outputFormat: "analytics"
};
```

### Use Case 3: Dynamic Reporting Dashboard
**Version**: Advanced
```javascript
// Accept configuration from previous node
// Input structure:
{
  "config": {
    "TOP_K": 20,
    "outputFormat": "individual"
  },
  "data": [...]
}
```

### Use Case 4: Multi-Channel Processing
**Version**: Advanced with "grouped" output
```javascript
const config = {
  TOP_K: 10,
  outputFormat: "grouped" // Each group processed separately
};
// Use with n8n Switch node to route each group differently
```

## Statistics Available

### Basic Version
- `max`: Highest value
- `min`: Lowest value
- `avg`: Average value

### Advanced Version
- `count`: Number of items
- `max`: Highest value
- `min`: Lowest value
- `mean`: Average value
- `median`: Middle value
- `stdDev`: Standard deviation
- `total`: Sum of all values

## Migration from Basic to Advanced

If you start with Basic and later need Advanced features:

1. Replace the code with Advanced version
2. Set `outputFormat: "single"` to maintain same output structure
3. Leave all filters as `null` initially
4. Gradually enable features as needed

## Performance Considerations

### Basic Version
- ✓ Faster execution for simple cases
- ✓ Lower memory usage
- ✓ Easier to debug

### Advanced Version
- ✓ More efficient filtering
- ✓ Better for large datasets with filters
- ✓ Statistics calculated once and cached
- ⚠ Slightly higher memory usage due to features

## Examples

### Example 1: Top 5 from Antioquia Only

**Advanced Version**:
```javascript
const config = {
  TOP_K: 5,
  filters: {
    zona: "Antioquia"
  },
  outputFormat: "single"
};
```

### Example 2: High Performers Analysis

**Advanced Version**:
```javascript
const config = {
  TOP_K: 20,
  filters: {
    minCompliance: 0.9 // Only 90%+ compliance
  },
  outputFormat: "analytics",
  includeStats: true
};
```

### Example 3: Individual Records for Database Insert

**Advanced Version**:
```javascript
const config = {
  TOP_K: 10,
  outputFormat: "individual"
};
// Each item can be inserted into database separately
```

## Troubleshooting

### Issue: No results in a group
**Solution**: Check `minCompliance` threshold - it might be filtering out records

### Issue: TOP_K not being respected
**Solution**: Check if you have enough records matching the filters

### Issue: Statistics showing null
**Solution**: Ensure records have valid numeric values for the metric

### Issue: Configuration not being applied
**Solution**: In Advanced version, check the config object structure matches expected format

## Best Practices

1. **Start Simple**: Use Basic version first, migrate to Advanced when needed
2. **Test Filters**: Always test with `minCompliance: 0` first to ensure data is flowing
3. **Output Format**: Choose format based on what the next node expects
4. **Statistics**: Only enable if you need them (small performance impact)
5. **TOP_K**: Set realistic values - very large TOP_K may impact performance

## Support

For questions or issues:
1. Check this guide first
2. Review the example data in `test-example.json`
3. Test with a small dataset first
4. Open an issue in the repository

## Next Steps

- Review `README.md` for general overview
- Check `test-example.json` for sample data structure
- Copy appropriate version into your n8n Code node
- Adjust configuration for your use case
- Test with sample data before production use
