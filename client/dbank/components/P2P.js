import {FaSearchDollar} from 'react-icons/fa'
import {RiMoneyDollarCircleFill} from 'react-icons/ri'
import { AccountContext } from "../Contexts/AccountContext"
import { useContext, useEffect, useState } from "react"
import { useQuery } from "react-query"
import { Button, GridItem, Heading, HStack, Input, NumberDecrementStepper, NumberIncrementStepper, NumberInput, NumberInputField, NumberInputStepper, SimpleGrid, Skeleton, VStack } from '@chakra-ui/react'

const P2P = () => {
  return (
    <VStack>
        <SimpleGrid columns={2} columnGap={40}>
            <P2PLending />
            <P2PTransfer />  
        </SimpleGrid>
    </VStack>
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
                <>Error getting contract information: {flaggedUsersQuery.error.message}</>
            }
    
            {flaggedUsersQuery && flaggedUsersQuery.data &&
                
                flaggedUsersQuery.data.includes(account) ? 
                <Text>Account has been flagged for not paying back loan.</Text>:
                <SimpleGrid align='center'>
                    <GridItem colSpan={2} align='center' mb={3}><Heading color='#211972' size='sm'>Peer2Peer Lending</Heading></GridItem>
                    <GridItem><Button leftIcon={<FaSearchDollar/>} colorScheme='whatsapp' as='a' href='/p2pborrow' w='200px'>Borrow ETH</Button></GridItem>
                    <GridItem><Button leftIcon={<RiMoneyDollarCircleFill/>} colorScheme='facebook' as='a' href='/p2pinvest' w='200px'>Lend ETH</Button></GridItem>
                </SimpleGrid>
                
            }
        </>
    )
}

function P2PTransfer(){
  const { account, web3} = useContext(AccountContext)
  const [ eth, setEth ] = useState(1)
  const [ receiver, setReceiver ] = useState('')

  const sendEth = async () => {
    try {
      await web3.eth.sendTransaction({
        from: account,
        to: receiver,
        value: web3.utils.toWei(eth, 'ether')
      }).then(
        function (receipt){
            console.log('Receipt: ',receipt)
        }
      )
    } catch (error) {
      console.log(error)
    }
  }

    return(
      <SimpleGrid columnGap={2} align='center'>
        <GridItem colSpan={2} align='center' mb={3}><Heading color='#211972' size='sm'>Peer2Peer Transfer...</Heading></GridItem>
        <GridItem colSpan={2}>
          <Input 
              variant='outline' 
              placeholder='Enter receivers account.' 
              w='450px'
              onChange={ e => setReceiver(e.target.value)}
              mb={2}
          />
        </GridItem>
        <GridItem>
            <NumberInput
              min={1}
              step={0.1}
              variant='outline'
              value={eth}
              onChange={ amount => setEth(amount)}
            >
              <NumberInputField />
              <NumberInputStepper>
                <NumberIncrementStepper />
                <NumberDecrementStepper />
              </NumberInputStepper>
            </NumberInput>
        </GridItem>
        <GridItem>
            <Button
              leftIcon={<RiMoneyDollarCircleFill/>} 
              colorScheme='facebook'
              onClick={sendEth}
            >
              Send ETH
            </Button>
        </GridItem>
      </SimpleGrid>
    )
  }  

export default P2P