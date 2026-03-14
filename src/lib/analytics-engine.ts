export interface DatasetMetadata {
  [key: string]: {
    dataType: 'string' | 'numeric' | 'datetime';
    analyticalRole: 'dimension' | 'measure' | 'time';
    stats: any;
    sampleValues: any[];
  };
}

export interface Dataset {
  id: string;
  name: string;
  format: 'json' | 'csv';
  data: any[];
  metadata: DatasetMetadata;
  createdAt: string;
  rowCount: number;
}

export const profileSchema = (data: any[]): DatasetMetadata => {
  if (!data || data.length === 0) return {};
  const columns = Object.keys(data[0]);
  const metadata: DatasetMetadata = {};

  columns.forEach(col => {
    const values = data.map(row => row[col]).filter(v => v != null && v !== '');
    const sample = values.slice(0, 100);
    let dataType: 'string' | 'numeric' | 'datetime' = 'string';
    let analyticalRole: 'dimension' | 'measure' | 'time' = 'dimension';
    const numericCount = sample.filter(v => !isNaN(parseFloat(v))).length;
    const dateCount = sample.filter(v => !isNaN(Date.parse(v))).length;

    if (numericCount / sample.length > 0.8) {
      dataType = 'numeric';
      analyticalRole = 'measure';
    } else if (dateCount / sample.length > 0.8) {
      dataType = 'datetime';
      analyticalRole = 'time';
    }

    let stats = {};
    if (dataType === 'numeric') {
      const nums = values.map(v => parseFloat(v)).filter(n => !isNaN(n));
      stats = {
        min: Math.min(...nums),
        max: Math.max(...nums),
        avg: nums.reduce((a, b) => a + b, 0) / nums.length,
        sum: nums.reduce((a, b) => a + b, 0)
      };
    } else {
      const unique = new Set(values);
      stats = {
        uniqueCount: unique.size,
        cardinality: unique.size / values.length
      };
    }

    metadata[col] = {
      dataType,
      analyticalRole,
      stats,
      sampleValues: sample.slice(0, 5)
    };
  });

  return metadata;
};

export const runAnalytics = (data: any[], dimensions: string[], measures: string[], aggregation: string) => {
  const grouped: Record<string, any> = {};

  data.forEach(row => {
    const key = dimensions.map(dim => row[dim]).join('|');
    if (!grouped[key]) {
      grouped[key] = {
        dimensions: dimensions.reduce((obj: Record<string, any>, dim) => {
          obj[dim] = row[dim];
          return obj;
        }, {}),
        measures: {}
      };
      measures.forEach(m => {
        grouped[key].measures[m] = [];
      });
    }
    measures.forEach(m => {
      const val = parseFloat(row[m]);
      if (!isNaN(val)) {
        grouped[key].measures[m].push(val);
      }
    });
  });

  return Object.values(grouped).map(group => {
    const result = { ...group.dimensions };
    measures.forEach(measure => {
      const values = group.measures[measure];
      switch (aggregation) {
        case 'SUM': result[`${measure}_sum`] = values.length ? values.reduce((a: number, b: number) => a + b, 0) : 0; break;
        case 'AVG': result[`${measure}_avg`] = values.length ? (values.reduce((a: number, b: number) => a + b, 0) / values.length) : 0; break;
        case 'COUNT': result[`${measure}_count`] = values.length; break;
        case 'MIN': result[`${measure}_min`] = values.length ? Math.min(...values) : null; break;
        case 'MAX': result[`${measure}_max`] = values.length ? Math.max(...values) : null; break;
        default: result[measure] = values.length;
      }
    });
    return result;
  });
};

export const runTimeSeries = (data: any[], timeField: string, measure: string, aggregation: string, granularity: string) => {
  const grouped: Record<string, any[]> = {};

  data.forEach(row => {
    const dateVal = new Date(row[timeField]);
    if (isNaN(dateVal.getTime())) return;
    let key;
    switch (granularity) {
      case 'monthly': key = `${dateVal.getFullYear()}-${String(dateVal.getMonth() + 1).padStart(2, '0')}`; break;
      case 'yearly': key = dateVal.getFullYear().toString(); break;
      default: key = dateVal.toISOString().split('T')[0];
    }
    if (!grouped[key]) grouped[key] = [];
    const val = parseFloat(row[measure]);
    if (!isNaN(val)) grouped[key].push(val);
  });

  return Object.entries(grouped)
    .map(([date, values]) => {
      let result: any = { date };
      switch (aggregation) {
        case 'SUM': result.value = values.length ? values.reduce((a, b) => a + b, 0) : 0; break;
        case 'AVG': result.value = values.length ? (values.reduce((a, b) => a + b, 0) / values.length) : 0; break;
        case 'COUNT': result.value = values.length; break;
        case 'MIN': result.value = values.length ? Math.min(...values) : null; break;
        case 'MAX': result.value = values.length ? Math.max(...values) : null; break;
        default: result.value = values.length;
      }
      return result;
    })
    .sort((a, b) => a.date.localeCompare(b.date));
};

export const parseFile = async (file: File): Promise<{ data: any[], format: 'json' | 'csv' }> => {
  const text = await file.text();
  let data, format: 'json' | 'csv';

  try {
    data = JSON.parse(text);
    format = 'json';
    if (!Array.isArray(data)) {
      data = [data];
    }
  } catch {
    format = 'csv';
    const lines = text.trim().split('\n');
    const headers = lines[0].split(',').map(h => h.trim());
    data = lines.slice(1).map(line => {
      const values = line.split(',').map(v => v.trim());
      return headers.reduce((obj: Record<string, any>, header, i) => {
        obj[header] = values[i];
        return obj;
      }, {});
    });
  }
  return { data, format };
};
