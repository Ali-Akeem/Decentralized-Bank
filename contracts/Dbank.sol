// SPDX-License-Identifier: MIT
pragma solidity >=0.4.22 <0.9.0;

//import "./Token.sol";
import "@openzeppelin/contracts/utils/math/SafeMath.sol";

contract Dbank {
  using SafeMath for uint;

  //Token private token;
  uint contractBalance = address(this).balance;
  //uint contractTokenBalance;
  //uint tokenTotalSupply;

  struct Depositer{
    uint etherBalance;
    uint depositingTime;
    //uint tokenBalance;
    bool isDeposited;
  }
  struct Borrower{
    bool isBorrowed;
    uint etherBorrowed;
    uint collateral;
    uint borrowingTime;
  }

  //uint collateral = depositer[msg.sender].tokenBalance;

  mapping(address => Depositer) public depositer;
  mapping(address => Borrower) public borrower;

  event Deposit(address indexed user, uint etherAmount, uint timeStamp);
  event Withdraw(address indexed user, uint etherAmount, uint depositTime, uint interest);
  event Borrow(address indexed user, uint etherBorrowed, uint _collateral);
  event PayOff(address indexed user, uint etherBorrowed, uint _collateral);
  
  // constructor(Token _token){
  //   token = _token;
  // }

  function getDepositersInformation() public view returns (uint, uint, uint){
    uint _etherBalance = depositer[msg.sender].etherBalance;
    uint _depositingTime = depositer[msg.sender].depositingTime;

    // uint depositTime = block.timestamp - depositer[msg.sender].depositingTime;
    uint interestPerSecond = 31668018 * (depositer[msg.sender].etherBalance / 1e18);
    uint interest = interestPerSecond * _depositingTime;

    return (_etherBalance, _depositingTime, interest);
  }

  function getBorrowersInformation() public view returns (uint, uint, uint){
    uint _etherBorrowed = borrower[msg.sender].etherBorrowed;
    uint _borrowingTime = borrower[msg.sender].borrowingTime;
    uint _collateral = borrower[msg.sender].collateral;

    return(_etherBorrowed, _borrowingTime, _collateral);
  }

  // function setUpBank() public {
  //   token.mint(address(this), 100);
  //   tokenTotalSupply = token.totalSupply();
  //   if(tokenTotalSupply != 100){
  //     token.burn(address(this), tokenTotalSupply);
  //     token.mint(address(this), 100);
  //   }
  //   contractTokenBalance = token.balanceOf(address(this));
  //   depositer[msg.sender].tokenBalance = token.balanceOf(msg.sender);
  // }

  function deposit() payable public {
    require(msg.value >= 1e18, "Error, deposit must be >= 1ETH");
   
    depositer[msg.sender].etherBalance += msg.value;
    depositer[msg.sender].depositingTime += block.timestamp;
    depositer[msg.sender].isDeposited = true;
    //depositer[msg.sender].tokenBalance += msg.value / 1e18;

    // uint tokenToBeSent = msg.value / 1e18;

    //send Token(s) to user
    //token.transferF(msg.sender, msg.value);
    //token.transfer(tx.origin, msg.value);
    // token.approve(address(this), tokenToBeSent);
    // token.transferFrom(address(this), msg.sender, tokenToBeSent);
    emit Deposit(msg.sender, msg.value, block.timestamp);
    
  }

  function withdraw(uint amount) public {
    require(amount <= depositer[msg.sender].etherBalance, "Error, you do not have that much ETH");
    require(depositer[msg.sender].isDeposited == true, "Error, no previous deposit.");
   
    //calculating interest per second
    // 1e17(10% of 1ETH)/31577600 (seconds in 365.25 days) = 31668018 
    // PRINCIPAL * interest rate * time
    uint depositTime = block.timestamp - depositer[msg.sender].depositingTime;
    uint interestPerSecond = 31668018 * (depositer[msg.sender].etherBalance / 1e18);
    uint interest = interestPerSecond * depositTime;

    //send ETH to user
    payable(msg.sender).transfer(amount + interest);

    //for event
    uint depositerBalance = depositer[msg.sender].etherBalance - amount;

    //housekeeping
    depositer[msg.sender].etherBalance - amount; //eth should decrease because its moving from the bank to the account
    if(depositerBalance == 0){
      depositer[msg.sender].depositingTime = 0;
      depositer[msg.sender].isDeposited = false;
    }else {
      depositer[msg.sender].isDeposited = true;
    }

    emit Withdraw(msg.sender, depositerBalance, depositTime, interest);

  }

  function borrow(uint amount, uint collateral) payable public {
    require(amount>=1e18, 'Error, amount must be >= 1 ETH');
    require(collateral == amount / 2, 'Error, collateral must be half the ETH you want to borrow');
    require(borrower[msg.sender].isBorrowed == false,
     "Error, account already borrowed money. If you want to borrow gain first pay off existing loan.");
     
    //require(depositer[msg.sender].etherBalance >= 1e18, "Error, account does not have the minimum collateral ether.");
    // require(token.balanceOf(msg.sender) >= 1, "Error, account does not have the minimum collateral token");

    payable(msg.sender).transfer(amount);

    //calculating interest per second
    // 1e17(10% of 1ETH)/31577600 (seconds in 365.25 days) = 31668018 
    // PRINCIPAL * interest rate * time
    uint borrowingTime = block.timestamp - borrower[msg.sender].borrowingTime;
    uint interestPerSecond = 31668018 * (borrower[msg.sender].etherBorrowed / 1e18);
    uint interest = interestPerSecond * borrowingTime;

    borrower[msg.sender].borrowingTime += block.timestamp;
    borrower[msg.sender].etherBorrowed = amount + interest;
    borrower[msg.sender].collateral = collateral;
    depositer[msg.sender].etherBalance += amount;
    borrower[msg.sender].isBorrowed = true;

    //transfer token(s) to bank as collateral
    // token.approve(msg.sender, collateral);
    // token.transferFrom(msg.sender, address(this), collateral);
    //depositer[msg.sender].tokenBalance = 0;

    emit Borrow(msg.sender, amount, collateral);
  }

  function payOff() payable public {
    require(borrower[msg.sender].isBorrowed == true, "Error, account has no loan to pay off.");
    //require(depositer[msg.sender].etherBalance >= borrower[msg.sender].etherBorrowed, "Error, account does not have enough ether to pay off loan.");
    require(borrower[msg.sender].etherBorrowed == msg.value, "Error, the amount of ETH sent does not cover the debt.");
    
    uint collateral = borrower[msg.sender].collateral ;
    payable(msg.sender).transfer(collateral);

    depositer[msg.sender].etherBalance -= msg.value;
    borrower[msg.sender].etherBorrowed = 0;
    borrower[msg.sender].collateral = 0;
    borrower[msg.sender].isBorrowed = false;
    borrower[msg.sender].borrowingTime = 0;
    //depositer[msg.sender].tokenBalance ++;

    //transfer token back to user
    // token.approve(address(this), collateral);
    // token.transferFrom(address(this), msg.sender, collateral);
    emit PayOff(msg.sender, msg.value, collateral);
  }

}
