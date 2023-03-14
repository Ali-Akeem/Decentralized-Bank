import { ChakraProvider } from '@chakra-ui/react'
import { QueryClient, QueryClientProvider } from 'react-query'
import Layout from '../components/Layout'
import { extendTheme } from '@chakra-ui/react'
import '@fontsource/montserrat/400.css'
import '@fontsource/open-sans/700.css'


const theme = extendTheme({
  fonts: {
    heading: `'Open Sans', sans-serif`,
    body: `'Montserrat', sans-serif`,
  },
})


function MyApp({ Component, pageProps }) {
  const queryClient = new QueryClient()
  return (
    <QueryClientProvider client={queryClient}>
      <ChakraProvider theme={theme}>
        <Layout>
          <Component {...pageProps} />
        </Layout>  
      </ChakraProvider>
    </QueryClientProvider> 
  )
}

export default MyApp