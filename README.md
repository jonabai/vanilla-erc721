# Vanilla ERC721 Token

A "vanilla" ERC721 (NFT) token implementation in Solidity without external dependencies (no OpenZeppelin). Everything is contained in a single contract file.

## Overview

This project implements the [EIP-721](https://eips.ethereum.org/EIPS/eip-721) Non-Fungible Token Standard from scratch, providing a lightweight alternative to OpenZeppelin's implementation for educational purposes or projects requiring minimal dependencies.

### Features

- Full ERC721 compliance
- ERC721Metadata extension (name, symbol, tokenURI)
- ERC165 interface detection
- Safe transfer functionality with receiver checks
- Operator approval (approve all tokens to an operator)
- Ownable pattern for access control (owner-only minting)
- Custom errors for gas-efficient reverts
- No external dependencies

## Architecture

### Contract Structure

```
contracts/
└── ERC721Token.sol
    ├── IERC165           (Interface detection)
    ├── IERC721           (Core NFT interface)
    ├── IERC721Metadata   (Metadata extension)
    ├── IERC721Receiver   (Safe transfer receiver)
    ├── IERC721Errors     (Custom errors)
    ├── IOwnableErrors    (Ownership errors)
    └── ERC721Token       (Implementation)
```

### State Variables

| Variable | Type | Description |
|----------|------|-------------|
| `_name` | `string` | Token collection name |
| `_symbol` | `string` | Token collection symbol |
| `_baseTokenURI` | `string` | Base URI for token metadata |
| `_owners` | `mapping(uint256 => address)` | Token ID to owner mapping |
| `_balances` | `mapping(address => uint256)` | Owner to balance mapping |
| `_tokenApprovals` | `mapping(uint256 => address)` | Token ID to approved address |
| `_operatorApprovals` | `mapping(address => mapping(address => bool))` | Owner to operator approvals |
| `_nextTokenId` | `uint256` | Counter for sequential token IDs |
| `_contractOwner` | `address` | Contract owner address for access control |

### Public Functions

| Function | Description |
|----------|-------------|
| `name()` | Returns the token collection name |
| `symbol()` | Returns the token collection symbol |
| `tokenURI(uint256)` | Returns the URI for a token's metadata |
| `balanceOf(address)` | Returns the number of tokens owned by an address |
| `ownerOf(uint256)` | Returns the owner of a specific token |
| `approve(address, uint256)` | Approves an address to transfer a specific token |
| `getApproved(uint256)` | Returns the approved address for a token |
| `setApprovalForAll(address, bool)` | Approves/revokes an operator for all tokens |
| `isApprovedForAll(address, address)` | Checks if an address is an approved operator |
| `transferFrom(address, address, uint256)` | Transfers a token (unsafe) |
| `safeTransferFrom(address, address, uint256)` | Safely transfers a token |
| `safeTransferFrom(address, address, uint256, bytes)` | Safely transfers with data |
| `supportsInterface(bytes4)` | ERC165 interface detection |
| `mint(address)` | Mints a new token to an address (owner only) |
| `totalMinted()` | Returns the total number of minted tokens |
| `owner()` | Returns the contract owner address |
| `transferOwnership(address)` | Transfers ownership to a new address (owner only) |
| `renounceOwnership()` | Renounces ownership, leaving contract without owner (owner only) |

### Events

| Event | Description |
|-------|-------------|
| `Transfer(address indexed from, address indexed to, uint256 indexed tokenId)` | Emitted on token transfer |
| `Approval(address indexed owner, address indexed approved, uint256 indexed tokenId)` | Emitted on approval |
| `ApprovalForAll(address indexed owner, address indexed operator, bool approved)` | Emitted on operator approval |
| `OwnershipTransferred(address indexed previousOwner, address indexed newOwner)` | Emitted on ownership transfer |

### Custom Errors

| Error | Description |
|-------|-------------|
| `ERC721InvalidOwner(address)` | Invalid owner (e.g., zero address) |
| `ERC721NonexistentToken(uint256)` | Token does not exist |
| `ERC721IncorrectOwner(address, uint256, address)` | Specified owner doesn't own the token |
| `ERC721InvalidSender(address)` | Invalid sender |
| `ERC721InvalidReceiver(address)` | Invalid receiver (e.g., zero address or non-ERC721Receiver contract) |
| `ERC721InsufficientApproval(address, uint256)` | Caller not approved to transfer token |
| `ERC721InvalidApprover(address)` | Caller cannot approve |
| `ERC721InvalidOperator(address)` | Invalid operator (e.g., zero address) |
| `OwnableUnauthorizedAccount(address)` | Caller is not the contract owner |
| `OwnableInvalidOwner(address)` | New owner is invalid (e.g., zero address) |

## Design Decisions

1. **No External Dependencies**: The contract is self-contained, implementing all required interfaces and logic from scratch.

2. **Custom Errors**: Uses Solidity 0.8.4+ custom errors instead of revert strings for gas efficiency.

3. **Sequential Token IDs**: Tokens are minted with sequential IDs starting from 0.

4. **Safe Transfers**: Implements `safeTransferFrom` to prevent tokens from being locked in non-receiver contracts.

5. **Extensible Design**: Internal functions like `_update()` are virtual, allowing for custom logic in derived contracts.

6. **Ownable Pattern**: Built-in access control restricts minting to the contract owner. Ownership can be transferred or renounced.

## Installation

```bash
git clone <repository-url>
cd vanilla-erc721
npm install
```

## Usage

### Compile

```bash
npm run compile
```

### Test

```bash
npm test
```

### Test with Gas Report

```bash
npm run test:gas
```

### Lint

```bash
npm run lint
```

### Format

```bash
npm run format
```

### Local Deployment

Start a local node:
```bash
npm run node
```

In another terminal, deploy:
```bash
npm run deploy:local
```

### Testnet/Mainnet Deployment

Add network configuration to `hardhat.config.js` and deploy using Hardhat Ignition:

```bash
npx hardhat ignition deploy ./ignition/modules/ERC721Token.js --network <network-name> --parameters '{"name": "MyNFT", "symbol": "MNFT", "baseURI": "https://api.example.com/nft/", "initialMint": 10}'
```

## Project Structure

```
vanilla-erc721/
├── contracts/
│   └── ERC721Token.sol       # Main ERC721 implementation
├── test/
│   └── ERC721Token.js        # Test suite
├── scripts/
│   └── deploy.js             # Traditional deployment script
├── ignition/
│   └── modules/
│       └── ERC721Token.js    # Hardhat Ignition module
├── hardhat.config.js         # Hardhat configuration
├── package.json              # Project dependencies
├── .solhint.json             # Solidity linter config
├── .prettierrc               # Prettier config
└── README.md                 # This file
```

## Testing

The test suite covers:

- **Deployment**: Name, symbol, initial minting, token URIs
- **Interface Support**: ERC721, ERC721Metadata, ERC165
- **Minting**: Token creation, owner-only access, events, error handling
- **Transfers**: Basic transfers, safe transfers, error cases
- **Approvals**: Individual token approvals, operator approvals
- **Balance & Ownership**: Balance queries, ownership verification
- **Contract Ownership**: Owner queries, ownership transfer, renouncing ownership

Run tests with:
```bash
npm test
```

Generate coverage report:
```bash
npm run coverage
```

## Security Considerations

1. **Reentrancy**: Safe transfers call external contracts. While the implementation follows checks-effects-interactions, be cautious when extending.

2. **Approval Race Condition**: Unlike ERC20, ERC721 approvals are per-token, so the race condition is less of a concern.

3. **Zero Address Checks**: All transfers and approvals validate against the zero address.

4. **Receiver Validation**: `safeTransferFrom` verifies that contract recipients implement `IERC721Receiver`.

5. **Access Control**: The `mint()` function is restricted to the contract owner via the Ownable pattern. Ownership can be transferred or renounced.

6. **Ownership Renunciation**: Calling `renounceOwnership()` permanently disables minting. This action is irreversible.

## License

MIT
