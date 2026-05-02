// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract SupplyChainLogger {

    struct Record {
        uint256 id;
        uint256 timestamp;
        string item;
        int quantity;
        string location;
        string status;
        address recordedBy;
        string actorType; // "Donor", "NGO", "Orphanage", "Transmitter"
    }
    
    Record[] public records;
    uint256 private recordCounter;
    
    // Event emitted when a new record is logged
    event RecordLogged(
        uint256 indexed id,
        uint256 timestamp,
        string item,
        int quantity,
        string location,
        string status,
        address indexed recordedBy,
        string actorType
    );
    
    // Log a new record
    function logRecord(
        string memory _item, 
        int _quantity, 
        string memory _location, 
        string memory _status,
        string memory _actorType
    ) public {
        recordCounter++;
        
        Record memory newRecord = Record({
            id: recordCounter,
            timestamp: block.timestamp,
            item: _item,
            quantity: _quantity,
            location: _location,
            status: _status,
            recordedBy: msg.sender,
            actorType: _actorType
        });
        
        records.push(newRecord);
        
        emit RecordLogged(
            recordCounter,
            block.timestamp,
            _item,
            _quantity,
            _location,
            _status,
            msg.sender,
            _actorType
        );
    }
    
    // Get total number of records
    function getRecordCount() public view returns (uint256) {
        return records.length;
    }
    
    // Get a specific record by index
    function getRecord(uint256 index) public view returns (
        uint256 id,
        uint256 timestamp,
        string memory item,
        int quantity,
        string memory location,
        string memory status,
        address recordedBy,
        string memory actorType
    ) {
        require(index < records.length, "Record does not exist");
        Record memory record = records[index];
        return (
            record.id,
            record.timestamp,
            record.item,
            record.quantity,
            record.location,
            record.status,
            record.recordedBy,
            record.actorType
        );
    }
    
    // Get all records (use with caution for large datasets)
    function getAllRecords() public view returns (Record[] memory) {
        return records;
    }
    
    // Get records by actor address
    function getRecordsByActor(address actor) public view returns (Record[] memory) {
        uint256 count = 0;
        
        // Count records for this actor
        for (uint256 i = 0; i < records.length; i++) {
            if (records[i].recordedBy == actor) {
                count++;
            }
        }
        
        // Create array of matching records
        Record[] memory actorRecords = new Record[](count);
        uint256 index = 0;
        
        for (uint256 i = 0; i < records.length; i++) {
            if (records[i].recordedBy == actor) {
                actorRecords[index] = records[i];
                index++;
            }
        }
        
        return actorRecords;
    }
}