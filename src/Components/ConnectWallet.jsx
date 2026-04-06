import { useCallback, useState, useEffect, React } from 'react'

export const ConnectWallet = ({signer, provider, setSigner, contract})=> {
    console.log(setSigner);
    const check_session = useCallback(()=>{
        const status = localStorage.getItem('Auth')
        console.log(status)
        if(status){
            connect()
        }
        else{
        }
    }, [provider, setSigner]);
    const connect=useCallback(async()=>{
        if(!provider) return
        try{
            const _signer = await provider.getSigner()
            setSigner(_signer)
            localStorage.setItem('Auth', true)
        }
        catch ( error ) {
            console.error(error);

        }
    }, [provider, setSigner]);

    const disconnect = useCallback(async()=>{
        localStorage.removeItem("Auth")
        setSigner(null)
        console.log("bye")
    }, [provider, setSigner])

    useEffect(()=>{
        check_session()
    },[ check_session ]);

    return(
        <>
        {signer ? (<> 
            <p> {signer.address}</p>
            <button className='open-login-button' onClick={()=>disconnect()}>Выход</button>
            </>): (<>
            <button className='open-login-button' onClick={()=>connect()}>Вход</button>
            </>)}
            </>
    )
}
export default ConnectWallet;
