import { useCallback, useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';

function toBigIntValue(value, fallback = 0n) {
    if (value === null || value === undefined || value === '') {
        return fallback;
    }

    try {
        return BigInt(value);
    } catch {
        return fallback;
    }
}

function normalizeNft(nft) {
    return {
        id: toBigIntValue(nft?.id ?? nft?.[0]),
        image: nft?.image ?? nft?.[1] ?? '',
        name: nft?.name ?? nft?.[2] ?? '',
        desc: nft?.desc ?? nft?.[3] ?? '',
        price: toBigIntValue(nft?.price ?? nft?.[4]),
        amount: toBigIntValue(nft?.amount ?? nft?.[5]),
        date: toBigIntValue(nft?.date ?? nft?.[6]),
    };
}

export function Profile() {
    const { signer, contract } = useOutletContext();

    const [nfts, setNfts] = useState([]);
    const [formValues, setFormValues] = useState({});
    const [loading, setLoading] = useState(false);
    const [listingId, setListingId] = useState(null);
    const [error, setError] = useState('');

    const loadMyNfts = useCallback(async () => {
        if (!contract || !signer) {
            setNfts([]);
            return;
        }

        setLoading(true);
        setError('');

        try {
            const userContract = contract.connect(signer);
            const myNfts = await userContract.getMyAllNft();
            setNfts(myNfts.map(normalizeNft).filter((nft) => nft.amount > 0n));
        } catch (error) {
            console.error('Ошибка при загрузке NFT:', error);
            setError('Не удалось загрузить ваши NFT');
        } finally {
            setLoading(false);
        }
    }, [contract, signer]);

    useEffect(() => {
        loadMyNfts();
    }, [loadMyNfts]);

    const updateFormValue = (id, field, value) => {
        setFormValues((currentValues) => ({
            ...currentValues,
            [id]: {
                ...currentValues[id],
                [field]: value,
            },
        }));
    };

    const setNftInStore = async (nft) => {
        if (!contract || !signer) {
            setError('Подключите кошелек');
            return;
        }

        const id = nft.id.toString();
        const amount = formValues[id]?.amount || '1';
        const price = formValues[id]?.price || '';

        if (!/^\d+$/.test(amount) || BigInt(amount) <= 0n) {
            setError('Количество должно быть больше нуля');
            return;
        }

        if (BigInt(amount) > nft.amount) {
            setError('Нельзя выставить больше NFT, чем есть в профиле');
            return;
        }

        if (!/^\d+$/.test(price)) {
            setError('Укажите цену NFT');
            return;
        }

        setListingId(id);
        setError('');

        try {
            const userContract = contract.connect(signer);
            const tx = await userContract.setNftInStore(
                nft.id,
                BigInt(amount),
                BigInt(price)
            );

            await tx.wait();
            setFormValues((currentValues) => ({
                ...currentValues,
                [id]: {
                    amount: '1',
                    price: '',
                },
            }));
            await loadMyNfts();
        } catch (error) {
            console.error('Ошибка при выставлении NFT:', error);
            setError(error.reason || error.message || 'Не удалось выставить NFT в магазин');
        } finally {
            setListingId(null);
        }
    };

    return (
        <div className="profile-page">
            <h1>Профиль</h1>
            <p>Ваши NFT, которые еще не выставлены на продажу.</p>

            {!signer && (
                <div className="profile-empty">
                    Подключите кошелек, чтобы увидеть свои NFT.
                </div>
            )}

            {signer && loading && <div className="profile-empty">Загрузка NFT...</div>}

            {error && <div className="profile-error">{error}</div>}

            {signer && !loading && nfts.length === 0 && (
                <div className="profile-empty">
                    У вас пока нет NFT, доступных для продажи.
                </div>
            )}

            {nfts.length > 0 && (
                <div className="profile-nft-list">
                    {nfts.map((nft) => {
                        const id = nft.id.toString();
                        const isListing = listingId === id;

                        return (
                            <article className="profile-nft-card" key={id}>
                                <div className="profile-nft-image-wrap">
                                    {nft.image ? (
                                        <img
                                            className="profile-nft-image"
                                            src={nft.image}
                                            alt={nft.name}
                                        />
                                    ) : (
                                        <div className="profile-nft-placeholder">NFT</div>
                                    )}
                                </div>

                                <div className="profile-nft-content">
                                    <div>
                                        <h2>{nft.name || `NFT #${id}`}</h2>
                                        <p>{nft.desc || 'Без описания'}</p>
                                        <span className="profile-nft-meta">
                                            ID #{id} · Доступно: {nft.amount.toString()}
                                        </span>
                                    </div>

                                    <div className="profile-sale-controls">
                                        <input
                                            className="input profile-sale-input"
                                            type="number"
                                            min="1"
                                            max={nft.amount.toString()}
                                            placeholder="Количество"
                                            value={formValues[id]?.amount || '1'}
                                            disabled={isListing}
                                            onChange={(event) => updateFormValue(id, 'amount', event.target.value)}
                                        />
                                        <input
                                            className="input profile-sale-input"
                                            type="number"
                                            min="0"
                                            placeholder="Цена"
                                            value={formValues[id]?.price || ''}
                                            disabled={isListing}
                                            onChange={(event) => updateFormValue(id, 'price', event.target.value)}
                                        />
                                        <button
                                            className="set-button profile-sale-button"
                                            type="button"
                                            disabled={isListing}
                                            onClick={() => setNftInStore(nft)}
                                        >
                                            {isListing ? 'Выставляем...' : 'В магазин'}
                                        </button>
                                    </div>
                                </div>
                            </article>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

export default Profile;
