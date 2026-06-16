import { Repository } from 'typeorm';
import { Follow } from './entities/follow.entity';
import { User } from '../users/entities/user.entity';
export declare class FollowService {
    private readonly followRepository;
    private readonly userRepository;
    constructor(followRepository: Repository<Follow>, userRepository: Repository<User>);
    follow(currentUserId: any, targetUserId: any): Promise<{
        message: string;
    }>;
    unfollow(currentUserId: any, targetUserId: any): Promise<{
        message: string;
    }>;
    getFollowers(userId: any): Promise<{
        id: string;
        username: string;
    }[]>;
    getFollowing(userId: any): Promise<{
        id: string;
        username: string;
    }[]>;
    isFollowing(currentUserId: any, targetUserId: any): Promise<boolean>;
}
