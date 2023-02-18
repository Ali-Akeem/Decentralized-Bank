import { Box } from "@chakra-ui/react"
import Nav from "./Nav"
import { useEffect, useState } from "react"
import Web3 from "web3"
import dBank from "../../../build/contracts/Dbank.json"
import Token from "../../../build/contracts/Token.json"
import { AccountContext } from "../Contexts/AccountContext";


const Layout = ({ children }) => {
  const [blockChainData, setBlockChainData] = useState({
    web3: 'undefined',
    account: '',
    token: null,
    dbank: null,
    balance: 0,
    dBankAddress: null
  })

  useEffect(()=>{
      loadBlockChainData()
  }, [blockChainData])

  const loadBlockChainData = async ()=> {
    if(typeof window.ethereum !== 'undefined'){
      const web3 = new Web3(window.ethereum)
      const netID = await web3.eth.net.getId()
      const accounts = await web3.eth.getAccounts()
      setBlockChainData({...blockChainData, web3: web3, account: accounts[0]})

      if(typeof accounts[0] !== 'undefined'){
        const balance = await web3.eth.getBalance(accounts[0])
        //balance is not updating
        setBlockChainData({...blockChainData, balance: balance})
      }else{
        window.alert('Please login with MetaMask')
      }

      try {
        const token = new web3.eth.Contract(Token.abi, Token.networks[netID].address)
        const dbank = new web3.eth.Contract(dBank.abi, dBank.networks[netID].address)
        const dBankAddress = dBank.networks[netID].address
        setBlockChainData({...blockChainData, token: token, dbank: dbank, dBankAddress: dBankAddress})
      } catch (error) {
        console.log('Error', error)
        window.alert('Contracts not deployed to the current network')
      }

      try {
        await blockChainData.dbank.methods.setUpBank().call()
        console.log('After contracts are loaded: ', blockChainData)
      } catch (error) {
        console.log('Error, setting up bank: ', error)
      }

    }else{
      window.alert('You are visiting a blockchain website, please install Metamask from here https://metamask.io/download/ to access the web application.')
    }
      
  }
  return (
    <Box 
      m={5} 
    >
      <AccountContext.Provider value={blockChainData}>
        <Nav />
        {children}
      </AccountContext.Provider>  
    </Box>  
  )
}

export default Layout