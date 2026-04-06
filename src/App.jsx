import { React, useState, useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import { ethers } from 'ethers';

import { Header } from './Header.jsx';
import { MainMenu } from './MainMenu.jsx';
import { Auction } from './Components/Auction.jsx';
import { Profile } from './Components/Profile.jsx';
import { SetNFT } from './Components/SetNFT.jsx';
import { SetCollection } from './Components/SetCollection.jsx';

import ContractAbi from './blockchein/artifacts/contracts/Contract.sol/Contract.json';

import './App.css';

const CONTRACT_ADDRESS = ''; // ← укажите адрес после деплоя контракта

function App() {

  const [signer, setSigner] = useState(null)
  const [provider, setProvider] = useState()

  const [contract, setContract] = useState()
  const [account, setAccount] = useState()

  useEffect(()=>{
    if(window.ethereum){
      const provider = new ethers.BrowserProvider(window.ethereum)
      setProvider(provider)
    }
    else{
      alert("Загрузите метамаск")
    }
  },[])

  useEffect(()=>{
    if (provider && CONTRACT_ADDRESS) {
      const new_nftmarket = new ethers.Contract(CONTRACT_ADDRESS, ContractAbi.abi, provider)
      setContract(new_nftmarket)
    }
  },[provider])

  return (
    <div className="App">


      <Routes>
        <Route element={<Header signer={signer} setSigner={setSigner} setProvider={setProvider} provider={provider} />}>
          <Route index element={<MainMenu />} /> 
          <Route path='auction' element={<Auction />}/>
          <Route path='profile' element={<Profile />}/>
          <Route path='set-nft' element={<SetNFT signer={signer} contract={contract}/>}/>
          <Route path='set-collection' element={<SetCollection />}/>
        </Route>
      </Routes>
    </div>
  );
}

export default App;