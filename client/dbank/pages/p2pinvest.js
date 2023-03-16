import { Box, Button, Heading, IconButton, ListIcon, ListItem, Skeleton, Table, TableContainer, Tbody, Td, Text, Th, Thead, Tr, UnorderedList, useToast } from '@chakra-ui/react'
import { AccountContext } from "../Contexts/AccountContext"
import { useContext, useState } from "react"
import { useQuery, useQueries } from 'react-query'
import {FiFlag} from 'react-icons/fi' 
import CloseIcon from '@chakra-ui/icons'


const P2PInvest = () => {
    const { account, lending, web3 } = useContext(AccountContext)
    const ProposalState = {
        0: "ACCEPTED",
        1: "ACCEPTING",
        2: "WAITING",
        3: "REPAID",

    };

    const proposalQuery = useQuery({
       queryKey: ['proposals'],
       queryFn: () => lending?.methods.getAllProposals().call({from: account}),
       onError: (err) => console.log('Error getting contract information: ', err),
       refetchInterval: 1000,
    })

    const loansQuery = useQuery({
        queryKey: ['loans'],
        queryFn: () => lending?.methods.getAllLoans().call({from: account}),
        onError: (err) => console.log('Error getting contract information: ', err),
        refetchInterval: 1000,
    })

    const loanIds = []
    loansQuery.data && loansQuery?.data.map(loan => loanIds.push(loan.proposalId))

    const proposalToBorrowerQuery = useQueries( loanIds &&
        loanIds?.map(id =>{
            return {
                queryKey: ['proposalToBorrower'],
                queryFn: () => lending?.methods.proposalToBorrower(id).call({from: account}),
                onError: (err) => console.log('Error getting contract information: ', err),
                refetchInterval: 1000,
                enabled: !!loanIds,
            }
        })
    )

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

    const sendMoney = async () => {
        if(loansQuery.data !== undefined && proposalToBorrowerQuery !== undefined){
            const loan = loansQuery?.data
            const borrower = proposalToBorrowerQuery[0]?.data
            // const amount = web3.utils.toWei(`${loan[0].loanAmount}`, 'ether').toString()
            const amount = loan[0].loanAmount
            try {
                web3.eth.sendTransaction({
                    from: account, 
                    to: borrower, 
                    value: amount
                }).then(
                    function(receipt){
                        console.log(receipt)
                    }
                )
            } catch (error) {
                console.log('Failed to send ETH: ', error)
            }
            
        }
    }
    const flagUsersQuery = useQuery({
        queryKey: ['flagged-users'],
        queryFn: () => lending?.methods. getFlaggedUsers().call({from: account}),
        onError: (err) => console.log('Error getting contract information: ', err),
        refetchInterval: 3000,
    })

    const flagUser = async (proposalId) => {
        if(lending !== undefined){
            try {
                await lending?.methods.flagUser(proposalId).send({from:account})
            } catch (error) {
                console.log('Flaging user error:', error)
            }
        }
    }

    const [show, setShow] = useState(true)
    const [buttonShow, setButtonShow] = useState(true)

  return (
    <Box pt={5}>
        <Box pb={3}>
            <Heading color='#211972'>Hello Lender!</Heading>
            <Text color='#211972'>Looking for borrowers to lend some ETH, look for them below.</Text>
        </Box>
        {flagUsersQuery.data && flagUsersQuery.data.map(flaggedUser => {
            return (
                <UnorderedList>
                    <ListItem>
                        <ListIcon as={CloseIcon} color='red'/>
                        {flaggedUser}
                    </ListItem>
                </UnorderedList>
            )
        })}
        <TableContainer 
            borderWidth='thin' 
            boxShadow='base'
            rounded='md'
        >
            <Table>
                <Thead>
                    <Tr color='#211972'>
                        <Th>Proposal ID</Th>
                        <Th>Borrower Address</Th>
                        <Th>Amount</Th>
                        <Th>Due Date</Th>
                        <Th></Th>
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
                            <Td><Skeleton/></Td>
                        </Tr>
                    }

                    { proposalQuery.error && 
                        <Tr>
                            <Td><Text>Error getting contract information: {proposalQuery.error.message}</Text></Td>
                        </Tr>
                    }

                    { proposalQuery.data && proposalQuery.data.map( proposal => {
                        if(account !== proposal.borrower){
                            const date = new Date(proposal.time * 1000)
                            const dueDate = date.getDate() + '-' + (date.getMonth() + 1) + '-' + date.getFullYear()
                            const currentDate = new Date()
                            return (
                                <Tr key={proposal.proposalId}>
                                    <Td>{proposal.proposalId}</Td>
                                    <Td>{proposal.borrower}</Td>
                                    <Td>{ web3.utils.fromWei(`${proposal.amount}`, 'ether')} ETH</Td>
                                    <Td>{dueDate}</Td>
                                    <Td>{ currentDate.getTime() > date.getTime() && proposal.state == 0 && show &&
                                            <IconButton
                                                colorScheme='red'
                                                variant='ghost' 
                                                icon={<FiFlag/>}
                                                onClick = {
                                                    () => {
                                                        flagUser(proposal.proposalId)
                                                        setShow(false)
                                                    }
                                                }
                                            />
                                        }
                                    </Td>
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
                                            onClick={() => {
                                                sendMoney
                                                
                                            }}
                                        >Send Money</Button>
                                        </Td>        
                                    <Td>{ProposalState[proposal.state]}</Td>
                                </Tr>
                            )
                        } else return
                    })}
                </Tbody>
            </Table>
        </TableContainer>
    </Box>
  )
}

export default P2PInvest