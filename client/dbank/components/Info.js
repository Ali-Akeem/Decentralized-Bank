import { Icon, Text, useToast, VStack } from "@chakra-ui/react"
import { BsFillPersonFill } from 'react-icons/bs'
import { AccountContext } from "../Contexts/AccountContext"
import { useState, useContext } from "react"
import web3 from "web3"

const Info = () => {
  const { account, dbank} = useContext(AccountContext)
  const [ accountInfo, setAccountInfo] = useState({
    ethBalance: '',
    ethBorrowed: '',
    ethcollateral: ''
  })

  const toast = useToast()

  const showToast = () => {
    toast({
      position: 'top',
      variant: 'subtle',
      title: 'Smart Contract Error!',
      description: 'Oops!',
      status: 'error',
      isClosable: true,
      duration: 9000,
    })
  }

  const getAccountInfo = async() => {
    if(dbank !== 'undefined'){
      try {
        const {balance} = await dbank?.methods.getDepositersInformation().call()
        const {borrowed, time, collateral} = await dbank?.methods.getBorrowersInformation().call()
        const balanceETH = web3.utils.fromWei(`${balance}`,'ether').toString()
        const borrowedETH = web3.utils.fromWei(`${borrowed}`,'ether').toString()
        const collateralEth = web3.utils.fromWei(`${collateral}`, 'ether').toString()
        setAccountInfo({... accountInfo, balanceETH, borrowedETH, collateralEth})
      } catch (error) {
        console.log('Error, getting account info: ', error)
      }
    }else {
      showToast()
    }
    
  }
  getAccountInfo()
  
  return (
    <VStack borderWidth='thin' boxShadow='base' w='300px' h='550px'>
        <Icon as={BsFillPersonFill} color='#211972'/>
        <Text color='#211972' textOverflow='ellipsis'>Account number: {account}</Text>
        <br />
        <Text color='#211972'>Your ETH Balance: {accountInfo.ethBalance}</Text>
        <br />
        <Text color='#211972'>ETH Borrowed: {accountInfo.ethBorrowed}</Text>
        <br />
        <Text color='#211972'>Collateral paid to the bank: {accountInfo.ethcollateral}</Text>
    </VStack>
  )
}

export default Info