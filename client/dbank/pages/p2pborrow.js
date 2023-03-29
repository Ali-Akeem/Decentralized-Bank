import { Box, Flex, FormControl, FormLabel, Input, NumberDecrementStepper, NumberIncrementStepper, NumberInput, NumberInputField, NumberInputStepper, Table, Thead, Tbody, Tfoot, Tr, Th, Td, TableCaption, TableContainer, Button, useToast, Heading, Text, Center, VStack, Skeleton, IconButton } from "@chakra-ui/react"
import {FaSearchDollar} from 'react-icons/fa'
import { AccountContext } from "../Contexts/AccountContext"
import { useState, useContext, useEffect } from "react"
import { useQuery, useQueries } from 'react-query' 
// import {BsTrash3} from 'react-icons/bs'


const P2PBorrow = () => {
    const { account, lending , web3} = useContext(AccountContext)
    // const[lenders, setLenders] = useState()    

    const LoanState = {
        0: "REPAID",
        1: "ACCEPTED",
        2: "WAITING",
        3: "PAID",
        4: "FAILED",
    };
    

    const lendersQuery = useQuery({
        queryKey: ['lenders'],
        queryFn: () => lending?.methods.getAllPotentialLenders().call({from: account}),
        onError: (err) => console.log('Error getting contract information: ', err),
        // onSuccess: (data) => setLenders(data),
        refetchInterval: 5000,
    })

    // const lenderIds = []
    // lendersQuery.data && lendersQuery?.data.map(lender => lenderIds.push(lender.proposalId))

    // const proposalToBorrowerQuery = useQueries( lenderIds &&
    //     lenderIds?.map(id =>{
    //         return {
    //             queryKey: ['proposalToBorrower'],
    //             queryFn: () => lending?.methods.proposalToBorrower(id).call({from: account}),
    //             onError: (err) => console.log('Error getting contract information: ', err),
    //             refetchInterval: 1000,
    //             enabled: !!lenderIds,
    //         }
    //     })
    // )


    const loansQuery = useQuery({
        queryKey: ['loans'],
        queryFn: () => lending?.methods.getAllLoans().call({from: account}),
        onError: (err) => console.log('Error getting contract information: ', err),
        refetchInterval: 1000,
    })
    
    const proposalQuery = useQuery({
        queryKey: ['proposals'],
        queryFn: () => lending?.methods.getAllProposals().call({from: account}),
        onError: (err) => console.log('Error getting contract information: ', err),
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

    const [loanDetails, setLoanDetails] = useState({
        loanAmount: 0,
        dueDate: null
    })

    const onInputChange = ({target: { name, value }}) => {
        setLoanDetails({...loanDetails,[name]: value})
    }

    const buttonOnClick = async(e) => {
        e.preventDefault()
        const amountToWei = web3.utils.toWei(`${loanDetails.loanAmount}`, 'ether').toString()
        const time = new Date(loanDetails.dueDate).getTime() / 1000
        const collateral =  loanDetails.loanAmount / 2
        const collateralToWei = web3.utils.toWei(`${collateral}`, 'ether').toString()
        await lending.methods.createProposal(amountToWei, time, collateralToWei).send({from: account})
    }

    // const getLoan = async() => {
    //     if(lending !== undefined ){
    //         if(lendersQuery.data !== undefined) {
    //             lendersQuery?.data.map(async (lender) => {
    //                 const loanId= lender.loanId
    //                 const proposalId = lender.proposalId
    //                 console.log(`loanID + proposalID, ${loanId} + ${proposalId}`)
    //                 try {
    //                     await lending?.methods.acceptLender(loanId, proposalId).send({from: account})
    //                     console.log('Loans',loansQuery.data)
    //                     const collateral =  loanDetails.loanAmount / 2
    //                     const collateralToWei = web3.utils.toWei(`${collateral}`, 'ether').toString()
    //                     console.log(collateralToWei)
    //                     web3.eth.sendTransaction({
    //                         from: account,
    //                         to: lender.lender,
    //                         value: collateralToWei
    //                     }).then(
    //                         function(receipt){
    //                             console.log(receipt)
    //                         }
    //                     )
    //                 } catch (error) {
    //                     console.log('Smart contract error: ', error)
    //                 }
        
    //             })
    //         }else {
    //             console.log('Error all potential lenders data not fetched')
    //         }
            
    //     }else {
    //         showToast()
    //     }
    // }

    const declineLoan = async(loanID, proposalID) => {
        if(lending !== undefined){
            try{
                await lending?.declineLoan(loanID,proposalID).send({from:account})
            }catch(error){
                console.log('Smart contract error: ', error)
            }
        }else {
            showToast()
        }
    }

    const getLoan = async(loanID,proposalID, amount) => {
        if(lending !== undefined ){
            console.log(`loanID + proposalID, ${loanID} + ${proposalID}`)
            try {
                await lending?.methods.acceptLender(loanID, proposalID).send({from: account})
                console.log('Loans',loansQuery.data)
                const collateral =  amount / 2
                const collateralToWei = web3.utils.toWei(`${collateral}`, 'ether').toString()
                console.log(collateralToWei)
                await lending?.methods.sendETHtoContract().send({value:collateralToWei, from: account})
                // web3.eth.sendTransaction({
                //     from: account,
                //     to: lender.lender,
                //     value: collateralToWei
                // }).then(
                //     function(receipt){
                //         console.log(receipt)
                //     }
                // )
            } catch (error) {
                console.log('Smart contract error: ', error)
            }
            
        }else {
            showToast()
        }
    }


    const repayLoan = async(id) => {
        if(lending !== undefined){
            if(lendersQuery.data !== undefined){
                lendersQuery?.data.map(async lender => {
                    if(lender.loanId === id){
                        try {
                            await lending.methods.loanPaid(lender.loanId, lender.proposalId).send({from:account})
                        } catch (error) {
                            console.log(error)   
                        }
                        
                        
                        let final = 0
                        const time = Date.now() - lender.time
                        const rate = lender.interestRate
                        const principal = lender.loanAmount

                        final = (principal*rate*time)/(100365246060)
                        let val = ''
                        val += final

                        try {
                            await web3.eth.sendTransaction({
                                from: account,
                                to: lender.lender,
                                value: web3.utils.toWei(val, 'ether')
                            }).then(
                                function (receipt){
                                    console.log(receipt)
                                }
                            )
                        } catch (error) {
                            console.log(error)   
                        }
                    }
                })
            }
        }
    }

    function truncateMiddle(word) {
        const tooLongChars = 38; 
        if (word.length < tooLongChars) {
            return word;
        }
        const ellipsis = '...'
        return word.slice(0, 25) + ellipsis + word.slice(-4)
    }

    // const removeLender = (id) => {

    // }


  return (
    <Box>
        <Center>
            <VStack>
                <Box pt={3}>
                    <Heading color='#211972'>Hello Borrower!</Heading>
                    <Text noOfLines={1} color='#211972'> 
                        Looking to borrow some ETH, 
                        fill in the boxes below and get yourself some ETH easy peasy.
                    </Text>
                </Box>
                <FormControl w='md' alignSelf='start'>
                    <FormLabel>Account no.</FormLabel>
                    <Input 
                        disabled
                        placeholder= {truncateMiddle(account)}
                        type='text'
                        w='350px'
                    />
                    <FormLabel>Loan Amount</FormLabel>
                    <NumberInput
                        w='max-content'
                        min={1}
                        step={0.1}
                        value={loanDetails.loanAmount}
                        placeholder='Loan Amount'
                        isRequired
                        onChange={
                            amount => setLoanDetails({...loanDetails, loanAmount: amount})
                        }
                    >
                        <NumberInputField />
                        <NumberInputStepper>
                            <NumberIncrementStepper />
                            <NumberDecrementStepper />
                        </NumberInputStepper>
                    </NumberInput>
                    <FormLabel>Due Date</FormLabel>
                    <Input
                        w='max-content'
                        onChange={
                            e => setLoanDetails({...loanDetails, dueDate: e.target.value})
                        }
                        type='date'
                        required 
                    />
                    <Box p={3}>
                        <Button 
                            leftIcon={<FaSearchDollar/>} 
                            type='submit' 
                            colorScheme='whatsapp'
                            onClick={buttonOnClick}
                            w='350px'
                            alignSelf='center'
                        >Submit Loan Proposal</Button>
                    </Box>
                </FormControl>
            </VStack>
        </Center>
        <TableContainer 
            borderWidth='thin' 
            boxShadow='base'
            rounded='md'
        >
            <Table>
                <TableCaption>All potential lenders.</TableCaption>
                <Thead>
                    <Tr>
                        <Th>Loan ID</Th>
                        <Th>Lender Address</Th>
                        <Th isNumeric>Amount</Th>
                        <Th isNumeric>Interest</Th>
                        <Th></Th>
                        <Th></Th>
                        <Th></Th>
                        <Th>Status</Th>
                        {/* <Th></Th> */}
                    </Tr>
                </Thead>
                <Tbody>
                    { lendersQuery.isLoading && 
                        <Tr>
                            <Td><Skeleton/></Td>
                            <Td><Skeleton/></Td>
                            <Td><Skeleton/></Td>
                            <Td><Skeleton/></Td>
                            <Td><Skeleton/></Td>
                            <Td><Skeleton/></Td>
                            <Td><Skeleton/></Td>
                            <Td><Skeleton/></Td>
                        </Tr>
                    }

                    { lendersQuery.error && 
                        <Tr>
                            <Td><Text>Error getting contract information: {lendersQuery.error.message}</Text></Td>
                        </Tr>
                    }

                    { lendersQuery && lendersQuery.data &&
                       
                       lendersQuery.data.map(lender => {
                            if(account !== lender.lender){
                                
                                if(lender.loanAmount !== undefined){
                                    const amountToETH = web3.utils.fromWei(`${lender.loanAmount}`, 'ether').toString()
                                    const interestToETH = web3.utils.fromWei(`${lender.interestRate}`, 'ether').toString()

                                    return (
                                        <Tr key={lender.loanId}>
                                            <Td>{lender.loanId}</Td>
                                            <Td>{ truncateMiddle(lender.lender)}</Td>
                                            <Td isNumeric>{amountToETH} ETH</Td>
                                            <Td isNumeric>{interestToETH} %</Td>
                                            <Td>
                                                <Button
                                                    size='sm'
                                                    variant='ghost'
                                                    colorScheme='red'
                                                    onClick={() => declineLoan(lender.loanId,lender.proposalId)}
                                                >
                                                    
                                                </Button>
                                            </Td>
                                            <Td>
                                                <Button 
                                                    size='sm' variant='ghost' colorScheme='whatsapp'
                                                    // onClick={getLoan}
                                                    onClick={() => getLoan(lender.loanId, lender.proposalId, amountToETH)}
                                                    visibility={lender.state == 3 ? 'hidden' : 'visible'}
                                                >Get Loan</Button>
                                            </Td>
                                            <Td>
                                                <Button 
                                                    size='sm' variant='ghost' color='#211972'
                                                    onClick={()=> repayLoan(lender.loanId)}
                                                    visibility={lender.state == 0 ? 'hidden' : 'visible'}
                                                >Repay Loan</Button>
                                            </Td>
                                            <Td>{LoanState[lender.state]}</Td>
                                            {/* <Td>
                                                <IconButton
                                                    variant='ghost'
                                                    colorScheme='red' 
                                                    icon={<BsTrash3/>}
                                                    onClick={removeLender(lender.loanId)}
                                                />
                                            </Td> */}
                                        </Tr>
                                    )
                                }else return
                            }else return     
                        }
                    )}
                         
                </Tbody>
            </Table>
        </TableContainer>
    </Box>
  )
}

export default P2PBorrow