const { ethers } = require("hardhat");

async function main() {
  const [deployer] = await ethers.getSigners();

  console.log("Deploying contracts with the account:", deployer.address);

  const balance = await ethers.provider.getBalance(deployer.address);
  console.log("Account balance:", ethers.formatEther(balance), "ETH");

  const ERC721Token = await ethers.getContractFactory("ERC721Token");
  const token = await ERC721Token.deploy(
    "MyNFT",
    "MNFT",
    "https://example.com/nft/",
    5
  );

  await token.waitForDeployment();

  const tokenAddress = await token.getAddress();
  console.log("ERC721Token deployed to:", tokenAddress);
  console.log("Token name:", await token.name());
  console.log("Token symbol:", await token.symbol());
  console.log("Initial tokens minted:", (await token.totalMinted()).toString());
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
