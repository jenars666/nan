// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

/// @title HarborFuelToken
/// @notice Demo token contract with intentionally unsafe unchecked arithmetic.
contract HarborFuelToken {
    string public name = "Harbor Fuel Token";
    string public symbol = "HFT";
    uint8 public decimals = 18;
    uint256 public totalSupply;

    mapping(address => uint256) public balanceOf;

    event Transfer(address indexed from, address indexed to, uint256 amount);

    constructor() {
        totalSupply = 1_000_000 * 10 ** uint256(decimals);
        balanceOf[msg.sender] = totalSupply;
    }

    function transfer(address to, uint256 amount) external returns (bool) {
        require(to != address(0), "Invalid recipient");

        // Vulnerability: unchecked subtraction and addition can underflow/overflow logic.
        unchecked {
            balanceOf[msg.sender] = balanceOf[msg.sender] - amount;
            balanceOf[to] = balanceOf[to] + amount;
        }

        emit Transfer(msg.sender, to, amount);
        return true;
    }
}
