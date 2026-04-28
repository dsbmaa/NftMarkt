import { React, useState } from 'react';
import { useOutletContext } from 'react-router-dom';

export function SetNFT() {

    const { signer, contract } = useOutletContext();

    const [image, setImage] = useState('');
    const [name, setName] = useState('');
    const [desc, setDesc] = useState('');
    const [amount, setAmount] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!contract || !signer) {
            alert("Подключите кошелёк!");
            return;
        }

        if (!image || !name || !desc || !amount) {
            alert("Заполните все поля!");
            return;
        }

        if (Number(amount) <= 0) {
            alert("Количество должно быть больше нуля!");
            return;
        }

        setLoading(true);

        try {
            const connectedContract = contract.connect(signer);

            const tx = await connectedContract.setNft(
                image,
                name,
                desc,
                BigInt(amount)
            );

            const receipt = await tx.wait();
            console.log('Транзакция:', receipt);
            alert('NFT успешно создано!');

            setImage('');
            setName('');
            setDesc('');
            setAmount('');
        } catch (error) {
            console.error('Ошибка при создании NFT:', error);
            alert(`Ошибка: ${error.reason || error.message || 'Неизвестная ошибка'}`);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="set-nft-form">
            <h1>Создание NFT</h1>
            <form onSubmit={handleSubmit}>
                <div>
                    <input
                        className="input"
                        type="text"
                        placeholder="URL изображения"
                        value={image}
                        onChange={(e) => setImage(e.target.value)}
                        disabled={loading}
                    />
                </div>
                <div>
                    <input
                        className="input"
                        type="text"
                        placeholder="Название NFT"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        disabled={loading}
                    />
                </div>
                <div>
                    <input
                        className="input"
                        type="text"
                        placeholder="Описание NFT"
                        value={desc}
                        onChange={(e) => setDesc(e.target.value)}
                        disabled={loading}
                    />
                </div>
                <div>
                    <input
                        className="input"
                        type="number"
                        placeholder="Количество NFT"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        min="1"
                        disabled={loading}
                    />
                </div>
                <button
                    className="set-button"
                    type="submit"
                    disabled={loading}
                >
                    {loading ? 'Создание...' : 'Создать NFT'}
                </button>
            </form>
        </div>
    );
}

export default SetNFT;