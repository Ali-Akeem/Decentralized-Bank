import { AccountContext } from "../Contexts/AccountContext"
import { useContext } from "react"
import Form from "../components/Form"

const Withdraw = () => {
    const {blockChainData} = useContext(AccountContext)

    const onClickHandler = async (e) => {
        e.preventDefault()
        if(blockChainData.dbank !== 'undefined'){
            try {
                await blockChainData.dbank.methods.withdraw().send({value: amount.toString(), from: blockChainData.account})
            } catch (error) {
               console.log('Error, withdraw: ', error) 
            }
        }
    }

  return (
    <Form 
      heading ='Withdraw ETH' 
      text= 'Enter the amount you want to withdraw.'
      buttonName='Withdraw'
      handler={onClickHandler}
    />
  )
}

export default Withdraw