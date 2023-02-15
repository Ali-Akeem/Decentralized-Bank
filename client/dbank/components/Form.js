import { Button, Center, Flex, FormControl, FormHelperText, FormLabel, NumberDecrementStepper, NumberIncrementStepper, NumberInput, NumberInputField, NumberInputStepper } from "@chakra-ui/react"
import { useState } from "react"

const Form = ({heading, text, buttonName, handler}) => {
    const [ amount, setAmount ] = useState(0)
    const handleChange = (amount)=> setAmount(amount) 

  return (
    <Flex alignContent='center' justifyContent='center' margin='auto' p={5} flexDirection='row'>
      <Center
        boxShadow='md'
        width='auto'
      >
        <FormControl isRequired p={2}>
          <FormLabel>{heading}</FormLabel>
          <NumberInput
            variant='filled'
            value={amount}
            onChange={handleChange}
            min={1}
            step={0.01}
            defaultValue={1}
          >
            <NumberInputField />
            <NumberInputStepper>
              <NumberIncrementStepper />
              <NumberDecrementStepper />
            </NumberInputStepper>
          </NumberInput>
          <FormHelperText pb={2}>{text}</FormHelperText>
          <Button
            type="submit"
            onClick={handler}
          >{buttonName}</Button>
        </FormControl>
      </Center>
    </Flex>
  )
}

export default Form