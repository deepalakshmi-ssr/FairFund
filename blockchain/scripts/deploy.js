const hre = require('hardhat');

async function main() {
  const FairFund = await hre.ethers.getContractFactory('FairFund');
  const fairFund = await FairFund.deploy();
  await fairFund.waitForDeployment();
  console.log(`FairFund deployed to: ${await fairFund.getAddress()}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
