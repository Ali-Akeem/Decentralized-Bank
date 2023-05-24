import { Box, Heading, Icon, Text, useToast, VStack } from "@chakra-ui/react"
import { BsFillPersonFill } from 'react-icons/bs'
import { AccountContext } from "../Contexts/AccountContext"
import { useState, useContext, useEffect } from "react"
import web3 from "web3"
import { useQuery } from 'react-query' 

const Info = () => {
  const { account, dbank} = useContext(AccountContext)
  const [ accountInfo, setAccountInfo] = useState({
    ethBalance: 0,
    interest: 0,
    ethBorrowed: 0,
    ethcollateral: 0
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

  const depositersInfoQuery = useQuery({
    queryKey: ['depositersInfo'],
    queryFn: () =>  dbank?.methods.getDepositersInformation().call({from: account}),
    onSuccess: (depositersInfo) => {
      if(depositersInfo !== undefined){
      const balanceEth = web3.utils.fromWei(`${depositersInfo[0]}`, 'ether')
      const interestEth = web3.utils.fromWei(`${depositersInfo[2]}`, 'ether')
      setAccountInfo({...accountInfo, ethBalance: balanceEth, interest: interestEth})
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
  
  function truncateMiddle(word) {
    const tooLongChars = 38; // arbitrary

    if (word.length < tooLongChars) {
        return word;
    }

    const ellipsis = '...';
    //const charsOnEitherSide = Math.floor(tooLongChars / 2) - ellipsis.length;
    

    return word.slice(0, 30) + ellipsis + word.slice(-4)

    //return word.slice(0, charsOnEitherSide) + ellipsis + word.slice(-charsOnEitherSide);
  }
  
  return (
    <VStack 
      borderWidth='thin' 
      boxShadow='base' 
      w='400px' h='410px' 
      shouldWrapChildren 
      pl={3} 
      align='start'
      rounded='md'
      mt={3} 
      _hover={{borderColor: '#E8963F'}}
    >
        <br/>
        <Box
          borderWidth='thin' 
          boxShadow='base'
          rounded='lg'
          bg='#EFF1F4'
          p={2}
        >
          <Heading color='#211972' size='sm'>Account number:</Heading>
          <Text  color='#211972' size='md' as='bold' opacity={0.5}>{ truncateMiddle(account) }</Text>
        </Box>
        <Box
          borderWidth='thin' 
          boxShadow='base'
          rounded='lg'
          bg='#EFF1F4'
          p={2}
        >
          <Heading color='#211972' size='sm'>Your ETH Balance:</Heading>
          <Text color='#211972' size='md' as='bold' opacity={0.5}>{accountInfo.ethBalance} ETH</Text>
        </Box>
        <Box
          borderWidth='thin' 
          boxShadow='base'
          rounded='lg'
          bg='#EFF1F4'
          p={2}
        >
          <Heading color='#211972' size='sm'>Your ETH Balance + Interest:</Heading>
          <Text color='#211972' size='md' as='bold' opacity={0.5}>{parseInt(accountInfo.ethBalance) + parseInt(accountInfo.interest)} ETH</Text>
        </Box>
        <Box
          borderWidth='thin' 
          boxShadow='base'
          rounded='lg'
          bg='#EFF1F4'
          p={2}
        >
          <Heading color='#211972' size='sm'>ETH Borrowed:</Heading>
          <Text  color='#211972' size='md' as='bold' opacity={0.5}>{accountInfo.ethBorrowed} ETH</Text>
        </Box>
        <Box
          borderWidth='thin' 
          boxShadow='base'
          rounded='lg'
          bg='#EFF1F4'
          p={2}
        >
          <Heading color='#211972' size='sm'>Collateral paid to the bank:</Heading>
          <Text color='#211972' size='md' as='bold' opacity={0.5}>{accountInfo.ethcollateral} ETH</Text>
        </Box>
    </VStack>
  )
}

export default Info