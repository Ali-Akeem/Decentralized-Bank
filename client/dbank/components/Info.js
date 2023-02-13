import { Icon, Text, VStack } from "@chakra-ui/react"
import { BsFillPersonFill } from 'react-icons/bs'

const Info = () => {
  return (
    <VStack borderWidth='thin' boxShadow='base' w='300px' h='550px'>
        <Icon as={BsFillPersonFill} color='#211972'/>
        <Text color='#211972'>Account number:</Text>
        <Text color='#211972'>Your ETH Balance:</Text>
        <Text color='#211972'>Your Token Balance:</Text>
    </VStack>
  )
}

export default Info