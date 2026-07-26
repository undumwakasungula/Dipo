'use client';

import { useState, useRef, useEffect } from 'react';
import { useAuth } from '@/lib/auth-context';
import { toast } from 'sonner';
import { Copy, Download, Mail, Phone, User, Upload, X, Clock } from 'lucide-react';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { getUserActivityTimeline } from '@/lib/activity-timeline';

export default function ProfilePage() {
  const { userProfile, changePassword, updateProfile } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [showPasswordChange, setShowPasswordChange] = useState(false);
  const [loading, setLoading] = useState(false);
  const [uploadingPicture, setUploadingPicture] = useState(false);
  const [activityLog, setActivityLog] = useState<any[]>([]);
  const qrRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    fullName: userProfile?.fullName || '',
    phone: userProfile?.phone || '',
    jobTitle: userProfile?.jobTitle || '',
    department: userProfile?.department || '',
  });

  const [passwordData, setPasswordData] = useState({
    newPassword: '',
    confirmPassword: '',
  });

  const handleSaveProfile = async () => {
    if (!formData.fullName.trim()) {
      toast.error('Full name is required');
      return;
    }

    setLoading(true);
    try {
      await updateProfile({
        fullName: formData.fullName,
        phone: formData.phone,
        jobTitle: formData.jobTitle,
        department: formData.department,
      });
      setIsEditing(false);
      toast.success('Profile updated successfully');
    } catch (error: any) {
      toast.error(error.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async () => {
    if (!passwordData.newPassword.trim()) {
      toast.error('Please enter a new password');
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    if (passwordData.newPassword.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    try {
      await changePassword(passwordData.newPassword);
      setPasswordData({ newPassword: '', confirmPassword: '' });
      setShowPasswordChange(false);
      toast.success('Password changed successfully');
    } catch (error: any) {
      toast.error(error.message || 'Failed to change password');
    } finally {
      setLoading(false);
    }
  };

  const downloadQRCode = () => {
    if (qrRef.current) {
      const canvas = qrRef.current.querySelector('canvas');
      if (canvas) {
        const link = document.createElement('a');
        link.href = canvas.toDataURL('image/png');
        link.download = `DIPO-ID-${userProfile?.dipoId}.png`;
        link.click();
      }
    }
  };

  useEffect(() => {
    if (userProfile?.id) {
      loadActivityTimeline();
    }
  }, [userProfile?.id]);

  const loadActivityTimeline = async () => {
    try {
      if (!userProfile?.id) return;
      const timeline = await getUserActivityTimeline(userProfile.id, 10);
      setActivityLog(timeline);
    } catch (error) {
      console.error('Error loading activity timeline:', error);
    }
  };

  const copyDIPOId = () => {
    if (userProfile?.dipoId) {
      navigator.clipboard.writeText(userProfile.dipoId);
      toast.success('DIPO ID copied to clipboard');
    }
  };

  const handleProfilePictureUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file
    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be less than 5MB');
      return;
    }

    setUploadingPicture(true);
    try {
      const storage = getStorage();
      const fileName = `profile-pictures/${userProfile?.id}-${Date.now()}.jpg`;
      const fileRef = ref(storage, fileName);

      // Upload file
      await uploadBytes(fileRef, file);
      const downloadURL = await getDownloadURL(fileRef);

      // Update user profile with picture URL
      await updateProfile({
        profilePicture: downloadURL,
      });

      toast.success('Profile picture updated successfully');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (error: any) {
      console.error('Error uploading picture:', error);
      toast.error('Failed to upload profile picture');
    } finally {
      setUploadingPicture(false);
    }
  };

  const handleRemoveProfilePicture = async () => {
    setLoading(true);
    try {
      await updateProfile({
        profilePicture: '',
      });
      toast.success('Profile picture removed');
    } catch (error: any) {
      toast.error('Failed to remove profile picture');
    } finally {
      setLoading(false);
    }
  };

  if (!userProfile) return null;

  return (
    <form className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">My Profile</h1>
        <p className="text-muted-foreground">Manage your account settings and DIPO identity</p>
      </div>

      {/* Profile Picture */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-lg font-semibold mb-4">Profile Picture</h2>
        <div className="flex items-center gap-6">
          <div className="w-32 h-32 bg-gray-100 rounded-lg overflow-hidden border border-gray-200 flex items-center justify-center">
            {userProfile.profilePicture ? (
              <img src={userProfile.profilePicture} alt="Profile" className="w-full h-full object-cover" />
            ) : (
              <User className="w-12 h-12 text-gray-400" />
            )}
          </div>
          <div className="space-y-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleProfilePictureUpload}
              disabled={uploadingPicture}
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={uploadingPicture}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 transition"
            >
              <Upload className="w-4 h-4" />
              {uploadingPicture ? 'Uploading...' : 'Upload Picture'}
            </button>
            {userProfile.profilePicture && (
              <button
                onClick={handleRemoveProfilePicture}
                disabled={loading}
                className="flex items-center gap-2 px-4 py-2 bg-red-100 text-red-600 rounded hover:bg-red-200 transition w-full justify-center"
              >
                <X className="w-4 h-4" />
                Remove Picture
              </button>
            )}
            <p className="text-xs text-muted-foreground">JPG, PNG or GIF (max 5MB)</p>
          </div>
        </div>
      </div>

      {/* DIPO Identity Card */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg border border-blue-200 p-6">
          <h2 className="text-lg font-semibold mb-4">DIPO Identity</h2>
          <div className="space-y-4">
            <div>
              <p className="text-xs text-muted-foreground mb-1">DIPO ID</p>
              <div className="flex items-center gap-2">
                <div className="text-2xl font-bold text-blue-600">{userProfile.dipoId}</div>
                <button
                  onClick={copyDIPOId}
                  className="p-2 hover:bg-blue-200 rounded transition"
                  title="Copy DIPO ID"
                >
                  <Copy className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div>
              <p className="text-xs text-muted-foreground mb-2">Account Created</p>
              <p className="text-sm">{userProfile.createdAt.toLocaleDateString()}</p>
            </div>

            <div>
              <p className="text-xs text-muted-foreground mb-2">Account Status</p>
              <span className="inline-block px-3 py-1 bg-green-100 text-green-800 text-xs rounded-full font-medium">
                {userProfile.status || 'Active'}
              </span>
            </div>
          </div>
        </div>

        {/* QR Code Placeholder */}
        <div className="bg-white rounded-lg border border-gray-200 p-6 flex flex-col items-center justify-center">
          <h2 className="text-lg font-semibold mb-4">QR Code</h2>
          <div className="bg-gray-100 rounded border border-gray-300 p-4 text-center">
            <div className="w-40 h-40 bg-gradient-to-br from-blue-100 to-blue-50 rounded flex items-center justify-center">
          </div>
            <p className="text-xs text-muted-foreground mt-2">Scan to view DIPO ID</p>
          </div>
          <button
            onClick={downloadQRCode}
            className="mt-4 flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
          >
            <Download className="w-4 h-4" />
            Download QR Code
          </button>
        </div>
      </div>
      {/* Activity Timeline */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Clock className="w-5 h-5" />
          Recent Activity
        </h2>

        {activityLog.length === 0 ? (
          <p className="text-muted-foreground text-sm">No activity yet</p>
        ) : (
          <div className="space-y-4">
            {activityLog.map((log) => (
              <div key={log.id} className="flex gap-4 pb-4 border-b last:border-b-0">
                <div className="w-2 h-2 bg-blue-600 rounded-full mt-2 flex-shrink-0" />
                <div className="flex-1">
                  <p className="font-medium text-sm">{log.title}</p>
                  <p className="text-xs text-muted-foreground">{log.description}</p>
                  {log.amount && (
                    <p className="text-sm font-semibold text-green-600 mt-1">MWK {log.amount.toLocaleString()}</p>
                  )}
                  <p className="text-xs text-muted-foreground mt-2">
                    {log.createdAt?.toLocaleDateString()} {log.createdAt?.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </form>
  );
}
