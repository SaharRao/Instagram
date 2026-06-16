import { AuthenticationService } from './authentication.service';
import { LoginDto } from './dto/login.dto';
export declare class AuthenticationController {
    private readonly authenticationService;
    constructor(authenticationService: AuthenticationService);
    login(loginDto: LoginDto): Promise<{
        message: string;
        access_token: string;
    }>;
}
