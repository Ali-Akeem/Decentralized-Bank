import { Box, Button, Center, FormControl, FormLabel, Heading, Input, NumberDecrementStepper, NumberIncrementStepper, NumberInput, NumberInputField, NumberInputStepper, Text, VStack } from '@chakra-ui/react'
import { AccountContext } from "../Contexts/AccountContext"
import { useState, useContext, useEffect } from "react"
import {RiMoneyDollarCircleFill} from 'react-icons/ri'

const p2pGetLoan = () => {
    const { account, lending } = useContext(AccountContext)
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
                        >Give Loan</Button>
                    </Box>
                </FormControl>
            </VStack>
        </Center>
        
    </Box>
  )
}

export default p2pGetLoan