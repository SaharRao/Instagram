"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FollowService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const follow_entity_1 = require("./entities/follow.entity");
const user_entity_1 = require("../users/entities/user.entity");
let FollowService = class FollowService {
    followRepository;
    userRepository;
    constructor(followRepository, userRepository) {
        this.followRepository = followRepository;
        this.userRepository = userRepository;
    }
    async follow(currentUserId, targetUserId) {
        if (currentUserId.toString() === targetUserId.toString()) {
            throw new common_1.BadRequestException('You cannot follow yourself.');
        }
        const targetUser = await this.userRepository.findOne({
            where: { id: targetUserId }
        });
        if (!targetUser) {
            throw new common_1.NotFoundException('User to follow not found.');
        }
        const existingFollow = await this.followRepository.findOne({
            where: {
                followerId: currentUserId,
                followingId: targetUserId
            },
        });
        if (existingFollow) {
            throw new common_1.ConflictException('You are already following this user.');
        }
        const followAction = this.followRepository.create({
            followerId: currentUserId,
            followingId: targetUserId,
        });
        await this.followRepository.save(followAction);
        return { message: 'Successfully followed user.' };
    }
    async unfollow(currentUserId, targetUserId) {
        const followRecord = await this.followRepository.findOne({
            where: {
                followerId: currentUserId,
                followingId: targetUserId
            },
        });
        if (!followRecord) {
            throw new common_1.BadRequestException('You are not following this user.');
        }
        await this.followRepository.remove(followRecord);
        return { message: 'Successfully unfollowed user.' };
    }
    async getFollowers(userId) {
        const follows = await this.followRepository.find({
            where: { followingId: userId },
            relations: { follower: true },
        });
        return follows.map(f => ({
            id: f.follower.id,
            username: f.follower.username,
        }));
    }
    async getFollowing(userId) {
        const follows = await this.followRepository.find({
            where: { followerId: userId },
            relations: { following: true },
        });
        return follows.map(f => ({
            id: f.following.id,
            username: f.following.username,
        }));
    }
    async isFollowing(currentUserId, targetUserId) {
        const count = await this.followRepository.count({
            where: {
                followerId: currentUserId,
                followingId: targetUserId
            },
        });
        return count > 0;
    }
};
exports.FollowService = FollowService;
exports.FollowService = FollowService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(follow_entity_1.Follow)),
    __param(1, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository])
], FollowService);
//# sourceMappingURL=follow.service.js.map