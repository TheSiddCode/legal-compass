
import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';

import { Phone, Upload, FileText } from 'lucide-react';

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from '@/components/ui/avatar';

const API_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5001';

interface LawyerProfileData {
  phone: string;
  specialization: string;
  licenseId: string;
  experience: string;
  bio: string;
}

const LawyerProfile = () => {
  const { user, isLoading } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [profileLoading, setProfileLoading] = useState(true);

  const [profile, setProfile] = useState<LawyerProfileData>({
    phone: '',
    specialization: '',
    licenseId: '',
    experience: '',
    bio: '',
  });

  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [existingProfile, setExistingProfile] = useState<any>(null);

  // Fetch existing lawyer profile
  const fetchProfile = useCallback(async () => {
    if (!user?._id) {
      setProfileLoading(false);
      return;
    }

    try {
      const token = localStorage.getItem('authToken');

      if (!token) {
        navigate('/auth');
        return;
      }

      const response = await fetch(
        `${API_URL}/api/lawyer-profile/${user._id}`,
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.status === 404) {
        setExistingProfile(null);
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to fetch profile');
      }

      const savedProfile = data.profile;

      if (!savedProfile) {
        setExistingProfile(null);
        return;
      }

      setExistingProfile(savedProfile);

      setProfile({
        phone: savedProfile.phone || '',
        specialization: savedProfile.specialization || '',
        licenseId: savedProfile.licenseId || '',
        experience: savedProfile.experience?.toString() || '',
        bio: savedProfile.bio || '',
      });

      if (savedProfile.profileImage) {
        setImagePreview(savedProfile.profileImage);
      }
    } catch (error) {
      console.error('Failed to fetch profile:', error);

      toast.error(
        error instanceof Error
          ? error.message
          : 'Failed to load lawyer profile'
      );
    } finally {
      setProfileLoading(false);
    }
  }, [user?._id, navigate]);

  // Authentication and profile loading
  useEffect(() => {
    if (isLoading) return;

    if (!user) {
      navigate('/auth');
      return;
    }

    if (user.role !== 'Lawyer') {
      toast.error('Only lawyers can access this page');
      navigate('/');
      return;
    }

    fetchProfile();
  }, [user, isLoading, navigate, fetchProfile]);

  // Profile image preview - optional
  const handleImageChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please select a valid image');
      e.target.value = '';
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      setImagePreview(reader.result as string);
    };

    reader.readAsDataURL(file);
  };

  // Save lawyer profile
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user?._id) {
      toast.error('User information is not available. Please log in again.');
      return;
    }

    // Only text fields are required. Photo is optional.
    if (
      !profile.phone.trim() ||
      !profile.specialization.trim() ||
      !profile.licenseId.trim() ||
      profile.experience.trim() === '' ||
      !profile.bio.trim()
    ) {
      toast.error('Please fill in all required fields. Photo is optional.');
      return;
    }

    const experience = Number(profile.experience);

    if (!Number.isFinite(experience) || experience < 0) {
      toast.error('Please enter valid experience');
      return;
    }

    try {
      setLoading(true);

      const token = localStorage.getItem('authToken');

      if (!token) {
        toast.error('Please log in again');
        navigate('/auth');
        return;
      }

      const response = await fetch(
        `${API_URL}/api/lawyer-profile`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            phone: profile.phone.trim(),
            specialization: profile.specialization.trim(),
            licenseId: profile.licenseId.trim(),
            experience,
            bio: profile.bio.trim(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || 'Failed to save lawyer profile'
        );
      }

      setExistingProfile(data.profile);

      toast.success('Lawyer profile saved successfully');

      navigate('/lawyers');
    } catch (error) {
      console.error('Profile submission error:', error);

      toast.error(
        error instanceof Error
          ? error.message
          : 'Failed to save profile'
      );
    } finally {
      setLoading(false);
    }
  };

  if (isLoading || profileLoading) {
    return (
      <div className="container mx-auto py-8 text-center">
        Loading...
      </div>
    );
  }

  if (!user || user.role !== 'Lawyer') {
    return null;
  }

  return (
    <div className="container mx-auto py-8">
      <Card className="w-full max-w-2xl mx-auto">

        <CardHeader>
          <CardTitle className="text-2xl">
            Lawyer Profile
          </CardTitle>

          <CardDescription>
            Complete your profile to start connecting with clients
          </CardDescription>
        </CardHeader>

        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-6">

            {/* Profile Image - Optional */}
            <div className="flex flex-col items-center space-y-4">
              <Avatar className="w-32 h-32">
                {imagePreview ? (
                  <AvatarImage
                    src={imagePreview}
                    alt="Profile"
                  />
                ) : (
                  <AvatarFallback>
                    {user.name?.charAt(0) || '?'}
                  </AvatarFallback>
                )}
              </Avatar>

              <div className="flex items-center space-x-2">
                <Label
                  htmlFor="profileImage"
                  className="cursor-pointer px-4 py-2 bg-secondary text-secondary-foreground rounded-md flex items-center gap-2"
                >
                  <Upload className="h-4 w-4" />
                  Upload Photo (Optional)
                </Label>

                <Input
                  id="profileImage"
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleImageChange}
                />
              </div>
            </div>

            {/* Basic Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  type="text"
                  value={user.name || ''}
                  disabled
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={user.email || ''}
                  disabled
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>

                <div className="relative">
                  <Phone className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />

                  <Input
                    id="phone"
                    type="tel"
                    placeholder="Your phone number"
                    className="pl-10"
                    value={profile.phone}
                    onChange={(e) =>
                      setProfile({
                        ...profile,
                        phone: e.target.value,
                      })
                    }
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="specialization">
                  Specialization
                </Label>

                <Input
                  id="specialization"
                  type="text"
                  placeholder="e.g. Family Law, Criminal Law"
                  value={profile.specialization}
                  onChange={(e) =>
                    setProfile({
                      ...profile,
                      specialization: e.target.value,
                    })
                  }
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="licenseId">License ID</Label>

                <div className="relative">
                  <FileText className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />

                  <Input
                    id="licenseId"
                    type="text"
                    placeholder="Your professional license ID"
                    className="pl-10"
                    value={profile.licenseId}
                    onChange={(e) =>
                      setProfile({
                        ...profile,
                        licenseId: e.target.value,
                      })
                    }
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="experience">
                  Experience (Years)
                </Label>

                <Input
                  id="experience"
                  type="number"
                  min="0"
                  placeholder="Years of experience"
                  value={profile.experience}
                  onChange={(e) =>
                    setProfile({
                      ...profile,
                      experience: e.target.value,
                    })
                  }
                />
              </div>
            </div>

            {/* Bio */}
            <div className="space-y-2">
              <Label htmlFor="bio">Bio/About</Label>

              <Textarea
                id="bio"
                placeholder="Tell potential clients about your background, expertise, and approach"
                rows={5}
                value={profile.bio}
                onChange={(e) =>
                  setProfile({
                    ...profile,
                    bio: e.target.value,
                  })
                }
              />
            </div>

          </CardContent>

          <CardFooter>
            <Button
              type="submit"
              className="w-full"
              disabled={loading}
            >
              {loading
                ? 'Saving...'
                : existingProfile
                  ? 'Update Profile'
                  : 'Create Profile'}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
};

export default LawyerProfile;
