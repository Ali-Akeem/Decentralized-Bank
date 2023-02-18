import { AccountContext } from "../Contexts/AccountContext"
import { useContext } from "react"
import Form from "../components/Form"

const Borrow = () => {
    const {blockChainData} = useContext(AccountContext)

    const onClickHandler = async (e)=> {
        e.preventDefault()
        if(blockChainData.dbank !== 'undefined'){
            try {
                await blockChainData.dbank.methods.borrow().send({value: amount.toString(), from: blockChainData.account})
            } catch (error) {
               console.log('Error, borrow: ', error) 
            }
        }
    }
  return (
    <Form 
      heading ='Borrow ETH' 
      text= 'Enter the amount you want to borrow.'
      buttonName='Borrow'
      handler={onClickHandler}
    />
  )
}

export default Borrow