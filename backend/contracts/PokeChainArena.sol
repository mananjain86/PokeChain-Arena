// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Counters.sol";

/**
 * PokeChainArena
 * - ERC-721 NFT for Pokémon ownership
 * - Player registry (minimal personal data) and stats
 * - Pokémon come with fixed 4 attacks (no on-chain configuration)
 * - On-chain game results storage (for leaderboards)
 * - IPFS-compatible metadata via tokenURI (e.g., ipfs://<CID>)
 */
contract PokeChainArena is ERC721URIStorage, Ownable {
    using Counters for Counters.Counter;

    struct Player {
        string username;           // Public nickname
        string profileURI;         // IPFS or HTTPS avatar
        uint256 xp;                // Total XP across games
        uint32 gamesPlayed;
        uint32 wins;
        bool exists;
    }

    struct PokemonData {
        uint16 speciesId;          // PokeAPI id or custom species id
        uint32 xp;                 // per-token xp
        uint16 level;              // simple level value
    }

    struct GameResult {
        uint256 id;
        address player1;
        address player2;
        uint256 token1;
        uint256 token2;
        address winner;
        uint32 xpAwarded;          // awarded to winner
        uint64 timestamp;
    }

    Counters.Counter private _tokenIds;
    Counters.Counter private _gameIds;

    // economic params
    uint256 public mintPriceWei;

    // storage
    mapping(address => Player) public players;                  // player profile/stats
    address[] public playerIndex;                               // for iteration off-chain

    mapping(uint256 => PokemonData) public pokemonDataByToken;  // per token attributes

    mapping(uint256 => GameResult) public games;                // game id => GameResult
    mapping(address => uint256[]) private playerToGames;        // quick lookup

    event PlayerRegistered(address indexed player, string username, string profileURI);
    event PokemonMinted(address indexed to, uint256 indexed tokenId, uint16 speciesId, string tokenURI);
    event GameRecorded(uint256 indexed gameId, address indexed player1, address indexed player2, address winner, uint32 xpAwarded);
    event MintPriceUpdated(uint256 newPriceWei);

    constructor(uint256 _mintPriceWei) ERC721("PokeChainArena", "PCA") {
        mintPriceWei = _mintPriceWei;
    }

    // --- Player ---
    function registerPlayer(string calldata username, string calldata profileURI) external {
        Player storage p = players[msg.sender];
        if (!p.exists) {
            p.exists = true;
            playerIndex.push(msg.sender);
            p.username = username;
            p.profileURI = profileURI;
            emit PlayerRegistered(msg.sender, username, profileURI);    
        }
    }

    function getPlayer(address a) external view returns (Player memory) {
        return players[a];
    }

    function getAllPlayers() external view returns (address[] memory) {
        return playerIndex;
    }

    // --- Mint / Buy (ERC-721 NFT) ---
    // Track ownership by species for quick filtering in UI
    mapping(address => mapping(uint16 => bool)) public hasSpecies;
    // One-time starter claim per wallet
    mapping(address => bool) public starterClaimed;
    function setMintPrice(uint256 newPriceWei) external onlyOwner {
        mintPriceWei = newPriceWei;
        emit MintPriceUpdated(newPriceWei);
    }

    function buyPokemon(uint16 speciesId, string calldata tokenURI_) external payable returns (uint256 tokenId) {
        require(msg.value >= mintPriceWei, "Insufficient payment");
        tokenId = _mintPokemon(msg.sender, speciesId, tokenURI_);
    }

    // Free one-time starter for first-time players
    function claimStarter(uint16 speciesId, string calldata tokenURI_) external returns (uint256 tokenId) {
        require(!starterClaimed[msg.sender], "Starter already claimed");
        require(speciesId == 1 || speciesId == 4 || speciesId == 7, "Invalid starter");
        starterClaimed[msg.sender] = true;
        tokenId = _mintPokemon(msg.sender, speciesId, tokenURI_);
    }

    function _mintPokemon(address to, uint16 speciesId, string calldata tokenURI_) internal returns (uint256 tokenId) {
        _tokenIds.increment();
        tokenId = _tokenIds.current();
        _safeMint(to, tokenId);
        _setTokenURI(tokenId, tokenURI_); // tokenURI can be ipfs://<CID>
        pokemonDataByToken[tokenId] = PokemonData({ speciesId: speciesId, xp: 0, level: 1 });
        hasSpecies[to][speciesId] = true;
        emit PokemonMinted(to, tokenId, speciesId, tokenURI_);
    }

    // --- Game Record (for Leaderboard) ---

    function recordGameResult(
        address player1,
        address player2,
        uint256 token1,
        uint256 token2,
        address winner,
        uint32 xpAwarded
    ) external returns (uint256 gameId) {
        require(_exists(token1) && _exists(token2), "token not minted");
        require(winner == player1 || winner == player2, "winner must be a participant");

        _gameIds.increment();
        gameId = _gameIds.current();

        games[gameId] = GameResult({
            id: gameId,
            player1: player1,
            player2: player2,
            token1: token1,
            token2: token2,
            winner: winner,
            xpAwarded: xpAwarded,
            timestamp: uint64(block.timestamp)
        });

        playerToGames[player1].push(gameId);
        playerToGames[player2].push(gameId);

        // update stats
        players[player1].gamesPlayed += 1;
        players[player2].gamesPlayed += 1;
        if (winner == player1) {
            players[player1].wins += 1;
            players[player1].xp += xpAwarded;
        } else {
            players[player2].wins += 1;
            players[player2].xp += xpAwarded;
        }

        emit GameRecorded(gameId, player1, player2, winner, xpAwarded);
    }

    function getPlayerGames(address a) external view returns (uint256[] memory) {
        return playerToGames[a];
    }
}


