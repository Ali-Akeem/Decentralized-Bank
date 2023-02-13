//import { tokens, ether, ETHER_ADDRESS, EVM_REVERT, wait } from './helpers'
const { expect } = require('chai')
const { tokens, ether, ETHER_ADDRESS, EVM_REVERT, wait } = require('./helpers')

const Token = artifacts.require('./Token')
const DecentralizedBank = artifacts.require('./Dbank')
const BigNumber = require('bignumber.js')


require('chai')
  .use(require('chai-as-promised'))
  .should()

contract('Dbank', ([deployer, user])=> {
    let dbank, token
    const interestPerSecond = 31668018

    beforeEach(async ()=> {
        token = await Token.new()
        dbank = await DecentralizedBank.new(token.address)
        await token.passMinterRole(dbank.address, {from: deployer})
        await dbank.setUpBank()
    })

    describe('testing token contract...', ()=> {
        describe('success', () => {
            it('checking token name', async ()=> {
                expect(await token.name()).to.be.eq('Decentralized Bank Currency')
            })

            it('checking token symbol', async ()=> {
                expect(await token.symbol()).to.be.eq('DBC')
            })

            it('checking token initial total supply', async ()=> {
                expect(Number(await token.totalSupply())).to.eq(100)
            })

            it('dBank should have Token minter role', async ()=> {
                expect(await token.minter()).to.eq(dbank.address)
            })
        })

        describe('failure', ()=> {
            it('passing minter role should be rejected', async ()=> {
                await token.passMinterRole(user, {from: deployer}).should.be.rejectedWith(EVM_REVERT)
            })

            it('tokens minting should be rejected', async ()=> {
                await token.mint(user, '1', {from: deployer}).should.be.rejectedWith(EVM_REVERT)
            })
        })
    })

    describe('testing deposit...', ()=> {
        describe('success', ()=> {
            beforeEach(async ()=> {
                await dbank.deposit({value: 10**18, from: user})
            })

            it('balance should increase', async ()=> {
                expect(Number((await dbank.depositer(user)).etherBalance)).to.eq(10**18)
            })

            it('deposit time should > 0', async ()=> {
                expect(Number((await dbank.depositer(user)).depositingTime)).to.be.above(0)
            })

            it('deposit status should eq true', async ()=> {
                expect((await dbank.depositer(user)).isDeposited).to.eq(true)
            })

            it('token balance should increase', async ()=> {
                expect(Number((await dbank.depositer(user)).tokenBalance)).to.eq(1)
            })
        })

        describe('failure', ()=> {
            it('depositing should be rejected', async ()=> {
                await dbank.deposit({value: 10**16, from: user}).should.be.rejectedWith(EVM_REVERT)
            })
        })
    })

    describe('testing withdraw...', ()=> {
        let balance, interest

        describe('success', ()=> {
            beforeEach(async ()=> {
                await dbank.deposit({value: web3.utils.toWei('2', 'ether'), from: user})
                await wait(2) // accruing interest
                balance = await web3.eth.getBalance(user)
                await dbank.withdraw(new BigNumber(10**18), {from: user})
                //interest = interestPerSecond * Number(await dbank.depositer(user).depositingTime) 
            })

            it('balances should decrease', async ()=> {
                expect(Number(await web3.eth.getBalance(dbank.address))).to.be.below(20**18) //below because of interest
                //we expect the etherbalance to reduce by the withdrawn amount and isDeposited to remain true since there is some eth left in the account.
                expect(Number((await dbank.depositer(user)).etherBalance)).to.below(20**18)
                expect((await dbank.depositer(user)).isDeposited).to.eq(true)
            })

            it('user should receive ether back', async ()=> {
                expect(Number(await web3.eth.getBalance(user))).to.be.above(Number(balance))
                //expect(Number(await web3.eth.getBalance(user))) needs to check balance increases by amount and interest
            })

            // it('depositer data should be reset', async ()=> {
            //     let ethBalance = Number((await dbank.depositer(user)).etherBalance) 
            //     console.log(ethBalance)
            //     await dbank.withdraw(new BigNumber(10**18), {from:user})
            //     console.log(ethBalance)
            //     expect(Number((await dbank.depositer(user)).etherBalance)).to.be.eq(0)
            //     expect(Number((await dbank.depositer(user)).depositingTime)).to.be.eq(0)
            //     expect((await dbank.depositer(user)).isDeposited).to.eq(false)
            // })

        })

        describe('failure', ()=> {
            it('withdrawing should be rejected', async () =>{
                await dbank.deposit({value: 10**18, from: user}) 
                await wait(2) //accruing interest
                await dbank.withdraw(new BigNumber(10**18), {from: deployer}).should.be.rejectedWith(EVM_REVERT) //wrong user
            })
        })
    })

    describe('testing borrow...', ()=> {
        let balance

        describe('success', ()=> {
            beforeEach(async ()=> {
                await dbank.deposit({value: 10**18, from: user})
                balance = await web3.eth.getBalance(user)
                await dbank.borrow(new BigNumber(10**18), {from: user})
            })

            it('balance of user should increase', async ()=> {
                expect(Number(await web3.eth.getBalance(user))).to.be.above(Number(balance))
                expect(Number((await dbank.depositer(user)).etherBalance)).to.be.above(10**18)
            })

            it('eth borrowed should increase', async ()=> {
                expect(Number((await dbank.borrower(user)).etherBorrowed)).to.be.eq(10**18)
            })

            it('borrowing time > 0', async ()=> {
                expect(Number((await dbank.borrower(user)).borrowingTime)).to.be.above(0)
            })

            it('borrowing status should be true', async ()=> {
                expect((await dbank.borrower(user)).isBorrowed).to.eq(true)
            })

            it('token balance should be equal to 0', async ()=> {
                expect(Number((await dbank.depositer(user)).tokenBalance)).to.eq(0)
            })
        })

        describe('failure', ()=> {
            it('borrowing should be rejected', async ()=> {
                await dbank.borrow(new BigNumber(10**16), {from: user}).should.be.rejectedWith(EVM_REVERT)
            })
        })
    })

    describe('testing payOff...', ()=> {
        let balance, ethBorrowed, dbankBalance

        describe('success', ()=> {
            beforeEach(async ()=> {
                await dbank.deposit({value: 10**18, from: user})
                await dbank.borrow(new BigNumber(10**18), {from: user})
                ethBorrowed = Number((await dbank.borrower(user)).etherBorrowed)
                balance = Number((await dbank.depositer(user)).etherBalance)
                dbankBalance = await dbank.balance
                await dbank.payOff({value: ethBorrowed, from: user})
            })

            it('user eth balance should decrease', async ()=> {
                expect(Number((await dbank.depositer(user)).etherBalance)).to.be.below(balance)
            })

            // it('dbank balance to increase', async ()=> {
            //     expect(Number(dbankBalance)).to.increase(ethBorrowed)
            // })

            it('user data to be reset', async ()=> {
                expect(Number((await dbank.borrower(user)).borrowingTime)).to.be.eq(0)
                expect((await dbank.borrower(user)).isBorrowed).to.eq(false)
                expect(Number((await dbank.borrower(user)).etherBorrowed)).to.be.eq(0)
            })

            it('user token balance to increase', async ()=> {
                expect(Number((await dbank.depositer(user)).tokenBalance)).to.eq(1)
            })
        })

        describe('failure', ()=> {
            it('paying off should be rejected', async ()=> {
                await dbank.deposit({value: 10**18, from: user})
                await dbank.borrow(new BigNumber(10**18), {from: user})
                await dbank.payOff({from: deployer}).should.be.rejectedWith(EVM_REVERT) //wrong user
            })
        })
    })
    
})