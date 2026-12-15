const { expect } = require('chai');
const { ethers } = require('hardhat');

describe('FairFund Smart Contract', function () {
  let fairFund;
  let owner;
  let contributor;
  let secondContributor;
  let outsider;

  beforeEach(async function () {
    [owner, contributor, secondContributor, outsider] = await ethers.getSigners();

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

    it('should reject a whitespace-only campaign title', async function () {
      await expect(
        fairFund.createCampaign('     ', ethers.parseEther('1'), 30)
      ).to.be.revertedWith('Title cannot be empty');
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

    it('should reject a campaign duration exceeding 365 days', async function () {
      await expect(
        fairFund.createCampaign('Community Library', ethers.parseEther('1'), 366)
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

    it('should reject a contribution that exceeds the remaining campaign goal', async function () {
      await fairFund.connect(contributor).donate(1, {
        value: ethers.parseEther('0.8')
      });

      await expect(
        fairFund.connect(secondContributor).donate(1, {
          value: ethers.parseEther('0.5')
        })
      ).to.be.revertedWith('Donation exceeds remaining goal');
    });
  });

  describe('Milestone Creation', function () {
    beforeEach(async function () {
      await fairFund.createCampaign(
        'Community Library',
        ethers.parseEther('1'),
        30
      );
    });

    it('should allow the creator to propose a milestone after reaching the goal', async function () {
      await fairFund.connect(contributor).donate(1, {
        value: ethers.parseEther('1')
      });

      await fairFund.proposeMilestone(
        1,
        'Buy construction materials',
        ethers.parseEther('0.4')
      );

      const milestones = await fairFund.getMilestones(1);

      expect(milestones.length).to.equal(1);
      expect(milestones[0].description).to.equal('Buy construction materials');
      expect(milestones[0].amount).to.equal(ethers.parseEther('0.4'));
      expect(milestones[0].released).to.equal(false);
    });

    it('should reject a milestone proposal before reaching the funding goal', async function () {
      await expect(
        fairFund.proposeMilestone(
          1,
          'Buy construction materials',
          ethers.parseEther('0.4')
        )
      ).to.be.revertedWith('Goal not reached yet');
    });

    it('should reject a milestone proposal from a non-creator', async function () {
      await fairFund.connect(contributor).donate(1, {
        value: ethers.parseEther('1')
      });

      await expect(
        fairFund.connect(contributor).proposeMilestone(
          1,
          'Buy construction materials',
          ethers.parseEther('0.4')
        )
      ).to.be.revertedWith('Only creator can propose');
    });

    it('should reject a milestone amount exceeding available funds', async function () {
      await fairFund.connect(contributor).donate(1, {
        value: ethers.parseEther('1')
      });

      await expect(
        fairFund.proposeMilestone(
          1,
          'Buy construction materials',
          ethers.parseEther('1.5')
        )
      ).to.be.revertedWith('Amount exceeds available funds');
    });
  });

  describe('Milestone Voting', function () {
    beforeEach(async function () {
      await fairFund.createCampaign(
        'Community Library',
        ethers.parseEther('1'),
        30
      );

      await fairFund.connect(contributor).donate(1, {
        value: ethers.parseEther('0.6')
      });

      await fairFund.connect(secondContributor).donate(1, {
        value: ethers.parseEther('0.4')
      });

      await fairFund.proposeMilestone(
        1,
        'Buy construction materials',
        ethers.parseEther('0.5')
      );
    });

    it('should allow a contributor to vote on a milestone', async function () {
      await fairFund.connect(contributor).voteOnMilestone(1, 0, true);

      expect(await fairFund.hasVoted(1, 0, contributor.address)).to.equal(true);
      expect(await fairFund.votedYes(1, 0, contributor.address)).to.equal(true);
    });

    it('should reject voting by a non-contributor', async function () {
      await expect(
        fairFund.connect(outsider).voteOnMilestone(1, 0, true)
      ).to.be.revertedWith('Only contributors can vote');
    });

    it('should reject a second vote from the same contributor', async function () {
      await fairFund.connect(contributor).voteOnMilestone(1, 0, true);

      await expect(
        fairFund.connect(contributor).voteOnMilestone(1, 0, false)
      ).to.be.revertedWith('Already voted');
    });

    it('should correctly update yes and no vote counts', async function () {
      await fairFund.connect(contributor).voteOnMilestone(1, 0, true);
      await fairFund.connect(secondContributor).voteOnMilestone(1, 0, false);

      const milestones = await fairFund.getMilestones(1);

      expect(milestones[0].yesVotes).to.equal(1);
      expect(milestones[0].noVotes).to.equal(1);
    });
  });

  describe('Milestone Release', function () {
    beforeEach(async function () {
      await fairFund.createCampaign(
        'Community Library',
        ethers.parseEther('1'),
        30
      );

      await fairFund.connect(contributor).donate(1, {
        value: ethers.parseEther('0.6')
      });

      await fairFund.connect(secondContributor).donate(1, {
        value: ethers.parseEther('0.4')
      });

      await fairFund.proposeMilestone(
        1,
        'Buy construction materials',
        ethers.parseEther('0.5')
      );
    });

    it('should release an approved milestone successfully', async function () {
      await fairFund.connect(contributor).voteOnMilestone(1, 0, true);
      await fairFund.connect(secondContributor).voteOnMilestone(1, 0, true);

      await expect(
        fairFund.releaseMilestone(1, 0)
      ).to.emit(fairFund, 'MilestoneReleased')
        .withArgs(1, 0, ethers.parseEther('0.5'));

      const campaign = await fairFund.getCampaign(1);
      const milestones = await fairFund.getMilestones(1);

      expect(campaign.released).to.equal(ethers.parseEther('0.5'));
      expect(milestones[0].released).to.equal(true);
    });

    it('should reject milestone release by a non-creator', async function () {
      await fairFund.connect(contributor).voteOnMilestone(1, 0, true);
      await fairFund.connect(secondContributor).voteOnMilestone(1, 0, true);

      await expect(
        fairFund.connect(contributor).releaseMilestone(1, 0)
      ).to.be.revertedWith('Only creator can release');
    });

    it('should reject release without majority approval', async function () {
      await fairFund.connect(contributor).voteOnMilestone(1, 0, true);
      await fairFund.connect(secondContributor).voteOnMilestone(1, 0, false);

      await expect(
        fairFund.releaseMilestone(1, 0)
      ).to.be.revertedWith('Milestone not approved by majority');
    });

    it('should reject releasing the same milestone twice', async function () {
      await fairFund.connect(contributor).voteOnMilestone(1, 0, true);
      await fairFund.connect(secondContributor).voteOnMilestone(1, 0, true);

      await fairFund.releaseMilestone(1, 0);

      await expect(
        fairFund.releaseMilestone(1, 0)
      ).to.be.revertedWith('Already released');
    });

    it('should update the released amount correctly', async function () {
      await fairFund.connect(contributor).voteOnMilestone(1, 0, true);
      await fairFund.connect(secondContributor).voteOnMilestone(1, 0, true);

      await fairFund.releaseMilestone(1, 0);

      const campaign = await fairFund.getCampaign(1);

      expect(campaign.released).to.equal(ethers.parseEther('0.5'));
    });
  });

  describe('Refund Mechanism', function () {
    beforeEach(async function () {
      await fairFund.createCampaign(
        'Community Library',
        ethers.parseEther('1'),
        30
      );

      await fairFund.connect(contributor).donate(1, {
        value: ethers.parseEther('0.5')
      });
    });

    it('should allow a contributor to claim a refund after an unsuccessful campaign', async function () {
      await ethers.provider.send('evm_increaseTime', [31 * 24 * 60 * 60]);
      await ethers.provider.send('evm_mine', []);

      await fairFund.connect(contributor).claimRefund(1);

      expect(
        await fairFund.contributions(1, contributor.address)
      ).to.equal(0);

      expect(
        await ethers.provider.getBalance(await fairFund.getAddress())
      ).to.equal(0);
    });

    it('should reject a refund claim before the campaign deadline', async function () {
      await expect(
        fairFund.connect(contributor).claimRefund(1)
      ).to.be.reverted;
    });

    it('should reject a refund if the funding goal has been reached', async function () {
      await fairFund.connect(secondContributor).donate(1, {
        value: ethers.parseEther('0.5')
      });

      await ethers.provider.send('evm_increaseTime', [31 * 24 * 60 * 60]);
      await ethers.provider.send('evm_mine', []);

      await expect(
        fairFund.connect(contributor).claimRefund(1)
      ).to.be.reverted;
    });

    it('should reject a refund claim from someone who did not contribute', async function () {
      await ethers.provider.send('evm_increaseTime', [31 * 24 * 60 * 60]);
      await ethers.provider.send('evm_mine', []);

      await expect(
        fairFund.connect(outsider).claimRefund(1)
      ).to.be.reverted;
    });

    it('should reject claiming the same refund twice', async function () {
      await ethers.provider.send('evm_increaseTime', [31 * 24 * 60 * 60]);
      await ethers.provider.send('evm_mine', []);

      await fairFund.connect(contributor).claimRefund(1);

      await expect(
        fairFund.connect(contributor).claimRefund(1)
      ).to.be.reverted;
    });
  });
});