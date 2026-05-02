// Analytics and Anomaly Detection Service

/**
 * Detect anomalies in blockchain records
 */
export const detectAnomalies = (records) => {
  const anomalies = [];

  // 1. Detect duplicate wallet addresses (same address, multiple transactions)
  const addressFrequency = {};
  records.forEach(record => {
    const addr = record.recordedBy.toLowerCase();
    addressFrequency[addr] = (addressFrequency[addr] || 0) + 1;
  });

  Object.entries(addressFrequency).forEach(([address, count]) => {
    if (count > 2) { // Lowered from 3 to 2 for easier testing
      anomalies.push({
        type: 'high_frequency_address',
        severity: count > 4 ? 'high' : 'medium',
        message: `Address ${address.slice(0, 10)}... has ${count} transactions ${count > 4 ? '(high activity - possible automation)' : '(moderate activity)'}`,
        address,
        count,
        records: records.filter(r => r.recordedBy.toLowerCase() === address)
      });
    }
  });

  // 2. Detect same location appearing too frequently
  const locationFrequency = {};
  records.forEach(record => {
    const loc = record.location.toLowerCase();
    locationFrequency[loc] = (locationFrequency[loc] || 0) + 1;
  });

  Object.entries(locationFrequency).forEach(([location, count]) => {
    if (count > 3) { // Lowered from 5 to 3 for easier testing
      anomalies.push({
        type: 'high_frequency_location',
        severity: count > 5 ? 'medium' : 'low',
        message: `Location "${location}" appears ${count} times (${count > 5 ? 'high concentration' : 'possible concentration'})`,
        location,
        count,
        records: records.filter(r => r.location.toLowerCase() === location)
      });
    }
  });

  // 3. Detect unusual quantities (outliers)
  const quantities = records.map(r => Math.abs(r.quantity)).filter(q => q > 0);
  if (quantities.length > 0) {
    const avg = quantities.reduce((a, b) => a + b, 0) / quantities.length;
    const stdDev = Math.sqrt(
      quantities.reduce((sq, n) => sq + Math.pow(n - avg, 2), 0) / quantities.length
    );

    records.forEach(record => {
      const qty = Math.abs(record.quantity);
      if (qty > 0) {
        const zScore = Math.abs((qty - avg) / stdDev);
        
        if (zScore > 2) { // More than 2 standard deviations
          anomalies.push({
            type: 'unusual_quantity',
            severity: zScore > 3 ? 'high' : 'medium',
            message: `Unusual quantity: ${qty} (${zScore > 3 ? 'extremely' : 'significantly'} different from average ${avg.toFixed(0)})`,
            record,
            quantity: qty,
            average: avg,
            zScore: zScore.toFixed(2)
          });
        }
      }
    });
  }

  // 4. Detect rapid transactions from same address (within short time)
  const addressTransactions = {};
  records.forEach(record => {
    const addr = record.recordedBy.toLowerCase();
    if (!addressTransactions[addr]) {
      addressTransactions[addr] = [];
    }
    addressTransactions[addr].push(record);
  });

  Object.entries(addressTransactions).forEach(([address, txs]) => {
    if (txs.length >= 2) {
      // Sort by timestamp
      const sorted = [...txs].sort((a, b) => a.timestamp - b.timestamp);
      
      for (let i = 1; i < sorted.length; i++) {
        const timeDiff = sorted[i].timestamp - sorted[i - 1].timestamp;
        const hoursDiff = timeDiff / 3600;
        
        if (hoursDiff < 1) { // Less than 1 hour between transactions
          anomalies.push({
            type: 'rapid_transactions',
            severity: 'high',
            message: `Rapid transactions from ${address.slice(0, 10)}... (${Math.round(hoursDiff * 60)} minutes apart)`,
            address,
            timeDiff: hoursDiff,
            records: [sorted[i - 1], sorted[i]]
          });
        }
      }
    }
  });

  // 5. Detect negative quantities (outgoing) without prior positive (incoming)
  const actorBalances = {};
  records.forEach(record => {
    const key = `${record.recordedBy}_${record.item}`;
    actorBalances[key] = (actorBalances[key] || 0) + record.quantity;
  });

  Object.entries(actorBalances).forEach(([key, balance]) => {
    if (balance < 0) {
      const [address, item] = key.split('_');
      anomalies.push({
        type: 'negative_balance',
        severity: 'high',
        message: `Negative balance for ${item} at ${address.slice(0, 10)}... (sent more than received)`,
        address,
        item,
        balance
      });
    }
  });

  return anomalies;
};

/**
 * Generate statistics from records
 */
export const generateStatistics = (records) => {
  const stats = {
    totalRecords: records.length,
    uniqueActors: new Set(records.map(r => r.recordedBy)).size,
    uniqueLocations: new Set(records.map(r => r.location)).size,
    uniqueItems: new Set(records.map(r => r.item)).size,
    totalQuantity: records.reduce((sum, r) => sum + Math.abs(r.quantity), 0),
    averageQuantity: 0,
    byActorType: {},
    byStatus: {},
    timeRange: { earliest: null, latest: null }
  };

  // Calculate average
  if (records.length > 0) {
    stats.averageQuantity = Math.round(stats.totalQuantity / records.length);
  }

  // Group by actor type
  records.forEach(record => {
    stats.byActorType[record.actorType] = (stats.byActorType[record.actorType] || 0) + 1;
    stats.byStatus[record.status] = (stats.byStatus[record.status] || 0) + 1;
  });

  // Time range
  if (records.length > 0) {
    const timestamps = records.map(r => r.timestamp).sort((a, b) => a - b);
    stats.timeRange.earliest = timestamps[0];
    stats.timeRange.latest = timestamps[timestamps.length - 1];
  }

  return stats;
};

/**
 * Get top actors by transaction count
 */
export const getTopActors = (records, limit = 5) => {
  const actorCounts = {};
  
  records.forEach(record => {
    const addr = record.recordedBy;
    if (!actorCounts[addr]) {
      actorCounts[addr] = {
        address: addr,
        count: 0,
        actorType: record.actorType,
        totalQuantity: 0
      };
    }
    actorCounts[addr].count++;
    actorCounts[addr].totalQuantity += Math.abs(record.quantity);
  });

  return Object.values(actorCounts)
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
};

/**
 * Get severity color for anomalies
 */
export const getSeverityColor = (severity) => {
  const colors = {
    low: 'var(--amber)',
    medium: 'var(--coral)',
    high: 'var(--red, #ef4444)'
  };
  return colors[severity] || 'var(--muted)';
};

/**
 * Get severity icon for anomalies
 */
export const getSeverityIcon = (severity) => {
  const icons = {
    low: '⚠️',
    medium: '🔶',
    high: '🚨'
  };
  return icons[severity] || '⚠️';
};

// Made with Bob
