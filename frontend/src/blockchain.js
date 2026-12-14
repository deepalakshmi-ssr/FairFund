import { BrowserProvider, Contract, formatEther, parseEther } from 'ethers';

const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS;
const ABI = [
  'function campaignCount() view returns (uint256)',
  'function createCampaign(string title,uint256 goalWei,uint256 durationDays) returns (uint256)',
  'function donate(uint256 campaignId) payable',
  'function getCampaign(uint256 campaignId) view returns (address creator,string title,uint256 goal,uint256 deadline,uint256 totalRaised,uint256 released)',
  'function proposeMilestone(uint256 campaignId,string description,uint256 amountWei)',
  'function voteOnMilestone(uint256 campaignId,uint256 milestoneId,bool support)',
  'function releaseMilestone(uint256 campaignId,uint256 milestoneId)',
  'function getMilestones(uint256 campaignId) view returns (tuple(string description,uint256 amount,uint256 yesVotes,uint256 noVotes,bool released,bool exists)[])',
  'event CampaignCreated(uint256 indexed campaignId,address indexed creator,string title,uint256 goal,uint256 deadline)',
  'event Donated(uint256 indexed campaignId,address indexed donor,uint256 amount)'
];

export async function connectWallet() {
  if (!window.ethereum) throw new Error('MetaMask was not detected. Install the MetaMask extension first.');
  const provider = new BrowserProvider(window.ethereum);
  await provider.send('eth_requestAccounts', []);
  const signer = await provider.getSigner();
  const network = await provider.getNetwork();
  const expectedChain = BigInt(import.meta.env.VITE_CHAIN_ID || 31337);
  if (network.chainId !== expectedChain) throw new Error(`Please switch MetaMask to chain ID ${expectedChain.toString()}.`);
  if (!CONTRACT_ADDRESS) throw new Error('Contract address is not configured. Deploy the contract and set VITE_CONTRACT_ADDRESS in frontend/.env.');
  return { signer, address: await signer.getAddress(), contract: new Contract(CONTRACT_ADDRESS, ABI, signer) };
}

export async function createOnChainCampaign({ title, goal, days }) {
  const { contract } = await connectWallet();
  const tx = await contract.createCampaign(title, parseEther(String(goal)), Number(days));
  const receipt = await tx.wait();
  const event = receipt.logs.map((log) => { try { return contract.interface.parseLog(log); } catch { return null; } }).find((item) => item?.name === 'CampaignCreated');
  return { receipt, campaignId: event?.args?.campaignId?.toString() };
}

export async function donateOnChain(campaignId, amount) {
  const { contract } = await connectWallet();
  const tx = await contract.donate(campaignId, { value: parseEther(String(amount)) });
  return tx.wait();
}

export async function getOnChainCampaigns() {
  if (!CONTRACT_ADDRESS || !window.ethereum) return [];
  const provider = new BrowserProvider(window.ethereum);
  const contract = new Contract(CONTRACT_ADDRESS, ABI, provider);
  const count = Number(await contract.campaignCount());
  const items = await Promise.all(Array.from({ length: count }, async (_, index) => {
    const id = index + 1;
    const data = await contract.getCampaign(id);
    return { id: String(id), creator: data[0], title: data[1], goal: formatEther(data[2]), deadline: Number(data[3]), raised: formatEther(data[4]), released: formatEther(data[5]) };
  }));
  return items;
}

export async function donateOnChainById(campaignId, amount) {
  return donateOnChain(campaignId, amount);
}
