// SPDX-License-Identifier: MIT
pragma solidity >=0.4.22 <0.9.0;
pragma experimental ABIEncoderV2;

import "@openzeppelin/contracts/utils/math/SafeMath.sol";

contract Lending {
    using SafeMath for uint256;

    enum ProposalState {
        ACCEPTED,
        ACCEPTING,
        WAITING
    }
    enum LoanState {
        REPAID,
        ACCEPTED,
        WAITING,
        PAID,
        FAILED
    }

    struct Proposal {
        uint256 proposalId;
        address borrower;
        uint256 amount;
        uint256 time;
        uint256 collateral;
        ProposalState state;
        bool sendMoney;
    }
    struct Loan {
        uint256 loanId;
        address lender;
        uint256 loanAmount;
        uint256 interestRate;
        uint256 proposalId; 
        uint256 time;
        LoanState state;
    }

    Proposal[] public proposals;
    Loan[] public potential_lenders;
    Loan[] public loans;

    mapping(uint256 => address) public proposalToBorrower;
    mapping(uint256 => address) public loanToLender;

    //borrower makes proposal
    function createProposal(uint256 _loanAmount, uint256 _time, uint256 _collateral) public {
        uint256 _proposalId = proposals.length;
        proposals.push(
            Proposal(
                _proposalId,
                msg.sender,
                _loanAmount,
                _time,
                _collateral,
                ProposalState.WAITING,
                false
            )
        );
        proposalToBorrower[_proposalId] = msg.sender;
    }

    //lennder accepts proposal and makes his own
    function acceptProposal(uint256 _loanAmount, uint256 _interestRate, uint256 _proposalId) public {
        uint256 _loanId = potential_lenders.length;
        potential_lenders.push(
            Loan(
                _loanId,
                msg.sender,
                _loanAmount,
                _interestRate,
                _proposalId,
                block.timestamp,
                LoanState.WAITING
            )
        );
        loanToLender[_loanId] = msg.sender;
        proposals[_proposalId].state = ProposalState.ACCEPTING;
    }

    //borrower accepts lenders proposal
    function acceptLender(uint256 _loanId, uint256 _proposalId) public {
        loans.push(
            Loan(
                _loanId,
                loanToLender[_loanId],
                potential_lenders[_loanId].loanAmount,
                potential_lenders[_loanId].interestRate,
                _proposalId,
                block.timestamp,
                LoanState.PAID
            )
        );
        proposals[_proposalId].state = ProposalState.ACCEPTED;
        potential_lenders[_loanId].state = LoanState.PAID;
        proposals[_proposalId].sendMoney = true;
    }

    function sendETHtoContract() public payable {
        //msg.value is the amount of wei that the msg.sender sent with this transaction.
        //If the transaction doesn't fail, then the contract now has this ETH.
    }

    function getAllPotentialLenders() public view returns (Loan[] memory) {
        return potential_lenders;
    }

    function getAllProposals() public view returns (Proposal[] memory) {
        return proposals;
    }

    function getAllLoans() public view returns (Loan[] memory) {
        return loans;
    }

    function loanPaid(uint256 _loanId) public {
        potential_lenders[_loanId].state = LoanState.REPAID;
    }

}