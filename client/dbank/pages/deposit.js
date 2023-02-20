import { AccountContext } from "../Contexts/AccountContext"
import { useState, useContext } from "react"
import Form from "../components/Form"
import web3 from "web3"
import { useToast } from "@chakra-ui/react"


const Deposit = () => {
  const [ amount, setAmount ] = useState(0)
  const handleChange = (amount)=> setAmount(amount) 
 
  const { account, dbank} = useContext(AccountContext)
  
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
  
  const onClickHandler = async (e)=>{
    e.preventDefault()
    if(dbank !== 'undefined'){
      try {
        await dbank.methods?.deposit().send({value: web3.utils.toWei(`${amount}`, 'ether').toString(), from: account})
      } catch (error) {
        console.log('Error, deposit: ', error)
      }
    } else {
      showToast()
    }
  }

  return (
    <Form 
      heading ='Deposit ETH' 
      text= 'Enter the amount you want to deposit.'
      buttonName='Deposit'
      handler={onClickHandler}
      amount={amount}
      formOnChange ={handleChange}
    />
  )
}

export default Deposit