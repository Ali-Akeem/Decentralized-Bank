import { AccountContext } from "../Contexts/AccountContext"
import { useContext } from "react"
import Form from "../components/Form"

const Deposit = () => {
 
  const {blockChainData} = useContext(AccountContext)
 
  const onClickHandler = async (e)=>{
    e.preventDefault()
    if(blockChainData.dbank !== 'undefined'){
      try {
        await blockChainData.dbank.methods.deposit().send({value: amount.toString(), from: blockChainData.account})
      } catch (error) {
        console.log('Error, deposit: ', e)
      }
    }
  }

  return (
    <Form 
      heading ='Deposit Amount' 
      text= 'Enter deposit amount.'
      buttonName='Deposit'
      handler={onClickHandler}
    />
  )
}

export default Deposit