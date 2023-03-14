import { Button, Center, Flex, FormControl, FormHelperText, FormLabel, NumberDecrementStepper, NumberIncrementStepper, NumberInput, NumberInputField, NumberInputStepper } from "@chakra-ui/react"

const Form = ({heading, text, buttonName, handler, amount, formOnChange}) => { 

  return (
    <Flex 
      alignContent='center' justifyContent='center' 
      margin='auto' p={5} 
    >
      <Center
        boxShadow='md'
        width='auto'
      >
        <FormControl isRequired p={2}>
          <FormLabel>{heading}</FormLabel>
          <NumberInput
            variant='filled'
            value={amount}
            onChange={formOnChange}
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