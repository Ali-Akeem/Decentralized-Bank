import { Box, Button, Center, FormControl, FormLabel, Heading, Input, NumberDecrementStepper, NumberIncrementStepper, NumberInput, NumberInputField, NumberInputStepper, Text, useToast, VStack } from '@chakra-ui/react'
import { AccountContext } from "../Contexts/AccountContext"
import { useState, useContext, useEffect } from "react"
import {RiMoneyDollarCircleFill} from 'react-icons/ri'


const p2pGetLoan = () => {
    const { account, lending, web3 } = useContext(AccountContext)

    const [loanDetails, setLoanDetails] = useState({
        amount: 1,
        interest: 1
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

    const giveLoan = async () => {
        let searchParams = new URLSearchParams(window.location.search)
        let param = searchParams.get("borrower")
        console.log(param)

        if(lending !== 'undefined'){
            try {
                const amountToWei = web3.utils.toWei(`${loanDetails.amount}`,'ether').toString()
                const interestToWei = web3.utils.toWei(`${loanDetails.interest}`,'ether').toString()
                await lending?.methods.acceptProposal(amountToWei, interestToWei, param).send({from: account})
            } catch (error) {
                console.log('Smart contract error: ', error)
            }
        }else {
             showToast()
        }
    }

  return (
    <Box>
        <Center>
            <VStack>
                <Box pt={3}>
                    <Heading color='#211972'>Hello Lender!</Heading>
                    <Text color='#211972'>Fill in the loan details below.</Text>
                </Box>
                <FormControl 
                    w='md' 
                    alignSelf='start'
                >
                    <FormLabel>Account no.</FormLabel>
                    <Input 
                        disabled
                        placeholder= {account}
                        type='text'
                    />
                    <FormLabel>Loan Amount</FormLabel>
                    <NumberInput
                        min={1}
                        step={0.1}
                        placeholder='Loan Amount'
                        isRequired
                        w='max-content' 
                        value={loanDetails.amount}
                        onChange={
                            amount => setLoanDetails({...loanDetails, amount: amount})
                        }
                    >
                        <NumberInputField/>
                        <NumberInputStepper>
                            <NumberIncrementStepper />
                            <NumberDecrementStepper />
                        </NumberInputStepper>
                    </NumberInput>
                    <FormLabel>Interest</FormLabel>
                    <NumberInput
                        min={1}
                        step={0.1}
                        placeholder='Interest'
                        isRequired
                        w='max-content'
                        value={loanDetails.interest}
                        onChange={
                            interest => setLoanDetails({...loanDetails, interest: interest})
                        }
                    >
                        <NumberInputField />
                        <NumberInputStepper>
                            <NumberIncrementStepper />
                            <NumberDecrementStepper />
                        </NumberInputStepper>
                    </NumberInput>
                    <Box p={3}>
                        <Button
                            leftIcon={<RiMoneyDollarCircleFill/>}
                            type='submit'
                            colorScheme='facebook'
                            w='350px'
                            alignSelf='center'
                            onClick={giveLoan}
                        >Give Loan</Button>
                    </Box>
                </FormControl>
            </VStack>
        </Center>
        
    </Box>
  )
}

export default p2pGetLoan