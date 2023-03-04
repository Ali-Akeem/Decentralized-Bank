import { Flex, Heading, Icon } from "@chakra-ui/react"
import {FaEthereum} from 'react-icons/fa'

const Nav = () => {
  return (
    <Flex w='fit-content'>
      <Heading
        as='a'
        href='/'
        color='#211972'
      >
        Dbank
      </Heading>
      <Icon as={FaEthereum} color='#211972'/>
    </Flex>
  )
}

export default Nav