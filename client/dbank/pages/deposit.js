import { AccountContext } from "../Contexts/AccountContext"
import { useContext } from "react"
import Form from "../components/Form"
import { useEffect, useState } from "react"

const Deposit = () => {
 
  const {blockChainData} = useContext(AccountContext)
  
  useEffect(()=> {
    if(blockChainData){
      console.log(blockChainData)
    }else {
      console.log('Props did not reach destination')
    }
  })

  const onClickHandler = async (e)=>{
    e.preventDefault()
    if(blockChainData.dbank !== 'undefined'){
      try {
        await blockChainData.dbank.methods.deposit().send({value: amount.toString(), from: blockChainData.account})
      } catch (error) {
        console.log('Error, deposit: ', error)
      }
    } else {
      
    }
  }

  return (
    <Form 
      heading ='Deposit ETH' 
      text= 'Enter the amount you want to deposit.'
      buttonName='Deposit'
      handler={onClickHandler}
    />
  )
}

export default Deposit