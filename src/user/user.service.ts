import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { EmailService } from '../email/email.service';
import * as crypto from 'crypto';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private emailService: EmailService,
  ) {}

  async register(createUserDto: CreateUserDto) {
    const verificationToken = crypto.randomBytes(32).toString('hex');

    const user = this.userRepository.create({
      name: createUserDto.username,
      email: createUserDto.email,
      verificationToken,
      isVerified: false,
    });

    await this.userRepository.save(user);
    await this.emailService.sendVerificationEmail(
      user.email,
      createUserDto.username,
      verificationToken,
    );

    return { message: 'Registration successful. Please check your email for verification.' };
  }

  async verifyEmail(username: string, token: string): Promise<void> {
    console.log('🔍 Find the record with the username from database');
    const user = await this.userRepository.findOne({ where: { name: username } });

    if (!user) {
      console.log('❌ If record didn\'t exist, return 404 not found response');
      throw new NotFoundException('User not found');
    }
    console.log('✅ User found:', user.name);

    // If user is already verified, return success
    if (user.isVerified) {
      console.log('✅ User already verified, return success response');
      return;
    }

    console.log('🔍 Check verificationToken in url parameter is equal to the database record');
    if (user.verificationToken !== token) {
      console.log('❌ If it wasn\'t equal, return 400 bad request response');
      throw new BadRequestException('Invalid verification token');
    }
    console.log('✅ Token matches!');

    console.log('📝 Set isVerified=true in database record of the user');
    user.isVerified = true;
    user.verificationToken = null;
    await this.userRepository.save(user);
    console.log('✅ Return success response');
  }

  async checkVerification(username: string): Promise<boolean> {
    console.log('🔍 Find the record with the username from database');
    const user = await this.userRepository.findOne({ where: { name: username } });

    if (!user) {
      console.log('❌ If record didn\'t exist, return 404 not found response');
      throw new NotFoundException('User not found');
    }
    console.log('✅ User found:', user.name);

    console.log('🔍 Check isVerified equals true in the database');
    if (user.isVerified) {
      console.log('✅ If it was, return "user is verified"');
    } else {
      console.log('❌ If it wasn\'t return "user is not verified"');
    }

    return user.isVerified;
  }
}
