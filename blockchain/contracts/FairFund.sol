// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @title FairFund
/// @notice Prototype milestone-based crowdfunding escrow.
contract FairFund {
    struct Campaign {
        address payable creator;
        string title;
        uint256 goal;
        uint256 deadline;
        uint256 totalRaised;
        uint256 released;
        bool exists;
    }

    struct Milestone {
        string description;
        uint256 amount;
        uint256 yesVotes;
        uint256 noVotes;
        bool released;
        bool exists;
    }

    uint256 public campaignCount;

    mapping(uint256 => Campaign) private campaigns;
    mapping(uint256 => mapping(address => uint256)) public contributions;
    mapping(uint256 => Milestone[]) private milestones;
    mapping(uint256 => mapping(uint256 => mapping(address => bool))) public hasVoted;
    mapping(uint256 => mapping(uint256 => mapping(address => bool))) public votedYes;

    event CampaignCreated(uint256 indexed campaignId, address indexed creator, string title, uint256 goal, uint256 deadline);
    event Donated(uint256 indexed campaignId, address indexed donor, uint256 amount);
    event MilestoneProposed(uint256 indexed campaignId, uint256 indexed milestoneId, string description, uint256 amount);
    event MilestoneVoted(uint256 indexed campaignId, uint256 indexed milestoneId, address indexed voter, bool support);
    event MilestoneReleased(uint256 indexed campaignId, uint256 indexed milestoneId, uint256 amount);
    event RefundClaimed(uint256 indexed campaignId, address indexed donor, uint256 amount);

    modifier campaignExists(uint256 campaignId) {
        require(campaigns[campaignId].exists, 'Campaign does not exist');
        _;
    }

    function createCampaign(
        string calldata title,
        uint256 goalWei,
        uint256 durationDays
    ) external returns (uint256) {
        require(bytes(title).length >= 5, 'Title too short');
        require(_hasNonWhitespace(bytes(title)), 'Title cannot be empty');
        require(goalWei > 0, 'Goal must be positive');
        require(durationDays > 0 && durationDays <= 365, 'Invalid duration');

        campaignCount++;

        uint256 id = campaignCount;

        campaigns[id] = Campaign(
            payable(msg.sender),
            title,
            goalWei,
            block.timestamp + durationDays * 1 days,
            0,
            0,
            true
        );

        emit CampaignCreated(
            id,
            msg.sender,
            title,
            goalWei,
            campaigns[id].deadline
        );

        return id;
    }

    function donate(uint256 campaignId)
        external
        payable
        campaignExists(campaignId)
    {
        Campaign storage campaign = campaigns[campaignId];

        require(block.timestamp < campaign.deadline, 'Campaign has ended');
        require(campaign.totalRaised < campaign.goal, 'Campaign is fully funded');
        require(msg.value > 0, 'Donation must be positive');

        require(
            msg.value <= campaign.goal - campaign.totalRaised,
            'Donation exceeds remaining goal'
        );

        campaign.totalRaised += msg.value;
        contributions[campaignId][msg.sender] += msg.value;

        emit Donated(campaignId, msg.sender, msg.value);
    }

    function proposeMilestone(
        uint256 campaignId,
        string calldata description,
        uint256 amountWei
    ) external campaignExists(campaignId) {
        Campaign storage campaign = campaigns[campaignId];

        require(msg.sender == campaign.creator, 'Only creator can propose');
        require(campaign.totalRaised >= campaign.goal, 'Goal not reached yet');
        require(bytes(description).length >= 5, 'Description too short');

        require(
            amountWei > 0 &&
            campaign.released + _pendingMilestoneAmount(campaignId) + amountWei <= campaign.totalRaised,
            'Amount exceeds available funds'
        );

        uint256 milestoneId = milestones[campaignId].length;

        milestones[campaignId].push(
            Milestone(description, amountWei, 0, 0, false, true)
        );

        emit MilestoneProposed(
            campaignId,
            milestoneId,
            description,
            amountWei
        );
    }

    function voteOnMilestone(
        uint256 campaignId,
        uint256 milestoneId,
        bool support
    ) external campaignExists(campaignId) {
        require(
            contributions[campaignId][msg.sender] > 0,
            'Only contributors can vote'
        );

        require(
            milestoneId < milestones[campaignId].length,
            'Milestone does not exist'
        );

        Milestone storage milestone = milestones[campaignId][milestoneId];

        require(!milestone.released, 'Milestone already released');
        require(!hasVoted[campaignId][milestoneId][msg.sender], 'Already voted');

        hasVoted[campaignId][milestoneId][msg.sender] = true;
        votedYes[campaignId][milestoneId][msg.sender] = support;

        if (support) {
            milestone.yesVotes++;
        } else {
            milestone.noVotes++;
        }

        emit MilestoneVoted(campaignId, milestoneId, msg.sender, support);
    }

    function releaseMilestone(
        uint256 campaignId,
        uint256 milestoneId
    ) external campaignExists(campaignId) {
        Campaign storage campaign = campaigns[campaignId];

        require(msg.sender == campaign.creator, 'Only creator can release');

        require(
            milestoneId < milestones[campaignId].length,
            'Milestone does not exist'
        );

        Milestone storage milestone = milestones[campaignId][milestoneId];

        require(!milestone.released, 'Already released');

        uint256 totalVotes = milestone.yesVotes + milestone.noVotes;

        require(
            totalVotes > 0 && milestone.yesVotes * 2 > totalVotes,
            'Milestone not approved by majority'
        );

        require(
            address(this).balance >= milestone.amount,
            'Insufficient escrow balance'
        );

        milestone.released = true;
        campaign.released += milestone.amount;

        (bool sent, ) = campaign.creator.call{value: milestone.amount}('');

        require(sent, 'Payment failed');

        emit MilestoneReleased(campaignId, milestoneId, milestone.amount);
    }

    function claimRefund(uint256 campaignId)
        external
        campaignExists(campaignId)
    {
        Campaign storage campaign = campaigns[campaignId];

        require(block.timestamp >= campaign.deadline, 'Campaign has not ended');
        require(campaign.totalRaised < campaign.goal, 'Funding goal was reached');

        uint256 amount = contributions[campaignId][msg.sender];

        require(amount > 0, 'No contribution to refund');

        contributions[campaignId][msg.sender] = 0;

        (bool sent, ) = payable(msg.sender).call{value: amount}('');

        require(sent, 'Refund failed');

        emit RefundClaimed(campaignId, msg.sender, amount);
    }

    function getCampaign(uint256 campaignId)
        external
        view
        campaignExists(campaignId)
        returns (
            address creator,
            string memory title,
            uint256 goal,
            uint256 deadline,
            uint256 totalRaised,
            uint256 released
        )
    {
        Campaign storage c = campaigns[campaignId];

        return (
            c.creator,
            c.title,
            c.goal,
            c.deadline,
            c.totalRaised,
            c.released
        );
    }

    function getMilestones(uint256 campaignId)
        external
        view
        campaignExists(campaignId)
        returns (Milestone[] memory)
    {
        return milestones[campaignId];
    }

    function _pendingMilestoneAmount(uint256 campaignId)
        private
        view
        returns (uint256 total)
    {
        Milestone[] storage list = milestones[campaignId];

        for (uint256 i = 0; i < list.length; i++) {
            if (!list[i].released) {
                total += list[i].amount;
            }
        }
    }

    // Checks whether a title contains at least one non-whitespace character.
    function _hasNonWhitespace(bytes memory value)
        private
        pure
        returns (bool)
    {
        for (uint256 i = 0; i < value.length; i++) {
            bytes1 character = value[i];

            if (
                character != 0x20 &&
                character != 0x09 &&
                character != 0x0A &&
                character != 0x0D
            ) {
                return true;
            }
        }

        return false;
    }
}