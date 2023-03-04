import { Box, Button, Flex, Heading, Table, TableContainer, Tbody, Td, Text, Th, Thead, Tr, useToast } from '@chakra-ui/react'
import { AccountContext } from "../Contexts/AccountContext"
import { useState, useContext, useEffect } from "react"

const P2PInvest = () => {
    const { account, lending } = useContext(AccountContext)

    let all_proposals = []
    const ProposalState = {
        0: "ACCEPTED",
        1: "ACCEPTING",
        2: "WAITING",
    };

    useEffect(() => {
        getProposals()
    }, [all_proposals])
    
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

    const getProposals = async() => {
        if(lending !== 'undefined') {
            try {
                lending?.methods.getAllProposals().call({from: account}).then(
                    data => {
                        console.log('Proposals :',data)
                        all_proposals = data
                        console.log(all_proposals)
                    }
                ).catch(err => console.log('Error while getting proposals: ', err))
            } catch (error) {
                console.log('Error getting contract information: ', error)
            }
        }else {
            showToast()
        }
    }

  return (
    <Box pt={5}>
        <Box pb={3}>
            <Heading color='#211972'>Hello Lender!</Heading>
            <Text color='#211972'>Looking for borrowers to lend some ETH, look for them below.</Text>
        </Box>
        <TableContainer 
            borderWidth='thin' 
            boxShadow='base'
            rounded='md'
        >
            <Table>
                <Thead>
                    <Tr color='#211972'>
                        <Th>Borrower Address</Th>
                        <Th>Amount</Th>
                        <Th>Due Date</Th>
                        <Th></Th>
                        {/* <Th visibility={ProposalState[proposal.state] = 0 ? 'visible' : 'hidden'}></Th> */}
                        <Th>Status</Th>
                    </Tr>
                </Thead>
                {console.log('Before dynamic mapping :',all_proposals)}
                <Tbody>
                    {console.log('inside dynamic mapping:', all_proposals)}
                    {all_proposals.map( (proposalId, borrower, amount, time, state, collateral, sendMoney) => {
                        console.log('Proposals')
                        const date = new Date(time * 1000)
                        const dueDate = date.getDate() + '/' + date.getMonth() + '/' + date.getFullYear() + ' ' + date.getHours + ':' + date.getMinutes
                        return (
                            <Tr key={proposalId}>
                                <Td>{borrower}</Td>
                                <Td>{amount}</Td>
                                <Td>{dueDate}</Td>
                                <Td>
                                    <Button 
                                        size='sm' 
                                        variant='ghost' 
                                        colorScheme='whatsapp'
                                        as='a' href='/p2pgiveloan'
                                        visibility={sendMoney = 'true' ? 'hidden' : 'visible'}
                                    >Give Loan</Button>
                                    <Button
                                        size='sm' 
                                        variant='ghost'
                                        colorScheme='facebook'
                                        visibility={sendMoney = 'true' ? 'visible' : 'hidden'}
                                    >Send Money</Button>
                                    </Td>        
                                <Td>{ProposalState[state]}</Td>
                            </Tr>
                        )
                    })}
                </Tbody>
            </Table>
        </TableContainer>
    </Box>
  )
}

export default P2PInvest