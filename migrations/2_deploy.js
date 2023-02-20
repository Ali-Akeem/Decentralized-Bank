//const Token = artifacts.require("Token");
const Dbank = artifacts.require("Dbank");
const Lending = artifacts.require("Lending");

module.exports = async function (deployer){
    //deploy Token contract
    //await deployer.deploy(Token)

    //assign token into variable to get it's address
	//const token = await Token.deployed()

    //pass token address for dBank contract(for future minting)
	//await deployer.deploy(Dbank, token.address)

    // deploy without token business
    await deployer.deploy(Dbank)

    //assign dBank contract into variable to get it's address
	const dbank = await Dbank.deployed()

    //change token's owner/minter from deployer to dBank
	//await token.passMinterRole(dbank.address)

   // deploy Lending contract
   await deployer.deploy(Lending, dbank.address)
}