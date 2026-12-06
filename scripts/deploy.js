const fs = require("fs");
const path = require("path");
const hre = require("hardhat");

const CLIENT_ARTIFACTS_DIR = path.join(__dirname, "..", "build", "contracts");

// The client imports these files and reads abi plus networks[chainId].address,
// so they keep the Truffle-shaped handoff even though Hardhat compiles the code.
async function writeClientArtifact(name, address, chainId) {
  const { abi } = await hre.artifacts.readArtifact(name);
  const artifact = {
    contractName: name,
    abi,
    networks: {
      [chainId]: { address },
    },
  };

  fs.mkdirSync(CLIENT_ARTIFACTS_DIR, { recursive: true });
  fs.writeFileSync(
    path.join(CLIENT_ARTIFACTS_DIR, `${name}.json`),
    `${JSON.stringify(artifact, null, 2)}\n`
  );
}

async function main() {
  const Dbank = await hre.ethers.getContractFactory("Dbank");
  const dbank = await Dbank.deploy();
  await dbank.waitForDeployment();
  const dbankAddress = await dbank.getAddress();

  const Lending = await hre.ethers.getContractFactory("Lending");
  const lending = await Lending.deploy();
  await lending.waitForDeployment();
  const lendingAddress = await lending.getAddress();

  const { chainId } = await hre.ethers.provider.getNetwork();
  const chainIdKey = chainId.toString();

  await writeClientArtifact("Dbank", dbankAddress, chainIdKey);
  await writeClientArtifact("Lending", lendingAddress, chainIdKey);

  console.log(`Dbank: ${dbankAddress}`);
  console.log(`Lending: ${lendingAddress}`);
  console.log(`Wrote client artifacts for chain ${chainIdKey}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
