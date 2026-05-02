# NGO Blockchain Transparency System

A blockchain-based application for transparent NGO donation tracking with real-time anomaly detection.

## 🎯 Project Overview

This system uses blockchain technology to create tamper-proof records of donations and their journey through the NGO ecosystem. It includes automated anomaly detection to flag suspicious transactions in real-time.

### Key Features

- ✅ **Blockchain Storage**: Immutable transaction records on Ethereum
- ✅ **Multi-Actor System**: 5 different roles (Donor, NGO, Orphanage, Transmitter, Auditor)
- ✅ **Anomaly Detection**: 4 rule-based detection algorithms
- ✅ **Real-time Monitoring**: Auditor dashboard with live updates
- ✅ **Web3 Integration**: MetaMask wallet connection
- ✅ **No Backend Required**: Pure frontend + blockchain architecture

## 🏗️ Architecture

```
Frontend (React) → MetaMask → Ganache Blockchain
                              ↓
                    Smart Contract (Solidity)
                              ↓
                    Anomaly Detection (Client-side)
```

## 📋 Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Ganache (for local blockchain)
- MetaMask browser extension

## 🚀 Quick Start

### 1. Install Dependencies

```bash
# Install root dependencies
npm install

# Install frontend dependencies
cd ngo-frontend
npm install
cd ..
```

### 2. Start Ganache(in another terminal window)

**Option A: Ganache CLI**
```bash
ganache-cli()
```

**Option B: Ganache GUI**
- Download from https://trufflesuite.com/ganache/
- Create a new workspace
- Use default settings (Port: 8545, Network ID: 1337)

### 3. Deploy Smart Contract

```bash
npm run deploy
```

This will:
- Compile the Solidity contract
- Deploy to Ganache
- Save contract address and ABI to `ngo-frontend/src/contract.js`

### 4. Configure MetaMask

1. Open MetaMask extension
2. Add a new network:
   - **Network Name**: Ganache Local
   - **RPC URL**: http://127.0.0.1:8545
   - **Chain ID**: 1337
   - **Currency Symbol**: ETH

3. Import a Ganache account:
   - Copy a private key from Ganache
   - In MetaMask: Account → Import Account → Paste private key

### 5. Start Frontend

```bash
cd ngo-frontend
npm run dev
```
Instead of ganache,we can also use tesnets like sepolia or goerli etc. If using those,have sufficient test faucets to test it.

Open http://localhost:5173 in your browser.

## 🎭 User Roles

### 1. Donor 💝
- Make donations
- Track donation history
- View transaction confirmations

### 2. NGO 🏢
- Receive donations
- Distribute to beneficiaries
- Log distribution records

### 3. Orphanage 🏠
- Confirm receipt of items
- Track received donations
- Verify deliveries

### 4. Transmitter 🚚
- Log transportation updates
- Track delivery status
- Update item locations

### 5. Auditor 📊
- View all transactions
- Monitor anomalies in real-time
- Filter by severity (Critical, Warning, Info)
- Export audit reports

## 🔍 Anomaly Detection Rules

### 1. Amount Anomaly
- **Trigger**: Quantity > 10,000 or < 1
- **Severity**: Critical/Warning
- **Purpose**: Detect unusually large or small transactions

### 2. Frequency Anomaly
- **Trigger**: More than 5 transactions in 10 minutes
- **Severity**: Warning
- **Purpose**: Detect rapid transaction patterns

### 3. Duplicate Detection
- **Trigger**: Same item, quantity, location within 1 hour
- **Severity**: Warning
- **Purpose**: Identify potential duplicate entries

### 4. Role Validation
- **Trigger**: Invalid actor type or status
- **Severity**: Critical/Info
- **Purpose**: Ensure proper role-based actions

## 📁 Project Structure

```
IBMBob/
├── contracts/
│   └── SupplyChainLogger.sol       # Smart contract
├── scripts/
│   └── deploy.js                   # Deployment script
├── ngo-frontend/
│   └── src/
│       ├── services/
│       │   ├── blockchainService.js    # Blockchain interaction
│       │   └── anomalyDetector.js      # Detection engine
│       ├── pages/
│       │   ├── Landing.jsx             # Home page
│       │   ├── Donor.jsx               # Donor portal
│       │   ├── NGO.jsx                 # NGO portal
│       │   ├── Orphanage.jsx           # Orphanage portal
│       │   ├── Transmitter.jsx         # Transmitter portal
│       │   └── Auditor.jsx             # Audit dashboard
│       └── contract.js                 # Contract ABI (auto-generated)
├── ARCHITECTURE.md                 # Architecture documentation
├── HACKATHON_WINNING_STRATEGY.md  # Hackathon tips
└── README.md                       # This file
```

## 🎬 Demo Flow

### Happy Path Demo
1. **Donor** donates 100 food packets
2. **NGO** receives and distributes 50 to Orphanage A, 50 to Orphanage B
3. **Transmitter** logs transportation
4. **Orphanages** confirm receipt
5. **Auditor** views complete transparent trail

### Anomaly Detection Demo
1. **Donor** tries to donate 50,000 packets → Amount anomaly triggered
2. **NGO** logs 10 transactions in 2 minutes → Frequency anomaly triggered
3. **Transmitter** logs duplicate transaction → Duplicate detected
4. **Auditor** sees all anomalies with severity levels

## 🛠️ Troubleshooting

### MetaMask Connection Issues
- Ensure Ganache is running
- Check network settings (RPC URL, Chain ID)
- Try resetting MetaMask account

### Contract Deployment Fails
- Verify Ganache is running on port 8545
- Check if solc is installed: `npm list solc`
- Try: `npm install solc@0.8.20`

### Transactions Not Appearing
- Wait 2-3 seconds for blockchain confirmation
- Click refresh button on Auditor dashboard
- Check MetaMask for pending transactions

## 📊 Smart Contract Functions

```solidity
// Log a new record
logRecord(item, quantity, location, status, actorType)

// Get total records
getRecordCount()

// Get all records
getAllRecords()

// Get records by actor
getRecordsByActor(address)

// Get specific record
getRecord(index)
```

## 🎨 Customization

### Adjust Anomaly Thresholds

Edit `ngo-frontend/src/services/anomalyDetector.js`:

```javascript
this.thresholds = {
    maxAmount: 10000,           // Change max quantity
    minAmount: 1,               // Change min quantity
    maxFrequency: 5,            // Change max transactions
    frequencyWindow: 600000,    // Change time window (ms)
    duplicateWindow: 3600000    // Change duplicate window (ms)
};
```

## 🚀 Deployment to Testnet

To deploy to a public testnet (e.g., Sepolia):

1. Update `scripts/deploy.js` with testnet RPC URL
2. Get testnet ETH from faucet
3. Update MetaMask to testnet
4. Run deployment script

## 📝 License

MIT License - Feel free to use for hackathons and learning!

## 🤝 Contributing

This is a hackathon project. Feel free to fork and improve!

## 📧 Support

For questions or issues, please mail me:mercia.jeno@gmail.com

---

**Built for IBM BoB Hackathon** 🏆

Made with ❤️ using React, Solidity, and ethers.js