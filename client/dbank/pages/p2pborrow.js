import { Box, Flex, FormControl, FormLabel, Input, NumberDecrementStepper, NumberIncrementStepper, NumberInput, NumberInputField, NumberInputStepper, Table, Thead, Tbody, Tfoot, Tr, Th, Td, TableCaption, TableContainer, Button, useToast, Heading, Text, Center, VStack } from "@chakra-ui/react"
import {FaSearchDollar} from 'react-icons/fa'
import { AccountContext } from "../Contexts/AccountContext"
import { useState, useContext, useEffect } from "react"
import web3 from "web3"

const P2PBorrow = () => {
    const { account, lending } = useContext(AccountContext)
    
    let all_potential_lenders, borrower
    const LoanState = {
        0: "REPAID",
        1: "ACCEPTED",
        2: "WAITING",
        3: "PAID",
        4: "FAILED",
    };

    useEffect(()=> {
        getAllPotentialLenders()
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

    const getAllPotentialLenders = async () => {
        if(lending !== 'undefined'){
            try {
                lending?.methods.getAllPotentialLenders().call({from: account}).then(
                    data => {
                        console.log(data)
                        all_potential_lenders = data
                        all_potential_lenders.forEach(async lender => {
                            lending?.methods.proposalToBorrower(lender.proposalId).call().then(
                                data => {
                                    console.log(data)
                                    borrower = data
                                }
                            ).catch(err => {
                                console.log('Error while setting borrower: ', err)
                            })
                        })
                    }
                ).catch(err => {
                    console.log('Error while getting lenders: ', err)
                })
            } catch (error) {
                console.log('Error getting contract information: ', error)
            }
            
        }else {
            showToast()
        } 
    }
    

    const [loanDetails, setLoanDetails] = useState({
        loanAmount: 1,
        dueDate: null
    })

    const onInputChange = ({target: { name, value }}) => {
        setLoanDetails({...loanDetails,[name]: value})
    }

    const buttonOnClick = async(e) => {
        e.preventDefault()
        const amountToWei = web3.utils.toWei(`${loanDetails.loanAmount}`, 'ether').toString()
        const time = new Date(loanDetails.dueDate).getTime() / 1000
        console.log(time)
        const collateral =  loanDetails.loanAmount / 2
        const collateralToWei = web3.utils.toWei(`${collateral}`, 'ether').toString()
        await lending.methods.createProposal(amountToWei, time, collateralToWei).send({from: account})
    }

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
                        placeholder= {account}
                        type='text'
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
                        type='datetime-local'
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
        {borrower === account && all_potential_lenders.forEach( lender => {
            return(
                <TableContainer 
                    borderWidth='thin' 
                    boxShadow='base'
                    rounded='md'
                >
                    <Table>
                        <TableCaption>All potential lenders.</TableCaption>
                        <Thead>
                            <Tr>
                                <Th>Lender Address</Th>
                                <Th>Amount</Th>
                                <Th>Interest</Th>
                                <Th></Th>
                                <Th></Th>
                                <Th>Status</Th>
                            </Tr>
                        </Thead>
                        <Tbody>
                            <Tr>
                                <Td>{lender.lender}</Td>
                                <Td>{lender.loanAmount}</Td>
                                <Td>{lender.interestRate}</Td>
                                <Td>
                                    <Button size='sm' variant='ghost' colorScheme='whatsapp'>Get Loan</Button>
                                </Td>
                                <Td>
                                    <Button size='sm' variant='ghost' color='#211972'>Repay Loan</Button>
                                </Td>
                                <Td>{LoanState[lender.state]}</Td>
                            </Tr>
                        </Tbody>
                    </Table>
                </TableContainer>
            )
        })}
        
    </Box>
  )
}

export default P2PBorrow