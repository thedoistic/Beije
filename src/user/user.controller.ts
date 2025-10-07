import { Controller, Post, Get, Body, Param, HttpException, HttpStatus } from '@nestjs/common';
import { UserService } from './user.service';
import { CreateUserDto } from './dto/create-user.dto';

@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post('register')
  async register(@Body() createUserDto: CreateUserDto) {
    return this.userService.register(createUserDto);
  }

  @Get('verify-email/:username/:verificationToken')
  async verifyEmail(
    @Param('username') username: string,
    @Param('verificationToken') verificationToken: string,
  ) {
    try {
      await this.userService.verifyEmail(username, verificationToken);
      return { message: 'Email verified successfully' };
    } catch (error) {
      if (error.status === HttpStatus.NOT_FOUND) {
        throw new HttpException('User not found', HttpStatus.NOT_FOUND);
      }
      throw new HttpException('Invalid verification token', HttpStatus.BAD_REQUEST);
    }
  }

  @Get('check-verification/:username')
  async checkVerification(@Param('username') username: string) {
    try {
      const isVerified = await this.userService.checkVerification(username);
      return {
        message: isVerified ? 'user is verified' : 'user is not verified'
      };
    } catch (error) {
      throw new HttpException('User not found', HttpStatus.NOT_FOUND);
    }
  }
}
