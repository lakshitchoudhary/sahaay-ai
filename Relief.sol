// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;
contract Relief {
    address public immutable operator=msg.sender;
    uint public available;
    mapping(bytes32=>uint) public amounts;
    mapping(bytes32=>bytes32) public receipts;
    event Reserved(bytes32 indexed id,uint amount);
    event Confirmed(bytes32 indexed id,bytes32 fingerprint);
    constructor(uint budget){available=budget;}
    modifier staff(){require(msg.sender==operator,"unauthorised");_;}
    function reserve(bytes32 id,uint amount) external staff {
        require(amount>0 && amount<=available,"budget exceeded");
        require(amounts[id]==0,"already reserved");
        available-=amount; amounts[id]=amount; emit Reserved(id,amount);
    }
    function settle(bytes32 id,bytes32 fingerprint) external staff {
        require(amounts[id]!=0 && receipts[id]==0 && fingerprint!=0,"invalid receipt");
        receipts[id]=fingerprint;emit Confirmed(id,fingerprint);
    }
}
