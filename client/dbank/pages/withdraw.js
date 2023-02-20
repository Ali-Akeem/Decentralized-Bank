import { AccountContext } from "../Contexts/AccountContext"
import { useState, useContext } from "react"
import Form from "../components/Form"
import web3 from "web3"
import { useToast } from "@chakra-ui/react"

const Withdraw = () => {
  const [ amount, setAmount ] = useState(0)
  const handleChange = (amount)=> setAmount(amount) 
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

  const onClickHandler = async (e) => {
    e.preventDefault()
    if(dbank !== 'undefined'){
        try {
            const amountToWei = web3.utils.toWei(`${amount}`, 'ether').toString()
            //const amountBigNumber = web3.utils.toBN(amountToWei).toString()
            console.log(amountToWei)             
            await dbank.methods.withdraw(amountToWei).send({from: account})
        } catch (error) {
           console.log('Error, withdraw: ', error) 
        }
    }else {
      showToast()
    }
  } 
    

  return (
    <Form 
      heading ='Withdraw ETH' 
      text= 'Enter the amount you want to withdraw.'
      buttonName='Withdraw'
      handler={onClickHandler}
      amount={amount}
      formOnChange ={handleChange}
    />
  )
}

export default Withdraw