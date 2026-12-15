const { expect } = require('chai');
const { ethers } = require('hardhat');

describe('FairFund Smart Contract', function () {
  let fairFund;
  let owner;
  let contributor;

  beforeEach(async function () {
    [owner, contributor] = await ethers.getSigners();

    const FairFund = await ethers.getContractFactory('FairFund');
    fairFund = await FairFund.deploy();

    await fairFund.waitForDeployment();
  });

  describe('Campaign Creation', function () {
    it('should create a campaign successfully', async function () {
      const goal = ethers.parseEther('1');
      const duration = 30;

      await fairFund.createCampaign('Community Library', goal, duration);

      expect(await fairFund.campaignCount()).to.equal(1);

      const campaign = await fairFund.getCampaign(1);

      expect(campaign.creator).to.equal(owner.address);
      expect(campaign.title).to.equal('Community Library');
      expect(campaign.goal).to.equal(goal);
      expect(campaign.totalRaised).to.equal(0);
    });

    it('should reject a campaign with a short title', async function () {
      await expect(
        fairFund.createCampaign('Test', ethers.parseEther('1'), 30)
      ).to.be.revertedWith('Title too short');
    });

    it('should reject a campaign with zero funding goal', async function () {
      await expect(
        fairFund.createCampaign('Community Library', 0, 30)
      ).to.be.revertedWith('Goal must be positive');
    });

    it('should reject an invalid campaign duration', async function () {
      await expect(
        fairFund.createCampaign('Community Library', ethers.parseEther('1'), 0)
      ).to.be.revertedWith('Invalid duration');
    });
  });

  describe('Contributions', function () {
    beforeEach(async function () {
      await fairFund.createCampaign(
        'Community Library',
        ethers.parseEther('1'),
        30
      );
    });

    it('should accept a contribution successfully', async function () {
      const amount = ethers.parseEther('0.5');

      await fairFund.connect(contributor).donate(1, { value: amount });

      const campaign = await fairFund.getCampaign(1);

      expect(campaign.totalRaised).to.equal(amount);
      expect(await fairFund.contributions(1, contributor.address)).to.equal(amount);
    });

    it('should update the total raised after multiple contributions', async function () {
      await fairFund.connect(contributor).donate(1, {
        value: ethers.parseEther('0.3')
      });

      await fairFund.connect(owner).donate(1, {
        value: ethers.parseEther('0.2')
      });

      const campaign = await fairFund.getCampaign(1);

      expect(campaign.totalRaised).to.equal(ethers.parseEther('0.5'));
    });

    it('should reject a zero-value contribution', async function () {
      await expect(
        fairFund.connect(contributor).donate(1, { value: 0 })
      ).to.be.revertedWith('Donation must be positive');
    });

    it('should reject a contribution after the campaign deadline', async function () {
      await ethers.provider.send('evm_increaseTime', [31 * 24 * 60 * 60]);
      await ethers.provider.send('evm_mine', []);

      await expect(
        fairFund.connect(contributor).donate(1, {
          value: ethers.parseEther('0.1')
        })
      ).to.be.revertedWith('Campaign has ended');
    });

    it('should reject contributions when the campaign is fully funded', async function () {
      await fairFund.connect(contributor).donate(1, {
        value: ethers.parseEther('1')
      });

      await expect(
        fairFund.connect(owner).donate(1, {
          value: ethers.parseEther('0.1')
        })
      ).to.be.revertedWith('Campaign is fully funded');
    });
  });
});