import { Box, Button, Flex, GridItem, Heading, HStack, Icon, Input, SimpleGrid, Skeleton, Spacer, Stack, Text, useToast, VStack } from "@chakra-ui/react"
import {FaEthereum} from 'react-icons/fa'
import {FaSearchDollar} from 'react-icons/fa'
import {RiMoneyDollarCircleFill} from 'react-icons/ri'
import { AccountContext } from "../Contexts/AccountContext"
import { useContext, useEffect, useState } from "react"
import { useQuery } from "react-query"

export default function Services(){
  return (
    <SimpleGrid columns={2} spacing={10}>
      <Service 
        heading='Deposit' 
        text='Minimum deposit amount is 1ETH.'
        servicePage= 'deposit'
      />
      <Service 
        heading='Withdraw' 
        text='Interest rate is 10% per second.'
        servicePage='withdraw'
      />
      <Service 
        heading='Borrow' 
        text='You can only borrow some ETH if you have deposited some ETH into Dbank, and you can only borrow once before you pay off debt.'
        servicePage= 'borrow'
      />
      <PayOffService heading='PayOff Loan' text='Interest rate is 10% per second.'/>
      {/* <GridItem colSpan={2} align='center'><Heading color='#211972' size='sm'>Peer2Peer Lending...</Heading></GridItem>
      <P2PLending /> */}
      
    </SimpleGrid>
  )
}

function Service({ heading, text, servicePage}){
  return(
      <Box 
        borderWidth='thin'
        boxShadow='base' 
        rounded='md' 
        p={3} 
        w='400px' h='auto'
        _hover={{borderColor: '#E8963F'}}
      >
        <Flex>
          <VStack align='start'>
            <Heading size='sm' color='#211972'>{heading}</Heading>
            <Text color='#211972' opacity={0.5} fontSize='sm'>{text}</Text>
            <Button
              as='a'
              href={'/' + servicePage}
              color='#211972'
              variant='outline'
            >{heading}</Button>
          </VStack>
          <Spacer />
          <Icon as={FaEthereum} color='#211972'/>
        </Flex>
      </Box>
  )
}

function PayOffService({ heading, text}){

  const {account, dbank} = useContext(AccountContext)
  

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
  
  const {data} = useQuery({
    queryKey: ['borrowersInfo'],
    queryFn: () => dbank?.methods.getBorrowersInformation().call({from: account}),
    onError: (err) => console.log('Error getting contract information: ', err),
    refetchInterval: 1000,
  })

  const payOffOnclick = async (e) => {
    e.preventDefault()
    if(dbank !== 'undefined'){
      try {
        if(data !== undefined){
          await dbank.methods.payOff().send({value: data[0].toString(), from: account})
        } 
      } catch (error) {
        console.log('Error, payoff: ', error)
      }
    }else {
      showToast()
    }
  }

  return(
      <Box 
        borderWidth='thin'
        boxShadow='base' 
        rounded='md' 
        p={3} 
        w='400px' h='auto'
        _hover={{borderColor: '#E8963F'}}
      >
        <Flex>
          <VStack align='start'>
            <Heading size='sm' color='#211972'>{heading}</Heading>
            <Text color='#211972' opacity={0.5} fontSize='sm'>{text}</Text>
            <Button
              color='#211972'
              variant='outline'
              onClick={payOffOnclick}
            >{heading}</Button>
          </VStack>
          <Spacer />
          <Icon as={FaEthereum} color='#211972'/>
        </Flex>
      </Box>
  )
}

function P2PLending(){
  const {account, lending} = useContext(AccountContext)

  const flaggedUsersQuery = useQuery({
    queryKey: ['flagged-users'],
    queryFn: () => lending?.methods. getFlaggedUsers().call({from: account}),
    onError: (err) => console.log('Error getting contract information: ', err),
    refetchInterval: 3000,
  })

  return(
    <>
      {flaggedUsersQuery.isLoading && 
        <>
          <Button><Skeleton /></Button>
          <Button><Skeleton /></Button>
        </>
      }

      {
        flaggedUsersQuery.isError &&
        <Text>Error getting contract information: {flaggedUsersQuery.error.message}</Text>
    }

    {flaggedUsersQuery && flaggedUsersQuery.data &&
      
      flaggedUsersQuery.data.includes(account) ? 
      <Text>Account has been flagged for not paying back loan.</Text>:
      <> 
        <Button leftIcon={<FaSearchDollar/>} colorScheme='whatsapp' as='a' href='/p2pborrow'>Need ETH</Button>
        <Button leftIcon={<RiMoneyDollarCircleFill/>} colorScheme='facebook' as='a' href='/p2pinvest'>Invest ETH</Button>
      </>
       
    }
    </>
  )
}

// function P2PTransfer(){
//   return(
//     <VStack>
//       <Input variant='outline' placeholder='Enter receivers account'/>
//       <Button
//         leftIcon={<RiMoneyDollarCircleFill/>} 
//         colorScheme='facebook'
//       >
//         Send ETH
//       </Button>
//     </VStack>
//   )
// }