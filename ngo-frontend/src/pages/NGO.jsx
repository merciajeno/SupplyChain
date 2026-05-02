import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import * as blockchainService from '../services/blockchainService';

export default function NGO() {
  const navigate = useNavigate();
  const [account, setAccount] = useState(null);
  const [loading, setLoading] = useState(false);
  const [txStatus, setTxStatus] = useState(null);
  const [activeTab, setActiveTab] = useState('receive');
  
  const [receiveData, setReceiveData] = useState({
    item: '',
    quantity: '',
    location: ''
  });

  const [forwardData, setForwardData] = useState({
    item: '',
    quantity: '',
    orphanageAddress: '',
    location: ''
  });

  useEffect(() => {
    // Check if wallet is already connected
    const checkConnection = async () => {
      const currentAccount = await blockchainService.getCurrentAccount();
      if (currentAccount) {
        setAccount(currentAccount);
      }
    };
    checkConnection();

    // Listen for account changes
    blockchainService.onAccountsChanged((accounts) => {
      if (accounts.length > 0) {
        setAccount(accounts[0]);
        setTxStatus({ type: 'success', msg: 'Account changed successfully!' });
      } else {
        setAccount(null);
        setTxStatus({ type: 'error', msg: 'Wallet disconnected' });
      }
    });
  }, []);

  const connectWallet = async () => {
    setLoading(true);
    setTxStatus(null);
    
    const result = await blockchainService.connectWallet();
    
    if (result.success) {
      setAccount(result.address);
      setTxStatus({ type: 'success', msg: 'Wallet connected successfully!' });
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

    // Log receipt of donation from donor
    const result = await blockchainService.logRecord(
      receiveData.item,
      parseInt(receiveData.quantity),
      receiveData.location,
      'Received by NGO',
      'NGO'
    );

    if (result.success) {
      setTxStatus({
        type: 'success',
        msg: 'Donation receipt logged successfully on blockchain!',
        hash: result.transactionHash
      });
      setReceiveData({ item: '', quantity: '', location: '' });
    } else {
      setTxStatus({
        type: 'error',
        msg: `Transaction failed: ${result.error}`
      });
    }
    
    setLoading(false);
  };

  const handleForward = async (e) => {
    e.preventDefault();
    
    if (!account) {
      setTxStatus({ type: 'error', msg: 'Please connect wallet first' });
      return;
    }

    setLoading(true);
    setTxStatus({ type: 'pending', msg: 'Processing transaction... Please confirm in MetaMask' });

    // Log forwarding to orphanage (negative quantity to indicate outgoing)
    const result = await blockchainService.logRecord(
      forwardData.item,
      -parseInt(forwardData.quantity), // Negative for outgoing
      `${forwardData.location} → ${forwardData.orphanageAddress.slice(0, 10)}...`,
      'Forwarded to Orphanage',
      'NGO'
    );

    if (result.success) {
      setTxStatus({
        type: 'success',
        msg: 'Donation forwarded to orphanage successfully!',
        hash: result.transactionHash
      });
      setForwardData({ item: '', quantity: '', orphanageAddress: '', location: '' });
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
        <div className="role-tag" style={{ background: 'var(--green)22', color: 'var(--green)' }}>
          🏢 NGO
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
          <div className="page-icon">🏢</div>
          <div>
            <h2>NGO Portal</h2>
            <p>Receive donations from donors and forward to orphanages</p>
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

        <div style={{ display: 'flex', gap: '8px', marginBottom: '1.5rem' }}>
          <button
            onClick={() => setActiveTab('receive')}
            style={{
              flex: 1,
              padding: '10px',
              background: activeTab === 'receive' ? 'var(--green)' : 'var(--bg2)',
              color: activeTab === 'receive' ? '#fff' : 'var(--muted)',
              border: '1px solid var(--border2)',
              borderRadius: '8px',
              cursor: 'pointer',
              fontFamily: 'Syne, sans-serif',
              fontWeight: 600,
              fontSize: '14px'
            }}
          >
            📥 Receive Donation
          </button>
          <button
            onClick={() => setActiveTab('forward')}
            style={{
              flex: 1,
              padding: '10px',
              background: activeTab === 'forward' ? 'var(--green)' : 'var(--bg2)',
              color: activeTab === 'forward' ? '#fff' : 'var(--muted)',
              border: '1px solid var(--border2)',
              borderRadius: '8px',
              cursor: 'pointer',
              fontFamily: 'Syne, sans-serif',
              fontWeight: 600,
              fontSize: '14px'
            }}
          >
            📤 Forward to Orphanage
          </button>
        </div>

        {activeTab === 'receive' && (
          <div className="form-card">
            <h3>Receive Donation from Donor</h3>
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
                NGO Location
                <input
                  type="text"
                  value={receiveData.location}
                  onChange={(e) => setReceiveData({ ...receiveData, location: e.target.value })}
                  placeholder="e.g., Delhi, India"
                  required
                  disabled={!account}
                />
              </label>

              <button 
                type="submit" 
                className="btn-primary" 
                style={{ '--c': 'var(--green)' }}
                disabled={loading || !account}
              >
                {loading ? '⏳ Processing...' : '📥 Receive Donation'}
              </button>
            </form>
          </div>
        )}

        {activeTab === 'forward' && (
          <div className="form-card">
            <h3>Forward Donation to Orphanage</h3>
            <form onSubmit={handleForward}>
              <label>
                Item Name
                <input
                  type="text"
                  value={forwardData.item}
                  onChange={(e) => setForwardData({ ...forwardData, item: e.target.value })}
                  placeholder="e.g., Food Packets, Clothes"
                  required
                  disabled={!account}
                />
              </label>

              <label>
                Quantity
                <input
                  type="number"
                  value={forwardData.quantity}
                  onChange={(e) => setForwardData({ ...forwardData, quantity: e.target.value })}
                  placeholder="e.g., 100"
                  min="1"
                  required
                  disabled={!account}
                />
              </label>

              <label>
                Orphanage Address
                <input
                  type="text"
                  value={forwardData.orphanageAddress}
                  onChange={(e) => setForwardData({ ...forwardData, orphanageAddress: e.target.value })}
                  placeholder="e.g., 0xabc..."
                  required
                  disabled={!account}
                />
              </label>

              <label>
                Current Location
                <input
                  type="text"
                  value={forwardData.location}
                  onChange={(e) => setForwardData({ ...forwardData, location: e.target.value })}
                  placeholder="e.g., Delhi, India"
                  required
                  disabled={!account}
                />
              </label>

              <button 
                type="submit" 
                className="btn-primary" 
                style={{ '--c': 'var(--green)' }}
                disabled={loading || !account}
              >
                {loading ? '⏳ Processing...' : '📤 Forward to Orphanage'}
              </button>
            </form>
          </div>
        )}

        <div className="info-box" style={{ '--c': 'var(--green)' }}>
          <h4>NGO Responsibilities:</h4>
          <ol>
            <li>Receive donations from donors and log receipt</li>
            <li>Verify donation details and quality</li>
            <li>Forward donations to appropriate orphanages</li>
            <li>Maintain transparency in the supply chain</li>
          </ol>
        </div>
      </div>
    </div>
  );
}

// Made with Bob
