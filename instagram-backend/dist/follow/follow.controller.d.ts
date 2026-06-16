import { FollowService } from './follow.service';
export declare class FollowController {
    private readonly followService;
    constructor(followService: FollowService);
    followUser(targetUserId: number, req: any): Promise<{
        message: string;
    }>;
    unfollowUser(targetUserId: number, req: any): Promise<{
        message: string;
    }>;
    getFollowers(userId: number): Promise<{
        id: string;
        username: string;
    }[]>;
    getFollowing(userId: number): Promise<{
        id: string;
        username: string;
    }[]>;
    getFollowStatus(targetUserId: number, req: any): Promise<{
        isFollowing: boolean;
    }>;
}
