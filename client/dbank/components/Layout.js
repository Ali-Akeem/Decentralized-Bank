import { Box } from "@chakra-ui/react"
import Nav from "./Nav"

const Layout = ({ children }) => {
  return (
    <Box 
      bgColor='#EFF1F4'
      m={5} 
    >
      <Nav />
      {children}  
    </Box>  
  )
}

export default Layout