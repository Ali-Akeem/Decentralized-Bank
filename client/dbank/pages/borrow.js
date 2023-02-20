import { Button, Center, Flex, FormControl, FormHelperText, FormLabel, NumberDecrementStepper, NumberIncrementStepper, NumberInput, NumberInputField, NumberInputStepper } from "@chakra-ui/react"

import { AccountContext } from "../Contexts/AccountContext"
import { useState, useContext } from "react"
import web3 from "web3"
import { useToast } from "@chakra-ui/react"

const Borrow = () => {
  const [ amount, setAmount ] = useState(0)
  const handleChange = (amount)=> setAmount(amount)
  
  const [collateral, setCollateral] = useState(0)
  const collateralOnChange = (collateral)=> setCollateral(collateral)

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
  
  const onClickHandler = async (e)=> {
    e.preventDefault()
    if(dbank !== 'undefined'){
        try {
            const amountToWei = web3.utils.toWei(`${amount}`, 'ether').toString()
            const collateralToWei = web3.utils.toWei(`${collateral}`, 'ether').toString()

            await dbank.methods.borrow(amountToWei, collateralToWei).send({value: collateralToWei,from: account})
        } catch (error) {
           console.log('Error, borrow: ', error) 
        }
    }else {
      showToast()
    }
  }
    
  return (
    <Flex alignContent='center' justifyContent='center' margin='auto' p={5} flexDirection='row'>
      <Center
        boxShadow='md'
        width='auto'
      >
        <FormControl isRequired p={2}>
          <FormLabel>Borrow ETH</FormLabel>
          <NumberInput
            variant='filled'
            value={amount}
            onChange={handleChange}
            min={1}
            step={0.1}
            defaultValue={1}
          >
            <NumberInputField />
            <NumberInputStepper>
              <NumberIncrementStepper />
              <NumberDecrementStepper />
            </NumberInputStepper>
          </NumberInput>
          <FormHelperText pb={2}>Enter the amount you want to borrow.</FormHelperText>
          <FormLabel>Collateral</FormLabel>
          <NumberInput
            variant='filled'
            value={collateral}
            onChange={collateralOnChange}
            min={0.5}
            step={0.1}
            defaultValue={1}
          >
            <NumberInputField />
            <NumberInputStepper>
              <NumberIncrementStepper />
              <NumberDecrementStepper />
            </NumberInputStepper>
          </NumberInput>
          <FormHelperText pb={2}>Enter collateral(half the amount you want to borrow).</FormHelperText>
          <Button
            type="submit"
            onClick={onClickHandler}
          >Borrow</Button>
        </FormControl>
      </Center>
    </Flex>
  )
}

export default Borrow