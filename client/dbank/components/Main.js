import { Box, Flex, Heading, Text, VStack } from "@chakra-ui/react"
import Info from "./Info"
import P2P from "./P2P"
import Services from "./Services"

export default function Main (){
  return (
    <VStack>
        <Flex gap={10}>
            <VStack>
                <Intro />
                <Services />
            </VStack>
            <Info />
        </Flex>
        <br/>
        <Box w='full' align='center'> 
            <P2P />
        </Box>
    </VStack>
  )
}

function Intro(){
    return(
        <Box mb={5}>
            <Heading color='#211972'>Welcome to Dbank</Heading>
            <Text color='#211972'>A new way to bank, the decentralized way of banking!</Text>
        </Box>
    )
}

