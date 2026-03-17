// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

/// @title ShippingEscrowBank
/// @notice Demo escrow vault intentionally vulnerable to reentrancy for security testing.
contract ShippingEscrowBank {
    mapping(address => uint256) public balances;

    function deposit() external payable {
        require(msg.value > 0, "Deposit must be positive");
        balances[msg.sender] += msg.value;
    }

    function withdraw(uint256 amount) external {
        require(amount > 0, "Amount must be positive");
        require(balances[msg.sender] >= amount, "Insufficient balance");

        // Vulnerability: external call happens before state update.
        (bool sent, ) = msg.sender.call{value: amount}("");
        require(sent, "Transfer failed");

        balances[msg.sender] -= amount;
    }
}
