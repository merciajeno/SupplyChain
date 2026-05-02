import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import * as blockchainService from '../services/blockchainService';

export default function Transmitter() {
  const navigate = useNavigate();
  const [account, setAccount] = useState(null);
  const [loading, setLoading] = useState(false);
  const [txStatus, setTxStatus] = useState(null);
  
  const [transportData, setTransportData] = useState({
    item: '',
    quantity: '',
    fromLocation: '',
    toLocation: '',
    vehicleId: ''
  });

  const [activeShipments, setActiveShipments] = useState([]);

  useEffect(() => {
    // Check if wallet is already connected
    const checkConnection = async () => {
      const currentAccount = await blockchainService.getCurrentAccount();
      if (currentAccount) {
        setAccount(currentAccount);
        await loadShipments(currentAccount);
      }
    };
    checkConnection();

    // Listen for account changes
    blockchainService.onAccountsChanged((accounts) => {
      if (accounts.length > 0) {
        setAccount(accounts[0]);
        loadShipments(accounts[0]);
        setTxStatus({ type: 'success', msg: 'Account changed successfully!' });
      } else {
        setAccount(null);
        setActiveShipments([]);
        setTxStatus({ type: 'error', msg: 'Wallet disconnected' });
      }
    });
  }, []);

  const loadShipments = async (address) => {
    const result = await blockchainService.getRecordsByActor(address);
    if (result.success) {
      // Map transmitter records to shipments
      const shipments = result.records
        .filter(record => record.actorType === 'Transmitter')
        .map(record => ({
          id: record.id,
          donationId: record.id.toString(),
          item: record.item,
          from: record.location.split('→')[0]?.trim() || record.location,
          to: record.location.split('→')[1]?.trim() || 'Destination',
          status: record.status,
          vehicleId: `TRK-${record.id.toString().padStart(3, '0')}`
        }));
      setActiveShipments(shipments);
    }
  };

  const connectWallet = async () => {
    setLoading(true);
    setTxStatus(null);
    
    const result = await blockchainService.connectWallet();
    
    if (result.success) {
      setAccount(result.address);
      setTxStatus({ type: 'success', msg: 'Wallet connected successfully!' });
      await loadShipments(result.address);
    } else {
      setTxStatus({ type: 'error', msg: result.error });
    }
    
    setLoading(false);
  };

  const handleTransport = async (e) => {
    e.preventDefault();
    
    if (!account) {
      setTxStatus({ type: 'error', msg: 'Please connect wallet first' });
      return;
    }

    setLoading(true);
    setTxStatus({ type: 'pending', msg: 'Processing transaction... Please confirm in MetaMask' });

    // Log transport activity
    const result = await blockchainService.logRecord(
      transportData.item,
      parseInt(transportData.quantity),
      `${transportData.fromLocation} → ${transportData.toLocation} (${transportData.vehicleId})`,
      'In Transit',
      'Transmitter'
    );

    if (result.success) {
      setTxStatus({
        type: 'success',
        msg: 'Transport activity logged successfully on blockchain!',
        hash: result.transactionHash
      });
      setTransportData({ item: '', quantity: '', fromLocation: '', toLocation: '', vehicleId: '' });
      // Reload shipments
      await loadShipments(account);
    } else {
      setTxStatus({
        type: 'error',
        msg: `Transaction failed: ${result.error}`
      });
    }
    
    setLoading(false);
  };

  return (
    <div className="page">
      <div className="walletbar">
        <button className="back-btn" onClick={() => navigate('/')}>
          ← Back
        </button>
        <div className="role-tag" style={{ background: 'var(--coral)22', color: 'var(--coral)' }}>
          🚚 TRANSMITTER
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
          <div className="page-icon">🚚</div>
          <div>
            <h2>Transmitter Portal</h2>
            <p>Transport donations and log location updates</p>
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
            {txStatus.hash && (
              <a href={`https://etherscan.io/tx/${txStatus.hash}`} target="_blank" rel="noopener noreferrer">
                View on Etherscan →
              </a>
            )}
          </div>
        )}

        <div className="stats-row">
          <div className="stat-card" style={{ '--c': 'var(--coral)' }}>
            <div className="stat-num">{activeShipments.length}</div>
            <div className="stat-label">ACTIVE SHIPMENTS</div>
          </div>
          <div className="stat-card" style={{ '--c': 'var(--green)' }}>
            <div className="stat-num">12</div>
            <div className="stat-label">COMPLETED</div>
          </div>
          <div className="stat-card" style={{ '--c': 'var(--purple)' }}>
            <div className="stat-num">3</div>
            <div className="stat-label">VEHICLES</div>
          </div>
        </div>

        <div className="form-card">
          <h3>Log Transport Activity</h3>
          <form onSubmit={handleTransport}>
            <label>
              Item Name
              <input
                type="text"
                value={transportData.item}
                onChange={(e) => setTransportData({ ...transportData, item: e.target.value })}
                placeholder="e.g., Food Packets, Clothes"
                required
                disabled={!account}
              />
            </label>

            <label>
              Quantity
              <input
                type="number"
                value={transportData.quantity}
                onChange={(e) => setTransportData({ ...transportData, quantity: e.target.value })}
                placeholder="e.g., 100"
                min="1"
                required
                disabled={!account}
              />
            </label>

            <label>
              From Location
              <input
                type="text"
                value={transportData.fromLocation}
                onChange={(e) => setTransportData({ ...transportData, fromLocation: e.target.value })}
                placeholder="e.g., Delhi, India"
                required
                disabled={!account}
              />
            </label>

            <label>
              To Location
              <input
                type="text"
                value={transportData.toLocation}
                onChange={(e) => setTransportData({ ...transportData, toLocation: e.target.value })}
                placeholder="e.g., Kolkata, India"
                required
                disabled={!account}
              />
            </label>

            <label>
              Vehicle ID
              <input
                type="text"
                value={transportData.vehicleId}
                onChange={(e) => setTransportData({ ...transportData, vehicleId: e.target.value })}
                placeholder="e.g., TRK-001"
                required
                disabled={!account}
              />
            </label>

            <button 
              type="submit" 
              className="btn-primary" 
              style={{ '--c': 'var(--coral)' }}
              disabled={loading || !account}
            >
              {loading ? '⏳ Processing...' : '🚚 Log Transport'}
            </button>
          </form>
        </div>

        <div className="form-card">
          <h3>Active Shipments</h3>
          {activeShipments.length > 0 ? (
            <div className="audit-table-wrap">
              <table className="audit-table">
                <thead>
                  <tr>
                    <th>Donation ID</th>
                    <th>Item</th>
                    <th>From</th>
                    <th>To</th>
                    <th>Vehicle</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {activeShipments.map((shipment) => (
                    <tr key={shipment.id}>
                      <td className="mono">{shipment.donationId}</td>
                      <td>{shipment.item}</td>
                      <td>{shipment.from}</td>
                      <td>{shipment.to}</td>
                      <td className="mono">{shipment.vehicleId}</td>
                      <td>
                        <span 
                          className="status-badge" 
                          style={{ 
                            background: 'var(--amber)22', 
                            color: 'var(--amber)' 
                          }}
                        >
                          {shipment.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="empty-state">No active shipments</div>
          )}
        </div>

        <div className="info-box" style={{ '--c': 'var(--coral)' }}>
          <h4>Transmitter Responsibilities:</h4>
          <ol>
            <li>Pick up donations from NGOs or donors</li>
            <li>Log transport activity on blockchain</li>
            <li>Update location during transit</li>
            <li>Deliver to orphanages and confirm delivery</li>
          </ol>
        </div>
      </div>
    </div>
  );
}

// Made with Bob
