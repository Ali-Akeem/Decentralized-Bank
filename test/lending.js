const { expect, assert } = require("chai")

const Token = artifacts.require('./Token')
const DecentralizedBank = artifacts.require('./Dbank')
const Lending = artifacts.require("./Lending")

contract('Lending', async ([bank, borrower, lender])=> {
    let token, dbank, lending

    beforeEach(async ()=> {
        token = await Token.new()
        dbank = await DecentralizedBank.new(token.address)
        lending = await Lending.new(dbank.address)
    })

    it('should create a new proposal', async ()=> {
        const {logs} = await lending.createProposal(100, 50, 50, {from: borrower})
        const proposal = await lending.proposals(0)

        expect(await proposal.borrower).to.be.eq(borrower)
        assert.equal(proposal.amount, 100)
        assert.equal(proposal.time, 50)
        assert.equal(proposal.collateral,50)
        assert.equal(proposal.state, 2)
        expect(await lending.proposalToBorrower(0)).to.be.eq(borrower)
    })

    it('should allow lender to accept a borrowers proposal', async ()=> {
        await lending.createProposal(100, 50, 50, {from: borrower})
        await lending.acceptProposal(10, 2, 0, {from: lender})

        const loan = await lending.potential_lenders(0)
        assert.equal(loan.loanId, 0)
        assert.equal(loan.loanAmount, 10)
        assert.equal(loan.proposalId, 0)
        expect(Number(loan.time)).to.be.above(0)
        expect(await lending.loanToLender(0)).to.be.eq(lender)
    })

    it('should accept lender', async ()=> {
        await lending.createProposal(100, 50, 50, {from: borrower})
        await lending.acceptProposal(10, 2, 0, {from: lender})
        await lending.acceptLender(0, 0, {from: borrower})

        const loan = await lending.loans(0)
        assert.equal(loan.lender, lender)
        assert.equal(loan.loanAmount, 10)
        assert.equal(loan.interestRate, 2)
        assert.equal(loan.proposalId, 0)
        assert.equal(loan.state, 3)
    })
})
