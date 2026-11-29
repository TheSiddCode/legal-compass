import jwt from 'jsonwebtoken';
import User, { IUser } from '../models/user.model';

class AuthService {
  async register(name: string, email: string, password: string, role: 'Lawyer' | 'User') {
    const normalizedEmail = email.trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      throw new Error('User already exists');
    }

    const user = new User({
      name: name.trim(),
      email: normalizedEmail,
      password,
      role,
    });

    await user.save();
    const token = this.generateToken(user);

    return {
      token,
      user: {
        _id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    };
  }

  async login(email: string, password: string) {
    const user = await User.findOne({ email: email.trim().toLowerCase() });
    if (!user || !(await user.comparePassword(password))) {
      throw new Error('Invalid email or password');
    }

    return {
      token: this.generateToken(user),
      user: {
        _id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    };
  }

  async verifyToken(token: string) {
    const decoded = jwt.verify(token, this.jwtSecret()) as { userId: string };
    const user = await User.findById(decoded.userId);
    if (!user) {
      throw new Error('User not found');
    }

    return {
      _id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    };
  }

  private jwtSecret(): string {
    const secret = process.env.JWT_SECRET;
    if (!secret || secret.length < 32) {
      throw new Error('JWT_SECRET must be configured and contain at least 32 characters');
    }
    return secret;
  }

  private generateToken(user: IUser): string {
    return jwt.sign(
      { userId: user.id },
      this.jwtSecret(),
      { expiresIn: '7d' }
    );
  }
}

export default new AuthService();
