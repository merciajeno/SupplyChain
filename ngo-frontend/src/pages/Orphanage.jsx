import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import * as blockchainService from '../services/blockchainService';

export default function Orphanage() {
  const navigate = useNavigate();
  const [account, setAccount] = useState(null);
  const [loading, setLoading] = useState(false);
  const [txStatus, setTxStatus] = useState(null);
  
  const [receiveData, setReceiveData] = useState({
    item: '',
    quantity: '',
    location: ''
  });

  const [inventory, setInventory] = useState([]);

  useEffect(() => {
    // Check if wallet is already connected
    const checkConnection = async () => {
      const currentAccount = await blockchainService.getCurrentAccount();
      if (currentAccount) {
        setAccount(currentAccount);
        await loadInventory(currentAccount);
      }
    };
    checkConnection();

    // Listen for account changes
    blockchainService.onAccountsChanged((accounts) => {
      if (accounts.length > 0) {
        setAccount(accounts[0]);
        loadInventory(accounts[0]);
        setTxStatus({ type: 'success', msg: 'Account changed successfully!' });
      } else {
        setAccount(null);
        setInventory([]);
        setTxStatus({ type: 'error', msg: 'Wallet disconnected' });
      }
    });
  }, []);

  const loadInventory = async (address) => {
    const result = await blockchainService.getRecordsByActor(address);
    if (result.success) {
      // Filter only received items (positive quantity)
      const receivedItems = result.records
        .filter(record => record.quantity > 0 && record.actorType === 'Orphanage')
        .map(record => ({
          id: record.id,
          item: record.item,
          quantity: record.quantity,
          receivedFrom: record.location,
          date: blockchainService.formatTimestamp(record.timestamp)
        }));
      setInventory(receivedItems);
    }
  };

  const connectWallet = async () => {
    setLoading(true);
    setTxStatus(null);
    
    const result = await blockchainService.connectWallet();
    
    if (result.success) {
      setAccount(result.address);
      setTxStatus({ type: 'success', msg: 'Wallet connected successfully!' });
      await loadInventory(result.address);
    } else {
      setTxStatus({ type: 'error', msg: result.error });
    }
    
    setLoading(false);
  };

  const handleReceive = async (e) => {
    e.preventDefault();
    
    if (!account) {
      setTxStatus({ type: 'error', msg: 'Please connect wallet first' });
      return;
    }

    setLoading(true);
    setTxStatus({ type: 'pending', msg: 'Processing transaction... Please confirm in MetaMask' });

    // Log receipt of donation
    const result = await blockchainService.logRecord(
      receiveData.item,
      parseInt(receiveData.quantity),
      receiveData.location,
      'Received by Orphanage',
      'Orphanage'
    );

    if (result.success) {
      setTxStatus({
        type: 'success',
        msg: 'Donation received and logged successfully on blockchain!',
        hash: result.transactionHash
      });
      setReceiveData({ item: '', quantity: '', location: '' });
      // Reload inventory
      await loadInventory(account);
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
        <div className="role-tag" style={{ background: 'var(--amber)22', color: 'var(--amber)' }}>
          🏠 ORPHANAGE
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
          <div className="page-icon">🏠</div>
          <div>
            <h2>Orphanage Portal</h2>
            <p>Receive donations and manage inventory</p>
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
          <div className="stat-card" style={{ '--c': 'var(--amber)' }}>
            <div className="stat-num">{inventory.length}</div>
            <div className="stat-label">TOTAL ITEMS</div>
          </div>
          <div className="stat-card" style={{ '--c': 'var(--green)' }}>
            <div className="stat-num">{inventory.reduce((sum, item) => sum + item.quantity, 0)}</div>
            <div className="stat-label">TOTAL QUANTITY</div>
          </div>
          <div className="stat-card" style={{ '--c': 'var(--purple)' }}>
            <div className="stat-num">3</div>
            <div className="stat-label">RECENT DONATIONS</div>
          </div>
        </div>

        <div className="form-card">
          <h3>Receive Donation from NGO</h3>
          <form onSubmit={handleReceive}>
            <label>
              Item Name
              <input
                type="text"
                value={receiveData.item}
                onChange={(e) => setReceiveData({ ...receiveData, item: e.target.value })}
                placeholder="e.g., Food Packets, Clothes"
                required
                disabled={!account}
              />
            </label>

            <label>
              Quantity
              <input
                type="number"
                value={receiveData.quantity}
                onChange={(e) => setReceiveData({ ...receiveData, quantity: e.target.value })}
                placeholder="e.g., 100"
                min="1"
                required
                disabled={!account}
              />
            </label>

            <label>
              Orphanage Location
              <input
                type="text"
                value={receiveData.location}
                onChange={(e) => setReceiveData({ ...receiveData, location: e.target.value })}
                placeholder="e.g., Kolkata, India"
                required
                disabled={!account}
              />
            </label>

            <button 
              type="submit" 
              className="btn-primary" 
              style={{ '--c': 'var(--amber)' }}
              disabled={loading || !account}
            >
              {loading ? '⏳ Processing...' : '📥 Receive Donation'}
            </button>
          </form>
        </div>

        <div className="form-card">
          <h3>Current Inventory</h3>
          {inventory.length > 0 ? (
            <div className="audit-table-wrap">
              <table className="audit-table">
                <thead>
                  <tr>
                    <th>Item</th>
                    <th>Quantity</th>
                    <th>Received From</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {inventory.map((item) => (
                    <tr key={item.id}>
                      <td>{item.item}</td>
                      <td>{item.quantity}</td>
                      <td className="mono">{item.receivedFrom}</td>
                      <td className="mono">{item.date}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="empty-state">No inventory items yet</div>
          )}
        </div>

        <div className="info-box" style={{ '--c': 'var(--amber)' }}>
          <h4>Orphanage Responsibilities:</h4>
          <ol>
            <li>Receive donations from NGOs and transmitters</li>
            <li>Verify and log received items on blockchain</li>
            <li>Maintain accurate inventory records</li>
            <li>Ensure proper distribution to beneficiaries</li>
          </ol>
        </div>
      </div>
    </div>
  );
}

// Made with Bob
