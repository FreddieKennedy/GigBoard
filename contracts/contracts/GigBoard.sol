// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract GigBoard {
    enum Status { Open, Taken, Completed, Cancelled }
    struct Gig {
        address poster;
        address worker;
        string title;
        string description;
        string category;
        uint256 reward;
        Status status;
        uint256 createdAt;
    }

    Gig[] public gigs;
    mapping(address => uint256[]) private myPosted;
    mapping(address => uint256[]) private myTaken;

    function post(string calldata title, string calldata description, string calldata category) external payable returns (uint256) {
        require(msg.value > 0, "Reward required");
        uint256 id = gigs.length;
        gigs.push(Gig(msg.sender, address(0), title, description, category, msg.value, Status.Open, block.timestamp));
        myPosted[msg.sender].push(id);
        return id;
    }

    function take(uint256 id) external {
        Gig storage g = gigs[id];
        require(g.status == Status.Open, "Not open");
        require(g.poster != msg.sender, "Own gig");
        g.worker = msg.sender;
        g.status = Status.Taken;
        myTaken[msg.sender].push(id);
    }

    function complete(uint256 id) external {
        Gig storage g = gigs[id];
        require(g.poster == msg.sender, "Not poster");
        require(g.status == Status.Taken, "Not taken");
        g.status = Status.Completed;
        payable(g.worker).transfer(g.reward);
    }

    function cancel(uint256 id) external {
        Gig storage g = gigs[id];
        require(g.poster == msg.sender, "Not poster");
        require(g.status == Status.Open, "Not open");
        g.status = Status.Cancelled;
        payable(msg.sender).transfer(g.reward);
    }

    function getGig(uint256 id) external view returns (Gig memory) { return gigs[id]; }
    function getMyPosted() external view returns (uint256[] memory) { return myPosted[msg.sender]; }
    function getMyTaken() external view returns (uint256[] memory) { return myTaken[msg.sender]; }
    function getOpen(uint256 count) external view returns (Gig[] memory) {
        uint256 total = gigs.length;
        uint256 found = 0;
        for (uint256 i = 0; i < total; i++) if (gigs[i].status == Status.Open) found++;
        uint256 n = found < count ? found : count;
        Gig[] memory result = new Gig[](n);
        uint256 idx = 0;
        for (uint256 i = total; i > 0 && idx < n; i--) {
            if (gigs[i-1].status == Status.Open) result[idx++] = gigs[i-1];
        }
        return result;
    }
    function totalGigs() external view returns (uint256) { return gigs.length; }
}
