import { React, useState } from 'react';
import { Link, Outlet} from 'react-router-dom';
import { FaPlus, FaDollarSign } from 'react-icons/fa'
import { Modal } from './Components/Modal.jsx'
 
import { ConnectWallet } from './Components/ConnectWallet.jsx'

import './App.css'

export function Header({ signer, setSigner, setProvider, provider }) {
    
    const[isOpen, setIsOpen] = useState(false); 


    return(
    <>
    <header className='header-color'>
        <div className='header-container'>
            <div>
                <Link to='/' className='logo-link'>
                    <h1 className='nft-logo'>NFTmarket</h1>
                </Link>
            </div>
            <div className=''>
                <Link to='auction'>
                <FaDollarSign className='fa-dollar-sign'/>
                    <button className='auctions-button'>Аукцион</button>
                </Link>
            </div>
            <div className='profile-auction'>
                <Link to='profile'>
                <img
                src='/account-white-icon.png'
                width={'28px'}
                alt='profile'
                className='img-profile'
                />
                    <button className='profile-button'>Профиль</button>
                </Link>
            </div>
            {/* Подключение кошелька или же регистрация */}
            <div>
                <button onClick={() => setIsOpen(true)}>
                    Подключить 
                </button>
                <Modal 
                isOpen={isOpen}
                onClose={() => setIsOpen(false)}
                title='MetaMask'>
                    <ConnectWallet signer={signer} setSigner={setSigner} setProvider={setProvider} provider={provider}/>
                </Modal>
            </div>
            <div className='set-nft-container'>
                <Link to='set-nft'>
                <FaPlus 
                color='#FFFFFF'
                className='faplus'/>
                    <button className='set-nft-button'>Создать NFT</button>
                </Link>
            </div>
            <div>
                <Link to='set-collection'>
                <FaPlus 
                color='#FFFFFF'
                className='faplus'/>
                <button className='set-nft-button'>Создать Коллекциию</button>
                </Link>
            </div>
        </div>
    </header>
    <Outlet/>
    </>
    )
}
export default Header;
