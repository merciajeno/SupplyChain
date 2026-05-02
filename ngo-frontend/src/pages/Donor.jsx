import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import * as blockchainService from '../services/blockchainService';

export default function Donor() {
  const navigate = useNavigate();
  const [account, setAccount] = useState(null);
  const [loading, setLoading] = useState(false);
  const [txStatus, setTxStatus] = useState(null);
  
  const [formData, setFormData] = useState({
    item: '',
    quantity: '',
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!account) {
      setTxStatus({ type: 'error', msg: 'Please connect wallet first' });
      return;
    }

    setLoading(true);
    setTxStatus({ type: 'pending', msg: 'Processing transaction... Please confirm in MetaMask' });

    // Log donation to blockchain
    const result = await blockchainService.logRecord(
      formData.item,
      parseInt(formData.quantity),
      formData.location,
      'Donated',
      'Donor'
    );

    if (result.success) {
      setTxStatus({
        type: 'success',
        msg: 'Donation logged successfully on blockchain!',
        hash: result.transactionHash
      });
      setFormData({ item: '', quantity: '', location: '' });
    } else {
      setTxStatus({
        type: 'error',
        msg: `Transaction failed: ${result.error}`
      });
    }
    
    setLoading(false);
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div className="page">
      <div className="walletbar">
        <button className="back-btn" onClick={() => navigate('/')}>
          ← Back
        </button>
        <div className="role-tag" style={{ background: 'var(--purple)22', color: 'var(--purple)' }}>
          💝 DONOR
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
          <div className="page-icon">💝</div>
          <div>
            <h2>Donor Portal</h2>
            <p>Log your donations on the blockchain for complete transparency</p>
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

        <div className="form-card">
          <h3>Log New Donation</h3>
          <form onSubmit={handleSubmit}>
            <label>
              Item Name
              <input
                type="text"
                name="item"
                value={formData.item}
                onChange={handleChange}
                placeholder="e.g., Food Packets, Clothes, Books"
                required
                disabled={!account}
              />
            </label>

            <label>
              Quantity
              <input
                type="number"
                name="quantity"
                value={formData.quantity}
                onChange={handleChange}
                placeholder="e.g., 100"
                min="1"
                required
                disabled={!account}
              />
            </label>

            <label>
              Location
              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleChange}
                placeholder="e.g., Mumbai, India"
                required
                disabled={!account}
              />
            </label>

            <button 
              type="submit" 
              className="btn-primary" 
              style={{ '--c': 'var(--purple)' }}
              disabled={loading || !account}
            >
              {loading ? '⏳ Processing...' : '📝 Log Donation'}
            </button>
          </form>
        </div>

        <div className="info-box" style={{ '--c': 'var(--purple)' }}>
          <h4>How it works:</h4>
          <ol>
            <li>Connect your MetaMask wallet</li>
            <li>Fill in donation details (item, quantity, location)</li>
            <li>Submit to log on blockchain</li>
            <li>Transaction is permanently recorded and traceable</li>
          </ol>
        </div>
      </div>
    </div>
  );
}

// Made with Bob
