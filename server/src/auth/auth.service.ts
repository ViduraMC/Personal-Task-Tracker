import { Injectable } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
    constructor(
        private usersService: UsersService,
        private jwtService: JwtService,
    ) { }

    /**
     * Validates a user based on email and password.
     * @param email The user's email address.
     * @param pass The user's raw password.
     * @returns The user object without the password if validation succeeds, null otherwise.
     */
    async validateUser(email: string, pass: string): Promise<any> {
        const user = await this.usersService.findOne(email);
        if (user && (await bcrypt.compare(pass, user.password))) {
            const { password, ...result } = user;
            return result;
        }
        return null;
    }

    /**
     * Generates a JWT token for a validated user.
     * @param user The validated user object.
     * @returns An object containing the access token.
     */
    async login(user: any) {
        const payload = { email: user.email, sub: user.id };
        return {
            access_token: this.jwtService.sign(payload),
        };
    }

    /**
     * Registers a new user.
     * @param createUserDto Data transfer object containing user registration details.
     * @returns The created user object.
     */
    async register(createUserDto: any) {
        // Hash the password before saving
        const hashedPassword = await bcrypt.hash(createUserDto.password, 10);
        return this.usersService.create({
            ...createUserDto,
            password: hashedPassword,
        });
    }
}
