import { Post } from '../../posts/post.entity';
export declare class User {
    id: string;
    username: string;
    email: string;
    password: string;
    posts: Post[];
    following: User[];
    followers: User[];
}
