import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import * as blockchainService from '../services/blockchainService';
import * as analyticsService from '../services/analyticsService';

export default function Auditor() {
  const navigate = useNavigate();
  const [account, setAccount] = useState(null);
  const [loading, setLoading] = useState(false);
  const [txStatus, setTxStatus] = useState(null);
  const [searchId, setSearchId] = useState('');
  const [auditRecords, setAuditRecords] = useState([]);
  const [anomalies, setAnomalies] = useState([]);
  const [statistics, setStatistics] = useState(null);
  const [showAnomalies, setShowAnomalies] = useState(true);

  useEffect(() => {
    // Check if wallet is already connected
    const checkConnection = async () => {
      const currentAccount = await blockchainService.getCurrentAccount();
      if (currentAccount) {
        setAccount(currentAccount);
        await loadAllRecords();
      }
    };
    checkConnection();

    // Listen for account changes
    blockchainService.onAccountsChanged((accounts) => {
      if (accounts.length > 0) {
        setAccount(accounts[0]);
        loadAllRecords();
        setTxStatus({ type: 'success', msg: 'Account changed successfully!' });
      } else {
        setAccount(null);
        setAuditRecords([]);
        setTxStatus({ type: 'error', msg: 'Wallet disconnected' });
      }
    });
  }, []);

  const loadAllRecords = async () => {
    setLoading(true);
    const result = await blockchainService.getAllRecords();
    
    if (result.success) {
      // Map blockchain records to audit format
      const formattedRecords = result.records.map(record => ({
        id: record.id,
        donationId: record.id.toString(),
        item: record.item,
        quantity: Math.abs(record.quantity),
        rawQuantity: record.quantity,
        status: record.status,
        actor: record.actorType,
        actorType: record.actorType,
        location: record.location,
        timestamp: blockchainService.formatTimestamp(record.timestamp),
        rawTimestamp: record.timestamp,
        txHash: record.recordedBy.slice(0, 10) + '...' + record.recordedBy.slice(-6),
        fullAddress: record.recordedBy,
        recordedBy: record.recordedBy
      }));
      setAuditRecords(formattedRecords);
      
      // Detect anomalies
      const detectedAnomalies = analyticsService.detectAnomalies(result.records);
      setAnomalies(detectedAnomalies);
      
      // Generate statistics
      const stats = analyticsService.generateStatistics(result.records);
      setStatistics(stats);
    } else {
      setTxStatus({ type: 'error', msg: 'Failed to load records from blockchain' });
    }
    setLoading(false);
  };

  const connectWallet = async () => {
    setLoading(true);
    setTxStatus(null);
    
    const result = await blockchainService.connectWallet();
    
    if (result.success) {
      setAccount(result.address);
      setTxStatus({ type: 'success', msg: 'Wallet connected successfully!' });
      await loadAllRecords();
    } else {
      setTxStatus({ type: 'error', msg: result.error });
    }
    
    setLoading(false);
  };

  const getStatusColor = (status) => {
    const colors = {
      'Donated': 'var(--purple)',
      'Received by NGO': 'var(--green)',
      'In Transit': 'var(--amber)',
      'Delivered': 'var(--green)'
    };
    return colors[status] || 'var(--muted)';
  };

  const filteredRecords = searchId 
    ? auditRecords.filter(record => 
        record.donationId.toLowerCase().includes(searchId.toLowerCase()) ||
        record.item.toLowerCase().includes(searchId.toLowerCase())
      )
    : auditRecords;

  return (
    <div className="page">
      <div className="walletbar">
        <button className="back-btn" onClick={() => navigate('/')}>
          ← Back
        </button>
        <div className="role-tag" style={{ background: 'var(--lilac)22', color: 'var(--lilac)' }}>
          🔍 AUDITOR
        </div>
        {!account ? (
          <button className="connect-btn" onClick={connectWallet} disabled={loading}>
            {loading ? 'Connecting...' : '🦊 Connect Wallet'}
          </button>
        ) : (
          <div className="wallet-pill">
            <div className="wallet-dot" style={{ background: 'var(--green)' }}></div>
            {account.slice(0, 6)}...{account.slice(-4)}
          </div>
        )}
      </div>

      <div className="page-content">
        <div className="page-header">
          <div className="page-icon">🔍</div>
          <div>
            <h2>Auditor Portal</h2>
            <p>View complete supply chain audit trail and verify transactions</p>
          </div>
        </div>

        {!account && (
          <div className="alert-box" style={{ '--c': 'var(--amber)' }}>
            Please connect your MetaMask wallet to continue
          </div>
        )}

        {txStatus && (
          <div className={`tx-status tx-${txStatus.type}`}>
            <div>{txStatus.msg}</div>
          </div>
        )}

        {anomalies.length > 0 && showAnomalies && (
          <div className="form-card" style={{ background: 'var(--red, #ef4444)11', borderColor: 'var(--red, #ef4444)33' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ margin: 0, color: 'var(--red, #ef4444)' }}>
                🚨 Anomalies Detected ({anomalies.length})
              </h3>
              <button
                onClick={() => setShowAnomalies(false)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--muted)',
                  cursor: 'pointer',
                  fontSize: '20px'
                }}
              >
                ✕
              </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {anomalies.map((anomaly, index) => (
                <div
                  key={index}
                  style={{
                    padding: '12px',
                    background: 'var(--bg1)',
                    border: `1px solid ${analyticsService.getSeverityColor(anomaly.severity)}33`,
                    borderRadius: '8px',
                    display: 'flex',
                    gap: '12px',
                    alignItems: 'flex-start'
                  }}
                >
                  <div style={{ fontSize: '20px' }}>
                    {analyticsService.getSeverityIcon(anomaly.severity)}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{
                      fontWeight: 600,
                      color: analyticsService.getSeverityColor(anomaly.severity),
                      marginBottom: '4px',
                      textTransform: 'uppercase',
                      fontSize: '11px',
                      letterSpacing: '0.5px'
                    }}>
                      {anomaly.severity} SEVERITY - {anomaly.type.replace(/_/g, ' ')}
                    </div>
                    <div style={{ color: 'var(--text)' }}>{anomaly.message}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {!showAnomalies && anomalies.length > 0 && (
          <button
            onClick={() => setShowAnomalies(true)}
            className="btn-primary"
            style={{ '--c': 'var(--red, #ef4444)', marginBottom: '1rem', width: '100%' }}
          >
            🚨 Show {anomalies.length} Detected Anomalies
          </button>
        )}

        <div className="stats-row">
          <div className="stat-card" style={{ '--c': 'var(--lilac)' }}>
            <div className="stat-num">{loading ? '...' : auditRecords.length}</div>
            <div className="stat-label">TOTAL RECORDS</div>
          </div>
          <div className="stat-card" style={{ '--c': 'var(--green)' }}>
            <div className="stat-num">
              {loading ? '...' : auditRecords.filter(r => r.status.includes('Delivered') || r.status.includes('Received')).length}
            </div>
            <div className="stat-label">COMPLETED</div>
          </div>
          <div className="stat-card" style={{ '--c': 'var(--amber)' }}>
            <div className="stat-num">
              {loading ? '...' : auditRecords.filter(r => r.status === 'In Transit').length}
            </div>
            <div className="stat-label">IN TRANSIT</div>
          </div>
        </div>

        {statistics && (
          <div className="form-card">
            <h3>📊 Supply Chain Statistics</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px' }}>
              <div style={{ padding: '12px', background: 'var(--bg2)', borderRadius: '8px' }}>
                <div style={{ fontSize: '24px', fontWeight: 700, color: 'var(--lilac)' }}>
                  {statistics.uniqueActors}
                </div>
                <div style={{ fontSize: '12px', color: 'var(--muted)', marginTop: '4px' }}>
                  Unique Actors
                </div>
              </div>
              <div style={{ padding: '12px', background: 'var(--bg2)', borderRadius: '8px' }}>
                <div style={{ fontSize: '24px', fontWeight: 700, color: 'var(--green)' }}>
                  {statistics.uniqueItems}
                </div>
                <div style={{ fontSize: '12px', color: 'var(--muted)', marginTop: '4px' }}>
                  Item Types
                </div>
              </div>
              <div style={{ padding: '12px', background: 'var(--bg2)', borderRadius: '8px' }}>
                <div style={{ fontSize: '24px', fontWeight: 700, color: 'var(--amber)' }}>
                  {statistics.uniqueLocations}
                </div>
                <div style={{ fontSize: '12px', color: 'var(--muted)', marginTop: '4px' }}>
                  Locations
                </div>
              </div>
              <div style={{ padding: '12px', background: 'var(--bg2)', borderRadius: '8px' }}>
                <div style={{ fontSize: '24px', fontWeight: 700, color: 'var(--purple)' }}>
                  {statistics.averageQuantity}
                </div>
                <div style={{ fontSize: '12px', color: 'var(--muted)', marginTop: '4px' }}>
                  Avg Quantity
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="form-card">
          <h3>Search Audit Trail</h3>
          <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-end' }}>
            <label style={{ flex: 1 }}>
              Search by Donation ID or Item
              <input
                type="text"
                value={searchId}
                onChange={(e) => setSearchId(e.target.value)}
                placeholder="e.g., 1 or Food Packets"
                disabled={!account}
              />
            </label>
            <button
              onClick={loadAllRecords}
              className="btn-primary"
              style={{ '--c': 'var(--lilac)', height: '42px' }}
              disabled={loading || !account}
            >
              {loading ? '⏳ Loading...' : '🔄 Refresh'}
            </button>
          </div>
        </div>

        <div className="form-card">
          <h3>Complete Audit Trail</h3>
          {filteredRecords.length > 0 ? (
            <div className="audit-table-wrap">
              <div className="audit-summary">
                Showing {filteredRecords.length} record(s)
              </div>
              <table className="audit-table">
                <thead>
                  <tr>
                    <th>Donation ID</th>
                    <th>Item</th>
                    <th>Qty</th>
                    <th>Status</th>
                    <th>Actor</th>
                    <th>Location</th>
                    <th>Timestamp</th>
                    <th>Tx Hash</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRecords.map((record) => (
                    <tr key={record.id}>
                      <td className="mono">{record.donationId}</td>
                      <td>{record.item}</td>
                      <td>{record.quantity}</td>
                      <td>
                        <span 
                          className="status-badge" 
                          style={{ 
                            background: getStatusColor(record.status) + '22', 
                            color: getStatusColor(record.status)
                          }}
                        >
                          {record.status}
                        </span>
                      </td>
                      <td>{record.actor}</td>
                      <td>{record.location}</td>
                      <td className="mono">{record.timestamp}</td>
                      <td>
                        <a
                          href={`https://etherscan.io/address/${record.fullAddress}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mono"
                          style={{ color: 'var(--lilac)', textDecoration: 'none' }}
                          title={record.fullAddress}
                        >
                          {record.txHash}
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="empty-state">
              {searchId ? 'No records found matching your search' : 'No audit records available'}
            </div>
          )}
        </div>

        <div className="info-box" style={{ '--c': 'var(--lilac)' }}>
          <h4>Auditor Capabilities:</h4>
          <ol>
            <li>View complete supply chain history for all donations</li>
            <li>Track donation journey from donor to orphanage</li>
            <li>Verify blockchain transactions and timestamps</li>
            <li>Generate reports and ensure transparency</li>
            <li>Identify bottlenecks or issues in the supply chain</li>
          </ol>
        </div>
      </div>
    </div>
  );
}

// Made with Bob
