import {
  BrowserProvider,
  Contract,
  formatEther,
  parseEther
} from 'ethers';

const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS;

const EXPECTED_CHAIN_ID = BigInt(
  import.meta.env.VITE_CHAIN_ID || 31337
);

const ABI = [
  'function campaignCount() view returns (uint256)',

  'function createCampaign(string title,uint256 goalWei,uint256 durationDays) returns (uint256)',

  'function donate(uint256 campaignId) payable',

  'function getCampaign(uint256 campaignId) view returns (address creator,string title,uint256 goal,uint256 deadline,uint256 totalRaised,uint256 released)',

  'function proposeMilestone(uint256 campaignId,string description,uint256 amountWei)',

  'function voteOnMilestone(uint256 campaignId,uint256 milestoneId,bool support)',

  'function releaseMilestone(uint256 campaignId,uint256 milestoneId)',

  'function claimRefund(uint256 campaignId)',

  'function getMilestones(uint256 campaignId) view returns (tuple(string description,uint256 amount,uint256 yesVotes,uint256 noVotes,bool released,bool exists)[])',

  'event CampaignCreated(uint256 indexed campaignId,address indexed creator,string title,uint256 goal,uint256 deadline)',

  'event Donated(uint256 indexed campaignId,address indexed donor,uint256 amount)',

  'event MilestoneProposed(uint256 indexed campaignId,uint256 indexed milestoneId,string description,uint256 amount)',

  'event MilestoneVoted(uint256 indexed campaignId,uint256 indexed milestoneId,address indexed voter,bool support)',

  'event MilestoneReleased(uint256 indexed campaignId,uint256 indexed milestoneId,uint256 amount)',

  'event RefundClaimed(uint256 indexed campaignId,address indexed donor,uint256 amount)'
];

function validateAmount(amount) {
  const value = Number(amount);

  if (!Number.isFinite(value) || value <= 0) {
    throw new Error('Please enter a valid amount greater than zero.');
  }
}

async function getWalletProvider() {
  if (!window.ethereum) {
    throw new Error(
      'MetaMask was not detected. Please install the MetaMask extension.'
    );
  }

  return new BrowserProvider(window.ethereum);
}

async function getContract(signerOrProvider) {
  if (!CONTRACT_ADDRESS) {
    throw new Error(
      'Contract address is missing. Configure VITE_CONTRACT_ADDRESS in frontend/.env.'
    );
  }

  return new Contract(CONTRACT_ADDRESS, ABI, signerOrProvider);
}

export async function connectWallet() {
  const provider = await getWalletProvider();

  await provider.send('eth_requestAccounts', []);

  const signer = await provider.getSigner();
  const network = await provider.getNetwork();

  if (network.chainId !== EXPECTED_CHAIN_ID) {
    throw new Error(
      `Wrong network. Please switch MetaMask to chain ID ${EXPECTED_CHAIN_ID.toString()}.`
    );
  }

  const contract = await getContract(signer);

  return {
    signer,
    address: await signer.getAddress(),
    contract
  };
}

export async function createOnChainCampaign({ title, goal, days }) {
  validateAmount(goal);

  if (!title || title.trim().length < 5) {
    throw new Error('Campaign title must contain at least 5 characters.');
  }

  const duration = Number(days);

  if (
    !Number.isInteger(duration) ||
    duration < 1 ||
    duration > 365
  ) {
    throw new Error('Campaign duration must be between 1 and 365 days.');
  }

  const { contract } = await connectWallet();

  const tx = await contract.createCampaign(
    title.trim(),
    parseEther(String(goal)),
    duration
  );

  const receipt = await tx.wait();

  const event = receipt.logs
    .map((log) => {
      try {
        return contract.interface.parseLog(log);
      } catch {
        return null;
      }
    })
    .find((item) => item?.name === 'CampaignCreated');

  return {
    receipt,
    campaignId: event?.args?.campaignId?.toString()
  };
}

export async function donateOnChain(campaignId, amount) {
  validateAmount(amount);

  const { contract } = await connectWallet();

  const tx = await contract.donate(campaignId, {
    value: parseEther(String(amount))
  });

  return tx.wait();
}

export async function proposeOnChainMilestone(
  campaignId,
  description,
  amount
) {
  validateAmount(amount);

  if (!description || description.trim().length < 5) {
    throw new Error('Milestone description must contain at least 5 characters.');
  }

  const { contract } = await connectWallet();

  const tx = await contract.proposeMilestone(
    campaignId,
    description.trim(),
    parseEther(String(amount))
  );

  return tx.wait();
}

export async function voteOnChainMilestone(
  campaignId,
  milestoneId,
  support
) {
  const { contract } = await connectWallet();

  const tx = await contract.voteOnMilestone(
    campaignId,
    milestoneId,
    Boolean(support)
  );

  return tx.wait();
}

export async function releaseOnChainMilestone(
  campaignId,
  milestoneId
) {
  const { contract } = await connectWallet();

  const tx = await contract.releaseMilestone(
    campaignId,
    milestoneId
  );

  return tx.wait();
}

export async function claimOnChainRefund(campaignId) {
  const { contract } = await connectWallet();

  const tx = await contract.claimRefund(campaignId);

  return tx.wait();
}

export async function getOnChainCampaigns() {
  if (!CONTRACT_ADDRESS || !window.ethereum) {
    return [];
  }

  const provider = await getWalletProvider();
  const contract = await getContract(provider);

  const count = Number(await contract.campaignCount());

  const campaigns = await Promise.all(
    Array.from({ length: count }, async (_, index) => {
      const id = index + 1;

      const data = await contract.getCampaign(id);

      return {
        id: String(id),
        creator: data[0],
        title: data[1],
        goal: formatEther(data[2]),
        deadline: Number(data[3]),
        raised: formatEther(data[4]),
        released: formatEther(data[5])
      };
    })
  );

  return campaigns;
}

export async function donateOnChainById(campaignId, amount) {
  return donateOnChain(campaignId, amount);
}