import { useCallback, useState, useEffect, React } from 'react'
import { FaUserCircle } from 'react-icons/fa'

export const ConnectWallet = ({ signer, provider, setSigner, contract }) => {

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

    const disconnect = useCallback(async () => {
        localStorage.removeItem("Auth");
        setSigner(null);
    }, [setSigner]);

    const shortenAddress = (addr) => {
        if (!addr) return '';
        return `${addr.slice(0, 10)}...${addr.slice(-6)}`;
    };

    // Восстановление сессии при появлении provider
    useEffect(() => {
        if (!provider) return;

        const isAuth = localStorage.getItem('Auth');
        if (isAuth === 'true' && !signer) {
            connect();
        }
    }, [provider, signer, connect]);

    return (
        <>
            {signer ? (
                <div className='wallet-info'>
                    <div className='wallet-details'>
                        <FaUserCircle className='wallet-details-icon'/>
                        <div>
                            <p className='wallet-label'>Подключён</p>
                            <p className='wallet-full-address'>{shortenAddress(signer.address)}</p>
                        </div>
                    </div>
                    <button className='disconnect-btn' onClick={() => disconnect()}>
                        Отключить
                    </button>
                </div>
            ) : (
                <button className='connect-btn' onClick={() => connect()}>
                    Подключить кошелёк
                </button>
            )}
        </>
    );
}
export default ConnectWallet;
