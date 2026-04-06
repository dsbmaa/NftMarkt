import { React, useState } from 'react';

export function SetNFT({signer, contract}) {

    const [image, setImage] = useState()
    const [name, setName] = useState()
    const [desc, setDesc] = useState()
    const [price, setPrice] = useState()
    const [amount, setAmount] = useState()
   const HandleSubmit = (e) => {
        e.preventDefault();
    };
    
   const setNFT= async(
      _image,
      _name,
      _desc,
      _price,
      _amount
   ) =>{
       if (!contract || !signer) {
        alert("Подключите кошелёк!");
        return;
      }
      try{
         const tx = await contract.connect(signer).setNFT(
            _image,
            _name, 
            _desc,
            _price,
            _amount
         );
         await tx.wait();
         alert("Успех!")
      }
      catch(error){
         console.error(error)
      }

   }


    return(
        <>
        <form onSubmit={HandleSubmit}>
        <h1>Создание NFT</h1>
        <div>
           <input 
           className='input'
           type='address'
           placeholder='URL Изображения'
           onChange={(e) => setImage(e.target.value)}
           />
        </div>
        <div>
           <input 
           className='input'
           type='text'
           placeholder='Название NFT '
           onChange={(e) => setName(e.target.value)}/> 
        </div>
        <div>
           <input 
           className='input'
           type='text'
           placeholder='Описание NFT '
           onChange={(e) => setDesc(e.target.value)}/> 
        </div>
        <div>
           <input 
           className='input'
           type='text'
           placeholder='Цена'
           onChange={(e) => setPrice(e.target.value)}/> 
           
        </div>
        <div>
           <input 
           className='input'
           type='text'
           placeholder='Колличество NFT '
           onChange={(e) => setAmount(e.target.value)}/> 
           
        </div>
        <button 
        className='set-button'
        onClick={()=> setNFT(
            image,
            name,
            desc,
            price, 
            amount
            )}>Создать</button>
        </form>
        </>
        
    );
}
export default SetNFT;