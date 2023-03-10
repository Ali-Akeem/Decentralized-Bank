import { Box, Button, Flex, Heading, Skeleton, Table, TableContainer, Tbody, Td, Text, Th, Thead, Tr, useToast } from '@chakra-ui/react'
import { AccountContext } from "../Contexts/AccountContext"
import { useState, useContext, useEffect } from "react"
import { useQuery } from 'react-query' 
import web3 from "web3"


const P2PInvest = () => {
    const { account, lending } = useContext(AccountContext)
    const ProposalState = {
        0: "ACCEPTED",
        1: "ACCEPTING",
        2: "WAITING",
    };


    const proposalQuery = useQuery({
       queryKey: ['proposals'],
       queryFn: () => lending?.methods.getAllProposals().call({from: account}),
       onError: () => showToast(),
       refetchInterval: 1000,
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


    // useEffect(() => {
    //     getProposals()
    // }, [all_proposals])

    // const getProposals = async() => {
    //     if(lending !== 'undefined') {
    //         try {
    //             lending?.methods.getAllProposals().call({from: account}).then(
    //                 data => {
    //                     console.log('Proposals :',data)
    //                     all_proposals = data
    //                     console.log(all_proposals)
    //                 }
    //             ).catch(err => console.log('Error while getting proposals: ', err))
    //         } catch (error) {
    //             console.log('Error getting contract information: ', error)
    //         }
    //     }else {
    //         showToast()
    //     }
    // }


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
                        <Th>Status</Th>
                    </Tr>
                </Thead>
                <Tbody>
                    { proposalQuery.isLoading && 
                        <Tr>
                            <Td><Skeleton/></Td>
                            <Td><Skeleton/></Td>
                            <Td><Skeleton/></Td>
                            <Td><Skeleton/></Td>
                            <Td><Skeleton/></Td>
                        </Tr>
                    }

                    { proposalQuery.error && 
                        <Tr>
                            <Td><Text>Error getting contract information: {proposalQuery.error.message}</Text></Td>
                        </Tr>
                    }

                    { proposalQuery.data && proposalQuery.data.map( proposal => {
                        const date = new Date(proposal.time * 1000)
                        const dueDate = date.getDate() + '/' + date.getMonth() + '/' + date.getFullYear()
                        return (
                            <Tr key={proposal.proposalId}>
                                <Td>{proposal.borrower}</Td>
                                <Td>{ web3.utils.fromWei(`${proposal.amount}`, 'ether')} ETH</Td>
                                <Td>{dueDate}</Td>
                                <Td>
                                    <Button 
                                        size='sm' 
                                        variant='ghost' 
                                        colorScheme='whatsapp'
                                        as='a' href={`/p2pgiveloan?borrower=${proposal.proposalId}`}
                                        visibility={proposal.sendMoney ? 'hidden' : 'visible'}
                                    >Give Loan</Button>
                                    <Button
                                        size='sm' 
                                        variant='ghost'
                                        colorScheme='facebook'
                                        visibility={proposal.sendMoney ? 'visible' : 'hidden'}
                                    >Send Money</Button>
                                    </Td>        
                                <Td>{ProposalState[proposal.state]}</Td>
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