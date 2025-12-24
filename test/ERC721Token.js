const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("ERC721Token", function () {
  let token;
  let owner;
  let addr1;
  let addr2;

  const TOKEN_NAME = "MyNFT";
  const TOKEN_SYMBOL = "MNFT";
  const BASE_URI = "https://example.com/nft/";
  const INITIAL_MINT = 5;

  beforeEach(async function () {
    [owner, addr1, addr2] = await ethers.getSigners();
    const ERC721Token = await ethers.getContractFactory("ERC721Token");
    token = await ERC721Token.deploy(TOKEN_NAME, TOKEN_SYMBOL, BASE_URI, INITIAL_MINT);
  });

  describe("Deployment", function () {
    it("Sets the right name", async function () {
      expect(await token.name()).to.equal(TOKEN_NAME);
    });

    it("Sets the right symbol", async function () {
      expect(await token.symbol()).to.equal(TOKEN_SYMBOL);
    });

    it("Mints initial tokens to owner", async function () {
      expect(await token.balanceOf(owner.address)).to.equal(INITIAL_MINT);
    });

    it("Sets correct token URIs", async function () {
      expect(await token.tokenURI(0)).to.equal(BASE_URI + "0");
      expect(await token.tokenURI(1)).to.equal(BASE_URI + "1");
    });

    it("Owner owns the initial tokens", async function () {
      for (let i = 0; i < INITIAL_MINT; i++) {
        expect(await token.ownerOf(i)).to.equal(owner.address);
      }
    });

    it("Tracks total minted correctly", async function () {
      expect(await token.totalMinted()).to.equal(INITIAL_MINT);
    });
  });

  describe("Supports Interface", function () {
    it("Supports ERC721 interface", async function () {
      // ERC721 interface ID: 0x80ac58cd
      expect(await token.supportsInterface("0x80ac58cd")).to.equal(true);
    });

    it("Supports ERC721Metadata interface", async function () {
      // ERC721Metadata interface ID: 0x5b5e139f
      expect(await token.supportsInterface("0x5b5e139f")).to.equal(true);
    });

    it("Supports ERC165 interface", async function () {
      // ERC165 interface ID: 0x01ffc9a7
      expect(await token.supportsInterface("0x01ffc9a7")).to.equal(true);
    });

    it("Does not support random interface", async function () {
      expect(await token.supportsInterface("0x12345678")).to.equal(false);
    });
  });

  describe("Minting", function () {
    it("Allows owner to mint new tokens", async function () {
      await token.mint(addr1.address);
      expect(await token.balanceOf(addr1.address)).to.equal(1);
      expect(await token.ownerOf(INITIAL_MINT)).to.equal(addr1.address);
    });

    it("Increments total minted on new mint", async function () {
      await token.mint(addr1.address);
      expect(await token.totalMinted()).to.equal(INITIAL_MINT + 1);
    });

    it("Emits Transfer event on mint", async function () {
      await expect(token.mint(addr1.address))
        .to.emit(token, "Transfer")
        .withArgs(ethers.ZeroAddress, addr1.address, INITIAL_MINT);
    });

    it("Fails when minting to zero address", async function () {
      await expect(token.mint(ethers.ZeroAddress)).to.be.revertedWithCustomError(
        token,
        "ERC721InvalidReceiver"
      );
    });

    it("Fails when non-owner tries to mint", async function () {
      await expect(
        token.connect(addr1).mint(addr2.address)
      ).to.be.revertedWithCustomError(token, "OwnableUnauthorizedAccount");
    });
  });

  describe("Transfers", function () {
    it("Transfers tokens between accounts", async function () {
      await token.transferFrom(owner.address, addr1.address, 0);
      expect(await token.ownerOf(0)).to.equal(addr1.address);
      expect(await token.balanceOf(owner.address)).to.equal(INITIAL_MINT - 1);
      expect(await token.balanceOf(addr1.address)).to.equal(1);
    });

    it("Emits Transfer event", async function () {
      await expect(token.transferFrom(owner.address, addr1.address, 0))
        .to.emit(token, "Transfer")
        .withArgs(owner.address, addr1.address, 0);
    });

    it("Fails if sender doesn't own the token", async function () {
      await expect(
        token.connect(addr1).transferFrom(owner.address, addr1.address, 0)
      ).to.be.revertedWithCustomError(token, "ERC721InsufficientApproval");
    });

    it("Fails when transferring to zero address", async function () {
      await expect(
        token.transferFrom(owner.address, ethers.ZeroAddress, 0)
      ).to.be.revertedWithCustomError(token, "ERC721InvalidReceiver");
    });

    it("Fails when transferring non-existent token", async function () {
      await expect(
        token.transferFrom(owner.address, addr1.address, 999)
      ).to.be.revertedWithCustomError(token, "ERC721NonexistentToken");
    });

    it("Fails with incorrect owner", async function () {
      await expect(
        token.transferFrom(addr1.address, addr2.address, 0)
      ).to.be.revertedWithCustomError(token, "ERC721IncorrectOwner");
    });
  });

  describe("Safe Transfers", function () {
    it("Safe transfers tokens between EOAs", async function () {
      await token["safeTransferFrom(address,address,uint256)"](
        owner.address,
        addr1.address,
        0
      );
      expect(await token.ownerOf(0)).to.equal(addr1.address);
    });

    it("Safe transfers with data", async function () {
      const data = ethers.toUtf8Bytes("test data");
      await token["safeTransferFrom(address,address,uint256,bytes)"](
        owner.address,
        addr1.address,
        0,
        data
      );
      expect(await token.ownerOf(0)).to.equal(addr1.address);
    });
  });

  describe("Approvals", function () {
    it("Approves tokens for delegated transfer", async function () {
      await token.approve(addr1.address, 0);
      expect(await token.getApproved(0)).to.equal(addr1.address);
    });

    it("Emits Approval event", async function () {
      await expect(token.approve(addr1.address, 0))
        .to.emit(token, "Approval")
        .withArgs(owner.address, addr1.address, 0);
    });

    it("Approved address can transfer token", async function () {
      await token.approve(addr1.address, 0);
      await token.connect(addr1).transferFrom(owner.address, addr2.address, 0);
      expect(await token.ownerOf(0)).to.equal(addr2.address);
    });

    it("Clears approval after transfer", async function () {
      await token.approve(addr1.address, 0);
      await token.transferFrom(owner.address, addr2.address, 0);
      expect(await token.getApproved(0)).to.equal(ethers.ZeroAddress);
    });

    it("Fails to approve for non-owned token", async function () {
      await expect(
        token.connect(addr1).approve(addr2.address, 0)
      ).to.be.revertedWithCustomError(token, "ERC721InvalidApprover");
    });

    it("Fails to get approval for non-existent token", async function () {
      await expect(token.getApproved(999)).to.be.revertedWithCustomError(
        token,
        "ERC721NonexistentToken"
      );
    });
  });

  describe("Operator Approvals", function () {
    it("Sets approval for all", async function () {
      await token.setApprovalForAll(addr1.address, true);
      expect(await token.isApprovedForAll(owner.address, addr1.address)).to.equal(true);
    });

    it("Emits ApprovalForAll event", async function () {
      await expect(token.setApprovalForAll(addr1.address, true))
        .to.emit(token, "ApprovalForAll")
        .withArgs(owner.address, addr1.address, true);
    });

    it("Operator can transfer any token", async function () {
      await token.setApprovalForAll(addr1.address, true);
      await token.connect(addr1).transferFrom(owner.address, addr2.address, 0);
      await token.connect(addr1).transferFrom(owner.address, addr2.address, 1);
      expect(await token.balanceOf(addr2.address)).to.equal(2);
    });

    it("Operator can approve tokens", async function () {
      await token.setApprovalForAll(addr1.address, true);
      await token.connect(addr1).approve(addr2.address, 0);
      expect(await token.getApproved(0)).to.equal(addr2.address);
    });

    it("Can revoke operator approval", async function () {
      await token.setApprovalForAll(addr1.address, true);
      await token.setApprovalForAll(addr1.address, false);
      expect(await token.isApprovedForAll(owner.address, addr1.address)).to.equal(false);
    });

    it("Fails to set zero address as operator", async function () {
      await expect(
        token.setApprovalForAll(ethers.ZeroAddress, true)
      ).to.be.revertedWithCustomError(token, "ERC721InvalidOperator");
    });
  });

  describe("Balance and Ownership", function () {
    it("Returns correct balance", async function () {
      expect(await token.balanceOf(owner.address)).to.equal(INITIAL_MINT);
      expect(await token.balanceOf(addr1.address)).to.equal(0);
    });

    it("Fails to get balance of zero address", async function () {
      await expect(token.balanceOf(ethers.ZeroAddress)).to.be.revertedWithCustomError(
        token,
        "ERC721InvalidOwner"
      );
    });

    it("Fails to get owner of non-existent token", async function () {
      await expect(token.ownerOf(999)).to.be.revertedWithCustomError(
        token,
        "ERC721NonexistentToken"
      );
    });
  });

  describe("Token URI", function () {
    it("Returns correct token URI", async function () {
      expect(await token.tokenURI(0)).to.equal(BASE_URI + "0");
      expect(await token.tokenURI(4)).to.equal(BASE_URI + "4");
    });

    it("Fails to get URI for non-existent token", async function () {
      await expect(token.tokenURI(999)).to.be.revertedWithCustomError(
        token,
        "ERC721NonexistentToken"
      );
    });
  });

  describe("Ownership", function () {
    it("Sets deployer as owner", async function () {
      expect(await token.owner()).to.equal(owner.address);
    });

    it("Emits OwnershipTransferred on deployment", async function () {
      const ERC721Token = await ethers.getContractFactory("ERC721Token");
      const newToken = await ERC721Token.deploy(TOKEN_NAME, TOKEN_SYMBOL, BASE_URI, 0);
      const deployTx = newToken.deploymentTransaction();
      await expect(deployTx)
        .to.emit(newToken, "OwnershipTransferred")
        .withArgs(ethers.ZeroAddress, owner.address);
    });

    it("Allows owner to transfer ownership", async function () {
      await token.transferOwnership(addr1.address);
      expect(await token.owner()).to.equal(addr1.address);
    });

    it("Emits OwnershipTransferred on transfer", async function () {
      await expect(token.transferOwnership(addr1.address))
        .to.emit(token, "OwnershipTransferred")
        .withArgs(owner.address, addr1.address);
    });

    it("New owner can mint after ownership transfer", async function () {
      await token.transferOwnership(addr1.address);
      await token.connect(addr1).mint(addr2.address);
      expect(await token.ownerOf(INITIAL_MINT)).to.equal(addr2.address);
    });

    it("Previous owner cannot mint after ownership transfer", async function () {
      await token.transferOwnership(addr1.address);
      await expect(
        token.mint(addr2.address)
      ).to.be.revertedWithCustomError(token, "OwnableUnauthorizedAccount");
    });

    it("Fails when non-owner tries to transfer ownership", async function () {
      await expect(
        token.connect(addr1).transferOwnership(addr2.address)
      ).to.be.revertedWithCustomError(token, "OwnableUnauthorizedAccount");
    });

    it("Fails when transferring ownership to zero address", async function () {
      await expect(
        token.transferOwnership(ethers.ZeroAddress)
      ).to.be.revertedWithCustomError(token, "OwnableInvalidOwner");
    });

    it("Allows owner to renounce ownership", async function () {
      await token.renounceOwnership();
      expect(await token.owner()).to.equal(ethers.ZeroAddress);
    });

    it("Emits OwnershipTransferred on renounce", async function () {
      await expect(token.renounceOwnership())
        .to.emit(token, "OwnershipTransferred")
        .withArgs(owner.address, ethers.ZeroAddress);
    });

    it("No one can mint after ownership renounced", async function () {
      await token.renounceOwnership();
      await expect(
        token.mint(addr1.address)
      ).to.be.revertedWithCustomError(token, "OwnableUnauthorizedAccount");
    });

    it("Fails when non-owner tries to renounce ownership", async function () {
      await expect(
        token.connect(addr1).renounceOwnership()
      ).to.be.revertedWithCustomError(token, "OwnableUnauthorizedAccount");
    });
  });
});
