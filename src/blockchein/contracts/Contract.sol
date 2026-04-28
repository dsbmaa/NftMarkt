// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;
pragma abicoder v2;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/token/ERC1155/ERC1155.sol";
import "@openzeppelin/contracts/token/ERC1155/utils/ERC1155Holder.sol";
contract Contract is ERC20, ERC1155, ERC1155Holder{

    address Owner;
    address recipient;

    uint public unicueNft;
    uint public unicueCollectionNft;
    uint public unicueCollectionNftInStore;

    uint public NftIndexInStore;
    uint public indexNftAuction;


    struct User {
        string name;
        string referralCode;
        uint discount;
        bool usedReferral;
    }
    struct NFTInCollection{
        uint id;
        uint amount;
    }

    struct NFT {
        uint id;
        string image;
        string name;
        string desc;
        uint256 price;
        uint256 amount;
        uint256 date;
    }
    
    struct Collection{
        uint id;
        string name;
        string desc;
        uint price;
        NFTInCollection[] nftInCollection;
        bool state;
        bool inStock;
        uint creationDate;
    }

    struct Auction{
        uint id;
        address ownerAuction;
        uint idNft;
        uint amount;
        uint timeStart;
        uint timeEnd;
        uint minBet;
    }

    struct Bet {
        address owner;
        uint price;
    }

    struct NftInStore{
        uint id;
        address owner;
        uint amount;
        uint price;
    }
    struct CollectionInStore{
        uint id;
        address owner;
        NFTInCollection[] nftInCollection;
        uint price;
    }

    //маппинги

    mapping (uint => NFT) allNFT;
    mapping ( address => mapping ( uint => NFT)) public nft;
    mapping (address => mapping(uint => Collection)) public collection;
    mapping (uint => Auction) public auction;
    mapping (uint => Bet) public betNFT;

    mapping (uint => NftInStore) public NftStore;
    mapping (uint => CollectionInStore) public collectionStore;

    mapping (address => uint) public myNft;

    mapping (address => User) users;
    mapping (string => address) public codeToUser;

    modifier onlyOwner() {
        require (msg.sender == Owner, unicode"Только владелец");
        _;
    }

    //просто сет(функции создания)

    function setNft (
        string memory image,
        string memory name,
        string memory desc,
        uint amount
    ) public onlyOwner {
        require (amount > 0, unicode"Количество не может быть меньше нуля");
        
        ERC1155._mint(
            msg.sender, 
            unicueNft, 
            amount, 
            ""
        );

        nft[msg.sender][unicueNft] = NFT(
            unicueNft,
            image,
            name,
            desc,
            0,
            amount,
            block.timestamp
        );
        
        allNFT[unicueNft] = NFT(
            unicueNft,
            image,
            name,
            desc,
            0,
            amount,
            block.timestamp
        );

        myNft[msg.sender] ++;

        unicueNft ++;

    }
    
    function setCollection ( string memory _name,
                             string memory _desc) public {
    // require(amount < 1, unicode"Количество NFT должно быть больше одного");

    collection [msg.sender][unicueCollectionNft] = Collection(
        unicueCollectionNft,
        _name,
        _desc,
        0,
        new NFTInCollection[](0),
        false,
        true,
        block.timestamp
    );

    collection[msg.sender][unicueCollectionNft].inStock = true;

    unicueCollectionNft++;

    }

    function SetNftInCollection (uint _idCollection,
                            uint _idNft,
                            uint _amount) public {
        require(nft[msg.sender][_idNft].amount >= _amount, unicode"У вас нет данного NFT");
        require(!collection[msg.sender][_idCollection].state, unicode"Коллекция уже в магазине");
        require(_amount > 0, unicode"Колличество не может быть меньше нуля");

        collection[msg.sender][_idCollection].nftInCollection.push(
            NFTInCollection(_idNft, _amount)
        );

        nft[msg.sender][_idNft].amount -= _amount;

        if (nft [msg.sender][_idNft].amount == 0) {
            delete nft[msg.sender][_idNft];
        }
    }

    //ауктион

    function setAuctionNft(uint _idNft,
                           uint _minBet,
                           uint _endAuction,
                           uint _amount) public {
    
    require(nft[msg.sender][_idNft].amount >= _amount, unicode"У вас недостаточно NFT");
    // require(isApprovedForAll(msg.sender, address(this)), unicode"нужен апрув");
    require(_amount > 0, unicode"Количество должно быть больше нуля");
    
    auction[indexNftAuction] = Auction(
        indexNftAuction,
        msg.sender,
        _idNft,
        _amount,
        block.timestamp,
        block.timestamp + _endAuction,
        _minBet
    );

    safeTransferFrom(msg.sender, address(this), _idNft, _amount, "");

    nft[msg.sender][_idNft].amount -= _amount;

    if (nft[msg.sender][_idNft].amount == 0){
        delete nft[msg.sender][_idNft];
    }

    indexNftAuction++;
      }


    function setBetNft (
        uint _index,
        uint _betAmount
      ) public  payable 
      {

        Auction storage auc = auction[_index];
        Bet storage bet = betNFT[_index];

        require(auc.ownerAuction != address(0), unicode"аукцион не существует");
        require(block.timestamp < auc.timeEnd, unicode"время вышло");
        require(msg.sender != auc.ownerAuction, unicode"вы не имеете права делать ставку");
        require(_betAmount >= auc.minBet, unicode"сумма ниже минимальной");
        require(balanceOf(msg.sender) >= _betAmount, unicode"недостаточно средств");
        require(_betAmount > bet.price, unicode"сумма не может быть меньше прошлой ставки");

        // if( bet.price > 0) {
        //     transfer(bet.owner, bet.price);
        // }

        _transfer(msg.sender, address(this), _betAmount);

        betNFT[_index] = Bet(msg.sender, _betAmount);

    }
    function endAuction(
        uint _index 
    ) public {

        Auction storage auc = auction[_index];
        Bet storage bet = betNFT[_index];

        require(block.timestamp >= auc.timeEnd, unicode"время не вышло");
        require(auc.ownerAuction != address(0), unicode"Аукцион не существует");

        if ( bet.price == 0 ){
            recipient = auc.ownerAuction;
        } else {
            recipient = bet.owner;
        }

        _safeTransferFrom( 
            address(this),
            recipient,
            auc.idNft,
            auc.amount,
            '');
    }
    


    //сет ин сторе(выставить на продажу)

    function setNftInStore ( uint _id, uint _amount, uint _price ) public {
        require(_amount > 0, unicode"количество должно быть больше нуля");
        require(nft[msg.sender][_id].amount >= _amount, unicode"У вас нет NFT(");

        NftStore[NftIndexInStore] = NftInStore(
            _id,
            msg.sender,
            _amount,
            _price
        );

        safeTransferFrom(msg.sender, address(this), _id, _amount, '');

        nft[msg.sender][_id].amount -= _amount;
        
        if (nft[msg.sender][_id].amount == 0){
            delete nft[msg.sender][_id];
            myNft[msg.sender] --;
        }

        NftIndexInStore ++;
    }

    function setCollectionInStore(uint _id, uint _price) public {
    NFTInCollection[] storage col = collection[msg.sender][_id].nftInCollection;
    
    require(col.length > 0, unicode"Коллекция не может быть пустой");
     require(collection[msg.sender][unicueCollectionNft].inStock, unicode"У вас отсутстствует данная коллекция");
     require(!collection[msg.sender][unicueCollectionNft].state, unicode"Данная коллекция уже в магазине");

     require(isApprovedForAll(msg.sender, address(this)), unicode"нужно сделать апрув");

     uint[] memory ids = new uint[](col.length);
     uint[] memory amounts = new uint[](col.length);

    safeBatchTransferFrom(msg.sender, address(this), ids, amounts, "");

    CollectionInStore storage s = collectionStore[unicueCollectionNftInStore];

    s.id = _id;
    s.owner = msg.sender;
    s.price = _price;

    for (uint i = 0; i < col.length; i++) {
        s.nftInCollection.push(col[i]);
    }
    collection[msg.sender][_id].state = true;
    
    unicueCollectionNftInStore++;
    }

    //Функции покупки 

    function buyNft ( uint _index, uint _amount ) public payable {

        uint price =  NftStore[_index].price * _amount;
        uint id = NftStore[_index].id;

        NFT memory myNewNFT = allNFT[id];

        require(_amount > 0,unicode"Количество должно быть больше нуля");
        require(balanceOf(msg.sender) >= price);
        require(NftStore[_index].amount >= _amount);

        if (nft[msg.sender][id].amount >= 1){
            nft[msg.sender][id].amount += _amount;
        }  else{
            nft[msg.sender][id] = myNewNFT;
            nft[msg.sender][id].amount = _amount;
            myNft[msg.sender] ++;
        }


        transfer(NftStore[_index].owner, price);
        
        _safeTransferFrom(address(this),msg.sender, id, _amount,'');

        NftStore[_index].amount -= _amount;

        if (NftStore[_index].amount == 0){
            delete NftStore[_index];
        }
    }

    function buyCollection ( uint _index ) public payable {

        CollectionInStore storage colStore = collectionStore[_index];

        address ownerCol = colStore.owner;
        uint idCol = colStore.id;
        uint price = colStore.price;

         require(ownerCol != address(0), unicode"Коллекции не существует ");
         require(ownerCol != msg.sender, unicode"Вы не можете купить данную коллекцию так как являетесь владельцем");
         require(balanceOf(msg.sender) >= price, unicode"Недостаточно средств");
         transfer(ownerCol, price);

         NFTInCollection[] storage col = colStore.nftInCollection;

         uint[] memory ids = new uint[](col.length);
         uint[] memory amounts = new uint256[](col.length);

         for (uint i = 0; i < col.length; i++) {
            ids[i] = col[i].id;
            amounts[i] = col[i].amount;

            delete collection[ownerCol][idCol];
            delete collectionStore[_index];
         }
    }

    //рефералка

    function generateReferalCode(address _user) internal returns(string memory) {
        bytes20 userBytes = bytes20(_user);
        bytes4 codePart = bytes4(userBytes << 96);

        string memory code = string(abi.encodePacked(
            "PROFI",
            codePart,
            "2025"

        ));
            return code;
    }

    function useReferralCode(string memory _code) public {

        require(!users[msg.sender].usedReferral, unicode"Вы уже использовали рефералку");

        address referrer = codeToUser[_code];
        require(referrer != address(0), unicode"Такого реферального кода не существует");
        require(referrer != msg.sender, unicode"Вы не можете использовать свой же реферальный код");

        _mint(msg.sender, 100 * 10**6);

        if (users[referrer].discount < 3) {
            users[referrer].discount += 1;
        }

        users[msg.sender].usedReferral = true;
    }
    
    //геттеро

    function getMyAllNft() public view returns (NFT[] memory) {
        uint count = myNft[msg.sender]; 

        NFT[] memory allNft = new NFT[](count); 
        
        uint index;

        for (uint i = 0; i < unicueNft; i++ ) {

            if (nft[msg.sender][i].amount > 0) {
                allNft[index] = nft[msg.sender][i];
                index++;
            }
        }

        return allNft;
    }

    function getNFT ( uint _id ) public view returns (NFT memory) {
        return nft[msg.sender][_id];
    }

    function getFullNftById(uint _id) public view returns (NFT memory) {
        return allNFT[_id];
    }

    function getNftInStore( uint _NftIndexInStore ) public view returns (NftInStore memory) {
        return NftStore[_NftIndexInStore];
    }

    function getCollection( uint _id ) public view returns (Collection memory) {
        return collection[msg.sender][unicueCollectionNft];
    }

    function getAuction( uint _id ) public view returns (Auction memory) {
        return auction[_id];
    }
    function getBet(uint _index ) public view returns (Bet memory) {
        return betNFT[_index];
    }

    // Эта штука как то решает проблему с тем, что этот контракт не может принимать nft
    function supportsInterface(bytes4 interfaceId)
        public
        view
        virtual
        override(ERC1155, ERC1155Holder)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }

    constructor() ERC20("Professional", "PROFI") ERC1155("./images/") {
        Owner = msg.sender;
        // в папках проекта изменить параметр в функции decimals контракта ERC20 с 18и на 6 (так указано в тз)
        ERC20._mint(Owner, 1000000 * 10**6);

        setNft("fdgfb", "graga", "gfwrg", 12);


        users[Owner] = User("Owner", "PROFI70992024", 0, false);

        users[0x70997970C51812dc3A010C7d01b50e0d17dc79C8] = User("Tom", "PROFI3C442024", 0, false);
        ERC20._transfer(Owner, 0x70997970C51812dc3A010C7d01b50e0d17dc79C8, 200000);

        users[0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC] = User("Max", "PROFI90F72024", 0, false);
        ERC20._transfer(Owner, 0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC, 300000);

        users[0x90F79bf6EB2c4f870365E785982E1f101E93b906] = User("Jack", "PROFI15d32024", 0, false);
        ERC20._transfer(Owner, 0x90F79bf6EB2c4f870365E785982E1f101E93b906, 400000);

        //remix
        // users[0xAb8483F64d9C6d1EcF9b849Ae677dD3315835cb2] = User("Tom", "PROFI4B202024", 0, false);
        // ERC20._transfer(Owner, 0xAb8483F64d9C6d1EcF9b849Ae677dD3315835cb2, 200000);

        // users[0x4B20993Bc481177ec7E8f571ceCaE8A9e22C02db] = User("Max", "PROFI78732024", 0, false);
        // ERC20._transfer(Owner, 0x4B20993Bc481177ec7E8f571ceCaE8A9e22C02db, 300000);

        // users[0x78731D3Ca6b7E34aC0F824c42a7cC18A495cabaB] = User("Jack", "PROFI617F2024", 0, false);
        // ERC20._transfer(Owner, 0x78731D3Ca6b7E34aC0F824c42a7cC18A495cabaB, 400000);
    }

}
