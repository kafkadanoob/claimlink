import { ethers } from "hardhat";

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deploying ClaimLink with:", deployer.address);
  console.log(
    "Balance:",
    ethers.formatEther(await ethers.provider.getBalance(deployer.address)),
    "MON/ETH"
  );

  const Factory = await ethers.getContractFactory("ClaimLink");
  const claimLink = await Factory.deploy();
  await claimLink.waitForDeployment();

  const address = await claimLink.getAddress();
  console.log("ClaimLink deployed to:", address);
  console.log("\nSet in web/.env.local:");
  console.log(`NEXT_PUBLIC_CLAIMLINK_ADDRESS=${address}`);
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
