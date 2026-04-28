import { React, useState } from 'react';
import { useOutletContext } from 'react-router-dom';

export function SetCollection() {
    const { signer, contract } = useOutletContext();

    const [name, setName] = useState('');
    const [desc, setDesc] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!contract || !signer) {
            alert("Подключите кошелёк!");
            return;
        }

        if (!name || !desc) {
            alert("Заполните все поля!");
            return;
        }

        setLoading(true);

        try {
            const connectedContract = contract.connect(signer);
            const tx = await connectedContract.setCollection(name, desc);
            const receipt = await tx.wait();
            console.log('Транзакция:', receipt);
            alert('Коллекция успешно создана!');
            setName('');
            setDesc('');
        } catch (error) {
            console.error('Ошибка при создании коллекции:', error);
            alert(`Ошибка: ${error.reason || error.message || 'Неизвестная ошибка'}`);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="set-collection-form">
            <h1>Создание Коллекции</h1>
            <form onSubmit={handleSubmit}>
                <div>
                    <input
                        className="input"
                        type="text"
                        placeholder="Название коллекции"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        disabled={loading}
                    />
                </div>
                <div>
                    <input
                        className="input"
                        type="text"
                        placeholder="Описание коллекции"
                        value={desc}
                        onChange={(e) => setDesc(e.target.value)}
                        disabled={loading}
                    />
                </div>
                <button
                    className="set-button"
                    type="submit"
                    disabled={loading}
                >
                    {loading ? 'Создание...' : 'Создать Коллекцию'}
                </button>
            </form>
        </div>
    );
}
export default SetCollection;