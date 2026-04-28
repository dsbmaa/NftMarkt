import { useCallback, useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { FaSyncAlt } from 'react-icons/fa';

const EMPTY_OWNER = '0x0000000000000000000000000000000000000000';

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

function normalizeStoreNft(storeNft) {
  return {
    id: toBigIntValue(storeNft?.id ?? storeNft?.[0]),
    owner: storeNft?.owner ?? storeNft?.[1] ?? EMPTY_OWNER,
    amount: toBigIntValue(storeNft?.amount ?? storeNft?.[2]),
    price: toBigIntValue(storeNft?.price ?? storeNft?.[3]),
  };
}

function isActiveStoreNft(nft) {
  return String(nft.owner).toLowerCase() !== EMPTY_OWNER && nft.amount > 0n;
}

async function loadNftMeta(contract, storeNft) {
  if (typeof contract.getFullNftById === 'function') {
    try {
      const fullNft = await contract.getFullNftById(storeNft.id);

      if (fullNft?.name || fullNft?.image || fullNft?.desc) {
        return {
          name: fullNft.name,
          image: fullNft.image,
          desc: fullNft.desc,
        };
      }
    } catch (error) {
      console.warn('Не удалось загрузить полные данные NFT по id:', error);
    }
  }

  if (typeof contract.nft === 'function') {
    try {
      const ownerNft = await contract.nft(storeNft.owner, storeNft.id);

      return {
        name: ownerNft?.name || '',
        image: ownerNft?.image || '',
        desc: ownerNft?.desc || '',
      };
    } catch (error) {
      console.warn('Не удалось загрузить данные NFT по owner/id:', error);
    }
  }

  return {
    name: '',
    image: '',
    desc: '',
  };
}

export function MainMenu() {
  const { contract } = useOutletContext();
  const [storeNfts, setStoreNfts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [brokenImages, setBrokenImages] = useState({});

  const markImageBroken = useCallback((id) => {
    setBrokenImages((current) => ({
      ...current,
      [id]: true,
    }));
  }, []);

  const loadNftsInStore = useCallback(async () => {
    if (!contract) {
      setStoreNfts([]);
      setError('Контракт еще не подключен');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const nftCountInStore = await contract.NftIndexInStore();

      if (nftCountInStore === 0n) {
        setStoreNfts([]);
        return;
      }

      const storeItems = await Promise.all(
        Array.from({ length: Number(nftCountInStore) }, (_, index) =>
          contract.getNftInStore(index)
        )
      );

      const activeStoreItems = storeItems.map(normalizeStoreNft).filter(isActiveStoreNft);

      const storeItemsWithMeta = await Promise.all(
        activeStoreItems.map(async (nft) => {
          const meta = await loadNftMeta(contract, nft);

          return {
            ...nft,
            ...meta,
          };
        })
      );

      setBrokenImages({});
      setStoreNfts(storeItemsWithMeta);
    } catch (loadError) {
      console.error(loadError);
      setStoreNfts([]);
      setError('Не удалось загрузить NFT из магазина. Проверьте сеть MetaMask и адрес контракта.');
    } finally {
      setLoading(false);
    }
  }, [contract]);

  useEffect(() => {
    loadNftsInStore();
  }, [loadNftsInStore]);

  const hasStoreNfts = storeNfts.length > 0;

  return (
    <div className="main-menu">
      <div className="main-title-row">
        <h1 className="main-title">NFT Маркетплейс</h1>
        <button
          type="button"
          className={`refresh-store-button ${loading ? 'is-loading' : ''}`}
          onClick={loadNftsInStore}
          disabled={loading}
          aria-label="Обновить магазин"
          title="Обновить магазин"
        >
          <FaSyncAlt />
        </button>
      </div>

      {!hasStoreNfts && !loading && (
        <p className="main-subtitle">Добро пожаловать в мир цифровых активов!</p>
      )}

      {error && <p className="main-subtitle main-error">{error}</p>}

      {hasStoreNfts ? (
        <div className="store-grid">
          {storeNfts.map((nft, index) => {
            const id = nft.id.toString();
            const hasImage = nft.image && !brokenImages[id];

            return (
              
              <article className="store-card" key={`${id}-${index}`}>
                <button className='card-buy-button'>
                <div className="store-image-wrap">
                  {hasImage ? (
                    <img
                      className="store-image"
                      src={nft.image}
                      alt={nft.name || `NFT #${id}`}
                      onError={() => markImageBroken(id)}
                    />
                  ) : (
                    <div className="store-image-placeholder">NFT</div>
                  )}
                </div>

                <div className="store-card-top">
                  <span className="store-badge">NFT</span>
                  <span className="store-id">#{id}</span>
                </div>

                <h3>{nft.name || `NFT #${id}`}</h3>
                <p>Владелец: {nft.owner}</p>

                <div className="store-card-info">
                  <div>
                    <span>Количество</span>
                    <strong>{nft.amount.toString()}</strong>
                  </div>
                  <div>
                    <span>Цена</span>
                    <strong>{nft.price.toString()} PROFI</strong>
                  </div>
                </div>
                </button>
              </article>
            );
          })}
        </div>
      ) : (
        !loading && (
          <div className="features">
            <div className="feature-card">
              <h3>🎨 Создавайте NFT</h3>
              <p>Создавайте уникальные цифровые активы</p>
            </div>
            <div className="feature-card">
              <h3>💰 Покупайте и Продавайте</h3>
              <p>Торгуйте NFT на маркетплейсе</p>
            </div>
            <div className="feature-card">
              <h3>🏆 Участвуйте в аукционах</h3>
              <p>Делайте ставки на редкие экземпляры</p>
            </div>
          </div>
        )
      )}
    </div>
  );
}

export default MainMenu;
