import { Box, Center, CircularProgress, CircularProgressLabel, useToast } from "@chakra-ui/react"
import Nav from "./Nav"
import { useEffect, useState } from "react"
import Web3 from "web3"
import dBank from "../../../build/contracts/Dbank.json"
import lendingContract from "../../../build/contracts/Lending.json"
//import Token from "../../../build/contracts/Token.json"
import { AccountContext } from "../Contexts/AccountContext";


const Layout = ({ children }) => {
  const [blockChainData, setBlockChainData] = useState({
    web3: 'undefined',
    account: '',
    //token: null,
    dbank: null,
    lending: null,
    balance: '',
    dBankAddress: null
  })

  const toast = useToast()
  const showToast = (title, description, status) => {
    toast({
      position: 'top',
      variant: 'subtle',
      title: `${title}`,
      description: `${description}`,
      status: `${status}`,
      isClosable: true,
      duration: 9000,
    })
  
  }
  
  useEffect(()=>{
      loadBlockChainData()
      //setUpBank()
  }, [])

  let web3, netID, accounts, balance
  
  const loadBlockChainData = async ()=> {
    if(typeof window.ethereum !== 'undefined'){
      web3 = new Web3(window.ethereum)
      netID = await web3.eth.net.getId()
      accounts = await web3.eth.getAccounts()

      if(typeof accounts[0] !== 'undefined'){
        balance = await web3.eth.getBalance(accounts[0])
      }else {
        showToast('Metamask Error!','Please login with MetaMask.', 'warning')
        //window.alert('Please login with MetaMask')
      }
      
      
      
      try {
        //const token = new web3.eth.Contract(Token.abi, Token.networks[netID].address)
        const dbank = new web3.eth.Contract(dBank.abi, dBank.networks[netID].address)
        const lending = new web3.eth.Contract(lendingContract.abi, lendingContract.networks[netID].address)
        const dBankAddress = dBank.networks[netID].address

        setBlockChainData({
          ...blockChainData, 
          web3: web3, account: accounts[0], 
          balance: balance, 
          //token: token, 
          dbank: dbank,
          lending: lending,
          dBankAddress: dBankAddress})
      } catch (error) {
        console.log('Error', error)
        showToast('Blockchain Contract Error!', 'Contracts not deployed on the current network', 'error')
        //window.alert('Contracts not deployed on the current network')
      }
    }else{
      showToast(
        'Metamask Error!',
        'You are visiting a blockchain website, please install Metamask from https://metamask.io/download/ to access the web application.',
        'error'
      )
      //window.alert()
    }  
  }

  // const setUpBank = async() => {
  //   try {
  //     await blockChainData.dbank?.methods.setUpBank().call()
  //   } catch (error) {
  //     console.log('Error, setting up bank: ', error)
  //   }
  // }
  
  return (
    <Box 
      m={5} 
    >
      <AccountContext.Provider value={blockChainData}>
        <Nav />
        { typeof blockChainData.account === 'undefined' && 
          <Center mt={10}>
            <CircularProgress isIndeterminate color="#211972" size='400px' thickness='4px'>
              <CircularProgressLabel>...</CircularProgressLabel>
            </CircularProgress>
          </Center>
        }
        { typeof blockChainData.account !== 'undefined' && children }
      </AccountContext.Provider>  
    </Box>  
  )
}

export default Layout