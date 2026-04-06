# nftmarket2 - Проект NFT Маркетплейса

## Обзор проекта

**nftmarket2** — это веб-приложение для маркетплейса NFT, построенное на **React 19** с использованием **Vite 8** в качестве сборщика. Приложение находится в активной разработке и включает базовую структуру для взаимодействия с блокчейном Ethereum через **ethers.js**.

### Ключевые технологии

- **React 19** — UI библиотека
- **Vite 8** — Сборщик и dev-сервер
- **ethers.js** — Взаимодействие с блокчейном (MetaMask/Web3)
- **React Router** — Маршрутизация (предполагается по импортам)
- **Radix UI** — Компоненты модальных окон (`@radix-ui/react-dialog`)
- **React Icons** — Иконки (`react-icons/fa`)
- **ESLint** — Линтинг кода
- **ES Modules** — Система модулей (`"type": "module"`)

## Структура проекта

```
nftmarket2/
├── src/
│   ├── App.jsx                    # Главный компонент с маршрутизацией и Web3 инициализацией
│   ├── App.css                    # Глобальные стили приложения
│   ├── index.js                   # Точка входа (ренеринг с BrowserRouter)
│   ├── Header.jsx                 # Компонент шапки с навигацией
│   ├── Main.jsx                   # Главная страница (placeholder)
│   ├── reportWebVitals.js         # Метрики производительности
│   ├── setupTests.js              # Настройка тестирования (@testing-library/jest-dom)
│   ├── Components/
│   │   ├── Auction.jsx            # Страница аукциона (placeholder)
│   │   ├── ConnectWallet.jsx      # Компонент подключения кошелька
│   │   ├── Modal.jsx              # Модальное окно (Radix UI Dialog)
│   │   ├── Modal.css              # Стили модального окна
│   │   ├── Profile.jsx            # Страница профиля (placeholder)
│   │   ├── SetCollection.jsx      # Форма создания коллекции (placeholder)
│   │   └── SetNFT.jsx             # Форма создания NFT
│   ├── blockchein/                # Директория для артефактов смарт-контрактов (ОТСУТСТВУЕТ)
│   │   └── artifacts/contracts/Contract.sol/Contract.json
│   └── assets/                    # Статические ресурсы
├── public/
│   ├── favicon.svg                # Фавикон
│   └── icons.svg                  # SVG спрайт
├── index.html                     # HTML точка входа
├── vite.config.js                 # Конфигурация Vite
├── eslint.config.js               # Конфигурация ESLint
└── package.json                   # Зависимости и скрипты
```

## Архитектура

### Web3 Интеграция

Приложение взаимодействует с Ethereum блокчейном через **MetaMask**:

1. **Инициализация**: `App.jsx` создает `ethers.BrowserProvider` при наличии `window.ethereum`
2. **Контракт**: Использует ABI из `blockchein/artifacts/contracts/Contract.sol/Contract.json`
3. **Авторизация**: `ConnectWallet.jsx` управляет состоянием подключения через `localStorage`
4. **Транзакции**: `SetNFT.jsx` вызывает метод `contract.setNFT()` для создания NFT

### Маршруты

| Путь              | Компонент      | Описание                          |
|-------------------|----------------|-----------------------------------|
| `/`               | `Main`         | Главная страница                  |
| `/auction`        | `Auction`      | Страница аукционов                |
| `/profile`        | `Profile`      | Профиль пользователя              |
| `/set-nft`        | `SetNFT`       | Форма создания NFT                |
| `/set-collection` | `SetCollection`| Форма создания коллекции          |

### Компоненты

- **`Header`** — Обёртка с навигацией, подключением кошелька и кнопками создания
- **`Modal`** — Модальное окно на базе Radix UI Dialog
- **`ConnectWallet`** — Логика подключения/отключения MetaMask с сохранением сессии

## Сборка и запуск

### Разработка
```bash
npm run dev
```
Запускает Vite dev-сервер с Hot Module Replacement (HMR).

### Продакшен-сборка
```bash
npm run build
```
Собирает оптимизированную версию для продакшена.

### Предпросмотр продакшен-сборки
```bash
npm run preview
```
Локальный предпросмотр продакшен-сборки.

### Линтинг
```bash
npm run lint
```
Проверяет качество кода через ESLint.

## Зависимости (отсутствующие)

Следующие зависимости **подразумеваются в коде, но не установлены** в `package.json`:

- `react-router-dom` — маршрутизация
- `ethers` — Web3 взаимодействие
- `react-icons` — иконки (FaPlus, FaDollarSign)
- `@radix-ui/react-dialog` — модальные окна
- `web-vitals` — метрики производительности
- `@testing-library/jest-dom` — тестовые матчеры

**Рекомендуется установить:**
```bash
npm install react-router-dom ethers react-icons @radix-ui/react-dialog web-vitals @testing-library/jest-dom
```

## Соглашения разработки

- **JavaScript с JSX** — Проект использует `.jsx` файлы (не TypeScript)
- **React Hooks** — Функциональные компоненты с `useState`, `useEffect`, `useCallback`
- **ESLint** — Настроен с `react-hooks` и `react-refresh` плагинами
- **Тестирование** — `setupTests.js` существует, но тестовый фреймворк не установлен
- **Язык UI** — Интерфейс на русском языке

## Известные проблемы

1. **Отсутствует директория `blockchein/`** — Файл `Contract.json` не найден, что сломает импорт в `App.jsx`
2. **Не установлены ключевые зависимости** — `react-router-dom`, `ethers`, `react-icons`, `@radix-ui/react-dialog`
3. **Опечатка в названии директории** — `blockchein` вместо `blockchain`
4. **Незавершённые компоненты** — Большинство страниц содержат только placeholder-текст

## Рекомендуемые следующие шаги

1. **Установить недостающие зависимости** (см. выше)
2. **Создать/скопировать артефакты контрактов** в `src/blockchein/artifacts/contracts/Contract.sol/Contract.json`
3. **Исправить опечатку** — переименовать `blockchein` → `blockchain`
4. **Добавить тесты** — Установить Vitest (`npm install -D vitest`)
5. **Реализовать функционал страниц** — Аукционы, профиль, коллекции
6. **Добавить обработку ошибок** — Улучшить UX при ошибках Web3
7. **Добавить CSS фреймворк** — Рассмотреть Tailwind CSS или styled-components для консистентного дизайна
