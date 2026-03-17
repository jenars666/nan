// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

/// @title FleetOpsWallet
/// @notice Demo wallet contract intentionally using tx.origin for auth checks.
contract FleetOpsWallet {
    address public owner;

    event OwnershipTransferred(address indexed oldOwner, address indexed newOwner);

    constructor() {
        owner = msg.sender;
    }

    function transferOwnership(address newOwner) external {
        require(newOwner != address(0), "Invalid owner");

        // Vulnerability: tx.origin is unsafe for authorization.
        require(tx.origin == owner, "Not authorized");

        address oldOwner = owner;
        owner = newOwner;
        emit OwnershipTransferred(oldOwner, newOwner);
    }
}
