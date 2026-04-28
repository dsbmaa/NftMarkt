import { React, useMemo, useState } from 'react';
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

const CONTRACT_ADDRESS = ContractAbi.address;

function App() {

  const [signer, setSigner] = useState(null)

  const provider = useMemo(() => {
    if (!window.ethereum) {
      return null;
    }

    return new ethers.BrowserProvider(window.ethereum);
  }, []);

  const contract = useMemo(() => {
    if (!provider || !CONTRACT_ADDRESS) {
      return null;
    }

    return new ethers.Contract(CONTRACT_ADDRESS, ContractAbi.abi, provider);
  }, [provider]);

  return (
    <div className="App">


      <Routes>
        <Route element={<Header signer={signer} setSigner={setSigner} provider={provider} contract={contract} />}>
          <Route index element={<MainMenu />} />
          <Route path='auction' element={<Auction />}/>
          <Route path='profile' element={<Profile />}/>
          <Route path='set-nft' element={<SetNFT />}/>
          <Route path='set-collection' element={<SetCollection />}/>
        </Route>
      </Routes>
    </div>
  );
}

export default App;
