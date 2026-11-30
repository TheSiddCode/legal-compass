
import jwt from 'jsonwebtoken';
import User, { IUser } from '../models/user.model';

class AuthService {
  async register(
    name: string,
    email: string,
    password: string,
    role: 'Lawyer' | 'User'
  ) {
    try {
      const existingUser = await User.findOne({ email });

      if (existingUser) {
        throw new Error('User already exists');
      }

      const user = await User.create({
        name,
        email,
        password,
        role,
      });

      const token = this.generateToken(user);

      return {
        success: true,
        token,
        user: {
          _id: String(user._id),
          name: user.name,
          email: user.email,
          role: user.role,
        },
      };
    } catch (error) {
      console.error('Registration service error:', error);
      throw error;
    }
  }

  async login(email: string, password: string) {
    try {
      const user = await User.findOne({ email });

      if (!user) {
        throw new Error('Invalid credentials');
      }

      const isMatch = await user.comparePassword(password);

      if (!isMatch) {
        throw new Error('Invalid credentials');
      }

      const token = this.generateToken(user);

      return {
        success: true,
        token,
        user: {
          _id: String(user._id),
          name: user.name,
          email: user.email,
          role: user.role,
        },
      };
    } catch (error) {
      console.error('Login service error:', error);
      throw error;
    }
  }

  async verifyToken(token: string) {
    try {
      const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET!
      ) as { userId: string };

      const user = await User.findById(decoded.userId);

      if (!user) {
        throw new Error('User not found');
      }

      return {
        success: true,
        user: {
          _id: String(user._id),
          name: user.name,
          email: user.email,
          role: user.role,
        },
      };
    } catch (error) {
      console.error('Token verification error:', error);
      throw new Error('Invalid token');
    }
  }

  private generateToken(user: IUser): string {
    return jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET!,
      { expiresIn: '7d' }
    );
  }
}

export default new AuthService();
