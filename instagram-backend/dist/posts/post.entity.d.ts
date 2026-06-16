import { User } from '../users/entities/user.entity';
export declare class Post {
    id: number;
    image: string;
    caption: string;
    likedBy: string[];
    comments: {
        username: string;
        text: string;
        createdAt: string;
    }[];
    user: User;
    createdAt: Date;
}
