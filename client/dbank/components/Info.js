import { Box, Icon, Text, useToast, VStack } from "@chakra-ui/react"
import { BsFillPersonFill } from 'react-icons/bs'
import { AccountContext } from "../Contexts/AccountContext"
import { useState, useContext, useEffect } from "react"
import web3 from "web3"
import { useQuery } from 'react-query' 

const Info = () => {
  const { account, dbank} = useContext(AccountContext)
  const [ accountInfo, setAccountInfo] = useState({
    ethBalance: '0',
    ethBorrowed: '0',
    ethcollateral: '0'
  })

  // useEffect(()=> {
  //   getAccountInfo()
  // })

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

  const depositersInfoQuery = useQuery({
    queryKey: ['depositersInfo'],
    queryFn: () =>  dbank?.methods.getDepositersInformation().call({from: account}),
    onSuccess: (depositersInfo) => {
      if(depositersInfo !== undefined){
      const balanceEth = web3.utils.fromWei(`${depositersInfo[0]}`, 'ether')
      setAccountInfo({...accountInfo, ethBalance: balanceEth})
      }
    },
    onError: () => showToast(),
    refetchInterval: 1000,
  })
  
  const borrowersInfoQuery = useQuery({
    queryKey: ['borrowersInfo'],
    queryFn: () =>  dbank?.methods.getBorrowersInformation().call({from: account}),
    onSuccess: (borrowersInfo) => {
      if(borrowersInfo !== undefined){
      const borrowedEth = web3.utils.fromWei(`${borrowersInfo[0]}`, 'ether')
      const collateralEth = web3.utils.fromWei(`${borrowersInfo[2]}`, 'ether')
      setAccountInfo({...accountInfo, ethBorrowed:borrowedEth, ethcollateral: collateralEth})
      }
    },
    onError: () => showToast(),
    refetchInterval: 1000,
  })

  // const getAccountInfo = async() => {
  //   if(dbank !== 'undefined'){
  //     try {
  //       dbank?.methods.getDepositersInformation().call({from: account}).then(
  //         depositersInfo => {
  //           //console.log(depositersInfo[0])
  //           const balanceEth = web3.utils.fromWei(`${depositersInfo[0]}`, 'ether')
  //           setAccountInfo({...accountInfo, ethBalance: balanceEth})
  //         }).catch(err => {
  //           console.log(err)
  //         })

  //       dbank?.methods.getBorrowersInformation().call({from: account}).then(
  //         borrowersInfo => {
  //           //console.log(borrowersInfo[0], borrowersInfo[2])
  //           const borrowedEth = web3.utils.fromWei(`${borrowersInfo[0]}`, 'ether')
  //           const collateralEth = web3.utils.fromWei(`${borrowersInfo[2]}`, 'ether')
  //           setAccountInfo({...accountInfo, ethBorrowed:borrowedEth, ethcollateral: collateralEth})
  //         }).catch(err => {
  //           console.log(err)
  //         })
  //     } catch (error) {
  //       console.log('Error, getting account info: ', error)
  //     }
  //   }else {
  //     showToast()
  //   }
    
  // }

  
  

  function truncateMiddle(word) {
    // const tooLongChars = 15; // arbitrary

    // if (word.length < tooLongChars) {
    //     return word;
    // }

    const ellipsis = '...';
    //const charsOnEitherSide = Math.floor(tooLongChars / 2) - ellipsis.length;
    

    return word.slice(0, 5) + ellipsis + word.slice(-4)

    //return word.slice(0, charsOnEitherSide) + ellipsis + word.slice(-charsOnEitherSide);
}
  
  return (
    <VStack 
      borderWidth='thin' 
      boxShadow='base' 
      w='400px' h='550px' 
      shouldWrapChildren 
      pl={3} pt={10} 
      align='start'
      rounded='md' 
      _hover={{borderColor: '#E8963F'}}
    >
        <Box
          borderWidth='thin' 
          boxShadow='base'
          rounded='lg'
          bg='#EFF1F4'
          p={2}
        >
          <Text color='#211972' size='sm'>Account number:</Text>
          <Text size='md' as='bold'>{ account }</Text>
        </Box>
        <br/>
        <Box
          borderWidth='thin' 
          boxShadow='base'
          rounded='lg'
          bg='#EFF1F4'
          p={2}
        >
          <Text color='#211972' size='sm'>Your ETH Balance:</Text>
          <Text color='#211972' size='md' as='bold'>{accountInfo.ethBalance} ETH</Text>
        </Box>
        <br/>
        <Box
          borderWidth='thin' 
          boxShadow='base'
          rounded='lg'
          bg='#EFF1F4'
          p={2}
        >
          <Text color='#211972' size='sm'>ETH Borrowed:</Text>
          <Text color='#211972'size='md' as='bold'>{accountInfo.ethBorrowed} ETH</Text>
        </Box>
        <br/>
        <Box
          borderWidth='thin' 
          boxShadow='base'
          rounded='lg'
          bg='#EFF1F4'
          p={2}
        >
          <Text color='#211972' size='sm'>Collateral paid to the bank:</Text>
          <Text color='#211972'size='md' as='bold'>{accountInfo.ethcollateral} ETH</Text>
        </Box>
    </VStack>
  )
}

export default Info