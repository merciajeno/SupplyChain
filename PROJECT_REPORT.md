# Blockchain-Based NGO Supply Chain Tracking System
## Project Report

---

## 📋 Executive Summary

This project implements a **decentralized supply chain tracking system** for NGO donations using blockchain technology. The system ensures complete transparency, immutability, and fraud detection from donor to orphanage, with AI-powered anomaly detection capabilities.

**Development Partner:** IBM Bob (AI Coding Assistant)

---

## 🎯 Project Objectives

1. Create a transparent donation tracking system
2. Implement blockchain for immutable record-keeping
3. Enable real-time supply chain visibility
4. Detect and flag suspicious activities automatically
5. Provide comprehensive audit capabilities

---

## 🏗️ System Architecture

### Technology Stack

**Frontend:**
- React.js (Vite)
- React Router for navigation
- Ethers.js for blockchain interaction

**Blockchain:**
- Solidity ^0.8.20
- Ethereum blockchain
- MetaMask wallet integration
- Ganache for local testing

**Smart Contract:**
- SupplyChainLogger.sol
- Deployed on Ethereum network

---

## 👥 System Actors

### 1. **Donor** 💝
- Logs initial donations to blockchain
- Records item, quantity, and location
- Status: "Donated"

### 2. **NGO** 🏢
- Receives donations from donors
- Forwards donations to orphanages
- Tracks incoming and outgoing items
- Status: "Received by NGO" / "Forwarded to Orphanage"

### 3. **Transmitter** 🚚
- Handles logistics and transportation
- Logs location updates during transit
- Tracks vehicle information
- Status: "In Transit"

### 4. **Orphanage** 🏠
- Final recipient of donations
- Maintains inventory from blockchain data
- Confirms receipt of items
- Status: "Received by Orphanage"

### 5. **Auditor** 🔍
- Views complete supply chain history
- Monitors all transactions
- Detects anomalies automatically
- Generates statistics and reports

---

## 🔧 Core Features

### Blockchain Integration

**Smart Contract Functions:**
```solidity
- logRecord(item, quantity, location, status, actorType)
- getRecordCount()
- getRecord(index)
- getAllRecords()
- getRecordsByActor(address)
```

**Blockchain Service (`blockchainService.js`):**
- Wallet connection management
- Transaction handling
- Real-time account detection
- Error handling and validation
- Data formatting and parsing

### Key Capabilities

✅ **Immutable Records** - All transactions permanently stored on blockchain  
✅ **Real-time Tracking** - Live updates from smart contract  
✅ **Wallet Authentication** - MetaMask integration for security  
✅ **Complete Transparency** - Full visibility of supply chain  
✅ **Automatic Updates** - Inventory and statistics refresh after transactions  

---

## 🤖 Rule-Based Anomaly Detection

### Analytics Service (`analyticsService.js`)

The system includes intelligent fraud detection using statistical analysis and pattern recognition:

### 1. **High Frequency Address Detection**
- **Trigger:** Same wallet makes 3+ transactions
- **Severity:** Medium to High
- **Purpose:** Detect potential automation or suspicious activity
- **Algorithm:** Frequency counting per wallet address

### 2. **Location Concentration Analysis**
- **Trigger:** Same location appears 4+ times
- **Severity:** Low to Medium
- **Purpose:** Identify bottlenecks or concentration points
- **Algorithm:** Location frequency mapping

### 3. **Unusual Quantity Detection**
- **Trigger:** Quantity deviates >2 standard deviations from mean
- **Severity:** Medium to High
- **Purpose:** Flag abnormally high or low quantities
- **Algorithm:** Z-score statistical analysis
- **Formula:** `Z = (X - μ) / σ`

### 4. **Rapid Transaction Detection**
- **Trigger:** Transactions from same address within 1 hour
- **Severity:** High
- **Purpose:** Detect potential automated attacks
- **Algorithm:** Timestamp difference analysis

### 5. **Negative Balance Detection**
- **Trigger:** Actor sends more than received
- **Severity:** High
- **Purpose:** Identify inventory discrepancies
- **Algorithm:** Balance tracking per actor-item pair

---

## 📊 Statistics & Analytics

### Real-time Metrics

- **Total Records:** Count of all blockchain transactions
- **Unique Actors:** Number of distinct wallet addresses
- **Unique Locations:** Geographic distribution
- **Unique Items:** Types of donations tracked
- **Total Quantity:** Sum of all items
- **Average Quantity:** Mean quantity per transaction
- **Time Range:** Earliest to latest transaction

### Grouping & Analysis

- Transactions by actor type (Donor, NGO, Transmitter, Orphanage)
- Transactions by status (Donated, In Transit, Delivered, etc.)
- Top actors by transaction count
- Geographic distribution analysis

---

## 🎨 User Interface

### Design Features

- **Modern UI:** Clean, professional interface
- **Color-coded Roles:** Each actor type has unique color scheme
- **Responsive Design:** Works on all screen sizes
- **Real-time Updates:** Automatic data refresh
- **Status Indicators:** Visual feedback for transactions
- **Severity Badges:** Color-coded anomaly alerts

### Color Scheme

- 🟣 Purple: Donors
- 🟢 Green: NGOs
- 🟡 Amber: Orphanages
- 🔴 Coral: Transmitters
- 🟣 Lilac: Auditors

---

## 🔐 Security Features

1. **Blockchain Immutability:** Records cannot be altered or deleted
2. **Wallet Authentication:** MetaMask signature verification
3. **Address Validation:** Ethereum address format checking
4. **Transaction Confirmation:** User approval required for all actions
5. **Error Handling:** Comprehensive error messages and recovery

---

## 📈 Implementation Timeline

### Phase 1: Foundation (Completed)
- ✅ Smart contract development
- ✅ Contract deployment
- ✅ Basic UI structure

### Phase 2: Integration (Completed)
- ✅ Blockchain service implementation
- ✅ MetaMask integration
- ✅ All actor pages connected
- ✅ Real-time data fetching

### Phase 3: Analytics (Completed)
- ✅ Anomaly detection algorithms
- ✅ Statistical analysis
- ✅ Auditor dashboard enhancements
- ✅ Visual anomaly alerts

### Phase 4: Testing & Refinement (Completed)
- ✅ Multi-wallet testing
- ✅ Threshold adjustments
- ✅ UI/UX improvements
- ✅ Documentation

---

## 🧪 Testing Scenarios

### Successful Flow Test
1. Donor logs donation (Food Packets, 100, Mumbai)
2. NGO receives donation (Delhi)
3. NGO forwards to orphanage
4. Transmitter logs transport (Delhi → Kolkata)
5. Orphanage receives donation (Kolkata)
6. Auditor verifies complete trail

**Expected Result:** ✅ No anomalies, complete transparency

### Anomaly Detection Test
1. Make 3+ transactions from same wallet → High frequency alert
2. Use same location 4+ times → Location concentration alert
3. Enter extreme quantity (1000 or 1) → Unusual quantity alert
4. Make 2 transactions within 1 hour → Rapid transaction alert

**Expected Result:** 🚨 Multiple anomalies detected with severity levels

---

## 💡 IBM Bob's Contribution

IBM Bob, the AI coding assistant, played a crucial role in:

1. **Smart Contract Development**
   - Solidity code structure
   - Event emission implementation
   - Function optimization

2. **Blockchain Service Layer**
   - Ethers.js integration
   - Provider and signer management
   - Transaction handling logic
   - Error handling patterns

3. **Analytics Module**
   - Statistical algorithms (Z-score calculation)
   - Anomaly detection logic
   - Pattern recognition implementation
   - Frequency analysis

4. **React Integration**
   - Component state management
   - useEffect hooks for data loading
   - Real-time updates implementation
   - UI/UX enhancements

5. **Code Quality**
   - Best practices implementation
   - Error handling
   - Code documentation
   - Performance optimization

---

## 📊 Project Statistics

- **Total Files Created:** 15+
- **Lines of Code:** ~2,500+
- **Smart Contract Functions:** 5
- **React Components:** 6 pages
- **Service Modules:** 2 (blockchain, analytics)
- **Anomaly Detection Types:** 5
- **Supported Actors:** 5

---

## 🚀 Future Enhancements

### Potential Improvements

1. **Multi-chain Support**
   - Deploy on multiple blockchain networks
   - Cross-chain transaction tracking

2. **Advanced Analytics**
   - Machine learning for pattern prediction
   - Predictive anomaly detection
   - Trend analysis and forecasting

3. **Mobile Application**
   - React Native mobile app
   - QR code scanning for quick logging
   - Push notifications for updates

4. **Enhanced Reporting**
   - PDF report generation
   - Excel export functionality
   - Custom date range filtering

5. **Integration Features**
   - Email notifications
   - SMS alerts for anomalies
   - API for third-party integration

6. **Governance Features**
   - Multi-signature approvals
   - Role-based access control
   - Voting mechanisms for disputes

---

## 🎓 Learning Outcomes

### Technical Skills Developed

- ✅ Blockchain development with Solidity
- ✅ Smart contract deployment and interaction
- ✅ Web3 integration with Ethers.js
- ✅ MetaMask wallet integration
- ✅ React.js advanced patterns
- ✅ Statistical analysis implementation
- ✅ Real-time data handling
- ✅ Error handling and validation

### Concepts Mastered

- Decentralized application (DApp) architecture
- Blockchain immutability and transparency
- Cryptographic wallet authentication
- Event-driven programming
- Statistical anomaly detection
- Supply chain management principles

---

## 📝 Conclusion

This project successfully demonstrates how blockchain technology can revolutionize NGO supply chain management by providing:

1. **Complete Transparency:** Every transaction is visible and verifiable
2. **Immutable Records:** No one can tamper with donation history
3. **Fraud Detection:** AI-powered anomaly detection flags suspicious activities
4. **Real-time Tracking:** Live updates from donor to orphanage
5. **Accountability:** Every actor is responsible for their actions

The collaboration with **IBM Bob** significantly accelerated development, providing expert guidance on blockchain integration, analytics implementation, and best practices.

---

## 🙏 Acknowledgments

- **IBM Bob:** AI coding assistant for development support
- **Ethereum Foundation:** For blockchain infrastructure
- **MetaMask:** For wallet integration
- **React Team:** For the frontend framework
- **Solidity Community:** For smart contract resources

---

## 📞 Contact & Resources

**Project Repository:** github.com/merciajeno/SupplyChain 
**Demo Video:**[ \[Video Link\]  ](https://www.veed.io/view/9358b343-7cbf-4a16-8903-a40b0c1e326d?source=editor&panel=share)
**Live Demo:** [Deployment Link]  
**Documentation:** This report

---

**Project Status:** ✅ **COMPLETED**  
**Date:** May 2026  
**Version:** 1.0.0

---

*Built with ❤️ using React, Solidity, and IBM Bob*