const { buildModule } = require("@nomicfoundation/hardhat-ignition/modules");

module.exports = buildModule("ERC721TokenModule", (m) => {
  // Define parameters with defaults
  const name = m.getParameter("name", "MyNFT");
  const symbol = m.getParameter("symbol", "MNFT");
  const baseURI = m.getParameter("baseURI", "https://example.com/nft/");
  const initialMint = m.getParameter("initialMint", 5);

  // Deploy the ERC721Token contract
  const erc721Token = m.contract("ERC721Token", [name, symbol, baseURI, initialMint]);

  return { erc721Token };
});
