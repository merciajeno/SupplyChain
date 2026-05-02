import { CONTRACT_ABI, CONTRACT_ADDRESS } from "../contract";
import { ethers } from "ethers";

// Provider and Signer utilities
const getProvider = () => {
  if (!window.ethereum) {
    throw new Error("MetaMask is not installed. Please install MetaMask to use this application.");
  }
  return new ethers.BrowserProvider(window.ethereum);
};

const getSigner = async () => {
  try {
    await window.ethereum.request({ method: "eth_requestAccounts" });
    const provider = getProvider();
    return await provider.getSigner();
  } catch (error) {
    console.error("Error getting signer:", error);
    throw new Error("Failed to connect to MetaMask. Please make sure MetaMask is unlocked.");
  }
};

const getContract = async () => {
  try {
    const signer = await getSigner();
    return new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
  } catch (error) {
    console.error("Error getting contract:", error);
    throw error;
  }
};

const getAddress = async () => {
  try {
    const signer = await getSigner();
    return await signer.getAddress();
  } catch (error) {
    console.error("Error getting address:", error);
    throw error;
  }
};

// Check if MetaMask is installed
export const isMetaMaskInstalled = () => {
  return typeof window.ethereum !== "undefined";
};

// Connect to MetaMask
export const connectWallet = async () => {
  try {
    if (!isMetaMaskInstalled()) {
      throw new Error("MetaMask is not installed");
    }
    const address = await getAddress();
    return { success: true, address };
  } catch (error) {
    console.error("Error connecting wallet:", error);
    return { success: false, error: error.message };
  }
};

// Get current connected account
export const getCurrentAccount = async () => {
  try {
    const accounts = await window.ethereum.request({ method: "eth_accounts" });
    return accounts.length > 0 ? accounts[0] : null;
  } catch (error) {
    console.error("Error getting current account:", error);
    return null;
  }
};

// Log a new record to the blockchain
export const logRecord = async (item, quantity, location, status, actorType) => {
  try {
    const contract = await getContract();
    const tx = await contract.logRecord(item, quantity, location, status, actorType);
    console.log("Transaction sent:", tx.hash);
    
    const receipt = await tx.wait();
    console.log("Transaction confirmed:", receipt);
    
    return { success: true, transactionHash: tx.hash, receipt };
  } catch (error) {
    console.error("Error logging record:", error);
    return { success: false, error: error.message };
  }
};

// Get total number of records
export const getRecordCount = async () => {
  try {
    const contract = await getContract();
    const count = await contract.getRecordCount();
    return { success: true, count: Number(count) };
  } catch (error) {
    console.error("Error getting record count:", error);
    return { success: false, error: error.message };
  }
};

// Get a specific record by index
export const getRecord = async (index) => {
  try {
    const contract = await getContract();
    const record = await contract.getRecord(index);
    
    return {
      success: true,
      record: {
        id: Number(record[0]),
        timestamp: Number(record[1]),
        item: record[2],
        quantity: Number(record[3]),
        location: record[4],
        status: record[5],
        recordedBy: record[6],
        actorType: record[7]
      }
    };
  } catch (error) {
    console.error("Error getting record:", error);
    return { success: false, error: error.message };
  }
};

// Get all records
export const getAllRecords = async () => {
  try {
    const contract = await getContract();
    const records = await contract.getAllRecords();
    
    const formattedRecords = records.map(record => ({
      id: Number(record.id),
      timestamp: Number(record.timestamp),
      item: record.item,
      quantity: Number(record.quantity),
      location: record.location,
      status: record.status,
      recordedBy: record.recordedBy,
      actorType: record.actorType
    }));
    
    return { success: true, records: formattedRecords };
  } catch (error) {
    console.error("Error getting all records:", error);
    return { success: false, error: error.message };
  }
};

// Get records by actor address
export const getRecordsByActor = async (actorAddress) => {
  try {
    const contract = await getContract();
    const records = await contract.getRecordsByActor(actorAddress);
    
    const formattedRecords = records.map(record => ({
      id: Number(record.id),
      timestamp: Number(record.timestamp),
      item: record.item,
      quantity: Number(record.quantity),
      location: record.location,
      status: record.status,
      recordedBy: record.recordedBy,
      actorType: record.actorType
    }));
    
    return { success: true, records: formattedRecords };
  } catch (error) {
    console.error("Error getting records by actor:", error);
    return { success: false, error: error.message };
  }
};

// Get records for current user
export const getMyRecords = async () => {
  try {
    const address = await getAddress();
    return await getRecordsByActor(address);
  } catch (error) {
    console.error("Error getting my records:", error);
    return { success: false, error: error.message };
  }
};

// Listen for account changes
export const onAccountsChanged = (callback) => {
  if (window.ethereum) {
    window.ethereum.on("accountsChanged", callback);
  }
};

// Listen for chain changes
export const onChainChanged = (callback) => {
  if (window.ethereum) {
    window.ethereum.on("chainChanged", callback);
  }
};

// Format timestamp to readable date
export const formatTimestamp = (timestamp) => {
  return new Date(timestamp * 1000).toLocaleString();
};

// Validate Ethereum address
export const isValidAddress = (address) => {
  return ethers.isAddress(address);
};

// Get network information
export const getNetworkInfo = async () => {
  try {
    const provider = getProvider();
    const network = await provider.getNetwork();
    return {
      success: true,
      chainId: Number(network.chainId),
      name: network.name
    };
  } catch (error) {
    console.error("Error getting network info:", error);
    return { success: false, error: error.message };
  }
};

// Export contract details for reference
export const contractDetails = {
  address: CONTRACT_ADDRESS,
  abi: CONTRACT_ABI
};

// Made with Bob
