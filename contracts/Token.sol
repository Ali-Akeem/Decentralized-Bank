// SPDX-License-Identifier: MIT
pragma solidity >=0.4.22 <0.9.0;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";

contract Token is ERC20 {
  
  //declaring class properties
  address public minter;
  event MinterChanged(address indexed from, address to);

  constructor() payable ERC20("Decentralized Bank Currency", "DBC"){
    minter = msg.sender;
  }

  //function for changing the minter
  function passMinterRole(address dBank) public returns (bool){
    require(msg.sender == minter, "Error, not authorized to change minter role");
    minter = dBank;
    emit MinterChanged(msg.sender, dBank);
    return true;
  }

  //function to mint tokens
  function mint(address account, uint amount) public {
    require(msg.sender == minter, "Error, not authorized to mint tokens");
    _mint(account, amount);
  }

  function burn(address account, uint amount) public {
     require(msg.sender == minter, "Error, not authorized to burn tokens");
    _burn(account, amount);
  }

}
