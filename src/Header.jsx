import { React, useState, useCallback } from 'react';
import { Link, Outlet} from 'react-router-dom';
import { FaPlus, FaDollarSign, FaUserCircle, FaWallet } from 'react-icons/fa'
import { Modal } from './Components/Modal.jsx'

import { ConnectWallet } from './Components/ConnectWallet.jsx'

import './App.css'

export function Header({ signer, setSigner, provider, contract }) {

    const [isOpen, setIsOpen] = useState(false);

    const connect = useCallback(async () => {
        if (!provider) return;
        try {
            const _signer = await provider.getSigner();
            setSigner(_signer);
            localStorage.setItem('Auth', 'true');
        } catch (error) {
            console.error(error);
        }
    }, [provider, setSigner]);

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
                <Link to='auction' className='link-with-icon'>
                <FaDollarSign className='fa-dollar-sign'/>
                    <button className='auctions-button'>Аукцион</button>
                </Link>
            </div>
            <div className='profile-auction'>
                <Link to='profile' className='link-with-icon'>
                <FaUserCircle className='fa-user-circle'/>
                    <button className='profile-button'>Профиль</button>
                </Link>
            </div>
            {/* Подключение кошелька */}
            <div>
                {signer ? (
                    <>
                        <button onClick={() => setIsOpen(true)} className='wallet-connected-btn'>
                            <FaUserCircle className='wallet-icon'/>
                            <span className='wallet-address'>Кошелек подключен!</span>
                        </button>
                        <Modal
                        isOpen={isOpen}
                        onOpenChange={setIsOpen}
                        title='Ваш Кошелёк:'>
                            <ConnectWallet signer={signer} setSigner={setSigner} provider={provider}/>
                        </Modal>
                    </>
                ) : (
                    <button onClick={() => connect()} className='connect-wallet-btn'>
                        <FaWallet className='wallet-icon'/>
                        <span>Подключить кошелёк</span>
                    </button>
                )}
            </div>
            <div className='set-nft-container'>
                <Link to='set-nft' className='link-with-icon'>
                <FaPlus
                className='faplus'/>
                    <button className='set-nft-button'>Создать NFT</button>
                </Link>
            </div>
            <div>
                <Link to='set-collection' className='link-with-icon'>
                <FaPlus
                className='faplus'/>
                <button className='set-nft-button'>Создать Коллекциию</button>
                </Link>
            </div>
        </div>
    </header>
    <Outlet context={{ signer, contract }}/>
    </>
    )
}
export default Header;
